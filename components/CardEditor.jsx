"use client";
import { useState } from "react";
import ChatGPTDraft from "./ChatGPTDraft";
import { chunkNotes, readChunkNotes } from "../lib/chunk-guidance.mjs";
import { ChunkAudio } from "./ChunkModels";
import { createCard } from "../lib/learning.mjs";
import { Button, Sheet, Recorder, IconButton } from "./ui";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export function CardEditor({ card, onSave, onClose, speech, level = "A2" }) {
  const [front, setFront] = useState(card?.front || ""),
    [guidance, setGuidance] = useState(() => readChunkNotes(card?.notes)),
    [legacyNotes, setLegacyNotes] = useState(() => readChunkNotes(card?.notes).previous || ""),
    [cardLevel, setCardLevel] = useState(card?.level || level),
    [error, setError] = useState("");
  const [spokenText, setSpokenText] = useState(front);
  const [showMic, setShowMic] = useState(false);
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
          Écris une phrase ou une idée. Vérifie la proposition de ChatGPT avant d’enregistrer.
        </p>
        <div className="row wrap" style={{justifyContent:"space-between"}}>
          <strong>Français</strong>
          <IconButton name="mic" label="Enregistrer ma voix" aria-expanded={showMic} onClick={() => setShowMic(v => !v)} />
        </div>
        {showMic && <div className="routine-stack">
          <p>Écoute ta prise ou télécharge-la pour la joindre toi-même à ta conversation ChatGPT. Aucun envoi automatique.</p>
          <Recorder compact limit={60} />
        </div>}
        <label>
          La phrase en français
          <textarea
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
        <ChatGPTDraft speech={speech} text={front} level={cardLevel} onApply={result => {
          speech.stop();
          const { corrected, ...fields } = result;
          if (corrected) setFront(corrected);
          setSpokenText(corrected || front);
          setGuidance(old => ({ ...old, ...fields }));
          setError("");
        }} />
        {front.trim() && <ChunkAudio id="card-editor" text={front} speech={speech} />}
        <div className="stack-sm">
          <small>Écouter utilise la prononciation générée sur cet appareil si elle existe.</small>
          {guidance.pronunciation && spokenText !== front && <small role="status">Phrase modifiée. Régénère la phonétique avant d’enregistrer pour la garder.</small>}
          {guidance.pronunciation && spokenText === front && <label>Prononciation écrite
            <textarea dir="auto" rows={4} maxLength={2000}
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
            <textarea dir="auto" maxLength={2000} rows={2}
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
        <Button type="submit" icon="check">
          Enregistrer la carte
        </Button>
      </form>
    </Sheet>
  );
}
