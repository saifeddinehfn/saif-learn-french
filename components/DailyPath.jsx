"use client";
import styles from "./DailyPath.module.css";
import {useEffect,useState} from "react";
import {Arabic,Button} from "./ui";
import {debates} from "../lib/speaking-practice.mjs";

const path=[
  ["recall","Retrouver de mémoire","Mes chunks","practice","chunks",
    "Commence par les rappels dus. Dis chaque réponse avant de la révéler. Pour chaque nouveauté disponible, imagine une scène où tu la dirais.",
    "راجع المستحق أولًا. أجب قبل كشف البطاقة وتخيّل موقفًا تستعمل فيه كل عبارة جديدة."],
  ["listen","Écouter et imiter","Écoute","practice","oral",
    "Cache le texte et résume ce que tu as compris. Vérifie les mots manquants, imite la voix phrase par phrase, puis raconte la scène sans lire.",
    "استمع دون نص، لخّص ما فهمته، ثم قارن وقلّد النبرة وأعد الحكاية بأسلوبك."],
  ["write","Écrire sans modèle","Écriture","writing",null,
    "Écris les chunks demandés de mémoire. Après une correction, cache la réponse puis réécris le passage qui posait problème.",
    "اكتب من الذاكرة. بعد التصحيح أخفِ الجواب وأعد كتابة الجزء الصعب."],
  ["read","Résumer une lecture","Lecture","reading",null,
    "Lis un passage de ton choix. Ferme le texte et reformule son idée centrale, deux arguments et une limite. Rouvre-le pour vérifier.",
    "اقرأ مقطعًا ثم أغلقه واشرح الفكرة وحجتين ونقطة ضعف. ارجع للنص للتحقق."],
  ["reflex","Réagir puis transformer","Réflexe","speaking","reflex",
    "Réponds à voix haute. Change le sujet, le temps ou le contexte de trois phrases. Reprends uniquement les hésitations.",
    "أجب بصوت مرتفع وغيّر الفاعل أو الزمن أو السياق في ثلاث جمل، ثم أعد ما ترددت فيه."],
  ["debate","Défendre un avis","Débat C1","speaking","debate",
    "Réponds à l’objection en citant un exemple. Enregistre-toi, réécoute puis refais ta réponse en supprimant une répétition.",
    "ناقش الاعتراض بمثال، سجّل صوتك ثم استمع وأعد الجواب مع تجنّب التكرار."],
  ["essay","Écrire son propre texte","Rédaction","essay",null,
    "Reprends le sujet à l’écrit. Utilise deux chunks dans un contexte différent et propose une conclusion nuancée.",
    "اكتب رأيك واستعمل عبارتين في سياق جديد واختم بخلاصة متوازنة."],
  ["repair","Corriger une erreur","Règles","practice","grammar",
    "Choisis une erreur de ton texte ou de ton carnet. Vérifie la règle et invente deux exemples. Demain, refais-les sans modèle.",
    "اختر خطأً من نصك أو دفترك، راجع القاعدة واخترع مثالين. غدًا أعدهما من الذاكرة."]
];
const checkpoint=["weekly","Bilan de la semaine","Parler","speaking",null,
  "Sans notes, rapproche deux idées de ta lecture et de ton écoute. Enregistre une synthèse, puis compare-la à ta première prise. Choisis un point à améliorer.",
  "اربط فكرتين من القراءة والاستماع دون ملاحظات، سجّل خلاصة وقارنها بأول محاولة وحدّد نقطة للتحسين."];
export default function DailyPath({date,number,days,notes,note,help,home,go}){
  const tasks=number%7===0?[...path,checkpoint]:path;
  const done=tasks.filter(([id])=>notes["path_"+id]==="yes");
  const next=tasks.find(t=>!done.includes(t));
  const [picked,pick]=useState(null);
  const current=tasks.find(t=>t[0]===picked)||next||tasks[0];
  const [id,title,label,view,mode,tip,ar]=current;
  const [expanded,expand]=useState(home);
  const [writing,write]=useState(false);
  useEffect(()=>{expand(home);},[home]);
  const draftKey="saif-redaction-"+date;
  const [draft,setDraft]=useState(()=>{
    try{return localStorage.getItem(draftKey)||"";}catch{return "";}
  });
  const [problem,warn]=useState(false);
  function saveDraft(value){
    setDraft(value);
    try{
      if(value)localStorage.setItem(draftKey,value);
      else localStorage.removeItem(draftKey);
      warn(false);
    }catch{warn(true);}
  }
  const past=Array.from({length:7},(_,i)=>new Date(Date.parse(date)-(i+1)*86400000).toISOString().slice(0,10));
  const practiced=past.filter(d=>path.some(([k])=>days[d]?.notes?.["path_"+k]==="yes")).length;
  const [previous]=useState(()=>{
    try{return past.map(d=>({date:d,text:localStorage.getItem("saif-redaction-"+d)})).filter(x=>x.text);}catch{return [];}
  });
  const topic=debates[Math.floor(Date.parse(date)/86400000)%debates.length][0];
  function launch(){
    if(view==="essay"){write(true);return;}
    pick(id);expand(false);go(view,mode);
  }
  return <section className={"panel "+styles.path} aria-label="Parcours quotidien">
    <button className="path-head" aria-expanded={expanded} onClick={()=>expand(!expanded)}>
      <span>Objectif C1 · {done.length} / {tasks.length}</span>
      <span>{expanded?"Réduire":next?title:"Parcours terminé"} {expanded?"−":"+"}</span>
    </button>
    {expanded&&<div className="stack-sm">
      <progress aria-label="Étapes réalisées" value={done.length} max={tasks.length}/>
      {!next&&<strong role="status">Parcours terminé pour aujourd’hui !</strong>}
      <small>Jours avec une étape validée sur les 7 jours précédents · {practiced} / 7</small>
      <label>Mon parcours sans chrono
        <select value={id} onChange={e=>{pick(e.target.value);write(false);}}>
          {tasks.map((t,i)=><option key={t[0]} value={t[0]}>{done.includes(t)?"✓ ":""}{i+1}. {t[1]}</option>)}
        </select>
      </label>
      <p>{tip}</p>
      {help&&<Arabic className="speaking-ar">{ar}</Arabic>}
      {view==="essay"&&writing&&<>
        <strong>Sujet suggéré · {topic}</strong>
        <label>Mon texte · uniquement dans ce navigateur
          <textarea lang="fr" rows={7} maxLength={4000} value={draft} onChange={e=>saveDraft(e.target.value)}/>
        </label>
        {problem&&<small role="alert">Enregistrement impossible. Copie ton texte avant de quitter.</small>}
        <small>{draft.trim()?draft.trim().split(/\s+/).length:0} mots · Relis les accords, les transitions et les répétitions.</small>
        {previous.length>0&&<details>
          <summary>Relire mes textes des 7 derniers jours</summary>
          {previous.map(entry=><article key={entry.date}><strong>{entry.date}</strong><p>{entry.text}</p></article>)}
        </details>}
      </>}
      <div className="row wrap">
        {!(view==="essay"&&writing)&&<Button onClick={launch}>Ouvrir · {label}</Button>}
        <Button tone="secondary" onClick={()=>{
          note("path_"+id,done.includes(current)?"":"yes");
          pick(null);write(false);
        }}>{done.includes(current)?"Annuler la validation":"Étape faite"}</Button>
      </div>
      <small>Suivi libre, sans effet sur les cartes. Termine ta prise ou ta page avant de changer d’activité.</small>
    </div>}
  </section>;
}
