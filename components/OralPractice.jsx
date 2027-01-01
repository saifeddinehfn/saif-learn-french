"use client";
import {createContext,useContext,useEffect,useState} from "react";
import {Arabic,Button} from "./ui";
import {ChunkAudio} from "./ChunkModels";
import {loadCorrections,reflexDeck} from "../lib/speaking-practice.mjs";

const Storage=createContext(null);
const key="saif-oral-corrections-v1";
export function PracticeProvider({children}){
  const [items,setItems]=useState(()=>{
    try{return loadCorrections(localStorage.getItem(key));}catch{return [];}
  });
  const [warning,warn]=useState("");
  function update(next){
    try{
      if(next.length)localStorage.setItem(key,JSON.stringify(next));
      else localStorage.removeItem(key);
      setItems(next);warn("");
    }catch{warn("Impossible de sauvegarder le carnet sur cet appareil.");}
  }
  return <Storage.Provider value={{items,update,warning}}>{children}</Storage.Provider>;
}

export function SaveCorrection({edit}){
  const store=useContext(Storage);
  if(!store||edit.kind!=="error"||!edit.after)return null;
  const {items,update,warning}=store;
  const saved=items.some(c=>c.before===edit.before&&c.after===edit.after);
  const full=items.length>=30;
  return <><Button tone="secondary" disabled={saved||full} onClick={()=>{
    const {before,after,why}=edit;
    update([{before,after,why},...items]);
  }}>{saved?"✓ Dans mon carnet":full?"Carnet plein · 30 / 30":"Garder dans mon carnet"}</Button>
  {warning&&<small role="alert">{warning}</small>}</>;
}

export function Corrections(){
  const {items,update,warning}=useContext(Storage);
  if(!items.length)return null;
  return <details className="panel stack-sm"><summary>Mon carnet d’erreurs · {items.length}</summary>
    <small>Uniquement dans ce navigateur. Corrige chaque phrase à voix haute avant de vérifier.</small>
    {items.map(c=><div className="oral-coach stack-sm" key={JSON.stringify([c.before,c.after])}>
      <p>{c.before}</p>
      <details><summary>Voir la correction</summary><strong>{c.after}</strong><p>{c.why}</p>
        <Button tone="ghost" onClick={()=>update(items.filter(x=>x!==c))}>Retirer du carnet</Button>
      </details>
    </div>)}
    {warning&&<small role="alert">{warning}</small>}
  </details>;
}

function Recall({deck,speech,replay}){
  const [index,move]=useState(0);
  const [misses,save]=useState([]);
  const [visible,reveal]=useState(false);
  const [left,tick]=useState(5);
  const item=deck[index];
  useEffect(()=>{
    if(!item||visible)return;
    const end=Date.now()+5000;
    const timer=setInterval(()=>{
      const n=Math.max(0,Math.ceil((end-Date.now())/1000));
      tick(n);
      if(!n)clearInterval(timer);
    },200);
    return ()=>clearInterval(timer);
  },[item,visible]);
  if(!item)return <div className="stack-sm">
    <strong role="status">{deck.length-misses.length} / {deck.length} sans aide</strong>
    {misses.length>0&&<Button onClick={()=>replay(misses)}>Reprendre les hésitations · {misses.length}</Button>}
    <Button tone="secondary" onClick={()=>replay(null)}>Nouvelle série</Button>
  </div>;
  function rate(ok){
    speech.stop();
    if(!ok)save([...misses,item]);
    reveal(false);tick(5);move(index+1);
  }
  return <div className="oral-coach stack-sm">
    <div className="routine-heading wrap"><strong>À voix haute · {index+1} / {deck.length}</strong>
      {!visible&&<span role="timer">{left?left+" s":"Prends ton temps"}</span>}</div>
    <div aria-live="polite"><Arabic className="speaking-ar">{item.cue}</Arabic></div>
    {!visible?<Button onClick={()=>reveal(true)}>Vérifier ma réponse</Button>:<>
      <strong lang="fr">{item.answer}</strong>
      <ChunkAudio local speech={speech} text={item.answer} id={"reflex:"+item.id}/>
      <p>Change un détail et redis la phrase dans une situation de ta vie.</p>
      <div className="row wrap"><Button tone="secondary" onClick={()=>rate(false)}>J’ai hésité</Button>
      <Button onClick={()=>rate(true)}>Sans aide</Button></div>
    </>}
  </div>;
}

export function Reflex({initial,cards,batch,speech,help,disabled}){
  const [deck,start]=useState(null);
  const [round,renew]=useState(0);
  const [open,toggle]=useState(!!initial);
  function reset(){start(null);renew(n=>n+1);}
  useEffect(()=>{if(disabled)reset();},[disabled]);
  useEffect(()=>{if(disabled&&speech.playing?.startsWith("reflex:"))speech.stop();},[disabled,speech]);
  return <details className="panel stack-sm" open={open} onToggle={e=>{
    toggle(e.currentTarget.open);
    if(!e.currentTarget.open){
      if(speech.playing?.startsWith("reflex:"))speech.stop();
      reset();
    }
  }}>
    <summary>Réflexe · 5 secondes</summary>
    {open&&<><p>Retrouve le français à partir de l’arabe. Priorité à ta dernière série. Autoévaluation sans changer tes révisions.</p>
    {help&&<Arabic>قل الجملة بالفرنسية قبل إظهار الحل. خمس ثوانٍ هدف فقط، ثم أعد ما ترددت فيه.</Arabic>}
    {disabled?<small>Termine ta prise ou ton analyse avant de commencer.</small>:
      deck?.length?<Recall key={round} deck={deck} speech={speech} replay={next=>{renew(n=>n+1);start(next);}}/>:
      <>{deck&&<p role="status">Révise d’abord un chunk court avec une traduction arabe.</p>}
      <Button onClick={()=>start(reflexDeck(cards,batch?.ids))}>Commencer le réflexe</Button></>}
    </>}
  </details>;
}
