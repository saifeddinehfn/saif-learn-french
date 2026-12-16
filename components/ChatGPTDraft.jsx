"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { readDeviceKey, saveDeviceKey } from "../lib/device-key.mjs";
import { Button } from "./ui";

export const KeyContext = createContext(null);

export function useDeviceKey() {
  const [apiKey, setKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [problem, warn] = useState("");
  const version = useRef(0);
  useEffect(() => {
    const channel = typeof window.BroadcastChannel === "function" ? new window.BroadcastChannel("saif-key-change") : null;
    async function refresh() {
      const turn = ++version.current;
      try {
        const key = await readDeviceKey();
        if (version.current === turn) { setKey(key); warn(""); }
      } catch {
        if (version.current === turn) warn("Stockage local inaccessible. Réessaie dans un navigateur autorisant IndexedDB.");
      } finally { if (version.current === turn) setLoading(false); }
    }
    if (channel) channel.onmessage = refresh;
    refresh();
    return () => { version.current++; channel?.close(); };
  }, []);
  async function update(value) {
    version.current++;
    if (typeof indexedDB !== "undefined") {
      await saveDeviceKey(value);
      warn("");
      if (typeof window.BroadcastChannel === "function") {
        const channel = new window.BroadcastChannel("saif-key-change");
        channel.postMessage("refresh");
        channel.close();
      }
    }
    setKey(value);
  }
  return {apiKey, update, problem, loading};
}

export function KeySettings({ close }) {
  const {apiKey, update, problem, loading} = useContext(KeyContext);
  const [draft, change] = useState("");
  const valid = /^sk-[A-Za-z0-9_-]{16,500}$/.test(draft.trim());
  const [pending, wait] = useState(false);
  const [failure, fail] = useState("");
  const temporary = typeof indexedDB === "undefined";
  async function apply(value) {
    wait(true);
    try {
      await update(value);
      change("");
      close?.();
    } catch {
      fail("Modification impossible. Vérifie le stockage de ce navigateur.");
    } finally { wait(false); }
  }
  return <div className="stack-sm">
    {apiKey && <small>{temporary ? "Clé temporaire" : "Clé enregistrée sur cet appareil"}</small>}
    {problem && <small role="alert">{problem}</small>}
    {failure && <small role="alert">{failure}</small>}
    <label>Clé API OpenAI
      <input type="password" autoComplete="off" spellCheck={false} autoCapitalize="none"
        value={draft} placeholder="sk-…" maxLength={512}
        onChange={event => change(event.target.value)} />
    </label>
    <small>{temporary ? "Clé temporaire, perdue au rechargement." : "La clé est chiffrée dans ce navigateur. Toute personne utilisant ce profil peut dépenser ton crédit."} Chaque génération passe par le serveur Cloudflare du site, qui transmet la demande à OpenAI. L’API est facturée séparément.</small>
    <a href="https://platform.openai.com/api-keys" rel="noopener noreferrer" target="_blank">Créer une clé OpenAI ↗</a>
    {draft && !valid && <small role="alert">Vérifie la clé complète commençant par sk-.</small>}
    <div className="row wrap">
      <Button disabled={!valid || pending || loading} onClick={() => apply(draft.trim())}>Utiliser cette clé</Button>
      {apiKey && <Button tone="ghost" disabled={pending} onClick={() => apply("")}>Oublier la clé</Button>}
    </div>
  </div>;
}

export default function ChatGPTDraft({ text, level, speech, passage = false, onApply }) {
  const {apiKey, loading} = useContext(KeyContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, report] = useState("");
  const active = useRef(null);
  useEffect(() => {
    setBusy(false);
    setError("");
    report("");
    return () => { active.current?.abort(); active.current = null; };
  }, [text, level, passage]);

  async function run(task) {
    if (!apiKey || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError("");
    report("");
    try {
      const response = await fetch("/api/generate", {
        method:"POST", signal:controller.signal, redirect:"error",
        headers:{"Content-Type":"application/json", Authorization:"Bearer " + apiKey},
        body:JSON.stringify({task, level, text:text.trim()}),
      });
      const audio = task === "audio" && response.ok;
      const data = audio ? await response.blob() : await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        if (response.status === 401) setError("Clé refusée. Remplace-la dans ChatGPT.");
        else setError(data.error || "Génération indisponible.");
        return;
      }
      if (audio) {
        if (!data.size || !data.type.startsWith("audio/")) return setError("Son indisponible.");
        try { await speech.saveAudio(text, data); }
        catch { return setError("Impossible de mémoriser le son sur cet appareil."); }
        if (controller.signal.aborted) return;
        report("Voix IA enregistrée sur cet appareil. Utilise Écouter pour la rejouer.");
        speech.speak(text, {id:"card-editor", natural:true});
      } else onApply(data);
    } catch {
      if (!controller.signal.aborted) setError("Connexion impossible. Réessaie.");
    } finally {
      if (active.current === controller) { active.current = null; setBusy(false); }
    }
  }
  const disabled = busy || !text.trim() || !apiKey;
  return <div className="stack-sm">
    {!loading && !apiKey && <KeySettings />}
    <div className="row wrap">
      <Button tone="secondary" icon="spark" disabled={disabled}
        onClick={() => run(passage ? "passage" : "card")}>
        {passage ? "Générer le texte avec ChatGPT" : "Corriger et expliquer avec ChatGPT"}
      </Button>
      {!passage && <Button tone="ghost" disabled={disabled}
        onClick={() => run("pronunciation")}>Phonétique seule</Button>}
      {speech && <Button tone="secondary" icon="volume" disabled={disabled}
        onClick={() => run("audio")}>Générer la prononciation audio IA</Button>}
    </div>
    {status && <small role="status">{status}</small>}
    {busy && <small role="status">Génération en cours…</small>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
