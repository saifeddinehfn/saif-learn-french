"use client";
import { useMemo, useState } from "react";
import { Button, IconButton, Icon } from "./ui";
import { complete, searchKey } from "../lib/chunk-text.mjs";
import { everydayExpressions, everydayModels } from "../lib/everyday-chunks.mjs";
import { createCard } from "../lib/learning.mjs";

const collections = [everydayExpressions, everydayModels].map(entries => entries.map(entry => ({
  ...entry,
  key: searchKey(entry.label),
  search: searchKey([entry.label, entry.front, entry.back, entry.usage, entry.how, entry.time].join(" ")),
})));
const pageSize = 10;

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
  const phrase = complete(model.prefix, value, model.suffix, "+");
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

export default function ChunkModels({ cards, set, level, speech }) {
  const [mode, switchMode] = useState(0);
  const [query, search] = useState("");
  const [topic, choose] = useState("");
  const [limit, show] = useState(pageSize);
  const entries = collections[mode];
  const topics = [...new Set(entries.map(entry => entry.topic))];
  const saved = useMemo(() => new Set(cards.map(card => searchKey(card.front))), [cards]);
  const terms = searchKey(query).split(" ");
  const matches = entries.filter(entry =>
    (!topic || topic === entry.topic) && terms.every(term => entry.search.includes(term))
  );
  function add(entry) {
    const card = createCard({ ...entry, level, deck: mode ? "Modèles à compléter" : "Français parlé" });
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
              <span><small>{entry.topic}</small><strong lang="fr">{entry.label}</strong></span>
              <Icon name="down" size={18} />
            </summary>
            <div className="chunk-detail">
              <p lang="fr" className="chunk-example">{entry.front}</p>
              <p lang="ar" dir="rtl" className="chunk-meaning">{entry.back}</p>
              <ChunkAudio text={entry.front} id={audioId} speech={speech} />
              <dl lang="ar" dir="rtl" className="chunk-details-list">
                <div><dt>متى تستعملها؟</dt><dd dir="auto">{entry.usage}</dd></div>
                <div><dt>كيف تستعملها؟</dt><dd dir="auto">{entry.how}</dd></div>
                <div><dt>الزمن</dt><dd dir="auto">{entry.time}</dd></div>
              </dl>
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
