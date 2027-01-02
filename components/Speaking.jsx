"use client";
import {useEffect, useRef, useState} from "react";
import {Button, Recorder, Arabic} from "./ui";
import {CorrectedText} from "./ChunkAction";
export {CorrectedText};
import {splitTranscript} from "../lib/oral-review.mjs";
import {generate,rewriteSpeech,explainSpeech} from "../lib/gemini.mjs";

import Mission from "./Mission";
import {PracticeProvider,Reflex,Corrections,SaveCorrection} from "./OralPractice";
import {debates} from "../lib/speaking-practice.mjs";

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
        <SaveCorrection edit={edit}/>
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
const rounds=[90,60,30];
const duration=seconds=>({30:"30 s",60:"1 min",90:"1 min 30 s"})[seconds];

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
    <summary>Revoir le bilan · {duration(item.limit)}</summary>
    {url&&<div className="recording-result">
      <audio controls src={url} aria-label={`Réécouter la prise de ${duration(item.limit)}`}/>
      <a href={url} download={`parler-${item.limit}s.${item.take.blob.type.includes("webm")?"webm":"m4a"}`}>Télécharger mon audio</a>
    </div>}
    <Feedback result={item.result} cards={cards} openChunk={openChunk}/>
  </details>;
}

export default function Speaking(props){
  const [studio,open]=useState(!!props.workshop);
  if(!studio)return <Mission speech={props.speech} apiKey={props.apiKey} studio={()=>open(true)}/>;
  return <>
    <Button tone="ghost" icon="back" onClick={()=>{
      if(window.confirm("Retour aux missions ? Les prises en cours ne seront pas conservées.")){
        props.speech.stop();open(false);
      }
    }}>Retour aux missions</Button>
    <Studio {...props}/>
  </>;
}

