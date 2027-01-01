"use client";
import { useMemo, useState } from "react";
import { Button, IconButton, Icon, Sheet } from "./ui";
import { searchKey } from "../lib/chunk-text.mjs";
import { assemble, oralCatalog, savedExample } from "../lib/oral.mjs";
import { chunkNotes, guidanceFields, readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { createCard } from "../lib/learning.mjs";

const pageSize = 10;

function Dialogue({ before, front, after, variant, variantMeaning, speech }) {
  const [stage, setStage] = useState(0);
  const line = (text, mine = false) => <div className={mine ? "my-reply" : ""}>
    <small>{mine ? "Toi" : "Interlocuteur"}</small>
    <div lang="fr" dir="ltr">{text}</div>
  </div>;
  function close() { speech?.stop(); setStage(0); }
  return <section className="chunk-scene">
    <strong lang="ar" dir="rtl">كيف تدخل العبارة في الحوار؟</strong>
    {line(before)}{line(front, true)}{line(after)}
    {variant && <div className="chunk-variant">
      <small lang="ar" dir="rtl">جرّب العبارة في مثال آخر</small>
      <div lang="fr">{variant}</div>
      <div lang="ar" dir="rtl">{variantMeaning}</div>
    </div>}
    <Button tone="secondary" onClick={() => { speech?.stop(); setStage(1); }}>À toi de répondre</Button>
    {stage > 0 && <Sheet title="À toi de répondre" onClose={close}>
      <div className="chunk-scene">
        <p lang="ar" dir="rtl">تخيّل أن شخصًا يخاطبك بهذه الجملة. أجب بصوت مرتفع بالفرنسية قبل كشف الردّ.</p>
        {line(before)}
        {speech && <Button tone="ghost" icon="volume" onClick={() => speech.speak(before, { id: "dialogue-prompt", chunk:true, direction: "Amorce un échange qui appelle la réponse suivante : " + front.slice(0,160) })}>Écouter la réplique</Button>}
        {stage === 1 ? <Button onClick={() => setStage(2)}>Voir la réponse</Button> : <>
          {line(front, true)}{line(after)}
          <p lang="ar" dir="rtl">كيف ستواصل الحديث بعد ردّه؟ أضف تفصيلًا من حياتك أو اطرح سؤال متابعة.</p>
          <Button onClick={() => setStage(1)}>Réessayer</Button>
        </>}
      </div>
    </Sheet>}
  </section>;
}

export function ChunkGuidance({ entry, notes, card, speech, onExplain }) {
  const saved = readChunkNotes(notes);
  const source = entry || (card && savedExample(card.level, card.front));
  const front = card?.front || entry?.front;
  const values = { ...source, ...saved };
  if (source && saved.how?.startsWith("خلي القالب")) {
    values.how = source.how;
    values.usage = source.usage;
  }
  if (values.translation && values.meaning && searchKey(values.translation) === searchKey(values.meaning))
    delete values.meaning;
  const scene = front && values.before && values.after;
  const challenge = values.challengeAr && values.solutionFr;
  const fields = guidanceFields.filter(([key]) => values[key] &&
    !(challenge && ["challengeAr", "solutionFr"].includes(key)) &&
    !(scene && ["before", "after", "variant", "variantMeaning"].includes(key)));
  return <>
    {fields.length > 0 && <dl lang="ar" dir="rtl" className="chunk-details-list">
      {fields.map(([key, label]) => (
        <div key={key}><dt>{label}</dt><dd dir="auto">{values[key]}</dd>
          {speech && ["exampleOneFr","exampleTwoFr","variant","senseExampleFr"].includes(key) &&
            <dd><ChunkAudio text={values[key]} speech={speech} compact /></dd>}
          {key === "how" && source?.values && <dd lang="fr" dir="ltr">{source.label}</dd>}
        </div>
      ))}
    </dl>}
    {challenge && <section className="chunk-scene" key={"challenge:"+front}>
      <strong lang="ar" dir="rtl">حان دورك · عبّر عن الموقف بالفرنسية مستخدمًا التركيب نفسه قبل كشف الإجابة.</strong>
      <p lang="ar" dir="rtl">{values.challengeAr}</p>
      <details>
        <summary lang="ar" dir="rtl">عرض إجابة ممكنة</summary>
        <p lang="fr" dir="ltr">{values.solutionFr}</p>
        {speech && <ChunkAudio local text={values.solutionFr} speech={speech} />}
      </details>
    </section>}
    {scene && <Dialogue key={front} before={values.before} after={values.after} front={front}
      variant={values.variant} variantMeaning={values.variantMeaning} speech={speech} />}
    {saved.previous && <p dir="auto" className="chunk-usage">{saved.previous}</p>}
    {!values.translation && !values.meaning && card?.back && card.back !== front && <p dir="auto">{card.back}</p>}
    {(!scene || !(values.meaning || values.translation)) && onExplain &&
      <Button tone="secondary" icon="spark" onClick={onExplain}>Compléter dans l’éditeur Gemini</Button>}
  </>;
}

export function ChunkAudio({ text, speech, id = text, compact = false, direction = "", local = false }) {
  const active = speech.playing === id;
  const loading = active && speech.loading;
  const label = loading ? "Annuler l’audio" : active ? "Arrêter" : "Écouter";
  const play = options => speech.speak(text, { id, direction, chunk:local, ...options });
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
  const phrase = assemble(model, value);
  const example = model.values?.includes(value) && savedExample(model.level, phrase);
  return <div className="chunk-practice">
    {model.values && <>
      <strong>{model.cue} · {model.values.length} phrases guidées</strong>
      <p lang="fr">{model.label} → <strong>{model.value}</strong></p>
      <span className="field-help">Garde la structure et change le bloc entre crochets.</span>
      <div className="row wrap">
        {model.values.map(word => <Button key={word} tone="ghost" className="small"
          aria-pressed={word === value} onClick={() => { speech.stop(); change(word); }}>{word}</Button>)}
      </div>
    </>}
    <label>
      À toi de compléter
      <span lang="fr" className="field-help">{model.label}</span>
      <input lang="fr" maxLength={160} placeholder={model.value} value={value}
        onChange={e => { speech.stop(); change(e.target.value); }} />
    </label>
    {value.trim() && <div className="row wrap">
      <span lang="fr">{phrase}</span>
      {example && <span dir="rtl" lang="ar">{example.meaning}</span>}
      <ChunkAudio text={phrase} direction={voiceDirection(example || model)} id={model.key + ":practice"} speech={speech} compact />
    </div>}
  </div>;
}

function Reflex({ entries, speech, onPractice }) {
  const [index, next] = useState(0);
  const [start] = useState(() => Math.floor(Math.random() * entries.length));
  const [revealed, reveal] = useState(false);
  const entry = entries[(start + index) % entries.length];
  return <details className="chunk-entry" onToggle={e => {
    onPractice(e.currentTarget.open);
    if (!e.currentTarget.open) { speech.stop(); reveal(false); }
  }}>
    <summary>Réflexe oral · sans traduction <Icon name="down" size={18} /></summary>
    <div className="chunk-detail">
      <small>{index + 1} / {entries.length} · Lis la situation, détourne les yeux et réponds en trois secondes.</small>
      <strong lang="fr">{entry.topic} · {entry.cue}</strong>
      {entry.before && <p lang="fr">Interlocuteur · {entry.before}</p>}
      <p lang="fr">À utiliser · {entry.value}</p>
      {revealed ? <>
        <p className="chunk-example">{entry.front}</p>
        <ChunkAudio speech={speech} text={entry.front} direction={voiceDirection(entry)} id={"reflex:" + entry.key} />
        {entry.after && <p lang="fr">Interlocuteur · {entry.after}</p>}
        <p>Redis ta réponse sans lire. Change un détail de ta vie, puis pose une question pour poursuivre l’échange.</p>
      </> : <Button tone="secondary" onClick={() => reveal(true)}>Voir une réponse</Button>}
      {entries.length > 1 && <Button tone="ghost" onClick={() => {
        speech.stop();
        reveal(false);
        next((index + 1) % entries.length);
      }}>{index + 1 === entries.length ? "Recommencer" : "Autre situation"}</Button>}
    </div>
  </details>;
}

export default function ChunkModels({ cards, set, speech, level }) {
  const [practicing, practice] = useState(false);
  const [mode, switchMode] = useState(0);
  const [query, search] = useState("");
  const [topic, choose] = useState("");
  const [limit, show] = useState(pageSize);
  const entries = oralCatalog(level)[mode];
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
              practice(false);
              switchMode(index);
              choose("");
              show(pageSize);
            }}>{label}</Button>
        )}
      </div>
      <div className="chunk-filters">
        <input type="search" dir="auto" aria-label="Rechercher en français ou en arabe"
          placeholder="Rechercher en français ou en arabe" value={query}
          onChange={e => { speech.stop(); practice(false); search(e.target.value); show(pageSize); }} />
        <select aria-label="Situation" value={topic} onChange={e => { speech.stop(); practice(false); choose(e.target.value); show(pageSize); }}>
          <option value="">Toutes les situations</option>
          {topics.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <p className="caption" aria-live="polite">{matches.length
        ? `${matches.length} ${mode ? "modèle" : "expression"}${matches.length > 1 ? "s" : ""}`
        : "Aucun résultat. Essayez une autre recherche."}</p>
      {matches[0]?.values && <Reflex key={JSON.stringify([mode, topic, query])} entries={matches} speech={speech} onPractice={practice} />}
      {!practicing && <>
      <div className="chunk-results">
        {matches.slice(0, limit).map(entry => {
          const audioId = "library:" + entry.key;
          const added = saved.has(searchKey(entry.front));
          return <details className="chunk-entry" key={mode + ":" + entry.key} name="chunk-library-entry">
            <summary>
              <span><small>{entry.level} · {entry.topic}</small><strong lang="fr">{mode ? entry.label : entry.front}</strong></span>
              <Icon name="down" size={18} />
            </summary>
            <div className="chunk-detail">
              <p lang="fr" className="chunk-example">{entry.front}</p>
              <ChunkAudio text={entry.front} direction={voiceDirection(entry)} id={audioId} speech={speech} />
              <details className="chunk-guidance">
                <summary><Icon name="eye" size={16} /> Voir le sens et le dialogue</summary>
                <ChunkGuidance entry={entry} speech={speech} />
              </details>
              {(entry.values || mode === 1) && <Practice model={entry} speech={speech} />}
              <Button tone="secondary" icon={added ? "check" : "plus"} disabled={added} onClick={() => add(entry)}>
                {added ? "Dans mes révisions" : "Ajouter aux révisions"}
              </Button>
            </div>
          </details>;
        })}
      </div>
      {limit < matches.length && <Button tone="secondary" onClick={() => show(limit + pageSize)}>Afficher plus</Button>}
      </>}
    </section>
  );
}
