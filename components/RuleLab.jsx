"use client";
import { useState, useRef, useEffect } from "react";
import { Button, Arabic } from "./ui";
import { askTeacher } from "../lib/gemini.mjs";
import { choices } from "../lib/grammar.mjs";

const normalize = (s) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.,!?;:«»]/g, "")
    .trim()
    .replace(/\s+/g, " ");
function shuffled(sentence) {
  const items = sentence.replace(/\s+([?!])/g, "$1").split(" ");
  const ids = items.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (ids.every((v, i) => items[v] === items[i])) ids.reverse();
  return { ids, items };
}

function Tutor({ lesson, attempt, apiKey, settings, help }) {
  const [history, save] = useState([]),
    [input, edit] = useState(""),
    [busy, setBusy] = useState(false);
  const [error, fail] = useState(""),
    [ar, setAr] = useState(help);
  const active = useRef(null);
  useEffect(() => () => active.current?.abort(), []);
  async function send(question) {
    if (!question.trim() || active.current) return;
    if (!apiKey) return settings();
    const request = new AbortController();
    active.current = request;
    fail("");
    setBusy(true);
    try {
      const { reply } = await askTeacher(
        apiKey,
        { ...lesson, attempt },
        question,
        history,
        ar,
        request.signal,
      );
      if (!request.signal.aborted) {
        save((h) => [...h, { question, reply, ar }]);
        edit("");
      }
    } catch (e) {
      fail(e.message);
    } finally {
      active.current = null;
      setBusy(false);
    }
  }
  return (
    <details className="chunk-entry">
      <summary>Demander à Gemini · اسأل عن هذه القاعدة</summary>
      <div className="chunk-detail stack-sm">
        <small>
          La leçon, ton essai et les derniers échanges accompagnent ta question.
          Chaque envoi utilise ta clé Gemini.
        </small>
        {history.map(({ question, reply, ar }, i) => (
          <div key={i} className="tutor-answer">
            <strong dir="auto">{question}</strong>
            <div lang={ar ? "ar" : "fr"} dir={ar ? "rtl" : "ltr"}>
              {reply}
            </div>
          </div>
        ))}
        <div className="row wrap">
          <Button
            className="small"
            tone="ghost"
            aria-pressed={ar}
            onClick={() => setAr(true)}
          >
            العربية الفصحى
          </Button>
          <Button
            className="small"
            tone="ghost"
            aria-pressed={!ar}
            onClick={() => setAr(false)}
          >
            Français
          </Button>
        </div>
        <textarea
          dir="auto"
          aria-label="Question pour Gemini"
          disabled={busy}
          maxLength={2000}
          value={input}
          onChange={(e) => edit(e.target.value)}
          placeholder="Pose ta question… ما الذي لم تفهمه؟"
        />
        <div className="row wrap">
          <Button
            disabled={busy || (!input.trim() && !!apiKey)}
            onClick={() => send(input || "Explique la règle.")}
          >
            {busy
              ? "Réponse en cours…"
              : apiKey
                ? "Envoyer"
                : "Configurer Gemini"}
          </Button>
          <Button
            tone="secondary"
            disabled={busy}
            onClick={() =>
              send(
                "Décompose chaque étape de cette règle en détail. Explique aussi mon dernier essai si disponible.",
              )
            }
          >
            Expliquer pas à pas
          </Button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
    </details>
  );
}

