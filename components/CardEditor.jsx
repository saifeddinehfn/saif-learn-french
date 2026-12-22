"use client";
import { useEffect, useRef, useState } from "react";
import SpokenForms from "./SpokenForms";
import { validForms } from "../lib/spoken-forms.mjs";
import { generate, readPassage, spokenForms } from "../lib/gemini.mjs";
import { chunkNotes, readChunkNotes, structureLabels, voiceDirection } from "../lib/chunk-guidance.mjs";
import { ChunkAudio } from "./ChunkModels";
import { createCard } from "../lib/learning.mjs";
import { Button, Sheet, Recorder, IconButton, ResumeAudio } from "./ui";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
function PatternPractice({ pattern }) {
  const [answers, setAnswers] = useState({});
  const blocks = pattern.split(/(\[[^\[\]\n]+\])/g);
  if (blocks.length < 3) return null;
  return <div className="stack-sm">
    <strong lang="ar" dir="rtl">كوّن جملة بنفسك</strong>
    {blocks.map((block, i) => i % 2 === 1 && <label key={i}>
      {block.slice(1, -1)}
      <input lang="fr" dir="ltr" maxLength={200} value={answers[i] || ""}
        onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }}
        onChange={e => setAnswers(old => ({ ...old, [i]: e.target.value }))} />
    </label>)}
    <p lang="fr" dir="ltr" aria-live="polite" style={{overflowWrap:"anywhere"}}>
      {blocks.map((block, i) => i % 2 ? <mark key={i}>{answers[i]?.trim() || block}</mark> : block)}
    </p>
    <small lang="ar" dir="rtl">هذا تدريب لا يُحفظ ولا يُصحّح تلقائيًا. راجع المطابقة والحذف قبل حروف العلة.</small>
  </div>;
}

