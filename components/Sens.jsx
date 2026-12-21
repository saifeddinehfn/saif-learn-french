"use client";
import { useEffect, useRef, useState } from "react";
import { expressSense } from "../lib/gemini.mjs";
import { chunkNotes } from "../lib/chunk-guidance.mjs";
import { findHighlight } from "../lib/reader.mjs";
import { Arabic, Button } from "./ui";
import { ChunkAudio } from "./ChunkModels";

export default function Sens({ apiKey, settings, cards, level, openChunk, speech }) {
  const [phrase, setPhrase] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const existing = result && findHighlight(cards, result.spokenFr);

  function reset() {
    if (result) speech.stop();
    setResult(null);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !phrase.trim()) return;
    if (!apiKey) return settings();
    reset();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      const answer = await expressSense(apiKey, phrase, context, controller.signal);
      if (!controller.signal.aborted) setResult(answer);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <div className="routine-stack sens">
    <header className="page-header"><div>
      <div className="eyebrow">Arabe ou darija · Français parlé</div>
      <h1>Sens</h1>
    </div></header>
    <form className="panel routine-stack" onSubmit={submit}>
      <label>Qu’est-ce que tu veux dire ?
        <textarea dir="auto" rows={3} maxLength={1000} value={phrase} disabled={busy}
          placeholder="ما بغيتش نحرجك · ma bghitch n7erjek"
          onChange={e => { reset(); setPhrase(e.target.value); }} />
      </label>
      <label>À qui et dans quelle situation ? (facultatif)
        <input dir="auto" maxLength={500} value={context} disabled={busy}
          placeholder="Ex. À un ami, après une blague"
          onChange={e => { reset(); setContext(e.target.value); }} />
      </label>
      {apiKey ? <Button type="submit" icon="spark" disabled={busy || !phrase.trim()}>
        {busy ? "Recherche en cours…" : "Dire en français naturel"}
      </Button> : <Button onClick={settings}>Configurer Gemini</Button>}
      {error && <p className="notice error" role="alert">{error}</p>}
    </form>
    {result && <section className="panel routine-stack" aria-live="polite">
      <h2 lang="fr">{result.spokenFr}</h2>
      <ChunkAudio text={result.spokenFr} speech={speech} />
      <Arabic>{result.meaningAr}</Arabic>
      <Arabic>{result.usageAr}</Arabic>
      <Button icon={existing ? "edit" : "plus"} onClick={() => {
        speech.stop();
        openChunk(existing || {
          front: result.spokenFr, deck: "Sens", level, context,
          notes: chunkNotes({ meaning: result.meaningAr, usage: result.usageAr }),
        });
      }}>{existing ? "Modifier ma carte" : "Ajouter à Mes chunks"}</Button>
    </section>}
  </div>;
}
