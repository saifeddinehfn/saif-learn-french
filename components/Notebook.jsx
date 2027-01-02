"use client";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import {PracticeAudio} from "./Pratique";
import {phase,script,applyPractice} from "../lib/pratique.mjs";
import DayDialogue from "./DayDialogue";
import { Button } from "./ui";
import { correctPage, generate, writingDialogue } from "../lib/gemini.mjs";
import { readChunkNotes } from "../lib/chunk-guidance.mjs";
import { NEW_COPIES, PARAGRAPH_COPIES, advanceWriting, matchesWriting, writingPlan } from "../lib/writing.mjs";

import { draw, segment, samples, point, eraseAlong } from "../lib/ink.mjs";

import {watchPencil} from "../lib/pencil.mjs";

const W = 960;
function picture(ink,H) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, W, H);
  for (const line of ink) draw(ctx, line);
  return canvas.toDataURL().split(",")[1];
}
function Pad({ H, ink, update, onDrawing, penOnly, erase, busy }) {
  const canvas=useRef(null), painted=useRef(null), stroke=useRef(null);
  const latest=useRef(null);
  // Limit the backing bitmap on long paragraphs, independently of PNG export.
  const scale=Math.min(2,window.devicePixelRatio||1,Math.sqrt(5000000/(W*H)));
  function repaint(lines){
    const node=canvas.current;
    const ctx=node.getContext("2d",{desynchronized:true});
    ctx.setTransform(node.width/W,0,0,node.height/H,0,0);
    ctx.clearRect(0,0,W,H);
    for(const line of lines)draw(ctx,line);
    painted.current=lines;
  }
  useLayoutEffect(()=>{
    painted.current=null;
  },[H,scale]);
  useLayoutEffect(()=>{
    if(painted.current!==ink && !stroke.current)repaint(ink);
  },[ink,H,scale]);

  function sample(e){
    const s=stroke.current;
    const p=point(e,s.box,W,H,s.points.at(-1));
    if(!p)return;
    if(s.erase){
      s.lines=eraseAlong(s.lines,s.points.at(-1)||p,p);
      if(s.lines!==painted.current && !s.frame){
        s.frame=requestAnimationFrame(()=>{
          s.frame=null;
          if(stroke.current===s)repaint(s.lines);
        });
      }
    }
    s.points.push(p);
    if(!s.erase){
      if(s.points.length===1)segment(s.ctx,s.points,0,true);
      else segment(s.ctx,s.points,s.points.length-2);
    }
  }
  function start(e){
    if(busy || (e.pointerType==="mouse" && e.button!==0) ||
      (penOnly && e.pointerType==="touch"))return;
    const node=canvas.current, prev=stroke.current;
    if(prev){
      if(e.pointerType!=="pen")return;
      if(prev.type!=="touch"){
        // A new Pencil contact can follow an interrupted stroke with no up event.
        finish();
      }else{
        // The resting hand touched the page before the Pencil.
        if(prev.frame)cancelAnimationFrame(prev.frame);
        repaint(prev.linesBefore);
        stroke.current=null;
      }
    }
    const box=node.getBoundingClientRect();
    if(!box.width||!box.height)return;
    // Safari can reject capture. Window listeners still track this pointer.
    if(typeof e.pointerId==="number")try{node.setPointerCapture?.(e.pointerId);}catch{}
    const lines=painted.current||ink;
    stroke.current={id:e.pointerId,type:e.pointerType,box,points:[],lines,linesBefore:lines,erase,ctx:node.getContext("2d")};
    sample(e);
    onDrawing(true);
  }
  function move(e){
    if(stroke.current?.id!==e.pointerId)return;
    for(const event of samples(e))sample(event);
  }
  function finish(e){
    const s=stroke.current;
    if(!s || (e && s.id!==e.pointerId))return;
    if(e?.type==="pointerup")for(const event of samples(e))sample(event);
    if(s.frame)cancelAnimationFrame(s.frame);
    if(s.erase && painted.current!==s.lines)repaint(s.lines);
    if(!s.erase && s.points.length>1)segment(s.ctx,s.points,s.points.length-1,true);
    const next=s.erase?s.lines:[...s.lines,s.points];
    stroke.current=null;
    painted.current=next;
    if(next!==s.linesBefore)update(next,s.linesBefore);
    onDrawing(false);
  }
  useLayoutEffect(()=>{latest.current={start,move,finish};});
  useLayoutEffect(()=>{
    const node=canvas.current;
    const unwatch=watchPencil(window,node,{
      start:e=>latest.current.start(e),move:e=>latest.current.move(e),
      finish:e=>latest.current.finish(e),cancel:()=>latest.current.finish()
    });
    return ()=>{
      unwatch();
      if(stroke.current?.frame)cancelAnimationFrame(stroke.current.frame);
    };
  },[]);
  return <canvas ref={canvas} width={Math.round(W*scale)} height={Math.round(H*scale)}
    aria-label="Écrire au stylet ou au doigt" className="paper" draggable={false}
    onContextMenu={e=>e.preventDefault()}
    style={{WebkitUserSelect:"none",touchAction:"none",overscrollBehavior:"none",aspectRatio:W+"/"+H,backgroundSize:"100% "+(6000/H)+"%",cursor:erase?"cell":"crosshair"}}/>;
}

