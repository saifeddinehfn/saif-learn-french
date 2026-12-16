"use client";
import { readDeviceKey, saveDeviceKey } from "../lib/device-key.mjs";
import { useEffect, useMemo, useState } from "react";
import {
  Arabic,
  Button,
  Icon,
  IconButton,
  Pill,
  ProgressRing,
  Recorder,
} from "../components/ui";
import ChunkModels, { ChunkAudio, ChunkGuidance } from "../components/ChunkModels";
import { CardEditor } from "../components/CardEditor";
import GeminiSettings from "../components/GeminiSettings";
import { Listening } from "../components/Listening";
import Notebook from "../components/Notebook";
import Grammar from "../components/Grammar";
import { completedRules, dailyRule, recordRule, visitGrammar } from "../lib/grammar.mjs";
import useSpeech from "../components/useSpeech";
import {
  dayKey,
  computeDue,
  scheduleReview,
  reviewPreview,
  cardFingerprint,
  createCard,
} from "../lib/learning.mjs";
import {
  routine,
  minutes,
  resize,
  migrate,
  challengeDay,
  remaining,
  start,
  pause,
} from "../lib/routine.mjs";

import Account from "../components/Account";
import { accountRequest } from "../lib/account.mjs";


const nav = [
  ["input", "headphones", "Écoute"],
  ["shadow", "mic", "Shadowing"],
  ["cards", "cards", "Mes chunks"],
  ["grammar", "book", "Règles"],
  ["writing","edit","Écriture"],
];
const format = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
};
function Brand() {
  return (
    <a className="brand" href="/">
      <img src="/learn-french-logo.png" alt="" width="55" height="55" />
      <div>
        <strong>Saif Learn French</strong>
        <div className="flag-line">
          <i />
          <i />
          <i />
        </div>
      </div>
    </a>
  );
}
function Field({ label, value, onChange, hint }) {
  return (
    <label>
      {label}
      <textarea
        dir="auto"
        value={value || ""}
        placeholder={hint}
        maxLength={10000}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
function DeckReview({ speech, cards, now, onRate, onAdd }) {
  const [shown, setShown] = useState(null);
  const [repeatId, setRepeatId] = useState(null);
  const queue = computeDue(cards, now),
    card = queue.find(c => c.id === repeatId) || queue[0];
  if (!card)
    return (
      <div>
        <h3>
          {cards.length ? "Révisions terminées" : "Votre première expression"}
        </h3>
        <p className="muted">
          {cards.length
            ? "Les cartes reviendront à leur prochaine échéance."
            : "Enregistrez un chunk pour commencer le rappel actif."}
        </p>
        <Button tone="secondary" onClick={onAdd}>
          Ajouter un chunk
        </Button>
      </div>
    );
  const previews = reviewPreview(card, now);
  return (
    <div className="routine-stack">
      <Pill>{queue.length} à revoir</Pill>
      <h3 lang="fr">{card.front}</h3>
      <ChunkAudio text={card.front} speech={speech} />
      <p>Dans quelle situation utiliseriez-vous cette expression ?</p>
      {shown === card.id ? (
        <>
          <ChunkGuidance card={card} speech={speech} notes={card.notes} />

          <div className="row wrap">
            {Object.entries({
              again: "À répéter",
              hard: "Difficile",
              good: "Bien",
              easy: "Facile",
              veryEasy: "Très facile",
            }).map(([id, label]) => (
              <Button
                key={id}
                tone="secondary"
                onClick={() => {
                  setShown(null);
                  setRepeatId(id === "again" ? card.id : null);
                  onRate(card, id);
                }}
              >
                {label} · {previews[id].label}
              </Button>
            ))}
          </div>
        </>
      ) : (
        <Button icon="eye" onClick={() => setShown(card.id)}>
          Voir le sens
        </Button>
      )}
    </div>
  );
}
function ChunkImport({ cards, onImport, level }) {
  const [raw, setRaw] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  function inspect() {
    try {
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || !data.length || data.length > 500) throw Error("Collez un tableau JSON de 1 à 500 cartes.");
      const seen = new Set(cards.map(cardFingerprint));
      const next = [];
      for (const item of data) {
        if (!item || typeof item.front !== "string" || (item.back != null && typeof item.back !== "string"))
          throw Error("Chaque carte doit avoir une phrase dans front.");
        const card = createCard({ front: item.front, back: item.back || item.front, notes: item.notes, level });
        const key = cardFingerprint(card);
        if (!seen.has(key)) { seen.add(key); next.push(card); }
      }
      setPreview(next);
      setError("");
    } catch (e) { setPreview(null); setError(e.message); }
  }
  return <details className="panel routine-stack">
    <summary>Importer plusieurs chunks</summary>
    <label>Cartes JSON (front, notes)
      <textarea rows={6} value={raw} onChange={e => { setRaw(e.target.value); setPreview(null); setError(""); }} />
    </label>
    <Button onClick={inspect} disabled={!raw.trim()}>Vérifier les cartes</Button>
    {error && <p role="alert">{error}</p>}
    {preview && <div className="routine-stack">
      <p>{preview.length} nouvelles cartes (doublons ignorés).</p>
      {preview.map(c => <div key={c.id}><strong>{c.front}</strong>{c.notes && <ChunkGuidance notes={c.notes} />}</div>)}
      <Button disabled={!preview.length} onClick={() => { onImport(preview); setPreview(null); setRaw(""); }}>Ajouter les cartes</Button>
    </div>}
  </details>;
}

export default function Home() {
  const [session, switchTo] = useState(undefined);
  const [attempt,retry] = useState(0);
  const [problem, report] = useState("");
  function changeAccount(code, version, data) {
    const base = JSON.stringify(data);
    switchTo({code, version, data, base, mount:crypto.randomUUID()});
  }
  useEffect(() => {
    let generation = 0;
    async function restore() {
      const attempt=++generation;
      report(""); switchTo(undefined);
      const code='shared-v1';
      try {
        const remote=await accountRequest();
        if(attempt!==generation)return;
        let cached;
        try { cached=JSON.parse(localStorage.getItem('french-progress-'+code)); } catch {}
        if(cached?.state && cached.base && cached.version && JSON.stringify(cached.state)!==cached.base){
          switchTo({code,version:cached.version,data:cached.state,base:cached.base,mount:crypto.randomUUID()});
        } else changeAccount(code,remote.version,remote.state);
      } catch {if(attempt===generation)report("Le parcours partagé est indisponible. Réessayez dans un instant.");}
    }
    restore();
    return ()=>{generation++;};
  },[attempt]);
  if(session===undefined)return <main>{problem||"Chargement…"} {problem&&<button onClick={()=>retry(i=>i+1)}>Réessayer</button>}</main>;
  return <Workspace key={session.mount} session={session} changeAccount={changeAccount}/>;
}

function Workspace({ session, changeAccount }) {
  const [state, set] = useState(()=>migrate(session.data)),
    [now, tick] = useState(()=>Date.now()),
    [tab, setTab] = useState("today"),
    [chunkView, setChunkView] = useState("explore"),
    [onlyCurrent, filterSaved] = useState(false),
    [id, select] = useState(state.clock?.id || "input");
  const [editor, edit] = useState(null),
    [error, warn] = useState(""),
    [notice, notify] = useState("");
  const [apiKey, setKey] = useState(""),
    [settings, showSettings] = useState(false);
  const speech = useSpeech(apiKey);
  const done = useMemo(() => completedRules(state.days), [state.days]);
  useEffect(() => {
    let mounted = true;
    async function loadKey() {
      try {
        const legacy = localStorage.getItem("saif-gemini-key");
        if (legacy) {
          if (mounted) setKey(legacy);
          await saveDeviceKey(legacy);
          localStorage.removeItem("saif-gemini-key");
        } else {
          const key = await readDeviceKey();
          if (mounted) setKey(key);
        }
      } catch {}
    }
    loadKey();
    const interval=setInterval(()=>tick(Date.now()),500);
    navigator.serviceWorker?.register("/sw.js").catch(()=>{});
    return ()=>{ mounted = false; clearInterval(interval); };
  },[]);
  useEffect(() => {
    if (state?.clock && state.clock.end <= now) set((s) => pause(s, now));
  }, [state?.clock, now]);
  const date = dayKey(now);
  const daily = useMemo(() => dailyRule(state.days, date), [state.days, date]);
  useEffect(() => {
    if (tab === "practice" && id === "grammar") set(s => visitGrammar(s, date));
  }, [tab, id, date]);
  if (!state)
    return (
      <main className="loading">
        <img src="/learn-french-logo.png" alt="Saif Learn French" />
      </main>
    );
  const day = state.days[date] || {},
    number = challengeDay(state.start, date);
  const step = routine.find((t) => t.id === id),
    left = (t) => remaining(state, date, t.id, now),
    next = routine.find((t) => left(t) > 0);
  const duration = (t) => minutes(state, t.id, date);
  const total = routine.reduce((sum, t) => sum + duration(t), 0);
  const elapsed = total * 60000 - routine.reduce((sum, t) => sum + left(t), 0);
  const running = state.clock?.id === id && state.clock.date === date;
  const notes = day.notes || {};
  function note(field, value) {
    set((s) => {
      const d = s.days[date] || {};
      return {
        ...s,
        days: {
          ...s.days,
          [date]: { ...d, notes: { ...d.notes, [field]: value } },
        },
      };
    });
  }
  function go(view, technique) {
    speech.stop();
    setTab(view);
    if (technique) select(technique);
    notify("");
    window.scrollTo(0, 0);
  }
  function navigate(items) {
    return nav.map(([value, icon, label]) => (
      <button
        key={value}
        className={
          (value === "writing" ? tab === "writing" : tab === "practice" && id === (value === "cards" ? "chunks" : value))
            ? "active"
            : ""
        }
        aria-current={
          (value === "writing" ? tab === "writing" : tab === "practice" && id === (value === "cards" ? "chunks" : value))
            ? "page"
            : undefined
        }
        onClick={() => value === "writing" ? go("writing") : go("practice", value === "cards" ? "chunks" : value)}
      >
        <Icon name={icon} />
        <span>{label}</span>
      </button>
    ));
  }
  function rate(card, rating) {
    const reviewedAt = Date.now();
    tick(reviewedAt);
    set((s) => ({
      ...s,
      cards: s.cards.map((c) =>
        c.id === card.id && c.reviews === card.reviews
          ? scheduleReview(c, rating, reviewedAt)
          : c,
      ),
    }));
  }
  function save(card) {
    if (
      state.cards.some(
        (c) => c.id !== card.id && cardFingerprint(c) === cardFingerprint(card),
      )
    )
      throw Error("Cette expression existe déjà.");
    set((s) => ({
      ...s,
      cards: s.cards.some((c) => c.id === card.id)
        ? s.cards.map((c) => (c.id === card.id ? card : c))
        : [...s.cards, card],
    }));
    edit(null);
    notify("Chunk enregistré.");
  }
  const add = () => edit({});
  const field = (name, label, hint) => (
    <Field
      label={label}
      value={notes[name]}
      hint={hint}
      onChange={(v) => note(name, v)}
    />
  );
  const chunkLevel = state.level || "A2";
  const levelCards = state.cards.filter(card => (card.level || "A2") === chunkLevel);
  const savedCards = onlyCurrent ? levelCards : state.cards;
  const review = (
    <DeckReview key={chunkLevel} speech={speech} cards={levelCards} now={now} onRate={rate} onAdd={add} />
  );
  const list = (
    <div className="routine-list">
      {routine.map((t) => (
        <button key={t.id} onClick={() => go("practice", t.id)}>
          <span className="routine-icon">
            <Icon name={t.icon} />
          </span>
          <strong>{t.title}</strong>
          <span>
            {left(t) === 0
              ? "✓"
              : left(t) < duration(t) * 60000
                ? format(left(t))
                : duration(t) + " min"}
          </span>
          <Icon name="chevron" size={16} />
        </button>
      ))}
    </div>
  );
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
      <aside className="sidebar">
        <Brand />
        <nav className="side-nav">{navigate()}</nav>
        <div className="side-bottom">
          <div className="sidebar-note">
            <strong>Mon défi de français</strong>Jour {number} / 400
          </div>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <Brand />
          <div className="topbar-caption">VOTRE FRANÇAIS, AU QUOTIDIEN</div>
          <Button
            tone="secondary"
            icon="settings"
            onClick={() => showSettings(true)}
          >
            Gemini
          </Button>
          <button
            className="arabic-toggle"
            aria-pressed={state.help}
            onClick={() => set((s) => ({ ...s, help: !s.help }))}
          >
            مساعدة بالعربية
          </button>
        </header>
        <main id="main" className="page routine-stack">
          <Account state={state} set={set} code={session?.code} changeAccount={changeAccount} initialVersion={session?.version} ready={session?.base} />
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
          {tab === "writing" && <Notebook apiKey={apiKey} settings={() => showSettings(true)} />}
          {tab === "today" && (
            <>
              <header className="page-header">
                <div>
                  <div className="eyebrow">
                    {new Date(date + "T12:00:00Z").toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </div>
                  <h1>On parle français ?</h1>
                </div>
                <Pill>Jour {number} / 400</Pill>
              </header>
              <article className="hero">
                <div>
                  <div className="hero-label">MA SÉANCE DU JOUR</div>
                  <h2>
                    {next ? total + " minutes de français" : "Séance terminée"}
                  </h2>
                  <p className="hero-description">
                    {next
                      ? "Écoutez, imitez, révisez vos chunks et pratiquez la règle du jour."
                      : "Vos quatre techniques sont terminées pour aujourd’hui."}
                  </p>
                  <Button
                    tone="white"
                    icon="play"
                    onClick={() =>
                      next
                        ? go("practice", state.clock?.id || next.id)
                        : go("practice", "chunks")
                    }
                  >
                    {next
                      ? elapsed
                        ? "Continuer ma séance"
                        : "Commencer ma séance"
                      : "Voir mes chunks"}
                  </Button>
                </div>
                <div className="hero-art">
                  <img src="/learn-french-logo.png" alt="" />
                </div>
              </article>
              <button className="panel daily-rule" onClick={() => go("practice", "grammar")}>
                <span className="routine-icon"><Icon name="book" /></span>
                <span>
                  <span className="eyebrow">{daily.review ? "Révision du jour" : "Règle du jour"} · {daily.lesson.level}</span>
                  <strong>{daily.lesson.title}</strong>
                </span>
                {done.has(daily.lesson.id) && <Pill>✓</Pill>}
                <Icon name="chevron" size={18} />
              </button>
              <section className="panel">
                <div className="routine-heading">
                  <div>
                    <h2>Ma routine</h2>
                    <p>
                      {Math.floor(elapsed / 60000)} / {total} min
                    </p>
                  </div>
                  <ProgressRing
                    value={elapsed / (total * 600)}
                    label="Progression quotidienne"
                  />
                </div>
                {list}
              </section>
            </>
          )}
          {tab === "practice" && (
            <>
              <div className={id === "grammar" ? "routine-heading" : "page-header"}>
                <div>
                  {id !== "grammar" && <div className="eyebrow">SÉANCE DU JOUR</div>}
                  <h1>{step.title}</h1>
                </div>
                <Pill>{duration(step)} min</Pill>
              </div>
              {id !== "grammar" && <label>
                Technique
                <select
                  value={id}
                  onChange={(e) => go("practice", e.target.value)}
                >
                  {routine.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} · {duration(t)} min
                    </option>
                  ))}
                </select>
              </label>}
              {id === "grammar" && (
                <Grammar apiKey={apiKey} settings={() => showSettings(true)} key={date} daily={daily} done={done} speech={speech} help={state.help}
                  onComplete={ruleId => set(s => recordRule(s, date, ruleId))} />
              )}
              <section className="panel routine-stack">
                <div className="routine-heading">
                  <strong className="routine-clock" role="timer">
                    {format(left(step))}
                  </strong>
                  <Button
                    disabled={!left(step)}
                    icon={running ? "pause" : "play"}
                    onClick={() => {
                      const n = Date.now();
                      tick(n);
                      set((s) => (running ? pause(s, n) : start(s, id, n)));
                    }}
                  >
                    {running
                      ? "Pause"
                      : !left(step)
                        ? "Terminée"
                        : left(step) < duration(step) * 60000
                          ? "Reprendre"
                          : "Démarrer"}
                  </Button>
                </div>
                <form
                  key={id + duration(step)}
                  className="row wrap"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = Number(e.currentTarget.elements.duration.value);
                    set((s) => resize(s, id, v, Date.now()));
                  }}
                >
                  <label>
                    Durée en minutes
                    <input
                      name="duration"
                      type="number"
                      min="1"
                      max="240"
                      defaultValue={duration(step)}
                      required
                    />
                  </label>
                  <Button type="submit" tone="ghost">
                    Ajuster la durée
                  </Button>
                </form>
                <p>{step.guide}</p>
                {state.help && <Arabic>{step.ar}</Arabic>}
                {state.clock && !running && (
                  <p className="caption">
                    En cours ·{" "}
                    {routine.find((t) => t.id === state.clock.id)?.title}.
                    Démarrer ici suspend ce minuteur.
                  </p>
                )}
              </section>
              {id !== "grammar" && (
                <label>
                  Niveau de travail
                  <select
                    value={state.level || "A2"}
                    onChange={(e) => {
                      const level = e.target.value;
                      speech.stop();
                      set((s) => ({ ...s, level }));
                    }}
                  >
                    {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </label>
              )}
              {id !== "grammar" && <section className="panel routine-stack" key={id}>
                {["input", "shadow"].includes(id) && (
                  <>
                    <Listening
                      apiKey={apiKey}
                      level={state.level || "A2"}
                      notes={notes}
                      note={note}
                      shadow={id === "shadow"}
                      speech={speech}
                    />
                    {id === "shadow" ? (
                      <Recorder />
                    ) : (
                      field(
                        "gist",
                        "L’idée que j’ai comprise",
                        "De quoi parle cet extrait ?",
                      )
                    )}
                  </>
                )}
                {id === "chunks" && (
                  <>
                    <div className="page-header">
                      <h2>Mes chunks</h2>
                      <Button icon="plus" onClick={add}>
                        Ajouter un chunk
                      </Button>
                    </div>
                    <div className="row wrap" role="group" aria-label="Atelier des chunks">
                      {[["explore", "Explorer"], ["review", "Réviser"], ["saved", "Mes cartes"]].map(([view, label]) => (
                        <Button key={view} aria-pressed={chunkView === view}
                          tone={chunkView === view ? "primary" : "secondary"}
                          onClick={() => { speech.stop(); setChunkView(view); }}>{label}</Button>
                      ))}
                    </div>
                    {speech.error && <p role="alert">{speech.error}</p>}
                    {chunkView === "explore" && <ChunkModels key={chunkLevel} level={chunkLevel} cards={state.cards} set={set} speech={speech} />}
                    {chunkView === "review" && <section className="panel routine-stack">{review}</section>}
                    {chunkView === "saved" && <>
                      <ChunkImport cards={state.cards} level={state.level || "A2"} onImport={incoming => {
                        set(s => {
                          const seen = new Set(s.cards.map(cardFingerprint));
                          const added = incoming.filter(c => {
                            const key = cardFingerprint(c);
                            if (seen.has(key)) return false;
                            seen.add(key); return true;
                          });
                          return { ...s, cards: [...s.cards, ...added] };
                        });
                        notify("Import terminé.");
                      }} />
                      <section className="panel routine-stack">
                        <h3>Mes expressions · {savedCards.length}</h3>
                        <div className="row wrap" role="group" aria-label="Filtrer mes cartes">
                          <Button tone={onlyCurrent ? "secondary" : "primary"} aria-pressed={!onlyCurrent}
                            onClick={() => { speech.stop(); filterSaved(false); }}>Tous les niveaux ({state.cards.length})</Button>
                          <Button tone={onlyCurrent ? "primary" : "secondary"} aria-pressed={onlyCurrent}
                            onClick={() => { speech.stop(); filterSaved(true); }}>{chunkLevel} ({levelCards.length})</Button>
                        </div>
                        {!savedCards.length && <p className="muted">{state.cards.length
                          ? "Aucune carte à ce niveau. Sélectionnez Tous les niveaux."
                          : "Ajoutez une expression du catalogue ou créez votre propre carte."}</p>}
                        {savedCards.map((c) => (
                          <div className="routine-heading chunk-row" key={c.id}>
                            <div>
                              <strong>{c.front}</strong> <small>{c.level || "A2"}</small>
                              <details><summary><Icon name="eye" size={16}/> Voir le sens et le dialogue</summary><ChunkGuidance card={c} speech={speech} notes={c.notes} onExplain={() => edit(c)} /></details>
                              <small>
                                {c.suspended
                                  ? "En pause"
                                  : new Date(c.dueAt).toLocaleDateString("fr-FR")}
                              </small>
                            </div>
                            <div className="row wrap"><ChunkAudio text={c.front} id={"saved:" + c.id} speech={speech} compact /><IconButton name="edit" label="Modifier le chunk" onClick={() => edit(c)}/><button className="text-button" onClick={()=>{
                              if(window.confirm("Supprimer ce chunk pour tous les appareils ?"))set(s=>({...s,cards:s.cards.filter(card=>card.id!==c.id)}));
                            }}>Supprimer</button></div>
                          </div>
                        ))}
                      </section>
                    </>}
                  </>
                )}
              </section>}
              <div className="row wrap">
                <Button
                  tone="secondary"
                  onClick={() => {
                    const index = routine.indexOf(step);
                    index === routine.length - 1
                      ? go("today")
                      : go("practice", routine[index + 1].id);
                  }}
                >
                  {step === routine.at(-1)
                    ? "Retour à ma routine"
                    : "Technique suivante"}
                </Button>
              </div>
            </>
          )}
          {notice && <p role="status">{notice}</p>}
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Navigation mobile">
        {navigate()}
      </nav>
      {settings && (
        <GeminiSettings
          apiKey={apiKey}
          onClose={() => showSettings(false)}
          onSave={async (value) => {
            await saveDeviceKey(value);
            localStorage.removeItem("saif-gemini-key");
            if (value) navigator.storage?.persist?.().catch(()=>{});
            setKey(value);
          }}
        />
      )}
      {editor && (
        <CardEditor
          apiKey={apiKey}
          speech={speech}
          level={state.level || "A2"}
          card={editor}
          onClose={() => { speech.stop(); edit(null); }}
          onSave={card => { speech.stop(); save(card); }}
        />
      )}
    </div>
  );
}
