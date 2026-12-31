// All sound is made in code: no recordings, nothing to license.
let ctx = null, out = null, tuneBus = null, musicTimer = null, muted = false;

export const audio = {
  // Browsers only allow sound after a tap or click.
  unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createDynamicsCompressor();
      const vol = ctx.createGain(); vol.gain.value = 1.4;
      out.connect(vol).connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume();
  },
  get ready() { return !!ctx && ctx.state === 'running'; },
  get muted() { return muted; },
  setMuted(m) { muted = m; if (m) { stopTune(); } },
};

const hz = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12); };

function tone(bus, f, t, dur, { type = 'sine', vol = 0.15, attack = 0.005, hold = 0, to = null, lp = 0, vib = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6.5; lg.gain.value = f * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  if (hold) g.gain.setValueAtTime(vol, t + Math.max(attack, dur * hold));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
  node.connect(g).connect(bus);
  o.start(t); o.stop(t + dur + 0.05);
}
function hiss(bus, t, dur, vol, freq) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(bus); s.start(t);
}

// ---------- The band ----------
const BAND = {
  musicbox(b, f, t, d) { tone(b, f * 2, t, Math.max(0.9, d * 1.6), { vol: 0.2 }); tone(b, f * 8, t, 0.25, { vol: 0.035 }); },
  bells(b, f, t, d) { tone(b, f, t, Math.max(1.3, d * 2), { vol: 0.17 }); tone(b, f * 2.76, t, 0.7, { vol: 0.05 }); hiss(b, t, 0.08, 0.05, 8000); },
  arcade(b, f, t, d) { tone(b, f, t, d * 0.92, { type: 'square', vol: 0.09, hold: 0.7 }); tone(b, f / 2, t, d * 0.92, { type: 'triangle', vol: 0.13, hold: 0.7 }); },
  kazoo(b, f, t, d) { tone(b, f, t, d * 0.95, { type: 'sawtooth', vol: 0.12, attack: 0.04, hold: 0.8, lp: 2400, vib: 0.012 }); tone(b, f * 1.006, t, d * 0.95, { type: 'square', vol: 0.04, attack: 0.04, hold: 0.8, lp: 1800, vib: 0.012 }); },
  // Ava takes the high notes, Gracie the low ones.
  dogs(b, f, t, d) { const len = Math.min(0.3, d * 0.8); tone(b, f, t, len, { type: 'sawtooth', vol: 0.2, attack: 0.02, hold: 0.55, lp: 1500 }); tone(b, f * 0.8, t, 0.05, { type: 'square', vol: 0.1, to: f }); hiss(b, t, 0.07, 0.16, f * 3); },
};
export const BAND_NAMES = { musicbox: 'Ava on the music box', bells: 'Gracie on the handbells', arcade: 'Ava on the games console', kazoo: 'Gracie on the kazoo', dogs: 'Ava and Gracie on vocals' };

let beats = [];
export function stopTune() {
  beats.forEach(clearTimeout); beats = [];
  if (tuneBus) { const b = tuneBus; tuneBus = null; b.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => b.disconnect(), 400); }
}
// Plays the carol twice. `skip` is how many seconds in we already are, after a page refresh.
// `onNote` is called as each note sounds (even with the sound off) so the dogs can play along.
export function playTune({ bpm, notes, band }, skip = 0, onNote = null) {
  stopTune();
  const loud = audio.ready && !muted;
  if (loud) { tuneBus = ctx.createGain(); tuneBus.connect(out); }
  const pitch = notes.split(' ').map(n => hz(n.split(':')[0])).sort((a, b) => a - b), middle = pitch[pitch.length >> 1];
  let count = 0;
  const beat = 60 / bpm;
  let t = 0.6;
  for (let go = 0; go < 2; go++) {
    for (const n of notes.split(' ')) {
      const [name, len] = n.split(':');
      const d = Number(len || 1) * beat;
      if (t >= skip) {
        const f = hz(name), i = count++;
        if (loud) BAND[band](tuneBus, f, ctx.currentTime + t - skip, d);
        if (onNote && f) beats.push(setTimeout(onNote, (t - skip) * 1000, i, d, f >= middle));
      }
      t += d;
    }
    t += 1.2;
  }
}

