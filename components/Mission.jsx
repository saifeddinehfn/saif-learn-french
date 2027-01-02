"use client";
import {useEffect,useRef,useState} from "react";
import {Button,Icon,Recorder} from "./ui";
import {generate} from "../lib/gemini.mjs";
import {missions,localCues,readScores,nextMission,parseVerdict} from "../lib/missions.mjs";
import s from "./Missions.module.css";

const store="saif-mission-bests-v1";
function load(){
  try{return readScores(localStorage.getItem(store));}catch{return {};}
}
function Turn({mission,step,previous,speech,apiKey,advance,locked,lock}){
  const turn=mission.turns[step];
  const line=previous?.response||turn.line;
  const [clip,setClip]=useState(null),[text,write]=useState(""),[keyboard,type]=useState(false);
  const [report,show]=useState(null),[help,hint]=useState(false),[error,fail]=useState("");
  const [busy,wait]=useState(false),[recording,record]=useState(false);
  const request=useRef(null);
  const [tried,mark]=useState(false);
  useEffect(()=>()=>request.current?.abort(),[]);
  useEffect(()=>{lock(busy||recording);},[busy,recording,lock]);
  function clear(){show(null);fail("");}
  async function submit(){
    if(busy||recording)return;
    speech.stop();clear();
    const phrase=text.trim();
    if(!apiKey){
      const count=localCues(turn,phrase);
      if(count!==2)mark(true);
      show({passed:count===2,heardFr:phrase,cueAr:count===2?"لقيت جوج علامات فالجملة. قارن المعنى مع المثال.":"باقي شي كلمة مفتاح. جرّب تعبر بطريقة أخرى.",local:true,count});
      return;
    }
    const controller=new AbortController();
    request.current=controller;wait(true);
    try{
      const context={scene:mission.title,question:line,consigne:turn.task,
        previous:previous?.heardFr,next:mission.turns[step+1]?.line,
        ...(keyboard?{text:phrase}:{})};
      const data=await generate(apiKey,"mission",context,keyboard?null:clip.blob,controller.signal);
      if(controller.signal.aborted)return;
      const passed=parseVerdict(data);
      if(!passed)mark(true);
      show({...data,passed,response:data.partnerFr});
    }catch(e){if(!controller.signal.aborted)fail(e.message);}
    finally{if(!controller.signal.aborted)wait(false);}
  }
  const passed=report?.passed;
  const canSend=keyboard||!apiKey?!!text.trim():!!clip;
  return <div className={s.body}>
    <div className={s.partner}>
      <small>{step===1?"Imprévu":step===2?"Dernière étape":"Ton interlocuteur"}</small>
      <p>{line}</p>
      <Button icon={speech.playing?"stop":"volume"} disabled={locked} tone="secondary" onClick={()=>speech.playing?speech.stop():speech.speak(line,{chunk:true})}>{speech.playing?"Arrêter":"Écouter"}</Button>
      {speech.error&&<small role="alert">{speech.error}</small>}
    </div>
    <strong lang="ar" dir="rtl" className={s.goal}>{turn.task}</strong>
    {!passed&&<>
      {!keyboard&&<Recorder compact onStart={()=>{speech.stop();setClip(null);clear();}} onRecorded={setClip} disabled={busy} onActive={record}/>}
      {apiKey&&<button className="text-button" disabled={locked} onClick={()=>{clear();type(!keyboard);}}>{keyboard?"Utiliser le micro":"Répondre au clavier"}</button>}
      {(keyboard||!apiKey)&&<label>{apiKey?"Ta réponse en français":"Dis ta réponse, puis écris-la pour vérifier deux mots-clés."}
        <textarea rows={2} maxLength={450} value={text} disabled={locked} onChange={e=>{clear();write(e.target.value);}} placeholder="En français…"/>
      </label>}
      {apiKey?<small>Vérifier envoie {keyboard?"ton texte":"ta prise"} et le contexte à Gemini avec ta clé. Une demande par essai.</small>:
        <small>Mode local · repérage de mots, sans analyse du son. Active Gemini pour jouer directement avec ta voix.</small>}
      {busy?<Button tone="secondary" onClick={()=>{request.current?.abort();wait(false);}}>Annuler l’analyse</Button>:
        !report&&<Button disabled={!canSend||locked} onClick={submit}>{apiKey?"Vérifier ma réponse":"Vérifier les mots-clés"}</Button>}
    </>}
    {error&&<small role="alert">{error}</small>}
    {report&&<div className={s.result} data-ok={!!passed} role="status">
      <strong>{report.local?report.count+" / 2 repères trouvés":passed?"Objectif atteint":"Essaie encore"}</strong>
      <p>{report.heardFr}</p><p lang="ar" dir="rtl">{report.cueAr}</p>
      {passed&&report.naturalFr&&<p>{report.naturalFr}</p>}
    </div>}
    {!passed&&report?.response&&<p>{report.response}</p>}
    {!passed&&report&&<Button onClick={()=>{clear();mark(true);setClip(null);}}>Refaire ma réponse</Button>}
    {!passed&&!help&&<button className="text-button" disabled={locked} onClick={()=>hint(true)}>Je bloque · voir un exemple</button>}
    {help&&<p className={s.line}>{turn.example}</p>}
    {(passed||help)&&<Button disabled={locked} onClick={()=>{
      speech.stop();advance({won:!!passed&&!help&&!tried,heardFr:passed?report.heardFr:turn.example,response:report?.response||""});
    }}>{step===2?"Voir le résultat":passed?"Continuer le dialogue":"Continuer avec le modèle"}</Button>}
  </div>;
}
export default function Mission({apiKey,speech,studio}){
  const [scores,save]=useState(load),[m,select]=useState(()=>nextMission(scores));
  const [answers,set]=useState([]),[locked,lock]=useState(false),[warning,warn]=useState(false),[round,reset]=useState(0);
  const step=answers.length, score=answers.filter(a=>a.won).length;
  function choose(next){
    speech.stop();select(next);set([]);reset(n=>n+1);window.scrollTo(0,0);
  }
  function advance(item){
    const next=[...answers,item];
    set(next);
    if(next.length!==3)return;
    const best={...scores,[m.id]:Math.max(scores[m.id]||0,next.filter(a=>a.won).length)};
    save(best);
    try{localStorage.setItem(store,JSON.stringify(best));}catch{warn(true);}
  }
  return <div className={s.wrap}>
    <div className={s.title}><h1>Parler</h1><span>Record · {scores[m.id]||0} / 3</span></div>
    <section className={s.card} aria-label="Mission orale">
      <div className={s.banner+" "+s.dark}>
        <div className={s.title}><strong><Icon name="target"/>{m.theme}</strong><b>{Math.min(step+1,3)} / 3</b></div>
        <h2>{m.title}</h2><p dir="rtl" lang="ar">{m.goal}</p>
        <div className={s.track}>{m.turns.map((t,i)=><i key={t.task} data-state={i<step?answers[i].won?"win":"retry":i===step?"now":""}/>)}</div>
        <small>Un point par réponse validée du premier coup sans modèle.</small>
      </div>
      {step<3?<Turn key={round+"-"+step} mission={m} previous={answers.at(-1)} {...{apiKey,speech,advance,step,locked,lock}}/>:
        <div className={s.body}>
          <h2>{score===3?"Mission réussie !":"Mission terminée"} · {score} / 3</h2>
          {answers[2].response&&<p>{answers[2].response}</p>}
          {!apiKey&&<small>Score local sur les mots-clés uniquement.</small>}
          {answers.map((item,i)=><div key={i} className={s.result} data-ok={item.won}><strong>{item.won?"✓":"À reprendre"} · {i+1}</strong>
            <p>{item.heardFr}</p>{!item.won&&<small>{m.turns[i].example}</small>}</div>)}
          <Button icon="repeat" onClick={()=>choose(m)}>Rejouer sans aide</Button>
          <Button tone="secondary" onClick={()=>choose(nextMission(scores,m.id))}>Mission suivante</Button>
          {warning&&<small>Record non enregistré sur cet appareil.</small>}
        </div>}
    </section>
    <details className={s.menu}><summary>Changer de mission · {missions.length} situations</summary>
      {missions.map(option=><button key={option.id} disabled={locked} onClick={e=>{e.currentTarget.closest("details").open=false;choose(option);}}>
        {option.title}<span>{option.id in scores?scores[option.id]+"/3":"Nouveau"}</span></button>)}
    </details>
    <button className={s.shortcut} disabled={locked} onClick={()=>{speech.stop();studio();}}><Icon name="mic"/>Studio libre · débat et réflexe<Icon name="chevron"/></button>
  </div>;
}
