// Runs the voice engine off the main thread so the page stays responsive.
let lib = null;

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

onmessage = async ({ data }) => {
 const { sections, voice, speed, kind } = data;
 try {
  postMessage({ type: 'status', text: 'Loading voice engine…' });
  const engine = await getEngine(kind);
  const started = performance.now();
  for (const [i, text] of sections.entries()) {
   postMessage({ type: 'section', index: i, count: sections.length });
   // A closed splitter: with a plain string, kokoro-js 1.2.1 never releases the last sentence.
   const splitter = new lib.TextSplitterStream();
   splitter.push(text);
   splitter.close();
   const parts = [];
   for await (const { audio } of engine.tts.stream(splitter, { voice, speed })) parts.push(trim(audio.audio, audio.sampling_rate));
   const length = parts.reduce((n, p) => n + p.length, 0);
   const samples = new Float32Array(length);
   let offset = 0;
   for (const p of parts) { samples.set(p, offset); offset += p.length; }
   postMessage({ type: 'audio', index: i, samples }, [samples.buffer]);
  }
  postMessage({ type: 'done', makeSeconds: (performance.now() - started) / 1000, loadSeconds: engine.loadSeconds });
 } catch (e) {
  postMessage({ type: 'error', message: e && e.message ? e.message : String(e) });
 }
};
