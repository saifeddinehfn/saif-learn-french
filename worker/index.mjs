import {migrateJournal} from "./restart.mjs";
import {share} from './share.mjs';
// Preserve the previously deployed namespace.
export class CoachLimits {
  fetch() { return new Response(null, { status: 404 }); }
}

function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
}

export class LearningAccount {
  constructor(ctx) {
    this.storage = ctx.storage;
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS progress (id INTEGER PRIMARY KEY, version INTEGER, data TEXT)');
  }

  async fetch(request) {
    if (request.method === 'GET') {
      if(request.url==="https://internal/progress/writing-v1") migrateJournal(this.storage);
      const [row] = this.sql.exec('SELECT version, data FROM progress WHERE id = 1').toArray();
      return row ? json({ version: row.version, state: JSON.parse(row.data) }) : json({}, 404);
    }
    let body;
    try { body = await request.json(); } catch { return json({}, 400); }
    const { version, state } = body || {};
    if (!Number.isSafeInteger(version) || version < 0 || !state?.start || !state.days || !Array.isArray(state.cards)) return json({}, 400);
    if(version>0 && !state.reviewEpoch && this.sql.exec("SELECT id FROM progress WHERE id = 2").toArray().length) return json({},409);
    const data = JSON.stringify(state);
    if (new TextEncoder().encode(data).length > 1500000) return json({}, 413);
    // Preserve a private snapshot on the first sentence split.
    if(version>0 && state.splitAt && !this.sql.exec("SELECT id FROM progress WHERE id = 3").toArray().length){
      this.sql.exec("INSERT OR IGNORE INTO progress SELECT 3, version, data FROM progress WHERE id = 1 AND version = ?",version);
    }
    const result = version === 0
      ? this.sql.exec('INSERT OR IGNORE INTO progress VALUES (1, 1, ?)', data)
      : this.sql.exec('UPDATE progress SET version = version + 1, data = ? WHERE id = 1 AND version = ?', data, version);
    return result.rowsWritten ? json({ version: version + 1 }) : json({}, 409);
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/" && request.method === "POST") return new Response(null, {status:405});
    if(path==='/' && request.headers.get('Accept')?.includes('text/event-stream') && !request.headers.get('Accept')?.includes('text/html'))return new Response(null,{status:405});
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (path.startsWith('/api/share/')) return share(request,env);
    if (path !== '/api/account') return json({}, 404);
    if (!['GET', 'PUT'].includes(request.method)) return json({}, 405);
    const match = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') || '');
    if (!match) return json({}, 401);
    const id = env.ACCOUNTS.idFromName(match[1]);
    return env.ACCOUNTS.get(id).fetch(request);
  },
};
