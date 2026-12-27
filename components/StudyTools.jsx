"use client";
import {useEffect,useState,useRef} from "react";
import {classify,conjugate,tenses,cefr} from "../lib/gemini.mjs";
import {Button} from "./ui";

function useTask(){
  const [busy,setBusy]=useState(false),[error,fail]=useState("");
  const active=useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  function cancel(){active.current?.abort();setBusy(false);}
  async function run(task){
    if(busy)return;
    const controller=new AbortController();
    active.current=controller;
    setBusy(true);fail("");
    try{await task(controller.signal);}
    catch(e){if(!controller.signal.aborted)fail(e.message);}
    finally{if(!controller.signal.aborted)setBusy(false);}
  }
  return {busy,run,feedback:<>{busy&&<Button tone="ghost" onClick={cancel}>Annuler</Button>}{error&&<p role="alert">{error}</p>}</>};
}

export function VerbGuide({apiKey,settings}){
  const [input,edit]=useState(""),[result,show]=useState(null),[level,select]=useState("A1");
  const {busy,run,feedback}=useTask();
  const offset=Object.values(tenses).flat().indexOf(tenses[level][0]);
  return <section className="study-tool stack-sm">
    <h2>Conjuguer un verbe</h2>
    <p lang="ar" dir="rtl">اكتب فعلًا فرنسيًا لتعرف كيف تصرّفه ومتى تستعمله، مع أمثلة مترجمة.</p>
    <form className="row wrap" onSubmit={e=>{
      e.preventDefault();
      if(!apiKey)return settings();
      if(!input.trim())return;
      run(async signal=>{
        const answer=await conjugate(apiKey,input.trim(),signal);
        if(!signal.aborted){select("A1");show(answer);}
      });
    }}>
      <input style={{flex:"1 1 210px",minWidth:0}} aria-label="Verbe français" placeholder="Ex. prendre, se lever" maxLength={60}
        disabled={busy} value={input} onChange={e=>{edit(e.target.value);show(null);}}/>
      <Button type="submit" disabled={busy||(!input.trim()&&!!apiKey)}>{busy?"Conjugaison…":apiKey?"Conjuguer":"Configurer Gemini pour les verbes"}</Button>
    </form>
    {feedback}
    {result&&<>
      <h3>{result.verb} · A1 → C1</h3>
      <small>Progression indicative par niveau. Choisis un niveau pour voir les formes et les exemples.</small>
      <div className="row wrap">{Object.keys(tenses).map(l=><Button key={l} tone={level===l?"primary":"secondary"} aria-pressed={level===l} onClick={()=>select(l)}>{l}</Button>)}</div>
      {tenses[level].map((name,i)=>{
        const r=result.rows[offset+i];
        return <article key={name} className="tense stack-sm">
          <h3>{name}</h3><p>{r.useFr}</p><p dir="rtl" lang="ar">{r.useAr}</p>
          <strong>{r.example}</strong><p dir="rtl" lang="ar">{r.translation}</p>
          <details><summary>Voir la conjugaison</summary><p style={{whiteSpace:"pre-line"}}>{r.forms}</p></details>
        </article>;
      })}
    </>}
  </section>;
}

export function LevelReview({cards,set,apiKey,settings}){
  const [preview,show]=useState([]),[status,tell]=useState("");
  const {busy,run,feedback}=useTask();
  function start(){
    if(!apiKey)return settings();
    run(async signal=>{
      const output=[];
      tell("");
      for(let i=0;i<cards.length;){
        let size=0;
        const batch=[];
        while(i<cards.length&&batch.length<20&&size<8000){
          size+=cards[i].front.length;
          batch.push(cards[i++]);
        }
        const levels=await classify(apiKey,batch.map(c=>c.front),signal);
        if(signal.aborted)return;
        batch.forEach((c,j)=>output.push({id:c.id,front:c.front,old:c.level,level:levels[j]}));
        show([...output]);
      }
    });
  }
  return <details className="study-tool">
    <summary>Classer mes phrases avec Gemini</summary>
    <div className="stack-sm">
      <p>Seules les {cards.length} phrases françaises de la sélection seront envoyées par lots à Gemini. Vérifie les niveaux proposés avant de les appliquer.</p>
      {!busy&&!preview.length&&<Button disabled={!cards.length} onClick={start}>{apiKey?"Estimer les niveaux":"Configurer Gemini"}</Button>}
      {busy&&<p role="status">Analyse en cours · {preview.length} phrases classées</p>}
      {feedback}
      {!!preview.length&&!busy&&<>
        <strong>{preview.length} propositions · {preview.filter(c=>c.old!==c.level).length} changements</strong>
        <div className="level-list">{preview.map((c,i)=><label className="row" key={c.id}>
          <span>{c.front} ({c.old||"A2"})</span>
          <select value={c.level} onChange={e=>show(preview.map((x,j)=>i===j?{...x,level:e.target.value}:x))}>
            {cefr.map(l=><option key={l}>{l}</option>)}
          </select>
        </label>)}</div>
        <div className="row wrap"><Button onClick={()=>{
          const byId=new Map(preview.map(p=>[p.id,p]));
          set(s=>({...s,cards:s.cards.map(c=>{
            const p=byId.get(c.id);
            return p&&p.front===c.front&&p.old===c.level?{...c,level:p.level}:c;
          })}));
          show([]);tell("Classement appliqué. Les cartes modifiées entre-temps ont été ignorées.");
        }}>Appliquer les niveaux</Button>
        <Button tone="ghost" onClick={()=>show([])}>Ignorer</Button></div>
      </>}
      {status&&<p role="status">{status}</p>}
    </div>
  </details>;
}
