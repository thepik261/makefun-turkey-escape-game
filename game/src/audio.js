// Turkey Run — tiny synthesized sounds. No audio files: every effect is a
// short WebAudio oscillator burst, so the game stays fully offline.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freqA, freqB, dur, type, vol) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}

export function soundJump() { blip(320, 640, 0.16, 'square', 0.10); }
export function soundDoubleJump() { blip(480, 920, 0.14, 'square', 0.09); }
export function soundCorn() { blip(880, 1320, 0.10, 'sine', 0.12); }
export function soundPie() {
  blip(660, 660, 0.09, 'triangle', 0.12);
  setTimeout(() => blip(990, 990, 0.12, 'triangle', 0.12), 90);
}
export function soundHit() { blip(220, 70, 0.28, 'sawtooth', 0.16); }
export function soundStumble() { blip(180, 90, 0.18, 'sawtooth', 0.10); }
export function soundHide() { blip(500, 300, 0.12, 'sine', 0.07); }
export function soundCaught() {
  blip(392, 392, 0.16, 'square', 0.12);
  setTimeout(() => blip(311, 311, 0.16, 'square', 0.12), 160);
  setTimeout(() => blip(233, 150, 0.34, 'square', 0.12), 320);
}
export function soundEscaped() {
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => blip(f, f, 0.18, 'triangle', 0.12), i * 130));
}
export function soundGobble() {
  blip(300, 180, 0.09, 'square', 0.08);
  setTimeout(() => blip(340, 200, 0.09, 'square', 0.08), 110);
}
