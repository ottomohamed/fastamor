// Voice for the assistant. Two engines behind one interface:
// - the browser's own speech (free; must be told the language; voices depend on the device);
// - /api/voice, when it has credit: recognises any language by itself and has a voice for each.
// Listening uses the server when it is ready; speaking uses the device's voice when there is
// one for the language, else the server.
import { useCallback, useEffect, useRef, useState } from 'react';
import { startLang, keepLang } from '@/lib/speech-langs';

type SR = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: any) => void) | null; onend: (() => void) | null; onerror: ((e: any) => void) | null;
};
export type VoiceError = 'denied' | 'nospeech' | 'novoice' | 'failed' | null;

function getRecognitionCtor(): (new () => SR) | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

// Voices to try first, per language.
const PREFER: Record<string, string[]> = { ar: ['ar-ma', 'ar-sa', 'ar-eg'], fr: ['fr-fr'], en: ['en-gb', 'en-us'], es: ['es-es'], de: ['de-de'], pt: ['pt-pt', 'pt-br'], zh: ['zh-cn'] };
const norm = (x: string) => x.toLowerCase().replace('_', '-');

/** Remove things that sound bad when read aloud. */
function speakable(text: string): string {
  return text.replace(/https?:\/\/\S+/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/[*_#`>|]/g, '').replace(/→|←/g, ', ').replace(/\s+/g, ' ').trim();
}
/** Short pieces: Chrome stops its online voices after about 15 seconds. */
const pieces = (t: string) => (t.match(/[^.!?؟。！？\n]+[.!?؟。！？]*\s*/g) || [t]).reduce<string[]>((a, s) => { const l = a.length - 1; if (l >= 0 && (a[l] + s).length < 140) a[l] += s; else a.push(s); return a; }, []);

let cloudCheck: Promise<boolean> | null = null;
const askCloud = () => (cloudCheck ||= fetch('/api/voice').then(r => r.json()).then(j => !!j.ready).catch(() => false));

// A silent clip, played on the visitor's tap: iPhones only allow later sound after that.
import { piperCan, piperSay, piperWarm } from '@/lib/piper-voice';

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

export function useVoice(page: string, onFinal: (text: string) => void, onSilence?: () => void) {
  const Ctor = getRecognitionCtor();
  const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const canRecord = typeof window !== 'undefined' && !!(window as any).MediaRecorder && !!navigator.mediaDevices?.getUserMedia;

  const [cloud, setCloud] = useState(false);
  const [listening, setListening] = useState(false);
  const [working, setWorking] = useState(false);
  const [interim, setInterim] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<VoiceError>(null);
  const [speechLang, choose] = useState(() => (typeof window === 'undefined' ? 'en-US' : startLang(page)));
  const recRef = useRef<{ stop(): void; abort(): void } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const endSpeech = useRef<(() => void) | null>(null);
  const cb = useRef({ onFinal, onSilence });
  cb.current = { onFinal, onSilence };

  const setSpeechLang = useCallback((code: string) => { choose(code); keepLang(code); }, []);

  useEffect(() => { let on = true; askCloud().then(v => on && setCloud(v)); return () => { on = false; }; }, []);

  // Some browsers load voices asynchronously.
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!hasSynth) return;
    const load = () => { voices.current = window.speechSynthesis.getVoices(); };
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, [hasSynth]);

  // Only a voice of the same language: Arabic read by a Spanish voice is gibberish.
  const voiceFor = (l: string) => {
    const own = voices.current.filter(v => norm(v.lang).split('-')[0] === l);
    return (PREFER[l] || []).map(p => own.find(v => norm(v.lang) === p)).find(Boolean) || own[0] || null;
  };

  const stopSpeaking = useCallback(() => {
    if (hasSynth) window.speechSynthesis.cancel();
    audioRef.current?.pause();
    endSpeech.current?.();
  }, [hasSynth]);

  /** Call inside the visitor's tap, so that answers may make sound later (iPhone). */
  const unlock = useCallback(() => {
    if (hasSynth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); }
    const a = (audioRef.current ||= new Audio());
    a.src = SILENCE; a.play().catch(() => {});
  }, [hasSynth]);

  const heard = (text: string) => { setInterim(''); if (text) cb.current.onFinal(text); else cb.current.onSilence?.(); };

  const startBrowser = () => {
    if (!Ctor) return;
    const rec = new Ctor();
    let final = '', dead = false;
    rec.lang = speechLang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    // Some browsers keep listening long after the visitor has finished: stop after a pause.
    const t0 = Date.now();
    let changed = 0, said = '';
    const quiet = window.setInterval(() => {
      const now = Date.now();
      if ((said && now - changed > 1500) || (!said && now - t0 > 7000) || now - t0 > 40000) { window.clearInterval(quiet); try { rec.stop(); } catch { /* already stopped */ } }
    }, 200);
    rec.onresult = (e: any) => {
      let tmp = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) final += r[0].transcript; else tmp += r[0].transcript; }
      const now = `${final} ${tmp}`.trim();
      if (now !== said) { said = now; changed = Date.now(); }
      setInterim(now);
    };
    rec.onerror = (e: any) => {
      if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') { dead = true; setError('denied'); }
      else if (e?.error === 'no-speech') setError('nospeech');
      else if (e?.error !== 'aborted') { dead = true; setError('failed'); }
    };
    rec.onend = () => { window.clearInterval(quiet); if (recRef.current !== handle) return; recRef.current = null; setListening(false); if (!dead || final) heard(final.trim()); };
    const handle = { stop: () => rec.stop(), abort: () => { window.clearInterval(quiet); recRef.current = null; setListening(false); setInterim(''); rec.abort(); } };
    recRef.current = handle;
    try { rec.start(); setListening(true); } catch { window.clearInterval(quiet); recRef.current = null; setListening(false); setError('failed'); }
  };

  // Records until the visitor pauses, then lets the server write it down.
  const startCloud = async () => {
    let gone = false, stopNow = () => { gone = true; };
    const handle = { stop: () => stopNow(), abort: () => { gone = true; recRef.current = null; setListening(false); stopNow(); } };
    recRef.current = handle;
    setListening(true);
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { if (recRef.current === handle) { recRef.current = null; setListening(false); setError('denied'); } return; }
    const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t)) || '';
    const rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 });
    const chunks: Blob[] = [];
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx(), an = ctx.createAnalyser(), buf = new Uint8Array(1024);
    an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    const t0 = Date.now();
    let spoke = 0, last = t0, floor = 0.02;
    const timer = setInterval(() => {
      an.getByteTimeDomainData(buf);
      const level = Math.sqrt(buf.reduce((a, v) => a + ((v - 128) / 128) ** 2, 0) / buf.length), now = Date.now();
      if (now - t0 < 300) floor = Math.max(0.012, Math.min(0.05, level * 2));
      else if (level > floor) { spoke += 60; last = now; }
      if ((spoke > 180 && now - last > 1300) || (spoke <= 180 && now - t0 > 7000) || now - t0 > 40000) stopNow();
    }, 60);
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearInterval(timer); stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {});
      if (gone || recRef.current !== handle) return;
      recRef.current = null; setListening(false);
      if (spoke <= 180) { setError('nospeech'); return heard(''); }
      setWorking(true);
      try {
        const blob = new Blob(chunks, { type: (rec.mimeType || type || 'audio/webm').split(';')[0] });
        const data = await new Promise<string>((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1] || ''); f.onerror = no; f.readAsDataURL(blob); });
        const r = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audio: data, mediaType: blob.type }) });
        if (!r.ok) { if (r.status === 503) setCloud(false); throw new Error(String(r.status)); }
        const { text } = await r.json();
        setWorking(false);
        if (!text) setError('nospeech');
        heard(text || '');
      } catch { setWorking(false); setError('failed'); }
    };
    stopNow = () => { if (rec.state !== 'inactive') rec.stop(); };
    if (gone || recRef.current !== handle) { clearInterval(timer); stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); return; }
    rec.start(250);
  };

  const start = useCallback(() => {
    if (recRef.current) return;
    stopSpeaking();
    setError(null); setInterim('');
    if (cloud && canRecord) startCloud(); else startBrowser();
  }, [cloud, canRecord, speechLang, stopSpeaking]);

  const stop = useCallback(() => { recRef.current?.stop(); }, []);
  const cancel = useCallback(() => { recRef.current?.abort(); stopSpeaking(); setInterim(''); setWorking(false); }, [stopSpeaking]);

  /** Reads the text aloud. Resolves when it has finished or was stopped; false = no voice. */
  const speak = useCallback(async (text: string, lang: string): Promise<boolean> => {
    const clean = speakable(text), l = lang.slice(0, 2).toLowerCase();
    if (!clean) return true;
    stopSpeaking();
    setError(null);
    const voice = hasSynth ? voiceFor(l) : null;
    const free = !voice && !cloud && piperCan(l);
    if (!voice && !cloud && !free) { setError('novoice'); return false; }
    setSpeaking(true);
    const ok = await new Promise<boolean>(async resolve => {
      let guard = 0;
      const done = (v: boolean) => { window.clearTimeout(guard); if (endSpeech.current === stopped) endSpeech.current = null; resolve(v); };
      const stopped = () => done(true);
      endSpeech.current = stopped;
      // Some browsers never report the end of speech.
      guard = window.setTimeout(() => { if (hasSynth) window.speechSynthesis.cancel(); done(true); }, 8000 + clean.length * 130);
      if (voice) {
        const parts = pieces(clean);
        parts.forEach((p, i) => {
          const u = new SpeechSynthesisUtterance(p);
          u.lang = voice.lang; u.voice = voice;
          if (i === parts.length - 1) u.onend = () => done(true);
          u.onerror = () => done(true);
          window.speechSynthesis.speak(u);
        });
        return;
      }
      try {
        let src: string;
        if (free) {
          window.clearTimeout(guard); // the first time, the voice is downloaded first
          const wav = await piperSay(clean, l);
          guard = window.setTimeout(() => done(true), 15000 + clean.length * 150);
          src = URL.createObjectURL(wav);
        } else {
          const r = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: clean, lang: l }) });
          if (!r.ok) throw new Error();
          const j = await r.json();
          src = `data:${j.mediaType};base64,${j.audio}`;
        }
        if (endSpeech.current !== stopped) return; // stopped while loading
        const a = (audioRef.current ||= new Audio());
        a.src = src;
        a.onended = () => done(true); a.onerror = () => done(false);
        await a.play();
      } catch { done(false); }
    });
    setSpeaking(false);
    if (!ok) setError('novoice');
    return ok;
  }, [cloud, hasSynth, stopSpeaking]);

  useEffect(() => () => { recRef.current?.abort(); if (hasSynth) window.speechSynthesis.cancel(); audioRef.current?.pause(); }, [hasSynth]);

  return { canListen: !!Ctor || (cloud && canRecord), anyLanguage: cloud && canRecord, canSpeak: hasSynth || cloud || piperCan('en'), listening, working, interim, speaking, error, speechLang, setSpeechLang, unlock, start, stop, cancel, speak, stopSpeaking, warmVoice: (lang: string) => { const l = lang.slice(0, 2).toLowerCase(); if (!(hasSynth && voiceFor(l)) && !cloud) piperWarm(l); } };
}
