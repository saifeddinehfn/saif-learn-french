"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Button } from "./ui";

export const KeyContext = createContext(null);

export function KeySettings({ close }) {
  const [apiKey, setKey] = useContext(KeyContext);
  const [draft, change] = useState("");
  const valid = /^sk-[A-Za-z0-9_-]{16,500}$/.test(draft.trim());
  function apply(value) {
    setKey(value);
    change("");
    close?.();
  }
  return <div className="stack-sm">
    {apiKey && <small>Clé configurée pour cette page.</small>}
    <label>Clé API OpenAI
      <input type="password" autoComplete="off" spellCheck={false} autoCapitalize="none"
        value={draft} placeholder="sk-…" maxLength={512}
        onChange={event => change(event.target.value)} />
    </label>
    <small>La clé reste en mémoire jusqu’au rechargement ou à la fermeture. Chaque génération passe par le serveur Cloudflare du site, qui transmet la demande à OpenAI. L’API est facturée séparément.</small>
    <a href="https://platform.openai.com/api-keys" rel="noopener noreferrer" target="_blank">Créer une clé OpenAI ↗</a>
    {draft && !valid && <small role="alert">Vérifie la clé complète commençant par sk-.</small>}
    <div className="row wrap">
      <Button disabled={!valid} onClick={() => apply(draft.trim())}>Utiliser cette clé</Button>
      {apiKey && <Button tone="ghost" onClick={() => apply("")}>Oublier la clé</Button>}
    </div>
  </div>;
}

export default function ChatGPTDraft({ text, level, speech, passage = false, onApply }) {
  const [apiKey, setKey] = useContext(KeyContext);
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
        if (response.status === 401) setKey("");
        setError(data.error || "Génération indisponible.");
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
    {!apiKey && <KeySettings />}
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