function TestSheet(){
  const [open,toggle]=useState(false),[lines,change]=useState([]);
  return <div className="routine-stack">
    <button className="text-button" aria-expanded={open} onClick={()=>toggle(!open)}>{open?"Fermer le test":"Tester le stylet"}</button>
    {open&&<>
      <small>Feuille libre · sans sauvegarde ni correction. جرّب تكتب ويدك على الشاشة.</small>
      <div className="ink-page"><Pad H={720} ink={lines} update={change} onDrawing={()=>{}} penOnly={true} erase={false} busy={false}/></div>
      <button className="text-button" onClick={()=>change([])}>Effacer le test</button>
    </>}
  </div>;
}

function promptFor(card) {
  const notes=readChunkNotes(card.notes||"");
  return [notes.translation,card.back,notes.meaning].find(t=>t && /\p{Script=Arabic}/u.test(t) && !/\p{Script=Latin}/u.test(t));
}

function Exercise({task,apiKey,settings,complete,speech}) {
  const input=task.input,dictation=input&&task.done===1;
  const [heard,mark]=useState(false);
  useEffect(()=>()=>{if(input)speech.stop();},[input?.id,speech?.stop]);
  const paragraph=!!input||task.goal===PARAGRAPH_COPIES;
  const target=paragraph?task.text:task.card.front;
  const H=input?Math.min(3600,Math.max(1500,Math.ceil(target.length/22+input.lines.length)*60)):paragraph?Math.min(3600,Math.max(1440,Math.ceil(target.length/28)*60)):Math.min(1440,Math.max(360,Math.ceil(target.length/28)*60));
  const storage=["saif-ink-v2",task.id,task.until,paragraph?"dialogue":task.goal===1?1:10,task.done].join(":");
  const [ink,setInk]=useState(()=>{try{return JSON.parse(localStorage.getItem(storage))||[];}catch{return [];}});
  const [past,savePast]=useState([]), [redo,saveRedo]=useState([]);
  const drawing=useRef(false),[erase,eraser]=useState(false);
  function pen(active){drawing.current=active;}
  const [penOnly,protect]=useState(()=>navigator.maxTouchPoints>1 && /iPad|Macintosh/.test(navigator.userAgent));
  const [busy,working]=useState(false),[error,report]=useState(""),[warning,warn]=useState("");
  const [cue,hint]=useState(()=>paragraph?target:promptFor(task.card));
  const [result,show]=useState(null);
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  // Serialize large pages during a pause, never between fast pen strokes.
  const pending=useRef(null);
  useEffect(()=>{
    const flush=()=>pending.current?.();
    window.addEventListener("pagehide",flush);
    return ()=>{window.removeEventListener("pagehide",flush);flush();};
  },[]);
  useEffect(()=>{
    pending.current=()=>{
      try{
        if(ink.length)localStorage.setItem(storage,JSON.stringify(ink));
        else localStorage.removeItem(storage);
        pending.current=null;
        warn("");
      }catch{warn("Brouillon non enregistré sur cet appareil.");}
    };
    let timer;
    function save(){
      if(drawing.current){timer=setTimeout(save,500);return;}
      pending.current?.();
    }
    timer=setTimeout(save,1200);
    return ()=>clearTimeout(timer);
  },[ink,storage]);

  function edit(next,before=ink){
    savePast(history=>[...history.slice(-79),before]);saveRedo([]);setInk(next);report("");
  }
  async function check(){
    if(drawing.current)return;
    if(input)speech.stop();
    if(dictation&&(!heard||!ink.length))return;
    if(paragraph&&!dictation){
      if(!ink.length)return;
      pending.current=null;
      try{localStorage.removeItem(storage);}catch{}
      complete(task);
      return;
    }
    if(!apiKey)return settings();
    if(request.current)return;
    const controller=new AbortController();
    request.current=controller;
    working(true);report("");
    try{
      if(!cue){
        const r=await generate(apiKey,"shadowMeaning",{passage:target},null,controller.signal);
        if(/\p{Script=Latin}/u.test(r.translationAr))throw Error("Traduction à refaire en arabe uniquement.");
        hint(r.translationAr);
      }else{
        const r=await correctPage(apiKey,{kind:dictation?"Dictée":"Chunks",png:picture(ink,H)},controller.signal);
        if(controller.signal.aborted)return;
        const ok=matchesWriting(r.original,target);
        if(dictation&&!ok){
          const words=target.trim().split(/\s+/);
          const got=r.original.trim().split(/\s+/);
          const mismatch=words.findIndex((word,i)=>!matchesWriting(got[i]||"",word));
          show({retry:true,position:mismatch<0?words.length+1:mismatch+1});
          return;
        }
        show({...r,ok});
        if(ok){
          pending.current=null;
          try{localStorage.removeItem(storage);}catch{}
          complete(task,r);
        }
      }
    }catch(e){report(e.message);}
    finally{request.current=null;working(false);}
  }
  if(result?.retry)return <div className="ink-cue" role="status">
    <strong>Dictée à refaire · vérifie autour du mot {result.position}</strong>
    <p dir="rtl">كاين اختلاف فالكلمات أو فالكتابة، أو الخط ما تقراش مزيان. عاود سمع وكتب غير الإملاء.</p>
    <Button onClick={()=>{setInk([]);savePast([]);saveRedo([]);mark(false);show(null);}}>Refaire la dictée</Button>
  </div>;
  if(result)return <div className="stack-sm" role="status">
    <strong>À reprendre · Vérifie la lecture du stylet</strong>
    <p>Lecture de Gemini</p><p>{result.original}</p>
    <p>Réponse attendue</p><strong>{target}</strong>
    {result.corrected!==result.original&&<p>Proposition de Gemini · {result.corrected}</p>}
    <p dir="auto">{result.explanation}</p>
    <Button onClick={()=>{setInk([]);saveRedo([]);savePast([]);show(null);}}>Réécrire de mémoire</Button>
    <Button tone="secondary" onClick={()=>show(null)}>Reprendre mon tracé</Button>
  </div>;
  return <>
    {input?<div className="ink-cue ink-model" style={{top:"var(--practice-top,0px)"}}>
      <strong>{dictation?"Dictée · 2 / 2":"Copie · 1 / 2"}</strong>
      {dictation?<PracticeAudio item={input} speech={speech} hide disabled={busy} onEnd={()=>mark(true)}/>:
        <p>{target}</p>}
    </div>:<div className="ink-cue">
      <small>{paragraph?"Recopie libre · sans correction":"Écris de mémoire en français"} · {task.done+1} / {task.goal}</small>
      {!paragraph&&(cue?<p dir="auto">{cue}</p>:<Button disabled={busy} onClick={check}>Traduire l’indice avec Gemini</Button>)}
    </div>}
    {cue&&<>
      <div className="row wrap ink-tools">
        <button aria-pressed={!erase} onClick={()=>eraser(false)}>Stylo</button>
        <button aria-pressed={erase} onClick={()=>eraser(true)}>Gomme</button>
        <button disabled={busy||!past.length} onClick={()=>{saveRedo([...redo,ink]);setInk(past.at(-1));savePast(past.slice(0,-1));}}>Annuler</button>
        <button disabled={busy||!redo.length} onClick={()=>{savePast([...past,ink]);setInk(redo.at(-1));saveRedo(redo.slice(0,-1));}}>Rétablir</button>
        <button disabled={busy||!ink.length} onClick={()=>{if(confirm("Effacer cette tentative ?"))edit([]);}}>Effacer</button>
        <label className="row"><input type="checkbox" checked={penOnly} onChange={e=>protect(e.target.checked)}/> Stylet seul</label>
      </div>
      {penOnly&&<small>Apple Pencil · Écriture continue. Fais défiler avec la marge à droite.</small>}
      <div className="ink-page" style={{WebkitUserSelect:"none",touchAction:"pan-y"}}><Pad H={H} ink={ink} update={edit} onDrawing={pen} {...{busy,erase,penOnly}}/></div>
      <Button disabled={busy||!ink.length||(dictation&&!heard)} onClick={check}>{dictation?(busy?"Lecture en cours…":"Vérifier ma dictée"):paragraph?"Terminé":busy?"Lecture en cours…":"Vérifier avec Gemini"}</Button>
    </>}
    {error&&<p role="alert">{error}</p>}
    {warning&&<small>{warning}</small>}
  </>;
}

