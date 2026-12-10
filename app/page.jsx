"use client";
import { useEffect, useState } from "react";
import {
  Arabic,
  Button,
  Icon,
  IconButton,
  Pill,
  ProgressRing,
  Recorder,
} from "../components/ui";
import { CardEditor } from "../components/CardEditor";
import GeminiSettings from "../components/GeminiSettings";
import { Listening } from "../components/Listening";
import { Speaking } from "../components/Speaking";
import { Reading } from "../components/Reading";
import useSpeech from "../components/useSpeech";
import {
  STORAGE_KEY,
  LEGACY_KEY,
  parseState,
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
import { accountKey, accountRequest } from "../lib/account.mjs";

const guestKey = "saif-french-routine-v1";
const nav = [
  ["input", "headphones", "Écoute"],
  ["shadow", "mic", "Shadowing"],
  ["cards", "cards", "Mes chunks"],
  ["reading", "book", "Lecture"],
  ["speaking", "chat", "Oral"],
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
function DeckReview({ cards, now, onRate, onAdd }) {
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
      <p>Vous souvenez-vous du sens de cette expression ?</p>
      {shown === card.id ? (
        <>
          <h2 lang="ar" dir="rtl">{card.back}</h2>
          <p className="chunk-usage" dir="auto">
            {card.notes}
          </p>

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
        if (!item || typeof item.front !== "string" || typeof item.back !== "string") throw Error("Chaque carte doit avoir front et back.");
        const card = createCard({ front: item.front, back: item.back, notes: item.notes, level });
        const key = cardFingerprint(card);
        if (!seen.has(key)) { seen.add(key); next.push(card); }
      }
      setPreview(next);
      setError("");
    } catch (e) { setPreview(null); setError(e.message); }
  }
  return <details className="panel routine-stack">
    <summary>Importer plusieurs chunks</summary>
    <label>Cartes JSON (front, back, notes)
      <textarea rows={6} value={raw} onChange={e => { setRaw(e.target.value); setPreview(null); setError(""); }} />
    </label>
    <Button onClick={inspect} disabled={!raw.trim()}>Vérifier les cartes</Button>
    {error && <p role="alert">{error}</p>}
    {preview && <div className="routine-stack">
      <p>{preview.length} nouvelles cartes (doublons ignorés).</p>
      {preview.map(c => <div key={c.id}><strong>{c.front}</strong><p dir="auto">{c.back}</p>{c.notes && <small>{c.notes}</small>}</div>)}
      <Button disabled={!preview.length} onClick={() => { onImport(preview); setPreview(null); setRaw(""); }}>Ajouter les cartes</Button>
    </div>}
  </details>;
}

export default function Home() {
  const [session, switchTo] = useState(undefined);
  const [problem, report] = useState("");
  function changeAccount(code, version, data, created) {
    if (code) {
      const base = JSON.stringify(data);
      localStorage.setItem('french-progress-' + code, JSON.stringify({ state: data, base, version }));
      localStorage.setItem(accountKey, code);
      if (created) sessionStorage.setItem('french-show-code', code);
      switchTo({ code, version, data, base, mount: crypto.randomUUID() });
    } else {
      localStorage.removeItem('french-progress-' + session.code);
      localStorage.removeItem(accountKey);
      sessionStorage.removeItem('french-show-code');
      switchTo(null);
    }
    report("");
  }
  async function restore() {
    let code;
    try { code = localStorage.getItem(accountKey); } catch {}
    if (!code) { switchTo(null); return; }
    try {
      const cached = JSON.parse(localStorage.getItem('french-progress-' + code));
      if (cached?.state && cached.version) {
        switchTo({ code, version: cached.version, data: cached.state, base: cached.base }); return;
      }
      const remote = await accountRequest(code);
      changeAccount(code, remote.version, remote.state, false);
    } catch { report("Connexion au compte impossible."); }
  }
  useEffect(() => { restore(); }, []);
  if (session === undefined) return <main>{problem && <p>{problem} <button onClick={restore}>Réessayer</button></p>}</main>;
  return <Workspace key={session?.mount || session?.code || "guest"} session={session} changeAccount={changeAccount}/>;
}

function Workspace({ session, changeAccount }) {
  const key = guestKey;
  const [state, set] = useState(null),
    [now, tick] = useState(0),
    [tab, setTab] = useState("today"),
    [id, select] = useState("input");
  const [editor, edit] = useState(null),
    [error, warn] = useState(""),
    [readOnly, lock] = useState(false),
    [notice, notify] = useState("");
  const [apiKey, setKey] = useState(""),
    [settings, showSettings] = useState(false);
  const speech = useSpeech();
  useEffect(() => {
    const now = Date.now(),
      initial = {
        start: dayKey(now),
        days: {},
        cards: [],
        clock: null,
        help: true,
      };
    try {
      setKey(localStorage.getItem("saif-gemini-key") || "");
      const raw = localStorage.getItem(key);
      if (session) {
        set(migrate(session.data));
        if (session.data.clock) select(session.data.clock.id);
      } else if (raw) {
        const loaded = JSON.parse(raw);
        if (!loaded.days || !Array.isArray(loaded.cards) || !loaded.start)
          throw Error();
        const migrated = migrate(loaded);
        set(migrated);
        if (migrated.clock) select(migrated.clock.id);
      } else {
        const old = parseState(
          localStorage.getItem(STORAGE_KEY),
          localStorage.getItem(LEGACY_KEY),
        );
        set({ ...initial, cards: old.state.cards });
        if (old.warnings.length) warn(old.warnings.join(" "));
      }
    } catch {
      lock(true);
      warn(
        "Stockage inaccessible. Les changements de cette session resteront temporaires.",
      );
      set(initial);
    }
    tick(now);
    const interval = setInterval(() => tick(Date.now()), 500);
    const sync = (e) => {
      if (!session && e.key === key && e.newValue) {
        try {
          set(migrate(JSON.parse(e.newValue)));
        } catch {}
      }
    };
    window.addEventListener("storage", sync);
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    if (state && !readOnly && !session)
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        warn(
          "Espace insuffisant. Les dernières modifications ne sont pas sauvegardées.",
        );
      }
  }, [state, readOnly]);
  useEffect(() => {
    if (state?.clock && state.clock.end <= now) set((s) => pause(s, now));
  }, [state?.clock, now]);
  if (!state)
    return (
      <main className="loading">
        <img src="/learn-french-logo.png" alt="Saif Learn French" />
      </main>
    );
  const date = dayKey(now),
    day = state.days[date] || {},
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
          tab === "practice" && id === (value === "cards" ? "chunks" : value)
            ? "active"
            : ""
        }
        aria-current={
          tab === "practice" && id === (value === "cards" ? "chunks" : value)
            ? "page"
            : undefined
        }
        onClick={() => go("practice", value === "cards" ? "chunks" : value)}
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
  const review = (
    <DeckReview cards={state.cards} now={now} onRate={rate} onAdd={add} />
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
                      ? "Écoutez, imitez et retrouvez les expressions de vos lectures."
                      : "Vos cinq techniques sont terminées pour aujourd’hui."}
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
              <div className="page-header">
                <div>
                  <div className="eyebrow">SÉANCE DU JOUR</div>
                  <h1>{step.title}</h1>
                </div>
                <Pill>{duration(step)} min</Pill>
              </div>
              <label>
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
              </label>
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
              {(
                <label>
                  Niveau de travail
                  <select
                    value={state.level || "A2"}
                    onChange={(e) => {
                      const level = e.target.value;
                      set((s) => ({ ...s, level }));
                    }}
                  >
                    {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </label>
              )}
              <section className="panel routine-stack" key={id}>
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
                {id === "speaking" && <Speaking apiKey={apiKey} level={state.level || "A2"} history={state.speakingHistory || []} save={entry=>set(s=>({...s,speakingHistory:[entry,...(s.speakingHistory||[])].slice(0,100)}))} speech={speech}/>}
                {id === "reading" && (
                  <Reading
                    apiKey={apiKey}
                    level={state.level || "A2"}
                    books={state.books || []}
                    update={(fn) =>
                      set((s) => ({ ...s, books: fn(s.books || []) }))
                    }
                    openChunk={edit}
                  />
                )}
                {id === "chunks" && (
                  <>
                    {" "}
                    <div className="page-header">
                      <h2>Mes chunks</h2>
                      <Button icon="plus" onClick={add}>
                        Ajouter un chunk
                      </Button>
                    </div>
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
                    <section className="panel routine-stack">{review}</section>
                    <section className="panel routine-stack">
                      <h2>Mes expressions · {state.cards.length}</h2>
                      {state.cards.map((c) => (
                        <div className="routine-heading chunk-row" key={c.id}>
                          <div>
                            <strong>{c.front}</strong>
                            <details><summary><Icon name="eye" size={16}/> Voir le sens</summary><p lang="ar" dir="rtl">{c.back}</p>{c.notes && <p dir="auto" style={{whiteSpace:"pre-line"}}>{c.notes}</p>}</details>
                            <small>
                              {c.suspended
                                ? "En pause"
                                : new Date(c.dueAt).toLocaleDateString("fr-FR")}
                            </small>
                          </div>
                          <div className="row wrap"><IconButton name="volume" label="Écouter le chunk" onClick={() => speech.speak(c.front)}/><IconButton name="edit" label="Modifier le chunk" onClick={() => edit(c)}/></div>
                        </div>
                      ))}
                    </section>
                  </>
                )}
              </section>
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
          onSave={(value) => {
            if (value) { localStorage.setItem("saif-gemini-key", value); navigator.storage?.persist?.().catch(()=>{}); }
            else localStorage.removeItem("saif-gemini-key");
            setKey(value);
          }}
        />
      )}
      {editor && (
        <CardEditor
          apiKey={apiKey}
          level={state.level || "A2"}
          card={editor}
          onClose={() => edit(null)}
          onSave={save}
        />
      )}
    </div>
  );
}
