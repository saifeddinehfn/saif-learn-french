"use client";
import {useEffect,useRef,useState} from "react";
import {Button,Recorder} from "./ui";
import {generatePractice} from "../lib/gemini.mjs";
import {chunkNotes} from "../lib/chunk-guidance.mjs";
import {matchesWriting} from "../lib/writing.mjs";
import {registers,levels,turnsOf,script,phase,stages,intervals,due,applyPractice,measuredSeconds} from "../lib/pratique.mjs";
import s from "./Pratique.module.css";

const names=["Camille","Lucas"];
function Create({apiKey,speech,settings,set,initial}){
  const [topic,write]=useState(""),[level,choose]=useState(levels.includes(initial)?initial:"A2");
  const [register,style]=useState("Courant"),[busy,status]=useState(""),[error,fail]=useState("");
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  async function create(e){
    e.preventDefault();
    if(!apiKey)return settings();
    if(request.current||!topic.trim())return;
    const controller=new AbortController();
    request.current=controller;
    const current=()=>!controller.signal.aborted;
    const config={topic:topic.trim(),register,level};
    fail("");status("Création du dialogue…");
    try{
      const data=await generatePractice(apiKey,config,controller.signal);
      if(!current())return;
      status("Préparation des deux voix…");
      const {blob}=await speech.preparePractice(turnsOf(data),current);
      if(!current())return;
      const seconds=await measuredSeconds(blob);
      if(current())applyPractice(set,{type:"start",item:{...config,...data,seconds,id:crypto.randomUUID()}});
    }catch(err){if(current())fail(err.message);}
    finally{if(current()){status("");request.current=null;}}
  }
  return <form onSubmit={create} className={s.stack}>
    <div className={s.hero}><small>ÉCOUTE · SHADOWING · DICTÉE</small>
      <h2>De l’oreille à la dictée</h2>
      <p dir="rtl" lang="ar">اختار موضوع كيعجبك. غادي تسمع نفس الحوار، تقلّد النطق، ومن بعد تكتبو.</p>
      <strong>Deux voix · 1 min maximum</strong>
    </div>
    <label>Sujet<input required maxLength={180} value={topic} disabled={!!busy} onChange={e=>write(e.target.value)} placeholder="Ex. Négocier le prix d’un téléphone"/></label>
    <div className={s.chips}>{["Un train raté","Une invitation","Un entretien"].map(t=>
      <button type="button" key={t} disabled={!!busy} onClick={()=>write(t)}>{t}</button>)}</div>
    <div className={s.fields}>
      <label>Français<select disabled={!!busy} value={register} onChange={e=>style(e.target.value)}>
        {registers.map((r,i)=><option key={r} value={r}>{r} · {["عامي","عادي","مؤدب"][i]}</option>)}</select></label>
      <label>Niveau<select disabled={!!busy} value={level} onChange={e=>choose(e.target.value)}>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
    </div>
    {error&&<p role="alert">{error}</p>}
    <Button type="submit" disabled={!topic.trim()||!!busy} icon="headphones">{busy||"Créer mon dialogue"}</Button>
    {busy&&<button type="button" className="text-button" onClick={()=>{request.current.abort();request.current=null;status("");}}>Annuler</button>}
    <small>Gemini utilise ta clé pour créer la scène et les voix. Texte et progression sont partagés dans ton parcours. Termine la dictée pour créer le dialogue suivant.</small>
  </form>;
}
export function PracticeAudio({item,speech,onEnd,label="Écouter le dialogue",hide=false,disabled=false}){
  return <div className={s.stack}>
    <Button disabled={disabled} icon={speech.playing?"stop":"volume"} onClick={()=>speech.playing?speech.stop():
      speech.speak(script(item),{id:"input-full",pratique:true,turns:turnsOf(item),onEnd})}>
      {speech.playing?"Arrêter la lecture":label}</Button>
    {hide&&<details><summary>Réécouter une réplique · hors compteur</summary>
      <div className={s.chips}>{item.lines.map((l,i)=><button key={i} disabled={disabled} onClick={()=>playLine(item,i,speech)}>{i+1} · {names[i%2]}</button>)}</div>
    </details>}
    {speech.error&&<small role="alert">{speech.error}</small>}
    {speech.storageWarning&&<small>Audio en mémoire seulement. Un rechargement peut nécessiter une nouvelle génération.</small>}
  </div>;
}
function playLine(item,i,speech){
  speech.speak(item.lines[i].fr,{id:"input-"+i,turns:[turnsOf(item)[i]]});
}
function Transcript({item,speech,cards,openChunk}){
  return <div className={s.stack}>
    <small>Touche une phrase pour le sens et la carte. Une réécoute isolée utilise la voix Gemini sans augmenter le compteur.</small>
    {item.lines.map((l,i)=>{
      const saved=cards.find(c=>matchesWriting(c.front,l.fr));
      return <div key={i} className={s.line}>
        <button aria-label={"Réécouter la réplique "+(i+1)} onClick={()=>playLine(item,i,speech)}>▶</button>
        <details><summary><b>{names[i%2]}</b>{l.fr}</summary>
          <p dir="rtl">{l.ar}</p><p dir="rtl">{l.usage}</p>
          <button className="text-button" onClick={()=>openChunk(saved||{front:l.fr,back:l.ar,deck:"Pratique",
            notes:chunkNotes({translation:l.ar,usage:l.usage,before:item.lines[i-1]?.fr,after:item.lines[i+1]?.fr})})}>
            {saved?"Voir ma carte":"Ajouter à Mes chunks"}</button></details>
      </div>;
    })}
  </div>;
}
function Quiz({item,speech,send}){
  const [miss,mark]=useState([]);
  const q=item.questions[item.answers];
  return <section className={s.stack}>
    <strong dir="rtl">{q.ask}</strong>
    {q.options.map((text,i)=><button key={i} className={s.answer} dir="rtl" disabled={miss.includes(i)} onClick={()=>{
      if(i!==q.correct){mark([...miss,i]);return;}
      speech.stop();send({type:"answer",choice:i,at:item.answers});
    }}>{text}</button>)}
    {miss.length>0&&<span role="status" dir="rtl">عاود سمع وجرّب جواب آخر.</span>}
    <PracticeAudio {...{item,speech}} label="Réécouter sans texte"/>
  </section>;
}
function Training({item,set,go,...props}){
  const {speech}=props,step=phase(item);
  const hidden=step===1||step===4;
  const count=step===2?item.answers:item.plays%5;
  const send=event=>applyPractice(set,{...event,id:item.id});
  return <div className={s.stack}>
    <div className={s.hero}>
      <small>{item.level} · {item.register} · {item.seconds} s</small>
      <h2>{item.topic}</h2>
      <div className={s.track}>{stages.map((stage,i)=><span key={stage} data-state={i<step?"done":i===step?"now":"next"}/>)}</div>
      <div className="routine-heading wrap"><strong>{stages[step]}</strong>
        <b>{step<5?count+" / "+(step===2?3:5):step-4+" / 2"}</b></div>
    </div>
    {step>=5?<><p dir="rtl">{step===5?"نسخ الحوار مرة وحدة، من بعد سمع وكتب بلا نص.":"سمع وكتب بلا نص. إلا غلطتي، عاود غير الإملاء."}</p>
      <Button onClick={()=>go("writing","input")}>{step===5?"Passer à la copie":"Continuer la dictée"}</Button></>:
    step===2?<Quiz key={item.answers} {...{item,speech,send}}/>:<>
      <p dir="rtl" lang="ar">{step>=3?"هضر مع الصوت فنفس الوقت وقلّد النبرة. تقدر تسجّل راسك قبل ما تبدا.":"ركّز على المعنى وسمع حتى للآخر."} {hidden?"النص مخبّي فهاد المرحلة.":""}</p>
      <PracticeAudio {...{item,speech}} label={step>=3?"Lancer le shadowing":"Écouter le dialogue"} hide={hidden}
        onEnd={()=>send({type:"ended",at:item.plays})}/>
      {!hidden&&<Transcript {...props} item={item}/>}
    </>}
      {step>=3&&step<=5&&<details><summary>Comparer ma voix · facultatif</summary>
        <small>Utilise des écouteurs. Démarre le micro puis le shadowing. Ta prise reste sur cet appareil.</small>
        <Recorder compact limit={90}/></details>}
    <details><summary>Parcours · prochain dialogue verrouillé</summary>
      {stages.map((label,i)=><p key={label}>{i<step?"✓":i===step?"→":"○"} {label} {i<2||i===3||i===4?"× 5":""}</p>)}
      <small>Le compteur vérifie les lectures complètes. Il ne note pas ta prononciation.</small></details>
  </div>;
}
function Library({items,now,set,...props}){
  const [id,select]=useState(""),[heard,mark]=useState(false);
  const item=items.find(m=>m.id===id);
  const {speech}=props;
  function pick(key){speech.stop();select(key);mark(false);}
  if(!item)return <section className={s.stack}>
    <small>Réécoute après 1, 7 et 30 jours. Les rappels ne bloquent pas les nouveaux dialogues.</small>
    {[...items].sort((a,b)=>Number(due(b,now))-Number(due(a,now))).map(m=>
      <button key={m.id} className={s.answer} onClick={()=>pick(m.id)}>{m.topic} · {m.level}
        <small>{m.reviewed===3?"✓ Révisions terminées":(due(m,now)?"À revoir · ":"Rappel · ")+"J+"+intervals[m.reviewed]}</small>
      </button>)}</section>;
  const required=due(item,now);
  return <section className={s.stack}>
    <button className="text-button" onClick={()=>pick("")}>Tous mes dialogues</button><h2>{item.topic}</h2>
    <PracticeAudio {...{item,speech}} onEnd={()=>mark(true)}/>
    {required&&!heard?<p>Écoute sans le texte et résume la scène à voix haute.</p>:
      <>{required&&<Button onClick={()=>{applyPractice(set,{type:"review",id,now:Date.now()});pick("");}}>Valider ma révision</Button>}
      <Transcript {...props} item={item}/></>}
  </section>;
}
export default function Pratique({state,set,now,speech,openChunk,go,apiKey,settings}){
  const {current,archive=[]}=state.pratique||{};
  const [library,view]=useState(false);
  useEffect(()=>()=>speech.stop(),[speech.stop,current?.id]);
  const reminders=archive.filter(m=>due(m,now)).length;
  const shared={set,speech,openChunk,cards:state.cards};
  return <div className={s.wrap}>
    <div className="routine-heading wrap"><h1>Pratique</h1>
      {!!archive.length&&<button className="text-button" onClick={()=>{speech.stop();view(!library);}}>
        {library?"Retour à Pratique":"Bibliothèque · "+archive.length+(reminders?" · "+reminders+" à revoir":"")}</button>}</div>
    {library?<Library items={archive} now={now} {...shared}/>:current?
      <Training key={current.id} {...shared} item={current} go={go}/>:
      <Create {...{apiKey,speech,settings,set}} initial={state.level}/>}
  </div>;
}
