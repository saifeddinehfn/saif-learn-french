'use client';
import {useEffect,useRef,useState} from 'react';
import {Button,Recorder} from './ui';
import {dialogueCards} from '../lib/dialogue.mjs';

export default function Dialogue({level,speech,onCards}) {
  const [key,setKey]=useState(''), [history,setHistory]=useState([]), [audio,setAudio]=useState(null);
  const [draft,setDraft]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('');
  const [recordingId,resetRecording]=useState(0);
  const active=useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);

  async function send() {
    if (active.current || !key.trim() || (!draft.trim() && !audio)) return;
    const controller=new AbortController();
    active.current=controller;
    setBusy(true); setError(''); speech.stop();
    async function call(route,body,type) {
      const response=await fetch('/api/dialogue/'+route,{method:'POST',headers:{Authorization:'Bearer '+key.trim(),'Content-Type':type},body,signal:controller.signal});
      if (!response.ok) throw Error(({401:'Vérifiez votre clé API OpenAI.',403:'Accès refusé. Vérifiez les permissions de votre clé.',429:'Quota ou limite OpenAI atteint. Vérifiez votre compte API.',422:'Aucune parole reconnue. Réessayez.',413:'Enregistrement trop long. Essayez une prise plus courte.'})[response.status] || 'Réponse indisponible. Réessayez dans un instant.');
      return response.json();
    }
    try {
      let text=draft.trim();
      if (!text) {
        const result=await call('transcribe',audio,audio.type);
        text=result.text; setDraft(text);
      }
      const result=await call('turn',JSON.stringify({text,level,history:history.slice(-8).map(({text,reply})=>({text,reply}))}),'application/json');
      if (controller.signal.aborted) return;
      const cards=dialogueCards(text,result.corrections,level);
      onCards(cards);
      setHistory(h=>[...h,{text,reply:result.reply,cards}].slice(-24));
      setAudio(null);setDraft('');resetRecording(i=>i+1);
      speech.speak(result.reply);
    } catch(e) { if (!controller.signal.aborted) setError(e.message); }
    finally { if (!controller.signal.aborted) {active.current=null;setBusy(false);} }
  }
  return <section className="panel routine-stack">
    <h2>Conversation avec ChatGPT</h2>
    <p>Parlez en français ou écrivez un message. À chaque envoi, les corrections rejoignent automatiquement Mes chunks.</p>
    <label>Clé API OpenAI<input type="password" autoComplete="off" value={key} onChange={e=>setKey(e.target.value)} placeholder="sk-…" /></label>
    <p className="caption">La clé reste en mémoire pendant cet atelier. Les messages et les enregistrements envoyés utilisent votre quota OpenAI.</p>
    {history.map((turn,i)=><div key={i} className="panel"><strong>Vous</strong><p>{turn.text}</p><strong>ChatGPT</strong><p>{turn.reply}</p>
    <Button tone="ghost" icon="volume" onClick={()=>speech.speak(turn.reply)}>Réécouter</Button>
    {turn.cards.length>0 && <details><summary>Corrections dans Mes chunks</summary>{turn.cards.map((c,j)=><p key={j}>{c.front}<br/><span dir="auto">{c.notes}</span></p>)}</details>}</div>)}
    <fieldset disabled={busy} style={{border:0,padding:0,margin:0}}>
      <Recorder key={recordingId} limit={60} onStart={()=>{speech.stop();setAudio(null);setDraft('');}} onRecorded={({blob})=>{setAudio(blob);setDraft('');speech.stop();}}/>
      <label>Message écrit (facultatif)<textarea maxLength={5000} value={draft} onChange={e=>setDraft(e.target.value)}/></label>
    </fieldset>
    <Button icon="chat" disabled={busy||!key.trim()||(!draft.trim()&&!audio)} onClick={send}>{busy?'ChatGPT répond…':'Envoyer à ChatGPT'}</Button>
    {error&&<p role="alert" className="notice error">{error}</p>}
    {speech.error&&<p role="status">{speech.error}</p>}
  </section>;
}
