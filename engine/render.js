// Video rendering for the MPI app: card, shot timeline, words on screen, MP4 encoding.
import { Muxer, ArrayBufferTarget } from '../lib/mp4-muxer-5.2.2.mjs';

export const W = 1080, H = 1920, FPS = 30, RATE = 24000, OUT_RATE = 48000;
const LEAD = 0.6, GAP = 0.45, TAIL = 0.8, FADE = 0.3;

// ---------- Brand card ----------
const BRAND = {};
export async function loadBrand(base = '../brand/sewell/') {
 const get = async f => { try { return await createImageBitmap(await (await fetch(base + f)).blob()); } catch { return null; } };
 [BRAND.mainDark, BRAND.mainLight, BRAND.treeDark, BRAND.treeLight] = await Promise.all(['sewell-family-dark.png', 'sewell-family-light.png', 'tree-dark.png', 'tree-light.png'].map(get));
}
const fit = (img, mw, mh) => { const k = Math.min(mw / img.width, mh / img.height); return [img.width * k, img.height * k]; };
export async function makeCard({ storeName, background = '#000000' }) {
 const c = new OffscreenCanvas(W, H), x = c.getContext('2d');
 const dark = background !== '#ffffff';
 x.fillStyle = background; x.fillRect(0, 0, W, H);
 const main = dark ? BRAND.mainLight : BRAND.mainDark, tree = dark ? BRAND.treeLight : BRAND.treeDark;
 if (main) { const [w, h] = fit(main, 820, 300); x.drawImage(main, (W - w) / 2, 150, w, h); }
 const margin = 64, base = H - margin, logoH = 130;
 let right = W - margin;
 if (tree) { const [w, h] = fit(tree, 220, logoH); x.drawImage(tree, right - w, base - h, w, h); right -= w + 28; }
 if (storeName) {
  let size = 48; x.font = 'bold ' + size + 'px Arial';
  while (size > 30 && x.measureText(storeName).width > right - margin) { size -= 2; x.font = 'bold ' + size + 'px Arial'; }
  x.fillStyle = dark ? '#ffffff' : '#102c4c'; x.textAlign = 'right';
  x.fillText(storeName, right, base - (tree ? logoH / 2 - 16 : 8));
 }
  // Approved disclaimer, small, above the corner block.
 x.fillStyle = dark ? 'rgba(255,255,255,0.72)' : 'rgba(16,44,76,0.72)';
 x.font = '30px Arial'; x.textAlign = 'center';
 x.fillText('Narration is computer-generated from your technician\u2019s inspection.', W / 2, H - 250);
 const bmp = await createImageBitmap(c);
 bmp.dark = dark;
 return bmp;
}

// ---------- Timeline ----------
// sections: [{ card: bool, photos: [bitmap], sentences: [{ text, photos?: [bitmap] }] }]
// clips: Float32Array per section (24 kHz); lengths: per-sentence sample counts per section.
// Every photo stays on screen at least this long. When a run of sentences is too short for its photos,
// the video holds on them (a short silence) before the next sentence, so each photo can be seen.
const MIN_PHOTO = 1.5;
export function buildTimeline(sections, clips, lengths, card) {
 let t = LEAD;
 const shots = [], words = [], segs = [];
 sections.forEach((s, i) => {
  const segStart = i === 0 ? 0 : t;
  const last = i === sections.length - 1;
  const L = s.sentences.map((_, k) => (lengths[i] && lengths[i][k]) || 0);
  const offs = [0]; L.forEach(n => offs.push(offs.at(-1) + n));
  // Runs of consecutive sentences sharing a picture source.
  const runs = [];
  s.sentences.forEach((x, k) => {
   const own = x.photos && x.photos.length ? x.photos : null;
   const key = own ? 'own' + (x.group || k) : 'main';
   if (runs.length && runs.at(-1).key === key) runs.at(-1).to = k; else runs.push({ key, from: k, to: k, photos: own });
  });
  const parts = [], secWords = [];
  let at = t, mainUsed = false, segEnd = t;
  runs.forEach((r, ri) => {
   const lastRun = ri === runs.length - 1;
   const start = ri === 0 ? segStart : at;
   const a0 = offs[r.from], a1 = lastRun ? clips[i].length : offs[r.to + 1];
   let st = at;
   for (let k = r.from; k <= r.to; k++) { const from = st; st += L[k] / RATE; secWords.push({ text: s.sentences[k].text, from, to: st }); }
   parts.push({ at, from: a0, to: a1 });
   at += (a1 - a0) / RATE;
   let end = at + (lastRun ? (last ? TAIL : GAP) : 0);
   let pics = r.photos;
   if (!pics) {
    if (s.card || !s.photos.length) pics = [card];
    else if (!mainUsed) { pics = s.photos; mainUsed = true; }
    else pics = [s.photos.at(-1)];
   }
   const need = pics.length * MIN_PHOTO;
   if (end - start < need) { const hold = need - (end - start); end += hold; at += hold; }
   const per = (end - start) / pics.length;
   pics.forEach((p, k) => shots.push({ start: start + k * per, end: start + (k + 1) * per, photo: p }));
   if (lastRun) segEnd = end;
  });
  secWords.forEach(w => words.push({ ...w, segEnd, onCard: false }));
  segs.push({ start: segStart, end: segEnd, parts });
  t = segEnd;
 });
 return { shots, words, segs, total: t };
}

