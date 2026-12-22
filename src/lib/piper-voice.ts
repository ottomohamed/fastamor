// Free speech for visitors whose device has no voice in the answer's language
// (for example Chrome on Windows has no Arabic voice). Piper runs inside the browser:
// the voice file is downloaded once from Hugging Face and kept by the browser.
const VOICES: Record<string, string> = {
  ar: 'ar_JO-kareem-low', fr: 'fr_FR-siwis-low', es: 'es_ES-davefx-medium', de: 'de_DE-thorsten-low',
  en: 'en_GB-alan-low', it: 'it_IT-riccardo-x_low', tr: 'tr_TR-dfki-medium', nl: 'nl_NL-mls_5809-low',
  pt: 'pt_PT-tugão-medium', ru: 'ru_RU-denis-medium', pl: 'pl_PL-darkman-medium', zh: 'zh_CN-huayan-x_low',
  fa: 'fa_IR-amir-medium', uk: 'uk_UA-ukrainian_tts-medium', ro: 'ro_RO-mihai-medium', sv: 'sv_SE-nst-medium',
};
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
const PIPER = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';

// Phones and tablets: the voice file is tens of megabytes and the model runs on the page's own
// thread, so the page stopped scrolling while an answer was being voiced (Android, Dec 2026).
// There the answer is read by the device's voice, or stays in writing.
const handheld = () => {
  if (typeof navigator === 'undefined') return true;
  const n = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  return !!n.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(n.userAgent)
    || (n.maxTouchPoints > 1 && /Macintosh/.test(n.userAgent)); // iPad asking for the desktop site
};

export const piperCan = (lang: string) => typeof WebAssembly !== 'undefined' && !!VOICES[lang] && !handheld();

const sessions: Record<string, Promise<any>> = {};
async function session(lang: string) {
  const voiceId = VOICES[lang];
  return (sessions[voiceId] ||= import('@mintplex-labs/piper-tts-web').then(async m => {
    m.TtsSession._instance = null; // one session per voice
    return m.TtsSession.create({ voiceId, wasmPaths: { onnxWasm: ORT, piperData: `${PIPER}.data`, piperWasm: `${PIPER}.wasm` } });
  }).catch(e => { delete sessions[voiceId]; throw e; }));
}

/** Starts downloading the voice early, so the first answer is not delayed as much. */
export function piperWarm(lang: string) { if (piperCan(lang)) session(lang).catch(() => {}); }

/** Returns a WAV blob of the text, read by the free voice for this language. */
export async function piperSay(text: string, lang: string): Promise<Blob> {
  const s = await session(lang);
  return s.predict(text);
}
