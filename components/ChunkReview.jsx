"use client";
import { useState, useMemo, useEffect } from "react";
import { Button, Pill } from "./ui";
import { ChunkAudio, ChunkGuidance } from "./ChunkModels";
import { computeDue, reviewPreview } from "../lib/learning.mjs";
import { readChunkNotes } from "../lib/chunk-guidance.mjs";

const ratings = {
  again: "À répéter",
  hard: "Difficile",
  good: "Bien",
  easy: "Facile",
  veryEasy: "Très facile",
};
function loadRound(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(ids?.done) && Array.isArray(ids.later))
      return { done: new Set(ids.done), later: ids.later };
  } catch {}
  return { done: new Set(), later: [] };
}

function Flashcard({ card, speech, onEdit, children, reverse, flip }) {
  const [open, reveal] = useState(false);
  const notes = readChunkNotes(card.notes || "");
  const meaning =
    notes.translation ||
    notes.meaning ||
    (card.back !== card.front && card.back);

  const hidden = reverse && !!meaning;
  return (
    <div className="routine-stack review-face">
      <div className="routine-heading wrap">
        <Pill>{card.level || "A2"}</Pill>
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
      {hidden && (
        <>
          <h3 dir="auto">{meaning}</h3>
          <p>Retrouve la phrase en français à voix haute.</p>
        </>
      )}
      {(!hidden || open) && (
        <>
          <h3 lang="fr">{card.front}</h3>
          <ChunkAudio text={card.front} speech={speech} />
        </>
      )}
      {!open ? (
        <>
          {!hidden && (
            <p>
              Que veut dire cette expression ? Imagine une situation où tu
              pourrais la dire.
            </p>
          )}
          <Button icon="eye" onClick={() => reveal(true)}>
            {hidden ? "Voir la phrase" : "Voir le sens"}
          </Button>
        </>
      ) : (
        <>
          <ChunkGuidance
            card={card}
            notes={card.notes || ""}
            speech={speech}
            onExplain={() => onEdit(card)}
          />
          {children}
        </>
      )}
    </div>
  );
}

function Round({
  cards,
  due,
  scheduled,
  speech,
  onRate,
  onEdit,
  now,
  scope,
  showAll,
}) {
  const key = "saif-saved-round-v1:" + scope;
  const [{ done, later }, mark] = useState(() => loadRound(key));
  const [reverse, flip] = useState(false);
  const [warning, warn] = useState(false);
  const remaining = useMemo(
    () => cards.filter((c) => !done.has(c.id)),
    [cards, done],
  );

  const current = useMemo(() => {
    if (!remaining.length) return null;
    const postponed = new Set(later);
    const first = remaining.find((c) => !postponed.has(c.id));
    if (first) return first;
    const byId = new Map(remaining.map((c) => [c.id, c]));
    return byId.get(later.find((id) => byId.has(id)));
  }, [remaining, later]);
  const card = scheduled ? due[0] : current;
  const finished = cards.length - remaining.length;
  function persist(next, tail = []) {
    mark({ done: next, later: tail });
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ done: [...next], later: tail }),
      );
      warn(false);
    } catch {
      warn(true);
    }
  }
  function restart() {
    speech.stop();
    persist(new Set());
  }
  if (scheduled && !card) {
    const next = Math.min(...cards.map((c) => c.dueAt));
    return (
      <div className="stack-sm">
        <h3>Révisions terminées</h3>
        {Number.isFinite(next) && (
          <p>
            Prochaine carte le{" "}
            {new Date(next).toLocaleString("fr-FR", {
              dateStyle: "short",
              timeStyle: "short",
            })}
            .
          </p>
        )}
        <Button tone="secondary" onClick={showAll}>
          Revoir mes cartes maintenant
        </Button>
      </div>
    );
  }
  if (!card)
    return (
      <div className="stack-sm">
        {warning && (
          <small role="alert">Le stockage local est indisponible.</small>
        )}
        <h3>
          Tour terminé · {cards.length} / {cards.length}
        </h3>
        <p>Les nouvelles cartes enregistrées apparaîtront ici.</p>
        <Button onClick={restart}>Refaire le tour</Button>
      </div>
    );
  const previews = scheduled ? reviewPreview(card, now) : null;
  return (
    <>
      {scheduled ? (
        <Pill>{due.length} à revoir</Pill>
      ) : (
        <div className="stack-sm">
          <div className="routine-heading wrap">
            <strong>
              {finished} / {cards.length} révisées
            </strong>
            {(finished > 0 || later.length > 0) && (
              <button className="text-button" onClick={restart}>
                Reprendre du début
              </button>
            )}
          </div>
          <progress
            style={{ width: "100%", accentColor: "var(--blue)" }}
            aria-label="Cartes révisées"
            value={finished}
            max={cards.length}
          />
          <small>
            Tour libre enregistré sur cet appareil. Les dates de révision
            restent inchangées.
          </small>
          {warning && (
            <small role="alert">
              Progression temporaire. Le stockage local est indisponible.
            </small>
          )}
        </div>
      )}
      <Flashcard key={card.id} {...{ card, speech, onEdit, reverse, flip }}>
        {scheduled ? (
          <div className="row wrap">
            {Object.entries(ratings).map(([id, label]) => (
              <Button
                key={id}
                tone="secondary"
                onClick={() => {
                  speech.stop();
                  onRate(card, id);
                }}
              >
                {label} · {previews[id].label}
              </Button>
            ))}
          </div>
        ) : (
          <div className="row wrap">
            {remaining.length > 1 && (
              <Button
                tone="secondary"
                onClick={() => {
                  speech.stop();
                  persist(done, [
                    ...later.filter((id) => id !== card.id),
                    card.id,
                  ]);
                }}
              >
                Revoir en fin de tour
              </Button>
            )}
            <Button
              onClick={() => {
                speech.stop();
                persist(
                  new Set([...done, card.id]),
                  later.filter((id) => id !== card.id),
                );
              }}
            >
              {remaining.length === 1 ? "Terminer le tour" : "Carte suivante"}
            </Button>
          </div>
        )}
      </Flashcard>
    </>
  );
}

