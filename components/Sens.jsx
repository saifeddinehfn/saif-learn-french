"use client";
import { useEffect, useRef, useState } from "react";
import { expressSense } from "../lib/gemini.mjs";
import { chunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { findHighlight } from "../lib/reader.mjs";
import { Arabic, Button, Recorder } from "./ui";
import { ChunkAudio } from "./ChunkModels";

export default function Sens({ apiKey, settings, cards, level, openChunk, speech }) {
  const [phrase, setPhrase] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const [audio, setAudio] = useState(null);
  const [active, setActive] = useState(false);
  const [take, setTake] = useState(0);

  function clearRecording() {
    reset();
    setAudio(null);
    setTake(n => n + 1);
  }

  function reset() {
    if (result) speech.stop();
    setResult(null);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || active || (!audio && !phrase.trim())) return;
    if (!apiKey) return settings();
    reset();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      const answer = await expressSense(apiKey, phrase, context, controller.signal, audio);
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
      <div className="stack-sm">
        <strong>Parle en arabe ou en darija · 1 min max.</strong>
        <Recorder key={take} limit={60} countdown disabled={busy} onActive={setActive}
          onStart={reset} onRecorded={({ blob }) => setAudio(blob)} />
        {audio && !active && <Button tone="ghost" disabled={busy} onClick={clearRecording}>
          Effacer l’enregistrement
        </Button>}
        <small>Seuls la source choisie (voix ou texte) et le contexte sont envoyés à Gemini quand tu valides.</small>
      </div>
      {!audio && !active && <label>Ou écris ce que tu veux dire
        <textarea dir="auto" rows={3} maxLength={1000} value={phrase} disabled={busy}
          placeholder="ما بغيتش نحرجك · ma bghitch n7erjek"
          onChange={e => { reset(); setPhrase(e.target.value); }} />
      </label>}
      <label>À qui et dans quelle situation ? (facultatif)
        <input dir="auto" maxLength={500} value={context} disabled={busy}
          placeholder="Ex. À un ami, après une blague"
          onChange={e => { reset(); setContext(e.target.value); }} />
      </label>
      {apiKey ? <Button type="submit" icon="spark" disabled={busy || active || (!audio && !phrase.trim())}>
        {busy ? "Recherche en cours…" : "Dire en français naturel"}
      </Button> : <Button onClick={settings}>Configurer Gemini</Button>}
      {error && <p className="notice error" role="alert">{error}</p>}
    </form>
    {result && <div className="routine-stack" aria-live="polite">
      <section className="panel stack-sm">
        {audio && <>
          <strong>Ce que Gemini a entendu</strong>
          <p dir="auto">{result.transcript}</p>
          <Button tone="ghost" onClick={() => {
            setPhrase(result.transcript);
            clearRecording();
          }}>Corriger la transcription en texte</Button>
        </>}
        <strong>Sens</strong>
        <Arabic>{result.meaningAr}</Arabic>
        <strong>Ton et intensité</strong>
        <Arabic>{result.toneAr}</Arabic>
      </section>
      {speech.error && <p role="alert" className="notice error">{speech.error}</p>}
      {[
        ["Français courant", result.spokenFr, result.usageAr],
        ["Français familier", result.familiarFr, result.familiarUsageAr],
      ].map(([label, front, usage]) => {
        const existing = findHighlight(cards, front);
        const guidance = { meaning: result.meaningAr, usage, tone: label + " · " + result.toneAr };
        return <section key={label} className="panel routine-stack" aria-label={label}>
          <div className="eyebrow">{label}</div>
          <h2 lang="fr">{front}</h2>
          <ChunkAudio text={front} direction={voiceDirection(guidance)} speech={speech} id={label + front} />
          <Arabic>{usage}</Arabic>
          <Button icon={existing ? "edit" : "plus"} onClick={() => {
            speech.stop();
            openChunk(existing || {
              front, deck: "Sens", level, context,
              notes: chunkNotes(guidance),
            });
          }}>{existing ? "Modifier ma carte" : "Ajouter à Mes chunks"}</Button>
        </section>;
      })}
    </div>}
  </div>;
}
