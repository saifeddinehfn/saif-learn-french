"use client";
import {useEffect, useMemo, useRef, useState} from "react";
import {Button, Recorder, Arabic} from "./ui";
import {findHighlight} from "../lib/reader.mjs";
import {splitTranscript} from "../lib/oral-review.mjs";
import {generate,rewriteSpeech,explainSpeech} from "../lib/gemini.mjs";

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
const editTitles = {
  error:"Correction",
  remove:"Passage supprimé",
  merge:"Idées regroupées",
  rephrase:"Tournure plus naturelle",
  clarify:"Sens à préciser",
};
export function CorrectedText({text,cards,openChunk}){
  const paragraph=useRef(null);
  const [selected,select]=useState(null);
  const sentences=useMemo(()=>{
    if(typeof Intl.Segmenter==="function"){
      const segmenter=new Intl.Segmenter("fr",{granularity:"sentence"});
      return Array.from(segmenter.segment(text),part=>part.segment);
    }
    return text.split(/(?<=[.!?…])(?=\s)/u);
  },[text]);
  const existing=selected&&findHighlight(cards,selected.front);
  useEffect(()=>{
    function capture(){
      const selection=window.getSelection();
      if(!selection||selection.isCollapsed||!paragraph.current?.contains(selection.anchorNode)||
        !paragraph.current.contains(selection.focusNode))return;
      const front=selection.toString().trim();
      if(front)select({front,index:-1});
    }
    document.addEventListener("selectionchange",capture);
    return ()=>document.removeEventListener("selectionchange",capture);
  },[]);
  function clear(){
    window.getSelection()?.removeAllRanges();
    select(null);
  }
  function pick(index){
    if(selected?.index===index){clear();return;}
    window.getSelection()?.removeAllRanges();
    select({front:sentences[index].trim(),index});
  }
  return <>
    <small>Touche une phrase pour l’ajouter à Mes chunks. Tu peux aussi sélectionner un passage avec le doigt ou la souris.</small>
    <p className="spoken-rewrite" ref={paragraph} lang="fr">
      {sentences.map((part,index)=>part.trim()?<span key={index} role="button" tabIndex={0}
        aria-pressed={selected?.index===index}
        onClick={()=>{if(window.getSelection()?.isCollapsed!==false)pick(index);}}
        onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(index);}}}
      >{part}</span>:part)}
    </p>
    {selected&&<div className="speaking-selection stack-sm">
      <strong lang="fr">{selected.front}</strong>
      {selected.front.length>3000?<small role="alert">Sélectionne un passage de 3 000 caractères maximum.</small>:
        <small role="status">{existing?"Déjà dans Mes chunks":"Vérifie la phrase avant de l’enregistrer dans tes cartes partagées."}</small>}
      <div className="row wrap">
        <Button className="small" icon={existing?"edit":"plus"} disabled={selected.front.length>3000}
          onClick={()=>{window.getSelection()?.removeAllRanges();openChunk(existing||{front:selected.front,deck:"Parler"});}}>
          {existing?"Voir ma carte":"Ajouter à Mes chunks"}
        </Button>
        <Button className="small" tone="ghost" onClick={clear}>Désélectionner</Button>
      </div>
    </div>}
  </>;
}
function Feedback({result,cards,openChunk}){
  const [translated,toggle]=useState(false);
  const rows=splitTranscript(result.transcript);
  const translation=(text)=>translated&&text?<Arabic className="speaking-ar">{text}</Arabic>:null;
  return <section className="panel routine-stack oral-feedback" aria-label="Bilan Gemini">
    <div className="routine-heading wrap"><h2>Ton bilan</h2>
      <Button tone="secondary" aria-pressed={translated} onClick={()=>toggle(v=>!v)}>
        <span lang="ar" dir="rtl">{translated?"إخفاء الترجمة":"ترجمة إلى العربية الفصحى"}</span>
      </Button>
    </div>
    <div className="oral-coach stack-sm">
      <h3>Comment je le dirais en français</h3>
      <CorrectedText key={result.rewrite} text={result.rewrite} cards={cards} openChunk={openChunk}/>
      {translation(result.rewriteAr)}
    </div>
    <details><summary>Comparer avec mes mots exacts</summary>
      {rows.map((text,i)=><p key={i}><strong>{i+1}.</strong> {text}</p>)}
    </details>
    {result.edits&&<>
    <h3>Ce qui a changé et pourquoi</h3>
    {!result.edits.length&&<p>Aucun changement signalé.</p>}
    {result.edits.map((edit,i)=>
      <article className="speech-fix stack-sm" key={i}>
        <h4>{editTitles[edit.kind]} · {edit.ids.join(", ")}</h4>
        <strong>{edit.kind==="error"?"Ne dis pas":edit.kind==="clarify"?"À vérifier dans l’audio":"Au lieu de"}</strong>
        <p>{edit.before}</p>
        {edit.after?<><strong>Dis plutôt</strong><p>{edit.after}</p>{translation(edit.afterAr)}</>:
          <strong>{edit.kind==="clarify"?"Sens incertain, passage écarté":"Tu peux retirer ces mots."}</strong>}
        <strong>Pourquoi ?</strong><p>{edit.why}</p>{translation(edit.whyAr)}
        <strong>{edit.kind==="clarify"?"Que voulais-tu dire ?":"Comment faire la prochaine fois ?"}</strong>
        <p>{edit.how}</p>{translation(edit.howAr)}
      </article>)}
    <h3>Ton point fort</h3><p>{result.strength}</p>{translation(result.strengthAr)}
    <div className="oral-coach stack-sm"><strong>Priorité pour le prochain essai</strong>
      <p>{result.focus}</p>{translation(result.focusAr)}
      <strong>Entraînement · 30 s</strong><p>{result.drill}</p>{translation(result.drillAr)}</div>
    </>}
  </section>;
}
function Priorities({item}){
  return <><p dir="auto">{item.focus}</p><p dir="auto">{item.drill}</p>
    {item.focusAr&&<details><summary lang="ar" dir="rtl">الترجمة إلى العربية الفصحى</summary>
      <Arabic className="speaking-ar">{item.focusAr}</Arabic><Arabic className="speaking-ar">{item.drillAr}</Arabic>
    </details>}</>;
}
const rounds=[4,3,2];

