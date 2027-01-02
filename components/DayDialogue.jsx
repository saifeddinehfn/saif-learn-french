"use client";
import {useEffect,useState} from "react";
import {Button,Recorder} from "./ui";
import {chunkNotes} from "../lib/chunk-guidance.mjs";
import {matchesWriting} from "../lib/writing.mjs";
import styles from "./DayDialogue.module.css";

const names=["Camille","Lucas"];
function Say({speech,line,disabled}){
  return <Button tone="secondary" disabled={disabled} icon={speech.playing?"stop":"volume"}
    onClick={()=>speech.playing?speech.stop():speech.speak(line.fr,{localOnly:true})}>
    {speech.playing?"Arrêter":"Écouter"}
  </Button>;
}

function Play({scenes,speech,close}){
  const [role,choose]=useState(null),[scene,select]=useState(0),[step,move]=useState(0);
  const [hidden,hide]=useState(true),[reveal,show]=useState(false),[active,record]=useState(false);
  const {title,lines}=scenes[scene];
  const mine=step%2===role,line=lines[step];
  function start(r,i=scene){
    speech.stop();choose(r);select(i);move(0);show(false);
    if(r===1)speech.speak(scenes[i].lines[0].fr,{localOnly:true});
  }
  function next(){
    speech.stop();show(false);move(step+1);
    if(mine&&lines[step+1])speech.speak(lines[step+1].fr,{localOnly:true});
  }
  return <section className="ink-cue" aria-label="Jeu de rôles">
    <div className="routine-heading wrap"><strong>{title}</strong>
      <button disabled={active} className="text-button" onClick={close}>Retour au dialogue</button></div>
    {scenes.length>1&&<div className="row wrap ink-tools">{scenes.map((s,i)=>
      <button key={i} disabled={active} aria-pressed={scene===i} onClick={()=>start(role,i)}>Scène {i+1}</button>)}</div>}
    <label className="row"><input type="checkbox" checked={hidden} onChange={e=>{hide(e.target.checked);show(false);}}/> Cacher mes répliques</label>
    {role===null?<><p>Choisis ton rôle. L’application joue l’autre personnage.</p>
      <div className="row wrap">{names.map((name,i)=><Button key={name} onClick={()=>start(i)}>Je joue {name}</Button>)}</div></>:
    <>
      <div className="routine-heading wrap"><small>Tu joues {names[role]}</small>
        <button className="text-button" disabled={active} onClick={()=>start(1-role)}>Inverser les rôles</button></div>
      {line?<div className="routine-stack" key={step+"-"+role+"-"+scene}>
        <strong>{mine?"À toi":names[step%2]} · {step+1} / {lines.length}</strong>
        {mine&&hidden&&!reveal?<><p dir="rtl" lang="ar">{line.ar}</p>
          <Button tone="secondary" onClick={()=>show(true)}>Voir ma réplique</Button></>:
          <><p>{line.fr}</p><Say {...{line,speech}} disabled={active}/></>}
        {mine&&<><small>Réponds à voix haute. Enregistrement facultatif, sur cet appareil uniquement.</small>
          <Recorder compact onActive={record} onStart={speech.stop}/></>}
        <Button disabled={active} onClick={next}>{mine?"J’ai répondu":step+1<lines.length?"À moi de parler":"Fin de la scène"}</Button>
      </div>:<>
        <p>Scène terminée !</p>
        {scene+1<scenes.length&&<Button onClick={()=>start(role,scene+1)}>Scène suivante</Button>}
        <Button tone="secondary" onClick={()=>start(role)}>Rejouer la scène</Button>
      </>}
    </>}
    {speech.error&&<small role="alert">{speech.error}</small>}
  </section>;
}

export default function DayDialogue({dialogue,speech,cards,openChunk,children}){
  const [playing,play]=useState(false);
  useEffect(()=>()=>speech.stop(),[speech.stop]);
  function toggle(){speech.stop();play(!playing);}
  if(playing)return <Play scenes={dialogue.scenes} speech={speech} close={toggle}/>;
  return <>
    <div className="routine-heading wrap"><h2>Dialogue du jour</h2>
      <Button icon="mic" onClick={toggle}>Jouer le dialogue</Button></div>
    <small>Touche une réplique pour son sens, son audio ou sa carte.</small>
    <div className={"ink-model "+styles.model}>
      {dialogue.scenes.map(({title,lines},i)=><section key={i}>
        <h3>{title}</h3>
        {lines.map((line,j)=>{
          const saved=cards.find(c=>matchesWriting(c.front,line.fr));
          return <details key={j} className={styles.turn}>
            <summary><b>{names[j%2]}</b> {line.fr}</summary>
            <p dir="rtl" lang="ar">{line.ar}</p>
            <p dir="rtl" lang="ar">{line.usage}</p>
            <div className="row wrap">
              <Say {...{line,speech}}/>
              <Button onClick={()=>openChunk(saved||{front:line.fr,back:line.ar,deck:"Dialogue du jour",
                notes:chunkNotes({translation:line.ar,usage:line.usage,before:lines[j-1]?.fr,after:lines[j+1]?.fr})})}>
                {saved?"Voir ma carte":"Ajouter à Mes chunks"}</Button>
            </div>
          </details>;
        })}
      </section>)}
    </div>
    {speech.error&&<small role="alert">{speech.error}</small>}
    {children||<strong role="status">✓ Deux copies terminées. Le dialogue reste disponible.</strong>}
  </>;
}
