/**
 * 100% Original Procedural Web Audio API Atmospheric Soundscape
 * Generates a subtle temple-wind & dark harmonic pentatonic drone
 * inspired by moonlit Soul Society architecture.
 *
 * Strictly zero copyrighted audio files; AudioContext is NEVER created
 * until an explicit user click gesture invokes `enableFromUserGesture`.
 */

type AudioContextConstructor = new () => AudioContext;

function getAudioContextCtor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

class RequiemAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private bufferSources: AudioBufferSourceNode[] = [];
  private isRunning = false;
  private userAuthorized = false;
  private currentVolume = 0.35;

  public hasUserAuthorization(): boolean {
    return this.userAuthorized;
  }

  private buildGraph(ctx: AudioContext): void {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // 1. Dark Harmonic Drone (D2 = 73.42Hz, A2 = 110Hz, E3 = 164.81Hz — hollow Japanese Yo fifths)
    const droneBus = ctx.createGain();
    droneBus.gain.setValueAtTime(0.32, ctx.currentTime);

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(290, ctx.currentTime);
    droneFilter.Q.setValueAtTime(1.4, ctx.currentTime);

    droneBus.connect(droneFilter);
    droneFilter.connect(masterGain);

    // Slow breathing LFO on the drone filter cutoff
    const droneLfo = ctx.createOscillator();
    const droneLfoGain = ctx.createGain();
    droneLfo.type = 'sine';
    droneLfo.frequency.setValueAtTime(0.055, ctx.currentTime);
    droneLfoGain.gain.setValueAtTime(75, ctx.currentTime);
    droneLfo.connect(droneLfoGain);
    droneLfoGain.connect(droneFilter.frequency);
    droneLfo.start();
    this.oscillators.push(droneLfo);

    const droneVoices: Array<{
      freq: number;
      type: OscillatorType;
      gain: number;
      detune: number;
    }> = [
      { freq: 73.42, type: 'sine', gain: 0.45, detune: -3 },
      { freq: 73.42, type: 'triangle', gain: 0.14, detune: 4 },
      { freq: 110.0, type: 'sine', gain: 0.24, detune: 2 },
      { freq: 164.81, type: 'sine', gain: 0.1, detune: -5 },
    ];

    for (const voice of droneVoices) {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      osc.type = voice.type;
      osc.frequency.setValueAtTime(voice.freq, ctx.currentTime);
      osc.detune.setValueAtTime(voice.detune, ctx.currentTime);
      vGain.gain.setValueAtTime(voice.gain, ctx.currentTime);
      osc.connect(vGain);
      vGain.connect(droneBus);
      osc.start();
      this.oscillators.push(osc);
    }

    // 2. Moonlit Courtyard Wind (procedurally generated soft brown/pink noise loop)
    const sampleRate = ctx.sampleRate;
    const bufferLength = sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferLength, sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferLength; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      channelData[i] = lastOut * 2.4;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(340, ctx.currentTime);
    windFilter.Q.setValueAtTime(2.6, ctx.currentTime);
    this.windFilter = windFilter;

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.22, ctx.currentTime);

    // Subtle wind sweep LFO
    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    windLfoGain.gain.setValueAtTime(140, ctx.currentTime);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start();
    this.oscillators.push(windLfo);

    noiseSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    noiseSource.start();
    this.bufferSources.push(noiseSource);
  }

  /**
   * Must be invoked directly inside an explicit user click gesture handler.
   */
  public enableFromUserGesture(volume: number): void {
    this.userAuthorized = true;
    this.currentVolume = Math.min(1, Math.max(0, volume));

    const Ctor = getAudioContextCtor();
    if (!Ctor) return;

    if (!this.ctx) {
      try {
        this.ctx = new Ctor();
        this.buildGraph(this.ctx);
      } catch {
        return;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.isRunning = true;
    this.applyVolume(this.currentVolume, 0.45);
  }

  public disable(): void {
    this.isRunning = false;
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18);

    const ctxRef = this.ctx;
    window.setTimeout(() => {
      if (!this.isRunning && ctxRef.state === 'running') {
        void ctxRef.suspend();
      }
    }, 650);
  }

  public setVolume(volume: number): void {
    this.currentVolume = Math.min(1, Math.max(0, volume));
    if (!this.isRunning) return;
    this.applyVolume(this.currentVolume, 0.12);
  }

  private applyVolume(volume: number, timeConstant: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Scale perceptual curve gently so 0.35 feels calm & unobtrusive
    const targetGain = Math.max(0.0001, Math.pow(volume, 1.5) * 0.42);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetGain, now, timeConstant);
  }

  public dispose(): void {
    this.isRunning = false;
    for (const osc of this.oscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.oscillators = [];

    for (const src of this.bufferSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped sources
      }
    }
    this.bufferSources = [];

    if (this.windFilter) {
      this.windFilter.disconnect();
      this.windFilter = null;
    }

    if (this.masterGain) {
      this.masterGain.disconnect();
      this.masterGain = null;
    }

    if (this.ctx) {
      const ctxRef = this.ctx;
      this.ctx = null;
      void ctxRef.close();
    }
  }
}

export const ambientAudioEngine = new RequiemAmbientAudioEngine();
