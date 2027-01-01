"use client";
import {useEffect,useRef,useState} from "react";
import {Button,IconButton,Icon} from "./ui";
import {ChunkAction} from "./ChunkAction";
import {SpokenRule} from "./OralBridge";
import {VerbGuide} from "./StudyTools";
import {askTeacher} from "../lib/gemini.mjs";
const rules = {
  A1: [
    "La phrase simple · sujet, verbe, complément",
    "Les pronoms sujets et le choix entre tu et vous",
    "Être et avoir au présent",
    "Le présent des verbes en -er",
    "Aller, faire, venir et prendre",
    "Pouvoir, vouloir et devoir + infinitif",
    "Les articles définis et indéfinis",
    "Les partitifs et les quantités",
    "Le genre et le pluriel des noms",
    "L’accord et la place des adjectifs",
    "Les possessifs et les démonstratifs",
    "C’est, il est et il y a",
    "À, de et les articles contractés",
    "Les prépositions de lieu et de destination",
    "La négation avec ne… pas",
    "L’interrogation par intonation et avec est-ce que",
    "Qui, quoi, où, quand, comment, pourquoi et combien",
    "Le futur proche",
  ],
  A2: [
    "On pour nous",
    "Les pronoms toniques",
    "Les verbes pronominaux",
    "Les verbes en -ir et -re au présent",
    "Savoir et connaître",
    "L’impératif affirmatif et négatif",
    "Le passé récent et le présent progressif",
    "Le passé composé avec avoir et être",
    "Les participes passés irréguliers",
    "L’imparfait de description et d’habitude",
    "Les pronoms COD et COI",
    "Les pronoms y et en",
    "Ne… plus, ne… jamais et ne… rien",
    "Les adverbes de fréquence",
    "Depuis, pendant, dans et il y a",
    "Le comparatif et le superlatif",
    "La cause et la conséquence · parce que, donc, alors",
    "Le conditionnel de politesse",
  ],
  B1: [
    "L’alternance imparfait et passé composé",
    "Le plus-que-parfait",
    "Le futur simple et les propositions de temps",
    "Le conditionnel présent",
    "Les hypothèses avec si + présent ou imparfait",
    "Les relatives avec qui, que, où et dont",
    "Les doubles pronoms compléments",
    "La place des pronoms à l’impératif et à l’infinitif",
    "Les verbes suivis de à ou de",
    "Les questions indirectes",
    "Le discours rapporté au présent",
    "Le subjonctif de nécessité et de volonté",
    "Le gérondif",
    "Le but avec pour et pour que",
    "La restriction avec ne… que",
    "Les connecteurs du récit et de l’opinion",
  ],
  B2: [
    "Le futur antérieur",
    "Le conditionnel passé et le regret",
    "Si + plus-que-parfait et l’irréel du passé",
    "Le subjonctif du doute et des émotions",
    "Le subjonctif passé",
    "L’opposition et la concession · alors que, même si, bien que",
    "La condition · à condition que, à moins que",
    "La concordance des temps au discours indirect",
    "Ce qui, ce que et ce dont",
    "Les relatifs composés",
    "La mise en relief avec c’est… qui et c’est… que",
    "La dislocation à gauche et à droite",
    "La voix passive et le causatif faire + infinitif",
    "Les articulateurs de l’argumentation",
  ],
  C1: [
    "Les hypothèses mixtes",
    "Le conditionnel de réserve et d’information non confirmée",
    "Les nuances de certitude et la modalisation",
    "L’indicatif et le subjonctif dans les relatives",
    "L’antériorité avec l’infinitif passé",
    "Le pronom neutre le et la reprise d’une proposition",
    "Les constructions impersonnelles",
    "La concession avec avoir beau et encore que",
    "La distinction entre but et conséquence avec de sorte que",
    "Les marqueurs de reformulation et de rectification",
    "Les incises et les reprises dans le débat",
    "L’ellipse dans la conversation",
  ],
  C2: [
    "La portée de la négation et de la restriction",
    "Le ne explétif",
    "Les concessions complexes · quoique, quoi que, quel que",
    "L’inversion après encore faut-il et toujours est-il",
    "Les nuances de cause · non que, sous prétexte que",
    "Les subordonnées hypothétiques sans si",
    "La polyphonie et les marques de distanciation",
    "Les valeurs modales des temps du passé",
    "La focalisation et les constructions pseudo-clivées",
    "Les sous-entendus et l’ironie par l’intonation",
    "Les variations syntaxiques selon le registre oral",
  ],
};
function Reply({reply,ar,cards,openChunk}){
  const lines=reply.replace(/\\n/g,"\n").split(/\r?\n|(?<=[.!?؟])\s+(?=(?:Exemple|مثال)\s*[:：])/iu)
    .map(x=>x.trim().replace(/^#{1,5}\s+|\*\*/g,"")).filter(Boolean)
    .flatMap(line=>line.length>220?line.split(/(?<=[.!?؟])\s+(?=[A-ZÀ-Ü\u0621-\u064a])/u):[line]);
  return <div className="rule-reply" lang={ar===true?"ar":"fr"} dir={ar===true?"rtl":"ltr"}>
    {lines.map((line,i)=>{
      const example=line.match(/^(?:[-•]\s*)?(?:Exemple|مثال)\s*\d*\s*[:：]\s*(.+)$/iu);
      if(example)return <div key={i} className="rule-example" dir="ltr">
        <p dir="auto" lang="fr">{example[1]}</p>
        <ChunkAction compact text={example[1]} deck="Règles" cards={cards} openChunk={openChunk}/>
      </div>;
      return <p key={i} dir="auto">{line}</p>;
    })}
  </div>;
}

export default function Grammar({speech,apiKey, settings, level, help,cards,openChunk}) {
  const [topic,setTopic]=useState(null);
  const [history,setHistory]=useState([]);
  const [input,edit]=useState("");
  const [ar,setAr]=useState("both");
  const [pending,setPending]=useState("");
  const [error,fail]=useState("");
  const [open,show]=useState(false);
  const active=useRef(null), dialog=useRef(null), log=useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  useEffect(()=>{
    if(!open)return;
    const el=dialog.current;
    el.showModal();
    const viewport=window.visualViewport;
    function fit(){
      if(!viewport)return;
      el.style.setProperty("--chat-height",viewport.height+"px");
      el.style.setProperty("--chat-top",viewport.offsetTop+"px");
    }
    fit();
    viewport?.addEventListener("resize",fit);
    viewport?.addEventListener("scroll",fit);
    return ()=>{
      viewport?.removeEventListener("resize",fit);
      viewport?.removeEventListener("scroll",fit);
      el.close();
    };
  },[open]);
  useEffect(()=>{
    const box=log.current;
    if(!box)return;
    // Keep the latest question and start of the answer together for long replies.
    const last=box.lastElementChild;
    if(last)box.scrollTop=Math.min(box.scrollHeight-box.clientHeight,
      last.offsetTop+Math.max(0,last.firstElementChild.offsetHeight-box.clientHeight/3)-12);
  },[open,history,pending,error]);

  function choose(next){
    if(active.current)return;
    if(topic?.title!==next?.title || !next){
      setTopic(next);
      setHistory([]);
      edit("");
      fail("");
    }
    show(!!next);
  }

  async function send(text){
    const question=text.trim();
    if(!question||active.current)return;
    if(!apiKey){show(false);return settings();}
    const lesson=topic||{title:question,level};
    const request=new AbortController();
    active.current=request;
    show(true);
    setPending(question);
    fail("");
    try{
      const {reply,replyAr}=await askTeacher(apiKey,lesson,question,history,ar,request.signal);
      if(request.signal.aborted)return;
      setTopic(lesson);
      setHistory(items=>[...items,{question,reply,replyAr,ar}]);
      edit("");
    }catch(e){
      if(!request.signal.aborted){edit(question);fail(e.message);}
    }finally{
      if(!request.signal.aborted){
        active.current=null;
        setPending("");
      }
    }
  }

  const lang=<div className="rule-lang" role="group" aria-label="Langue de réponse">
    {["both",false,true].map(value=><button type="button" key={String(value)} lang={value===true?"ar":"fr"} aria-pressed={ar===value}
      disabled={!!pending} onClick={()=>setAr(value)}>{value==="both"?"FR + عربي":value?"العربية الفصحى":"Français"}</button>)}
  </div>;
  const explain=topic&&!history.length&&!input.trim();
  const label=!apiKey?"Configurer Gemini":explain?"Expliquer la règle":"Envoyer";
  const compose=<div className="rule-compose">
    <textarea dir={input&&!pending?"auto":ar===true?"rtl":"ltr"} rows={1} maxLength={2000} aria-label="Question pour Gemini" disabled={!!pending}
      value={pending?"":input} onChange={e=>edit(e.target.value)}
      onKeyDown={e=>{
        if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing&&input.trim()){
          e.preventDefault();send(input);
        }
      }}
      placeholder={ar===true?(history.length?"ما الذي لم يتضح لك؟":"اكتب سؤالك هنا…"):(history.length?"Une autre question ?":"Pose ta question…")}/>
    {pending?<Button tone="secondary" onClick={()=>{active.current?.abort();active.current=null;setPending("");}}>Annuler</Button>:
      <Button className={label==="Envoyer"?"rule-send":"rule-start"} aria-label={label} icon={label==="Envoyer"?"chevron":"spark"}
        disabled={!!apiKey&&!input.trim()&&!explain} onClick={()=>send(input.trim()||"Explique cette règle pas à pas avec deux exemples de la vie quotidienne.")}>
        {label}
      </Button>}
  </div>;
  return (
    <><SpokenRule speech={speech}/>
    <section className="panel routine-stack grammar" aria-label="Grammaire pour parler">
      {open?<dialog className="rule-chat" ref={dialog} aria-label="Discussion avec Gemini"
        onCancel={e=>{e.preventDefault();show(false);}}>
        <header>
          <div className="rule-bar">
            <IconButton name="back" label="Retour aux règles" onClick={()=>show(false)}/>
            <strong dir="auto">{topic?.title||"Ma règle avec Gemini"}</strong>
            <Button tone="ghost" className="rule-new" icon="plus" aria-label="Nouvelle discussion" disabled={!!pending} onClick={()=>choose(null)}>Nouvelle discussion</Button>
          </div>
          {lang}
        </header>
        <div ref={log} role="log" aria-label="Messages" className="rule-log" tabIndex={0}>
          {!pending&&!history.length&&!error&&<div className="rule-intro">
            <Icon name="spark"/>
            <h2 dir="auto">{topic?.title}</h2>
            <p lang={ar===true?"ar":"fr"} dir={ar===true?"rtl":"ltr"}>{ar===true?"اطلب شرح القاعدة أو اكتب سؤالًا محددًا.":"Demande une explication ou pose une question précise."}</p>
          </div>}
          {history.map(({question,reply,replyAr,ar},i)=><article key={i}>
            <p className="rule-question" dir="auto">{question}</p>
            <div className="rule-author"><Icon name="spark"/>Gemini</div>
            {replyAr&&<strong>Français</strong>}
            <Reply reply={reply} ar={ar===true} cards={cards} openChunk={openChunk}/>
            {replyAr&&<><strong lang="ar" dir="rtl">العربية الفصحى</strong>
              <Reply reply={replyAr} ar cards={cards} openChunk={openChunk}/></>}
          </article>)}
          {pending&&<article><p className="rule-question" dir="auto">{pending}</p>
            <div className="rule-author" role="status"><Icon name="spark"/>Réponse en cours…</div></article>}
          {error&&<article><p role="alert">{error}</p></article>}
        </div>
        <footer>
          {!!history.length&&!pending&&<div className="rule-suggestions">
            {[["Plus simple","Explique plus simplement"],["Un exemple","Donne un autre exemple"],["Teste-moi","Teste-moi"]].map(([short,label])=>
              <button type="button" key={label} onClick={()=>send(label)}>{short}</button>)}
          </div>}
          {compose}
        </footer>
      </dialog>:<div className="stack-sm">
        <h2>Une question de grammaire ?</h2>
        {topic||pending||error?<div className="row wrap">
          <Button icon="chat" onClick={()=>show(true)}>Reprendre la discussion</Button>
          <Button tone="ghost" disabled={!!pending} onClick={()=>choose(null)}>Nouvelle discussion</Button>
        </div>:<>
          <p lang={ar===true?"ar":"fr"} dir={ar===true?"rtl":"ltr"}>{ar===true?"اكتب سؤالك أو اختر قاعدة من القائمة.":"Pose ta question ou choisis une règle."}</p>
          {lang}
          {compose}
        </>}
        <small>Gemini reçoit la règle, ta question et les 6 derniers échanges. Changer de règle ou quitter cet atelier efface la discussion.</small>
      </div>}
      <VerbGuide apiKey={apiKey} settings={settings}/>
      {Object.entries(rules).map(([level, titles]) => (
        <details key={level} className="chunk-entry" >
          <summary>{level} · {titles.length} règles</summary>
          <ol>
            {titles.map(title=><li key={title}>
              <button className="text-button" style={{textAlign:"left",width:"100%",minHeight:40}}
                disabled={!!pending} aria-pressed={topic?.title===title} onClick={()=>choose({title,level})}>{title}</button>
            </li>)}
          </ol>
        </details>
      ))}
    </section></>
  );
}
