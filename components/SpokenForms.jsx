"use client";
import { useState } from "react";
import { groups, forms } from "../lib/spoken-forms.mjs";
import { chunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { createCard } from "../lib/learning.mjs";
import { findHighlight, readingKey } from "../lib/reader.mjs";
import { ChunkAudio } from "./ChunkModels";
import { Button } from "./ui";

export default function SpokenForms({ front, rows, generate, disabled, pending, speech, cards, set, level, tone }) {
  const [group, choose] = useState(0);
  const [failure, report] = useState("");
  async function requestExamples() {
    report("");
    try { await generate(); } catch (err) { report(err.message); }
  }
  function add(fr, guide) {
    const card = createCard({ front: fr, back: fr, notes: chunkNotes(guide), level, deck: "Temps à l’oral" });
    set(s => findHighlight(s.cards, fr) ? s : { ...s, cards: [...s.cards, card] });
  }
  return <details className="spoken-forms" onToggle={e => { if (!e.currentTarget.open) speech.stop(); }}>
    <summary>Mon chunk à tous les temps</summary>
    <div className="stack-sm">
      <small>{forms.length} usages à l’oral, de A1 à C1.</small>
      <label>Parcours
        <select value={group} onChange={e => { speech.stop(); choose(Number(e.target.value)); }}>
          {groups.map(([title], i) => <option key={title} value={i}>{title}</option>)}
        </select>
      </label>
      {!rows && <Button icon="spark" disabled={disabled || !front.trim()} onClick={requestExamples}>{pending ? "Préparation des exemples…" : "Générer les 20 exemples"}</Button>}
      {failure && <p role="alert" className="notice error">{failure}</p>}
      {rows && <small>« Enregistrer la carte » garde les 20 exemples. Le bouton + ajoute une phrase séparément à tes révisions.</small>}
      {groups[group][1].map(([id, title, cue]) => {
        const row = rows?.[id];
        const guide = row && { meaning: row.ar, usage: cue, time: title, tone };
        const original = row && readingKey(row.fr) === readingKey(front);
        const exists = row && findHighlight(cards, row.fr);
        return <article key={id} className="stack-sm">
          <strong>{title}</strong>
          <small dir="rtl" lang="ar">{cue}</small>
          {row && <>
            <p lang="fr">{row.fr}</p>
            <div dir="rtl" lang="ar">{row.ar}</div>
            <div className="row wrap">
              <ChunkAudio text={row.fr} direction={voiceDirection(guide)} speech={speech} id={"form-" + id} compact />
              <Button tone="secondary" className="small" icon={original || exists ? "check" : "plus"}
                disabled={!!(disabled || original || exists)} onClick={() => add(row.fr, guide)}>
                {original ? "Phrase de départ" : exists ? "Déjà dans Mes chunks" : "Ajouter à Mes chunks"}
              </Button>
            </div>
          </>}
        </article>;
      })}
      {rows && <Button tone="ghost" disabled={disabled} onClick={requestExamples}>{pending ? "Préparation des exemples…" : "Régénérer avec Gemini"}</Button>}
    </div>
  </details>;
}
