"use client";
import {useState} from "react";
import {Button,Recorder} from "./ui";
import {scenes} from "../lib/essentials.mjs";

const patterns=[
  ["Demander poliment","Je voudrais…","Tu es à la boulangerie. Demande deux croissants.","Je voudrais deux croissants, s’il vous plaît.","Avec « je voudrais », tu demandes quelque chose poliment. Essaie maintenant avec un billet de train."],
  ["Poser une question","Est-ce que…","Demande si le magasin est ouvert demain.","Est-ce que vous êtes ouverts demain ?","Garde l’ordre normal après « est-ce que ». Demande maintenant si on peut payer par carte."],
  ["Raconter un imprévu","Je … quand …","Tu marchais vers la gare. La pluie a commencé. Raconte-le en une phrase.","Je marchais vers la gare quand il a commencé à pleuvoir.","L’imparfait pose la scène. Le passé composé indique ce qui arrive. Recommence avec un appel inattendu."],
  ["Parler d’un projet","Je vais…","Annonce que tu comptes appeler ta sœur ce soir.","Je vais appeler ma sœur ce soir.","Conjugue « aller » et garde l’autre verbe à l’infinitif. Fais un projet avec « on »."],
  ["Exprimer un besoin","J’ai besoin de…","Explique que tu dois réfléchir avant de répondre.","J’ai besoin de réfléchir avant de répondre.","Après « besoin de », utilise un nom ou un infinitif. Demande maintenant un peu de temps."],
  ["Éviter une répétition","J’y…","On te demande si tu vas au marché. Réponds oui, sans répéter « au marché ».","Oui, j’y vais.","« Y » reprend le lieu. Réponds à présent à la question « Tu vas à la piscine demain ? »."],
  ["Donner une raison","Comme…","Ton train est annulé. Explique pourquoi tu prends le bus.","Comme mon train est annulé, je prends le bus.","« Comme » en début de phrase introduit la raison. Recommence avec « parce que » au milieu."],
  ["Nuancer un avis","Même si…","Tu aimes ce quartier mais tu le trouves trop bruyant.","Même si j’aime ce quartier, je le trouve trop bruyant.","« Même si » introduit une concession. Donne deux avis contrastés sur ton travail."]
];

export function SpokenRule({speech}){
  const [index,choose]=useState(0),[open,show]=useState(false);
  const [,hint,cue,example,rule]=patterns[index];
  return <section className="panel stack-sm" aria-label="Une règle en situation">
    <label>Je veux…
      <select value={index} onChange={e=>{speech.stop();choose(Number(e.target.value));show(false);}}>
        {patterns.map(([title],i)=><option key={title} value={i}>{title}</option>)}
      </select>
    </label>
    <p>{cue}</p><strong>{hint}</strong>
    {!open?<Button onClick={()=>show(true)}>J’ai essayé · voir un exemple</Button>:<>
      <div className="oral-coach stack-sm"><strong>{example}</strong><p>{rule}</p></div>
      <div className="row wrap">
        <Button tone="secondary" icon="volume" onClick={()=>speech.speak(example,{chunk:true})}>Écouter l’exemple</Button>
        <Button onClick={()=>{speech.stop();choose((index+1)%patterns.length);show(false);}}>Autre situation</Button>
      </div>
      {speech.error&&<small role="status">{speech.error}</small>}
    </>}
  </section>;
}

export function ReadAloud({speech}){
  const [i,choose]=useState(0),[hidden,hide]=useState(false),[active,lock]=useState(false);
  const s=scenes[i];
  return <section className="panel stack-sm" aria-label="Lecture orale">
    <strong>Dialogue court · {s.title}</strong>
    {hidden?<p>Raconte ce qui s’est passé sans regarder. Puis joue les deux rôles.</p>:
      <div className="oral-coach stack-sm">{[s.line,s.reply,s.follow,s.answer].map((line,k)=>
        <p key={k}><strong>{k%2?"B":"A"} · </strong>{line}</p>)}</div>}
    <div className="row wrap">
      <Button disabled={active} onClick={()=>{speech.stop();hide(!hidden);}}>{hidden?"Vérifier le dialogue":"Cacher et raconter"}</Button>
      <Button tone="secondary" disabled={active} icon="volume" onClick={()=>speech.speak([s.line,s.reply,s.follow,s.answer].join(" "),{chunk:true})}>Écouter le dialogue</Button>
      <Button tone="ghost" disabled={active} onClick={()=>{speech.stop();choose((i+1)%scenes.length);hide(false);}}>Autre dialogue</Button>
    </div>
    {speech.error&&<small role="status">{speech.error}</small>}
    <Recorder compact key={i} onStart={speech.stop} onActive={lock}/>
  </section>;
}
