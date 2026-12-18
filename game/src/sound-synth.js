// sound-synth.js — every sound is synthesized with WebAudio: card deals,
// flips, snaps, clash booms, a win arpeggio and a soft ambient lantern hum.
// No audio files, no network. M toggles mute.

let ctx = null;
let muted = false;
let ambientNodes = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (muted) stopAmbient();
  return muted;
}

function tone(freq, { type = "sine", dur = 0.18, gain = 0.16, slideTo = null, delay = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.16, gain = 0.2, freq = 900, delay = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  deal() { noiseBurst({ dur: 0.09, gain: 0.1, freq: 2400 }); },
  pick() { tone(660, { type: "triangle", dur: 0.09, gain: 0.1, slideTo: 880 }); },
  snap() { noiseBurst({ dur: 0.07, gain: 0.22, freq: 1400 }); tone(220, { type: "triangle", dur: 0.1, gain: 0.12 }); },
  returnCard() { tone(520, { type: "triangle", dur: 0.1, gain: 0.09, slideTo: 380 }); },
  clash() {
    noiseBurst({ dur: 0.4, gain: 0.34, freq: 320 });
    tone(92, { type: "sine", dur: 0.5, gain: 0.34, slideTo: 46 });
    tone(1244, { type: "triangle", dur: 0.22, gain: 0.1, delay: 0.03 });
  },
  laneWin() { tone(784, { type: "triangle", dur: 0.16, gain: 0.14 }); tone(1046, { type: "triangle", dur: 0.22, gain: 0.14, delay: 0.09 }); },
  laneLose() { tone(330, { type: "sawtooth", dur: 0.24, gain: 0.07, slideTo: 196 }); },
  combo() { [523, 659, 784].forEach((f, i) => tone(f, { type: "triangle", dur: 0.16, gain: 0.13, delay: i * 0.07 })); },
  hurt() { tone(160, { type: "sawtooth", dur: 0.2, gain: 0.1, slideTo: 90 }); },
  win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, { type: "triangle", dur: 0.42, gain: 0.16, delay: i * 0.13 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: "triangle", dur: 0.5, gain: 0.14, delay: i * 0.2 })); },
  draft() { tone(880, { type: "sine", dur: 0.3, gain: 0.15 }); tone(1320, { type: "sine", dur: 0.4, gain: 0.12, delay: 0.1 }); },
};

/** Soft two-oscillator lantern hum with a slow shimmer, started on first input. */
export function startAmbient() {
  if (muted || ambientNodes) return;
  const ac = audio();
  if (!ac) return;
  const amp = ac.createGain();
  amp.gain.value = 0.028;
  const oscA = ac.createOscillator(); oscA.type = "sine"; oscA.frequency.value = 196;
  const oscB = ac.createOscillator(); oscB.type = "sine"; oscB.frequency.value = 294;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.14;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain).connect(amp.gain);
  oscA.connect(amp); oscB.connect(amp); amp.connect(ac.destination);
  oscA.start(); oscB.start(); lfo.start();
  ambientNodes = { oscA, oscB, lfo, amp };
}

export function stopAmbient() {
  if (!ambientNodes) return;
  for (const n of [ambientNodes.oscA, ambientNodes.oscB, ambientNodes.lfo]) { try { n.stop(); } catch { /* already stopped */ } }
  ambientNodes = null;
}
