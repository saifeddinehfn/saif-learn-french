"use client";
import { useEffect, useState } from "react";
import { Icon } from "./ui";
import { loadTimer, timeLeft } from "../lib/reader.mjs";

const storage="saif-lecture-timer-v1";
function restore(){
  try{return loadTimer(JSON.parse(localStorage.getItem(storage)));}catch{return loadTimer();}
}
export default function ReadingTimer({now}){
  const [timer,update]=useState(restore);
  const [minutes,input]=useState(String(timer.minutes));
  const left=timeLeft(timer,now);
  const running=!!timer.end&&left>0;
  const seconds=Math.ceil(left/1000);
  const format=n=>String(n).padStart(2,"0");
  const duration=Number(minutes);
  const valid=Number.isInteger(duration)&&duration>=1&&duration<=240;
  function save(next){
    update(next);
    try{localStorage.setItem(storage,JSON.stringify(next));}catch{}
  }
  useEffect(()=>{
    if(timer.end&&left===0)save({...timer,left:0,end:0});
  },[left,timer]);
  function reset(){
    const value=valid?duration:timer.minutes;
    input(String(value));
    save(loadTimer({minutes:value}));
  }
  function toggle(){
    const at=Date.now();
    if(running){save({...timer,left:timeLeft(timer,at),end:0});return;}
    const ms=duration!==timer.minutes||!left?duration*60000:left;
    save({minutes:duration,end:at+ms,left:ms});
  }
  return <div className="reading-timer" role="group" aria-label="Minuteur de lecture">
    <Icon name="clock" size={19}/>
    <strong role="timer">{format(Math.floor(seconds/60))}:{format(seconds%60)}</strong>
    {!running&&<label><input type="number" inputMode="numeric" min="1" max="240" aria-label="Durée de lecture en minutes"
      value={minutes} onChange={e=>input(e.target.value)} onBlur={()=>{if(valid&&duration!==timer.minutes)reset();}}/> min</label>}
    <button disabled={!valid} onClick={toggle}>{running?"Pause":left>0&&left<timer.minutes*60000?"Reprendre":"Démarrer"}</button>
    <button onClick={reset} aria-label="Réinitialiser le minuteur" title="Réinitialiser">↺</button>
    {!valid&&<small>1 à 240 min</small>}
    {!left&&<span role="status">Temps écoulé !</span>}
  </div>;
}
