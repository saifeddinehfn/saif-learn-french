"use client";
import { readDeviceKey, saveDeviceKey } from "../lib/device-key.mjs";
import { useEffect, useState } from "react";
import {
  Arabic,
  Button,
  Icon,
  IconButton,
  Pill,
  ProgressRing,
  ResumeAudio,
} from "../components/ui";
import {searchKey} from "../lib/chunk-text.mjs";
import {rateChunk} from "../lib/chunk-plan.mjs";
import SavedTools from "../components/SavedTools";
import ChunkReview from "../components/ChunkReview";
import ChunkModels, { ChunkAudio, ChunkGuidance } from "../components/ChunkModels";
import { LevelReview } from "../components/StudyTools";
import { CardEditor } from "../components/CardEditor";
import GeminiSettings from "../components/GeminiSettings";
import { Listening } from "../components/Listening";
import Sens from "../components/Sens";
import DailyPath from "../components/DailyPath";
import Speaking from "../components/Speaking";
import Reader from "../components/Reader";
import Notebook from "../components/Notebook";
import Grammar from "../components/Grammar";
import { readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import useSpeech from "../components/useSpeech";
import {
  dayKey,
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
  ["oral", "headphones", "Écoute & shadowing"],
  ["cards", "cards", "Mes chunks"],
  ["grammar", "book", "Règles"],
  ["writing","edit","Écriture"],
  ["reading","reader","Lecture"],
  ["speaking","chat","Parler"],
  ["sens","globe","Sens"],
];
const format = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
};
function Brand() {
  return (
    <a className="brand" href="/" aria-label="Saif Learn French">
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
        if(cached?.state && cached.state.reviewEpoch!==remote.state.reviewEpoch) {
          try { localStorage.setItem("french-before-writing-"+code, JSON.stringify(cached)); } catch {}
          cached=null;
        }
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
    [workshop,launchWorkshop]=useState(null),
    [tab, setTab] = useState("today"),
    [chunkView, setChunkView] = useState("review"),
    [onlyCurrent, filterSaved] = useState(false),
    [id, select] = useState(state.clock?.id || "oral");
  const [editor, edit] = useState(null),
    [error, warn] = useState(""),
    [notice, notify] = useState("");
  const [apiKey, setKey] = useState(""),
    [settings, showSettings] = useState(false);
  const [query,search]=useState("");
  useEffect(()=>{
    if(!notice)return;
    const timer=setTimeout(()=>notify(""),2800);
    return ()=>clearTimeout(timer);
  },[notice]);
  function openChunk(card){
    speech.stop();
    notify("");
    edit(card);
  }
  const [passage,practicePassage]=useState("");
  const speech = useSpeech(apiKey);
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
    if(tab==="speaking"&&view==="speaking"&&technique&&workshop!==technique&&
      !window.confirm("Changer d’exercice ? La prise et le bilan en cours seront perdus."))return;
    speech.stop();
    setTab(view);
    if(view!=="speaking"||technique)launchWorkshop(view==="speaking"?technique:null);
    if (view==="practice" && technique) select(technique);
    if (technique === "chunks") {setChunkView("review");search("");filterSaved(false);}
    notify("");
    window.scrollTo(0, 0);
  }
  function navigate() {
    const standalone = ["writing", "reading", "speaking", "sens"];
    return nav.map(([value, icon, label]) => (
      <button
        key={value}
        className={
          (standalone.includes(value) ? tab === value : tab === "practice" && id === (value === "cards" ? "chunks" : value))
            ? "active"
            : ""
        }
        aria-current={
          (standalone.includes(value) ? tab === value : tab === "practice" && id === (value === "cards" ? "chunks" : value))
            ? "page"
            : undefined
        }
        onClick={() => standalone.includes(value) ? go(value) : go("practice", value === "cards" ? "chunks" : value)}
      >
        <Icon name={icon} />
        <span>{label}</span>
      </button>
    ));
  }
  function rate(card, rating, order) {
    const reviewedAt = Date.now();
    tick(reviewedAt);
    set(s => rateChunk(s,card,rating,reviewedAt,order));
    return reviewedAt;
  }
  function undoRating({before,at,batch,afterBatch}) {
    set(s=>{
      const card=s.cards.find(c=>c.id===before.id);
      if (!card || card.reviews!==before.reviews+1 || card.lastReviewedAt!==at ||
          JSON.stringify(s.chunkBatch)!==afterBatch) return s;
      const restored={...card};
      for (const key of ["dueAt","interval","ease","reviews","lapses","lastReviewedAt",
        "lastRating","lastLevel","learningStep","relearnDays","recallDay","retryChunk","memoryStep"]) {
        if (Object.hasOwn(before,key)) restored[key]=before[key];
        else delete restored[key];
      }
      return {...s,chunkBatch:batch,cards:s.cards.map(c=>c===card?restored:c)};
    });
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
    if(!state.cards.some(c=>c.id===card.id)){search("");filterSaved(false);}
  }
  const add = () => edit({});
  const chunkLevel = state.level || "A2";
  const levelCards = state.cards.filter(card => (card.level || "A2") === chunkLevel);
  const pool = onlyCurrent ? levelCards : state.cards;
  const term=searchKey(query);
  const savedCards = tab==="practice" && id==="chunks" && chunkView==="saved" && term ? pool.filter(c=>{
    const notes=readChunkNotes(c.notes);
    return searchKey([c.front,c.back,c.deck,notes.translation,notes.meaning,notes.senseFr].join(" ")).includes(term);
  }) : pool;
  const chunks = id === "chunks";
  const oral = id === "oral";
  const PracticeOptions = chunks || oral ? "details" : "section";
  const review = (
    <ChunkReview write={()=>go("writing")} batch={state.chunkBatch} onUndo={undoRating} speech={speech} cards={state.cards} now={now} onRate={rate} onEdit={openChunk} />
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
            className="arabic-toggle" aria-label="مساعدة بالعربية"
            aria-pressed={state.help}
            onClick={() => set((s) => ({ ...s, help: !s.help }))}
          >
            <span>مساعدة ب</span>العربية
          </button>
        </header>
        <main id="main" className="page routine-stack">
          <Account state={state} set={set} code={session?.code} changeAccount={changeAccount} initialVersion={session?.version} ready={session?.base} />
          {speech.storageWarning && <p role="alert" className="notice">Stockage indisponible. Cet audio risque de devoir être généré à nouveau après fermeture.</p>}
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
          <DailyPath key={date} days={state.days} date={date} number={number} notes={notes} note={note} help={state.help} home={tab==="today"} go={go}/>
          {tab === "sens" && <Sens apiKey={apiKey} settings={() => showSettings(true)}
            speech={speech} cards={state.cards} level={chunkLevel} openChunk={openChunk} />}
          {tab === "speaking" && <Speaking key={workshop||"default"} workshop={workshop} batch={state.chunkBatch} speech={speech} openChunk={openChunk} apiKey={apiKey} settings={()=>showSettings(true)} level={chunkLevel} date={date} help={state.help} cards={state.cards} />}
          {tab === "reading" && <Reader practice={(text,target)=>{practicePassage(text);go("practice",target);}} apiKey={apiKey} level={chunkLevel} settings={() => showSettings(true)} save={save} speech={speech} cards={state.cards} set={set} now={now} />}
          {tab === "writing" && <Notebook state={state} set={set} review={()=>go("practice","chunks")} apiKey={apiKey} settings={() => showSettings(true)} />}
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
                  <div className="hero-label">OPTION AVEC MINUTEUR</div>
                  <h2>
                    {next ? total + " minutes de français" : "Séance terminée"}
                  </h2>
                  <p className="hero-description">
                    {next
                      ? "Écoutez, imitez, révisez vos chunks et pratiquez la règle du jour."
                      : "Vos trois techniques sont terminées pour aujourd’hui."}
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
                  <span className="eyebrow">A1 → C2</span>
                  <strong>Les règles pour parler</strong>
                </span>
                <Icon name="chevron" size={18} />
              </button>
              <section className="panel">
                <div className="routine-heading">
                  <div>
                    <h2>Mes minuteurs</h2>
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
              <div className={chunks?"routine-heading chunk-heading":id === "grammar" || oral ? "routine-heading" : "page-header"}>
                <div>
                  {!chunks && !oral && id !== "grammar" && <div className="eyebrow">SÉANCE DU JOUR</div>}
                  <h1>{step.title}</h1>
                </div>
                {chunks?<Button icon="plus" tone="secondary" className="small" onClick={()=>{speech.stop();add();}}>Ajouter un chunk</Button>:<Pill>{duration(step)} min</Pill>}
              </div>
              {id !== "grammar" && !chunks && !oral && <label>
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
              {id === "grammar" && <Grammar cards={state.cards} openChunk={openChunk} apiKey={apiKey} settings={()=>showSettings(true)} level={chunkLevel} help={state.help} />}
              <PracticeOptions key={"timer-"+id} className={chunks || oral ? "chunk-timer" : "panel routine-stack"}>
                {(chunks||oral)&&<summary>Minuteur · {format(left(step))}{running?" · En cours":""}</summary>}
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
                {id !== "grammar" && <><p>{step.guide}</p>
                {state.help && <Arabic>{step.ar}</Arabic>}</>}
                {state.clock && !running && (
                  <p className="caption">
                    En cours ·{" "}
                    {routine.find((t) => t.id === state.clock.id)?.title}.
                    Démarrer ici suspend ce minuteur.
                  </p>
                )}
              </PracticeOptions>
              {id !== "grammar" && !oral && !(chunks && chunkView==="review") && (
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
                {id === "oral" && (
                  <>
                    <Listening openChunk={openChunk}
                      settings={() => showSettings(true)}
                      apiKey={apiKey}
                      level={state.level || "A2"}
                      changeLevel={level=>{speech.stop();set(s=>({...s,level}));}}
                      notes={notes}
                      note={note}
                      passage={passage}
                      clearPassage={()=>practicePassage("")}
                      key={date+chunkLevel}
                      date={date}
                      cards={state.cards}
                      help={state.help}
                      switchTo={target=>{if(running)set(s=>pause(s,Date.now()));go("practice",target)}}

                      speech={speech}
                    />
                  </>
                )}
                {id === "chunks" && (
                  <>
                    <div className="chunk-tabs" role="group" aria-label="Atelier des chunks">
                      {[["review", "Réviser"], ["explore", "Explorer"], ["saved", "Mes cartes"]].map(([view, label]) => (
                        <Button key={view} aria-pressed={chunkView === view}
                          tone={chunkView === view ? "primary" : "secondary"}
                          onClick={() => { speech.stop(); tick(Date.now()); setChunkView(view); }}>{label}</Button>
                      ))}
                    </div>
                    {speech.error && <p role="alert">{speech.error}</p>}
                    {chunkView === "explore" && <ChunkModels key={chunkLevel} level={chunkLevel} cards={state.cards} set={set} speech={speech} />}
                    {chunkView === "review" && <section className="routine-stack recall-session">{review}</section>}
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
                        {state.cards.length>0&&<input type="search" dir="auto" aria-label="Rechercher dans mes cartes" placeholder="Phrase, sens ou atelier…" value={query}
                          onChange={e=>{speech.stop();search(e.target.value);}}/>}
                        <SavedTools cards={state.cards} selected={savedCards} set={set} apiKey={apiKey} speech={speech} settings={()=>showSettings(true)}/>
                        <LevelReview cards={savedCards} set={set} apiKey={apiKey} settings={()=>showSettings(true)}/>
                        {!savedCards.length && <p className="muted">{term?"Aucune expression trouvée.":state.cards.length
                          ? "Aucune carte à ce niveau. Sélectionnez Tous les niveaux."
                          : "Ajoutez une expression du catalogue ou créez votre propre carte."}</p>}
                        {savedCards.map((c) => (
                          <div className="routine-heading chunk-row" key={c.id}>
                            <div>
                              <strong>{c.front}</strong> <small>{[c.level || "A2",c.deck].filter(Boolean).join(" · ")}</small>
                              <details><summary><Icon name="eye" size={16}/> Voir le sens et le dialogue</summary><ChunkGuidance card={c} speech={speech} notes={c.notes} onExplain={() => openChunk(c)} /></details>
                              <small>
                                {c.suspended
                                  ? "En pause"
                                  : new Date(c.dueAt).toLocaleDateString("fr-FR")}
                              </small>
                            </div>
                            <div className="row wrap"><ChunkAudio local text={c.front} direction={voiceDirection(readChunkNotes(c.notes))} id={"saved:" + c.id} speech={speech} /><IconButton name="edit" label="Modifier le chunk" onClick={() => openChunk(c)}/><button className="text-button" onClick={()=>{
                              if(window.confirm("Supprimer ce chunk pour tous les appareils ?"))set(s=>({...s,cards:s.cards.filter(card=>card.id!==c.id)}));
                            }}>Supprimer</button></div>
                          </div>
                        ))}
                      </section>
                    </>}
                  </>
                )}
              </section>}
              {!oral&&<div className="row wrap">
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
              </div>}
            </>
          )}
          {notice && <p className="toast chunk-notice" role="status">{notice}</p>}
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
      {!editor && <ResumeAudio speech={speech} />}
      {editor && (
        <CardEditor cards={state.cards} set={set}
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
