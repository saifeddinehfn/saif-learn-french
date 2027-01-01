"use client";
import {useEffect,useRef,useState} from "react";
import {Button,Icon,Recorder} from "./ui";
import {scenes,choices,suggest,grade,restorePractice} from "../lib/essentials.mjs";
import {generate} from "../lib/gemini.mjs";
import styles from "./Essentials.module.css";

const rescue=[
  ["طلب التكرار","Tu peux répéter, s’il te plaît ?"],
  ["طلب توضيح","Ça veut dire quoi, exactement ?"],
  ["طلب مثال","Tu peux me donner un exemple ?"],
  ["باش تتأكّد","Si j’ai bien compris, tu veux dire que…"],
  ["باش تربح شوية الوقت","Attends, je cherche mes mots."],
  ["إلى ما عرفتيش الكلمة","Comment on dit ça en français ?"],
  ["باش تصلّح الهضرة","Ce que je voulais dire, c’est que…"],
  ["باش تكمّل الحوار","Et toi, qu’est-ce que tu en penses ?"]
];
const key="saif-speaking-scenes-1";
const labels=["Comprendre","Répondre","Relancer","Improviser"];
const groups=[...new Set(scenes.map(s=>s.group))];
function load(){
  try{return restorePractice(localStorage.getItem(key));}catch{return {};}
}
function TrySpeaking({apiKey,context,stop,setRecording}){
  const [clip,setClip]=useState(null),[result,show]=useState(null);
  const [busy,wait]=useState(false),[error,report]=useState("");
  const controller=useRef(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  async function coach(){
    if(!clip||busy)return;
    const request=new AbortController();
    controller.current=request;
    wait(true);report("");
    try{
      const feedback=await generate(apiKey,"sceneFeedback",context,clip.blob,request.signal);
      if(request.signal.aborted)return;
      if(/\[(inaudible|silence)\]/i.test(feedback.heardFr))throw Error("Voix peu audible. Essaie une nouvelle prise.");
      show(feedback);
    }catch(e){if(!request.signal.aborted)report(e.message);}
    finally{if(!request.signal.aborted)wait(false);}
  }
  return <>
    <Recorder compact onStart={()=>{stop();setClip(null);show(null);report("");}}
      disabled={busy} onActive={setRecording} onRecorded={setClip}/>
    {clip&&apiKey&&!result&&<>
      <small>Facultatif · le conseil envoie ta prise et la consigne à Gemini avec ta clé.</small>
      <Button disabled={busy} tone="secondary" onClick={coach}>{busy?"Écoute en cours…":"Un conseil avec Gemini"}</Button>
    </>}
    {error&&<small role="alert">{error}</small>}
    {result&&<div className={styles.model}>
      <small>Gemini a entendu</small><p>{result.heardFr}</p>
      <p dir="rtl" lang="ar">{result.cueAr}</p>
      <details><summary>Après ton nouvel essai · voir une formulation</summary><p>{result.naturalFr}</p></details>
    </div>}
  </>;
}

function Exchange({apiKey,scene:s,day,log,speech,done,change,recording,setRecording,go,help}){
  const [step,setStep]=useState(0),[heard,listen]=useState(false),[script,reveal]=useState(false);
  const [wrong,miss]=useState([]),[hint,showHint]=useState(false),[example,showExample]=useState(false);
  const [support,used]=useState(false);
  const [again,retry]=useState(0);
  const box=useRef(null);
  const prompt=step===2?s.follow:s.line;
  const model=step===2?s.answer:s.reply;
  const busy=!!speech.playing;
  function stop(){
    speech.stop();
    box.current?.querySelectorAll("audio").forEach(el=>{if(!el.paused)el.pause();});
  }
  function say(text,rate=1){
    stop();
    if(text===prompt)listen(true);
    speech.speak(text,{id:"scene:"+s.id+":"+step,chunk:true,rate});
  }
  function next(n){
    stop();setStep(n);showHint(false);showExample(false);listen(n===1);reveal(false);
    if(n===0){miss([]);used(false);retry(v=>v+1);}
  }
  function answer(value){
    if(value===s.options[0])next(1);
    else {miss([...wrong,value]);used(true);}
  }
  return <section ref={box} className={styles.stage} aria-label="Conversation guidée">
    <header className={styles.cover}>
      <div className={styles.tag}><Icon name="chat" size={18}/>{s.group}</div>
      <h1>{s.title}</h1>
      <div className={styles.steps}>{labels.map((name,i)=>
        <span key={name} aria-current={i===step?"step":undefined} data-done={i<step}>{name}</span>)}</div>
    </header>
    <div className={styles.body}>
      {step<5&&<h2 aria-live="polite">{["Qu’est-ce que tu as compris ?","À toi de répondre","La conversation continue","Dis-le à ta façon","Comment ça s’est passé ?"][step]}</h2>}
      {step<3&&<>
        {step===0&&!heard&&<p>Écoute sans lire, puis choisis le sens en darija.</p>}
        <div className="row wrap">
          {busy?<Button icon="stop" onClick={stop}>{speech.loading?"Annuler l’audio":"Arrêter"}</Button>:
            <Button disabled={recording} icon="headphones" tone={heard?"secondary":"primary"} onClick={()=>say(prompt)}>{heard?"Réécouter":"Écouter la réplique"}</Button>}
          <Button disabled={recording||busy} tone="secondary" onClick={()=>say(prompt,.76)}>Au ralenti</Button>
          <Button tone="ghost" disabled={recording} onClick={()=>{reveal(!script);listen(true);if(!script&&step!==1)used(true);}}>{script?"Cacher le texte":"Lire la réplique"}</Button>
        </div>
        {speech.error&&<small role="status">{speech.error}</small>}
        {script&&<p className={styles.quote}>{prompt}</p>}
      </>}
      {step===0&&heard&&<div className={styles.answers}>
        {choices(s,(log[s.id]?.count||0)+again).map(value=>
          <button key={value} lang="ar" dir="rtl" disabled={wrong.includes(value)} onClick={()=>answer(value)}>{value}</button>)}
        {wrong.length>0&&<span role="status" lang="ar" dir="rtl">جرّب تسمع بشوية وركّز على الكلمات اللي كتميّز الجواب.</span>}
      </div>}
      {(step===1||step===2&&heard)&&<>
        <p className={styles.goal} lang="ar" dir="rtl">{step===1?s.goal:s.second}</p>
        {step===1&&!hint&&!example&&<button className="text-button" onClick={()=>{showHint(true);used(true);}}>Un indice</button>}
        {hint&&!example&&<strong>{s.hint}</strong>}
      </>}
      {step===3&&<><p className={styles.quote}>{s.variation}</p>
        {help&&<span dir="rtl" lang="ar">بدّل التفاصيل وجاوب من راسك بلا ما تقرا المثال.</span>}</>}
      {(step===1||step===2&&heard||step===3)&&<>
        <p>Réponds à voix haute. Si tu veux te réécouter, enregistre-toi.</p>
        <TrySpeaking key={step+"-"+again} {...{stop,apiKey,setRecording}}
          context={{situation:s.title,question:step===3?s.line:prompt,consigne:step===1?s.goal:step===2?s.second:s.variation}}/>
        {step<3&&!example&&<Button disabled={recording} onClick={()=>{stop();showExample(true);}}>Comparer avec un exemple</Button>}
        {step<3&&example&&<>
          <div className={styles.model}><small>Une réponse possible</small><p>{model}</p>
            <Button tone="secondary" icon="volume" disabled={recording||busy} onClick={()=>say(model)}>Écouter la réponse</Button>
          </div>
          <p>Redis la phrase sans lire, avec tes propres mots.</p>
          <div className="row wrap"><Button disabled={recording} onClick={()=>next(step+1)}>{step===1?"Passer à la suite":"Changer de situation"}</Button>
          <Button tone="secondary" disabled={recording} onClick={()=>{stop();showExample(false);showHint(false);used(true);}}>Réessayer sans modèle</Button></div>
        </>}
        {step===3&&<Button disabled={recording} onClick={()=>next(4)}>J’ai répondu</Button>}
      </>}
      {step===4&&<>
        <p>{support?"Tu as utilisé une aide. Tu peux refaire ce dialogue sans indices.":"As-tu pu répondre sans chercher tes mots ?"}</p>
        <div className="row wrap">
          <Button onClick={()=>{done(s,false);next(5);}}>À l’aise</Button>
          <Button tone="secondary" onClick={()=>{done(s,true);next(5);}}>À retravailler</Button>
        </div>
      </>}
      {step===5&&<>
        <h2>{log[s.id]?.retry?"À reprendre":"Dialogue terminé"}</h2>
        <p>{log[s.id]?.retry?"Cette scène sera prioritaire dès demain.":"Tu peux t’arrêter ici ou passer à un autre dialogue."}</p>
        <div className="row wrap"><Button onClick={()=>next(0)} tone="secondary" icon="repeat">Refaire ce dialogue</Button>
          <Button onClick={()=>change(suggest(log,day,s.id))}>Scène suivante</Button>
          <Button tone="ghost" onClick={()=>go("speaking")}>Parler librement</Button></div>
      </>}
    </div>
  </section>;
}

export default function Essentials({apiKey,date,speech,go,help}){
  const day=Math.floor(Date.parse(date)/86400000);
  const [log,save]=useState(load);
  const [scene,select]=useState(()=>suggest(log,day));
  const [recording,setRecording]=useState(false);
  const [warning,warn]=useState(false);
  const menu=useRef(null);
  function change(next){
    if(recording)return;
    speech.stop();
    menu.current.open=false;
    select(next);
    window.scrollTo(0,0);
  }
  function done(s,retry){
    const updated=grade(log,s.id,day,retry);
    save(updated);
    try{localStorage.setItem(key,JSON.stringify(updated));warn(false);}catch{warn(true);}
  }
  return <div className={styles.shell}>
    <div className={styles.bar}>
      <span className="eyebrow">L’essentiel{log[scene.id]?.retry?" · À revoir":""}</span>
      <details ref={menu}><summary>Choisir une scène</summary>
        <div className={styles.list}>
          {groups.map(group=><div key={group}><strong>{group}</strong>
            {scenes.filter(s=>s.group===group).map(s=>
              <button key={s.id} disabled={recording} aria-pressed={s===scene} onClick={()=>change(s)}>{s.title}
                {log[s.id]&&<small>{log[s.id].retry?"À revoir":"Pratiqué"}</small>}</button>)}</div>)}
        </div>
      </details>
    </div>
    <Exchange key={scene.id} {...{apiKey,scene,log,day,speech,change,done,recording,setRecording,go,help}}/>
    <details className={styles.rescue}>
      <summary>Quand je bloque · 8 phrases utiles</summary>
      {rescue.map(([ar,fr])=><button key={fr} disabled={recording} onClick={()=>{
        if(speech.playing===fr)speech.stop();else speech.speak(fr,{chunk:true});
      }}><Icon name={speech.playing===fr?"stop":"volume"}/><span><small lang="ar" dir="rtl">{ar}</small>{fr}</span></button>)}
    </details>
    {warning&&<small role="alert">Suivi indisponible après fermeture de ce navigateur.</small>}
    <div className={styles.foot}><span>{Object.keys(log).length} {Object.keys(log).length===1?"scène pratiquée":"scènes pratiquées"} sur cet appareil</span>
      <button disabled={recording} className="text-button" onClick={()=>change(scenes[(scenes.indexOf(scene)+1)%scenes.length])}>Autre scène →</button></div>
  </div>;
}
