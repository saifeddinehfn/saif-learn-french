"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "./ui";
import { ChunkAudio, ChunkGuidance } from "./ChunkModels";
import { computeDue, recallDay, REVIEW_DAYS, reviewPreview } from "../lib/learning.mjs";
import { readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { searchKey } from "../lib/chunk-text.mjs";
import { savedExample } from "../lib/oral.mjs";

function StudyCard({ card, speech, onEdit, rate, now }) {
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
    if(useful(notes.before)) return {text:notes.before,label:"Que répondrais-tu ?"};
    // A card saved without a meaning still needs a cue without revealing the full answer.
    const masked = card.front.replace(/[\p{L}\p{N}]+/gu,word=>word.length>1?word[0]+"…":"…");
    return {text:masked===card.front?"…":masked,label:"Retrouve la phrase avec les initiales",missing:true};
  },[notes,card.front,card.back,card.level]);
  const preview = open ? reviewPreview(card,now) : null;
  const day = recallDay(card);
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
        if (!open) reveal(true);
      } else if (open && ["1","2","3"].includes(e.key)) {
        e.preventDefault();
        answer(e.key==="1"?"again":"good");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return <div className="review-face">
    <div className="routine-heading wrap">
      <small>{card.level} · {!card.reviews?"Nouvelle carte":!day?"À reprendre":"Révision"}</small>
      <button className="text-button" onClick={()=>{speech.stop();onEdit(card);}}>
        {cue.missing?"Ajouter le sens":"Modifier"}
      </button>
    </div>
    <div className="recall-prompt">
      <strong>{cue.label}</strong>
      <h3 dir="auto">{cue.text}</h3>
      {!open&&<small>Essaie à voix haute avant de vérifier.</small>}
    </div>
    {!open?<Button onClick={e=>{e.currentTarget.blur();reveal(true);}}>Afficher la réponse</Button>:<>
      <div ref={answerBox} className="recall-answer" aria-live="polite">
        <strong lang="fr">{card.front}</strong>
        <ChunkAudio text={card.front} direction={voiceDirection(notes)} speech={speech}/>
      </div>
      <div className="recall-reuse">
        <strong>À toi de jouer</strong>
        <p dir="auto">{notes.challengeAr || practice}</p>
        {notes.challengeAr&&notes.solutionFr&&<details><summary>Voir un exemple</summary><p>{notes.solutionFr}</p></details>}
      </div>
      <div className="recall-grades" role="group" aria-label="Ai-je retrouvé la phrase ?">
        <button data-grade="again" aria-keyshortcuts="1" onClick={()=>answer("again")}>
          <strong>À revoir</strong><small>Dans {preview.again.label}</small>
        </button>
        <button data-grade="good" aria-keyshortcuts="2 3" onClick={()=>answer("good")}>
          <strong>Retenu</strong><small>{preview.good.interval===1?"Demain":"Dans "+preview.good.label}</small>
        </button>
      </div>
      <details className="chunk-entry">
        <summary>Explication et dialogue</summary>
        <div className="chunk-detail"><ChunkGuidance card={card} notes={card.notes || ""} speech={speech} onExplain={()=>onEdit(card)}/></div>
      </details>
    </>}
    <div className="recall-path" aria-label="Parcours de révision">
      {REVIEW_DAYS.map(d=><span key={d} aria-current={day===d?"step":undefined} data-past={d<day}>J{d}{d===30&&card.interval>=30?"+":""}</span>)}
    </div>
  </div>;
}

export default function ChunkReview({cards,speech,now,onRate,onEdit,onUndo}) {
  const [last,remember]=useState(null);
  const [focus,pin]=useState(null);
  const root=useRef(null);
  const active=useMemo(()=>cards.filter(c=>!c.suspended),[cards]);
  const due=computeDue(active,now);
  // Keep a question stable if another review falls due while answering.
  const card=due.find(c=>c.id===focus) || due.find(c=>c.reviews) || due[0];
  useEffect(()=>{pin(card?.id);},[card?.id]);
  useEffect(()=>()=>speech.stop(),[speech.stop]);
  const canUndo=last&&cards.some(c=>c.id===last.before.id &&
    c.reviews===last.before.reviews+1 && c.lastReviewedAt===last.at);
  function rate(before,id){
    remember({before,at:onRate(before,id)});
    if(root.current?.getBoundingClientRect().top<135)root.current.scrollIntoView?.({block:"start"});
  }
  const firstDue=active.reduce((time,c)=>Math.min(time,c.dueAt),Infinity);
  return <div className="stack-sm" ref={root}>
    <div className="routine-heading wrap">
      <small role="status">{due.length} {due.length===1?"carte":"cartes"} à faire · {active.length} au total</small>
      {canUndo&&<button className="text-button" onClick={()=>{
        speech.stop();pin(last.before.id);onUndo(last);remember(null);
      }}>Annuler la dernière note</button>}
    </div>
    {card?<StudyCard key={card.id+":"+card.reviews+":"+card.front} {...{card,speech,onEdit,now,rate}}/>:
      <div className="recall-prompt">
        <h3>{!cards.length?"Votre première expression":!active.length?"Toutes tes cartes sont en pause":
          firstDue-now<=600000?"Petite pause":"Session terminée"}</h3>
        {!cards.length&&<p>Choisis une expression dans Explorer ou ajoute ton propre chunk.</p>}
        {Number.isFinite(firstDue)&&<p>Prochaine carte {firstDue-now<=600000?
          "dans "+Math.ceil((firstDue-now)/60000)+" min":
          "le "+new Date(firstDue).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"})}.</p>}
      </div>}
  </div>;
}
