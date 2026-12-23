"use client";
import {ChunkAction} from "./ChunkAction";

import { conversation, voiceClips, clipTurns } from "../lib/scene-voices.mjs";
import { useState, useEffect, useRef, useMemo } from "react";
import { Button, Arabic, Recorder } from "./ui";
import GuidedOral from "./GuidedOral";
import { generate } from "../lib/gemini.mjs";
import { scenes, lesson, compareWords } from "../lib/oral-training.mjs";
import { oralCatalog } from "../lib/oral.mjs";
import { readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";

function Check({ data, seed }) {
  const [picked, choose] = useState("");
  const [question, right, ...wrong] = data;
  const options = [...wrong];
  options.splice(seed % 3, 0, right);
  return (
    <div className="stack-sm">
      <strong>{question}</strong>
      <div className="row wrap">
        {options.map((x) => (
          <Button
            key={x}
            className="small"
            tone={picked === x ? "secondary" : "ghost"}
            aria-pressed={picked === x}
            onClick={() => choose(x)}
          >
            {x}
          </Button>
        ))}
      </div>
      <div role="status">
        {picked &&
          (picked === right ? "Exact !" : "Réécoute avant de réessayer.")}
      </div>
    </div>
  );
}
function Dictation({ target }) {
  const [draft, write] = useState(""),
    [checked, check] = useState(false);
  return (
    <div className="stack-sm">
      <label>
        Écris ce que tu entends
        <input
          value={draft}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => {
            write(e.target.value);
            check(false);
          }}
        />
      </label>
      <Button
        tone="secondary"
        disabled={!draft.trim()}
        onClick={() => check(true)}
      >
        Vérifier ma dictée
      </Button>
      {checked && (
        <p role="status">
          {compareWords(draft, target)
            ? "Exact !"
            : "Compare les mots et les accents avec le modèle."}{" "}
          <strong>{target}</strong>
        </p>
      )}
    </div>
  );
}

