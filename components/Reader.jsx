"use client";
import { useEffect, useRef, useState } from "react";
import { CardEditor } from "./CardEditor";
import { Button, Icon, IconButton } from "./ui";
import { wordsOnPage, selectWords, rect, crop, library } from "../lib/reader.mjs";
import ReadingTimer from "./ReadingTimer";
import { createCard } from "../lib/learning.mjs";
import { chunkNotes } from "../lib/chunk-guidance.mjs";
import { findHighlight } from "../lib/reader.mjs";
import { readPassage } from "../lib/gemini.mjs";

const assets="/reader-5.4.624/";
let loaded;
function loadPDF(){
  if(!loaded) loaded=new Promise((resolve,reject)=>{
    const tag=document.createElement("script");
    tag.type="module";
    tag.src=assets+"pdf.min.mjs";
    tag.onload=()=>{
      const lib=globalThis.pdfjsLib;
      if(!lib){reject(Error());return;}
      lib.GlobalWorkerOptions.workerSrc=assets+"pdf.worker.min.mjs";
      resolve(lib);
    };
    tag.onerror=reject;
    document.head.append(tag);
  }).catch(()=>{loaded=null;throw Error("Lecteur indisponible. Vérifiez votre connexion puis réessayez.");});
  return loaded;
}
const percent=n=>100*n+"%";
const storageWarning="Stockage local indisponible. Vous pouvez lire le PDF, mais il faudra le rouvrir.";

