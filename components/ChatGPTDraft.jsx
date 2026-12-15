"use client";
import { useEffect, useMemo, useState } from "react";
import { exercise, parseDraft } from "../lib/chatgpt.mjs";
import { Button } from "./ui";

function Request({ spec, apply, close }) {
  const [answer, setAnswer] = useState("");
  const [status, report] = useState("");
  const [connected, ready] = useState(false);
  const [error, fail] = useState("");
  useEffect(() => {
    const context = document.modelContext || navigator.modelContext;
    if (!context?.registerTool) return;
    const controller = new AbortController();
    const { signal } = controller;
    const tools = [
      {
        name: "read_french_exercise",
        description: "Read the French exercise explicitly prepared in this tab. No other cards are included.",
        inputSchema: { type:"object", properties:{}, additionalProperties:false },
        annotations: { readOnlyHint:true },
        execute() {
          if (signal.aborted) throw Error("Exercice fermé");
          return { content:[{ type:"text", text:spec.prompt }] };
        },
      },
      {
        name: "draft_french_answer",
        description: "Fill in a draft answer to the current French exercise for review. The user chooses whether to apply it.",
        inputSchema: spec.inputSchema,
        execute(data) {
          if (signal.aborted) throw Error("Exercice fermé");
          const draft = parseDraft(spec, JSON.stringify(data));
          setAnswer(JSON.stringify(draft, null, 2));
          fail(""); report("Proposition reçue. Vérifie-la avant de l’appliquer.");
          return { content:[{type:"text", text:"Brouillon proposé, sans enregistrement."}] };
        },
      },
    ];
    async function register() {
      try {
        for (const tool of tools) {
          if (signal.aborted) return;
          await context.registerTool(tool, { signal });
        }
        if (!signal.aborted) ready(true);
      } catch { controller.abort(); }
    }
    register();
    return () => {
      controller.abort();
      if (context === navigator.modelContext && context.unregisterTool) {
        for (const tool of tools) {
          try { context.unregisterTool(tool.name); } catch {}
        }
      }
    };
  }, [spec]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(spec.prompt);
      report("Consigne copiée. Colle-la dans ChatGPT, puis reviens avec la réponse.");
    } catch { report("Sélectionne et copie la consigne ci-dessous."); }
  }
  return <div className="routine-stack">
    {connected && <p>Dans le navigateur de ChatGPT sur ordinateur, demande à ChatGPT « Lis l’exercice de français et remplis le brouillon avec les outils du site. »</p>}
    <div className="row wrap">
      <Button tone="secondary" onClick={copy}>Copier la consigne</Button>
      <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Ouvrir ChatGPT ↗</a>
    </div>
    <details><summary>Voir la consigne</summary>
      <textarea readOnly rows={6} value={spec.prompt} aria-label="Consigne à copier" onFocus={e => e.target.select()} />
    </details>
    <label>Réponse de ChatGPT
      <textarea dir="auto" rows={5} maxLength={30000} value={answer} placeholder="Colle ici la réponse de ChatGPT."
        onChange={e => { setAnswer(e.target.value); fail(""); report(""); }} />
    </label>
    {status && <small role="status">{status}</small>}
    {error && <p role="alert">{error}</p>}
    <div className="row wrap">
      <Button disabled={!answer.trim()} onClick={() => {
        try { apply(parseDraft(spec, answer)); close(); } catch (err) { fail(err.message); }
      }}>{spec.task === "passage" ? "Utiliser et synchroniser le texte" : "Appliquer à la carte"}</Button>
      <Button tone="ghost" onClick={close}>Fermer le brouillon</Button>
    </div>
  </div>;
}

export default function ChatGPTDraft({ text, level, passage = false, onApply }) {
  const [task, choose] = useState("");
  const spec = useMemo(() => task ? exercise(task, text, level) : null, [task, text, level]);
  return <div className="stack-sm">
    <div className="row wrap">
      <Button tone="secondary" icon="spark" disabled={!text.trim()}
        onClick={() => choose(passage ? "passage" : "card")}>
        {passage ? "Préparer le texte avec ChatGPT" : "Corriger et expliquer avec ChatGPT"}
      </Button>
      {!passage && <Button tone="ghost" disabled={!text.trim()}
        onClick={() => choose("pronunciation")}>Phonétique seule</Button>}
    </div>
    {spec && text.trim() && <Request key={spec.prompt} spec={spec} apply={onApply} close={() => choose("")} />}
  </div>;
}