function shotAt(tl, t) { let i = tl.shots.findIndex(s => t < s.end); if (i < 0) i = tl.shots.length - 1; return i; }
function wordsAt(tl, t) {
 let cur = null;
 for (const w of tl.words) { if (t >= w.from - 0.05 && t < w.segEnd) cur = w; }
 return cur ? cur.text : '';
}

// ---------- Drawing ----------
const MAX_PHOTO_H = 1180, WORDS_H = 400, WORDS_GAP = 60;
function photoRect(p, words) {
 const k = Math.min(W / p.width, (words ? MAX_PHOTO_H : H) / p.height);
 const w = p.width * k, h = p.height * k;
 const top = words ? (H - (h + WORDS_GAP + WORDS_H)) / 2 : (H - h) / 2;
 return { x: (W - w) / 2, y: top, w, h };
}
function wrap(g, text, maxW) {
 const lines = []; let line = '';
 for (const word of text.split(' ')) {
  const test = line ? line + ' ' + word : word;
  if (g.measureText(test).width > maxW && line) { lines.push(line); line = word; } else line = test;
 }
 if (line) lines.push(line);
 return lines;
}
export function drawFrame(g, tl, t, { card, fade = true, words = true }) {
 g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
 const i = shotAt(tl, t), s = tl.shots[i], prev = i > 0 ? tl.shots[i - 1].photo : null;
 const since = t - s.start;
 const put = (p, a) => {
  if (!p) return;
  g.globalAlpha = a;
  if (p === card) g.drawImage(p, 0, 0, W, H);
  else { const r = photoRect(p, words); g.drawImage(p, r.x, r.y, r.w, r.h); }
  g.globalAlpha = 1;
 };
 if (fade && since < FADE && prev !== s.photo) { put(prev, 1 - since / FADE); put(s.photo, since / FADE); }
 else put(s.photo, 1);
 if (!words) return;
 const text = wordsAt(tl, t);
 if (!text) return;
 const onCard = s.photo === card;
 let box = { y: 560, h: 800 };
 if (!onCard) { const r = photoRect(s.photo, true); box = { y: r.y + r.h + WORDS_GAP, h: WORDS_H }; }
 let size = onCard ? 64 : 54, lines;
 for (;;) { g.font = 'bold ' + size + 'px Arial'; lines = wrap(g, text, 940); if (lines.length * size * 1.3 <= box.h || size <= 36) break; size -= 4; }
 const lh = size * 1.3, top = onCard ? box.y + (box.h - lines.length * lh) / 2 + size : box.y + size;
 g.fillStyle = onCard && card && !card.dark ? '#102c4c' : '#ffffff';
 g.textAlign = 'center'; g.textBaseline = 'alphabetic';
 lines.forEach((l, k) => g.fillText(l, W / 2, top + k * lh));
}

// ---------- Audio ----------
export function mixAudio(tl, clips) {
 const out = new Float32Array(Math.ceil(tl.total * OUT_RATE));
 // Each section's voice is placed in parts, so a hold for photos can sit between sentences.
 tl.segs.forEach((s, i) => {
  const c = clips[i];
  for (const p of s.parts) {
   const o = Math.round(p.at * OUT_RATE), n = p.to - p.from;
   for (let j = 0; j < n * 2 && o + j < out.length; j++) {
    const x = p.from + j / 2, a = Math.floor(x), b = Math.min(c.length - 1, a + 1);
    out[o + j] = c[a] + (c[b] - c[a]) * (x - a);
   }
  }
 });
 let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
 const gain = peak > 0 ? Math.min(4, 0.89 / peak) : 1;
 for (let i = 0; i < out.length; i++) out[i] *= gain;
 return out;
}

