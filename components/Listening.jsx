"use client";
import {ChunkAction} from "./ChunkAction";

import { conversation, voiceClips, clipTurns } from "../lib/scene-voices.mjs";
import { useState, useEffect, useRef, useMemo } from "react";
import { Button, Recorder } from "./ui";

import { generate } from "../lib/gemini.mjs";
import { scenes, lesson, compareWords } from "../lib/oral-training.mjs";
import { oralCatalog } from "../lib/oral.mjs";
import { readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";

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
function Session({cards,openChunk,scene,level,speech,apiKey,settings,help,notes,note,switchTo,lock}) {
  const sourceId=scene.id;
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
  const [segment,split]=useState(false),[script,show]=useState(true);
  const [status,tell]=useState(""),[take,setTake]=useState(false);
  const timer=useRef(null),box=useRef(null),sequence=useRef(0);
  const spoken=segment?clipTurns(clips,pos,1):turns;
  const text=spoken.map(t=>t.text).join("\n");
  const line=parts[pos]||text;
  const takeId=segment?pos:"all";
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
  const [warning,warn]=useState("");
  function play(count=1,speed=1,compare=false){
    if(!apiKey)return settings();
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
          const echo = segment;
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
  function change(next){
    stop();select(next);setTake(false);
    if(sourceId!=="pdf")note(posKey,String(next));
  }
  const active=!!speech.playing||!!status&&!speech.error;
  return <div className="oral-session stack-sm" ref={box}>
    <h2>Écoute et répète</h2>
    <p>Écoute le texte entier ou choisis une phrase. Répète à voix haute, au même rythme.</p>
    {help&&<p lang="ar" dir="rtl">استمع إلى النص كاملًا أو اختر جملة. كرّرها بصوت مرتفع وحاول تقليد النطق والإيقاع.</p>}
    <div className="row wrap">{["Tout le texte","Phrase par phrase"].map((label,i)=>
      <Button key={label} tone={segment===!!i?"primary":"secondary"} aria-pressed={segment===!!i}
        onClick={()=>{stop();split(!!i);setTake(false);}}>{label}</Button>)}</div>
    {segment&&<div className="routine-heading wrap">
      <Button tone="secondary" disabled={!pos} onClick={()=>change(pos-1)}>Précédente</Button>
      <strong>{pos+1} / {parts.length}</strong>
      <Button tone="secondary" disabled={pos>=parts.length-1} onClick={()=>change(pos+1)}>Suivante</Button>
    </div>}
    {script&&<div className="oral-line" style={{whiteSpace:"pre-line"}}>{text}</div>}
    <div className="row wrap">
      {active?<Button onClick={stop}>Arrêter</Button>:<>
        <Button onClick={()=>play()}>{apiKey?"Écouter":"Configurer Gemini pour écouter"}</Button>
        {apiKey&&<><Button tone="secondary" onClick={()=>play(1,.75)}>Écouter lentement</Button>
        <Button tone="secondary" onClick={()=>play(3)}>Répéter ×3</Button></>}
      </>}
      <Button tone="ghost" onClick={()=>show(!script)}>{script?"Masquer le texte":"Afficher le texte"}</Button>
    </div>
    <div role="status">{speech.loading?"Préparation audio…":speech.error||warning||status}</div>
    {scene.translationAr&&<details><summary>Traduction du texte</summary><p lang="ar" dir="rtl">{scene.translationAr}</p></details>}
    <Recorder key={takeId} limit={60} onActive={lock} onStart={()=>{stop();setTake(false);}} onRecorded={()=>{stop();setTake(true);}}/>
    {take&&apiKey&&<Button tone="secondary" onClick={()=>play(1,1,true)}>Comparer avec ma voix</Button>}
    <ChunkAction text={text} deck="Écoute" cards={cards} openChunk={openChunk}/>
    <details><summary>Autres exercices</summary>
      {segment&&<Dictation key={pos} target={line}/>}
      <Retell level={level} stop={stop}/>
    </details>
    <Button tone="ghost" onClick={()=>{stop();switchTo("chunks");}}>Passer à Mes chunks</Button>
  </div>;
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
  const [locked,lock]=useState(false);
  const [voice,choose]=useState(()=>{try{return Number(localStorage.getItem("oral-voice"))===1?1:0;}catch{return 0;}});
  const storyKey="story-"+level;
  const story=notes[storyKey];

  const options=useRef(null),generator=useRef(null);
  function leaveOptions(){
    speech.stop();fail("");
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
      leaveOptions();clearPassage();
      note(storyKey,{text,title:data.title,direction:data.direction,translationAr:data.translationAr,voice,token});
      note("shadowPlan-"+level+"-story",null);
      note(sourceKey,"story");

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
  const chooseScene=id=>{leaveOptions();clearPassage();note(sourceKey,id);};
  return <div className="oral-work stack-sm">
    <div className="shadow-source stack-sm">
      <div className="routine-heading wrap"><strong dir="auto">{scene.id.startsWith("card")?"Ma carte":scene.title}</strong>
        <span>{level} · {name}</span>
      </div>
      {scene.id!=="story"&&!passage&&<Button tone="secondary" icon="spark" disabled={busy||locked} onClick={createStory}>
        {busy?"Création…":"Créer un extrait Gemini"}</Button>}
      <details ref={options}>
        <summary>Changer de texte, de niveau ou de voix</summary>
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
          <Button icon="spark" onClick={createStory}>{busy?"Création…":"Créer le texte"}</Button>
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
    {error&&<p role="alert">{error}</p>}
    <div inert={busy||undefined} className="stack-sm">
      <Session key={scene.id+scene.text+scene.mode+(scene.token||"")} scene={{mode:"dialogue",...scene}}
        {...{level,speech,apiKey,settings,help,notes,note,cards,openChunk,switchTo,lock}}/>
    </div>
  </div>;
}