function ReadingPractice({text,practice}){
  const parts=text.match(/.{1,650}(?:\s|$)|\S+/gu)||[text];
  const [index,move]=useState(0);
  const part=parts[index].trim();
  return <details className="chunk-entry">
    <summary>Travailler la page à l’oral</summary>
    <div className="chunk-detail">
      <p>Lis une fois. Cache le texte à l’étape suivante et retrouve l’idée principale.</p>
      {parts.length>1&&<div className="row wrap">
        <Button tone="ghost" disabled={!index} onClick={()=>move(index-1)}>← Avant</Button>
        <span>Passage {index+1} / {parts.length}</span>
        <Button tone="ghost" disabled={index===parts.length-1} onClick={()=>move(index+1)}>Après →</Button>
      </div>}
      <p className="oral-line">{part}</p>
      <div className="row wrap">
        <Button onClick={()=>practice(part,"input")}>Écouter ce passage</Button>
        <Button tone="secondary" onClick={()=>practice(part,"shadow")}>Imiter ce passage</Button>
      </div>
      <small>La lecture audio envoie le texte sélectionné à Gemini.</small>
    </div>
  </details>;
}
function Page({book,page,zoom,mode,setMode,onSelect,speech,practice}){
  const canvas=useRef(null),words=useRef([]),drag=useRef(null);
  const [pageText,setPageText]=useState("");
  const [marks,mark]=useState([]),[ready,setReady]=useState(false),[error,setError]=useState("");
  useEffect(()=>{
    let active=true,renderTask,pdfPage;
    const target=canvas.current;
    async function draw(){
      const pdf=await loadPDF();
      if(!active)return;
      pdfPage=await book.pdf.getPage(page);
      if(!active)return;
      const size=pdfPage.getViewport({scale:1});
      // Bound the backing store for iPad canvas limits even for large scans.
      const scale=Math.min(2100/size.width,3600/size.height);
      const viewport=pdfPage.getViewport({scale});
      target.width=Math.ceil(viewport.width);target.height=Math.ceil(viewport.height);
      const context=target.getContext("2d");
      renderTask=pdfPage.render({canvasContext:context,viewport});
      await renderTask.promise;
      if(!active)return;
      const layer=await pdfPage.getTextContent().catch(()=>({items:[]}));
      if(!active)return;
      setPageText(layer.items.map(item=>item.str||"").join(" ").replace(/\s+/g," ").replace(/ +([,.])/g,"$1").trim());
      words.current=wordsOnPage(layer.items,viewport,pdf.Util.transform,context);
      if(!words.current.length)setMode(previous=>previous==="read"?"read":"area");
      setReady(true);
    }
    draw().catch(()=>{if(active)setError("Page illisible. Essayez une autre page.");});
    return ()=>{active=false;renderTask?.cancel();pdfPage?.cleanup();target.width=target.height=0;};
  },[book,page,setMode]);
  function point(e){
    const r=e.currentTarget.getBoundingClientRect();
    const unit=v=>Math.min(1,Math.max(0,v));
    return {x:unit((e.clientX-r.left)/r.width),y:unit((e.clientY-r.top)/r.height)};
  }
  function update(e,finish){
    const d=drag.current;
    if(!d||d.id!==e.pointerId)return;
    const end=point(e);
    const boxes=d.area?[rect(d.start,end)]:selectWords(words.current,d.start,end);
    mark(boxes);
    if(!finish)return;
    drag.current=null;
    if(!boxes.length){setError("Visez les mots ou utilisez « Zone » pour cadrer le passage.");return;}
    if(d.area){
      if(boxes[0].width<.01||boxes[0].height<.005){mark([]);setError("Tracez un rectangle autour du texte.");return;}
      onSelect({image:crop(canvas.current,boxes[0]),text:""});
    }else onSelect({text:boxes.map(w=>w.text).join(" ").replace(/- (?=\p{Ll})/gu,"").replace(/ +([,.])/g,"$1")});
  }
  return <>
    {ready&&pageText&&<div className="row wrap reading-audio">
      <Button tone="secondary" icon={speech.playing==="pdf-page"?"stop":"volume"}
        onClick={()=>speech.playing==="pdf-page"?speech.stop():speech.speak(pageText,{id:"pdf-page"})}>
        {speech.playing==="pdf-page"?"Arrêter la lecture":"Écouter la page"}
      </Button>
      <Button tone="ghost" onClick={()=>speech.speak(pageText,{id:"pdf-page",rate:.72})}>Lecture lente</Button>
    </div>}
    {ready&&pageText&&<ReadingPractice text={pageText} practice={practice}/>}
    {ready&&pageText&&<small>La lecture envoie le texte de la page à Gemini.</small>}
    {speech.error&&<p role="alert">{speech.error}</p>}
    {!ready&&!error&&<p role="status">Préparation de la page…</p>}
    {ready&&!words.current.length&&<p className="caption">Page scannée. Avec votre clé, Gemini lit la zone cadrée et le texte rejoint Mes chunks.</p>}
    {error&&<p role="alert" className="notice error">{error}</p>}
    <div className="reading-scroll">
      <div className="reading-paper" style={{width:zoom+"%",touchAction:mode==="read"?"auto":"none"}}
        onContextMenu={e=>{if(mode!=="read")e.preventDefault();}}
        onPointerDown={e=>{
          if(!ready||drag.current||e.button!==0||mode==="read")return;
          e.preventDefault();setError("");
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={id:e.pointerId,start:point(e),area:mode==="area"||!words.current.length};
          update(e,false);
        }}
        onPointerMove={e=>update(e,false)} onPointerUp={e=>update(e,true)}
        onPointerCancel={e=>{if(drag.current?.id===e.pointerId){drag.current=null;mark([]);}}}>
        <canvas ref={canvas} aria-label={"Page "+page}/>
        {marks.map((box,i)=><i key={i} style={{left:percent(box.left),top:percent(box.top),width:percent(box.width),height:percent(box.height)}}/>)}
      </div>
    </div>
  </>;
}

