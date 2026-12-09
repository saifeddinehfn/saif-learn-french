"use client";
import { useState } from "react";
import { createCard } from "../lib/learning.mjs";
import { Button, Sheet } from "./ui";
const LEVELS = ["A1", "A2", "B1", "B2", "C1"];
export function CardEditor({ card, onSave, onClose, level = "A2" }) {
  const [front, setFront] = useState(card?.front || ""),
    [back, setBack] = useState(card?.back || ""),
    [notes, setNotes] = useState(card?.notes || ""),
    [cardLevel, setCardLevel] = useState(card?.level || level),
    [error, setError] = useState("");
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
        <p className="caption">
          Une phrase utile, un sens clair, un contexte. Écrivez une traduction
          en arabe ou une explication simple en français.
        </p>
        <label>
          La phrase en français
          <textarea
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
        <label>
          Le sens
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
          Ma phrase personnelle <span className="field-help">Facultatif</span>
          <textarea
            dir="auto"
            maxLength={8000}
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Une expression polie pour appeler un cabinet."
          />
        </label>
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