export default function Notebook({state,set,review,apiKey,settings,speech,openChunk,initialInput,pratique}) {
  const batch=state.chunkBatch;
  const {today,reviews,remaining,paragraph}=writingPlan(state.cards,batch);
  const dialogue=paragraph?.scenes?.length?paragraph:null;
  const [mode,select]=useState(initialInput?"input":reviews.length?"reviews":"today");
  const [full,expand]=useState(false),[busy,working]=useState(false),[error,report]=useState("");
  const [receipt,confirmResult]=useState(null);
  const todayTask=today.filter(x=>x.done<x.goal).sort((a,b)=>a.done-b.done||a.index-b.index)[0];
  const current=mode==="input"?null:mode==="reviews"?reviews[0]:mode==="today"?todayTask:
    dialogue&&paragraph.done<PARAGRAPH_COPIES?{...paragraph,goal:PARAGRAPH_COPIES}:null;
  const task=current&&{...current,id:current.card?.id||"paragraph",until:batch.until};
  const ready=today.length>0 && today.every(x=>x.card.interval>=1) &&
    (today.length===10 || !state.cards.some(c=>!c.suspended&&!c.reviews));
  const total=today.length*NEW_COPIES;
  useLayoutEffect(()=>{
    if(!full)return;
    const old=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=old;};
  },[full]);
  function complete(item,r){
    set(s=>({...s,chunkBatch:advanceWriting(s.chunkBatch,item)}));
    confirmResult(r||null);
  }
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  async function create(){
    if(!apiKey)return settings();
    const controller=new AbortController();
    request.current=controller;
    working(true);report("");
    try{
      const story=await writingDialogue(apiKey,today.map(x=>x.card.front),controller.signal);
      if(controller.signal.aborted)return;
      set(s=>s.chunkBatch?.until===batch.until&&JSON.stringify(s.chunkBatch.ids)===JSON.stringify(batch.ids)&&!s.chunkBatch.paragraph?.scenes?
        {...s,chunkBatch:{...s.chunkBatch,paragraph:{...story,done:0}}}:s);
    }catch(e){report(e.message);}
    finally{working(false);}
  }
  const input=state.pratique?.current;
  const writing=input&&phase(input)>=5;
  const [passed,success]=useState(false);
  function validateInput(t,result){
    applyPractice(set,{type:t.done?"dictation":"copy",id:t.id,original:result?.original,now:Date.now()});
    if(t.done)success(true);
  }
  const sheet=task?<Exercise key={[task.goal,task.id,task.until,task.done].join(":")} {...{task,apiKey,settings,complete}}/>:null;
  return <section className={"notebook panel routine-stack"+(full?" ink-full":"")}>
    <div className="routine-heading wrap"><h1>Écriture</h1>
      <button className="text-button" onClick={()=>expand(!full)}>{full?"Réduire":"Plein écran"}</button>
    </div>
    <div className="ink-tabs" style={{gridTemplateColumns:"repeat(4,minmax(0,1fr))"}}>
      {[["today","Aujourd’hui",(total-remaining)+" / "+total],["reviews","Révision",reviews.length+" à écrire"],["paragraph","Dialogue",(dialogue?.done||0)+" / "+PARAGRAPH_COPIES+" · libre"],["input","Input",writing?(input.copied?"Dictée":"Copie"):input?"Pratique":"—"]].map(([key,label,value])=>
        <button key={key} aria-pressed={mode===key} onClick={()=>{select(key);confirmResult(null);report("");}}>
          {label}<small>{value}</small>
        </button>)}
    </div>
    {mode==="input"?<>
      {writing?<>
        <small>{input.copied?"Écoute une fois en entier, puis réécoute à volonté. Gemini lit ta page sans le modèle. Respecte les accents.":"Recopie chaque réplique sans les noms des personnages. Valide toi-même cette première page."}</small>
        <Exercise key={input.id+String(input.copied)} {...{speech,apiKey,settings}} complete={validateInput}
          task={{input,id:input.id,until:"pratique",goal:2,done:input.copied?1:0,text:script(input)}}/>
      </>:<div className="ink-cue"><strong>{input?"Termine l’écoute et le shadowing dans Pratique.":passed?"✓ Dictée réussie · nouveau dialogue débloqué !":"Commence un dialogue dans Pratique."}</strong></div>}
      <Button tone="secondary" onClick={pratique}>Retour à Pratique</Button>
    </>:<>
    <small>{mode==="today"?NEW_COPIES+" écritures correctes par nouveau chunk, une phrase par tour.":mode==="reviews"?"Une écriture correcte par rappel réussi.":"Facultatif · Deux copies libres. Aucun effet sur le déblocage des chunks."}</small>
    {receipt?<div className="ink-cue" role="status">
      <strong>✓ Écriture validée</strong><p>{receipt.original}</p>
      <p dir="auto">{receipt.explanation}</p>
      <Button onClick={()=>confirmResult(null)}>Continuer</Button>
    </div>:mode==="paragraph"?
      dialogue?<DayDialogue {...{dialogue,speech,openChunk}} cards={state.cards}>{sheet}</DayDialogue>:
      <>
        {paragraph?.text&&<details><summary>Ancien paragraphe</summary><p>{paragraph.text}</p></details>}
        {ready?<Button disabled={busy} onClick={create}>{busy?"Création…":"Créer le dialogue du jour"}</Button>:
        <p>Termine les nouvelles cartes de ta série dans Réviser pour créer le dialogue.</p>}
      </>:sheet||
      <div className="ink-cue">{mode==="today"&&!total?"Commence dans Réviser. Tes nouveaux chunks apparaîtront ici.":mode==="reviews"?"Aucune révision à écrire pour le moment.":"✓ Toutes les copies disponibles sont validées."}</div>}
    {error&&<p role="alert">{error}</p>}
    {mode!=="paragraph"&&!task&&!receipt&&<TestSheet/>}
    {mode==="paragraph"?<small>Seule la création envoie les expressions à Gemini avec ta clé (jusqu’à deux demandes). Écriture et jeu restent sur ton appareil. Le dialogue et le compteur sont synchronisés.</small>:<small>Le tracé reste sur cet appareil. Vérifier envoie son image à Gemini avec ta clé. Traduire et générer envoient les expressions concernées. Chaque demande utilise ton quota.</small>}
    </>}
    <div className="routine-heading wrap">
      <button className="text-button" onClick={review}>Retour à Réviser</button>
      <button className="text-button" onClick={settings}>Réglages Gemini</button>
    </div>
  </section>;
}
