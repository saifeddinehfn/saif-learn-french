"use client";
import {useEffect,useRef,useState} from "react";
import {Button} from "./ui";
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
export default function Grammar({apiKey, settings, level, help}) {
  const [topic,setTopic]=useState(null);
  const [history,setHistory]=useState([]);
  const [input,edit]=useState("");
  const [ar,setAr]=useState(!!help);
  const [pending,setPending]=useState("");
  const [error,fail]=useState("");
  const active=useRef(null), panel=useRef(null), latest=useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  useEffect(()=>{
    if(history.length)latest.current?.scrollIntoView?.({block:"nearest"});
  },[history]);

  function choose(next){
    if(active.current)return;
    if(topic?.title!==next?.title || !next){
      setTopic(next);
      setHistory([]);
      edit("");
      fail("");
    }
    panel.current?.scrollIntoView?.({block:"start"});
  }

  async function send(text){
    const question=text.trim();
    if(!question||active.current)return;
    if(!apiKey)return settings();
    const lesson=topic||{title:question,level};
    const request=new AbortController();
    active.current=request;
    setPending(question);
    fail("");
    try{
      const {reply}=await askTeacher(apiKey,lesson,question,history,ar,request.signal);
      if(request.signal.aborted)return;
      setTopic(lesson);
      setHistory(items=>[...items,{question,reply,ar}]);
      edit("");
    }catch(e){
      if(!request.signal.aborted)fail(e.message);
    }finally{
      if(!request.signal.aborted){
        active.current=null;
        setPending("");
      }
    }
  }

  return (
    <section className="panel routine-stack grammar" aria-label="Grammaire pour parler">
      <div ref={panel} className="stack-sm" style={{scrollMarginTop:88}}>
        <div className="routine-heading wrap">
          <h2>Ma règle avec Gemini</h2>
          {topic&&<Button className="small" tone="ghost" disabled={!!pending} onClick={()=>choose(null)}>Nouvelle discussion</Button>}
        </div>
        {topic?<strong dir="auto">{topic.title}</strong>:<>
          <p>Choisis une règle dans la liste ou écris ta question. Tu peux ensuite demander des précisions.</p>
          <p lang="ar" dir="rtl">اختر قاعدة من القائمة أو اكتب سؤالك، ثم تابع الحوار حتى تتضح لك القاعدة.</p>
        </>}
        {history.length>0&&<div role="log" aria-label="Discussion avec Gemini" className="stack-sm" style={{maxHeight:"46dvh",overflowY:"auto"}}>
          {history.map(({question,reply,ar},i)=>
            <div key={i} className="tutor-answer" ref={i===history.length-1?latest:null}>
              <strong dir="auto">{question}</strong>
              <div lang={ar?"ar":"fr"} dir={ar?"rtl":"ltr"}>{reply}</div>
            </div>)}
        </div>}
        <div className="row wrap" role="group" aria-label="Langue de réponse">
          {[false,true].map(value=><Button className="small" key={String(value)} aria-pressed={ar===value}
            tone={ar===value?"primary":"secondary"} disabled={!!pending} onClick={()=>setAr(value)}>
            {value?"العربية الفصحى":"Français"}
          </Button>)}
        </div>
        <textarea dir="auto" rows={2} maxLength={2000} aria-label="Question pour Gemini" disabled={!!pending}
          value={input} onChange={e=>edit(e.target.value)}
          placeholder={ar?(history.length?"ما الذي لم يتضح لك؟":"مثال: متى أستعمل imparfait؟"):(history.length?"Pose une autre question…":"Ex. Quand utiliser l’imparfait ?")}/>
        <div className="row wrap">
          <Button icon="spark" disabled={!!pending||!!apiKey&&!input.trim()&&(!topic||!!history.length)}
            onClick={()=>send(input.trim()||"Explique cette règle pas à pas avec deux exemples de la vie quotidienne.")}>
            {pending?"Réponse en cours…":!apiKey?"Configurer Gemini":input.trim()||!topic||history.length?"Envoyer":"Expliquer la règle"}
          </Button>
          {pending&&<Button tone="ghost" onClick={()=>{active.current?.abort();active.current=null;setPending("");}}>Annuler</Button>}
          {history.length>0&&!input.trim()&&["Explique plus simplement","Donne un autre exemple","Teste-moi"].map(label=>
            <Button key={label} tone="secondary" className="small" disabled={!!pending} onClick={()=>send(label)}>{label}</Button>)}
        </div>
        {error&&<p role="alert">{error}</p>}
        <small>Gemini reçoit la règle, ta question et les 6 derniers échanges. La discussion se termine si tu changes de règle ou quittes cet écran.</small>
      </div>
      {Object.entries(rules).map(([level, titles]) => (
        <details key={level} className="chunk-entry" open={level === "A1"}>
          <summary>{level} · {titles.length} règles</summary>
          <ol>
            {titles.map(title=><li key={title}>
              <button className="text-button" style={{textAlign:"left",width:"100%",minHeight:40}}
                disabled={!!pending} aria-pressed={topic?.title===title} onClick={()=>choose({title,level})}>{title}</button>
            </li>)}
          </ol>
        </details>
      ))}
    </section>
  );
}
