"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {ChunkAction,CorrectedText} from "./ChunkAction";
import {generate} from "../lib/gemini.mjs";
import {conversation} from "../lib/scene-voices.mjs";
import {Button,Arabic,Recorder} from "./ui";

const plan=[
  ["Écouter sans lire","Écoute trois fois. Repère la situation, puis un détail, puis le ton.","استمع ثلاث مرات دون قراءة. ركّز على الموقف، ثم على تفصيل، ثم على النبرة."],
  ["Lire et comprendre","Relis le passage. Vérifie le sens des phrases qui t’ont échappé.","اقرأ النص وافهم معناه، ثم راجع ما فاتك أثناء الاستماع."],
  ["Répéter phrase par phrase","Écoute une phrase, puis répète-la seul avant de passer à la suivante.","استمع إلى كل جملة وكرّرها وحدك قبل الانتقال إلى التالية."],
  ["Ralentir si besoin","À 0,75×, repère les liaisons et les respirations. Tu peux passer cette étape.","استمع ببطء وانتبه إلى وصل الكلمات ومواضع التنفس. هذه الخطوة اختيارية."],
  ["Suivre la voix","Commence un ou deux mots après la voix. Continue sans attendre la fin des phrases.","ابدأ بعد المتحدث بكلمة أو كلمتين، وواصل تقليده دون انتظار نهاية الجملة."],
  ["Reprendre à 1×","Sans lire, suis le débit naturel et les émotions. Si tu perds le fil, reprends au mot suivant.","قلّد الإيقاع والنبرة بالسرعة الطبيعية دون قراءة. إذا فاتتك كلمة، تابع مع التالية."],
  ["Enregistrer et comparer","Mets des écouteurs. Lance le micro, puis « Écouter le modèle ». Compare les deux voix.","ضع سماعات الأذن، وسجّل صوتك مع النموذج ثم قارن بين التسجيلين."],
  ["Raconter sans modèle","Sans texte ni audio, raconte la même idée avec tes mots. Ajoute un détail personnel.","عبّر عن الفكرة بأسلوبك دون نص أو تسجيل، وأضف تفصيلًا من حياتك."],
];
const targets={
  Rythme:"Refais la phrase en respirant aux mêmes endroits.",
  Intonation:"Reproduis la montée ou la descente de la voix en fin de phrase.",
  Liaisons:"Repère deux mots liés et prononce-les d’un seul souffle.",
  Articulation:"Observe tes lèvres dans un miroir. Distingue les sons u et ou.",
  Émotion:"Imite l’intention du récit, le volume de la voix et ses variations.",
  Voyelles:"Isole la syllabe difficile, puis replace-la dans la phrase."
};
function Compare({play,stop,active,onRecording}){
  const [focus,choose]=useState("Rythme"),[takes,save]=useState([]),[recording,record]=useState(null);
  const [rating,rate]=useState(""),[error,warn]=useState("");
  const box=useRef(null);
  useEffect(()=>onRecording(recording!==null),[recording,onRecording]);
  return <div className="stack-sm" ref={box}>
    <label>Mon point de comparaison<select value={focus} onChange={e=>{choose(e.target.value);rate("");}}>
      {Object.keys(targets).map(k=><option key={k}>{k}</option>)}</select></label>
    <p>{targets[focus]}</p>
    {[0,1].map(i=>(i===0||takes[0])&&<div key={i} className="stack-sm">
      <strong>{i?"Deuxième essai":"Premier essai"}</strong>
      <Recorder limit={90} disabled={recording!==null&&recording!==i} onStart={stop}
        onActive={v=>record(prev=>v?i:prev===i?null:prev)}
        onRecorded={()=>{stop();save(prev=>({...prev,[i]:true}));rate("");}}/>

      {takes[i]&&<Button tone="secondary" disabled={active||recording!==null} onClick={()=>{
        warn("");play(()=>{
          const audio=box.current?.querySelectorAll("audio")[i];
          if(audio){audio.currentTime=0;audio.play().catch(()=>warn("Écoute ta prise avec son lecteur."));}
        });
      }}>Modèle puis essai {i+1}</Button>}
    </div>)}
    {error&&<p role="alert">{error}</p>}
    {takes[1]&&<div className="row wrap">{["Plus naturel","Encore difficile"].map(r=>
      <Button key={r} tone={rating===r?"secondary":"ghost"} onClick={()=>rate(r)}>{r}</Button>)}</div>}
    {rating&&<p>{rating==="Plus naturel"?"Garde ce rythme dans ta réponse libre.":"Reviens à 0,75× puis réessaie à 1×. "+targets[focus]}</p>}
    <small>Télécharge les prises à conserver avant de quitter cette étape.</small>
  </div>;
}
export default function GuidedOral({cards,openChunk,scene,level,apiKey,speech,help,switchTo,notes,note,autoPlay,lock}) {
  const turns=useMemo(()=>conversation(scene.text,scene.mode||"dialogue")
    .map(t=>scene.voice===1?{...t,role:1}:t),[scene.text,scene.mode,scene.voice]);
  const lines=useMemo(()=>turns.flatMap(({text,role})=>
    text.split(/(?<=[.!?…])\s+|\n+/u).map(s=>({role,text:s.trim()})).filter(t=>t.text)),[turns]);
  const key="shadowPlan-"+level+"-"+scene.id;
  const saved=scene.id!=="pdf"&&notes[key]?.source===scene.text?notes[key]:null;
  const [stage,setStage]=useState(saved?.stage||0), [pos,select]=useState(saved?.pos||0);
  const [listens,count]=useState(saved?.listens||0),[played,mark]=useState(false);
  const [ar,translate]=useState(scene.translationAr||saved?.ar||"");
  const [busy,wait]=useState(false),[error,fail]=useState("");
  const [recording,record]=useState(false),[seconds,duration]=useState(0);
  const [slow,change]=useState(true);
  const root=useRef(null),request=useRef(null);
  const solo=stage===2, active=!!speech.playing;
  const [title,tip,arabic]=plan[stage];
  const rate=stage===3||stage===4&&slow?0.75:1;
  const text=turns.map(t=>t.text).join("\n");
  function save(changes){
    if(scene.id!=="pdf")note(key,{source:scene.text,stage,pos,listens,ar,...changes});
  }
  function stop(){
    speech.stop();
    root.current?.querySelectorAll("audio").forEach(a=>{if(!a.paused)a.pause();});
  }
  useEffect(()=>{lock(recording);return ()=>lock(false);},[recording,lock]);
  useEffect(()=>()=>{request.current?.abort();speech.stop();},[speech.stop]);
  function play(after){
    stop();
    const spoken=solo?[lines[pos]]:turns;
    const total=stage===0?Math.max(1,3-listens):1;
    speech.speak(solo?lines[pos].text:text,{
      turns:spoken,direction:scene.direction??scene.title,rate,repeat:total,
      onDuration:solo?undefined:duration,
      onPass:n=>{
        if(stage!==0)return;
        const done=Math.min(3,listens+n);
        count(done);save({listens:done});
      },
      onEnd:()=>{mark(true);after?.();}
    });
  }
  useEffect(()=>{if(autoPlay)play();},[]);
  function go(i,index=0){
    stop();mark(false);setStage(i);select(index);fail("");
    if(stage===3&&i===4)change(played);
    if(!i&&stage===7)count(0);
    save({stage:i,pos:index,listens:!i&&stage===7?0:listens});
    root.current?.scrollIntoView?.({block:"start"});
  }
  async function meaning(){
    wait(true);fail("");
    const controller=new AbortController();
    request.current=controller;
    try{
      const {translationAr}=await generate(apiKey,"shadowMeaning",{text},null,controller.signal);
      if(!controller.signal.aborted){translate(translationAr);save({ar:translationAr});}
    }catch(e){if(!controller.signal.aborted)fail(e.message);}
    finally{if(!controller.signal.aborted)wait(false);}
  }
  const more=solo&&pos<lines.length-1;
  const ready=stage===0?listens>=3:[2,4,5].includes(stage)?played:true;
  return <section ref={root} className="oral-session guided-oral stack-sm" onPlayCapture={e=>{
    speech.stop();
    root.current.querySelectorAll("audio").forEach(a=>{if(a!==e.target&&!a.paused)a.pause();});
  }}>
    <div className="routine-heading">
      <strong>Étape {stage+1} / 8</strong>
      <small>{stage===0?listens+" / 3 écoutes":solo?"Phrase "+(pos+1)+" / "+lines.length:"Shadowing"}</small>
    </div>
    <progress value={stage+1} max={8} aria-label="Étape du parcours"/>
    <h2>{title}</h2>
    {stage!==0&&<><p>{tip}</p>{help&&<Arabic>{arabic}</Arabic>}</>}
    {(stage===1||stage===4)&&<div className="shadow-script" lang="fr">{stage===1?
      <CorrectedText text={text} cards={cards} openChunk={openChunk} deck="Écoute"/>:text}</div>}
    {stage===1&&(ar?<details><summary>Voir le sens en arabe</summary><Arabic>{ar}</Arabic></details>:
      <Button tone="secondary" disabled={busy||!apiKey} onClick={meaning}>{busy?"Traduction…":"Traduire en arabe"}</Button>)}
    {solo&&<div className="oral-line" lang="fr">{lines[pos].text}</div>}
    {solo&&<ChunkAction text={lines[pos].text} deck="Écoute" cards={cards} openChunk={openChunk}/>}
    {stage===4&&<div className="row wrap">{[true,false].map(v=>
      <Button className="small" key={String(v)} tone={slow===v?"primary":"secondary"} aria-pressed={slow===v}
        onClick={()=>{stop();change(v);mark(false);}}>{v?"0,75×":"1×"}</Button>)}</div>}
    {stage<7&&<>
      <Button icon={active?"stop":"volume"} onClick={()=>active?stop():play()}>
        {active?"Arrêter":stage===0&&listens<3?(listens?"Reprendre l’écoute":"Écouter 3 fois"):
          solo?"Écouter la phrase":stage===3?"Écouter à 0,75×":stage===6?"Écouter le modèle":played||stage===0?"Réécouter":"Écouter"}
      </Button>
      <small role="status">{speech.loading?"Préparation audio…":(seconds?seconds+" s · ":"")+"Gemini · "+(rate===1?"1×":"0,75×")}</small>
      {(speech.error||error)&&<p role="alert">{speech.error||error}</p>}
    </>}
    {stage===0&&<><p>{tip}</p>{help&&<Arabic>{arabic}</Arabic>}</>}
    {stage===6&&<Compare play={play} stop={stop} active={active} onRecording={record}/>}
    {stage===7&&<Recorder limit={90} onStart={stop} onActive={record}/>}
    <div className="shadow-actions">
      {stage>0&&<Button tone="ghost" disabled={recording||busy} onClick={()=>solo&&pos?go(2,pos-1):go(stage-1,stage===3?lines.length-1:0)}>Retour</Button>}
      {stage<7?<Button tone={ready?"primary":"secondary"} disabled={!ready||active||recording||busy}
        onClick={()=>more?go(2,pos+1):go(stage+1)}>
        {more?"Phrase suivante":stage===3&&!played?"Passer à l’imitation":stage===6?"Raconter sans modèle":"Continuer"}
      </Button>:<Button disabled={recording} onClick={()=>switchTo("chunks")}>Passer à Mes chunks</Button>}
    </div>
    {stage===7&&<Button tone="ghost" disabled={recording} onClick={()=>go(0)}>Recommencer le parcours</Button>}
  </section>;
}
