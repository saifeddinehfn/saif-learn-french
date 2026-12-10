import { useEffect, useRef, useState } from 'react';
import EmailLogin from './EmailLogin';
import { accountRequest, newCode } from '../lib/account.mjs';

export default function Account({ state, set, code, changeAccount, initialVersion, ready }) {
  const [open, show] = useState(false);
  const [input, type] = useState('');
  const [message, tell] = useState('');
  const [busy, loading] = useState(false);
  const [conflict, stop] = useState(false);
  const [reveal, display] = useState(false);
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
          const result = await accountRequest(code, { version: version.current, state: snapshot });
          if (!active) return;
          version.current = result.version;
          base.current = serialized;
        } else {
          const remote = await accountRequest(code);
          if (!active || snapshot !== latest.current) return;
          if (remote.version !== version.current) {
            version.current = remote.version;
            base.current = JSON.stringify(remote.state);
            latest.current = remote.state;
            set(remote.state);
          }
        }
        if (active) {
          cache();
          tell(JSON.stringify(latest.current) === base.current ? 'Synchronisé' : 'Synchronisation en cours…');
        }
      } catch (e) {
        if (!active) return;
        if (e.status === 409) { stop(true); show(true); tell('Ce compte a changé sur un autre appareil. Choisissez la progression à garder.'); }
        else tell(e.status === 413 ? 'Progression trop volumineuse pour être synchronisée.' : 'Synchronisation en attente. Gardez cet onglet ouvert.');
      } finally { working = false; saving.current = false; }
    }
    syncNow.current = sync;
    const timer = setInterval(sync, 10000);
    window.addEventListener('focus', sync);
    return () => { active = false; syncNow.current = null; clearInterval(timer); window.removeEventListener('focus', sync); };
  }, [code, Boolean(state), conflict, set]);

  async function enter(create) {
    loading(true);
    try {
      const token = create ? newCode() : input.trim().toLowerCase();
      if (!/^[a-f0-9]{64}$/.test(token)) throw Error('Vérifiez le code personnel.');
      const result = await accountRequest(token, create ? { version: 0, state } : undefined);
      const data = create ? state : result.state;
      changeAccount(token, result.version, data, create);
    } catch (e) { tell(e.status === 404 ? 'Compte introuvable.' : e.message || 'Connexion impossible. Réessayez.'); }
    finally { loading(false); }
  }
  async function resolve(keepLocal) {
    loading(true);
    try {
      const remote = await accountRequest(code);
      const next = keepLocal ? await accountRequest(code, { version: remote.version, state: latest.current }) : remote;
      changeAccount(code, next.version, keepLocal ? latest.current : remote.state, false);
    } catch { tell('Impossible de terminer. Réessayez.'); }
    finally { loading(false); }
  }
  const created = code && sessionStorage.getItem('french-show-code') === code;
  return <section className="account-panel">
    <button className="arabic-toggle" aria-expanded={open || Boolean(created)} onClick={() => { if (created) sessionStorage.removeItem('french-show-code'); show(!(open || created)); }}>Mon compte</button>
    {code && <small role="status">{message || 'Compte connecté'}</small>}
    {(open || created) && <div className="account-box">
      {(!code || !conflict) && <details open={!code}><summary>Connexion par e-mail</summary><EmailLogin state={state} changeAccount={changeAccount} /></details>}
      {code ? <>
        <strong>Mon code personnel</strong>
        <p>Conservez ce code en lieu sûr. Il donne accès à votre progression sur chaque appareil.</p>
        <button onClick={() => display(!reveal)}>{reveal ? 'Masquer' : 'Afficher mon code'}</button>
        {reveal && <input readOnly value={code} aria-label="Code personnel" onFocus={e => e.target.select()} />}
        {conflict ? <><button disabled={busy} onClick={() => resolve(false)}>Charger la version du compte</button><button disabled={busy} onClick={() => resolve(true)}>Remplacer par cette version</button></>
        : <button onClick={() => { if (saving.current || JSON.stringify(state) !== base.current) { tell('Attendez la synchronisation avant de quitter.'); return; } changeAccount(null); }}>Déconnexion</button>}
      </> : <>
        <strong>Retrouvez votre français sur chaque appareil</strong>
        <button disabled={busy} onClick={() => enter(true)}>Créer un compte avec ma progression</button>
        <label>Code personnel<input type="password" value={input} onChange={e => type(e.target.value)} autoComplete="off" /></label>
        <button disabled={busy || !input.trim()} onClick={() => enter(false)}>Se connecter</button>
        <span role="status">{message}</span>
      </>}
    </div>}
  </section>;
}
