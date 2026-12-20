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
      const tx = db.transaction("pronunciations", blob ? "readwrite" : "readonly");
      const store = tx.objectStore("pronunciations");
      const operation = blob ? store.put(blob, text) : store.get(text);
      // Previously generated audio remains playable offline.
      let previous;
      if (!blob) operation.onsuccess = () => {
        if (!operation.result) previous = store.get(["openai", text]);
      };
      tx.oncomplete = () => resolve(operation.result || previous?.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export default function useSpeech(apiKey = "") {
  const [playing, setPlaying] = useState(null), [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [voices, setVoices] = useState([]), [voiceURI, setVoiceURI] = useState('');
  const audio = useRef(null), generation = useRef(0), current = useRef(null);
  const request = useRef(null), cache = useRef(new Map());
  const worker = useRef(null), context = useRef(null), source = useRef(null);
  useEffect(() => () => {
    request.current?.abort();
    worker.current?.terminate(); worker.current = null;
    context.current?.close(); context.current = null;
  }, []);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return () => { generation.current++; audio.current?.pause(); };
    const update = () => setVoices(synth.getVoices().filter(v => /^fr[-_]/i.test(v.lang) || v.lang === 'fr'));
    update(); synth.addEventListener('voiceschanged', update);
    return () => { synth.removeEventListener('voiceschanged', update); generation.current++; synth.cancel(); audio.current?.pause(); };
  }, []);
  const stop = useCallback(() => {
    generation.current++; audio.current?.pause(); audio.current = null;
    request.current?.abort(); request.current = null; setLoading(false);
    source.current?.stop(); source.current = null;
    window.speechSynthesis?.cancel(); current.current = null; setPlaying(null);
  }, []);
  useEffect(() => {
    cache.current.clear();
    stop();
  }, [apiKey, stop]);
  const speak = useCallback((text, { id = text, rate = 1, audioUrl = null, repeat = 1, onEnd, turns, natural = false, regenerate = false } = {}) => {
    stop(); setError('');
    if (!text?.trim()) return;
    const turn = generation.current;
    setPlaying(id);
    const speed = Math.max(.6, Math.min(1.2, rate));
    const times = Math.max(1, Math.min(3, repeat));
    function playBuffer(ac, buffer, remaining, playbackRate = 1) {
      if (generation.current !== turn) return;
      if (!remaining) { source.current = null; setPlaying(null); onEnd?.(); return; }
      const node = ac.createBufferSource();
      source.current = node;
      node.buffer = buffer;
      node.playbackRate.value = playbackRate;
      node.connect(ac.destination);
      node.onended = () => playBuffer(ac, buffer, remaining - 1, playbackRate);
      node.start();
    }
    if (audioUrl) {
      const player = new Audio(audioUrl); player.playbackRate = rate; audio.current = player;
      player.onended = () => { if (turn === generation.current) setPlaying(null); };
      player.onerror = () => { if (turn === generation.current) { setPlaying(null); setError('Cet audio est indisponible. Choisissez « Voix de l’appareil ».'); } };
      player.play().catch(() => { if (turn === generation.current) { setPlaying(null); setError('Touchez de nouveau Écouter pour lancer le son.'); } });
      return;
    }
    function fallback() {
      if (turn !== generation.current) return;
      function fail() {
        if (turn !== generation.current) return;
        setPlaying(null); setError("Audio indisponible. Vérifiez les autorisations audio du navigateur.");
        worker.current?.terminate(); worker.current = null;
      }
      try {
        const ac = context.current ||= new (window.AudioContext || window.webkitAudioContext)();
        const ready = ac.resume();
        const engine = worker.current ||= new Worker("/voice/fr.js");
        engine.onerror = fail;
        engine.onmessage = async ({data}) => {
          if (data.id !== turn || generation.current !== turn) return;
          if (data.error) return fail();
          try {
            const buffer = await ac.decodeAudioData(data.wav);
            await ready;
            playBuffer(ac, buffer, times);
          } catch { fail(); }
        };
        engine.postMessage({id:turn,text,speed:Math.round(152 * speed)});
      } catch { fail(); }
    }
    function deviceVoice() {
      if (generation.current !== turn) return;
      const all = window.speechSynthesis?.getVoices() || [];
      const french = all.filter(voice => /^fr(?:[-_]|$)/i.test(voice.lang));
      const voice = french.find(v => v.voiceURI === voiceURI)
        || french.find(v => /^fr[-_]FR$/i.test(v.lang) && !v.localService)
        || french.find(v => /^fr[-_]FR$/i.test(v.lang))
        || french[0];
      if (!voice || !window.SpeechSynthesisUtterance) return fallback();
      const units = text.match(/[^.!?\n]+[.!?\n]*/g) || [text];
      // Keep long PDF paragraphs within the device voice's utterance limit.
      const phrases = units.flatMap(s=>s.match(/.{1,180}(?:\s|$)|\S+/gu)||[s]);
      const queue = Array.from({ length: times }, () => phrases).flat();
      function next(index) {
        if (generation.current !== turn) return;
        if (index >= queue.length) { setPlaying(null); current.current = null; onEnd?.(); return; }
        const utterance = new window.SpeechSynthesisUtterance(queue[index]);
        current.current = utterance;
        utterance.lang = voice.lang;
        utterance.rate = speed;
        utterance.voice = voice;
        utterance.onend = () => next(index + 1);
        utterance.onerror = e => {
          if (generation.current !== turn) return;
          if (e.error === "canceled" || e.error === "interrupted") setPlaying(null);
          else fallback();
        };
        window.speechSynthesis.speak(utterance);
      }
      next(0);
    }
    if (!natural || (!apiKey && !window.indexedDB)) return deviceVoice();

    async function playGemini() {
      const controller = new AbortController();
      request.current = controller;
      setLoading(true);
      try {
        // Start audio while the browser still has the user's click, before the network request.
        const ac = context.current ||= new (window.AudioContext || window.webkitAudioContext)();
        const resume = ac.resume();
        const phrase = turns ? "scene-v1:"+JSON.stringify(turns) : text.trim();
        const [, cached] = await Promise.all([
          resume,
          regenerate ? null : cache.current.get(phrase) || localRecording(phrase).catch(() => null),
        ]);
        if (generation.current !== turn) return;
        if (!cached && !apiKey) return deviceVoice();
        const blob = cached || await narrate(apiKey, text.trim(), { turns, conversational: true, signal: controller.signal });
        if (generation.current !== turn) return;
        const buffer = await ac.decodeAudioData(await blob.arrayBuffer());
        if (generation.current !== turn) return;
        if (turns && !cached && !regenerate) void localRecording(phrase,blob).catch(()=>{});
        if (regenerate) {
          try {
            await localRecording(phrase, blob);
          } catch {
            if (generation.current === turn) setError("Son généré, mais le stockage local est indisponible.");
          }
          if (generation.current !== turn) return;
          cache.current.delete(phrase);
        }
        if (!cache.current.has(phrase) && blob.size <= (turns ? 6_000_000 : 1_000_000)) {
          if (cache.current.size >= 12) cache.current.delete(cache.current.keys().next().value);
          cache.current.set(phrase, blob);
        }
        playBuffer(ac, buffer, times, speed);
      } catch (err) {
        controller.abort();
        if (generation.current !== turn) return;
        if (turns) {
          setPlaying(null); setError((err.message || "Audio non disponible.")+" Choisis la voix de l’appareil ou réessaie Gemini.");
        } else if (regenerate) {
          setPlaying(null);
          setError(err.message || "Impossible de générer la prononciation.");
        } else deviceVoice();
      } finally {
        if (generation.current === turn) {
          request.current = null;
          setLoading(false);
        }
      }
    }
    void playGemini();
  }, [stop, voiceURI, apiKey]);
  return { speak, stop, playing, loading, error, voices, voiceURI, setVoiceURI };
}
