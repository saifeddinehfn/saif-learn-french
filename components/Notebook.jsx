"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Arabic } from "./ui";
import {ChunkAction,CorrectedText} from "./ChunkAction";
import { correctPage } from "../lib/gemini.mjs";

const storage = "saif-writing-v1";
const blank = () => ({
  id: crypto.randomUUID(),
  title: "",
  kind: "Chunks",
  text: "",
  ink: [],
  mode: "Clavier",
  results: {},
});
const W = 960,
  H = 720;
function draw(ctx, points) {
  if (!points.length) return;
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = "#142e58";
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points) ctx.lineTo(...point);
  if (points.length === 1) ctx.lineTo(points[0][0] + 0.1, points[0][1]);
  ctx.stroke();
}
function picture(ink) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, W, H);
  for (const line of ink) draw(ctx, line);
  return canvas.toDataURL().split(",")[1];
}
function Pad({ ink, update, onDrawing }) {
  const canvas = useRef(null),
    stroke = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    for (const line of ink) draw(ctx, line);
  }, [ink]);
  function point(e) {
    const box = canvas.current.getBoundingClientRect();
    return [
      Math.round(((e.clientX - box.left) * W) / box.width),
      Math.round(((e.clientY - box.top) * H) / box.height),
    ];
  }
  function move(e) {
    const line = stroke.current;
    if (line?.id !== e.pointerId) return;
    const next = point(e);
    draw(canvas.current.getContext("2d"), [line.points.at(-1), next]);
    line.points.push(next);
  }
  function finish(e) {
    if (stroke.current?.id !== e.pointerId) return;
    update([...ink, stroke.current.points]);
    stroke.current = null;
    onDrawing(false);
  }
  return (
    <>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        aria-label="Écrire au stylet ou au doigt"
        className="paper"
        onPointerDown={(e) => {
          if (stroke.current || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          onDrawing(true);
          stroke.current = { id: e.pointerId, points: [point(e)] };
          draw(canvas.current.getContext("2d"), stroke.current.points);
        }}
        onPointerMove={move}
        onPointerCancel={finish}
        onPointerUp={finish}
        onLostPointerCapture={finish}
      />
      <div className="row wrap">
        <Button
          tone="ghost"
          disabled={!ink.length}
          onClick={() => update(ink.slice(0, -1))}
        >
          Annuler le trait
        </Button>
        <Button
          tone="ghost"
          disabled={!ink.length}
          onClick={() => {
            if (window.confirm("Effacer les traits de cette page ?"))
              update([]);
          }}
        >
          Effacer
        </Button>
      </div>
    </>
  );
}

