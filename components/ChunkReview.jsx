"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "./ui";
import { ChunkAudio, ChunkGuidance } from "./ChunkModels";
import { computeDue, reviewPreview } from "../lib/learning.mjs";
import { readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";

const choices = [
  ["again", "À revoir"],
  ["hard", "Difficile"],
  ["good", "Bien"],
  ["easy", "Facile"],
];
function stage(c) {
  return !c.reviews ? "new" : c.interval < 1 ? "learn" : "review";
}
function StudyCard({ card, speech, onEdit, rate, now, reverse, flip }) {
  const [open, reveal] = useState(false);
  const notes = readChunkNotes(card.notes || "");
  const meaning =
    notes.translation ||
    notes.meaning ||
    (card.back !== card.front && card.back);
  const hidden = reverse && !!meaning;
  const preview = reviewPreview(card, now);
  function answer(id) {
    speech.stop();
    rate(card, id);
  }
  useEffect(() => {
    function key(e) {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.shiftKey ||
        e.isComposing ||
        document.querySelector("dialog[open]") ||
        e.target.closest?.("input,textarea,select,[contenteditable=true]")
      )
        return;
      if (e.code === "Space") {
        if (e.target.closest?.("button,a,summary")) return;
        e.preventDefault();
        if (open) answer("good");
        else reveal(true);
      } else if (open && /^[1-4]$/.test(e.key)) {
        e.preventDefault();
        answer(choices[Number(e.key) - 1][0]);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="review-face">
      <div className="routine-heading wrap">
        <small>
          {card.level || "A2"} ·{" "}
          {
            { new: "Nouvelle", learn: "Apprentissage", review: "Révision" }[
              stage(card)
            ]
          }
        </small>
        {meaning && (
          <button
            className="text-button"
            onClick={() => {
              speech.stop();
              flip(!reverse);
              reveal(false);
            }}
          >
            {hidden ? "Français → sens" : "Sens → français"}
          </button>
        )}
        <button
          className="text-button"
          onClick={() => {
            speech.stop();
            onEdit(card);
          }}
        >
          Modifier
        </button>
      </div>
      <div className="recall-prompt">
        <h3 dir="auto">{hidden ? meaning : card.front}</h3>
        {!hidden && <ChunkAudio text={card.front} direction={voiceDirection(notes)} speech={speech} />}
      </div>
      {open ? (
        <>
          <div className="recall-answer">
            <strong dir="auto">
              {hidden
                ? card.front
                : meaning ||
                  notes.previous ||
                  "Quel est le sens de cette expression ?"}
            </strong>
            {hidden && <ChunkAudio text={card.front} direction={voiceDirection(notes)} speech={speech} />}
          </div>
          <div
            className="recall-grades"
            role="group"
            aria-label="Évaluer ma réponse"
          >
            {choices.map(([id, label], i) => (
              <button
                key={id}
                data-grade={id}
                aria-keyshortcuts={String(i + 1)}
                onClick={() => answer(id)}
              >
                <small>{preview[id].label}</small>
                <strong>{label}</strong>
              </button>
            ))}
          </div>
          <details className="chunk-entry">
            <summary>Explication et dialogue</summary>
            <div className="chunk-detail">
              <ChunkGuidance
                card={card}
                notes={card.notes || ""}
                speech={speech}
                onExplain={() => onEdit(card)}
              />
            </div>
          </details>
        </>
      ) : (
        <Button
          onClick={(e) => {
            e.currentTarget.blur();
            reveal(true);
          }}
        >
          Afficher la réponse
        </Button>
      )}
      <small className="recall-keys">
        Espace ·{" "}
        {open ? "Bien   /   1 à 4 · Choisir une note" : "Afficher la réponse"}
      </small>
    </div>
  );
}

export default function ChunkReview({
  cards,
  speech,
  now,
  onRate,
  onEdit,
  onUndo,
}) {
  const [last, remember] = useState(null);
  const [reverse, flip] = useState(false);
  const [ahead, advance] = useState(null);
  const active = useMemo(() => cards.filter((c) => !c.suspended), [cards]);
  const due = computeDue(active, now);
  const groups = { new: [], learn: [], review: [] };
  for (const item of due) groups[stage(item)].push(item);
  const [next] = active
    .filter((c) => stage(c) === "learn" && c.dueAt > now)
    .sort((a, b) => a.dueAt - b.dueAt);
  // Keep the current prompt stable when another learning step becomes due.
  const [focus, pin] = useState(null);
  const card =
    due.find((c) => c.id === focus) ||
    groups.learn[0] ||
    groups.review[0] ||
    groups.new[0] ||
    (ahead && next?.id === ahead ? next : null);
  useEffect(() => {
    pin(card?.id);
  }, [card?.id]);
  const canUndo =
    last &&
    cards.some(
      (c) =>
        c.id === last.before.id &&
        c.reviews === last.before.reviews + 1 &&
        c.lastReviewedAt === last.at,
    );
  function rate(before, id) {
    const at = onRate(before, id);
    remember({ before, at });
    advance(null);
  }
  useEffect(() => () => speech.stop(), [speech.stop]);
  const firstDue = active.reduce(
    (time, c) => Math.min(time, c.dueAt),
    Infinity,
  );
  return (
    <>
      <div className="routine-heading wrap">
        <h3>Mes cartes · {active.length}</h3>
        {canUndo && (
          <button
            className="text-button"
            onClick={() => {
              speech.stop();
              pin(last.before.id);
              onUndo(last);
              remember(null);
              advance(null);
            }}
          >
            Annuler la dernière note
          </button>
        )}
      </div>
      <div className="recall-counts" aria-label="Cartes de la séance">
        {[
          ["new", "Nouvelles"],
          ["learn", "En cours"],
          ["review", "À réviser"],
        ].map(([id, label]) => (
          <div key={id} data-queue={id}>
            <strong>
              {id === "learn"
                ? active.filter((c) => stage(c) === "learn").length
                : groups[id].length}
            </strong>
            {label}
          </div>
        ))}
      </div>
      {card ? (
        <StudyCard
          key={card.id + ":" + card.reviews}
          {...{ card, speech, onEdit, now, rate, reverse, flip }}
        />
      ) : (
        <div className="stack-sm">
          <h3>
            {!cards.length
              ? "Votre première expression"
              : active.length
                ? next
                  ? "En attente de la prochaine carte"
                  : "Session terminée"
                : "Toutes tes cartes sont en pause"}
          </h3>
          {!cards.length && (
            <p>Enregistre une carte dans Mes chunks pour commencer.</p>
          )}
          {Number.isFinite(firstDue) && (
            <p>
              Prochaine carte le{" "}
              {new Date(firstDue).toLocaleString("fr-FR", {
                dateStyle: "short",
                timeStyle: "short",
              })}
              .
            </p>
          )}
          {next && next.dueAt - now <= 20 * 60000 && (
            <Button tone="secondary" onClick={() => advance(next.id)}>
              Avancer la prochaine carte en apprentissage
            </Button>
          )}
        </div>
      )}
    </>
  );
}
