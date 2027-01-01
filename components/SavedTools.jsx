"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { splitPlan,separateCards } from "../lib/sentences.mjs";
import { chunkNotes,readChunkNotes } from "../lib/chunk-guidance.mjs";
import { generate } from "../lib/gemini.mjs";
import { Button } from "./ui";

function completeNotes(card,result){
  const old=readChunkNotes(card.notes);
  const values={
    translation:result.translationAr,meaning:result.meaningAr,usage:result.usageAr,
    how:result.howAr,time:result.timeAr,before:result.beforeFr,after:result.afterFr,
    variant:result.variantFr,variantMeaning:result.variantAr,patternFr:result.patternFr,
    partsAr:result.partsAr,reuseAr:result.reuseAr,exampleOneFr:result.exampleOneFr,
    exampleTwoFr:result.exampleTwoFr,challengeAr:result.challengeAr,solutionFr:result.solutionFr
  };
  if(/\p{Script=Arabic}/u.test(card.back))values.translation=card.back;
  const notes=chunkNotes({...values,...old},old.previous);
  if(notes.length>8000)throw Error("Fiche trop longue. Modifie-la dans l’éditeur.");
  return notes;
}

export default function SavedTools({cards,selected,set,apiKey,settings,speech}){
  const plan=useMemo(()=>splitPlan(cards),[cards]);
  const [input,enter]=useState("");
  const [message,tell]=useState("");
  const [busy,working]=useState(false);
  const job=useRef(null);
  useEffect(()=>()=>job.current?.abort(),[]);
  const missing=selected.filter(c=>{
    const n=readChunkNotes(c.notes);
    return !n.translation||!n.before||!n.after||!n.patternFr||!n.exampleOneFr;
  });
  function split(){
    try{
      const meanings=input.trim().split(/\n/);
      const next=separateCards(cards,plan,meanings);
      const time=Date.now();
      localStorage.setItem("saif-before-split-"+time,JSON.stringify(cards));
      speech.stop();
      set(s=>s.cards===cards?{...s,cards:next,splitAt:time}:s);
      enter("");tell("Séparation effectuée · "+next.length+" cartes. Vérifie la synchronisation.");
    }catch(e){tell(e.message);}
  }
  async function run(mode){
    if(job.current)return;
    if(mode!=="audio"&&!apiKey)return settings();
    const ctrl=new AbortController();
    const current=()=>!ctrl.signal.aborted;
    job.current=ctrl;
    working(true);
    const items=mode==="audio"?selected:mode==="translation"?plan.rows:missing;
    let count=0;
    try{
      for(const item of items){
        if(!current())break;
        tell("Préparation · "+count+" / "+items.length);
        if(mode==="audio"){
          const result=await speech.prepareLocal(item.front,current);
          if(!current())break;
          if(!result.saved)throw Error("Stockage audio indisponible sur cet appareil.");
        }else{
          const result=await generate(apiKey,mode==="translation"?"translate":"explain",
            {phrase:item.front,niveau:item.level||item.card?.level},null,ctrl.signal);
          if(!current())break;
          if(mode==="translation")enter(s=>s+(s?"\n":"")+result.translationAr.replace(/\n/g," "));
          else{
            const notes=completeNotes(item,result);
            set(s=>({...s,cards:s.cards.map(c=>c.id===item.id && c.front===item.front && c.notes===item.notes?{...c,notes}:c)}));
          }
        }
        count++;
      }
      tell((current()?"Terminé":"Arrêté")+" · "+count+" / "+items.length);
    }catch(e){tell((current()?e.message:"Arrêté")+" · "+count+" / "+items.length);}
    finally{working(false);job.current=null;}
  }
  return <div className="stack-sm">
    <details className="panel stack-sm">
      <summary>Audio et fiches · {selected.length} cartes</summary>
      <p>Voix française locale sans clé, disponible sur cet appareil. Gemini reste prioritaire si ta clé est configurée.</p>
      <Button tone="secondary" disabled={busy||!selected.length} onClick={()=>run("audio")}>Préparer les audios locaux</Button>
      <p>Compléter ajoute le sens, l’usage, la construction, des exemples et un dialogue aux fiches filtrées. Une demande Gemini par fiche incomplète utilise ton quota.</p>
      <Button tone="secondary" disabled={busy||!missing.length} onClick={()=>run("notes")}>Compléter avec Gemini · {missing.length}</Button>
    </details>
    {plan.sources.length>0&&<details className="panel stack-sm">
      <summary>Séparer les phrases · {plan.sources.length} cartes</summary>
      <p>Tous niveaux · {plan.rows.length} phrases après regroupement des doublons et extraits tronqués. La première phrase conservée garde la progression. Les suivantes sont nouvelles. Une copie des cartes originales reste dans ce navigateur.</p>
      <ol>{plan.rows.map(({front},i)=><li key={i}>{front}</li>)}</ol>
      <label>Sens des phrases · une traduction par ligne dans le même ordre
        <textarea rows={6} dir="auto" value={input} disabled={busy} onChange={e=>enter(e.target.value)}/>
      </label>
      <div className="row wrap">
        <Button tone="secondary" disabled={busy||!!input} onClick={()=>run("translation")}>Traduire avec Gemini · {plan.rows.length} demandes</Button>
        <Button disabled={busy||!input.trim()||input.trim().split("\n").length!==plan.rows.length} onClick={split}>Sauvegarder et séparer</Button>
      </div>
    </details>}
    {message&&<small role="status">{message}</small>}
    {busy&&<Button tone="secondary" onClick={()=>job.current?.abort()}>Arrêter la préparation</Button>}
  </div>;
}
