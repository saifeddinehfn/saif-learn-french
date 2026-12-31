"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui";
import { correctPage, generate, writingParagraph } from "../lib/gemini.mjs";
import { readChunkNotes } from "../lib/chunk-guidance.mjs";
import { advanceWriting, matchesWriting, writingPlan } from "../lib/writing.mjs";

const W = 960;
function draw(ctx, points) {
  if (!points.length) return;
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = "#142e58";
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points) ctx.lineTo(...point);
  if (points.length === 1) ctx.lineTo(points[0][0] + 0.1, points[0][1]);
  ctx.stroke();
}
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
  const canvas = useRef(null),
    stroke = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    for (const line of ink) draw(ctx, line);
  }, [ink,H]);
  function point(e) {
    const box = canvas.current.getBoundingClientRect();
    return [
      Math.round(((e.clientX - box.left) * W) / box.width),
      Math.round(((e.clientY - box.top) * H) / box.height),
    ];
  }
  function move(e) {
    const line = stroke.current;
    if (line?.id !== e.pointerId) return;
    const next = point(e);
    draw(canvas.current.getContext("2d"), [line.points.at(-1), next]);
    line.points.push(next);
  }
  function finish(e) {
    if (stroke.current?.id !== e.pointerId) return;
    update([...ink, stroke.current.points]);
    stroke.current = null;
    onDrawing(false);
  }
  return (
    <>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        aria-label="Écrire au stylet ou au doigt"
        className="paper"
        style={{aspectRatio:W+"/"+H,backgroundSize:"100% "+(6000/H)+"%"}}
        onPointerDown={(e) => {
          if (busy || stroke.current || e.button !== 0 || (penOnly && e.pointerType==="touch")) return;
          if (erase) {
            const [x,y]=point(e);
            update(ink.filter(line=>!line.some(([a,b])=>Math.hypot(a-x,b-y)<15)));
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          onDrawing(true);
          stroke.current = { id: e.pointerId, points: [point(e)] };
          draw(canvas.current.getContext("2d"), stroke.current.points);
        }}
        onPointerMove={move}
        onPointerCancel={finish}
        onPointerUp={finish}
        onLostPointerCapture={finish}
      />
    </>
  );
}

function promptFor(card) {
  const notes=readChunkNotes(card.notes||"");
  return [notes.translation,card.back,notes.meaning].find(t=>t && /\p{Script=Arabic}/u.test(t) && !/\p{Script=Latin}/u.test(t));
}

function Exercise({task,apiKey,settings,complete}) {
  const paragraph=task.goal===5;
  const target=paragraph?task.text:task.card.front;
  const H=paragraph?Math.min(3600,Math.max(1440,Math.ceil(target.length/28)*60)):Math.min(1440,Math.max(360,Math.ceil(target.length/28)*60));
  const storage=["saif-ink-v2",task.id,task.until,task.goal,task.done].join(":");
  const [ink,setInk]=useState(()=>{try{return JSON.parse(localStorage.getItem(storage))||[];}catch{return [];}});
  const [redo,saveRedo]=useState([]);
  const [drawing,pen]=useState(false),[erase,eraser]=useState(false);
  const [penOnly,protect]=useState(()=>navigator.maxTouchPoints>1 && /iPad|Macintosh/.test(navigator.userAgent));
  const [busy,working]=useState(false),[error,report]=useState(""),[warning,warn]=useState("");
  const [cue,hint]=useState(()=>paragraph?target:promptFor(task.card));
  const [result,show]=useState(null);
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  useEffect(()=>{
    try{
      if(ink.length)localStorage.setItem(storage,JSON.stringify(ink));
      else localStorage.removeItem(storage);
      warn("");
    }catch{warn("Brouillon non enregistré sur cet appareil.");}
  },[ink,storage]);

  function edit(next){
    saveRedo([]);setInk(next);report("");
  }
  async function check(){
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
        const r=await correctPage(apiKey,{kind:paragraph?"Paragraphe":"Chunks",png:picture(ink,H)},controller.signal);
        if(controller.signal.aborted)return;
        const ok=matchesWriting(r.original,target);
        show({...r,ok});
        if(ok){
          try{localStorage.removeItem(storage);}catch{}
          complete(task,r);
        }
      }
    }catch(e){report(e.message);}
    finally{request.current=null;working(false);}
  }
  if(result)return <div className="stack-sm" role="status">
    <strong>À reprendre · Vérifie la lecture du stylet</strong>
    <p>Lecture de Gemini</p><p>{result.original}</p>
    <p>Réponse attendue</p><strong>{target}</strong>
    {result.corrected!==result.original&&<p>Proposition de Gemini · {result.corrected}</p>}
    <p dir="auto">{result.explanation}</p>
    <Button onClick={()=>{edit([]);show(null);}}>Réécrire de mémoire</Button>
    <Button tone="secondary" onClick={()=>show(null)}>Reprendre mon tracé</Button>
  </div>;
  return <>
    <div className={paragraph?"ink-cue ink-model":"ink-cue"}>
      <small>{paragraph?"Recopie le paragraphe":"Écris de mémoire en français"} · {task.done+1} / {task.goal}</small>
      {cue?<p dir="auto">{cue}</p>:<Button disabled={busy} onClick={check}>Traduire l’indice avec Gemini</Button>}
    </div>
    {cue&&<>
      <div className="row wrap ink-tools">
        <button aria-pressed={!erase} onClick={()=>eraser(false)}>Stylo</button>
        <button aria-pressed={erase} onClick={()=>eraser(true)}>Gomme</button>
        <button disabled={busy||!ink.length} onClick={()=>{saveRedo([...redo,ink.at(-1)]);setInk(ink.slice(0,-1));}}>Annuler</button>
        <button disabled={busy||!redo.length} onClick={()=>{setInk([...ink,redo.at(-1)]);saveRedo(redo.slice(0,-1));}}>Rétablir</button>
        <button disabled={busy||!ink.length} onClick={()=>{if(confirm("Effacer cette tentative ?"))edit([]);}}>Effacer</button>
        <label className="row"><input type="checkbox" checked={penOnly} onChange={e=>protect(e.target.checked)}/> Stylet seul</label>
      </div>
      <div className="ink-page"><Pad H={H} ink={ink} update={edit} onDrawing={pen} {...{busy,erase,penOnly}}/></div>
      <Button disabled={busy||drawing||!ink.length} onClick={check}>{busy?"Lecture en cours…":"Vérifier avec Gemini"}</Button>
    </>}
    {error&&<p role="alert">{error}</p>}
    {warning&&<small>{warning}</small>}
  </>;
}

