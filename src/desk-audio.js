(function (global) {
  'use strict';

  const NS = (global.OpenUIRedstring = global.OpenUIRedstring || {});

  class DeskAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true; // Auto-arm on first user click
      this.masterGain = null;
      this.noiseBuffer = null;
      this.tapePlaying = false;
      this.tapeTimer = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.55;
        this.masterGain.connect(this.ctx.destination);

        const len = this.ctx.sampleRate * 1.0;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.enabled = !this.enabled;
      if (!this.enabled) this.stopTape();
      return this.enabled;
    }

    playPinSnap() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuffer) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.06);
    }

    playDialClick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.035);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.045);
    }

    playLampSwitch() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(680, now + 0.02);
      g.gain.setValueAtTime(0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    playStampSolved() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Heavy rubber stamp thud
      const thud = ctx.createOscillator();
      const tg = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(160, now);
      thud.frequency.exponentialRampToValueAtTime(45, now + 0.16);
      tg.gain.setValueAtTime(0.7, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      thud.connect(tg);
      tg.connect(this.masterGain);
      thud.start(now);
      thud.stop(now + 0.24);

      // Noir brass reveal chord
      [523.25, 659.25, 783.99].forEach((hz, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, now + 0.12 + idx * 0.06);
        g.gain.setValueAtTime(0.16, now + 0.12 + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.75 + idx * 0.06);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + 0.12 + idx * 0.06);
        osc.stop(now + 0.8 + idx * 0.06);
      });
    }

    playWrongBuzz() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.22);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    stopTape() {
      this.tapePlaying = false;
      if (this.tapeTimer) {
        clearTimeout(this.tapeTimer);
        this.tapeTimer = null;
      }
    }

    playMorseTape(morseStr, onTick, onFinish) {
      this.stopTape();
      const ctx = this.ensureContext();
      const seq = String(morseStr || '.-').split('');
      this.tapePlaying = true;
      let idx = 0;

      const next = () => {
        if (!this.tapePlaying || idx >= seq.length) {
          this.tapePlaying = false;
          if (onFinish) onFinish();
          return;
        }
        const ch = seq[idx++];
        if (onTick) onTick(idx / seq.length, ch === '.' || ch === '-');

        if (ch === '.' || ch === '-') {
          const dur = ch === '.' ? 0.085 : 0.22;
          if (ctx && this.enabled) {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(760, now);
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.22, now + 0.01);
            g.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(g);
            g.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + dur + 0.02);
          }
          this.tapeTimer = setTimeout(next, dur * 1000 + 85);
        } else {
          this.tapeTimer = setTimeout(next, 240);
        }
      };

      next();
    }
  }

  NS.DeskAudio = DeskAudio;
})(window);