function Studio({workshop,batch,speech,apiKey,settings,level,date,help,cards,openChunk}){
  const [history,save]=useState(restore), [warning,warn]=useState("");
  const [index,change]=useState(()=>Math.floor(Date.parse(date)/86400000)%topics.length);
  const [debate,setDebate]=useState(workshop==="debate");
  const [debateIndex,nextDebate]=useState(()=>Math.floor(Date.parse(date)/86400000)%debates.length);
  const [freeLimit,chooseLimit]=useState(30);
  const [take,setTake]=useState(null), [result,show]=useState(null), [error,fail]=useState("");
  const [active,recording]=useState(false), [busy,wait]=useState(false);
  const [draft,write]=useState("");
  const [phase,stage]=useState("");
  const [training,setTraining]=useState(false), [previous,archive]=useState([]);
  const [session,restart]=useState(0);
  const round=previous.length;
  const limit=training?rounds[round]:freeLimit;
  const corrected=result?.edits && draft.trim()===result.transcript && !active && !busy;
  const finished=training && round===2 && corrected;
  const panel=useRef(null);
  function clearAttempt(){
    setTake(null);write("");show(null);fail("");stage("");
  }
  function reset(next,seconds=freeLimit){
    if((take||draft||previous.length)&&!window.confirm("Quitter cet essai ? Les enregistrements et bilans de cette séance seront effacés."))return;
    clearAttempt();archive([]);setTraining(next);chooseLimit(seconds);restart(n=>n+1);
  }
  function advance(){
    if(!corrected||round>=2)return;
    archive([...previous,{take,result,limit}]);
    clearAttempt();
    panel.current?.scrollIntoView?.({block:"start"});
  }
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const focus=history[0];
  const recent=new Set(batch?.ids||[]);
  const examples=cards.filter(c=>!c.suspended && c.reviews && c.front.length<=100)
    .sort((a,b)=>Number(recent.has(b.id))-Number(recent.has(a.id))||(b.lastReviewedAt||0)-(a.lastReviewedAt||0)).slice(0,3);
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
  const locked=active||busy||!!(training&&(round||take||draft));
  return <PracticeProvider><div className="routine-stack speaking">
    <header className="page-header"><div><div className="eyebrow">EXPRESSION ORALE · {level}</div><h1>Parler</h1></div>
      {training?<strong>{finished?"✓ 3 bilans":"Tour "+(round+1)+" / 3"}</strong>:<strong>{corrected?"✓ Bilan disponible":take?"✓ Prise enregistrée":"À ton rythme"}</strong>}</header>
    <Reflex initial={workshop==="reflex"} cards={cards} batch={batch} speech={speech} help={help} disabled={active||busy}/>
    <Corrections/>
    <details className="panel" open={training||undefined}><summary>Options du micro · {training?"3 tours":"prise libre"}</summary>
    <div className="row wrap" role="group" aria-label="Mode de prise de parole">
      <Button tone={training?"secondary":"primary"} aria-pressed={!training} disabled={busy||active} onClick={()=>training&&reset(false)}>Libre</Button>
      <Button tone={training?"primary":"secondary"} aria-pressed={training} disabled={busy||active} onClick={()=>!training&&reset(true)}>3 tours</Button>
    </div>
    {!training&&<div className="speaking-durations" role="group" aria-label="Durée de la prise">
      {[30,60,90].map(seconds=><Button key={seconds} disabled={active||busy}
        tone={limit===seconds?"primary":"secondary"} aria-pressed={limit===seconds}
        onClick={()=>{if(limit!==seconds)reset(false,seconds);}}>{duration(seconds)}</Button>)}
    </div>}
    </details>
    {training&&<div className="oral-coach stack-sm" ref={panel}>
      <strong>1 min 30 s → 1 min → 30 s</strong>
      {help&&<Arabic>احكِ القصة نفسها ثلاث مرات في وقت أقصر كلّ مرة.</Arabic>}
      <p>Raconte la même histoire trois fois. Garde les idées, raccourcis les pauses. Relis chaque bilan avant de reprendre.</p>
      <p role="status"><strong>{finished?"Bravo, les trois tours sont corrigés !":`Tour ${round+1} · ${duration(limit)}`}</strong></p>
      {!finished&&<p>{["Développe tes idées avec des exemples.","Reprends les mêmes idées en évitant les répétitions.","Va à l’essentiel sans accélérer."][round]}</p>}
      <small>Les bilans et les prises restent ici jusqu’à ce que tu quittes Parler ou recommences la séance.</small>
      {(previous.length>0||take||draft)&&<Button tone="secondary" disabled={busy||active} onClick={()=>reset(true)}>Recommencer les 3 tours</Button>}
    </div>}
    {previous.map(item=><PastRound key={item.limit} item={item} cards={cards} openChunk={openChunk}/>)}
    {focus&&!result&&<div className="oral-coach"><strong>À travailler cette fois</strong><Priorities item={focus}/></div>}
    <section className="panel routine-stack">
      <div className="routine-heading wrap">
        <strong>{debate?"Débat · Nuancer son avis":"Sujet proposé"}</strong>
        <div className="row wrap">
          <Button tone="secondary" className="small" disabled={locked} aria-pressed={debate} onClick={()=>setDebate(!debate)}>{debate?"Sujet libre":"Débat C1"}</Button>
          <Button tone="ghost" className="small" disabled={locked} onClick={()=>debate?nextDebate((debateIndex+1)%debates.length):change((index+1)%topics.length)}>Autre sujet</Button>
        </div>
      </div>
      <h2>{debate?debates[debateIndex][0]:topics[index]}</h2>
      {debate?<div className="oral-coach stack-sm">
        <strong>Un point de vue à discuter</strong>
        <p>{debates[debateIndex][1]}</p>
        <p>{limit===30?"Prends position et nuance ta réponse.":limit===60?"Donne ton avis, illustre-le et réponds à l’objection.":"Défends une thèse avec un exemple précis. Présente la position opposée, puis propose un compromis."}</p>
        <details><summary>Expressions pour nuancer</summary>
          <p>Il est vrai que… Toutefois,…</p><p>Encore faut-il que…</p><p>À condition de… on pourrait…</p>
        </details>
        {help&&<Arabic>عبّر عن رأيك، ناقش الاعتراض بمثال من الواقع واقترح حلًا وسطًا.</Arabic>}
      </div>:<>
        <p>Ou parle librement. Pose le contexte, donne un exemple, puis termine par ton avis.</p>
        {help&&<Arabic>تحدّث عن الموضوع أو اختر موقفًا من حياتك. استمع إلى التسجيل ثم أرسله للتصحيح متى شئت.</Arabic>}
      </>}
      {examples.length>0&&<details><summary>Réutiliser mes chunks</summary>{examples.map(c=><p key={c.id}>{c.front}</p>)}</details>}
      {training&&apiKey&&<small>À la fin du chrono, la prise est envoyée automatiquement à Gemini pour correction. Si tu arrêtes avant, tu choisis quand l’envoyer.</small>}
      <Recorder key={session+"-"+round} limit={limit} countdown={training} disabled={busy} onActive={recording}
        onRecorded={value=>{
          setTake(value);write("");show(null);fail("");
          if(training&&apiKey&&value.seconds>=limit)analyze(false,value);
        }}/>
      {take&&!active&&<small>Prise de {take.seconds} s sur {duration(limit)} · Tu peux corriger un essai court.</small>}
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
    {training&&corrected&&round<2&&<Button onClick={advance}>Passer à {duration(rounds[round+1])}</Button>}
    {finished&&<p className="oral-coach" role="status">Séance terminée. Retrouve les deux premiers bilans en haut de la page.</p>}
    {warning&&<p role="alert">{warning}</p>}
    {history.length>0&&<details className="panel"><summary>Mes priorités · {history.length} j</summary>
      <p>Derniers 30 jours travaillés sur ce navigateur. Seuls la date, la durée maximale corrigée, le conseil et l’exercice restent ici.</p>
      {history.map(h=><div key={h.date} className="oral-coach"><strong>{h.date} · {h.seconds} s</strong><Priorities item={h}/></div>)}
      <Button tone="ghost" onClick={()=>{if(window.confirm("Effacer les priorités sur cet appareil ?"))persist([]);}}>Effacer les priorités</Button>
    </details>}
  </div></PracticeProvider>;
}
