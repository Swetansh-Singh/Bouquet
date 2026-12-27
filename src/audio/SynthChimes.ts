/**
 * Procedural Futuristic Synth Chimes (Web Audio API)
 * - Zero external audio assets (instant load on mobile)
 * - Glassy FM bell chimes + warm airy neon pad + stereo shimmer delay
 */
export class SynthChimes {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayLeft: DelayNode | null = null;
  private delayRight: DelayNode | null = null;
  private padGain: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;

  private muted = false;
  private backgroundPaused = false;
  private initialized = false;
  private lastGlideChimeAt = 0;

  // Dreamy futuristic Lydian / Major-9th scale (D# / F# / G# / A# / C# / F)
  private readonly shimmerNotes = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51, 1479.98];

  public unlock(): void {
    if (!document.hidden) {
      this.backgroundPaused = false;
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.buildGraph(this.ctx);
      this.initialized = true;
    }

    if (this.ctx && !this.backgroundPaused) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.masterGain && !this.muted) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.72, now, 0.05);
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted || this.backgroundPaused ? 0.0 : 0.72, now, 0.06);
    }
    return this.muted;
  }

  public setBackgroundPaused(paused: boolean): void {
    if (this.backgroundPaused === paused) return;
    this.backgroundPaused = paused;

    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (paused) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0, now);
      if (this.ctx.state === 'running') {
        void this.ctx.suspend();
      }
    } else {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0.0 : 0.72, now, 0.08);
    }
  }

  public reset(): void {
    if (this.ctx && this.padGain && this.padFilter) {
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.0001, now, 0.35);
      this.padFilter.frequency.cancelScheduledValues(now);
      this.padFilter.frequency.setTargetAtTime(260, now, 0.4);
    }
  }

  private buildGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = this.muted || this.backgroundPaused ? 0.0 : 0.72;

    // Soft compressor prevents clipping during lush chord blooms
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.5;

    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.masterGain = master;

    // Futuristic stereo ping-pong shimmer delay
    const dL = ctx.createDelay(1.0);
    const dR = ctx.createDelay(1.0);
    dL.delayTime.value = 0.28;
    dR.delayTime.value = 0.41;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.36;
    fbR.gain.value = 0.32;

    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 3400;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.34;

    dL.connect(fbL);
    fbL.connect(dR);
    dR.connect(fbR);
    fbR.connect(wetFilter);
    wetFilter.connect(dL);

    dL.connect(wetGain);
    dR.connect(wetGain);
    wetGain.connect(master);

    this.delayLeft = dL;
    this.delayRight = dR;

    // Subtle futuristic dark-space harmonic drone pad (breathes in after Touch 1)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 260;
    padFilter.Q.value = 1.2;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.0001;

    const padFreqs = [146.83, 220.0, 293.66]; // D3, A3, D4 ethereal fifths
    for (let i = 0; i < padFreqs.length; i++) {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = padFreqs[i];
      osc.detune.value = (i - 1) * 5.5;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.45 : 0.22;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
    }

    padFilter.connect(padGain);
    padGain.connect(master);

    this.padFilter = padFilter;
    this.padGain = padGain;
  }

  /** Plays a single crystalline FM glass chime note */
  private playBell(freq: number, delaySec: number, volume: number, duration: number, modRatio = 2.0): void {
    if (!this.ctx || !this.masterGain || !this.delayLeft || !this.delayRight || this.muted || this.backgroundPaused) return;
    const ctx = this.ctx;
    const start = ctx.currentTime + delaySec;

    // Carrier (pure glassy tone)
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, start);

    // Subtle FM harmonic shimmer modulator
    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * modRatio, start);

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(freq * 0.55, start);
    modGain.gain.exponentialRampToValueAtTime(1.0, start + duration * 0.45);

    // High crystalline overtone ping
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 3.004, start);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(volume * 0.16, start);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.35);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(volume, start + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);

    env.connect(this.masterGain);
    env.connect(this.delayLeft);
    overtoneGain.connect(this.delayRight);

    carrier.start(start);
    mod.start(start);
    overtone.start(start);

    const stopAt = start + duration + 0.05;
    carrier.stop(stopAt);
    mod.stop(stopAt);
    overtone.stop(stopAt);
  }

  /** Deep warm futuristic pulse thrum underneath touch transitions */
  private playNeonSubPulse(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.masterGain || this.muted || this.backgroundPaused) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.35, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.25);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  /** Phase 1: Awakening in the dark */
  public playPhase1Awaken(): void {
    this.unlock();
    if (!this.initialized || !this.ctx) return;

    const now = this.ctx.currentTime;
    if (this.padGain && this.padFilter) {
      this.padGain.gain.setTargetAtTime(0.065, now, 0.9);
      this.padFilter.frequency.setTargetAtTime(420, now, 1.1);
    }

    this.playNeonSubPulse(73.42, 0.22, 1.4); // Warm D2 sub
    this.playBell(440.0, 0.0, 0.16, 2.2, 2.0); // A4
    this.playBell(587.33, 0.14, 0.15, 2.5, 2.0); // D5
    this.playBell(739.99, 0.3, 0.13, 2.7, 2.5); // F#5
  }

  /** Phase 2: Origami Bloom */
  public playPhase2Bloom(): void {
    this.unlock();
    if (!this.initialized || !this.ctx) return;

    const now = this.ctx.currentTime;
    if (this.padGain && this.padFilter) {
      this.padGain.gain.setTargetAtTime(0.095, now, 0.8);
      this.padFilter.frequency.setTargetAtTime(740, now, 1.0);
    }

    this.playNeonSubPulse(98.0, 0.2, 1.6);
    const arp = [587.33, 739.99, 880.0, 1174.66, 1318.51]; // D5 F#5 A5 D6 E6
    arp.forEach((f, idx) => {
      this.playBell(f, idx * 0.095, 0.14 - idx * 0.012, 2.6, 2.0);
    });
  }

  /** Phase 3: Full Radiance & "I love you Chayanika" Reveal */
  public playPhase3Reveal(): void {
    this.unlock();
    if (!this.initialized || !this.ctx) return;

    const now = this.ctx.currentTime;
    if (this.padGain && this.padFilter) {
      this.padGain.gain.setTargetAtTime(0.115, now, 1.0);
      this.padFilter.frequency.setTargetAtTime(1120, now, 1.4);
    }

    this.playNeonSubPulse(73.42, 0.24, 2.2);
    // Lush Dmaj9 celestial bloom
    const chord = [587.33, 659.25, 739.99, 880.0, 1108.73, 1318.51, 1479.98];
    chord.forEach((f, idx) => {
      this.playBell(f, idx * 0.11, 0.12, 3.6, idx % 2 === 0 ? 2.0 : 3.0);
    });
  }

  /** Interactive pulse tap after Phase 3 */
  public playTapPulse(normalizedY: number): void {
    this.unlock();
    if (!this.initialized || !this.ctx) return;

    const idx = Math.min(
      this.shimmerNotes.length - 1,
      Math.max(0, Math.floor((normalizedY * 0.5 + 0.5) * this.shimmerNotes.length))
    );
    const freq = this.shimmerNotes[idx];
    this.playNeonSubPulse(110, 0.1, 0.55);
    this.playBell(freq, 0, 0.11, 1.85, 2.0);
    if (idx + 2 < this.shimmerNotes.length) {
      this.playBell(this.shimmerNotes[idx + 2], 0.075, 0.065, 1.65, 3.0);
    }
  }

  /** Soft crystalline micro-chime while gliding her finger-light across the rose */
  public playGlideSparkle(normalizedX: number): void {
    if (!this.initialized || !this.ctx || this.muted || this.backgroundPaused) return;
    const now = performance.now();
    if (now - this.lastGlideChimeAt < 230) return;
    this.lastGlideChimeAt = now;

    const idx = Math.min(
      this.shimmerNotes.length - 1,
      Math.max(0, Math.floor((normalizedX * 0.5 + 0.5) * this.shimmerNotes.length))
    );
    this.playBell(this.shimmerNotes[idx] * 2.0, 0, 0.032, 0.95, 2.0);
  }

  /** Secret message unfold chime */
  public playSecretReveal(): void {
    this.unlock();
    if (!this.initialized || !this.ctx) return;
    const notes = [880.0, 1108.73, 1318.51, 1760.0];
    notes.forEach((f, idx) => {
      this.playBell(f, idx * 0.08, 0.11, 3.2, 2.5);
    });
  }
}
