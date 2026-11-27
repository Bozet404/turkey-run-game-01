// Gobble Run — all sounds are synthesized live with WebAudio.
// No audio files, no network: every gobble, boing and fanfare is built
// from oscillators and gain envelopes in this file.
export function makeSoundBox() {
  const box = {
    ctx: null,
    muted: false,
    ensure() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC();
        } catch (e) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type, vol, when = 0, slideTo = 0) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },
    noise(dur, vol, when = 0, low = 400) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + when;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = low;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(t0);
    },
    gobble() {
      // A turkey's laugh: four quick descending clucks.
      [620, 520, 430, 340].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.22, i * 0.085, f * 0.7));
    },
    jump() {
      this.tone(280, 0.18, 'sine', 0.2, 0, 620);
    },
    flap() {
      this.noise(0.08, 0.1, 0, 1200);
    },
    pickup() {
      this.tone(880, 0.09, 'sine', 0.18);
      this.tone(1320, 0.12, 'sine', 0.16, 0.07);
    },
    feather() {
      [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.18, i * 0.07));
    },
    hit() {
      this.noise(0.22, 0.35, 0, 300);
      this.tone(140, 0.25, 'square', 0.2, 0, 60);
    },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.14, i * 0.22));
    },
    escape() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.2, i * 0.11));
      this.tone(262, 0.6, 'sine', 0.12, 0.1);
    },
    click() {
      this.tone(700, 0.05, 'square', 0.1);
    },
    stageUp() {
      this.tone(440, 0.1, 'triangle', 0.16);
      this.tone(660, 0.14, 'triangle', 0.16, 0.09);
    },
  };
  return box;
}