export function CardEditor({ card, cards = [], set, onSave, onClose, apiKey, speech, reading, level = "A2" }) {
  const [front, setFront] = useState(card?.front || ""),
    [guidance, setGuidance] = useState(() => readChunkNotes(card?.notes)),
    [legacyNotes, setLegacyNotes] = useState(() => readChunkNotes(card?.notes).previous || ""),
    [cardLevel, setCardLevel] = useState(card?.level || level),
    [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [phonetics, setPhonetics] = useState(false);
  const [spokenText, setSpokenText] = useState(front);
  const voiceId = "gemini-pronunciation";
  const speaking = speech.playing === voiceId;
  async function transcribeSounds() {
    setError("");
    setPhonetics(true);
    try {
      const result = await generate(apiKey, "pronunciation", { français: front.trim() });
      setGuidance(old => ({ ...old, pronunciation: result.pronunciation }));
      setSpokenText(front);
    } catch (err) {
      setError(err.message);
    } finally {
      setPhonetics(false);
    }
  }
  const [recording, setRecording] = useState(null);
  const [showMic, setShowMic] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [explainedText, setExplainedText] = useState(front);
  const [translatedText, setTranslatedText] = useState(front);
  const [context, setContext] = useState(card?.context || "");
  const direction = context.trim() && context !== card?.context
    ? "Situation : " + context.trim() : voiceDirection(guidance);
  const [structureText, setStructureText] = useState(front);
  const hasStructure = structureLabels.some(([key]) => guidance[key]);
  const staleStructure = hasStructure && structureText.trim() !== front.trim();
  const staleTranslation = guidance.translation && translatedText.trim() !== front.trim();
  const passageRequest=useRef(null);
  useEffect(()=>()=>passageRequest.current?.abort(),[]);
  const [senseText,setSenseText]=useState(front);
  const [readingMode,setReadingMode]=useState(reading&&guidance.usage?"usage":"");
  const sameSense=senseText.trim()===front.trim();
  const [examples, setExamples] = useState(() => ({
    phrase: front.trim(), context: context.trim(), rows: validForms(card?.spokenForms),
  }));
  const [generatingForms, setGeneratingForms] = useState(false);
  const currentForms = examples.phrase === front.trim() && examples.context === context.trim()
    ? examples.rows : null;

  async function generateForms() {
    const request = new AbortController();
    passageRequest.current = request;
    speech.stop();
    setBusy(true);
    setGeneratingForms(true);
    setError("");
    try {
      const rows = await spokenForms(apiKey, front.trim(), context.trim() || direction, request.signal);
      if (!request.signal.aborted) setExamples({ phrase: front.trim(), context: context.trim(), rows });
    } catch (err) {
      if (!request.signal.aborted) throw err;
    } finally {
      if (!request.signal.aborted) {
        setBusy(false);
        setGeneratingForms(false);
      }
    }
  }
  async function study(french){
    const request=new AbortController();
    passageRequest.current=request;
    speech.stop();setBusy(true);setError("");
    try{
      const result=await readPassage(apiKey,{text:front.trim(),level:cardLevel,french},request.signal);
      if(request.signal.aborted)return;
      const patch=french?{senseFr:result.senseFr,senseExampleFr:result.exampleFr}:
        {meaning:result.meaningAr,usage:result.usageAr,variant:result.exampleFr,variantMeaning:""};
      if(french)setSenseText(front);
      setReadingMode(french?"sense":"usage");
      setGuidance(old=>({...old,...patch}));
      if(reading&&card?.front===front){
        const saved=readChunkNotes(card.notes);
        reading.update(chunkNotes({...saved,...patch},saved.previous));
      }
    }catch(err){if(!request.signal.aborted)setError(err.message);}
    finally{if(!request.signal.aborted)setBusy(false);}
  }
  async function explain(task, blob = null) {
    if(task!=="translate"&&task!=="structure")setReadingMode("");
    const keep = task === "translate" || task === "explain";
    setBusy(true);
    setError("");
    try {
      const r = await generate(
        apiKey,
        task,
        {
          français: front,
          contexte: context.trim() || (keep && front === explainedText ? guidance.before : "") || "",
          niveau: cardLevel,
        },
        blob,
      );
      if (task !== "translate") {
        setStructureText(keep || task === "structure" ? front : r.corrected);
        const fields = Object.fromEntries(structureLabels.map(([key]) => [key, r[key]]));
        setGuidance(old => ({ ...old, ...fields }));
        if (task === "structure") return;
      }
      setTranslatedText(keep ? front : r.corrected);
      if (task === "translate") {
        setGuidance(old => ({ ...old, translation: r.translationAr }));
        return;
      }
      setTranscript(blob ? r.transcript : "");
      if (!keep) setFront(r.corrected);
      setExplainedText(keep ? front : r.corrected);
      setGuidance(old => ({ ...old,
        translation: r.translationAr, meaning: r.meaningAr, usage: r.usageAr, how: r.howAr, time: r.timeAr,
        before: r.beforeFr, after: r.afterFr, variant: r.variantFr, variantMeaning: r.variantAr,
       }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function save(e) {
    e.preventDefault();
    try {
      if (staleTranslation) throw Error("Actualise ou efface la traduction après avoir modifié la phrase.");
      const current = { ...guidance, pronunciation: front === spokenText ? guidance.pronunciation : "" };
      if (staleStructure) for (const [key] of structureLabels) delete current[key];
      if(!sameSense){delete current.senseFr;delete current.senseExampleFr;}
      const notes = chunkNotes(current, legacyNotes);
      const back = card?.back && card.back !== card.front ? card.back : front;
      onSave(createCard({ ...card, front, back, notes, level: cardLevel, spokenForms: currentForms }));
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <Sheet
      title={card?.id ? "Modifier ma carte" : "Une expression à retenir"}
      onClose={onClose}
    >
      <ResumeAudio speech={speech} />
      {reading?.loading?<p role="status">Lecture de la zone par Gemini…</p>:
      <form className="form-grid" onSubmit={save}>
        {reading&&<>
          {card?.id&&<div className="reading-saved">
            <strong role="status">{reading.created?"✓ Ajouté à Mes chunks":"Déjà dans Mes chunks"}</strong>
            {reading.created&&<button className="text-button" type="button" disabled={busy||phonetics} onClick={reading.undo}>Annuler l’ajout</button>}
          </div>}
          {reading.image&&<img className="reading-crop" alt="Zone sélectionnée" src={reading.image}/>}
          {reading.practice&&front.trim()&&<div className="row wrap">
            <Button tone="secondary" disabled={busy||phonetics||front!==card.front} onClick={()=>reading.practice(front,"input")}>Écoute de l’extrait</Button>
            <Button tone="ghost" disabled={busy||phonetics||front!==card.front} onClick={()=>reading.practice(front,"shadow")}>Imiter l’extrait</Button>
          </div>}
          {reading.message&&<p role="alert">{reading.message}</p>}
          {!apiKey&&<Button tone="secondary" icon="settings" onClick={reading.configure}>Configurer Gemini</Button>}
          {apiKey&&reading.image&&!card.id&&<Button tone="secondary" onClick={reading.retry}>Relire la zone</Button>}
        </>}
        <label>
          Niveau de travail
          <select
            value={cardLevel}
            onChange={(e) => setCardLevel(e.target.value)}
          >
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <p className="caption">
          Saisissez une expression. Gemini propose une phrase naturelle et explique son usage, sa construction et son temps en arabe standard.
        </p>
        <div className="row wrap" style={{justifyContent:"space-between"}}><strong>Français</strong><IconButton name="mic" label="Ajouter un chunk par enregistrement" aria-expanded={showMic} onClick={() => setShowMic(v => !v)} disabled={busy}/></div>
        {showMic && (
          <div className="routine-stack">
            <p>
              Prononcez une expression en français, puis arrêtez le micro. Vous
              pouvez écouter la prise avant de l’envoyer à Gemini.
            </p>
            <Recorder
              compact
              limit={60}
              onRecorded={({ blob }) => setRecording(blob)}
            />
            <Button
              disabled={busy || phonetics || !recording}
              tone="secondary"
              onClick={() => explain("recording", recording)}
            >
              Transcrire et reformuler
            </Button>
          </div>
        )}
        {transcript && <p className="caption" lang="fr">Transcription · {transcript}</p>}
        <label>
          La phrase en français
          <textarea
            disabled={busy || phonetics}
            lang="fr"
            dir="ltr"
            required
            maxLength={3000}
            rows={3}
            value={front}
            onChange={(e) => { speech.stop(); setReadingMode(""); setFront(e.target.value); }}
            placeholder="J’aimerais prendre rendez-vous."
          />
        </label>
        {front.trim()&&<ChunkAudio id="card-editor" direction={direction} text={front} speech={speech} />}
        <div className="reading-actions">
          <Button tone="secondary" disabled={busy||phonetics||!front.trim()} onClick={()=>study(false)}>Quand l’utiliser ?</Button>
          <Button tone="secondary" disabled={busy||phonetics||!front.trim()} onClick={()=>study(true)}>Sens en français</Button>
        </div>
        {busy&&<small role="status">Analyse en cours…</small>}
        {error&&<p className="notice error" role="alert">{error}</p>}
        {readingMode==="usage"&&guidance.usage&&<div className="reading-answer">
          <div lang="ar" dir="rtl"><strong>المعنى والاستعمال</strong><p>{guidance.meaning}</p><p>{guidance.usage}</p></div>
          {guidance.variant&&<><p lang="fr">{guidance.variant}</p><ChunkAudio speech={speech} text={guidance.variant}/></>}
        </div>}
        {sameSense&&guidance.senseFr&&<div className="reading-answer">
          <strong>En français simple</strong><p lang="fr">{guidance.senseFr}</p>
          {guidance.senseExampleFr&&<><p lang="fr">{guidance.senseExampleFr}</p><ChunkAudio speech={speech} text={guidance.senseExampleFr}/></>}
        </div>}
        <label>Contexte pour Gemini (facultatif, non enregistré)
          <input dir="auto" disabled={busy} value={context} maxLength={500}
            placeholder="Ex. Un ami propose de se retrouver à 18 h."
            onChange={e => setContext(e.target.value)} />
        </label>
        <SpokenForms front={front} rows={currentForms} generate={generateForms}
          pending={generatingForms} disabled={busy || phonetics} speech={speech}
          cards={cards} set={set} level={cardLevel} tone={guidance.tone} />
        {examples.rows && !currentForms && <small role="status">Phrase ou contexte modifié. Régénère les exemples avant d’enregistrer pour les garder.</small>}
        <Button
          tone="secondary"
          icon="spark"
          onClick={() => explain("chunk")}
          disabled={busy || phonetics || !front.trim()}
        >
          {busy ? "Analyse…" : "Reformuler et expliquer"}
        </Button>
        <Button tone="secondary" icon="spark" onClick={() => explain("explain")}
          disabled={busy || phonetics || !front.trim()}>Expliquer sans reformuler</Button>
        <Button tone="secondary" icon="spark" onClick={() => explain("translate")}
          disabled={busy || phonetics || !front.trim()}>Traduire selon le contexte</Button>
        <small>Gemini traduit aussi lors de l’explication. La traduction seule conserve ta phrase et tes notes. Enregistre pour la garder.</small>
        <section className="chunk-scene" aria-label="Structure de la phrase">
          <strong>Structure de la phrase</strong>
          <small lang="ar" dir="rtl">تعرّف إلى دور كل جزء من الجملة وكيفية بناء جملة مماثلة من خلال مثالين بالفرنسية.</small>
          <Button tone="secondary" icon="spark" onClick={() => explain("structure")}
            disabled={busy || phonetics || !front.trim()}>Expliquer la structure</Button>
          {staleStructure && <small role="status">Phrase modifiée. Relance l’analyse pour enregistrer sa nouvelle structure.</small>}
          {hasStructure && !staleStructure && <>
            {structureLabels.map(([key, label]) => {
              const field = (
              <label key={key}>
                <span dir="rtl" lang="ar">{label}</span>
                <textarea dir={key.endsWith("Fr") ? "ltr" : "rtl"} lang={key.endsWith("Fr") ? "fr" : "ar"}
                  rows={key.endsWith("Fr") ? 2 : 4} maxLength={1200} disabled={busy}
                  value={guidance[key] || ""}
                  onChange={e => setGuidance(old => ({ ...old, [key]: e.target.value }))} />
              </label>
              );
              return key === "solutionFr" ? <details key={key}>
                <summary lang="ar" dir="rtl">عرض إجابة ممكنة</summary>
                {field}
                {guidance.solutionFr && <ChunkAudio text={guidance.solutionFr} speech={speech} />}
              </details> : field;
            })}
            {guidance.patternFr && <PatternPractice key={guidance.patternFr} pattern={guidance.patternFr} />}
          </>}
        </section>
        <label>Traduction naturelle en arabe standard
          <textarea lang="ar" dir="rtl" rows={2} maxLength={2000} disabled={busy}
            value={guidance.translation || ""}
            onChange={e => {
              setTranslatedText(front);
              setGuidance(old => ({ ...old, translation: e.target.value }));
            }} />
        </label>
        {staleTranslation && <small role="status">Phrase modifiée. Actualise ou efface la traduction avant d’enregistrer.</small>}
        {guidance.meaning && explainedText !== front && <small role="status">Phrase modifiée. Vérifie le sens et le dialogue ou relance l’explication.</small>}
        <div className="stack-sm">
          <strong>Prononciation · Gemini</strong>
          <div className="row wrap">
            <Button icon={speaking ? "stop" : "volume"} tone="secondary"
              disabled={busy || phonetics || !front.trim()} onClick={() => {
                setError("");
                if (speaking) return speech.stop();
                speech.speak(front.trim(), { id: voiceId, direction });
              }}>
              {speaking ? speech.loading ? "Annuler la génération" : "Arrêter" : "Écouter la prononciation"}
            </Button>
            <Button icon="spark" tone="secondary" disabled={busy || phonetics || !front.trim()}
              onClick={transcribeSounds}>{phonetics ? "Transcription…" : "Générer la phonétique"}</Button>
          </div>
          <small>Gemini reçoit la phrase et ses indications de ton et de contexte. Le son est enregistré automatiquement sur cet appareil. Enregistre la carte pour conserver la phonétique et les conseils en arabe standard.</small>
          {guidance.pronunciation && spokenText !== front && <small role="status">Phrase modifiée. Régénère la phonétique avant d’enregistrer pour la garder.</small>}
          {guidance.pronunciation && spokenText === front && <label>Prononciation écrite
            <textarea dir="auto" rows={4} maxLength={2000} disabled={phonetics || busy}
              value={guidance.pronunciation}
              onChange={e => setGuidance(old => ({...old, pronunciation:e.target.value}))} />
          </label>}
        </div>
        {speech.storageWarning && <p role="alert">Stockage indisponible. Audio non sauvegardé.</p>}
        {speech.error && <p className="notice error" role="alert">{speech.error}</p>}
        {[
          ["meaning", "Sens en arabe standard"],
          ["usage", "Quand l’employer ?"],
          ["how", "Comment l’employer ?"],
          ["time", "Quel temps employer ?"],
          ["before", "Dialogue · Ce que tu entends"],
          ["after", "Dialogue · Réaction à ta phrase"],
          ["variant", "Autre exemple en français"],
          ["variantMeaning", "Sens de l’autre exemple"],
        ].map(([field, label]) => (
          <label key={field}>
            {label}
            <textarea dir="auto" maxLength={2000} rows={2} disabled={busy}
              value={guidance[field] || ""}
              onChange={e => setGuidance(values => ({ ...values, [field]: e.target.value }))} />
          </label>
        ))}
        {legacyNotes && <details>
          <summary>Notes précédentes</summary>
          <textarea aria-label="Notes précédentes" dir="auto" maxLength={8000} rows={4}
            value={legacyNotes} onChange={e => setLegacyNotes(e.target.value)} />
        </details>}

        <Button type="submit" disabled={busy || phonetics || (speaking && speech.loading)} icon="check">
          Enregistrer la carte
        </Button>
      </form>}
    </Sheet>
  );
}