// ---------- Encoding ----------
const AVC = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function webCodecsCodec() {
 if (!('VideoEncoder' in window) || !('AudioEncoder' in window)) return null;
 let codec = null;
 for (const c of AVC) { try { if ((await VideoEncoder.isConfigSupported({ codec: c, width: W, height: H, bitrate: 4e6, framerate: FPS })).supported) { codec = c; break; } } catch {} }
 if (!codec) return null;
 try { if (!(await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: OUT_RATE, numberOfChannels: 1, bitrate: 128000 })).supported) return null; } catch { return null; }
 return codec;
}
export async function encodeWebCodecs(canvas, tl, audio, codec, opts, onProgress) {
 const g = canvas.getContext('2d', { alpha: false });
 const target = new ArrayBufferTarget();
 const muxer = new Muxer({ target, video: { codec: 'avc', width: W, height: H, frameRate: FPS }, audio: { codec: 'aac', numberOfChannels: 1, sampleRate: OUT_RATE }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
 let failure = null;
 const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => failure = e });
 ve.configure({ codec, width: W, height: H, bitrate: 4e6, framerate: FPS, latencyMode: 'quality' });
 // The MP4 needs a standard 2-byte AAC header (AudioSpecificConfig). iPhone encoders hand back
 // their own wrapped format instead, which makes players treat the track as unreadable (silent video),
 // so the app always writes the standard one: AAC-LC, OUT_RATE, mono.
 const FREQS = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];
 const fi = FREQS.indexOf(OUT_RATE);
 const asc = new Uint8Array([(2 << 3) | (fi >> 1), ((fi & 1) << 7) | (1 << 3)]);
 const audioMeta = { decoderConfig: { codec: 'mp4a.40.2', sampleRate: OUT_RATE, numberOfChannels: 1, description: asc } };
 const ae = new AudioEncoder({ output: (c, m) => {
  if (c.byteLength >= 7) { // strip an ADTS header if an encoder adds one
   const b = new Uint8Array(c.byteLength); c.copyTo(b);
   if (b[0] === 0xFF && (b[1] & 0xF6) === 0xF0) {
    const hl = (b[1] & 1) ? 7 : 9;
    c = new EncodedAudioChunk({ type: c.type, timestamp: c.timestamp, duration: c.duration ?? undefined, data: b.subarray(hl) });
   }
  }
  muxer.addAudioChunk(c, audioMeta);
 }, error: e => failure = e });
 ae.configure({ codec: 'mp4a.40.2', sampleRate: OUT_RATE, numberOfChannels: 1, bitrate: 128000, aac: { format: 'aac' } });
 for (let i = 0; i < audio.length; i += 4800) {
  const part = audio.slice(i, Math.min(audio.length, i + 4800));
  const d = new AudioData({ format: 'f32-planar', sampleRate: OUT_RATE, numberOfFrames: part.length, numberOfChannels: 1, timestamp: Math.round(i / OUT_RATE * 1e6), data: part });
  ae.encode(d); d.close();
 }
 const frames = Math.ceil(tl.total * FPS);
 for (let f = 0; f < frames; f++) {
  if (failure) throw failure;
  drawFrame(g, tl, f / FPS, opts);
  const vf = new VideoFrame(canvas, { timestamp: Math.round(f * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
  ve.encode(vf, { keyFrame: f % (FPS * 2) === 0 });
  vf.close();
  while (ve.encodeQueueSize > 6) await sleep(4);
  if (f % 15 === 0) { onProgress(f / frames); await sleep(0); }
 }
 await ve.flush(); await ae.flush();
 if (failure) throw failure;
 muxer.finalize();
 return { blob: new Blob([target.buffer], { type: 'video/mp4' }), method: 'fast (' + codec + ')' };
}
// MP4 only: a WebM file may not play on the guest's phone, so the app never makes one.
const REC_TYPES = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4'];
export const NO_VIDEO = 'This phone’s browser can’t make the video. Open the app in Chrome and try again, or record a regular video of your findings and upload it to the RO.';
export async function encodeRecorder(canvas, tl, audio, audioCtx, opts, onProgress) {
 const type = REC_TYPES.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
 if (!type) throw Error(NO_VIDEO);
 const g = canvas.getContext('2d', { alpha: false });
 await audioCtx.resume();
 const buf = audioCtx.createBuffer(1, audio.length, OUT_RATE);
 buf.copyToChannel(audio, 0);
 const src = audioCtx.createBufferSource(); src.buffer = buf;
 const dest = audioCtx.createMediaStreamDestination(); src.connect(dest);
 drawFrame(g, tl, 0, opts);
 const stream = canvas.captureStream(FPS);
 stream.addTrack(dest.stream.getAudioTracks()[0]);
 const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4e6, audioBitsPerSecond: 128000 });
 const parts = [];
 rec.ondataavailable = e => e.data.size && parts.push(e.data);
 const stopped = new Promise(r => rec.onstop = r);
 rec.start(1000);
 const t0 = audioCtx.currentTime + 0.05;
 src.start(t0);
 await new Promise(resolve => {
  const tick = () => {
   const t = audioCtx.currentTime - t0;
   drawFrame(g, tl, Math.max(0, t), opts);
   onProgress(Math.min(1, t / tl.total));
   if (t >= tl.total) resolve(); else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 });
 rec.stop(); await stopped;
 stream.getTracks().forEach(t => t.stop());
 return { blob: new Blob(parts, { type: type.split(';')[0] }), method: 'real time (' + type.split(';')[0] + ')' };
}
