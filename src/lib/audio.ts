/* Tiny WebAudio engine: a soft music-box "Happy Birthday" loop + toy sound effects.
   Everything routes through one master gain so a single control mutes all. */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let muted = false;
let musicStarted = false;
let timer: number | null = null;
let nextTime = 0;
let noteIdx = 0;

const BEAT = 0.55;
// [midi note (0 = rest), beats] — Happy Birthday in C
const MELODY: Array<[number, number]> = [
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
  [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
  [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 2.5],
];

function ensure(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = 0.34;
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.29;
      const fb = ctx.createGain();
      fb.gain.value = 0.24;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 2400;
      musicBus.connect(master);
      musicBus.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(master);

      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.8;
      sfxBus.connect(master);

      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function pluck(midi: number, t: number, beats: number, bus: GainNode, vol = 1) {
  if (!ctx) return;
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const dur = Math.max(0.6, beats * BEAT * 1.6);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(bus);
  const partials: Array<[number, number, OscillatorType]> = [
    [f, 1, "sine"],
    [f * 2, 0.32, "sine"],
    [f * 3.01, 0.1, "triangle"],
  ];
  for (const [freq, amp, type] of partials) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const og = ctx.createGain();
    og.gain.value = amp;
    o.connect(og);
    og.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

function schedule() {
  if (!ctx || !musicBus) return;
  while (nextTime < ctx.currentTime + 0.9) {
    const [m, b] = MELODY[noteIdx];
    if (m > 0) pluck(m, nextTime, b, musicBus);
    nextTime += b * BEAT;
    noteIdx++;
    if (noteIdx >= MELODY.length) {
      noteIdx = 0;
      nextTime += BEAT * 5; // breather before the loop
    }
  }
}

function noiseHit(t: number, dur: number, from: number, to: number, vol: number, type: BiquadFilterType = "bandpass") {
  if (!ctx || !sfxBus || !noiseBuf) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = 1.1;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(sfxBus);
  src.start(t);
  src.stop(t + dur + 0.05);
}

function blip(freqA: number, freqB: number, dur: number, vol: number, type: OscillatorType = "triangle") {
  if (!ctx || !sfxBus) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freqA, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, freqB), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(sfxBus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const partyAudio = {
  unlock() {
    ensure();
  },
  startMusic() {
    const c = ensure();
    if (!c || musicStarted) return;
    musicStarted = true;
    nextTime = c.currentTime + 0.2;
    noteIdx = 0;
    schedule();
    timer = window.setInterval(schedule, 220);
  },
  setMuted(m: boolean) {
    muted = m;
    if (ctx && master) {
      master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.03);
    }
  },
  pop() {
    if (!ensure()) return;
    blip(560, 110, 0.13, 0.5);
    if (ctx) noiseHit(ctx.currentTime, 0.08, 1800, 500, 0.25);
  },
  click() {
    if (!ensure()) return;
    blip(950, 720, 0.06, 0.25, "sine");
  },
  whoosh() {
    if (!ensure() || !ctx) return;
    noiseHit(ctx.currentTime, 0.34, 320, 1900, 0.3);
  },
  tada() {
    const c = ensure();
    if (!c || !sfxBus) return;
    const t = c.currentTime;
    [72, 76, 79, 84].forEach((m, i) => pluck(m, t + i * 0.09, 1.4, sfxBus!, 0.9));
    noiseHit(t + 0.1, 0.5, 3200, 6500, 0.12, "highpass");
  },
  aww() {
    const c = ensure();
    if (!c || !sfxBus) return;
    const t = c.currentTime;
    pluck(67, t, 1.2, sfxBus, 0.7);
    pluck(63, t + 0.28, 1.6, sfxBus, 0.7);
  },
  dispose() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  },
};

// Start muted-state from storage before any context exists.
import { loadMuted } from "./party";
muted = loadMuted();
