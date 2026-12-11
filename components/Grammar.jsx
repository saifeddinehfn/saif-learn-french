"use client";
import { useRef, useState } from "react";
import { Arabic, Button, IconButton, Pill } from "./ui";
import { choices, lessons, stages } from "../lib/grammar.mjs";

function Example({ text, speech }) {
  const playing = speech.playing === text;
  return (
    <div className="grammar-example row">
      <strong>{text}</strong>
      <IconButton
        name={playing ? "pause" : "volume"}
        label={playing ? "Arrêter le son" : "Écouter « " + text + " »"}
        onClick={() => playing ? speech.stop() : speech.speak(text, { rate: 0.9 })}
      />
    </div>
  );
}

function Practice({ lesson, speech, onComplete }) {
  const [answer, choose] = useState(null);
  const correct = answer === lesson.answer;
  return (
    <div className="grammar-quiz stack-sm">
      <h3>Complète la phrase</h3>
      <p>{lesson.question}</p>
      <div className="row wrap" role="group" aria-label="Choisis une réponse">
        {choices(lesson).map(option => (
          <Button key={option} tone="ghost" className="small"
            aria-pressed={option === answer}
            data-result={option === answer ? (correct ? "right" : "wrong") : undefined}
            onClick={() => {
              choose(option);
              if (option === lesson.answer) onComplete(lesson.id);
            }}
          >{option}</Button>
        ))}
      </div>
      <div role="status">
        {answer && (correct ? "Bravo, réponse correcte !" : "Essaie encore. " + lesson.rule)}
      </div>
      {correct && <Example text={lesson.question.replace("___", answer)} speech={speech} />}
    </div>
  );
}

export default function Grammar({ daily, done, onComplete, speech, help }) {
  const heading = useRef(null);
  const [picked, pick] = useState(null);
  const lesson = picked || daily.lesson;
  const today = lesson.id === daily.lesson.id;
  const number = lessons.indexOf(lesson) + 1;
  const solved = lessons.filter(item => done.has(item.id)).length;
  function show(item) {
    speech.stop();
    pick(item);
    heading.current?.scrollIntoView?.({ block: "start" });
  }
  return (
    <article ref={heading} className="panel routine-stack grammar" aria-label="Les règles de français">
      <div className="routine-heading wrap">
        <div className="eyebrow">{today ? daily.review ? "Révision du jour" : "Règle du jour" : "Mon parcours"} · {lesson.level}</div>
        <Pill>{number} / {lessons.length}</Pill>
      </div>
      <h2 aria-live="polite">{lesson.title}</h2>
      <div className="stack-sm">
        <p>{lesson.rule}</p>
        {help && <Arabic>{lesson.darija}</Arabic>}
        <Example text={lesson.example} speech={speech} />
        {speech.error && <small role="alert">{speech.error}</small>}
      </div>
      <Practice key={lesson.id} lesson={lesson} speech={speech} onComplete={onComplete} />
      <div className="grammar-speak">
        <h3>À toi de parler</h3>
        <p>{lesson.practice}</p>
      </div>
      <div className="stack-sm">
        <div className="routine-heading wrap">
          <strong>Mon parcours · A1 à C2</strong>
          <small>{solved} / {lessons.length} exercices réussis</small>
        </div>
        <small className="caption">Une nouvelle règle chaque jour où tu ouvres cet atelier. Tu peux aussi avancer à ton rythme.</small>
        <progress aria-label="Exercices réussis" max={lessons.length} value={solved} />
        <label>Choisir une règle
          <select value={lesson.id} onChange={e => show(lessons.find(item => item.id === e.target.value))}>
            {stages.map(stage => (
              <optgroup key={stage.level} label={stage.level + " · " + stage.goal}>
                {stage.lessons.map((item, i) => (
                  <option value={item.id} key={item.id}>
                    {done.has(item.id) ? "✓ " : ""}{stage.level} · {i+1}. {item.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="row wrap">
          <Button className="small" tone="ghost" disabled={number === 1}
            onClick={() => show(lessons[number - 2])}>Précédente</Button>
          <Button className="small" tone="secondary" disabled={number === lessons.length}
            onClick={() => show(lessons[number])}>Suivante</Button>
          {!today && <button className="text-button" onClick={() => show(null)}>Règle du jour</button>}
        </div>
      </div>
    </article>
  );
}
