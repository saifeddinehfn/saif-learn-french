import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker, { LearningAccount } from '../worker/index.mjs';

test('devices share progress, stale writes are rejected, and accounts are isolated', async () => {
  const accounts = new Map();
  const env = { ACCOUNTS: {
    idFromName: key => key,
    get(key) {
      if (!accounts.has(key)) {
        const db = new DatabaseSync(':memory:');
        const sql = { exec(query, ...args) {
          const statement = db.prepare(query);
          if (query.startsWith('SELECT')) return { toArray: () => statement.all(...args) };
          return { rowsWritten: statement.run(...args).changes };
        } };
        accounts.set(key, new LearningAccount({ storage: { sql } }));
      }
      return accounts.get(key);
    }
  } };
  const call = (code, payload) => worker.fetch(new Request('https://example.test/api/account', {
    method: payload ? 'PUT' : 'GET', headers: { Authorization: 'Bearer ' + code }, body: JSON.stringify(payload)
  }), env);
  const code = 'a'.repeat(64);
  const state = {start:'2026-12-10', days:{}, cards:[]};
  assert.equal((await call('invalid')).status, 401);
  assert.equal((await call(code, {version:0, state})).status, 200);
  assert.deepEqual(await (await call(code)).json(), {version:1, state});
  const edited = {...state, cards:[{id:'bonjour'}]};
  assert.equal((await call(code, {version:1, state:edited})).status, 200);
  assert.equal((await call(code, {version:1, state})).status, 409);
  assert.deepEqual((await (await call(code)).json()).state, edited);
  assert.equal((await call('b'.repeat(64))).status, 404);
});
