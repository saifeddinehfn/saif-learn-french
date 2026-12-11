import { useEffect, useRef, useState } from 'react';
import { migrate } from "../lib/routine.mjs";
import { accountRequest } from '../lib/account.mjs';

export default function Account({ state, set, code, changeAccount, initialVersion, ready }) {
  const [message, tell] = useState('');
  const [busy, loading] = useState(false);
  const [conflict, stop] = useState(false);

  const latest = useRef(state);
  const version = useRef(initialVersion);
  const base = useRef(ready);
  const syncNow = useRef(null);
  const saving = useRef(false);
  function cache() {
    localStorage.setItem('french-progress-' + code, JSON.stringify({ state: latest.current, version: version.current, base: base.current }));
  }
  useEffect(() => {
    latest.current = state;
    if (!code) return;
    if (JSON.stringify(state) !== base.current) tell("Synchronisation en cours…");
    try { cache(); } catch { tell('Stockage local indisponible. Gardez cet onglet ouvert.'); }
    const delay = setTimeout(() => syncNow.current?.(), 500);
    return () => clearTimeout(delay);
  }, [state, code]);

  useEffect(() => {
    if (!code || !state || conflict) return;
    let active = true, working = false;
    async function sync() {
      if (working || !active) return;
      working = true;
      const snapshot = latest.current;
      const serialized = JSON.stringify(snapshot);
      try {
        if (serialized !== base.current) {
          saving.current = true;
          const result = await accountRequest( { version: version.current, state: snapshot });
          if (!active) return;
          version.current = result.version;
          base.current = serialized;
        } else {
          const remote = await accountRequest();
          if (!active || snapshot !== latest.current) return;
          if (remote.version !== version.current) {
            version.current = remote.version;
            base.current = JSON.stringify(remote.state);
            latest.current = migrate(remote.state);
            set(latest.current);
          }
        }
        if (active) {
          cache();
          tell(JSON.stringify(latest.current) === base.current ? 'Synchronisé' : 'Synchronisation en cours…');
        }
      } catch (e) {
        if (!active) return;
        if (e.status === 409) { stop(true); tell('Le parcours a changé sur un autre appareil. Choisissez la progression à garder.'); }
        else tell(e.status === 413 ? 'Progression trop volumineuse pour être synchronisée.' : 'Synchronisation en attente. Gardez cet onglet ouvert.');
      } finally { working = false; saving.current = false; }
    }
    syncNow.current = sync;
    const timer = setInterval(sync, 10000);
    window.addEventListener('focus', sync);
    return () => { active = false; syncNow.current = null; clearInterval(timer); window.removeEventListener('focus', sync); };
  }, [code, Boolean(state), conflict, set]);

  async function resolve(keepLocal) {
    loading(true);
    try {
      const remote = await accountRequest();
      const chosen = keepLocal ? {...latest.current} : remote.state;
      if (keepLocal) {
        const original = new Set(JSON.parse(base.current).cards.map(c=>c.id));
        const local = new Set(chosen.cards.map(c=>c.id));
        chosen.cards=[...chosen.cards,...remote.state.cards.filter(c=>!original.has(c.id)&&!local.has(c.id))];
      }
      const next = keepLocal ? await accountRequest( {version:remote.version,state:chosen}) : remote;
      changeAccount(code, next.version, chosen);
    } catch { tell('Impossible de terminer. Réessayez.'); }
    finally { loading(false); }
  }
  return <section className="routine-stack">
    <small role="status">{message || "Parcours partagé"}</small>
    <details><summary>Connecter ChatGPT Voice</summary><p>Ajoutez l’adresse de ce site comme serveur MCP dans les réglages des plugins ChatGPT, sans authentification. Pendant la pratique du français, demandez à ChatGPT d’enregistrer les corrections dans Mes chunks.</p><code>{window.location.origin}/</code></details>
    {conflict && <div><button disabled={busy} onClick={()=>resolve(false)}>Charger la version synchronisée</button>
    <button disabled={busy} onClick={()=>resolve(true)}>Garder ma version</button></div>}
  </section>;
}