export default function Reader({apiKey,level,settings,save,speech,cards,set,now,practice}){
  const [books,setBooks]=useState([]),[book,setBook]=useState(null);
  const [page,setPage]=useState(1),[mode,setMode]=useState("read"),[zoom,setZoom]=useState(100);
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[selection,select]=useState(null);
  const [openSheet,show]=useState(false);
  const input=useRef(null),task=useRef(null),generation=useRef(0);
  const scan=useRef(null);
  useEffect(()=>()=>scan.current?.abort(),[]);
  const current=cards.find(card=>card.id===selection?.id);
  function closeEditor(){
    scan.current?.abort();speech.stop();show(false);select(s=>s?.loading?{...s,loading:false,message:"Lecture interrompue. Réessayez."}:s);
  }
  function attach(value,notes=""){
    const front=value.text.trim();
    if(!front||front.length>3000){
      select({...value,loading:false,message:front?"Raccourcissez ce passage à 3 000 caractères avant de l’enregistrer.":"Saisissez le texte pour enregistrer cette zone."});
      return;
    }
    const existing=findHighlight(cards,front);
    const card=existing||createCard({front,back:front,level,notes,deck:"Lecture"});
    if(!existing)set(s=>findHighlight(s.cards,front)?s:{...s,cards:[...s.cards,card]});
    select({...value,loading:false,id:card.id,created:!existing,text:front,message:""});
  }
  async function highlight(value){
    speech.stop();scan.current?.abort();show(true);
    if(!value.image){attach(value);return;}
    const region={image:value.image,text:""};
    if(!apiKey){select({...region,message:"Configurez Gemini pour lire la zone ou saisissez le texte."});return;}
    const request=new AbortController();
    scan.current=request;select({...region,loading:true});
    try{
      const result=await readPassage(apiKey,{text:"",image:value.image,level,french:false},request.signal);
      if(!request.signal.aborted)attach({...region,text:result.quote},chunkNotes({
        meaning:result.meaningAr,usage:result.usageAr,variant:result.exampleFr
      }));
    }catch(error){
      if(!request.signal.aborted)select({...region,message:error.message});
    }
  }
  function reopen(){
    if(current||selection?.image)show(true);
    else highlight(selection);
  }
  function list(){
    library("list").then(data=>setBooks(data.sort((a,b)=>b.updated-a.updated))).catch(()=>setError(storageWarning));
  }
  useEffect(()=>{list();return ()=>{generation.current++;task.current?.destroy();};},[]);
  async function open(file,meta){
    const token=++generation.current;
    setBusy(true);setError("");
    try{
      const pdfjs=await loadPDF();
      const data=await (file||await library("open",meta.id)).arrayBuffer();
      if(token!==generation.current)return;
      const loading=pdfjs.getDocument({data,isEvalSupported:false,enableXfa:false,
        standardFontDataUrl:assets+"standard_fonts/",cMapUrl:assets+"cmaps/",cMapPacked:true,
        wasmUrl:assets+"wasm/",iccUrl:assets+"iccs/"});
      task.current=loading;
      const pdf=await loading.promise;
      if(token!==generation.current)return;
      const info=meta||{id:crypto.randomUUID(),name:file.name,page:1,count:pdf.numPages,updated:Date.now()};
      if(file)await library("save",info.id,{meta:info,file}).catch(()=>setError(storageWarning));
      if(token!==generation.current)return;
      setPage(info.page);setMode("read");setZoom(100);setBook({...info,pdf});
    }catch(err){
      if(token!==generation.current)return;
      task.current?.destroy();task.current=null;
      setError(err.name==="PasswordException"?"Ce PDF est protégé. Ouvrez une copie déverrouillée.":err.message?.startsWith("Lecteur")?err.message:"Impossible de lire ce fichier. Choisissez un PDF valide.");
    }finally{setBusy(false);}
  }
  useEffect(()=>{
    if(book)library("page",book.id,page).catch(()=>setError(storageWarning));
  },[book,page]);
  function jump(value){
    const n=Number(value);
    if(Number.isInteger(n)&&n>=1&&n<=book.count&&n!==page){speech.stop();select(null);setPage(n);}
  }
  return <section className="reader routine-stack">
    <div className="reading-heading">
      <div><p className="eyebrow">{book?"Lecture · PDF":"Ma bibliothèque"}</p>
        <h1>{book?book.name.replace(/\.pdf$/i,""):"Lecture"}</h1></div>
      {book?<Button tone="secondary" icon="book" onClick={()=>{
        speech.stop();setBook(null);select(null);task.current?.destroy();task.current=null;list();
      }}>Bibliothèque</Button>:<Button icon="upload" disabled={busy} onClick={()=>input.current.click()}>Ouvrir un PDF</Button>}
      <input hidden ref={input} type="file" accept="application/pdf,.pdf" onChange={e=>{
        const file=e.target.files?.[0];e.target.value="";if(file)open(file);
      }}/>
    </div>
    {!book&&<ReadingTimer now={now}/>}
    {error&&<p className="notice error" role="alert">{error}</p>}
    {busy&&<p role="status">Ouverture du PDF…</p>}
    {!book?<div className="routine-stack">
      {!books.length&&<div className="reading-intro">
        <Icon name="reader" size={42}/>
        <h2>Du livre à la conversation</h2>
        <p>Ouvrez un livre et surlignez une phrase avec l’Apple Pencil ou le doigt. Découvrez quand la dire ou reformulez-la en français simple.</p>
      </div>}
      {books.map(item=><article key={item.id} className="reading-book">
        <Icon name="reader" size={30}/>
        <button disabled={busy} onClick={()=>open(null,item)}>
          <strong>{item.name}</strong><small>Reprendre à la page {item.page} sur {item.count}</small>
          <progress value={item.page} max={item.count}/>
        </button>
        <IconButton name="trash" disabled={busy} label={"Retirer "+item.name} onClick={async()=>{
          if(!confirm("Retirer ce livre de cet appareil ?"))return;
          try{await library("delete",item.id);list();}catch{setError("Impossible de retirer le livre.");}
        }}/>
      </article>)}
      <small>Les PDF et votre page de lecture restent dans ce navigateur. Gardez les originaux. Vos surlignages rejoignent automatiquement Mes chunks dans le parcours partagé. En mode Zone, Gemini reçoit la zone cadrée pour lire le texte si une clé est configurée.</small>
    </div>:<>
      <div className="reading-toolbar">
        <ReadingTimer now={now}/>
        <div className="row wrap">
          <button aria-label="Page précédente" disabled={page===1} onClick={()=>jump(page-1)}>←</button>
          <form key={page} onSubmit={e=>{e.preventDefault();e.currentTarget.elements.number.blur();}}>
            <input aria-label="Page" name="number" type="number" inputMode="numeric" min="1" max={book.count} defaultValue={page}
              onBlur={e=>{jump(e.target.value);e.target.value=String(page);}}/>
          </form>
          <span>/ {book.count}</span>
          <button aria-label="Page suivante" disabled={page===book.count} onClick={()=>jump(page+1)}>→</button>
          <button aria-label="Réduire" disabled={zoom===100} onClick={()=>setZoom(zoom-25)}>−</button>
          <button aria-label="Agrandir" disabled={zoom===250} onClick={()=>setZoom(zoom+25)}>+</button>
        </div>
        <div className="row wrap">
          {[["read","Défiler"],["text","Surligner"],["area","Zone"]].map(([key,label])=>
            <button key={key} aria-pressed={mode===key} onClick={()=>setMode(key)}>{label}</button>)}
          {selection&&<button onClick={reopen}>Extrait</button>}
        </div>
      </div>
      <small>{mode==="read"?"Faites défiler la page puis choisissez un outil.":mode==="area"?"Cadrez le texte. Gemini lit automatiquement la zone avec votre clé et ajoute le texte à Mes chunks.":"Glissez du premier au dernier mot pour ajouter le passage à Mes chunks (partagé). Pour déplacer la page, choisissez « Défiler »."}</small>
      <Page key={page} book={book} page={page} zoom={zoom} mode={mode} setMode={setMode}
        speech={speech} onSelect={highlight} practice={practice}/>
      {openSheet&&selection&&<CardEditor cards={cards} set={set} key={current?.id||"scan"}
        card={current||{front:selection.text}} apiKey={apiKey} speech={speech} level={level}
        onClose={closeEditor}
        onSave={card=>{
          save(card);
          select({...selection,id:card.id,text:card.front,created:false,message:""});closeEditor();
        }}
        reading={{
          ...selection,practice,
          configure:()=>{closeEditor();settings();},
          retry:()=>highlight(selection),
          undo:()=>{
            set(s=>({...s,cards:s.cards.filter(c=>c.id!==current.id)}));
            select(null);closeEditor();
          },
          update:notes=>{
            if(!current||!selection.created||notes.length>8000)return;
            set(s=>({...s,cards:s.cards.map(c=>c.id===current.id&&c.notes===current.notes&&c.front===current.front?{...c,notes}:c)}));
          }
        }}
      />}
    </>}
  </section>;
}