export default function ChunkReview({
  cards,
  level,
  speech,
  now,
  onRate,
  onEdit,
}) {
  const [scheduled, schedule] = useState(false);
  const [local, filter] = useState(false);
  const active = useMemo(() => cards.filter((c) => !c.suspended), [cards]);
  const subset = useMemo(
    () => active.filter((c) => (c.level || "A2") === level),
    [active, level],
  );
  const selected = local ? subset : active;
  const due = computeDue(selected, now);
  const scope = local ? level : "all";
  useEffect(() => () => speech.stop(), [speech.stop]);
  if (!active.length)
    return (
      <div className="stack-sm">
        <h3>
          {cards.length
            ? "Toutes tes cartes sont en pause"
            : "Votre première expression"}
        </h3>
        <p>
          Seules tes cartes enregistrées apparaissent ici. Ajoute un chunk pour
          commencer.
        </p>
      </div>
    );
  return (
    <>
      <h3>Réviser mes cartes</h3>
      <div className="row wrap" role="group" aria-label="Niveaux de révision">
        <Button
          tone={local ? "ghost" : "secondary"}
          aria-pressed={!local}
          onClick={() => {
            speech.stop();
            filter(false);
          }}
        >
          Tous les niveaux ({active.length})
        </Button>
        <Button
          tone={local ? "secondary" : "ghost"}
          aria-pressed={local}
          onClick={() => {
            speech.stop();
            filter(true);
          }}
        >
          {level} ({subset.length})
        </Button>
      </div>
      {!selected.length ? (
        <p>Aucune carte enregistrée à ce niveau.</p>
      ) : (
        <>
          <div className="row wrap" role="group" aria-label="Mode de révision">
            <Button
              tone={scheduled ? "ghost" : "primary"}
              aria-pressed={!scheduled}
              onClick={() => {
                speech.stop();
                schedule(false);
              }}
            >
              Tour libre
            </Button>
            <Button
              tone={scheduled ? "primary" : "ghost"}
              aria-pressed={scheduled}
              onClick={() => {
                speech.stop();
                schedule(true);
              }}
            >
              À échéance ({due.length})
            </Button>
          </div>
          <Round
            key={scope + scheduled}
            {...{ speech, now, onRate, onEdit, scheduled, due, scope }}
            cards={selected}
            showAll={() => schedule(false)}
          />
        </>
      )}
    </>
  );
}