export default function Notebook({ apiKey, settings, cards, openChunk }) {
  const [excerpt,pick]=useState("");
  const [loaded] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storage));
      if (saved?.pages?.length) return saved;
    } catch {
      return { pages: [blank()], blocked: true };
    }
    return { pages: [blank()] };
  });
  const [pages, setPages] = useState(loaded.pages),
    [id, select] = useState(loaded.id || loaded.pages[0].id);
  const [auto, toggle] = useState(false),
    [drawing, pen] = useState(false);
  const [status, report] = useState(""),
    [warning, warn] = useState("");
  const [ticket, queue] = useState(null);
  const page = pages.find((p) => p.id === id) || pages[0];
  const { ink, text, mode, kind, results } = page;
  const hand = mode === "Stylet",
    result = results[mode];
  useEffect(()=>pick(""),[page.id,mode,text]);
  const ready = hand ? ink.length > 0 : !!text.trim();
  useEffect(() => {
    try {
      if (loaded.blocked) throw Error();
      localStorage.setItem(storage, JSON.stringify({ pages, id }));
      warn("");
    } catch {
      warn(
        "Sauvegarde locale indisponible. Copie tes notes avant de quitter cette page.",
      );
    }
  }, [pages, id, loaded]);
  function patch(data) {
    setPages((list) =>
      list.map((p) => (p.id === page.id ? { ...p, ...data } : p)),
    );
  }
  function stop() {
    queue(null);
    report("");
    pen(false);
  }
  function edit(data) {
    patch({ ...data, results: data.kind ? {} : { ...results, [mode]: null } });
    report("");
    queue(auto ? { delay: hand ? 2800 : 1600 } : null);
  }
  useEffect(() => {
    if (!apiKey || !ready || !ticket || drawing) return;
    const req = new AbortController();
    const timer = setTimeout(async () => {
      report("Correction en cours…");
      try {
        const answer = await correctPage(
          apiKey,
          { kind, text: hand ? "" : text, png: hand ? picture(ink) : null },
          req.signal,
        );
        if (req.signal.aborted) return;
        setPages((list) =>
          list.map((p) =>
            p.id === id
              ? { ...p, results: { ...p.results, [mode]: answer } }
              : p,
          ),
        );
        report("");
      } catch (e) {
        if (!req.signal.aborted) report(e.message);
      } finally {
        if (!req.signal.aborted) queue(null);
      }
    }, ticket.delay);
    return () => {
      clearTimeout(timer);
      req.abort();
    };
  }, [id, kind, text, ink, mode, hand, apiKey, ticket, drawing, ready]);
  return (
    <section className="panel routine-stack notebook">
      <div className="routine-heading wrap">
        <h1>Mon cahier</h1>
        <Button
          onClick={() => {
            stop();
            const p = blank();
            setPages([p, ...pages]);
            select(p.id);
          }}
        >
          Nouvelle page
        </Button>
      </div>
      <small role={warning ? "alert" : undefined}>
        {warning || "Pages enregistrées dans ce navigateur uniquement."}
      </small>
      <label>
        Mes pages
        <select
          value={id}
          onChange={(e) => {
            stop();
            select(e.target.value);
          }}
        >
          {pages.map((p, i) => (
            <option key={p.id} value={p.id}>
              {p.title || p.text.slice(0, 40) || "Page " + (pages.length - i)}
            </option>
          ))}
        </select>
      </label>
      <input
        aria-label="Titre de la page"
        placeholder="Titre de la page"
        maxLength={90}
        value={page.title}
        onChange={(e) => patch({ title: e.target.value })}
      />
      <div className="routine-heading wrap">
        <div className="row wrap">
          {["Chunks", "Texte"].map((k) => (
            <Button
              key={k}
              tone={kind === k ? "primary" : "ghost"}
              aria-pressed={kind === k}
              onClick={() => {
                if (kind !== k) edit({ kind: k });
              }}
            >
              {k}
            </Button>
          ))}
        </div>
        <div className="row wrap">
          {["Clavier", "Stylet"].map((m) => (
            <Button
              key={m}
              tone={mode === m ? "secondary" : "ghost"}
              aria-pressed={mode === m}
              onClick={() => {
                stop();
                patch({ mode: m });
              }}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>
      {hand ? (
        <Pad
          key={id}
          ink={ink}
          onDrawing={pen}
          update={(value) => edit({ ink: value })}
        />
      ) : (
        <textarea
          className="paper"
          aria-label="Mon texte"
          onSelect={e=>pick(text.slice(e.target.selectionStart,e.target.selectionEnd).trim())}
          value={text}
          lang="fr"
          placeholder={
            kind === "Chunks"
              ? "Une expression par ligne…"
              : "Raconte ta journée…"
          }
          onChange={(e) => edit({ text: e.target.value })}
        />
      )}
      {!hand&&text.trim()&&(excerpt||kind==="Chunks"&&!text.trim().includes("\n")?
        <ChunkAction text={excerpt||text} deck="Écriture" cards={cards} openChunk={openChunk}/>:
        <small>Sélectionne un passage pour l’ajouter à Mes chunks.</small>)}
      <small>
        Le clavier et le stylet ont chacun leur brouillon. Seul le brouillon
        visible est envoyé à Gemini pour correction. En mode automatique, chaque
        pause peut utiliser ton quota.
      </small>
      <div className="row wrap">
        <label className="row">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => {
              if (!apiKey) return settings();
              toggle(e.target.checked);
              stop();
              if (e.target.checked && ready) queue({ delay: 1600 });
            }}
          />
          Correction automatique
        </label>
        <Button
          disabled={!ready && !!apiKey}
          onClick={() => (apiKey ? queue({ delay: 0 }) : settings())}
        >
          {apiKey ? "Corriger maintenant" : "Configurer Gemini"}
        </Button>
      </div>
      <div role="status">
        {status || (ticket && ready ? "En attente d’une pause…" : "")}
      </div>
      {result && (
        <article className="stack-sm tutor-answer">
          {hand && (
            <>
              <h3>Lecture du manuscrit</h3>
              <div>{result.original}</div>
            </>
          )}
          <h3>Proposition de correction</h3>
          <CorrectedText key={result.corrected} text={result.corrected} cards={cards} openChunk={openChunk} deck="Écriture"/>
          <Arabic>{result.explanation}</Arabic>
          <Button
            tone="secondary"
            onClick={() => {
              stop();
              const p = {
                ...blank(),
                title: (page.title || "Page") + " · Correction",
                kind,
                text: result.corrected,
              };
              setPages([p, ...pages]);
              select(p.id);
            }}
          >
            Copier dans une nouvelle page
          </Button>
        </article>
      )}
      <button
        className="text-button"
        onClick={() => {
          if (!window.confirm("Supprimer cette page et ses deux brouillons ?"))
            return;
          stop();
          const rest =
            pages.length === 1 ? [blank()] : pages.filter((p) => p.id !== id);
          setPages(rest);
          select(rest[0].id);
        }}
      >
        Supprimer cette page
      </button>
    </section>
  );
}
