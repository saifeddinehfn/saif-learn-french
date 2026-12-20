"use client";
import {useEffect, useRef, useState} from "react";
import {Button, Recorder, Arabic} from "./ui";
import {generate} from "../lib/gemini.mjs";

const topics = [
  "Raconte un imprévu qui a changé ta journée.",
  "Fais visiter ton quartier à un ami. Où l’emmènes-tu en premier ?",
  "Quelle habitude aimerais-tu changer et pourquoi ?",
  "Convaincs un ami de regarder un film que tu aimes.",
  "Un ami arrive en retard pour la troisième fois. Que lui dis-tu ?",
  "Raconte un souvenir qui te fait encore rire.",
  "Faut-il passer un jour par semaine sans téléphone ?",
  "Explique comment préparer ton plat préféré.",
  "Décris un projet que tu aimerais réaliser cette année.",
  "Tu as reçu la mauvaise commande. Demande une solution.",
  "Quel conseil donnerais-tu à quelqu’un qui apprend le français ?",
  "Présente une personne que tu admires et explique pourquoi.",
  "Tu gagnes un voyage demain. Où pars-tu et avec qui ?",
  "Préfères-tu travailler seul ou en équipe ? Donne un exemple.",
  "Décris un achat que tu regrettes et ce que tu ferais autrement.",
  "Organise une sortie entre amis avec un petit budget.",
  "Raconte un moment où tu as changé d’avis.",
  "Vaut-il mieux habiter en ville ou à la campagne ?",
  "Décris le métier de tes rêves et une journée typique.",
  "Imagine que tu ouvres un café. Qu’est-ce qui le rend unique ?",
  "Quel petit geste a rendu ta journée meilleure ?",
];
const storage = "saif-speaking-v1";
function restore(){
  try {
    const list=JSON.parse(localStorage.getItem(storage));
    return list.filter(x=>x && typeof x.date==="string" && typeof x.focus==="string" && typeof x.drill==="string").slice(0,30);
  } catch {return [];}
}
function Feedback({result}){
  return <section className="panel routine-stack oral-feedback" aria-label="Bilan Gemini">
    <h2>Ton bilan</h2>
    <p dir="auto">{result.strength}</p>
    <div className="oral-coach"><strong>Priorité pour le prochain essai</strong>
      <p dir="auto">{result.focus}</p><p dir="auto">{result.drill}</p></div>
    <h3>Corrections et explications</h3><p dir="auto">{result.fixes}</p>
    <h3>Une façon naturelle de le dire</h3><p>{result.natural}</p>
    <details><summary>Vérifier la transcription</summary><p>{result.transcript}</p></details>
    <small>Gemini peut mal entendre un mot. Compare avec ta prise avant de retenir la correction.</small>
  </section>;
}
export default function Speaking({apiKey,settings,level,date,help,cards}){
  const [history,save]=useState(restore), [warning,warn]=useState("");
  const [index,change]=useState(()=>Math.floor(Date.parse(date)/86400000)%topics.length);
  const [completed,mark]=useState(()=>{try{return localStorage.getItem("saif-speaking-day")||"";}catch{return "";}});
  const [take,setTake]=useState(null), [result,show]=useState(null), [error,fail]=useState("");
  const [active,recording]=useState(false), [busy,wait]=useState(false);
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const focus=history[0];
  const examples=cards.filter(c=>!c.suspended && c.level===level && c.front.length<=100).slice(-3);
  function persist(next){
    save(next);
    try {
      if(next.length)localStorage.setItem(storage,JSON.stringify(next));
      else localStorage.removeItem(storage);
      warn("");
    } catch {warn("Stockage indisponible. Les changements ne sont pas sauvegardés.");}
  }
  async function analyze(){
    if(!take||busy||active)return;
    const controller=new AbortController();
    request.current=controller;
    wait(true);fail("");
    try {
      const data=await generate(apiKey,"speaking",{niveau:level,priorité:focus?.focus,langue:help?"arabe marocain":"français simple"},take.blob,controller.signal);
      if(controller.signal.aborted)return;
      if(data.transcript.trim()==="[inaudible]")throw Error("Aucune phrase claire. Rapproche le micro et réessaie.");
      show(data);
      persist([{date,focus:data.focus,drill:data.drill,seconds:Math.max(take.seconds,history.find(h=>h.date===date)?.seconds||0)},...history.filter(h=>h.date!==date)].slice(0,30));
    } catch(e){if(!controller.signal.aborted)fail(e.message);}
    finally {if(!controller.signal.aborted)wait(false);}
  }
  return <div className="routine-stack speaking">
    <header className="page-header"><div><div className="eyebrow">DÉFI DU JOUR · {level}</div><h1>Parler</h1></div>
      <strong>{history.some(h=>h.date===date&&h.seconds>=180)?"✓ 3 min corrigées":completed===date?"✓ 3 min enregistrées":"Objectif · 3 min"}</strong></header>
    {focus&&!result&&<div className="oral-coach"><strong>À travailler cette fois</strong><p dir="auto">{focus.focus}</p><p dir="auto">{focus.drill}</p></div>}
    <section className="panel routine-stack">
      <div className="routine-heading wrap"><strong>Sujet proposé</strong>
        <Button tone="ghost" className="small" disabled={active||busy} onClick={()=>change((index+1)%topics.length)}>Autre sujet</Button></div>
      <h2>{topics[index]}</h2>
      <p>Ou parle librement. Pose le contexte, donne un exemple, puis termine par ton avis.</p>
      {help&&<Arabic>هضر على الموضوع ولا اختار شي حاجة من حياتك. من بعد سمع التسجيل وصيفطو للتصحيح إلا بغيتي.</Arabic>}
      {examples.length>0&&<details><summary>Réutiliser mes chunks</summary>{examples.map(c=><p key={c.id}>{c.front}</p>)}</details>}
      <Recorder limit={180} countdown disabled={busy} onActive={recording}
        onRecorded={value=>{
          setTake(value);show(null);fail("");
          if(value.seconds>=180){
            mark(date);
            try {localStorage.setItem("saif-speaking-day",date);} catch {}
          }
        }}/>
      {take&&!active&&<small>Prise de {take.seconds} s sur 180 s · Tu peux corriger un essai court.</small>}
      <small>Le micro s’arrête à 3 min ou si tu quittes l’écran. Seul le bouton de correction envoie la prise, le niveau et la priorité précédente à Gemini avec ta clé. Télécharge la prise avant de quitter.</small>
      {!apiKey?<Button tone="secondary" onClick={settings}>Configurer Gemini</Button>:
        <Button icon="spark" disabled={!take||busy||active||!!result} onClick={analyze}>
          {busy?"Analyse en cours…":result?"Prise corrigée":"Corriger avec Gemini"}</Button>}
      {busy&&<Button tone="ghost" onClick={()=>{request.current?.abort();wait(false);}}>Annuler l’analyse</Button>}
      {error&&<p role="alert">{error}</p>}
      <span role="status">{result&&!active?"Bilan disponible · Réenregistre-toi en appliquant la priorité.":""}</span>
    </section>
    {result&&!active&&<Feedback result={result}/>}
    {warning&&<p role="alert">{warning}</p>}
    {history.length>0&&<details className="panel"><summary>Mes priorités · {history.length} j</summary>
      <p>Derniers 30 jours travaillés sur ce navigateur. Seuls la date, la durée maximale corrigée, le conseil et l’exercice restent ici.</p>
      {history.map(h=><div key={h.date} className="oral-coach"><strong>{h.date} · {h.seconds} s</strong><p dir="auto">{h.focus}</p><p dir="auto">{h.drill}</p></div>)}
      <Button tone="ghost" onClick={()=>{if(window.confirm("Effacer les priorités sur cet appareil ?"))persist([]);}}>Effacer les priorités</Button>
    </details>}
  </div>;
}
