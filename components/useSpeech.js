'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { narrate } from '../lib/gemini.mjs';

// Keep explicitly generated recordings out of the shared progress document.
async function localRecording(text, blob) {
  const db = await new Promise((resolve, reject) => {
    const open = indexedDB.open("saif-french-voice", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("pronunciations");
    open.onsuccess = () => resolve(open.result);
    open.onerror = open.onblocked = () => reject(new Error("Stockage indisponible"));
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("pronunciations", blob === undefined ? "readonly" : "readwrite");
      const store = tx.objectStore("pronunciations");
      const operation = blob === null ? store.delete(text) : blob ? store.put(blob, text) : store.get(text);
      tx.oncomplete = () => resolve(operation.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

// Safari may require a second gesture once the WAV is available. Keep the
// same player and blob for that gesture so it never costs another request.
export default function useSpeech(apiKey = "") {
  const [playing, setPlaying] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resume, setResume] = useState(null);
  const player = useRef(null);
  const active = useRef(null);
  const cache = useRef(new Map());

  const cancel = useCallback(() => {
    const job = active.current;
    if (!job) return;
    active.current = null;
    job.controller.abort();
    clearTimeout(job.timer);
    if (job.url) {
      const audio = player.current;
      audio.onended = audio.onerror = audio.onplaying = audio.onpause = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(job.url);
    }
  }, []);

  const stop = useCallback(() => {
    cancel();
    setPlaying(null);
    setLoading(false);
    setResume(null);
    setError("");
  }, [cancel]);

  useEffect(() => {
    cache.current.clear();
    stop();
    return cancel;
  }, [apiKey, stop, cancel]);

  const speak = useCallback(async (text, { id = text, rate = 1, repeat = 1, onEnd, turns, regenerate = false } = {}) => {
    stop();
    if (!text?.trim()) return;
    const job = { controller: new AbortController() };
    active.current = job;
    const current = () => active.current === job;
    const phrase = turns ? "scene-v1:" + JSON.stringify(turns) : text.trim();
    const fail = message => {
      if (!current()) return;
      stop();
      setError(message);
    };
    setPlaying(id);
    setLoading(true);
    try {
      const audio = player.current ||= new window.Audio();
      // Never read legacy device or OpenAI recordings.
      let blob = !regenerate && cache.current.get(phrase);
      if (!blob && !regenerate) {
        blob = await Promise.race([
          localRecording(phrase).catch(() => null),
          new Promise(resolve => { job.timer = setTimeout(() => resolve(null), 1500); }),
        ]);
        clearTimeout(job.timer);
      }
      if (!current()) return;
      if (!blob) {
        blob = await narrate(apiKey, text.trim(), { turns, conversational: true, signal: job.controller.signal });
        if (!current()) return;
        if (turns || regenerate) {
          void localRecording(phrase, blob).catch(() => {
            if (regenerate && current()) setError("Audio prêt, mais le stockage local est indisponible.");
          });
        }
      }
      cache.current.delete(phrase);
      if (blob.size <= (turns ? 6_000_000 : 1_000_000)) {
        if (cache.current.size >= 12) cache.current.delete(cache.current.keys().next().value);
        cache.current.set(phrase, blob);
      }
      let remaining = Math.max(1, Math.min(3, repeat));
      const invalid = () => {
        if (!current()) return;
        cache.current.delete(phrase);
        void localRecording(phrase, null).catch(() => {});
        fail("Impossible de lire cet audio Gemini. Réessaie la génération.");
      };
      const prompt = () => {
        if (!current()) return;
        clearTimeout(job.timer);
        setLoading(false);
        setResume(() => play);
      };
      function play() {
        if (!current()) return;
        setResume(null);
        clearTimeout(job.timer);
        job.timer = setTimeout(prompt, 5000);
        audio.playbackRate = Math.max(.6, Math.min(1.2, rate));
        audio.play().catch(err => err.name === "NotSupportedError" ? invalid() : prompt());
      }
      audio.onplaying = () => {
        if (!current()) return;
        clearTimeout(job.timer);
        setResume(null);
        setLoading(false);
      };
      audio.onpause = () => { if (!audio.ended) prompt(); };
      audio.onerror = invalid;
      audio.onended = () => {
        if (!current()) return;
        if (--remaining > 0) {
          audio.currentTime = 0;
          play();
        } else {
          cancel();
          setPlaying(null);
          setResume(null);
          setLoading(false);
          onEnd?.();
        }
      };
      job.url = URL.createObjectURL(blob);
      audio.src = job.url;
      play();
    } catch (err) {
      fail(err.message || "Impossible de lire la voix Gemini.");
    }
  }, [apiKey, stop, cancel]);
  return { speak, stop, playing, loading, error, resume };
}
