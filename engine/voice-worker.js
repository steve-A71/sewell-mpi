// Runs the voice engine off the main thread so the page stays responsive.
let lib = null;

// The voice model is pinned to one published version so it can never change on its own.
// Every download of the model or voices from Hugging Face is redirected from "main" to this version.
const MODEL = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/';
const MODEL_REVISION = '1939ad2a8e416c0acfeecc08a694d14ef25f2231'; // published 2025-02-08
const realFetch = self.fetch.bind(self);
self.fetch = (input, init) => {
 const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
 if (url.startsWith(MODEL + 'main/')) return realFetch(MODEL + MODEL_REVISION + '/' + url.slice((MODEL + 'main/').length), init);
 return realFetch(input, init);
};

// Each sentence comes back with about 0.4 s of silence in front and 0.5 s behind,
// which stacks to roughly a second of dead air between sentences. Trim to a natural gap.
const KEEP = 0.12; // seconds of silence kept at each end of a sentence
function trim(samples, rate) {
 const win = Math.round(rate * 0.01);
 let first = -1, last = -1;
 for (let i = 0; i + win <= samples.length; i += win) {
  let e = 0;
  for (let j = i; j < i + win; j++) e += samples[j] * samples[j];
  if (Math.sqrt(e / win) > 0.01) { if (first < 0) first = i; last = i + win; }
 }
 if (first < 0) return samples;
 const keep = Math.round(KEEP * rate);
 return samples.subarray(Math.max(0, first - keep), Math.min(samples.length, last + keep));
}
const engines = {};

async function getEngine(kind) {
 if (engines[kind]) return engines[kind];
 if (!lib) lib = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
 const files = {};
 const started = performance.now();
 const tts = await lib.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
  dtype: kind === 'webgpu' ? 'fp16' : 'q8',
  device: kind,
  progress_callback: p => {
   if (p.status === 'progress' && p.total) {
    files[p.file] = [p.loaded, p.total];
    const loaded = Object.values(files).reduce((n, f) => n + f[0], 0);
    const total = Object.values(files).reduce((n, f) => n + f[1], 0);
    postMessage({ type: 'download', loaded, total });
   }
  }
 });
 engines[kind] = { tts, loadSeconds: (performance.now() - started) / 1000 };
 return engines[kind];
}

// A blend is a weighted mix of two voices' style data, registered under its own name.
// kokoro-js looks voices up in the "kokoro-voices" cache first, so the mix is placed there.
const VOICE_URL = n => `https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/${n}.bin`;
async function voiceData(name) {
 const cache = await caches.open('kokoro-voices');
 const hit = await cache.match(VOICE_URL(name));
 if (hit) return new Float32Array(await hit.arrayBuffer());
 const res = await fetch(VOICE_URL(name));
 if (!res.ok) throw Error('Could not download voice ' + name);
 const buf = await res.arrayBuffer();
 await cache.put(VOICE_URL(name), new Response(buf.slice(0)));
 return new Float32Array(buf);
}
// The library's voice list is frozen, so blended names are accepted through a check of our own.
const blends = new Set();
function allowBlends(tts) {
 if (tts._blendAware) return;
 const check = tts._validate_voice.bind(tts);
 tts._validate_voice = v => blends.has(v) ? v.at(0) : check(v);
 tts._blendAware = true;
}
async function blendVoice(tts, base, mix, amount) {
 if (!mix || amount <= 0) return base;
 allowBlends(tts);
 const name = `${base}_x_${mix}_${Math.round(amount * 100)}`;
 if (blends.has(name)) return name;
 const [a, b] = await Promise.all([voiceData(base), voiceData(mix)]);
 const out = new Float32Array(a.length);
 for (let i = 0; i < a.length; i++) out[i] = (1 - amount) * a[i] + amount * b[i];
 const cache = await caches.open('kokoro-voices');
 await cache.put(VOICE_URL(name), new Response(out.buffer));
 blends.add(name);
 return name;
}

onmessage = async ({ data }) => {
 const { sections, speed, kind, blend } = data;
 let { voice } = data;
 try {
  postMessage({ type: 'status', text: 'Loading voice engine…' });
  const engine = await getEngine(kind);
  if (blend) voice = await blendVoice(engine.tts, voice, blend.mix, blend.amount);
  const started = performance.now();
  // A section is a string or an array of sentences. Each sentence is voiced on its own so its
  // length is known; the page uses those lengths to time on-screen words.
  for (const [i, section] of sections.entries()) {
   postMessage({ type: 'section', index: i, count: sections.length });
   const sentences = Array.isArray(section) ? section : [section];
   const parts = [], sentenceLengths = [];
   for (const sentence of sentences) {
    // A closed splitter: with a plain string, kokoro-js 1.2.1 never releases the last sentence.
    const splitter = new lib.TextSplitterStream();
    splitter.push(sentence);
    splitter.close();
    let n = 0;
    for await (const { audio } of engine.tts.stream(splitter, { voice, speed })) { const t = trim(audio.audio, audio.sampling_rate); parts.push(t); n += t.length; }
    sentenceLengths.push(n);
   }
   const length = parts.reduce((n, p) => n + p.length, 0);
   const samples = new Float32Array(length);
   let offset = 0;
   for (const p of parts) { samples.set(p, offset); offset += p.length; }
   postMessage({ type: 'audio', index: i, samples, sentenceLengths }, [samples.buffer]);
  }
  postMessage({ type: 'done', makeSeconds: (performance.now() - started) / 1000, loadSeconds: engine.loadSeconds });
 } catch (e) {
  postMessage({ type: 'error', message: e && e.message ? e.message : String(e) });
 }
};
