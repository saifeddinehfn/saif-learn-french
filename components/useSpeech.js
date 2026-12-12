'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function useSpeech() {
  const [playing, setPlaying] = useState(null), [error, setError] = useState('');
  const [voices, setVoices] = useState([]), [voiceURI, setVoiceURI] = useState('');
  const audio = useRef(null), generation = useRef(0), current = useRef(null);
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
    source.current?.stop(); source.current = null;
    window.speechSynthesis?.cancel(); current.current = null; setPlaying(null);
  }, []);
  const speak = useCallback((text, { id = text, rate = 1, audioUrl = null, repeat = 1 } = {}) => {
    stop(); setError('');
    if (!text?.trim()) return;
    const turn = generation.current;
    setPlaying(id);
    if (audioUrl) {
      const player = new Audio(audioUrl); player.playbackRate = rate; audio.current = player;
      player.onended = () => { if (turn === generation.current) setPlaying(null); };
      player.onerror = () => { if (turn === generation.current) { setPlaying(null); setError('Cet audio est indisponible. Choisissez « Voix de l’appareil ».'); } };
      player.play().catch(() => { if (turn === generation.current) { setPlaying(null); setError('Touchez de nouveau Écouter pour lancer le son.'); } });
      return;
    }
    const all = window.speechSynthesis?.getVoices() || [];
    const voice = all.find(v => v.voiceURI === voiceURI) || all.find(v => v.lang === 'fr-FR') || all.find(v => /^fr[-_]/i.test(v.lang));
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
            function play(n) {
              if (generation.current !== turn) return;
              if (!n) {source.current=null; setPlaying(null); return;}
              const node = ac.createBufferSource();
              source.current = node;
              node.buffer = buffer;
              node.connect(ac.destination);
              node.onended = () => play(n-1);
              node.start();
            }
            play(Math.min(3,Math.max(1,repeat)));
          } catch { fail(); }
        };
        engine.postMessage({id:turn,text,speed:Math.round(152*Math.max(.6,Math.min(1.2,rate)))});
      } catch { fail(); }
    }
    if (!voice || !window.SpeechSynthesisUtterance) return fallback();
    const units = text.match(/[^.!?\n]+[.!?\n]*/g) || [text];
    const queue = Array.from({ length: Math.max(1, Math.min(3, repeat)) }, () => units).flat();
    function next(index) {
      if (generation.current !== turn) return;
      if (index >= queue.length) { setPlaying(null); current.current = null; return; }
      const utterance = new SpeechSynthesisUtterance(queue[index]);
      current.current = utterance;
      utterance.lang = 'fr-FR'; utterance.rate = Math.max(.6, Math.min(1.2, rate));
      if (voice) utterance.voice = voice;
      utterance.onend = () => next(index + 1);
      utterance.onerror = e => {
        if (generation.current !== turn) return;
        if (e.error === "canceled" || e.error === "interrupted") setPlaying(null);
        else fallback();
      };
      window.speechSynthesis.speak(utterance);
    }
    next(0);
  }, [stop, voiceURI]);
  return { speak, stop, playing, error, voices, voiceURI, setVoiceURI };
}
