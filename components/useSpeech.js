'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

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
      const operation = blob ? store.put(blob, ["openai", text]) : store.get(["openai", text]);
      let previous;
      if (!blob) operation.onsuccess = () => { if (!operation.result) previous = store.get(text); };
      tx.oncomplete = () => resolve(operation.result || previous?.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export default function useSpeech() {
  const [playing, setPlaying] = useState(null), [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [voices, setVoices] = useState([]), [voiceURI, setVoiceURI] = useState('');
  const audio = useRef(null), generation = useRef(0), current = useRef(null);
  const cache = useRef(new Map());
  const worker = useRef(null), context = useRef(null), source = useRef(null);
  useEffect(() => () => {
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
    setLoading(false);
    source.current?.stop(); source.current = null;
    window.speechSynthesis?.cancel(); current.current = null; setPlaying(null);
  }, []);
  const speak = useCallback((text, { id = text, rate = 1, audioUrl = null, repeat = 1, natural = false } = {}) => {
    stop(); setError('');
    if (!text?.trim()) return;
    const turn = generation.current;
    setPlaying(id);
    const speed = Math.max(.6, Math.min(1.2, rate));
    const times = Math.max(1, Math.min(3, repeat));
    function playBuffer(ac, buffer, remaining, playbackRate = 1) {
      if (generation.current !== turn) return;
      if (!remaining) { source.current = null; setPlaying(null); return; }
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
      const queue = Array.from({ length: times }, () => units).flat();
      function next(index) {
        if (generation.current !== turn) return;
        if (index >= queue.length) { setPlaying(null); current.current = null; return; }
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
    if (!natural || !window.indexedDB) return deviceVoice();
    async function playLocal() {
      setLoading(true);
      try {
        const phrase = text.trim();
        const blob = cache.current.get(phrase) || await localRecording(phrase);
        if (generation.current !== turn) return;
        if (!blob) return deviceVoice();
        const ac = context.current ||= new (window.AudioContext || window.webkitAudioContext)();
        await ac.resume();
        const buffer = await ac.decodeAudioData(await blob.arrayBuffer());
        if (generation.current !== turn) return;
        if (!cache.current.has(phrase) && blob.size <= 1_000_000) {
          if (cache.current.size >= 12) cache.current.delete(cache.current.keys().next().value);
          cache.current.set(phrase, blob);
        }
        playBuffer(ac, buffer, times, speed);
      } catch {
        if (generation.current === turn) deviceVoice();
      } finally {
        if (generation.current === turn) setLoading(false);
      }
    }
    void playLocal();
  }, [stop, voiceURI]);
  async function saveAudio(text, blob) {
    await localRecording(text.trim(), blob);
    cache.current.delete(text.trim());
  }
  return { speak, saveAudio, stop, playing, loading, error, voices, voiceURI, setVoiceURI };
}
