"use client";
import { useEffect, useState } from "react";
import {
  Arabic,
  Button,
  Icon,
  Pill,
  ProgressRing,
  Recorder,
} from "../components/ui";
import { CardEditor } from "../components/CardEditor";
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
} from "../lib/learning.mjs";
import {
  routine,
  prompts,
  sample,
  challengeDay,
  remaining,
  start,
  pause,
} from "../lib/routine.mjs";

const key = "saif-french-routine-v1";
const nav = [
  ["today", "home", "Aujourd’hui"],
  ["practice", "headphones", "Pratiquer"],
  ["cards", "cards", "Mes chunks"],
  ["progress", "path", "Parcours"],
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
  const queue = computeDue(cards, now),
    card = queue[0];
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
      <h3 dir="auto">{card.back}</h3>
      <p>Comment le diriez-vous en français ?</p>
      {shown === card.id ? (
        <>
          <h2>{card.front}</h2>
          <p dir="auto">{card.notes}</p>
          <p>Utilisez cette expression dans une nouvelle phrase.</p>
          <div className="row wrap">
            {Object.entries({
              again: "À revoir",
              hard: "Difficile",
              good: "Bien",
              easy: "Facile",
            }).map(([id, label]) => (
              <Button
                key={id}
                tone="secondary"
                onClick={() => {
                  setShown(null);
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
          Révéler la réponse
        </Button>
      )}
    </div>
  );
}
export default function Home() {
  const [state, set] = useState(null),
    [now, tick] = useState(0),
    [tab, setTab] = useState("today"),
    [id, select] = useState("input");
  const [editor, edit] = useState(null),
    [error, warn] = useState(""),
    [readOnly, lock] = useState(false),
    [notice, notify] = useState("");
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
      const raw = localStorage.getItem(key);
      if (raw) {
        const loaded = JSON.parse(raw);
        if (!loaded.days || !Array.isArray(loaded.cards) || !loaded.start)
          throw Error();
        set(loaded);
        if (loaded.clock) select(loaded.clock.id);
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
      if (e.key === key && e.newValue) {
        try {
          set(JSON.parse(e.newValue));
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
    if (state && !readOnly)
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
  const elapsed = 3600000 - routine.reduce((sum, t) => sum + left(t), 0);
  const running = state.clock?.id === id && state.clock.date === date;
  const notes = day.notes || {},
    history = Object.entries(state.days).sort(([a], [b]) => b.localeCompare(a));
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
        className={tab === value ? "active" : ""}
        aria-current={tab === value ? "page" : undefined}
        onClick={() => go(value)}
      >
        <Icon name={icon} />
        <span>{label}</span>
      </button>
    ));
  }
  function rate(card, rating) {
    set((s) => ({
      ...s,
      cards: s.cards.map((c) =>
        c.id === card.id && c.reviews === card.reviews
          ? scheduleReview(c, rating)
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
              : left(t) < t.minutes * 60000
                ? format(left(t))
                : t.minutes + " min"}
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
          <button
            className="arabic-toggle"
            aria-pressed={state.help}
            onClick={() => set((s) => ({ ...s, help: !s.help }))}
          >
            مساعدة بالعربية
          </button>
        </header>
        <main id="main" className="page routine-stack">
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
                  <h2>{next ? "Une heure de français" : "Séance terminée"}</h2>
                  <p className="hero-description">
                    {next
                      ? "De l’écoute à la conversation, avec vos propres expressions."
                      : "Vos sept techniques sont terminées pour aujourd’hui."}
                  </p>
                  <Button
                    tone="white"
                    icon="play"
                    onClick={() =>
                      next
                        ? go("practice", state.clock?.id || next.id)
                        : go("progress")
                    }
                  >
                    {next
                      ? elapsed
                        ? "Continuer ma séance"
                        : "Commencer ma séance"
                      : "Voir mon parcours"}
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
                    <p>{Math.floor(elapsed / 60000)} / 60 min</p>
                  </div>
                  <ProgressRing
                    value={elapsed / 36000}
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
                <Pill>{step.minutes} min</Pill>
              </div>
              <label>
                Technique
                <select
                  value={id}
                  onChange={(e) => go("practice", e.target.value)}
                >
                  {routine.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} · {t.minutes} min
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
                        : left(step) < step.minutes * 60000
                          ? "Reprendre"
                          : "Démarrer"}
                  </Button>
                </div>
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
              <section className="panel routine-stack" key={id}>
                {["input", "shadow"].includes(id) && (
                  <>
                    <h2>Mon extrait du jour</h2>
                    <div className="row wrap">
                      <Button
                        icon="volume"
                        onClick={() =>
                          speech.playing
                            ? speech.stop()
                            : speech.speak(notes.excerpt || sample, {
                                rate: id === "shadow" ? 0.85 : 1,
                              })
                        }
                      >
                        {speech.playing
                          ? "Arrêter la lecture"
                          : "Écouter l’extrait"}
                      </Button>
                    </div>
                    {speech.error && <p role="alert">{speech.error}</p>}
                    <details>
                      <summary>Transcription française</summary>
                      <p>{notes.excerpt || sample}</p>
                    </details>
                    <details>
                      <summary>Utiliser mon propre extrait</summary>
                      {field(
                        "excerpt",
                        "Transcription de mon podcast ou de ma vidéo",
                        sample,
                      )}
                    </details>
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
                    <h2>Mes cinq expressions</h2>
                    <p>
                      {
                        state.cards.filter((c) => dayKey(c.createdAt) === date)
                          .length
                      }{" "}
                      ajoutée(s) aujourd’hui · Objectif 5
                    </p>
                    <p>
                      « Je me rends compte que… » → Je me rends compte que je
                      progresse.
                    </p>
                    <Button icon="plus" onClick={add}>
                      Ajouter un chunk
                    </Button>
                  </>
                )}
                {id === "reading" && (
                  <>
                    <h2>Mon carnet de lecture</h2>
                    <p>
                      Commencez par une histoire accessible, par exemple Le
                      Petit Nicolas. Notez où reprendre demain.
                    </p>
                    {field(
                      "book",
                      "Livre et pages lues",
                      "Titre · pages 12 à 16",
                    )}
                    {field(
                      "summary",
                      "Une idée à retenir",
                      "Résumez le passage en français.",
                    )}
                  </>
                )}
                {id === "talk" && (
                  <>
                    <h2>Mon défi de conversation</h2>
                    <p>{prompts[new Date(date + "T12:00:00Z").getUTCDay()]}</p>
                    <Recorder />
                    {field(
                      "talk",
                      "Ce que j’ai voulu dire",
                      "Une idée, une difficulté ou une expression réutilisée…",
                    )}
                  </>
                )}
                {id === "feedback" && (
                  <>
                    <h2>Mes trois corrections</h2>
                    <p>
                      « Hier, je vais au travail » → « Hier, je suis allé au
                      travail » → « Hier, je suis allé au marché ».
                    </p>
                    {[1, 2, 3].map((i) => (
                      <div key={i}>
                        {field(
                          "error" + i,
                          "Correction " + i,
                          "Ma phrase → correction → nouvelle phrase",
                        )}
                      </div>
                    ))}
                  </>
                )}
                {id === "review" && review}
              </section>
              <div className="row wrap">
                <Button
                  tone="secondary"
                  onClick={() => {
                    const index = routine.indexOf(step);
                    index === 6
                      ? go("today")
                      : go("practice", routine[index + 1].id);
                  }}
                >
                  {id === "review"
                    ? "Retour à ma routine"
                    : "Technique suivante"}
                </Button>
              </div>
            </>
          )}
          {tab === "cards" && (
            <>
              <div className="page-header">
                <h1>Mes chunks</h1>
                <Button icon="plus" onClick={add}>
                  Ajouter un chunk
                </Button>
              </div>
              <section className="panel routine-stack">{review}</section>
              <section className="panel routine-stack">
                <h2>Mes expressions · {state.cards.length}</h2>
                {state.cards.map((c) => (
                  <div className="routine-heading chunk-row" key={c.id}>
                    <div>
                      <strong>{c.front}</strong>
                      <p dir="auto">{c.back}</p>
                      <small>
                        {c.suspended
                          ? "En pause"
                          : new Date(c.dueAt).toLocaleDateString("fr-FR")}
                      </small>
                    </div>
                    <Button tone="ghost" onClick={() => edit(c)}>
                      Modifier
                    </Button>
                  </div>
                ))}
              </section>
            </>
          )}
          {tab === "progress" && (
            <>
              <header className="page-header">
                <h1>Mon parcours</h1>
                <Pill>Jour {number} / 400</Pill>
              </header>
              <section className="panel routine-stack">
                <h2>Bilan oral des 30 jours</h2>
                <p>
                  Parlez cinq minutes sans lire. Téléchargez votre
                  enregistrement et comparez-le au précédent. Observez les
                  pauses, les erreurs récurrentes et votre aisance à expliquer
                  une idée.
                </p>
                <Recorder limit={300} />
                {field("bilan", "Mon bilan", "Ce qui devient plus facile…")}
              </section>
              <section className="panel routine-stack">
                <h2>Historique quotidien</h2>
                {!history.length && (
                  <p>Vos séances et vos notes apparaîtront ici.</p>
                )}
                {history.map(([d, entry]) => (
                  <details key={d}>
                    <summary>
                      {d} ·{" "}
                      {Math.floor(
                        (3600000 -
                          routine.reduce(
                            (sum, t) => sum + remaining(state, d, t.id, now),
                            0,
                          )) /
                          60000,
                      )}{" "}
                      min
                    </summary>
                    {routine.map((t) => (
                      <p key={t.id}>
                        {t.title} ·{" "}
                        {format(
                          t.minutes * 60000 - remaining(state, d, t.id, now),
                        )}
                      </p>
                    ))}
                    {Object.entries(entry.notes || {})
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <p key={k} dir="auto">
                          {v}
                        </p>
                      ))}
                  </details>
                ))}
              </section>
            </>
          )}
          {notice && <p role="status">{notice}</p>}
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Navigation mobile">
        {navigate()}
      </nav>
      {editor && (
        <CardEditor card={editor} onClose={() => edit(null)} onSave={save} />
      )}
    </div>
  );
}
