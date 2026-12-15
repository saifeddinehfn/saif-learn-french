"use client";
import { useState } from "react";
import ChatGPTDraft from "./ChatGPTDraft";
import { generate } from "../lib/gemini.mjs";
import { chunkNotes, readChunkNotes } from "../lib/chunk-guidance.mjs";
import { ChunkAudio } from "./ChunkModels";
import { createCard } from "../lib/learning.mjs";
import { Button, Sheet, Recorder, IconButton } from "./ui";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export function CardEditor({ chatGPT, card, onSave, onClose, apiKey, speech, level = "A2" }) {
  const [front, setFront] = useState(card?.front || ""),
    [guidance, setGuidance] = useState(() => readChunkNotes(card?.notes)),
    [legacyNotes, setLegacyNotes] = useState(() => readChunkNotes(card?.notes).previous || ""),
    [cardLevel, setCardLevel] = useState(card?.level || level),
    [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [phonetics, setPhonetics] = useState(false);
  const [spokenText, setSpokenText] = useState(front);
  const voiceId = "gemini-pronunciation";
  const speaking = speech.playing === voiceId;
  async function transcribeSounds() {
    setError("");
    setPhonetics(true);
    try {
      const result = await generate(apiKey, "pronunciation", { français: front.trim() });
      setGuidance(old => ({ ...old, pronunciation: result.pronunciation }));
      setSpokenText(front);
    } catch (err) {
      setError(err.message);
    } finally {
      setPhonetics(false);
    }
  }
  const [recording, setRecording] = useState(null);
  const [showMic, setShowMic] = useState(false);
  const [transcript, setTranscript] = useState("");
  async function explain(blob) {
    setBusy(true);
    setError("");
    try {
      const r = await generate(
        apiKey,
        blob ? "recording" : "chunk",
        {
          français: front,
          contexte: card?.context || card?.sourceAuthor || "",
          niveau: cardLevel,
        },
        blob,
      );
      setTranscript(blob ? r.transcript : "");
      setFront(r.corrected);
      setGuidance(old => ({ ...old, usage: r.usageAr, how: r.howAr, time: r.timeAr }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function save(e) {
    e.preventDefault();
    try {
      const notes = chunkNotes({ ...guidance, pronunciation: front === spokenText ? guidance.pronunciation : "" }, legacyNotes);
      const back = card?.back && card.back !== card.front ? card.back : front;
      onSave(createCard({ ...card, front, back, notes, level: cardLevel }));
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <Sheet
      title={card?.id ? "Modifier ma carte" : "Une expression à retenir"}
      onClose={onClose}
    >
      <form className="form-grid" onSubmit={save}>
        <label>
          Niveau de travail
          <select
            value={cardLevel}
            onChange={(e) => setCardLevel(e.target.value)}
          >
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <p className="caption">
          {chatGPT ? "Écris une phrase ou une idée. Prépare la demande, puis vérifie la proposition de ChatGPT avant d’enregistrer."
            : "Saisissez une expression. Gemini propose une phrase naturelle et explique son usage, sa construction et son temps en arabe standard."}
        </p>
        <div className="row wrap" style={{justifyContent:"space-between"}}><strong>Français</strong>{!chatGPT && <IconButton name="mic" label="Ajouter un chunk par enregistrement" aria-expanded={showMic} onClick={() => setShowMic(v => !v)} disabled={busy}/>}</div>
        {!chatGPT && showMic && (
          <div className="routine-stack">
            <p>
              Prononcez une expression en français, puis arrêtez le micro. Vous
              pouvez écouter la prise avant de l’envoyer à Gemini.
            </p>
            <Recorder
              compact
              limit={60}
              onRecorded={({ blob }) => setRecording(blob)}
            />
            <Button
              disabled={busy || phonetics || !recording}
              tone="secondary"
              onClick={() => explain(recording)}
            >
              Transcrire et reformuler
            </Button>
          </div>
        )}
        {transcript && <p className="caption" lang="fr">Transcription · {transcript}</p>}
        <label>
          La phrase en français
          <textarea
            disabled={busy || phonetics}
            lang="fr"
            dir="ltr"
            required
            maxLength={3000}
            rows={3}
            value={front}
            onChange={(e) => { speech.stop(); setFront(e.target.value); }}
            placeholder="J’aimerais prendre rendez-vous."
          />
        </label>
        {chatGPT ? <ChatGPTDraft text={front} level={cardLevel} onApply={result => {
          speech.stop();
          const { corrected, ...fields } = result;
          if (corrected) setFront(corrected);
          setSpokenText(corrected || front);
          setGuidance(old => ({ ...old, ...fields }));
          setError("");
        }} /> : <Button
          tone="secondary"
          icon="spark"
          onClick={() => explain(null)}
          disabled={busy || phonetics || !front.trim()}
        >
          {busy ? "Analyse…" : "Reformuler et expliquer"}
        </Button>}
        {front.trim() && !busy && <ChunkAudio id="card-editor" text={front} speech={speech} />}
        <div className="stack-sm">
          {chatGPT ? <small>Écoute la phrase avec la voix de l’appareil ou un son déjà enregistré.</small> : <>
          <strong>Prononciation · Gemini</strong>
          <div className="row wrap">
            <Button icon={speaking ? "stop" : "volume"} tone="secondary"
              disabled={busy || phonetics || !front.trim()} onClick={() => {
                setError("");
                if (speaking) return speech.stop();
                if (!apiKey) return setError("Ajoutez votre clé dans Réglages Gemini.");
                speech.speak(front.trim(), { id: voiceId, natural: true, regenerate: true });
              }}>
              {speaking ? speech.loading ? "Annuler la génération" : "Arrêter" : "Générer la prononciation audio"}
            </Button>
            <Button icon="spark" tone="secondary" disabled={busy || phonetics || !front.trim()}
              onClick={transcribeSounds}>{phonetics ? "Transcription…" : "Générer la phonétique"}</Button>
          </div>
          <small>Gemini reçoit la phrase seule. Le son reste sur cet appareil. Enregistre la carte pour conserver la phonétique et les conseils en darija.</small>
          </>}
          {guidance.pronunciation && spokenText !== front && <small role="status">Phrase modifiée. Régénère la phonétique avant d’enregistrer pour la garder.</small>}
          {guidance.pronunciation && spokenText === front && <label>Prononciation écrite
            <textarea dir="auto" rows={4} maxLength={2000} disabled={phonetics || busy}
              value={guidance.pronunciation}
              onChange={e => setGuidance(old => ({...old, pronunciation:e.target.value}))} />
          </label>}
        </div>
        {speech.error && <p className="notice error" role="alert">{speech.error}</p>}
        {[
          ["usage", "Quand l’employer ?"],
          ["how", "Comment l’employer ?"],
          ["time", "Quel temps employer ?"],
        ].map(([field, label]) => (
          <label key={field}>
            {label}
            <textarea dir="auto" maxLength={2000} rows={2} disabled={busy}
              value={guidance[field] || ""}
              onChange={e => setGuidance(values => ({ ...values, [field]: e.target.value }))} />
          </label>
        ))}
        {legacyNotes && <details>
          <summary>Notes précédentes</summary>
          <textarea aria-label="Notes précédentes" dir="auto" maxLength={8000} rows={4}
            value={legacyNotes} onChange={e => setLegacyNotes(e.target.value)} />
        </details>}
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy || phonetics || (speaking && speech.loading)} icon="check">
          Enregistrer la carte
        </Button>
      </form>
    </Sheet>
  );
}
