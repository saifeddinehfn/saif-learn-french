"use client";
import { useEffect, useRef, useState } from "react";
import { generate, generateLesson } from "../lib/gemini.mjs";
import { chunkNotes, readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { findHighlight } from "../lib/reader.mjs";
import { createCard } from "../lib/learning.mjs";
import { ChunkAudio } from "./ChunkModels";
import { Button, Sheet, Recorder, IconButton, ResumeAudio } from "./ui";

const sections = {
  meaning: ["Sens", "Expliquer le sens"],
  construction: ["Construction", "Analyser la phrase"],
  examples: ["5 exemples", "Créer 5 exemples"],
};

function Tenses({ rows, title }) {
  return <table className="lesson-table" aria-label={title}>
    <thead><tr><th>Temps</th><th>Français</th><th lang="ar" dir="rtl">المعنى</th></tr></thead>
    <tbody>{rows.map(({ tense, fr, ar }, i) => <tr key={i}>
      <th scope="row">{tense}</th><td lang="fr">{fr}</td><td lang="ar" dir="rtl">{ar}</td>
    </tr>)}</tbody>
  </table>;
}

function Construction({ data }) {
  const [fr, setFr] = useState(false);
  const explain = text => <p lang={fr ? "fr" : "ar"} dir={fr ? "ltr" : "rtl"}>{text}</p>;
  return <>
    <div className="lesson-switch" role="group" aria-label="Langue de l’explication">
      <button type="button" lang="ar" aria-pressed={!fr} onClick={()=>setFr(false)}>العربية</button>
      <button type="button" aria-pressed={fr} onClick={()=>setFr(true)}>Français</button>
    </div>
    {data.parts.map((part,i) => <details key={i} open={i===0}>
      <summary>{i+1}. {part.fragment}</summary>
      {explain(fr ? part.fr : part.ar)}
      <Tenses rows={part.rows} title={part.fragment}/>
    </details>)}
    <details>
      <summary>{fr ? "La phrase complète" : "الجملة كاملة في مختلف الأزمنة"}</summary>
      {explain(fr ? data.noteFr : data.noteAr)}
      <Tenses rows={data.whole} title="La phrase complète"/>
    </details>
  </>;
}

export function CardEditor({ card, cards = [], set, onSave, onClose, apiKey, speech, reading, level = "A2" }) {
  const [front, setFront] = useState(card?.front || "");
  const [cardLevel, setCardLevel] = useState(card?.level || level);
  const [tab, setTab] = useState("meaning");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(null);
  const [showMic, setShowMic] = useState(false);
  const request = useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const source = front.trim();
  const original = card?.front?.trim() === source;
  const [initial] = useState(()=>({
    ...card?.chunkLesson, source, guide: readChunkNotes(card?.notes),
  }));
  const [draft, setDraft] = useState(initial);
  const current = draft.source === source ? draft : original ? initial : { source, guide: {} };
  const { guide, construction, examples } = current;
  const meaning = guide.translation || guide.meaning || "";
  const context = original ? card?.context : "";
  const direction = voiceDirection(guide) || context || "";
  function change(text) {
    speech.stop();
    setError("");
    setFront(text);
  }
  async function prepare(section) {
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    speech.stop();
    setBusy(true);
    setError("");
    try {
      if (section === "record") {
        const result = await generate(apiKey, "speechTranscript", {}, recording, signal);
        if (!signal.aborted) {
          change(result.transcript);
          setShowMic(false);
          setRecording(null);
        }
        return;
      }
      const input = { phrase: source, contexte: context || direction, sens: meaning, niveau: cardLevel };
      const data = await generateLesson(apiKey, section, input, signal);
      if (signal.aborted) return;
      if (section === "meaning") {
        const updated = { ...guide, translation: data.translation, tone: data.tone, usage: data.usage };
        setDraft({ ...current, guide: updated });
        if (reading && original) reading.update(chunkNotes(updated, guide.previous));
      } else setDraft({ ...current, [section]: section === "examples" ? data.examples : data });
    } catch (err) {
      if (!signal.aborted) setError(err.message);
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }
  function addExample({fr, ar}) {
    const item = createCard({front:fr, back:fr, notes:chunkNotes({translation:ar}), level:cardLevel, deck:"Exemples"});
    set(s=>findHighlight(s.cards,fr) ? s : {...s,cards:[...s.cards,item]});
  }
  function save(e) {
    e.preventDefault();
    try {
      const notes = guide === initial.guide ? card?.notes : chunkNotes(guide, initial.guide.previous);
      const back = card?.back && card.back !== card.front ? card.back : source;
      onSave(createCard({ ...card, front:source, back, notes, level:cardLevel,
        spokenForms:original ? card?.spokenForms : undefined, chunkLesson:{ source, construction, examples } }));
    } catch (err) { setError(err.message); }
  }
  return (
    <Sheet
      title={card?.id ? "Modifier ma carte" : "Une expression à retenir"}
      onClose={onClose}
    >
      <ResumeAudio speech={speech} />
      {reading?.loading?<p role="status">Lecture de la zone par Gemini…</p>:
      <form className="form-grid chunk-editor" onSubmit={save}>
        {reading&&<>
          {card?.id&&<div className="reading-saved">
            <strong role="status">{reading.created?"✓ Ajouté à Mes chunks":"Déjà dans Mes chunks"}</strong>
            {reading.created&&<button className="text-button" type="button" disabled={busy} onClick={reading.undo}>Annuler l’ajout</button>}
          </div>}
          {reading.image&&<img className="reading-crop" alt="Zone sélectionnée" src={reading.image}/>}
          {reading.practice&&front.trim()&&<div className="row wrap">
            <Button tone="secondary" disabled={busy||front!==card.front} onClick={()=>reading.practice(front,"oral")}>Écouter et imiter l’extrait</Button>
          </div>}
          {reading.message&&<p role="alert">{reading.message}</p>}
          {!apiKey&&<Button tone="secondary" icon="settings" onClick={reading.configure}>Configurer Gemini</Button>}
          {apiKey&&reading.image&&!card.id&&<Button tone="secondary" onClick={reading.retry}>Relire la zone</Button>}
        </>}
        <div className="lesson-tools">
          <label htmlFor="chunk-front">Phrase en français</label>
          <select aria-label="Niveau de travail" value={cardLevel} disabled={busy} onChange={e=>setCardLevel(e.target.value)}>
            {["A1","A2","B1","B2","C1","C2"].map(l=><option key={l}>{l}</option>)}
          </select>
          <IconButton name="mic" label="Ajouter un chunk par enregistrement" aria-expanded={showMic}
            onClick={()=>setShowMic(!showMic)} disabled={busy}/>
        </div>
        {showMic && <div className="routine-stack">
          <Recorder compact limit={60} onRecorded={({blob})=>setRecording(blob)}/>
          <Button disabled={busy || !recording} tone="secondary" onClick={()=>prepare("record")}>Transcrire en français</Button>
        </div>}
        <textarea id="chunk-front" lang="fr" dir="ltr" disabled={busy} required maxLength={3000} rows={2}
          value={front} onChange={e=>change(e.target.value)} placeholder="J’aimerais prendre rendez-vous."/>
        {source && <ChunkAudio id="card-editor" direction={direction} text={source} speech={speech}/>}
        {card?.id && !original && <small>Phrase modifiée. À l’enregistrement, les explications de l’ancienne phrase seront remplacées.</small>}
        <div className="lesson-switch" role="group" aria-label="Étudier le chunk">
          {Object.entries(sections).map(([id,[title]])=><button type="button" key={id}
            aria-pressed={tab===id} disabled={busy} onClick={()=>{speech.stop();setTab(id);setError("");}}>{title}</button>)}
        </div>
        <section className="lesson-body" aria-label={sections[tab][0]}>
          {tab === "meaning" && <>
            <label>Sens en arabe
              <textarea lang="ar" dir="rtl" disabled={busy} rows={2} maxLength={3000} value={meaning}
                placeholder="اكتب المعنى أو اطلب شرحًا من Gemini"
                onChange={e=>setDraft({...current,guide:{...guide,translation:e.target.value,meaning:e.target.value && guide.translation ? guide.meaning : ""}})}/>
            </label>
            {(guide.tone || guide.usage) && <div className="lesson-context">
              {guide.tone && <p dir="rtl" lang="ar"><b>النبرة </b><bdi>{guide.tone}</bdi></p>}
              {guide.usage && <p dir="rtl" lang="ar"><b>الاستعمال </b>{guide.usage}</p>}
            </div>}
          </>}
          {tab === "construction" && (construction ? <Construction data={construction}/> :
            <p className="muted">Mot par mot, puis la phrase complète à différents temps. Explications en arabe et en français.</p>)}
          {tab === "examples" && (examples ? examples.map((item,i)=>{
            const added = !!findHighlight(cards,item.fr);
            return <article key={i}>
              <strong lang="fr">{item.fr}</strong>
              <p lang="ar" dir="rtl">{item.ar}</p>
              <div className="row wrap">
                <ChunkAudio compact text={item.fr} speech={speech} id={"example-"+i} direction={item.ar}/>
                <Button tone="secondary" disabled={added} icon={added?"check":"plus"} onClick={()=>addExample(item)}>
                  {added?"Déjà dans Mes chunks":"Ajouter à Mes chunks"}
                </Button>
              </div>
            </article>;
          }) : <p className="muted">Retrouve la même expression dans cinq situations différentes.</p>)}
          {busy ? <small role="status">Gemini prépare la réponse…</small> :
            !current[tab] && <Button icon="spark" tone="secondary" disabled={!source} onClick={()=>prepare(tab)}>
              {sections[tab][1]}
            </Button>}
        </section>
        <div className="editor-save">
          {error && <p className="notice error" role="alert">{error}</p>}
          <Button type="submit" disabled={!source || busy} icon="check">Enregistrer la carte</Button>
        </div>
      </form>}
    </Sheet>
  );
}
