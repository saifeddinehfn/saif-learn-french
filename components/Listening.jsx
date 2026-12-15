"use client";
import { useEffect, useState } from "react";
import ChatGPTDraft from "./ChatGPTDraft";
import SpeedAudio from "./SpeedAudio";
import { Button } from "./ui";
import { sample } from "../lib/routine.mjs";
async function cacheSlot(text) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  const hash = Array.from(new Uint8Array(bytes), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
  return {
    cache: await caches.open("saif-french-audio-v1"),
    path: "/__audio/" + hash,
  };
}
export function Listening({ notes, note, level, shadow, speech }) {
  const [audio, setAudio] = useState(null);
  const excerpt = notes.excerpt || sample;
  useEffect(() => {
    let active = true;
    setAudio(null);
    cacheSlot(excerpt)
      .then(async ({ cache, path }) => {
        const hit = await cache.match(path);
        if (hit) {
          const blob = await hit.blob();
          if (active) setAudio({ text: excerpt, blob });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [excerpt]);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!audio || audio.text !== excerpt) {
      setUrl("");
      return;
    }
    const url = URL.createObjectURL(audio.blob);
    setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audio, excerpt]);
  return (
    <div className="routine-stack">
      <h2>{shadow ? "Imiter mon extrait" : "Mon extrait du jour"}</h2>
      {!shadow && (
        <>
          <p className="caption">Objectif : au moins 3 minutes d’écoute, adaptées à votre niveau.</p>
          <label>
            Sujet ou situation
            <textarea
              value={notes.topic || ""}
              maxLength={1500}
              onChange={(e) => note("topic", e.target.value)}
              placeholder="Par exemple, demander un changement d’horaire au travail"
            />
          </label>
          <ChatGPTDraft text={notes.topic || ""} level={level} passage onApply={({passage}) => {
            speech.stop();
            note("excerpt", passage);
          }} />
        </>
      )}
      {url && (
        <SpeedAudio
          key={url}
          controls
          src={url}
          aria-label="Écouter la narration enregistrée"
        />
      )}
      <div className="row wrap">
        <Button
          tone="ghost"
          onClick={() =>
            speech.playing
              ? speech.stop()
              : speech.speak(excerpt, { rate: shadow ? 0.85 : 1 })
          }
        >
          {speech.playing ? "Arrêter" : "Voix de l’appareil"}
        </Button>
      </div>
      {speech.error && <p role="alert">{speech.error}</p>}
      <details>
        <summary>Transcription française</summary>
        <p style={{ whiteSpace: "pre-line" }}>{excerpt}</p>
      </details>
      <details>
        <summary>Utiliser mon propre texte</summary>
        <label>
          Mon extrait
          <textarea
            value={notes.excerpt || ""}
            maxLength={10000}
            onChange={(e) => note("excerpt", e.target.value)}
          />
        </label>
      </details>
    </div>
  );
}
