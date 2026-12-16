import type { EnvironmentDef, ShotDef } from '../types/studio';

/**
 * Lightweight procedural Web Audio ambient/foley synthesizer with optional
 * MediaStreamAudioDestinationNode routing for WebM video export.
 */
export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private muted = false;
  private started = false;
  private lastStepIndex = -1;
  private activeShotId: string | null = null;
  private boltPlayedForShot: string | null = null;
  private shockPlayedForShot: string | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private voiceBufferCache = new Map<string, AudioBuffer>();
  private voiceAnalyser: AnalyserNode | null = null;
  private voiceTimeBuf: Uint8Array<ArrayBuffer> | null = null;
  private voiceActive = false;
  private smoothedVoiceLevel = 0;

  public ensureStarted(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.65;
      this.masterGain.connect(this.ctx.destination);

      // Voice amplitude analyser feeding live TTS envelope to the lip-sync engine
      this.voiceAnalyser = this.ctx.createAnalyser();
      this.voiceAnalyser.fftSize = 256;
      this.voiceAnalyser.smoothingTimeConstant = 0.5;
      this.voiceAnalyser.connect(this.masterGain);
      this.voiceTimeBuf = new Uint8Array(new ArrayBuffer(this.voiceAnalyser.fftSize));

      // Continuous filtered noise bed for room tone / wind
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      this.ambientFilter = this.ctx.createBiquadFilter();
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.value = 260;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0;

      noise.connect(this.ambientFilter);
      this.ambientFilter.connect(this.ambientGain);
      this.ambientGain.connect(this.masterGain);
      noise.start();

      // Subtle low tension drone
      this.droneOsc = this.ctx.createOscillator();
      this.droneOsc.type = 'sine';
      this.droneOsc.frequency.value = 55;
      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0;
      this.droneOsc.connect(this.droneGain);
      this.droneGain.connect(this.masterGain);
      this.droneOsc.start();

      this.started = true;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getExportStream(): MediaStream | null {
    const ctx = this.ensureStarted();
    if (!ctx || !this.masterGain) return null;
    if (!this.exportDest) {
      this.exportDest = ctx.createMediaStreamDestination();
      this.masterGain.connect(this.exportDest);
    }
    return this.exportDest.stream;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.65, this.ctx.currentTime, 0.04);
    }
  }

  public stopPlayback(): void {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
    }
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
    }
    this.stopVoice();
    this.activeShotId = null;
    this.lastStepIndex = -1;
    this.boltPlayedForShot = null;
    this.shockPlayedForShot = null;
  }

  private stopVoice(): void {
    this.voiceActive = false;
    this.smoothedVoiceLevel = 0;
    if (this.activeVoiceSource) {
      const prev = this.activeVoiceSource;
      this.activeVoiceSource = null;
      prev.onended = null;
      try {
        prev.stop();
        prev.disconnect();
      } catch {
        // already stopped
      }
    }
  }

  /** Returns smoothed live TTS RMS amplitude (0..1), or null when no voice clip is playing. */
  public getVoiceLevel(): number | null {
    if (!this.voiceActive || !this.voiceAnalyser || !this.voiceTimeBuf || !this.ctx || this.ctx.state !== 'running') {
      return null;
    }
    this.voiceAnalyser.getByteTimeDomainData(this.voiceTimeBuf);
    let sumSq = 0;
    const len = this.voiceTimeBuf.length;
    for (let i = 0; i < len; i += 1) {
      const sample = (this.voiceTimeBuf[i] - 128) / 128;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / len);
    this.smoothedVoiceLevel = this.smoothedVoiceLevel * 0.42 + rms * 0.58;
    return this.smoothedVoiceLevel;
  }

  public async preloadVoice(audioUrl: string): Promise<AudioBuffer | null> {
    const ctx = this.ensureStarted();
    if (!ctx) return null;
    const cached = this.voiceBufferCache.get(audioUrl);
    if (cached) return cached;
    try {
      const res = await fetch(audioUrl);
      const arr = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      this.voiceBufferCache.set(audioUrl, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  private playVoice(audioUrl: string, offsetSec: number): void {
    const ctx = this.ensureStarted();
    if (!ctx || !this.masterGain) return;
    this.stopVoice();
    void this.preloadVoice(audioUrl).then((buffer) => {
      if (!buffer || !this.ctx || !this.masterGain) return;
      if (offsetSec >= buffer.duration) return;
      this.stopVoice();
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.95;
      src.connect(gain);
      if (this.voiceAnalyser) {
        gain.connect(this.voiceAnalyser);
      } else {
        gain.connect(this.masterGain);
      }
      this.activeVoiceSource = src;
      this.voiceActive = true;
      src.onended = () => {
        if (this.activeVoiceSource === src) {
          this.activeVoiceSource = null;
          this.voiceActive = false;
          this.smoothedVoiceLevel = 0;
        }
      };
      src.start(0, Math.max(0, offsetSec));
    });
  }

  public updateFrame(shot: ShotDef, env: EnvironmentDef | undefined, localTime: number, playing: boolean): void {
    if (!playing || !this.started || !this.ctx || !this.ambientGain || !this.ambientFilter || !this.droneGain || !this.droneOsc) {
      return;
    }

    const now = this.ctx.currentTime;
    const isNewShot = this.activeShotId !== shot.id;
    if (isNewShot) {
      this.activeShotId = shot.id;
      this.lastStepIndex = -1;
      this.boltPlayedForShot = null;
      this.shockPlayedForShot = null;
      this.stopVoice();
      if (shot.audioUrl) {
        this.playVoice(shot.audioUrl, localTime);
      }
    }

    const isWhiteStudio = env?.layout === 'white_studio';
    const isExterior = env?.layout === 'exterior_two_buildings';
    const isTense =
      !isWhiteStudio &&
      (shot.emotion === 'fear' ||
        shot.emotion === 'shock' ||
        shot.emotion === 'uncanny' ||
        shot.decoupledShadow);

    // Brief silence drop right before shock hit (matching SKILL.md audio rule)
    const isPreShockSilence = shot.emotion === 'shock' && localTime < 0.42;

    const targetAmb = isWhiteStudio ? 0.0 : isPreShockSilence ? 0.01 : isExterior ? 0.22 : 0.09;
    const targetFreq = isExterior ? 380 + Math.sin(localTime * 1.1) * 90 : 190;
    const targetDrone = isWhiteStudio || isPreShockSilence ? 0 : isTense ? 0.14 : 0.03;

    this.ambientGain.gain.setTargetAtTime(targetAmb, now, 0.08);
    this.ambientFilter.frequency.setTargetAtTime(targetFreq, now, 0.12);
    this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.12);
    this.droneOsc.frequency.setTargetAtTime(shot.emotion === 'shock' ? 46 : 55, now, 0.2);

    // Footstep foley synced to walk/run cycle
    if (shot.motionType === 'walk' || shot.motionType === 'run') {
      const rate = shot.motionType === 'run' ? 3.2 : 1.72;
      const stepIdx = Math.floor(localTime * rate);
      if (stepIdx !== this.lastStepIndex && localTime > 0.08) {
        this.lastStepIndex = stepIdx;
        this.triggerThud(92 + (stepIdx % 2) * 14, 0.09, 0.14);
      }
    }

    // Soft landing thud after jump in white_studio
    if (shot.motionType === 'step_jump' && localTime >= 1.54 && this.boltPlayedForShot !== shot.id) {
      this.boltPlayedForShot = shot.id;
      this.triggerThud(86, 0.12, 0.18);
    }

    // Metallic bolt slide / door lever latch click foley
    if (
      (shot.motionType === 'hand_slide_bolt' || shot.motionType === 'open_door') &&
      localTime >= 1.55 &&
      this.boltPlayedForShot !== shot.id
    ) {
      this.boltPlayedForShot = shot.id;
      this.triggerMetalClick();
    }

    // Shock sting after brief silence
    if (shot.emotion === 'shock' && localTime >= 0.45 && this.shockPlayedForShot !== shot.id) {
      this.shockPlayedForShot = shot.id;
      this.triggerThud(58, 0.42, 0.36);
    }
  }

  private triggerThud(freq: number, dur: number, vol: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private triggerMetalClick(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [640, 1280, 1940].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.015);
      gain.gain.setValueAtTime(0.06 / (i + 1), now + i * 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.015);
      osc.stop(now + 0.16);
    });
  }

  public dispose(): void {
    this.stopPlayback();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.voiceBufferCache.clear();
  }
}
