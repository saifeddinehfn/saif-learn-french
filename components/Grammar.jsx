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

const milestones = {
  A1: ["Entrer en conversation", "Construis une phrase simple, puis transforme-la en question et en négation.",
    "Présente-toi en 30 secondes, commande quelque chose et demande le prix sans lire."],
  A2: ["Gérer le quotidien", "Passe du présent au passé composé. Remplace les noms répétés par des pronoms et relie cause et résultat.",
    "Raconte ta journée en une minute, explique un contretemps et propose une autre heure."],
  B1: ["Improviser", "Installe le décor à l’imparfait, raconte l’événement, puis propose une solution avec si.",
    "Pendant deux minutes, raconte un voyage perturbé. Réponds à deux questions imprévues et négocie une solution."],
  B2: ["Défendre une idée", "Construis un argument, illustre-le et concède un point avec bien que. Compare ensuite les conséquences de deux options.",
    "Défends une mesure en trois minutes. Réponds à une objection et formule un compromis précis."],
  C1: ["Nuancer et synthétiser", "Compare deux témoignages. Distingue les faits des hypothèses, reformule une divergence et ajuste ton registre.",
    "Résume deux avis opposés en cinq minutes sans notes. Défends ta position, réponds à une interruption et conclus en nommant une limite."],
  C2: ["Pour aller plus loin", "Travaille les sous-entendus, les concessions complexes et les effets de style.",
    "Reprends le même débat devant deux publics différents en adaptant ton ton et tes formulations."],
};

function Roadmap({ done, show }) {
  const panel = useRef(null);
  return <details ref={panel} className="chunk-entry">
    <summary>Feuille de route orale · A1 → C1</summary>
    <div className="chunk-detail">
      <p>Commence à A1 ou teste directement ton niveau. Chaque jour, écoute 15 min, imite 10 min, réponds aux situations de Mes chunks 5 min, puis travaille une règle 10 min.</p>
      <p>Réutilise la règle dans deux phrases de ta vie. Réécoute ton enregistrement le lendemain. Passe à la suite quand tu réussis la mission sans texte sur deux sujets différents.</p>
      {stages.map(({level, lessons: items}) => {
        const [goal, method, challenge] = milestones[level];
        const pending = items.filter(x => !done.has(x.id));
        const first = lessons.indexOf(items[0]) + 1;
        return <details key={level} className="chunk-entry">
          <summary><span><small>{level} · Règles {first} à {first + items.length - 1} · {items.length - pending.length}/{items.length} réussies</small>
            <strong>{goal}</strong></span></summary>
          <div className="chunk-detail">
            <p>{method}</p>
            <strong>Mission sans notes</strong>
            <p>{challenge}</p>
            <Button tone="secondary" onClick={() => {
              panel.current.open = false;
              show(pending[0] || items[0]);
            }}>{pending.length === items.length ? "Commencer" : pending.length ? "Continuer" : "Revoir"} {level}</Button>
          </div>
        </details>;
      })}
    </div>
  </details>;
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
      <Roadmap done={done} show={show} />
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
