"use client";
import { useState } from "react";
import { generate } from "../lib/gemini.mjs";
import { chunkNotes } from "../lib/everyday-chunks.mjs";
import { ChunkAudio } from "./ChunkModels";
import { createCard } from "../lib/learning.mjs";
import { Button, Sheet, Recorder, IconButton } from "./ui";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export function CardEditor({ card, onSave, onClose, apiKey, speech, level = "A2" }) {
  const [front, setFront] = useState(card?.front || ""),
    [back, setBack] = useState(card?.back || ""),
    [notes, setNotes] = useState(card?.notes || ""),
    [cardLevel, setCardLevel] = useState(card?.level || level),
    [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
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
      setBack(r.translation);
      setNotes(chunkNotes({ usage: r.usageAr, how: r.howAr, time: r.timeAr, front: r.example }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function save(e) {
    e.preventDefault();
    try {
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
          Saisissez une expression. Gemini propose une phrase naturelle, le sens en arabe standard et des conseils d’usage.
        </p>
        <div className="row wrap" style={{justifyContent:"space-between"}}><strong>Français</strong><IconButton name="mic" label="Ajouter un chunk par enregistrement" aria-expanded={showMic} onClick={() => setShowMic(v => !v)} disabled={busy}/></div>
        {showMic && (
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
              disabled={busy || !recording}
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
            disabled={busy}
            lang="fr"
            dir="ltr"
            required
            maxLength={3000}
            rows={3}
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder="J’aimerais prendre rendez-vous."
          />
        </label>
        <Button
          tone="secondary"
          icon="spark"
          onClick={() => explain(null)}
          disabled={busy || !front.trim()}
        >
          {busy ? "Analyse…" : "Reformuler et expliquer"}
        </Button>
        {front.trim() && !busy && <ChunkAudio id="card-editor" text={front} speech={speech} />}
        {speech.error && <p className="notice error" role="alert">{speech.error}</p>}
        <label>
          Sens en arabe standard
          <textarea
            required
            dir="auto"
            maxLength={5000}
            rows={3}
            value={back}
            onChange={(e) => setBack(e.target.value)}
            placeholder="أودّ حجز موعد."
          />
        </label>
        <label>
          Usage, construction et temps{" "}
          <span className="field-help">Facultatif</span>
          <textarea
            dir="auto"
            maxLength={8000}
            rows={10}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="تُستعمل هذه العبارة لطلب موعد بأدب."
          />
        </label>
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} icon="check">
          Enregistrer la carte
        </Button>
      </form>
    </Sheet>
  );
}