function PastRound({item,cards,openChunk}){
  const [url,setUrl]=useState("");
  useEffect(()=>{
    if(!item.take)return;
    const src=URL.createObjectURL(item.take.blob);
    setUrl(src);
    return ()=>URL.revokeObjectURL(src);
  },[item]);
  return <details className="panel" onToggle={e=>{
    if(!e.currentTarget.open)e.currentTarget.querySelector("audio")?.pause();
  }}>
    <summary>Revoir le bilan · {item.minutes} min</summary>
    {url&&<div className="recording-result">
      <audio controls src={url} aria-label={`Réécouter la prise de ${item.minutes} min`}/>
      <a href={url} download={`parler-${item.minutes}min.${item.take.blob.type.includes("webm")?"webm":"m4a"}`}>Télécharger mon audio</a>
    </div>}
    <Feedback result={item.result} cards={cards} openChunk={openChunk}/>
  </details>;
}

export default function Speaking({apiKey,settings,level,date,help,cards,openChunk}){
  const [history,save]=useState(restore), [warning,warn]=useState("");
  const [index,change]=useState(()=>Math.floor(Date.parse(date)/86400000)%topics.length);
  const [completed,mark]=useState(()=>{try{return localStorage.getItem("saif-speaking-day")||"";}catch{return "";}});
  const [take,setTake]=useState(null), [result,show]=useState(null), [error,fail]=useState("");
  const [active,recording]=useState(false), [busy,wait]=useState(false);
  const [draft,write]=useState("");
  const [phase,stage]=useState("");
  const [training,setTraining]=useState(false), [previous,archive]=useState([]);
  const [session,restart]=useState(0);
  const round=previous.length;
  const minutes=training?rounds[round]:3;
  const limit=minutes*60;
  const corrected=result?.edits && draft.trim()===result.transcript && !active && !busy;
  const finished=training && round===2 && corrected;
  const panel=useRef(null);
  function clearAttempt(){
    setTake(null);write("");show(null);fail("");stage("");
  }
  function reset(next){
    if((take||draft||previous.length)&&!window.confirm("Quitter cet essai ? Les enregistrements et bilans de cette séance seront effacés."))return;
    clearAttempt();archive([]);setTraining(next);restart(n=>n+1);
  }
  function advance(){
    if(!corrected||round>=2)return;
    archive([...previous,{take,result,minutes}]);
    clearAttempt();
    panel.current?.scrollIntoView?.({block:"start"});
  }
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
  async function analyze(explainOnly=false,fresh=null){
    if(busy||(!fresh&&(active||(!take&&!draft.trim()))))return;
    const recordingTake=fresh||take;
    const controller=new AbortController();
    request.current=controller;
    const {signal}=controller;
    wait(true);fail("");
    try {
      let transcript=fresh?"":draft.trim();
      if(!transcript){
        stage("1/3 · Transcription de la prise…");
        const audio=await generate(apiKey,"speechTranscript",{},recordingTake.blob,signal);
        if(signal.aborted)return;
        transcript=audio.transcript.trim();
        write(transcript);
      }
      if(!/[a-zà-ÿ]/i.test(transcript)||/^\[(inaudible|silence)\]$/i.test(transcript))
        throw Error("Aucune phrase claire. Vérifie la transcription ou réenregistre-toi.");
      let version=result;
      if(!explainOnly){
        stage("2/3 · Reformulation des idées…");
        const story=await rewriteSpeech(apiKey,transcript,signal);
        if(signal.aborted)return;
        version={...story,transcript};
        show(version);
      }
      stage("3/3 · Explication des changements…");
      const data=await explainSpeech(apiKey,transcript,version.rewrite,{niveau:level,priorité:focus?.focus},signal);
      if(signal.aborted)return;
      show({...version,...data});
      persist([{date,focus:data.focus,drill:data.drill,focusAr:data.focusAr,drillAr:data.drillAr,seconds:Math.max(recordingTake?.seconds||0,history.find(h=>h.date===date)?.seconds||0)},...history.filter(h=>h.date!==date)].slice(0,30));
    } catch(e){if(!controller.signal.aborted)fail(e.message);}
    finally {if(!controller.signal.aborted)wait(false);}
  }
  return <div className="routine-stack speaking">
    <header className="page-header"><div><div className="eyebrow">DÉFI DU JOUR · {level}</div><h1>Parler</h1></div>
      {training?<strong>{finished?"✓ 3 bilans":"Tour "+(round+1)+" / 3"}</strong>:<strong>{history.some(h=>h.date===date&&h.seconds>=180)?"✓ 3 min corrigées":completed===date?"✓ 3 min enregistrées":"Objectif · 3 min"}</strong>}</header>
    <div className="row wrap" role="group" aria-label="Mode de prise de parole">
      <Button tone={training?"secondary":"primary"} aria-pressed={!training} disabled={busy||active} onClick={()=>training&&reset(false)}>Libre · 3 min</Button>
      <Button tone={training?"primary":"secondary"} aria-pressed={training} disabled={busy||active} onClick={()=>!training&&reset(true)}>Technique 4/3/2</Button>
    </div>
    {training&&<div className="oral-coach stack-sm" ref={panel}>
      <strong>4 min → 3 min → 2 min</strong>
      <Arabic>تقنية 4/3/2 للتحدث دون تردد</Arabic>
      <p>Raconte la même histoire trois fois. Garde les idées, raccourcis les pauses. Relis chaque bilan avant de reprendre.</p>
      <p role="status"><strong>{finished?"Bravo, les trois tours sont corrigés !":`Tour ${round+1} · ${minutes} min`}</strong></p>
      {!finished&&<p>{["Développe tes idées avec des exemples.","Reprends les mêmes idées en évitant les répétitions.","Va à l’essentiel sans accélérer."][round]}</p>}
      <small>Les bilans et les prises restent ici jusqu’à ce que tu quittes Parler ou recommences la séance.</small>
      {(previous.length>0||take||draft)&&<Button tone="secondary" disabled={busy||active} onClick={()=>reset(true)}>Recommencer le 4/3/2</Button>}
    </div>}
    {previous.map(item=><PastRound key={item.minutes} item={item} cards={cards} openChunk={openChunk}/>)}
    {focus&&!result&&<div className="oral-coach"><strong>À travailler cette fois</strong><Priorities item={focus}/></div>}
    <section className="panel routine-stack">
      <div className="routine-heading wrap"><strong>Sujet proposé</strong>
        <Button tone="ghost" className="small" disabled={active||busy||(training&&!!(round||take||draft))} onClick={()=>change((index+1)%topics.length)}>Autre sujet</Button></div>
      <h2>{topics[index]}</h2>
      <p>Ou parle librement. Pose le contexte, donne un exemple, puis termine par ton avis.</p>
      {help&&<Arabic>تحدّث عن الموضوع أو اختر موقفًا من حياتك. استمع إلى التسجيل ثم أرسله للتصحيح متى شئت.</Arabic>}
      {examples.length>0&&<details><summary>Réutiliser mes chunks</summary>{examples.map(c=><p key={c.id}>{c.front}</p>)}</details>}
      {training&&apiKey&&<small>À la fin du chrono, la prise est envoyée automatiquement à Gemini pour correction. Si tu arrêtes avant, tu choisis quand l’envoyer.</small>}
      <Recorder key={session+"-"+round} limit={limit} countdown disabled={busy} onActive={recording}
        onRecorded={value=>{
          setTake(value);write("");show(null);fail("");
          if(training&&apiKey&&value.seconds>=limit)analyze(false,value);
          if(value.seconds>=180){
            mark(date);
            try {localStorage.setItem("saif-speaking-day",date);} catch {}
          }
        }}/>
      {take&&!active&&<small>Prise de {take.seconds} s sur {limit} s · Tu peux corriger un essai court.</small>}
      <details>
        <summary>{draft?"Vérifier ou modifier la transcription":"Coller une transcription existante"}</summary>
        <label>Texte à reformuler<textarea rows={7} maxLength={12000} value={draft} disabled={busy||active}
          onChange={e=>{write(e.target.value);fail("");}} placeholder="Colle ici ce que tu as dit…"/></label>
        <small>Si Gemini a mal compris un mot, corrige-le ici. Le texte saisi remplace la prise pour cette analyse.</small>
      </details>
      <small>Gemini reçoit le son pour la transcription, puis le texte pour la reformulation et les explications. Jusqu’à 4 requêtes avec ta clé si une répétition est détectée. Télécharge la prise avant de quitter.</small>
      {!apiKey?<Button tone="secondary" onClick={settings}>Configurer Gemini</Button>:
        <Button icon="spark" disabled={(!take&&!draft.trim())||busy||active} onClick={()=>analyze()}>
          {busy?phase:result?"Reformuler à nouveau":draft.trim()?"Reformuler le texte":"Corriger avec Gemini"}</Button>}
      {apiKey&&result&&!busy&&!active&&draft.trim()===result.transcript&&<Button tone="secondary" onClick={()=>analyze(true)}>
        {result.edits?"Revoir les explications":"Relancer les explications"}</Button>}
      {busy&&<Button tone="ghost" onClick={()=>{request.current?.abort();wait(false);}}>Annuler l’analyse</Button>}
      {error&&<p role="alert">{error}</p>}
      <span role="status">{busy?phase:result&&!active?(draft.trim()!==result.transcript?"Le bilan affiché correspond au texte précédent.":result.edits?"Bilan disponible.":"Reformulation disponible. Les explications restent à compléter."):""}</span>
    </section>
    {result&&!active&&<Feedback result={result} cards={cards} openChunk={openChunk}/>}
    {training&&corrected&&round<2&&<Button onClick={advance}>Passer à {rounds[round+1]} min</Button>}
    {finished&&<p className="oral-coach" role="status">Séance terminée. Retrouve les bilans des tours de 4 et 3 minutes en haut de la page.</p>}
    {warning&&<p role="alert">{warning}</p>}
    {history.length>0&&<details className="panel"><summary>Mes priorités · {history.length} j</summary>
      <p>Derniers 30 jours travaillés sur ce navigateur. Seuls la date, la durée maximale corrigée, le conseil et l’exercice restent ici.</p>
      {history.map(h=><div key={h.date} className="oral-coach"><strong>{h.date} · {h.seconds} s</strong><Priorities item={h}/></div>)}
      <Button tone="ghost" onClick={()=>{if(window.confirm("Effacer les priorités sur cet appareil ?"))persist([]);}}>Effacer les priorités</Button>
    </details>}
  </div>;
}
