"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui";

const storageKey = "french-ai-access";
export default function ChatGPTDraft({ text, level, speech, passage = false, onApply }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, report] = useState("");
  const active = useRef(null);
  useEffect(() => {
    try { setCode(window.sessionStorage.getItem(storageKey) || ""); } catch {}
  }, []);
  useEffect(() => {
    setBusy(false);
    setError("");
    report("");
    return () => { active.current?.abort(); active.current = null; };
  }, [text, level, passage]);

  async function run(task) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError("");
    report("");
    try {
      const response = await fetch("/api/generate", {
        method:"POST", signal:controller.signal, redirect:"error",
        headers:{"Content-Type":"application/json", Authorization:"Bearer " + code.trim()},
        body:JSON.stringify({task, level, text:text.trim()}),
      });
      const audio = task === "audio" && response.ok;
      const data = audio ? await response.blob() : await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        if (response.status === 401) {
          setCode("");
          try { window.sessionStorage.removeItem(storageKey); } catch {}
        }
        setError(data.error || "Génération indisponible.");
        return;
      }
      try { window.sessionStorage.setItem(storageKey, code.trim()); } catch {}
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
  const disabled = busy || !text.trim() || !code.trim();
  return <div className="stack-sm">
    <div className="stack-sm">
      <label>Code personnel Cloudflare
        <input type="password" autoComplete="off" disabled={busy} value={code}
          onChange={e => setCode(e.target.value)} placeholder="Code privé du site" />
      </label>
      <small>Jamais ta clé API. Le code reste dans cet onglet après la première génération.</small>
    </div>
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
