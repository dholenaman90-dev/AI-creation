/**
 * CONTRADICTION : 3AM — Web Audio API Neo-Noir Synthesizer
 * Pure procedural audio: soft key clicks, interrogation room hum toggle,
 * evidence unlock ping, and high-stress tension sting (+20 stressDelta).
 */

class NoirAudioSynth {
  constructor() {
    this.ctx = null;
    this.humEnabled = false;
    this.sfxMuted = false;
    this.humNodes = null;
    this.lastClickTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Soft mechanical terminal key click (throttled so rapid typing stays pleasant).
   */
  playKeyClick(isTypewriter = false) {
    if (this.sfxMuted) return;
    const nowMs = performance.now();
    if (isTypewriter && nowMs - this.lastClickTime < 42) return;
    this.lastClickTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    const baseFreq = isTypewriter ? 780 + Math.random() * 190 : 620 + Math.random() * 90;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.025);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(1.4, now);

    const peak = isTypewriter ? 0.026 : 0.038;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.036);
  }

  /**
   * Subtle crisp sonar/terminal chime when a new clue is unlocked.
   */
  playUnlockPing() {
    if (this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [587.33, 880]; // D5 -> A5
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t0 = now + idx * 0.09;
      osc.frequency.setValueAtTime(f, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.055, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  /**
   * Dramatic noir tension sting when suspect stress jumps by +20 or more.
   */
  playTensionSting() {
    if (this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Sub-bass thud
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(88, now);
    subOsc.frequency.exponentialRampToValueAtTime(36, now + 0.85);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.22, now + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 1.1);

    // 2. Dissonant minor-second / tritone eerie synth swell
    const dissonanceFreqs = [220, 233.08, 311.13]; // A3, Bb3, Eb4
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 1.3);
    filter.connect(ctx.destination);

    dissonanceFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 1.4);
    });
  }

  /**
   * Low fluorescent/ventilation interrogation room hum toggle.
   */
  toggleRoomHum() {
    return this.setRoomHum(!this.humEnabled);
  }

  setRoomHum(enabled) {
    this.humEnabled = Boolean(enabled);
    if (this.humEnabled) {
      this.startRoomHum();
    } else {
      this.stopRoomHum();
    }
    return this.humEnabled;
  }

  startRoomHum() {
    const ctx = this.ensureContext();
    if (!ctx || this.humNodes) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.05, now + 0.65);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(165, now);

    // Base 58Hz mains hum + 116Hz harmonic
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(58, now);

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(116, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.28, now);

    // Subtle ventilation air noise buffer
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, now);

    osc1.connect(lowpass);
    osc2.connect(osc2Gain);
    osc2Gain.connect(lowpass);
    noiseSrc.connect(noiseGain);
    noiseGain.connect(lowpass);

    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    noiseSrc.start(now);

    this.humNodes = { osc1, osc2, noiseSrc, masterGain };
  }

  stopRoomHum() {
    if (!this.ctx || !this.humNodes) return;
    const now = this.ctx.currentTime;
    const { osc1, osc2, noiseSrc, masterGain } = this.humNodes;
    this.humNodes = null;

    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value || 0.04, now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    setTimeout(() => {
      try {
        osc1.stop();
        osc2.stop();
        noiseSrc.stop();
        masterGain.disconnect();
      } catch {
        // ignore already stopped nodes
      }
    }, 380);
  }

  toggleSfxMute() {
    this.sfxMuted = !this.sfxMuted;
    return this.sfxMuted;
  }
}

export const noirAudio = new NoirAudioSynth();
