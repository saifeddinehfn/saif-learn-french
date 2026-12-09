"use client";
import { useState, useEffect } from "react";
import SpeedAudio from "./SpeedAudio";
import { generate, narrate } from "../lib/gemini.mjs";
import { createCard } from "../lib/learning.mjs";
import { Button, Sheet, Recorder, IconButton } from "./ui";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export function CardEditor({ card, onSave, onClose, apiKey, level = "A2" }) {
  const [front, setFront] = useState(card?.front || ""),
    [back, setBack] = useState(card?.back || ""),
    [notes, setNotes] = useState(card?.notes || ""),
    [cardLevel, setCardLevel] = useState(card?.level || level),
    [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(null);
  const [showMic, setShowMic] = useState(false);
  const [audio,setAudio]=useState(null);
  const [audioBusy,setAudioBusy]=useState(false);
  useEffect(()=>()=>{if(audio) URL.revokeObjectURL(audio.url)},[audio]);
  async function pronounce(text=front){setAudioBusy(true);setError("");try{const blob=await narrate(apiKey,text);setAudio({text,url:URL.createObjectURL(blob)});}catch(e){setError(e.message)}finally{setAudioBusy(false)}}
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
      if (blob) setFront(r.transcript);
      else if (r.corrected) setFront(r.corrected);
      setBack(r.translation);
      setNotes(["Contexte d’utilisation", r.usageFr, r.usageAr, "Construction de la phrase · بناء الجملة", r.example].join("\n\n"));
      await pronounce(blob ? r.transcript : (r.corrected || front));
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
          Écrivez ou dictez votre expression avec le clavier. Gemini propose une
          traduction et des exemples d’usage modifiables.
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
              Transcrire et traduire mon enregistrement
            </Button>
          </div>
        )}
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
          {busy ? "Analyse et audio…" : "Traduire et expliquer avec Gemini"}
        </Button>
        <Button icon="volume" tone="ghost" disabled={audioBusy || busy || !front.trim()} onClick={()=>pronounce()}>{audioBusy?"Audio en cours…":"Écouter le chunk"}</Button>
        {audio?.text===front && <SpeedAudio controls src={audio.url} style={{width:"100%"}}/>}
        <label>
          Traduction en arabe standard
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
          Contexte et construction de la phrase · FR / العربية{" "}
          <span className="field-help">Facultatif</span>
          <textarea
            dir="auto"
            maxLength={8000}
            rows={10}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Une expression polie pour appeler un cabinet."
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
