'use client';
import {useEffect,useState} from 'react';
import {challengeDay,minutes,remaining,routine} from '../lib/routine.mjs';
import {dayKey} from '../lib/learning.mjs';

export function PrivateLinks({links}) {
  const [message,setMessage]=useState('');
  const root=window.location.origin+'/';
  async function copy(value) {
    try { await navigator.clipboard.writeText(value);setMessage('Lien copié.'); }
    catch { setMessage('Sélectionnez le lien et copiez-le.'); }
  }
  return <details className="panel routine-stack"><summary>Mes liens privés</summary>
    {Object.entries({'Consultation':root,'Modification':root+'#edit='+links.editor,'Connexion ChatGPT (ajout de corrections uniquement)':root+'api/share/mcp/'+links.writer}).map(([label,url])=><label key={label}>{label}<input readOnly value={url} onFocus={e=>e.target.select()}/><button onClick={()=>copy(url)}>Copier</button></label>)}
    <p>Dans ChatGPT, ajoutez la connexion à un serveur MCP avec le lien « Connexion ChatGPT » et sélectionnez « Aucune authentification ». Ce lien privé autorise uniquement l’ajout de corrections. Activez la connexion pour vos séances de français.</p><small role="status">{message}</small></details>;
}

export default function SharedView({legacy}) {
  const [data,setData]=useState(null),[error,fail]=useState(''),[links,setLinks]=useState(null);
  useEffect(()=>{
    const ctrl=new AbortController(); let busy=false;
    async function refresh(){
      if(busy)return;busy=true;
      try { const r=await fetch('/api/share/progress',{cache:'no-store',signal:ctrl.signal});if(!r.ok)throw Error();
        setData((await r.json()).state);fail('');
      } catch {if(!ctrl.signal.aborted)fail('Le parcours est temporairement indisponible.');}
      finally{busy=false;}
    }
    refresh();const timer=setInterval(refresh,10000);window.addEventListener('focus',refresh);
    return ()=>{ctrl.abort();clearInterval(timer);window.removeEventListener('focus',refresh);};
  },[]);
  useEffect(()=>{
    if(!legacy)return;
    const ctrl=new AbortController();
    fetch('/api/share/links',{method:'POST',headers:{Authorization:'Bearer '+legacy},signal:ctrl.signal})
      .then(async r=>{if(r.ok)setLinks(await r.json());}).catch(()=>{});
    return ()=>ctrl.abort();
  },[legacy,data===null]);
  const now=Date.now(), date=dayKey(now);
  return <main className="page routine-stack"><header className="page-header"><div><p>Saif Learn French · Lecture seule</p><h1>Mon parcours de français</h1></div></header>
   {error&&<p role="alert">{error}</p>}{links&&<><a href={'/#edit='+links.editor}>Ouvrir mon espace de modification</a><PrivateLinks links={links}/></>}
   {data ? <>
    <section className="panel"><h2>Jour {challengeDay(data.start,date)} / 400</h2><p>Niveau {data.level||'A2'}</p>
    {routine.map(t=><p key={t.id}>{t.title} · {Math.floor(minutes(data,t.id,date)-remaining(data,date,t.id,now)/60000)} / {minutes(data,t.id,date)} min</p>)}</section>
    <section className="panel routine-stack"><h2>Mes chunks · {data.cards.length}</h2>{data.cards.map(c=><details key={c.id}><summary>{c.front}</summary><p dir="auto">{c.back}</p><p dir="auto">{c.notes}</p><small>{c.reviews||0} révisions</small></details>)}</section>
    <section className="panel"><h2>Journal des séances</h2>{Object.entries(data.days).sort(([a],[b])=>b.localeCompare(a)).map(([d,entry])=><details key={d}><summary>{d}</summary>{routine.map(t=><p key={t.id}>{t.title} · {Math.floor(minutes(data,t.id,d)-remaining(data,d,t.id,now)/60000)} min</p>)}{Object.entries(entry.notes||{}).map(([k,v])=><p key={k} dir="auto">{k} · {String(v)}</p>)}</details>)}</section>
    <section className="panel"><h2>Mes lectures</h2>{(data.books||[]).map(b=><details key={b.id}><summary>{b.title}</summary><p>{b.excerpt}</p><p>{b.difficult}</p>{(b.entries||[]).map((e,i)=><p key={i}>{e.date} · p. {e.first}–{e.last}</p>)}{b.assessment&&<div><strong>{b.assessment.verdict}</strong><p dir="auto">{b.assessment.reasonAr}</p><p>{b.assessment.tip}</p></div>}</details>)}</section>
    <section className="panel"><h2>Expression orale</h2>{(data.speakingHistory||[]).map(e=><details key={e.id}><summary>{e.date?.slice(0,10)} · {e.level}</summary>{[e.transcript,e.improved,e.mistakes,e.recurring,e.advice].map((v,i)=><p dir="auto" key={i}>{v}</p>)}</details>)}</section>
   </>:!error&&<p>Chargement du parcours…</p>}</main>;
}
