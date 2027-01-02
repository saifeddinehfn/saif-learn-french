import {matchesWriting} from "./writing.mjs";
import {dayKey} from "./learning.mjs";

export const registers=["Familier","Courant","Soutenu"];
export const levels=["A1","A2","B1","B2","C1"];
export const stages=["Écoute avec texte","Écoute sans texte","Compréhension","Shadowing avec texte","Shadowing sans texte","Copie","Dictée"];
export const intervals=[1,7,30];
export function phase(item){
  if(item.completed)return 7;
  if(item.plays<10)return Math.floor(item.plays/5);
  if(item.answers<3)return 2;
  if(item.plays<20)return item.plays<15?3:4;
  return item.copied?6:5;
}
export function due(item,now){
  if(!item.completed||item.reviewed>=intervals.length)return false;
  const date=Date.parse(dayKey(now)),end=Date.parse(dayKey(item.completed));
  return date-end>=intervals[item.reviewed]*86400000&&item.lastReview!==dayKey(now);
}
export const turnsOf=item=>item.lines.map((l,i)=>({role:i%2,text:l.fr}));
export const script=item=>item.lines.map(l=>l.fr).join("\n");
export function checkScene(raw){
  const invalid=()=>{throw Error("Dialogue incomplet ou trop long. Relance la création.");};
  const field=(value,ar=false)=>{
    if(typeof value!=="string"||value.length>240||!(ar?/\p{Script=Arabic}/u:/\p{Script=Latin}/u).test(value))invalid();
    return value.trim().replace(/\s+/gu," ");
  };
  if(!Array.isArray(raw?.lines)||raw.lines.length<4||raw.lines.length>10||
    !Array.isArray(raw.questions)||raw.questions.length!==3)invalid();
  const lines=raw.lines.map(l=>{
    const fr=field(l?.fr);
    if(/^(Camille|Lucas)\s*:|\p{Script=Arabic}|[.!?]\s+\p{Lu}/iu.test(fr))invalid();
    return {fr,ar:field(l.ar,true),usage:field(l.usage,true)};
  });
  if(script({lines}).split(/\s+/).length>85)invalid();
  const questions=raw.questions.map(q=>{
    if(!Array.isArray(q?.options)||q.options.length!==3||![0,1,2].includes(q.correct))invalid();
    const options=q.options.map(s=>field(s,true));
    if(new Set(options).size!==3)invalid();
    return {ask:field(q.ask,true),options,correct:q.correct};
  });
  return {lines,questions};
}
// Events include the lesson and the counter at the start of playback. A late
// onended, duplicate click or a result for an older lesson cannot skip a step.
export function transition(book={},event){
  const item=book.current,archive=book.archive||[];
  if(event.type==="start"){
    if(item)return book;
    return {archive,current:{...event.item,plays:0,answers:0,copied:false}};
  }
  if(event.type==="review"){
    return {...book,archive:archive.map(m=>m.id===event.id&&due(m,event.now)?
      {...m,reviewed:m.reviewed+1,lastReview:dayKey(event.now)}:m)};
  }
  if(!item||item.id!==event.id)return book;
  const step=phase(item);
  let change;
  if(event.type==="ended"&&event.at===item.plays&&[0,1,3,4].includes(step))change={plays:item.plays+1};
  else if(event.type==="answer"&&step===2&&event.at===item.answers&&item.questions[item.answers].correct===event.choice)change={answers:item.answers+1};
  else if(event.type==="copy"&&step===5)change={copied:true};
  else if(event.type==="dictation"&&step===6&&matchesWriting(event.original,script(item))){
    const {questions,answers,...saved}=item;
    return {current:null,archive:[{...saved,completed:event.now,reviewed:0},...archive]};
  }else return book;
  return {...book,current:{...item,...change}};
}
export function applyPractice(set,event){
  set(s=>{
    const next=transition(s.pratique,event);
    return next===s.pratique?s:{...s,pratique:next};
  });
}
export async function measuredSeconds(blob){
  const Context=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Context)throw Error("Impossible de mesurer la durée sur ce navigateur.");
  const audio=await new Context(1,1,24000).decodeAudioData(await blob.arrayBuffer());
  if(!Number.isFinite(audio.duration)||audio.duration<=0||audio.duration>60)
    throw Error("Audio invalide ou supérieur à une minute. Réessaie avec une scène plus courte.");
  return Math.ceil(audio.duration);
}
