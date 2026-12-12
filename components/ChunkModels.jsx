"use client";
import { useMemo, useState } from "react";
import { Button, IconButton, Icon } from "./ui";
import { models, searchKey } from "../lib/chunk-models.mjs";
import { templates, complete } from "../lib/spoken-templates.mjs";
import { createCard } from "../lib/learning.mjs";

const index = rows => rows.map(m => ({
  ...m, key: searchKey(m.front), search: searchKey(m.front+" "+m.back+" "+(m.pattern || "")+" "+(m.usage || ""))
}));
const collections = [index(models), index(templates)];
const size = 20;

export function ChunkAudio({ text, speech }) {
  const active = speech.playing === text;
  return <div className="row wrap" role="group" aria-label={"Audio · "+text}>
    <Button tone="secondary" icon="volume" onClick={() => speech.speak(text)}>Écouter</Button>
    <Button tone="secondary" onClick={() => speech.speak(text,{rate:0.72})}>Lent</Button>
    <Button tone="secondary" onClick={() => speech.speak(text,{repeat:3})}>Répéter ×3</Button>
    {active && <Button tone="secondary" onClick={speech.stop}>Arrêter</Button>}
  </div>;
}

function Practice({ model, speak }) {
  const [value, change] = useState("");
  const phrase = complete(model.prefix, value, model.suffix, model.kind);
  return <details>
    <summary>À toi de compléter</summary>
    <div className="routine-stack">
      <label>{model.pattern}
        <input aria-label={"Compléter "+model.pattern} maxLength={160}
          placeholder={model.value} value={value} onChange={e => change(e.target.value)} />
      </label>
      {value.trim() && <div className="row wrap">
        <span lang="fr" style={{overflowWrap:"anywhere"}}>{phrase}</span>
        <IconButton name="volume" label="Écouter ma phrase" onClick={() => speak(phrase)} />
      </div>}
    </div>
  </details>;
}

export default function ChunkModels({ cards, set, level, speech }) {
  const speak = speech.speak;
  const [mode, switchMode] = useState(0);
  const entries = collections[mode];
  const topics = useMemo(() => [...new Set(entries.map(m => m.topic))], [entries]);
  const [query, search] = useState("");
  const [topic, choose] = useState("");
  const [page, go] = useState(0);
  const saved = useMemo(() => new Set(cards.map(c => searchKey(c.front))), [cards]);
  const matches = useMemo(() => {
    const key = searchKey(query);
    return entries.filter(m => (!topic || topic === m.topic) && m.search.includes(key));
  }, [topic, query, entries]);
  const visible = matches.slice(page*size, (page+1)*size);
  const fresh = visible.filter(m => !saved.has(m.key));
  function add(items) {
    const incoming = items.map(m => createCard({
      front:m.front, back:m.back, notes:m.notes, level, deck:mode ? "Modèles à compléter" : "Français parlé"
    }));
    set(s => {
      const seen = new Set(s.cards.map(c => searchKey(c.front)));
      const next = incoming.filter(c => !seen.has(searchKey(c.front)));
      return next.length ? {...s, cards:[...s.cards,...next]} : s;
    });
  }
  return (
    <details open className="panel routine-stack">
      <summary><strong>Français parlé · 4 000 phrases et 1 000 modèles</strong></summary>
      <div className="row wrap">
        {["4 000 phrases", "1 000 modèles à compléter"].map((label,i) =>
          <Button key={label} tone={mode===i ? "primary" : "secondary"} aria-pressed={mode===i}
            onClick={() => { if(mode!==i){ switchMode(i); choose(""); search(""); go(0); } }}>{label}</Button>)}
      </div>
      {mode===1 && <p className="muted">Remplace la partie entre crochets. La traduction et les révisions concernent l’exemple original.</p>}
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
        {visible.map(m => <div className="routine-heading chunk-row" key={m.key} style={mode ? {flexWrap:"wrap", alignItems:"flex-start"} : undefined}>
          <div>
            <small>{m.topic}</small>
            {mode===1 ? <>
              <div><strong lang="fr">{m.pattern}</strong></div>
              <p lang="fr">Exemple · {m.front}</p>
              <ChunkAudio text={m.front} speech={speech} />
              <div lang="ar" dir="rtl" style={{textAlign:"start", lineHeight:1.75,marginBlock:"0.75rem"}}>
                <p><strong>معنى المثال</strong> · {m.back}</p>
                <p><strong>متى تستعمل النموذج؟</strong> {m.usage}.</p>
                <p><strong>طريقة التركيب</strong> · {m.hint}.</p>
                <p>الجزء الذي يمكنك تغييره · <bdi lang="fr" dir="ltr">{m.value}</bdi></p>
              </div>
              <Practice model={m} speak={speak} />
            </> : <div><strong lang="fr">{m.front}</strong></div>}
            {mode===0 && <details>
              <summary><Icon name="eye" size={16}/> Voir le sens</summary>
              <p lang="ar" dir="rtl">{m.back}</p>
              {mode===0 && <p style={{whiteSpace:"pre-line"}}>{m.notes}</p>}
            </details>}
          </div>
          <div className="row wrap">
            {mode===0 && <IconButton name="volume" label={"Écouter "+m.front} onClick={() => speak(m.front)}/>}
            <Button tone="secondary" disabled={saved.has(m.key)} onClick={() => add([m])}>
              {saved.has(m.key) ? "Déjà ajoutée" : "Ajouter"}
            </Button>
          </div>
        </div>)}
      </>}
    </details>
  );
}