const listenSteps = ["Sens", "Détail", "Dictée", "Récit"];
const shadowSteps = ["Écho", "En décalé", "Comparaison", "Réponse"];
const listenTips = [
  "Sans lire, cherche ce que les personnes veulent obtenir.",
  "Réécoute en ciblant une information précise. Note-la de mémoire.",
  "Écoute un groupe de mots, écris-le, puis vérifie avant de continuer.",
  "Cache le texte. Résume la scène en deux phrases, puis réponds à la personne.",
];
const shadowTips = [
  "Écoute le modèle en entier. Pendant la pause, répète en gardant les mêmes groupes de souffle.",
  "Commence un ou deux mots après la voix, sans attendre la fin. Suis les accents et les pauses. Refais-le sans texte à vitesse normale.",
  "Avec des écouteurs, lance le micro puis le modèle. Parle juste derrière la voix. Arrête le micro et alterne les deux écoutes.",
  "Sans lire ni imiter, réponds à la situation en changeant un détail. Fais un deuxième essai plus naturel.",
];
const cuesAr = [
  "استمع أولًا، ثم كرّر أثناء الصمت مع الحفاظ على مواضع الوقف.",
  "ابدأ بعد كلمة أو كلمتين واستمرّ مع الصوت دون انتظار نهاية الجملة. أخفِ النص في المحاولة التالية.",
  "شغّل الميكروفون ثم النموذج بسماعات الأذن. قارن تسجيلك بالنموذج وركّز على فرق واحد.",
  "أجب بكلماتك دون قراءة، وغيّر تفصيلًا ثم أعد المحاولة.",
];
function Retell({level,stop}) {
  const [short,quick]=useState(level.startsWith("A"));
  const [round,move]=useState(0);
  const [active,recording]=useState(false);
  const [done,complete]=useState([]);
  const limits=short?[60,45,30]:[240,180,120];
  return <div className="stack-sm">
    <label>Raconter trois fois sans lire
      <select disabled={active} value={short?"mini":"long"} onChange={e=>{quick(e.target.value==="mini");move(0);complete([]);}}>
        <option value="mini">60 · 45 · 30 secondes</option>
        <option value="long">4 · 3 · 2 minutes</option>
      </select>
    </label>
    <div className="row wrap">{limits.map((n,i)=><Button key={n} disabled={active} tone={round===i?"secondary":"ghost"}
      aria-pressed={round===i} onClick={()=>{stop();move(i);}}>{done.includes(i)?"✓ ":""}Essai {i+1}</Button>)}</div>
    <p>{["Situe la scène, raconte les faits et donne ton avis.","Garde les mêmes idées. Relie-les avec « puis », « mais » ou « donc ».","Va à l’essentiel. Garde des pauses naturelles, sans accélérer."][round]}</p>
    {limits.map((n,i)=><div key={n} hidden={round!==i}>
      <Recorder limit={n} countdown onActive={round===i?recording:undefined} onStart={stop}
        onRecorded={()=>complete(list=>list.includes(i)?list:[...list,i])}/>
    </div>)}
    {done.includes(round)&&round<2&&<Button disabled={active} tone="secondary" onClick={()=>{stop();move(round+1);}}>Refaire en moins de temps</Button>}
    {done.length===3&&<strong>Compare les essais 1 et 3. Quelle phrase est devenue plus facile ?</strong>}
    <small>Télécharge les prises à garder avant de changer d’étape ou de durée.</small>
  </div>;
}
function Session({
  cards,openChunk,
  scene,
  level,
  speech,
  apiKey,
  help,
  shadow,
  notes,
  note,
  switchTo,
  sourceId,
}) {
  const turns = useMemo(
    () => conversation(scene.text, scene.mode).map(t=>scene.voice===1?{...t,role:1}:t),
    [scene.text, scene.mode],
  );
  const clips = useMemo(() => voiceClips(turns, level), [turns, level]);
  const parts = clips.map((c) => c.text);
  const posKey = "clip-" + level + "-" + sourceId;
  const [pos, select] = useState(() =>
    sourceId==="pdf"?0:Math.max(0, Math.min(parts.length - 1, Number(notes[posKey]) || 0)),
  );
  const [phase, phaseSet] = useState(0),
    [speed, setSpeed] = useState(shadow ? 0.8 : 1);
  const [script, show] = useState(shadow),
    [status, tell] = useState(""),
    [loops, loop] = useState(3);
  const [focus, choose] = useState("Rythme"),
    [rated, rate] = useState("");
  const timer = useRef(null),
    box = useRef(null),
    sequence = useRef(0);
  const line = parts[pos],
    segment = shadow ? phase !== 3 : phase === 2;
  const [span, group] = useState(3);
  const connected = shadow && (phase === 1 || phase === 2);
  const spoken = segment ? clipTurns(clips, pos, connected ? span : 1) : turns;
  const text = spoken.map((t) => t.text).join("\n");
  const two = new Set(spoken.map((t) => t.role)).size > 1;
  const [pass,setPass]=useState(0);
  const [reflection,reflect]=useState("");
  const [pdfAnswers,setAnswers]=useState({});
  const [prediction,predict]=useState("");
  const [heard, remember] = useState("");
  const steps = shadow ? shadowSteps : listenSteps;
  function stop() {
    sequence.current++;
    clearTimeout(timer.current);
    speech.stop();
    tell("");
    box.current?.querySelectorAll("audio").forEach((el) => {
      if (!el.paused) el.pause();
    });
  }
  useEffect(
    () => () => {
      sequence.current++;
      clearTimeout(timer.current);
      speech.stop();
    },
    [speech.stop],
  );
  const [take, setTake] = useState("");
  const [warning, warn] = useState("");
  const takeId = [pos, span, phase].join("/");
  const answerKey =
    (phase ? "detail" : "gist") +
    (sourceId === "own" ? "" : ":" + level + ":" + sourceId);
  function play(count, compare = false, guided = false) {
    warn("");
    stop();
    const turn = sequence.current;
    function run(n) {
      if (turn !== sequence.current) return;
      tell(count > 1 ? "Passage " + n + " / " + count : "");
      speech.speak(text, {
        rate: speed,
        turns: spoken,
        direction: scene.direction ?? scene.title,
        onEnd: () => {
          if (turn !== sequence.current) return;
          if (compare) {
            tell("");
            const recording = box.current?.querySelector("audio");
            if (recording) {
              recording.currentTime = 0;
              recording
                .play()
                .catch(() =>
                  warn(
                    "Lance manuellement ton enregistrement avec le lecteur.",
                  ),
                );
            }
            return;
          }
          if(guided)setPass(p=>Math.min(3,p+1));
          remember(text);
          const echo = shadow && phase === 0;
          if (echo) tell("À toi · répète à voix haute");
          if (n === count && !echo) {
            tell("");
            return;
          }
          timer.current = setTimeout(
            () => {
              if (turn !== sequence.current) return;
              if (n < count) run(n + 1);
              else tell("");
            },
            echo
              ? Math.max(
                  1900,
                  Math.round((500 * line.split(/\s+/).length) / speed) + 650,
                )
              : 550,
          );
        },
      });
    }
    run(1);
  }
  function step(i) {
    stop();
    if (i !== phase) setTake("");
    reflect("");
    setPass(0);
    phaseSet(i);
    show(shadow && i === 0);
    rate("");
    setSpeed(shadow && i === 0 ? 0.8 : 1);
  }
  function change(i) {
    stop();
    setTake("");
    setPass(0);reflect("");
    select(i);
    if(sourceId!=="pdf")note(posKey, String(i));
    rate("");
  }
  const active = !!speech.playing || (!!status && !speech.error);
  const ref = scene.checks?.[phase];
  return (
    <div
      ref={box}
      className="routine-stack oral-session"
      onPlayCapture={() => {
        speech.stop();
        sequence.current++;
        clearTimeout(timer.current);
        tell("");
      }}
    >
      <div role="group" aria-label="Étapes" className="oral-steps">
        {steps.map((label, i) => (
          <button
            key={label}
            aria-pressed={phase === i}
            onClick={() => step(i)}
          >
            <small>0{i + 1}</small>
            {label}
          </button>
        ))}
      </div>
      <div className="stack-sm">
        <p>{(shadow ? shadowTips : listenTips)[phase]}</p>
        {help && (
          <Arabic>
            {shadow
              ? cuesAr[phase]
              : [
                  "حدّد غرض الحوار دون قراءة النص.",
                  "استمع مجددًا وحدّد معلومة دقيقة.",
                  "اكتب ما سمعته ثم قارن إجابتك بالنص.",
                  "لخّص الموقف ثم أجب بأسلوبك دون قراءة.",
                ][phase]}
          </Arabic>
        )}
      </div>
      {!shadow && phase===0 && <label>Avant l’écoute · que prévois-tu ? (facultatif)
        <input maxLength={180} value={prediction} placeholder="Je pense que…" onChange={e=>predict(e.target.value)}/>
      </label>}
      {phase===1&&<div className="oral-coach stack-sm">
        <strong>{shadow?"Imiter puis se détacher du texte":"Trois écoutes guidées"}</strong>
        {pass<3?<Button disabled={active} tone="secondary" onClick={()=>{
          show(shadow?pass===0:pass===1);play(1,false,true);
        }}>{(shadow?["1 · Imiter avec le texte","2 · Refaire sans lire","3 · Reprendre avec émotion"]:["1 · Repérer sans lire","2 · Vérifier avec le texte","3 · Confirmer sans lire"])[pass]}</Button>:
          <><label>{shadow?"Qu’est-ce qui reste difficile à imiter ?":"Quel passage comprends-tu mieux ?"}
            <input maxLength={240} value={reflection} onChange={e=>reflect(e.target.value)}/></label>
            <Button tone="ghost" onClick={()=>{stop();setPass(0);show(false);}}>Refaire les trois passages</Button></>}
        {!shadow&&prediction&&<p>Ton hypothèse · {prediction}</p>}
      </div>}
      {phase === 3 && <strong className="oral-line">{scene.task}</strong>}
      {segment && (
        <div className="routine-heading wrap">
          <Button
            className="small"
            tone="ghost"
            disabled={!pos}
            onClick={() => change(pos - 1)}
          >
            ← Avant
          </Button>
          <strong aria-live="polite">
            Extrait {pos + 1}
            {connected && span > 1 && pos + 1 < parts.length
              ? "–" + Math.min(parts.length, pos + span)
              : ""}{" "}
            / {parts.length}
          </strong>
          <Button
            className="small"
            tone="ghost"
            disabled={pos === parts.length - 1}
            onClick={() => change(pos + 1)}
          >
            Après →
          </Button>
        </div>
      )}
      <small className="caption">
        {two ? "Gemini · Dialogue à deux voix · Kore et Puck"
          : "Gemini · Une voix · " + (spoken[0]?.role ? "Puck" : "Kore")}
      </small>
      {script && (
        <>
          <div className="oral-line" lang="fr">{text}</div>
          <ChunkAction text={text} deck="Écoute" cards={cards} openChunk={openChunk}/>
        </>
      )}
      <div className="row wrap">
        <Button
          icon={active ? "stop" : "volume"}
          onClick={() => (active ? stop() : play(1))}
        >
          {active
            ? "Arrêter"
            : heard === text ? "Réécouter" : "Écouter avec Gemini"}
        </Button>
        <Button tone="ghost" onClick={() => show(!script)}>
          {script ? "Masquer le texte" : "Afficher le texte"}
        </Button>
      </div>
      <div className="row wrap">
        <label>
          Vitesse
          <select
            value={speed}
            onChange={(e) => {
              stop();
              setSpeed(+e.target.value);
            }}
          >
            {[0.65, 0.8, 0.9, 1, 1.1].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
        </label>
        {connected && (
          <label>
            Enchaîner
            <select
              value={span}
              onChange={(e) => {
                stop();
                setPass(0);reflect("");group(+e.target.value);
                setTake("");
                rate("");
              }}
            >
              <option value={1}>1 extrait</option>
              <option value={3}>Jusqu’à 3</option>
              <option value={6}>Jusqu’à 6</option>
            </select>
          </label>
        )}
        {segment && (
          <>
            <label>
              Passages
              <select
                value={loops}
                onChange={(e) => {
                  stop();
                  loop(+e.target.value);
                }}
              >
                {[2, 3, 5].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <Button
              tone="secondary"
              disabled={active}
              onClick={() => play(loops)}
            >
              Boucle ×{loops}
            </Button>
          </>
        )}
      </div>
      {speech.error ? (
        <p role="alert">{speech.error}</p>
      ) : (
        <small role="status">
          {speech.loading ? "Préparation audio…" : status}
        </small>
      )}
      {!shadow &&
        phase < 2 &&
        (ref ? (
          <Check key={phase} data={ref} seed={scene.text.length + phase} />
        ) : (
          <label>
            {phase
              ? "Quel détail as-tu entendu ?"
              : "Quelle est l’idée principale ?"}
            <textarea
              dir="auto"
              value={(sourceId==="pdf"?pdfAnswers:notes)[answerKey] || ""}
              onChange={(e) => sourceId==="pdf"?setAnswers({...pdfAnswers,[answerKey]:e.target.value}):note(answerKey, e.target.value)}
            />
          </label>
        ))}
      {!shadow && phase === 2 && <Dictation key={pos} target={line} />}
      {phase===3&&!shadow&&<Retell level={level} stop={stop}/>}
      {shadow && (phase === 3 || phase === 2) && (
        <Recorder
          key={takeId}
          limit={60}
          onStart={()=>{stop();setTake("");}}
          onRecorded={() => {
            stop();
            setTake(takeId);
          }}
        />
      )}
      {shadow && phase === 2 && take === takeId && (
        <>
          <Button
            tone="secondary"
            disabled={active}
            onClick={() => play(1, true)}
          >
            Comparer · modèle puis ma voix
          </Button>
          {warning && <p role="alert">{warning}</p>}
        </>
      )}
      {shadow && phase === 2 && (
        <>
          <label>
            À comparer
            <select
              value={focus}
              onChange={(e) => {
                choose(e.target.value);
                rate("");
              }}
            >
              {["Rythme", "Intonation", "Liaisons", "Voyelles"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <p>
            {
              {
                Rythme: "Tes pauses tombent-elles au même endroit ?",
                Intonation:
                  "La fin de la phrase monte-t-elle ou descend-elle comme le modèle ?",
                Liaisons: "Entends-tu les mêmes consonnes entre les mots ?",
                Voyelles: "Compare une syllabe à la fois, surtout u et ou.",
              }[focus]
            }
          </p>
          <div className="row wrap">
            {["À retravailler", "Proche du modèle"].map((v) => (
              <Button
                key={v}
                aria-pressed={rated === v}
                tone={rated === v ? "secondary" : "ghost"}
                onClick={() => rate(v)}
              >
                {v}
              </Button>
            ))}
          </div>
          {rated && (
            <p>
              {rated === "À retravailler"
                ? "Reprends le passage à 0,8×, puis réenregistre à 1×."
                : "Essaie maintenant sans le modèle."}
            </p>
          )}
        </>
      )}
      {phase < 3 ? (
        <Button onClick={() => step(phase + 1)}>
          Continuer · {steps[phase + 1]}
        </Button>
      ) : (
        <Button onClick={() => switchTo(shadow ? "chunks" : "shadow")}>
          {shadow ? "Passer à Mes chunks" : "Imiter cette scène"}
        </Button>
      )}
    </div>
  );
}
export function Listening({
  openChunk,
  settings,
  passage,
  clearPassage,
  apiKey,
  level,
  date,
  changeLevel,
  speech,
  notes,
  note,
  cards,
  help,
  switchTo,
}) {
  const [guided,guide]=useState(true),[shadow,imitate]=useState(false);
  const [locked,lock]=useState(false);
  const [voice,choose]=useState(()=>{try{return Number(localStorage.getItem("oral-voice"))===1?1:0;}catch{return 0;}});
  const storyKey="story-"+level;
  const story=notes[storyKey];
  const [auto,setAuto]=useState(null);
  const options=useRef(null),generator=useRef(null);
  function leaveOptions(){
    speech.stop();setAuto(null);fail("");
    if(options.current)options.current.open=false;
  }
  async function createStory(){
    if(!apiKey)return settings();
    wait(true);fail("");speech.stop();
    const controller=new AbortController();
    generator.current=controller;
    try{
      const data=await generate(apiKey,"shadowStory",{sujet:notes.topic?.trim()||"",niveau:level},null,controller.signal);
      if(controller.signal.aborted)return;
      const text=data.passage.trim().replace(/\s+/g," ");
      if(!text||text.length>2200)throw Error("Le passage est inutilisable. Réessaie.");
      const token=String(Date.now());
      leaveOptions();clearPassage();guide(true);imitate(false);
      note(storyKey,{text,title:data.title,direction:data.direction,translationAr:data.translationAr,voice,token});
      note("shadowPlan-"+level+"-story",null);
      note(sourceKey,"story");
      setAuto(token);
    }catch(e){if(!controller.signal.aborted)fail(e.message);}
    finally{if(!controller.signal.aborted)wait(false);}
  }
  const rows = scenes[level] || scenes.A2;
  const day = Math.floor(Date.parse(date) / 86400000);
  const sourceKey = "oralSource" + level;
  const [draft, write] = useState(notes.excerpt || "");
  const [mode, setMode] = useState(notes.voiceMode || "auto");
  const [busy, wait] = useState(false),
    [error, fail] = useState("");
  const valid = useRef(true);
  useEffect(() => {
    valid.current = true;
    return () => {
      valid.current = false;generator.current?.abort();
    };
  }, []);
  const personal = useMemo(
    () => cards.filter((c) => !c.suspended && (c.level || "A2") === level),
    [cards, level],
  );
  const sources = rows.map((row, i) => ({ id: "scene" + i, ...lesson(row) }));
  const collection = oralCatalog(level)[0];
  const daily = collection[day % collection.length];
  const task =
    "Réutilise l’expression dans une situation de ta vie et pose une question.";
  sources.push({
    id: "daily",
    title: "Réplique du jour · " + daily.topic,
    text: [daily.before, daily.front, daily.after].filter(Boolean).join("\n"),
    task,
  });
  for (const card of personal) {
    const n = readChunkNotes(card.notes || "");
    sources.push({
      id: "card" + card.id,
      direction: voiceDirection(n),
      title: "Ma carte · " + card.front.slice(0, 42),
      text: [n.before, card.front, n.after].filter(Boolean).join("\n"),
      task,
    });
  }
  if (notes.excerpt?.trim())
    sources.push({
      id: "own",
      title: "Mon texte",
      mode: notes.voiceMode || "auto",
      text: notes.excerpt.trim(),
      task: "Résume ce passage et donne ton avis en deux phrases.",
    });
  if(story?.text)sources.push({...story,id:"story",mode:"solo",task:"Raconte la scène avec tes mots."});
  if(passage)sources.push({id:"pdf",title:"Lecture · Mon passage",mode:"solo",text:passage,task:"Résume ce passage puis relie-le à une expérience personnelle."});
  const scene = passage ? sources.at(-1) :
    sources.find((s) => s.id === notes[sourceKey]) ||
    sources[day % rows.length];
  function useText(value, format = mode) {
    if (!value.trim()) return;
    if (
      format === "dialogue" &&
      value.split(/\r?\n/).filter((s) => s.trim()).length < 2
    ) {
      fail("Pour deux voix, mets chaque réplique sur une ligne distincte.");
      return;
    }
    leaveOptions();
    clearPassage();
    if(value.trim()!==notes.excerpt?.trim()){note("gist","");note("detail","");}
    write(value);
    setMode(format);
    note("voiceMode", format);
    note("excerpt", value);
    note(sourceKey, "own");
    note("clip-" + level + "-own", "0");
  }
  async function create() {
    wait(true);
    fail("");
    speech.stop();
    try {
      const r = await generate(apiKey, "passage", {
        situation: notes.topic,
        niveau: level,
      });
      if (valid.current) useText(r.passage, "dialogue");
    } catch (e) {
      if (valid.current) fail(e.message);
    } finally {
      if (valid.current) wait(false);
    }
  }
  const name=scene.id==="story"?(scene.voice?"Lucas":"Camille"):scene.mode==="solo"?"Camille":"Scène";
  const chooseScene=id=>{leaveOptions();clearPassage();note(sourceKey,id);imitate(false);};
  return <div className="oral-work stack-sm">
    <div className="shadow-source stack-sm">
      <div className="routine-heading wrap"><strong dir="auto">{scene.id.startsWith("card")?"Ma carte":scene.title}</strong>
        <span>{level} · {name}</span>
      </div>
      {scene.id!=="story"&&!passage&&<Button tone="secondary" icon="spark" disabled={busy||locked} onClick={createStory}>
        {busy?"Création…":"Créer un extrait Gemini"}</Button>}
      <details ref={options}>
        <summary>Thème, voix et autres extraits</summary>
        <fieldset className="stack-sm" disabled={busy||locked}>
          <label>Niveau de travail<select value={level} onChange={e=>changeLevel(e.target.value)}>
            {["A1","A2","B1","B2","C1","C2"].map(l=><option key={l}>{l}</option>)}
          </select></label>
          <label>Thème facultatif<input placeholder="Ex. Mes projets pour demain" maxLength={1500}
            value={notes.topic||""} onChange={e=>note("topic",e.target.value)}/></label>
          <label>Voix du prochain extrait<select value={voice} onChange={e=>{
            choose(Number(e.target.value));try{localStorage.setItem("oral-voice",e.target.value);}catch{}
          }}><option value="0">Camille · Kore</option><option value="1">Lucas · Puck</option></select></label>
          <small>Une voix · environ 30 à 60 s. Le nouvel extrait remplace celui du jour à ce niveau.</small>
          <Button icon="spark" onClick={createStory}>{busy?"Création…":"Générer le texte et la voix"}</Button>
          <label>Extraits disponibles<select value={scene.id} onChange={e=>chooseScene(e.target.value)}>
            {sources.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}
          </select></label>
          <details><summary>Mon texte ou un dialogue</summary>
            <div className="stack-sm">
              <label>Mon extrait<textarea value={draft} maxLength={10000} onChange={e=>write(e.target.value)}/></label>
              <label>Type du texte<select value={mode} onChange={e=>setMode(e.target.value)}>
                <option value="auto">Détection automatique</option>
                <option value="dialogue">Dialogue · deux voix</option>
                <option value="solo">Narration · une voix</option>
              </select></label>
              <small>Pour un dialogue, place chaque réplique sur une ligne.</small>
              <Button disabled={!draft.trim()} onClick={()=>useText(draft)}>Utiliser cet extrait</Button>
              <Button tone="secondary" disabled={!notes.topic?.trim()||!apiKey} onClick={create}>Créer un dialogue avec Gemini</Button>
            </div>
          </details>
        </fieldset>
      </details>
    </div>
    {!apiKey&&<Button tone="secondary" onClick={settings}>Configurer les voix Gemini</Button>}
    {error&&<p role="alert">{error}</p>}
    <div inert={busy||undefined} className="stack-sm">
      {guided?<GuidedOral key={scene.id+scene.text+scene.mode+(scene.token||"")}
        {...{scene,level,apiKey,speech,help,switchTo,notes,note,lock,cards,openChunk}} autoPlay={!!auto&&scene.token===auto}/>:
        <Session key={scene.id+scene.text+scene.mode+shadow} scene={{mode:"dialogue",...scene}}
          {...{level,speech,apiKey,help,shadow,notes,note,cards,openChunk}} sourceId={scene.id}
          switchTo={id=>{speech.stop();if(id==="shadow")imitate(true);else switchTo(id);}}/>}
      <div className="row wrap">
        <Button tone="ghost" disabled={locked} onClick={()=>{leaveOptions();guide(!guided);imitate(false);}}>
          {guided?"Mode libre":"Parcours guidé"}</Button>
        {!guided&&<Button tone="ghost" onClick={()=>{speech.stop();imitate(!shadow);}}>{shadow?"Écoute libre":"Imitation libre"}</Button>}
      </div>
    </div>
  </div>;
}
