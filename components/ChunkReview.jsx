"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "./ui";
import { ChunkAudio, ChunkGuidance } from "./ChunkModels";
import { sessionOrder, chunkPlan, gradeChunk, LIMIT, rateChunk } from "../lib/chunk-plan.mjs";
import { readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { searchKey } from "../lib/chunk-text.mjs";
import { savedExample } from "../lib/oral.mjs";

const choices = [
  ["again", "À revoir"],
  ["hard", "Difficile"],
  ["good", "Bien"],
  ["easy", "Facile"],
];
function StudyCard({ card, speech, onEdit, rate, now, reverse, flip, free }) {
  const answerBox=useRef(null);
  const [open, reveal] = useState(false);
  useEffect(()=>{
    if(open)answerBox.current?.scrollIntoView?.({block:"center"});
  },[open]);
  const notes = useMemo(()=>readChunkNotes(card.notes || ""),[card.notes]);
  const cue = useMemo(()=>{
    const target = searchKey(card.front);
    const useful = text => text?.trim() && target && !(" "+searchKey(text)+" ").includes(" "+target+" ");
    const meaning = [notes.translation, notes.meaning, card.back, notes.senseFr].find(useful)
      || savedExample(card.level,card.front)?.meaning;
    if(useful(meaning)) return {text:meaning, label:"Comment le dire en français ?"};
    if(useful(notes.before)) return {text:notes.before,context:true,label:"Que répondrais-tu ?"};
    // A card saved without a meaning still needs a cue without revealing the full answer.
    const masked = card.front.replace(/[\p{L}\p{N}]+/gu,word=>word.length>1?word[0]+"…":"…");
    return {text:masked===card.front?"…":masked,label:"Retrouve la phrase avec les initiales",missing:true};
  },[notes,card.front,card.back,card.level]);
  const preview = open && !free ? Object.fromEntries(choices.map(([id])=>{
    const {interval}=gradeChunk(card,id,now);
    return [id,interval>=1 ? interval+" j" : Math.round(interval*1440)+" min"];
  })) : null;
  const hidden=reverse || cue.missing || cue.context;
  const practice = [
    "Utilise cette expression dans une autre situation de ta vie.",
    "Imagine une conversation avec un ami. Fais une nouvelle phrase avec ce chunk.",
    "Change un détail du contexte et redis la phrase à voix haute.",
    "Invente un dialogue de deux répliques avec cette expression.",
  ][(card.reviews || 0) % 4];
  function answer(id) {
    speech.stop();
    rate(card, id);
  }
  useEffect(() => {
    function key(e) {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.isComposing ||
        document.querySelector("dialog[open]") ||
        e.target.closest?.("input,textarea,select,[contenteditable=true]")) return;
      if (e.code === "Space" && !e.target.closest?.("button,a,summary")) {
        e.preventDefault();
        if (open) answer("good"); else reveal(true);
      } else if (!free && open && /^[1-4]$/.test(e.key)) {
        e.preventDefault();
        answer(choices[Number(e.key)-1][0]);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return <div className="review-face">
    <div className="routine-heading wrap">
      <small>{card.level} · {!card.reviews?"Nouvelle carte":card.interval<1?"Apprentissage":"Révision"}</small>
      {!cue.missing&&!cue.context&&<button className="text-button" onClick={()=>{
        speech.stop();reveal(false);flip(!reverse);
      }}>{reverse?"Français → sens":"Sens → français"}</button>}
      <button className="text-button" onClick={()=>{speech.stop();onEdit(card);}}>
        {cue.missing?"Ajouter le sens":"Modifier"}
      </button>
    </div>
    <div className="recall-prompt">
      <strong>{hidden?cue.label:"Que veut dire cette expression ?"}</strong>
      <h3 dir="auto">{hidden?cue.text:card.front}</h3>
      {!hidden&&<ChunkAudio local text={card.front} direction={voiceDirection(notes)} speech={speech}/>}
      {!open&&<small>Essaie à voix haute avant de vérifier.</small>}
    </div>
    {!open?<Button onClick={e=>{e.currentTarget.blur();reveal(true);}}>Afficher la réponse</Button>:<>
      <div ref={answerBox} className="recall-answer" aria-live="polite">
        <strong dir="auto">{hidden?card.front:cue.text}</strong>
        {hidden&&<ChunkAudio local text={card.front} direction={voiceDirection(notes)} speech={speech}/>}
      </div>
      {free ? <Button onClick={()=>answer("practice")}>Suivante</Button> : <div className="recall-grades" role="group" aria-label="Évaluer ma réponse">
        {choices.map(([id,label],i)=><button key={id} data-grade={id} aria-keyshortcuts={String(i+1)} onClick={()=>answer(id)}>
          <strong>{label}</strong><small>{preview[id]}</small>
        </button>)}
      </div>}
      <div className="recall-reuse">
        <strong>À toi de jouer</strong>
        <p dir="auto">{notes.challengeAr || practice}</p>
        {notes.challengeAr&&notes.solutionFr&&<details><summary>Voir un exemple</summary><p>{notes.solutionFr}</p></details>}
      </div>
      <details className="chunk-entry">
        <summary>Explication et dialogue</summary>
        <div className="chunk-detail"><ChunkGuidance card={card} notes={card.notes || ""} speech={speech} onExplain={()=>onEdit(card)}/></div>
      </details>
    </>}
    <small className="recall-keys">{open&&free?"Espace · Suivante":open?"1 à 4 · Choisir une note · Espace pour Bien":"Espace · Afficher la réponse"}</small>
  </div>;
}

export default function ChunkReview({write,cards,batch,speech,now,onRate,onEdit,onUndo}) {
  const [last,remember]=useState(null);
  const [reverse,setReverse]=useState(()=>{try{return localStorage.getItem("chunk-direction")!=="french";}catch{return true;}});
  function flip(value){
    setReverse(value);
    try{localStorage.setItem("chunk-direction",value?"meaning":"french");}catch{}
  }
  const [ahead,advance]=useState(null);
  const [focus,pin]=useState(null);
  const root=useRef(null);
  const [practice,practiceAt]=useState(null);
  const [order]=useState(()=>sessionOrder(cards));
  const [freeOrder,mix]=useState(()=>sessionOrder(cards));
  const plan=chunkPlan(cards,batch,now,order);
  const {active,available:due,next,counts,current,ids,firstDue}=plan;
  const known=active.filter(c=>c.reviews).sort((a,b)=>(freeOrder.get(a.id)??Infinity)-(freeOrder.get(b.id)??Infinity));
  const free=practice!==null && known.length>0;
  const card=free ? known[practice%known.length] :
    due.find(c=>c.id===focus) || due[0] || (next&&ahead===next.id?next:null);
  const wait=ids.length===LIMIT ? Math.ceil((batch.until-now)/60000) : 0;
  useEffect(()=>{pin(card?.id);},[card?.id]);
  useEffect(()=>()=>speech.stop(),[speech.stop]);
  const canUndo=last&&last.afterBatch===JSON.stringify(batch)&&cards.some(c=>c.id===last.before.id &&
    c.reviews===last.before.reviews+1 && c.lastReviewedAt===last.at);
  function rate(before,id){
    if(free){if(practice+1>=known.length){mix(sessionOrder(known));practiceAt(0);}else practiceAt(n=>n+1);return;}
    const at=onRate(before,id,order);
    const afterBatch=JSON.stringify(rateChunk({cards,chunkBatch:batch},before,id,at,order).chunkBatch);
    remember({before,batch,at,afterBatch});advance(null);
    if(root.current?.getBoundingClientRect().top<135)root.current.scrollIntoView?.({block:"start"});
  }

  return <div className="stack-sm" ref={root}>
    <div className="routine-heading wrap">
      <small role="status">{free?"Entraînement libre · Ordre aléatoire · Sans note":card&&ahead===card.id&&!due.length?"Révision anticipée":due.length+" "+(due.length===1?"carte":"cartes")+" à faire"}</small>
      {!free&&canUndo&&<button className="text-button" onClick={()=>{
        speech.stop();pin(last.before.id);advance(last.before.dueAt>now?last.before.id:null);onUndo(last);remember(null);
      }}>Annuler la dernière note</button>}
    </div>
    {!!active.length&&!free&&<>
      <small>Ordre aléatoire dans chaque étape</small>
      <div className="chunk-plan" aria-label="Programme de révision">
        {["Mémoire à long terme","Avant-hier","Hier","Aujourd’hui"].map((name,i)=>
          <div key={name} aria-current={i===current&&card?"step":undefined}>
            <span>{name}</span>
            <strong>{i===3 ? ids.length+" / "+LIMIT+" nouvelles" :
              counts[i] ? counts[i]+" à revoir" : "✓"}</strong>
          </div>)}
      </div>
      {counts[3]>0&&<small>Reprises en apprentissage · {counts[3]}</small>}
      {plan.toWrite>0&&<Button tone="secondary" onClick={write}>🔒 Écriture · {plan.toWrite} à valider</Button>}
      <small role="status">
        {plan.remaining>0 && "🔒 Encore "+plan.remaining+" à valider avant les nouvelles cartes. "}
        {wait>0 && "Prochaine série dans "+Math.floor(wait/60)+" h "+wait%60+" min. "}
        {plan.pending>0 && plan.pending+" en apprentissage. "}
        {!plan.locked && !plan.pending && (plan.fresh ? "10 nouvelles cartes maximum par période de 24 h." : "Ajoute des expressions dans Explorer pour continuer.")}
      </small>
    </>}
    {card?<StudyCard key={String(practice)+":"+card.id+":"+card.reviews+":"+card.front} {...{card,speech,onEdit,now,rate,reverse,flip,free}}/>:
      <div className="recall-prompt">
        <h3>{!cards.length?"Votre première expression":!active.length?"Toutes tes cartes sont en pause":
          plan.toWrite?"Écriture obligatoire":firstDue-now<=600000?"Petite pause":wait?"Série terminée":"Session terminée"}</h3>
        {!cards.length&&<p>Choisis une expression dans Explorer ou ajoute ton propre chunk.</p>}
        {Number.isFinite(firstDue)&&<p>Prochaine carte {firstDue-now<=600000?
          "dans "+Math.ceil((firstDue-now)/60000)+" min":
          "le "+new Date(firstDue).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"})}.</p>}
        {next&&next.dueAt-now<=1200000&&<Button tone="secondary" onClick={()=>advance(next.id)}>Réviser maintenant</Button>}
      </div>}
    {!!known.length&&<button className="text-button" onClick={()=>{
      speech.stop();advance(null);if(!free)mix(sessionOrder(known));practiceAt(free?null:0);
    }}>{free?"Retour au programme":"Révision libre · Sans changer les échéances"}</button>}
  </div>;
}