// ---------- Waiting music (an original little tune) ----------
const LOOP = 'E5 G5 C6 G5 A5 G5 E5 - C5 E5 A5 E5 G5 E5 C5 - F5 A5 C6 A5 D6 C6 A5 F5 G5 B5 D6 B5 C6 - B5 -'.split(' ');
const BASS = ['C3', 'A3', 'F3', 'G3'];
let musicBus = null;
const WAITING_MUSIC = false; // set to true to bring back the tune between rounds
export function music(on) {
  if (on && (!WAITING_MUSIC || muted || !audio.ready)) on = false;
  if (!on) {
    clearInterval(musicTimer); musicTimer = null;
    if (musicBus) { const b = musicBus; musicBus = null; b.gain.setTargetAtTime(0, ctx.currentTime, 0.2); setTimeout(() => b.disconnect(), 1500); }
    return;
  }
  if (musicTimer) return;
  musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(out);
  let i = 0, at = ctx.currentTime + 0.2;
  const fill = () => {
    while (at < ctx.currentTime + 1.2 && musicBus) {
      const n = LOOP[i % 32];
      if (n !== '-') BAND.musicbox(musicBus, hz(n) / 2, at, 0.3);
      if (i % 4 === 0) tone(musicBus, hz(BASS[Math.floor(i / 8) % 4]), at, 0.8, { type: 'triangle', vol: 0.2 });
      if (i % 2) hiss(musicBus, at, 0.06, 0.07, 8500);
      i += 1; at += 0.25;
    }
  };
  fill();
  musicTimer = setInterval(fill, 300);
}

// ---------- Effects ----------
const fx = list => { if (!audio.ready || muted) return; for (const [f, at, d, o] of list) tone(out, f, ctx.currentTime + at, d, o); };
const bell = { vol: 0.14 };
export const sfx = {
  pop() { if (audio.ready && !muted) { tone(out, 700, ctx.currentTime, 0.1, { to: 150, vol: 0.4 }); hiss(out, ctx.currentTime + 0.05, 1, 0.09, 5000); } },
  join() { fx([[784, 0, 0.4, bell], [1175, 0.1, 0.6, bell]]); },
  go() { fx([[659, 0, 0.3, bell], [988, 0.09, 0.5, bell]]); },
  lock() { fx([[1319, 0, 0.18, { vol: 0.08 }]]); },
  tick() { fx([[1047, 0, 0.09, { vol: 0.08 }]]); },
  right() { fx([[659, 0, 0.3, bell], [784, 0.09, 0.3, bell], [1047, 0.18, 0.4, bell], [1319, 0.27, 0.8, bell]]); },
  wrong() { fx([[220, 0, 0.3, { type: 'triangle', vol: 0.2, to: 165 }], [165, 0.25, 0.5, { type: 'triangle', vol: 0.2, to: 110 }]]); },
  steal() { fx([[880, 0, 0.14, { type: 'square', vol: 0.06 }], [880, 0.2, 0.14, { type: 'square', vol: 0.06 }], [1175, 0.4, 0.4, { type: 'square', vol: 0.06 }]]); },
  rip() { if (audio.ready && !muted) { hiss(out, ctx.currentTime, 0.35, 0.35, 3000); hiss(out, ctx.currentTime + 0.12, 0.4, 0.25, 5000); } },
  woof() { if (audio.ready && !muted) { BAND.dogs(out, 392, ctx.currentTime, 0.4); BAND.dogs(out, 261, ctx.currentTime + 0.32, 0.4); } },
  drum(seconds) { fx(Array.from({ length: Math.round(seconds / 0.06) }, (_, i, ) => [i % 2 ? 98 : 92, i * 0.06, 0.08, { type: 'triangle', vol: 0.06 + 0.2 * (i * 0.06 / seconds) }])); },
  fanfare() { fx([[523, 0], [659, 0.13], [784, 0.26], [1047, 0.4], [784, 0.6], [1047, 0.75]].map(([f, t]) => [f, t, 0.35, { type: 'triangle', vol: 0.18 }]).concat([[1319, 0.95, 1.4, { vol: 0.2 }], [1047, 0.95, 1.4, { type: 'triangle', vol: 0.16 }], [523, 0.95, 1.4, { type: 'triangle', vol: 0.16 }]])); },
};
