"use client";
import { useMemo, useState } from "react";
import { Button, IconButton, Icon } from "./ui";
import { complete, searchKey } from "../lib/chunk-text.mjs";
import { chunkCatalog } from "../lib/chunk-catalog.mjs";
import { chunkNotes, guidanceFields, readChunkNotes } from "../lib/chunk-guidance.mjs";
import { createCard } from "../lib/learning.mjs";

const pageSize = 10;

export function ChunkGuidance({ entry, notes }) {
  const values = entry || readChunkNotes(notes);
  const fields = guidanceFields.filter(([key]) => values[key]);
  if (!fields.length) return <p dir="auto" className="chunk-usage">
    {notes || "Ajoutez des indications d’usage à cette carte."}
  </p>;
  return <dl lang="ar" dir="rtl" className="chunk-details-list">
    {fields.map(([key, label]) => (
      <div key={key}><dt>{label}</dt><dd dir="auto">{values[key]}</dd></div>
    ))}
  </dl>;
}

export function ChunkAudio({ text, speech, id = text, compact = false }) {
  const active = speech.playing === id;
  const loading = active && speech.loading;
  const label = loading ? "Annuler l’audio" : active ? "Arrêter" : "Écouter";
  const play = options => speech.speak(text, { id, natural: true, ...options });
  return <div className="row wrap chunk-audio" role="group" aria-label={"Audio · " + text}>
    {compact ? (
      <IconButton name={active ? "stop" : "volume"} aria-busy={loading}
        label={label + " · " + text} onClick={() => active ? speech.stop() : play()} />
    ) : (
      <Button tone="secondary" icon={active ? "stop" : "volume"} aria-busy={loading}
        onClick={() => active ? speech.stop() : play()}>{loading ? "Annuler l’audio…" : label}</Button>
    )}
    {!compact && <>
      <Button tone="secondary" onClick={() => play({ rate: 0.72 })}>Lent</Button>
      <Button tone="secondary" onClick={() => play({ repeat: 3 })}>Répéter ×3</Button>
    </>}
  </div>;
}

function Practice({ model, speech }) {
  const [value, change] = useState("");
  const phrase = complete(model.prefix, value, model.suffix, model.kind);
  return <div className="chunk-practice">
    <label>
      À toi de compléter
      <span lang="fr" className="field-help">{model.label}</span>
      <input lang="fr" maxLength={160} placeholder={model.value} value={value}
        onChange={e => change(e.target.value)} />
    </label>
    {value.trim() && <div className="row wrap">
      <span lang="fr">{phrase}</span>
      <ChunkAudio text={phrase} id={model.key + ":practice"} speech={speech} compact />
    </div>}
  </div>;
}

export default function ChunkModels({ cards, set, speech }) {
  const [mode, switchMode] = useState(0);
  const [query, search] = useState("");
  const [topic, choose] = useState("");
  const [limit, show] = useState(pageSize);
  const entries = chunkCatalog[mode];
  const topics = useMemo(() => [...new Set(entries.map(entry => entry.topic))], [entries]);
  const saved = useMemo(() => new Set(cards.map(card => searchKey(card.front))), [cards]);
  const matches = useMemo(() => {
    const terms = searchKey(query).split(" ");
    return entries.filter(entry =>
      (!topic || topic === entry.topic) && terms.every(term => entry.search.includes(term))
    );
  }, [entries, query, topic]);
  function add(entry) {
    const card = createCard({
      front: entry.front, back: entry.front, notes: chunkNotes(entry),
      level: entry.level, deck: mode ? "Modèles à compléter" : "Français parlé",
    });
    const frontKey = searchKey(card.front);
    set(state => state.cards.some(existing => searchKey(existing.front) === frontKey) ? state
      : { ...state, cards: [...state.cards, card] });
  }
  return (
    <section className="panel routine-stack chunk-library" aria-labelledby="chunks-library-title">
      <h2 id="chunks-library-title">L’essentiel du français parlé</h2>
      <div className="chunk-views" role="group" aria-label="Type de pratique">
        {["Expressions", "Modèles à compléter"].map((label, index) =>
          <Button key={label} tone={mode === index ? "primary" : "secondary"} aria-pressed={mode === index}
            onClick={() => {
              if (mode === index) return;
              speech.stop();
              switchMode(index);
              choose("");
              show(pageSize);
            }}>{label}</Button>
        )}
      </div>
      <div className="chunk-filters">
        <input type="search" dir="auto" aria-label="Rechercher en français ou en arabe"
          placeholder="Rechercher en français ou en arabe" value={query}
          onChange={e => { search(e.target.value); show(pageSize); }} />
        <select aria-label="Situation" value={topic} onChange={e => { choose(e.target.value); show(pageSize); }}>
          <option value="">Toutes les situations</option>
          {topics.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <p className="caption" aria-live="polite">{matches.length
        ? `${matches.length} ${mode ? "modèle" : "expression"}${matches.length > 1 ? "s" : ""}`
        : "Aucun résultat. Essayez une autre recherche."}</p>
      <div className="chunk-results">
        {matches.slice(0, limit).map(entry => {
          const audioId = "library:" + entry.key;
          const added = saved.has(searchKey(entry.front));
          return <details className="chunk-entry" key={mode + ":" + entry.key} name="chunk-library-entry">
            <summary>
              <span><small>{entry.level} · {entry.topic}</small><strong lang="fr">{entry.label}</strong></span>
              <Icon name="down" size={18} />
            </summary>
            <div className="chunk-detail">
              <p lang="fr" className="chunk-example">{entry.front}</p>
              <ChunkAudio text={entry.front} id={audioId} speech={speech} />
              <details className="chunk-guidance">
                <summary><Icon name="eye" size={16} /> Voir le sens</summary>
                <ChunkGuidance entry={entry} />
              </details>
              {mode === 1 && <Practice model={entry} speech={speech} />}
              <Button tone="secondary" icon={added ? "check" : "plus"} disabled={added} onClick={() => add(entry)}>
                {added ? "Dans mes révisions" : "Ajouter aux révisions"}
              </Button>
            </div>
          </details>;
        })}
      </div>
      {limit < matches.length && <Button tone="secondary" onClick={() => show(limit + pageSize)}>Afficher plus</Button>}
    </section>
  );
}
