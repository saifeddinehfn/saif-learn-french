"use client";
import {useState} from "react";
import {Button,Icon,Recorder} from "./ui";
import {words,mix,echoDeck} from "../lib/missions.mjs";
import s from "./Missions.module.css";

const storage="saif-echo-rounds-v1";
function progress(){
  try{
    const p=JSON.parse(localStorage.getItem(storage));
    if(Number.isSafeInteger(p?.round)&&p.round>=0&&[0,1,2,3].includes(p.best))return p;
  }catch{}
  return {round:0,best:0};
}
function Listen({pair,speech,advance,last}){
  const [fr,ar]=pair;
  const [bank]=useState(()=>mix(words(fr)));
  const [answer,pick]=useState([]),[started,start]=useState(false),[solved,win]=useState(false);
  const [aided,hint]=useState(false),[wrong,error]=useState(false),[recording,lock]=useState(false);
  const target=words(fr);
  function play(rate=1){
    start(true);
    speech.speak(fr,{id:"echo",chunk:true,rate});
  }
  function check(){
    speech.stop();
    if(answer.every((i,k)=>bank[i]===target[k]))win(true);
    else{error(true);hint(true);}
  }
  return <div className={s.body}>
    {!solved?<><h2>Écoute et répète à voix haute</h2>
      <p dir="rtl" lang="ar">سمع الجملة، عاودها بصوتك، ومن بعد رتّب الكلمات بلا ما تشوف الحل.</p></>:
      <><h2>{aided?"Tu l’as retrouvée !":"Juste du premier coup !"}</h2>
      <p className={s.line}>{fr}</p><p dir="rtl" lang="ar">{ar}</p></>}
    <div className="row wrap">
      {speech.playing?<Button icon="stop" onClick={speech.stop}>Arrêter</Button>:
        <Button icon="volume" disabled={recording} onClick={()=>play()}>{started?"Réécouter":"Écouter"}</Button>}
      <Button disabled={recording} tone="secondary" onClick={()=>play(.75)}>Plus lentement</Button>
      {!aided&&!solved&&<Button tone="ghost" onClick={()=>{hint(true);start(true);}}>Voir la phrase</Button>}
    </div>
    {speech.error&&<small role="alert">{speech.error}</small>}
    {started&&!solved&&<>
      {aided&&<p className={s.line}>{fr}</p>}
      <div className={s.slots} aria-label="Ma phrase">
        {!answer.length&&<small>Touche les mots dans l’ordre</small>}
        {answer.map((i,j)=><button key={i} onClick={()=>{pick(answer.filter(k=>k!==i));error(false);}}>{bank[i]} ×</button>)}
      </div>
      <div className={s.bank} aria-label="Mots mélangés">{bank.map((v,i)=>
        <button key={i} disabled={answer.includes(i)} onClick={()=>{pick([...answer,i]);error(false);}}>{v}</button>)}</div>
      {wrong&&<p role="alert">Compare avec la phrase. Touche un mot pour le retirer ou recommence.</p>}
      <div className="row wrap">
        <Button disabled={answer.length!==bank.length||wrong} onClick={check}>Vérifier l’ordre</Button>
        <Button tone="ghost" disabled={!answer.length} onClick={()=>{pick([]);error(false);}}>Recommencer</Button>
      </div>
    </>}
    {solved&&<>
      <p>Redis-la de mémoire en changeant un détail.</p>
      <details><summary>Comparer ma voix au modèle</summary>
        <Recorder compact onStart={speech.stop} onActive={lock}/>
      </details>
      <Button disabled={recording} onClick={()=>{speech.stop();advance(aided);}}>{last?"Voir mon score":"Phrase suivante"}</Button>
    </>}
  </div>;
}
export default function Echo({cards,speech,go}){
  const [stats,save]=useState(progress);
  const [deck,deal]=useState(()=>echoDeck(cards,stats.round));
  const [index,move]=useState(0),[missed,remember]=useState([]),[warning,warn]=useState(false);
  const score=index-missed.length;
  function advance(aided){
    if(aided)remember([...missed,deck[index]]);
    if(index===2){
      const next={round:stats.round+1,best:Math.max(stats.best,score+Number(!aided))};
      save(next);
      try{localStorage.setItem(storage,JSON.stringify(next));}catch{warn(true);}
    }
    move(index+1);
  }
  function again(){
    deal(echoDeck(cards,stats.round,missed));
    remember([]);move(0);
  }
  return <div className={s.wrap}>
    <div className={s.title}><h1>L’essentiel</h1><span>Record · {stats.best}/3</span></div>
    <section className={s.card} aria-label="Défi d’écoute">
      <div className={s.banner}><div className={s.title}><strong><Icon name="headphones"/> Défi à l’oreille</strong><b>{Math.min(index+1,3)} / 3</b></div>
        <div className={s.track}>{deck.map(([v],i)=><i key={i} data-state={i<index?missed.includes(deck[i])?"retry":"win":i===index?"now":""}/>)}</div>
        <small>Un point par phrase remise dans l’ordre sans aide au premier essai.</small>
      </div>
      {index<3?<Listen key={index} pair={deck[index]} {...{speech,advance}} last={index===2}/>:
        <div className={s.body}>
          <h2>{score} / 3 sans aide</h2>
          {missed.length>0?<><p>À reprendre à voix haute</p>{missed.map(([fr])=><p key={fr}>{fr}</p>)}</>:<p>Trois phrases réussies. Maintenant, tiens une conversation.</p>}
          <Button icon="mic" onClick={()=>go("speaking")}>Jouer une mission orale</Button>
          <Button tone="secondary" onClick={()=>again()}>Nouvelle série</Button>
          {warning&&<small>Record non enregistré sur cet appareil.</small>}
        </div>}
    </section>
    <button className={s.shortcut} onClick={()=>go("speaking")}><Icon name="chat"/> Je veux parler directement <Icon name="chevron"/></button>
  </div>;
}
