// Feathered Fugitive — every sound is a WebAudio oscillator, no audio files.
// One job: synthesize effects and the little harvest jig, and stay silent
// until the player has gestured (browsers block audio before that).

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicOn = false;
    this.musicTimer = null;
    this.step = 0;
  }

  // Call from the first key or click; safe to call repeatedly.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch (err) {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
  }

  click() { this.tone(660, 0.07, 'square', 0.12); }
  jump() { this.tone(280, 0.16, 'sine', 0.2, 620); }
  dash() { this.noise(0.22, 0.25, 2400); this.tone(180, 0.2, 'sawtooth', 0.08, 520); }
  pickup(golden) {
    this.tone(golden ? 880 : 660, 0.09, 'triangle', 0.22);
    this.tone(golden ? 1320 : 990, 0.12, 'triangle', 0.2, null, 0.07);
  }
  hide() { this.tone(420, 0.18, 'sine', 0.16, 180); }
  popOut() { this.tone(200, 0.14, 'sine', 0.2, 700); }
  knifeThrow() { this.noise(0.14, 0.14, 3200); }
  hit() {
    this.noise(0.25, 0.35, 900);
    this.tone(160, 0.3, 'sawtooth', 0.22, 60);
  }
  trip() {
    this.tone(500, 0.12, 'square', 0.14, 900);
    this.tone(300, 0.2, 'square', 0.12, 120, 0.1);
  }
  gobble() {
    // A comic gobble: four quick falling blips.
    for (let i = 0; i < 4; i++) {
      this.tone(340 - i * 40, 0.09, 'square', 0.16, 180, i * 0.085);
    }
  }
  caught() {
    const notes = [392, 370, 349, 311];
    notes.forEach((n, i) => this.tone(n, 0.34, 'triangle', 0.24, null, i * 0.3));
    this.noise(0.5, 0.2, 500);
  }
  win() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.22, null, i * 0.14));
  }

  // A short looping harvest jig: bass on the beat, a plucky melody above.
  startMusic() {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    this.step = 0;
    const bass = [131, 0, 165, 0, 196, 0, 165, 0, 131, 0, 165, 0, 220, 196, 165, 0];
    const lead = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 587, 659, 0, 784, 880, 0];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.muted) { this.step = (this.step + 1) % 16; return; }
      const i = this.step % 16;
      if (bass[i]) this.tone(bass[i], 0.2, 'triangle', 0.11);
      if (lead[i]) this.tone(lead[i], 0.16, 'square', 0.045);
      this.step = (this.step + 1) % 16;
    }, 150);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
