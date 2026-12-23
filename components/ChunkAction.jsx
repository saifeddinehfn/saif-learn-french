"use client";
import {useEffect, useMemo, useRef, useState} from "react";
import {Button,IconButton} from "./ui";
import {findHighlight} from "../lib/reader.mjs";

export function ChunkAction({text,deck,cards,openChunk,compact=false}){
  const front=text.trim();
  if(!front||!openChunk)return null;
  const existing=findHighlight(cards,front);
  const label=existing?"Voir ma carte":"Ajouter à Mes chunks";
  const action=()=>openChunk(existing||{front,deck});
  if(front.length>3000)return <small>Choisis un passage de 3 000 caractères maximum.</small>;
  return compact
    ? <IconButton name={existing?"check":"plus"} label={label} onClick={action}/>
    : <Button className="small" icon={existing?"check":"plus"} tone="secondary" onClick={action}>{label}</Button>;
}

export function CorrectedText({text,cards,openChunk,deck="Parler"}){
  const paragraph=useRef(null),actions=useRef(null);
  const [selected,select]=useState(null);
  const sentences=useMemo(()=>{
    if(typeof Intl.Segmenter==="function"){
      const segmenter=new Intl.Segmenter("fr",{granularity:"sentence"});
      return Array.from(segmenter.segment(text),part=>part.segment);
    }
    return text.split(/(?<=[.!?…])(?=\s)/u);
  },[text]);
  const existing=selected&&findHighlight(cards,selected.front);
  useEffect(()=>{
    function capture(){
      const selection=window.getSelection();
      if(!selection||selection.isCollapsed||!paragraph.current?.contains(selection.anchorNode)||
        !paragraph.current.contains(selection.focusNode))return;
      const front=selection.toString().trim();
      if(front)select({front,index:-1});
    }
    document.addEventListener("selectionchange",capture);
    return ()=>document.removeEventListener("selectionchange",capture);
  },[]);
  useEffect(()=>{
    if(selected?.index>=0)actions.current?.scrollIntoView?.({block:"nearest"});
  },[selected]);
  function clear(){
    window.getSelection()?.removeAllRanges();
    select(null);
  }
  function pick(index){
    if(selected?.index===index){clear();return;}
    window.getSelection()?.removeAllRanges();
    select({front:sentences[index].trim(),index});
  }
  return <>
    <small>Touche une phrase ou sélectionne un extrait pour Mes chunks.</small>
    <p className="spoken-rewrite" ref={paragraph} lang="fr">
      {sentences.map((part,index)=>part.trim()?<span key={index} role="button" tabIndex={0}
        aria-pressed={selected?.index===index}
        onClick={()=>{if(window.getSelection()?.isCollapsed!==false)pick(index);}}
        onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(index);}}}
      >{part}</span>:part)}
    </p>
    {selected&&<div ref={actions} className="speaking-selection stack-sm">
      <strong lang="fr">{selected.front}</strong>
      {selected.front.length>3000?<small role="alert">Sélectionne un passage de 3 000 caractères maximum.</small>:
        <small role="status">{existing?"Déjà dans Mes chunks":"Vérifie la phrase avant de l’enregistrer dans tes cartes partagées."}</small>}
      <div className="row wrap">
        <Button className="small" icon={existing?"edit":"plus"} disabled={selected.front.length>3000}
          onClick={()=>{window.getSelection()?.removeAllRanges();openChunk(existing||{front:selected.front,deck});}}>
          {existing?"Voir ma carte":"Ajouter à Mes chunks"}
        </Button>
        <Button className="small" tone="ghost" onClick={clear}>Désélectionner</Button>
      </div>
    </div>}
  </>;
}
