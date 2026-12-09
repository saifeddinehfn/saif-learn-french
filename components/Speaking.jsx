"use client";
import {useEffect,useState} from "react";
import SpeedAudio from "./SpeedAudio";
import {Button,Recorder,Icon} from "./ui";
import {generate,narrate} from "../lib/gemini.mjs";
export function Speaking({apiKey,level,history,save,speech}){
 const [blob,setBlob]=useState(null),[busy,setBusy]=useState(""),[error,fail]=useState(""),[selected,select]=useState(null),[audio,setAudio]=useState(null);
 const result=history.find(x=>x.id===selected)||history[0];
 useEffect(()=>()=>{if(audio) URL.revokeObjectURL(audio.url)},[audio]);
 async function play(text,id){
  setBusy("Création de l’audio…");fail("");
  try{const b=await narrate(apiKey,text);setAudio({id,url:URL.createObjectURL(b)})}catch(e){fail(e.message)}finally{setBusy("")}
 }
 async function analyze(){
  if(!blob||busy)return;
  setBusy("Analyse de votre français…");fail("");setAudio(null);
  try{
   const r=await generate(apiKey,"speaking",{niveau:level,precedentes:history.slice(0,8).map(x=>({transcript:x.transcript.slice(0,2000),mistakes:x.mistakes.slice(0,2000)}))},blob);
   const entry={...r,id:crypto.randomUUID(),date:new Date().toISOString(),level};
   save(entry);select(entry.id);setBlob(null);
   await play(entry.improved,entry.id);
  }catch(e){fail(e.message)}finally{setBusy("")}
 }
 return <div className="routine-stack speaking-studio">
  <h2><Icon name="chat"/> Mon coach oral</h2>
  <p>Parlez librement en français pendant trois minutes maximum. Écoutez votre prise, puis envoyez-la à Gemini.</p>
  <Recorder limit={180} onRecorded={({blob})=>setBlob(blob)}/>
  <Button icon="spark" disabled={!blob||!!busy} onClick={analyze}>Analyser mon expression</Button>
  {busy&&<p role="status">{busy}</p>}{error&&<p role="alert" className="notice error">{error}</p>}
  {history.length>1&&<label>Mes séances<select value={result?.id||""} onChange={e=>{select(e.target.value);setAudio(null)}}>{history.map(x=><option key={x.id} value={x.id}>{new Date(x.date).toLocaleString("fr-FR")} · {x.level}</option>)}</select></label>}
  {result&&<div className="routine-stack">
   <section className="panel"><h3>Une façon plus naturelle de le dire</h3><p style={{whiteSpace:"pre-wrap"}}>{result.improved}</p>
   {audio?.id===result.id?<SpeedAudio controls src={audio.url}/>:<Button icon="volume" disabled={!!busy} onClick={()=>play(result.improved,result.id)}>Audio Gemini</Button>}
   <Button tone="ghost" icon="volume" onClick={()=>speech.playing?speech.stop():speech.speak(result.improved)}>Voix de l’appareil</Button></section>
   <details><summary>Ma transcription originale</summary><p style={{whiteSpace:"pre-wrap"}}>{result.transcript}</p></details>
   { [["Mes erreurs et règles à étudier",result.mistakes],["Mes erreurs récurrentes",result.recurring],["Mon prochain exercice",result.advice]].map(([title,value])=><section className="panel" key={title}><h3>{title}</h3><p dir="auto" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{value}</p></section>)}
  </div>}
 </div>
}
