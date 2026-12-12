"use client";
import { useMemo, useState } from "react";
import { Button, IconButton, Icon } from "./ui";
import { models, searchKey } from "../lib/chunk-models.mjs";
import { createCard } from "../lib/learning.mjs";

const topics = [...new Set(models.map(m => m.topic))];
const entries = models.map(m => ({
  ...m, key: searchKey(m.front), search: searchKey(m.front+" "+m.back)
}));
const size = 20;

export default function ChunkModels({ cards, set, level, speak }) {
  const [query, search] = useState("");
  const [topic, choose] = useState("");
  const [page, go] = useState(0);
  const saved = useMemo(() => new Set(cards.map(c => searchKey(c.front))), [cards]);
  const matches = useMemo(() => {
    const key = searchKey(query);
    return entries.filter(m => (!topic || topic === m.topic) && m.search.includes(key));
  }, [topic, query]);
  const visible = matches.slice(page*size, (page+1)*size);
  const fresh = visible.filter(m => !saved.has(m.key));
  function add(items) {
    const incoming = items.map(m => createCard({
      front:m.front, back:m.back, notes:m.notes, level, deck:"Français parlé"
    }));
    set(s => {
      const seen = new Set(s.cards.map(c => searchKey(c.front)));
      const next = incoming.filter(c => !seen.has(searchKey(c.front)));
      return next.length ? {...s, cards:[...s.cards,...next]} : s;
    });
  }
  return (
    <details open className="panel routine-stack">
      <summary><strong>Français parlé · {models.length.toLocaleString("fr-FR")} phrases modèles</strong></summary>
      <p className="muted">Écoutez les phrases et ajoutez celles que vous voulez travailler à vos révisions.</p>
      <input type="search" dir="auto" aria-label="Rechercher en français ou en arabe"
        placeholder="Rechercher en français ou en arabe" value={query}
        onChange={e => { search(e.target.value); go(0); }} />
      <select aria-label="Thème" value={topic} style={{maxWidth:"100%"}}
        onChange={e => { choose(e.target.value); go(0); }}>
        <option value="">Tous les thèmes</option>
        {topics.map(t => <option key={t}>{t}</option>)}
      </select>
      {!matches.length ? <p>Aucun résultat. Essayez un autre mot ou un autre thème.</p> : <>
        <div className="row wrap">
          <Button tone="secondary" disabled={!page} onClick={() => go(page-1)}>Précédent</Button>
          <span aria-live="polite">{page*size+1}–{page*size+visible.length} sur {matches.length}</span>
          <Button tone="secondary" disabled={(page+1)*size>=matches.length} onClick={() => go(page+1)}>Suivant</Button>
          <Button disabled={!fresh.length} onClick={() => add(fresh)}>
            {fresh.length ? "Ajouter à mes révisions ("+fresh.length+")" : "Page ajoutée"}
          </Button>
        </div>
        {visible.map(m => <div className="routine-heading chunk-row" key={m.key}>
          <div>
            <small>{m.topic}</small>
            <div><strong lang="fr">{m.front}</strong></div>
            <details>
              <summary><Icon name="eye" size={16}/> Voir le sens</summary>
              <p lang="ar" dir="rtl">{m.back}</p>
              <p style={{whiteSpace:"pre-line"}}>{m.notes}</p>
            </details>
          </div>
          <div className="row wrap">
            <IconButton name="volume" label={"Écouter "+m.front} onClick={() => speak(m.front)}/>
            <Button tone="secondary" disabled={saved.has(m.key)} onClick={() => add([m])}>
              {saved.has(m.key) ? "Déjà ajoutée" : "Ajouter"}
            </Button>
          </div>
        </div>)}
      </>}
    </details>
  );
}
