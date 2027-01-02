'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { localVoice } from '../lib/local-voice.mjs';
import { measuredSeconds } from "../lib/pratique.mjs";
import { narrate } from '../lib/gemini.mjs';

import { createRecordings, recordingKey } from '../lib/recordings.mjs';

// Safari may require a second gesture once the WAV is available. Keep the
// same player and blob for that gesture so it never costs another request.
export default function useSpeech(apiKey = "") {
  const [playing, setPlaying] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resume, setResume] = useState(null);
  const player = useRef(null);
  const active = useRef(null);
  const [storageWarning, setStorageWarning] = useState(false);
  const [recordings] = useState(() => createRecordings());

  const cancel = useCallback(() => {
    const job = active.current;
    if (!job) return;
    active.current = null;
    // A generation already sent to Gemini finishes saving even after Stop.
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
    recordings.clear();
    stop();
    return cancel;
  }, [apiKey, stop, cancel, recordings]);

  const prepareLocal = useCallback((text,current) =>
    recordings.get("local-fr-v1:"+text.trim(),()=>localVoice(text.trim()),current),[recordings]);

  const preparePractice=useCallback(async (turns,current=()=>true)=>{
    const key="pratique-v1:"+recordingKey("",turns);
    const result=await recordings.get(key,async()=>{
      const blob=await narrate(apiKey,"",{turns,conversational:true});
      await measuredSeconds(blob);
      return blob;
    },current);
    return result;
  },[recordings,apiKey]);

  const speak = useCallback(async (text, { id = text, rate = 1, repeat = 1, onEnd, onPass, onDuration, turns, pratique=false, localOnly=false, chunk=false, direction = "" } = {}) => {
    stop();
    if (!text?.trim()) return;
    const job = {};
    active.current = job;
    const current = () => active.current === job;
    const phrase = recordingKey(text, turns, direction);
    const fail = message => {
      if (!current()) return;
      stop();
      setError(message);
    };
    setPlaying(id);
    setLoading(true);
    try {
      const audio = player.current ||= new window.Audio();
      let local=localOnly || chunk && !apiKey?.trim();
      let result;
      if(!local){
        try{
          result=pratique?await preparePractice(turns,current):await recordings.get(phrase, () =>
            narrate(apiKey,text.trim(),{turns,conversational:true,direction}),current);
        }catch(err){
          if(!chunk || !current())throw err;
          local=true;
          setError("Gemini indisponible · lecture avec la voix locale.");
        }
      }
      const {blob,saved}=local?await prepareLocal(text,current):result;
      if (!current()) return;
      setStorageWarning(!saved);
      let passes = 0;
      let remaining = Math.max(1, Math.min(3, repeat));
      const invalid = () => {
        if (!current()) return;
        recordings.remove(pratique?"pratique-v1:"+phrase:local?"local-fr-v1:"+text.trim():phrase);
        fail("Impossible de lire cet audio. Réessaie la génération.");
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
        if (current() && Number.isFinite(audio.duration)) onDuration?.(Math.round(audio.duration));
        if (!current()) return;
        clearTimeout(job.timer);
        setResume(null);
        setLoading(false);
      };
      audio.onpause = () => { if (!audio.ended) prompt(); };
      audio.onerror = invalid;
      audio.onended = () => {
        if (!current()) return;
        onPass?.(++passes);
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
  }, [apiKey, stop, cancel, recordings, prepareLocal, preparePractice]);
  return { prepareLocal, preparePractice, speak, stop, playing, loading, error, resume, storageWarning };
}