export default function RuleLab({
  lesson,
  speech,
  help,
  onComplete,
  apiKey,
  settings,
  Example,
}) {
  const [mode, change] = useState(0),
    [wins, win] = useState([false, false, false]);
  const [answer, choose] = useState(""),
    [order, sort] = useState([]),
    [draft, write] = useState("");
  const [message, say] = useState(""),
    [reveal, show] = useState(false);
  const [deck, deal] = useState(() => shuffled(lesson.example));
  const sentence = lesson.question.replace("___", lesson.answer);
  const built = order
    .map((i) => deck.items[i])
    .join(" ")
    .replace(/([?!])/g, " $1");
  const expected = [lesson.answer, lesson.example, sentence][mode];
  const attempt = [answer, built, draft][mode];
  function check(value) {
    if (normalize(value) === normalize(expected)) {
      say("Bravo, réponse correcte !");
      if (!wins.some(Boolean)) onComplete(lesson.id);
      win((w) => w.map((v, i) => i === mode || v));
    } else
      say(
        "Essaie encore. " +
          (mode === 0
            ? lesson.rule
            : mode === 1
              ? "Compare la position du sujet et du verbe."
              : "Vérifie les mots et les accents."),
      );
  }
  function reset(next) {
    speech.stop();
    change(next);
    say("");
    show(false);
    choose("");
    sort([]);
    write("");
    deal(shuffled(lesson.example));
  }
  return (
    <>
      <Tutor {...{ lesson, attempt, apiKey, settings, help }} />
      <section className="grammar-quiz stack-sm">
        <div className="routine-heading">
          <h3>Défis de la leçon</h3>
          <strong>{wins.filter(Boolean).length} / 3 ★</strong>
        </div>
        <div className="row wrap">
          {["Compléter", "Remettre en ordre", "Dictée"].map((label, i) => (
            <Button
              key={label}
              className="small"
              tone={mode === i ? "primary" : "ghost"}
              aria-pressed={mode === i}
              onClick={() => reset(i)}
            >
              {wins[i] ? "✓ " : ""}
              {label}
            </Button>
          ))}
        </div>
        {mode === 0 ? (
          <>
            <p>{lesson.question}</p>
            <div className="row wrap">
              {choices(lesson).map((option) => (
                <Button
                  key={option}
                  tone="ghost"
                  aria-pressed={answer === option}
                  data-result={
                    answer === option
                      ? answer === lesson.answer
                        ? "right"
                        : "wrong"
                      : undefined
                  }
                  onClick={() => {
                    choose(option);
                    check(option);
                  }}
                >
                  {option}
                </Button>
              ))}
            </div>
          </>
        ) : mode === 1 ? (
          <>
            <p>
              Reconstitue le modèle entendu. Touche un mot placé pour le
              retirer.
            </p>
            <div className="word-line row wrap">
              {order.map((i) => (
                <Button
                  className="small"
                  key={i}
                  tone="secondary"
                  onClick={() => {
                    sort(order.filter((v) => v !== i));
                    say("");
                  }}
                >
                  {deck.items[i]}
                </Button>
              ))}
            </div>
            <div className="row wrap">
              {deck.ids.map((i) => (
                <Button
                  className="small"
                  key={i}
                  tone="ghost"
                  disabled={order.includes(i)}
                  onClick={() => {
                    sort([...order, i]);
                    say("");
                  }}
                >
                  {deck.items[i]}
                </Button>
              ))}
            </div>
          </>
        ) : (
          <>
            <Button
              tone="secondary"
              icon="volume"
              onClick={() => speech.speak(sentence, { rate: 0.83 })}
            >
              Écouter la phrase
            </Button>
            {speech.error && <p role="alert">{speech.error}</p>}
            <textarea
              aria-label="Ma dictée"
              spellCheck={false}
              value={draft}
              onChange={(e) => {
                write(e.target.value);
                say("");
              }}
              placeholder="Écris ce que tu entends…"
            />
          </>
        )}
        <div className="row wrap">
          {mode !== 0 && (
            <Button disabled={!attempt.trim()} onClick={() => check(attempt)}>
              Vérifier
            </Button>
          )}
          <button className="text-button" onClick={() => show(!reveal)}>
            {reveal ? "Masquer" : "Voir la solution"}
          </button>
          {wins[mode] && (
            <Button tone="secondary" onClick={() => reset((mode + 1) % 3)}>
              Défi suivant
            </Button>
          )}
        </div>
        <div role="status">{message}</div>
        {(reveal || message.startsWith("Bravo")) && (
          <div className="stack-sm">
            <Example
              speech={speech}
              text={mode === 1 ? lesson.example : sentence}
            />
            <p>{lesson.rule}</p>
            {help && <Arabic>{mode === 1 ? lesson.ar : lesson.whyAr}</Arabic>}
          </div>
        )}
      </section>
      <div className="row wrap resources">
        <a
          href={
            "https://www.francaisfacile.com/cgi2/myexam/liaison.php?liaison=_" +
            lesson.topic +
            "_"
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          FrançaisFacile · Exercices du thème ↗
        </a>
        <a
          href="https://www.francaisfacile.com/exercices/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Tous les thèmes ↗
        </a>
      </div>
    </>
  );
}
