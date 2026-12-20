"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {conversation,voiceClips,clipTurns} from "../lib/scene-voices.mjs";
import {Button,Arabic,Recorder} from "./ui";

const listening=[
  ["Comprendre sans lire","À partir du titre, imagine la situation. Écoute toute la scène puis identifie le but de la conversation.","توقّع ما سيحدث من العنوان، ثم استمع من دون نص وحدّد الفكرة العامة."],
  ["Repérer un détail","Lis la question, puis réécoute sans texte. Repère les mots qui justifient ta réponse.","اقرأ السؤال ثم استمع مجددًا بحثًا عن الكلمات التي تدلّ على الإجابة."],
  ["Vérifier avec le texte","Suis le texte français pendant l’écoute. Sélectionne le passage que tu n’avais pas reconnu.","تابع النص الفرنسي أثناء الاستماع، واختر المقطع الذي لم تتعرّف إليه."],
  ["Retrouver les mots","Écoute seulement ce passage sans le lire. Écris ce que tu entends, puis compare.","استمع إلى المقطع وحده واكتب ما تسمعه ثم قارنه بالنص."],
  ["Comprendre à nouveau","Dernière écoute à vitesse normale, sans texte. Reformule l’idée et un détail de mémoire.","استمع بالسرعة العادية من دون نص ثم اذكر الفكرة وتفصيلًا من الذاكرة."],
  ["Raconter trois fois","Raconte la même scène trois fois en moins de temps. Garde les idées importantes, sans précipiter les mots.","أعِد سرد القصة ثلاث مرات في وقت يتناقص تدريجيًا، وحافظ على وضوح الكلام."]
];
const imitation=[
  ["Écouter et répéter","Écoute un groupe de mots. Pendant chaque silence, répète avec les mêmes pauses.","استمع إلى مجموعة من الكلمات ثم كرّرها أثناء الصمت مع مراعاة مواضع الوقف."],
  ["Imiter avec le texte","Suis les mots du regard et commence un ou deux mots après la voix. Continue pendant qu’elle parle.","تابع النص وابدأ بعد المتحدّث بكلمة أو كلمتين وواصل الكلام معه."],
  ["Imiter sans lire","Garde le même décalage à vitesse normale. Si tu rates un mot, rejoins la voix au suivant.","قلّد الصوت من دون قراءة بالسرعة العادية. إذا فاتتك كلمة فتابع مع الكلمة التالية."],
  ["Reproduire l’intonation","Écoute la fin de la phrase. Copie le ton, puis redis-la avec l’émotion proposée.","انتبه إلى نغمة نهاية الجملة. قلّدها ثم كرّرها بالإحساس المقترح."],
  ["Comparer et réessayer","Mets des écouteurs. Lance le micro puis le modèle. Arrête le micro, compare et refais une prise en corrigeant un seul point.","ضع سمّاعات الأذن. شغّل الميكروفون ثم النموذج. قارن التسجيلين وركّز على نقطة واحدة في المحاولة الثانية."],
  ["Répondre spontanément","Réemploie l’expression dans ta vie. Change un détail, puis réponds à nouveau sans imiter.","استخدم التعبير في موقف من حياتك. غيّر تفصيلًا ثم أجب مجددًا بأسلوبك."]
];
const targets={
  Rythme:"Refais la phrase en respirant aux mêmes endroits.",
  Intonation:"Reproduis la montée ou la descente de la voix en fin de phrase.",
  Liaisons:"Repère deux mots liés et prononce-les d’un seul souffle.",
  Voyelles:"Isole la syllabe difficile, puis replace-la dans la phrase."
};
function Compare({play,stop,active}){
  const [focus,choose]=useState("Rythme"),[takes,save]=useState([]),[recording,record]=useState(null);
  const [rating,rate]=useState(""),[error,warn]=useState("");
  const box=useRef(null);
  return <div className="stack-sm" ref={box}>
    <label>Mon point de comparaison<select value={focus} onChange={e=>{choose(e.target.value);rate("");}}>
      {Object.keys(targets).map(k=><option key={k}>{k}</option>)}</select></label>
    <p>{targets[focus]}</p>
    {[0,1].map(i=>(i===0||takes[0])&&<div key={i} className="stack-sm">
      <strong>{i?"Deuxième essai":"Premier essai"}</strong>
      <Recorder limit={60} disabled={recording!==null&&recording!==i} onStart={stop}
        onActive={v=>record(prev=>v?i:prev===i?null:prev)}
        onRecorded={()=>{stop();save(prev=>({...prev,[i]:true}));rate("");}}/>
      {recording===i&&<Button disabled={active} onClick={()=>play()}>Lancer le modèle au micro</Button>}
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
    {rating&&<p>{rating==="Plus naturel"?"Garde ce rythme dans ta réponse libre.":"Reviens à 0,8× puis réessaie à 1×. "+targets[focus]}</p>}
    <small>Télécharge les prises à conserver avant de quitter cette étape.</small>
  </div>;
}
export default function GuidedOral({scene,level,shadow,apiKey,speech,help,switchTo,notes,note,Check,Dictation,Retell}){
  const plan=shadow?imitation:listening;
  const turns=useMemo(()=>conversation(scene.text,scene.mode||"dialogue"),[scene.text,scene.mode]);
  const clips=useMemo(()=>voiceClips(turns,level),[turns,level]);
  const key="clip-"+level+"-"+scene.id;
  const [pos,select]=useState(()=>scene.id==="pdf"?0:Math.max(0,Math.min(Number(notes[key])||0,clips.length-1)));
  const [stage,move]=useState(0),[heard,count]=useState(0),[pause,echo]=useState(false);
  const [speed,rate]=useState(shadow ? 0.8 : 1),[device,local]=useState(scene.id==="pdf");
  const [guess,predict]=useState(""),[answers,write]=useState({}),[confidence,mark]=useState({});
  const [mood,change]=useState("Surprise"),[review,reveal]=useState(false);
  const root=useRef(null),timer=useRef(null),version=useRef(0);
  const natural=apiKey&&!device;
  const segment=shadow||stage===3;
  const spoken=segment?clipTurns(clips,pos,1):turns;
  const text=spoken.map(t=>t.text).join("\n");
  const active=!!speech.playing||pause;
  const [title,tip,ar]=plan[stage];
  function stop(){
    version.current++;clearTimeout(timer.current);echo(false);speech.stop();
    root.current?.querySelectorAll("audio").forEach(a=>{if(!a.paused)a.pause();});
  }
  useEffect(()=>()=>{version.current++;clearTimeout(timer.current);speech.stop();},[speech.stop]);
  function play(after){
    stop();
    const id=version.current;
    let n=0;
    function run(){
      if(id!==version.current)return;
      echo(false);
      speech.speak(text,{rate:speed,natural:!!natural,turns:natural?spoken:undefined,onEnd:()=>{
        if(id!==version.current)return;
        count(v=>v+1);n++;
        if(shadow&&stage===0){
          echo(true);
          timer.current=setTimeout(()=>{if(id===version.current){if(n<3)run();else echo(false);}},
            Math.max(2000,Math.round(text.split(/\s+/).length*500/speed)+650));
        }else after?.();
      }});
    }
    run();
  }
  function go(i){
    stop();move(i);count(0);reveal(false);rate(shadow&&i<=1 ? 0.8 : 1);
    root.current?.scrollIntoView?.({block:"start"});
  }
  function pick(i){
    if(shadow||stage!==2){stop();count(0);}
    select(i);
    if(scene.id!=="pdf")note(key,String(i));
  }
  const question=scene.checks?.[stage];
  const canAdvance=stage===5||heard>0;
  return <section className="oral-session routine-stack guided-oral" ref={root} onPlayCapture={e=>{
    speech.stop();version.current++;clearTimeout(timer.current);echo(false);
    root.current.querySelectorAll("audio").forEach(a=>{if(a!==e.target&&!a.paused)a.pause();});
  }}>
    <div className="stack-sm">
      <div className="routine-heading wrap"><strong>Étape {stage+1} / {plan.length}</strong>
        <small>{shadow?"Imitation guidée":"Écoute active"}{heard?" · "+heard+" écoute"+(heard>1?"s":""):""}</small></div>
      <progress value={stage+1} max={plan.length} aria-label="Étape du parcours"/>
      <h2>{title}</h2><p>{tip}</p>{help&&<Arabic>{ar}</Arabic>}
    </div>
    {!shadow&&stage===0&&<label>Mon hypothèse<input value={guess} onChange={e=>predict(e.target.value)} maxLength={250} placeholder="Je pense que…"/></label>}
    {!shadow&&stage===1&&question&&<strong>{question[0]}</strong>}
    {shadow&&stage===3&&<label>Émotion<select value={mood} onChange={e=>change(e.target.value)}>{["Surprise","Joie","Doute","Agacement"].map(m=><option key={m}>{m}</option>)}</select></label>}
    {segment&&stage!==5&&<div className="routine-heading wrap">
      <Button className="small" tone="ghost" disabled={!pos} onClick={()=>pick(pos-1)}>← Avant</Button>
      <strong>Extrait {pos+1} / {clips.length}</strong>
      <Button className="small" tone="ghost" disabled={pos===clips.length-1} onClick={()=>pick(pos+1)}>Après →</Button>
    </div>}
    {shadow&&stage===1&&<div className="oral-line">{text}</div>}
    {stage<5&&<>
      <div className="row wrap">
        <Button icon={active?"stop":"volume"} onClick={()=>active?stop():play()}>
          {active?"Arrêter":shadow&&stage===0?"Écho ×3 avec pauses":heard?"Réécouter":"Écouter"}</Button>
        <label>Vitesse<select value={speed} onChange={e=>{stop();rate(+e.target.value);}}>
          {[.65,.8,.9,1,1.1].map(v=><option key={v} value={v}>{v}×</option>)}</select></label>
        {apiKey&&<label>Voix<select value={device?"device":"gemini"} onChange={e=>{stop();local(e.target.value==="device");}}>
          <option value="device">Appareil</option><option value="gemini">Gemini · quota</option></select></label>}
      </div>
      {speech.error?<p role="alert">{speech.error}</p>:<span role="status">{pause?"À toi · répète maintenant":speech.loading?"Préparation audio…":""}</span>}
    </>}
    {!shadow&&stage<=1&&heard>0&&(question?<Check key={stage} data={question} seed={text.length+stage}/>:
      <label>{stage?"Quel détail as-tu entendu ?":"Quelle est l’idée principale ?"}<textarea value={answers[stage]||""} onChange={e=>write({...answers,[stage]:e.target.value})}/></label>)}
    {!shadow&&(stage===0||stage===4)&&heard>0&&<div className="stack-sm"><strong>Qu’as-tu compris ?</strong>
      <div className="row wrap">{["Quelques mots","L’essentiel","Les détails"].map(x=>
        <Button key={x} tone={confidence[stage]===x?"secondary":"ghost"} aria-pressed={confidence[stage]===x} onClick={()=>mark({...confidence,[stage]:x})}>{x}</Button>)}</div>
      {stage===4&&<>
        <label>Mon résumé sans lire<textarea value={answers[4]||""} onChange={e=>write({...answers,4:e.target.value})}/></label>
        <Button tone="secondary" onClick={()=>reveal(!review)}>{review?"Masquer le bilan":"Vérifier ma compréhension"}</Button>
        {review&&<div className="oral-coach stack-sm">
          {guess&&<p>Mon hypothèse · {guess}</p>}
          {confidence[0]&&confidence[4]&&<strong>{confidence[0]} → {confidence[4]}</strong>}
          {scene.checks?.map(([q,a])=><p key={q}>{q} {a}</p>)}
          <p>{text}</p>
        </div>}
      </>}
    </div>}
    {!shadow&&stage===2&&<div className="guided-text" lang="fr">
      {clips.map((c,i)=><button key={i} aria-pressed={i===pos} onClick={()=>pick(i)}>{c.text}</button>)}
    </div>}
    {!shadow&&stage===3&&<Dictation key={pos} target={text}/>}
    {shadow&&stage===4&&<Compare key={pos} play={play} stop={stop} active={active}/>}
    {stage===5&&<><strong>{scene.task}</strong>{shadow?<Recorder limit={60} onStart={stop}/>:<Retell level={level} stop={stop}/>}</>}
    <div className="row wrap">
      {stage>0&&<Button tone="ghost" onClick={()=>go(stage-1)}>Retour</Button>}
      {stage<5?<Button disabled={!canAdvance||active} onClick={()=>go(stage+1)}>Suite · {plan[stage+1][0]}</Button>:
        <Button onClick={()=>switchTo(shadow?"chunks":"shadow")}>{shadow?"Passer à Mes chunks":"Imiter cette scène"}</Button>}
    </div>
  </section>;
}