export default function Notebook({state,set,review,apiKey,settings}) {
  const batch=state.chunkBatch;
  const {today,reviews,remaining,paragraph}=writingPlan(state.cards,batch);
  const [mode,select]=useState(reviews.length?"reviews":"today");
  const [full,expand]=useState(false),[busy,working]=useState(false),[error,report]=useState("");
  const [receipt,confirmResult]=useState(null);
  const todayTask=today.filter(x=>x.done<10).sort((a,b)=>a.done-b.done||a.index-b.index)[0];
  const current=mode==="reviews"?reviews[0]:mode==="today"?todayTask:
    paragraph&&paragraph.done<5?{...paragraph,goal:5}:null;
  const task=current&&{...current,id:current.card?.id||"paragraph",until:batch.until};
  const ready=today.length>0 && today.every(x=>x.card.interval>=1) &&
    (today.length===10 || !state.cards.some(c=>!c.suspended&&!c.reviews));
  const total=today.length*10;
  function complete(item,r){
    set(s=>({...s,chunkBatch:advanceWriting(s.chunkBatch,item)}));
    confirmResult(r);
  }
  async function create(){
    if(!apiKey)return settings();
    working(true);report("");
    try{
      const text=await writingParagraph(apiKey,today.map(x=>x.card.front));
      set(s=>s.chunkBatch===batch?{...s,chunkBatch:{...batch,paragraph:{text,done:0}}}:s);
    }catch(e){report(e.message);}
    finally{working(false);}
  }
  return <section className={"notebook panel routine-stack"+(full?" ink-full":"")}>
    <div className="routine-heading wrap"><h1>Écriture</h1>
      <button className="text-button" onClick={()=>expand(!full)}>{full?"Réduire":"Plein écran"}</button>
    </div>
    <div className="ink-tabs">
      {[["today","Aujourd’hui",(total-remaining)+" / "+total],["reviews","Révision",reviews.length+" à écrire"],["paragraph","Paragraphe",(paragraph?.done||0)+" / 5 · libre"]].map(([key,label,value])=>
        <button key={key} aria-pressed={mode===key} onClick={()=>{select(key);confirmResult(null);report("");}}>
          {label}<small>{value}</small>
        </button>)}
    </div>
    <small>{mode==="today"?"10 écritures correctes par nouveau chunk, une phrase par tour.":mode==="reviews"?"Une écriture correcte par rappel réussi.":"Facultatif · Cinq copies avec le modèle visible."}</small>
    {receipt?<div className="ink-cue" role="status">
      <strong>✓ Écriture validée</strong><p>{receipt.original}</p>
      <p dir="auto">{receipt.explanation}</p>
      <Button onClick={()=>confirmResult(null)}>Continuer</Button>
    </div>:task?<Exercise key={[task.goal,task.id,task.until,task.done].join(":")} {...{task,apiKey,settings,complete}}/>:
      mode==="paragraph"&&!paragraph?
        ready?<Button disabled={busy} onClick={create}>{busy?"Rédaction…":"Générer un paragraphe avec Gemini"}</Button>:
        <p>Termine les nouvelles cartes de ta série dans Réviser pour créer le paragraphe.</p>:
      <div className="ink-cue">{mode==="today"&&!total?"Commence dans Réviser. Tes nouveaux chunks apparaîtront ici.":mode==="reviews"?"Aucune révision à écrire pour le moment.":"✓ Toutes les copies disponibles sont validées."}</div>}
    {error&&<p role="alert">{error}</p>}
    <small>Le tracé reste sur cet appareil. Vérifier envoie son image à Gemini avec ta clé. Traduire et générer envoient les expressions concernées. Chaque demande utilise ton quota.</small>
    <div className="routine-heading wrap">
      <button className="text-button" onClick={review}>Retour à Réviser</button>
      <button className="text-button" onClick={settings}>Réglages Gemini</button>
    </div>
  </section>;
}
