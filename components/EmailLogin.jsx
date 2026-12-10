import { useState } from 'react';
import { accountRequest, emailAccountKey } from '../lib/account.mjs';

export default function EmailLogin({ state, changeAccount }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [importLocal, selectImport] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const code = await emailAccountKey(email, password);
      let remote = await accountRequest(code);
      if (remote.state.awaitingFirstLogin) {
        const { awaitingFirstLogin, ...empty } = remote.state;
        const initial = importLocal ? state : empty;
        try {
          const saved = await accountRequest(code, { version: remote.version, state: initial });
          remote = { version: saved.version, state: initial };
        } catch (e) {
          if (e.status !== 409) throw e;
          remote = await accountRequest(code);
        }
      }
      changeAccount(code, remote.version, remote.state, false);
    } catch (e) {
      setError(e.status === 404 || e.status === 401 ? 'E-mail ou mot de passe incorrect.' : 'Connexion impossible. Réessayez.');
    } finally { setBusy(false); }
  }
  return <form onSubmit={login} className="account-box">
    <strong>Connexion au compte privé</strong>
    <label>E-mail<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
    <label>Mot de passe<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    <label><input type="checkbox" style={{width:"auto"}} checked={importLocal} onChange={e => selectImport(e.target.checked)} /> Importer la progression de cet appareil à la première connexion</label>
    <button disabled={busy}>{busy ? 'Connexion…' : 'Se connecter par e-mail'}</button>
    {error && <span role="alert">{error}</span>}
  </form>;
}
