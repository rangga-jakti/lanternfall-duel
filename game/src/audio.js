// Tiny synthesized WebAudio sounds: card snaps, lantern chimes, bell tolls.
// No audio files, nothing loaded over the network.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur);
}

export function playCardSound() {
  tone(620, 0.09, 'triangle', 0.12);
  tone(930, 0.12, 'sine', 0.08, 0.05);
}

export function playHitSound() {
  tone(140, 0.18, 'sawtooth', 0.10);
  tone(90, 0.24, 'square', 0.06, 0.03);
}

export function playBellSound(won) {
  const notes = won ? [523, 659, 784, 1046] : [392, 330, 262, 196];
  notes.forEach((n, i) => tone(n, 0.7, 'sine', 0.14, i * 0.16));
}

export function playTurnSound() {
  tone(440, 0.14, 'sine', 0.08);
  tone(660, 0.18, 'sine', 0.08, 0.1);
}
