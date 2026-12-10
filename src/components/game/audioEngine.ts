/**
 * Web Audio API Dynamic Sound Engine for Apex Horizon 4K.
 * Generates realistic procedural engine audio, dynamic RPM pitch-shifting,
 * multi-cylinder harmonic overtones, turbocharger spool, exhaust resonance,
 * and high-fidelity racing soundscapes without external audio files.
 */

export interface EngineAudioTelemetry {
  rpm: number; // 1,000 to 8,800 RPM
  gear: number; // 0 (reverse), 1 - 6
  speedKmh: number; // Current vehicle speed in km/h
  isAccelerating: boolean; // Throttle applied (forward)
  isBraking: boolean; // Brakes applied (backward)
  isBoosting: boolean; // Nitro active
  isDrifting?: boolean; // Drifting sideways
  tune?: 'hyper' | 'drift' | 'offroad' | 'beast';
  isBeastMode?: boolean;
}

class SoundEngine {
  private ctx: AudioContext | null = null;

  // Multi-layer physical combustion engine synthesis nodes
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineHarmonicOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private turboWhineOsc: OscillatorNode | null = null;
  private idleLfoOsc: OscillatorNode | null = null;
  private idleLfoGain: GainNode | null = null;

  // Continuous broadband automotive texture (intake air, tire road roll, wind rush, drift scrub)
  private noiseSource: AudioBufferSourceNode | null = null;
  private inductionNoiseFilter: BiquadFilterNode | null = null;
  private inductionNoiseGain: GainNode | null = null;
  private roadNoiseFilter: BiquadFilterNode | null = null;
  private roadNoiseGain: GainNode | null = null;
  private driftScreechFilter: BiquadFilterNode | null = null;
  private driftScreechGain: GainNode | null = null;

  // Filter, resonator & shaping nodes
  private exhaustFilter: BiquadFilterNode | null = null;
  private mufflerResonator: BiquadFilterNode | null = null;
  private intakeFilter: BiquadFilterNode | null = null;
  private waveShaper: WaveShaperNode | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;

  // Gain nodes
  private engineGain: GainNode | null = null;
  private harmonicGain: GainNode | null = null;
  private subGain: GainNode | null = null;
  private turboGain: GainNode | null = null;
  private masterEngineGain: GainNode | null = null;

  // State
  private isMuted: boolean = false;
  private isRunning: boolean = false;
  private currentRpm: number = 1000;
  private smoothedLoad: number = 0.15;
  private wasAccelerating: boolean = false;
  private lastBurbleTime: number = 0;
  private revLimiterPhase: number = 0;
  private sharedPinkNoiseBuffer: AudioBuffer | null = null;

  private init() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterEngineGain && this.ctx) {
      const targetGain = muted ? 0 : 0.92;
      this.masterEngineGain.gain.setValueAtTime(targetGain, this.ctx.currentTime);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Warm tanh soft-clipping curve that models exhaust manifold saturation
   * without harsh digital buzzing.
   */
  private makeDistortionCurve(amount: number = 6): Float32Array<ArrayBuffer> {
    const nSamples = 8192;
    const curve = new Float32Array(new ArrayBuffer(nSamples * 4));
    const drive = Math.max(1.2, amount * 0.28);
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return curve;
  }

  /**
   * Creates a realistic 4-stroke multi-cylinder combustion PeriodicWave
   * with strong odd/even firing-order harmonics and natural high-frequency rolloff.
   */
  private createCombustionWave(isSecondaryBank: boolean = false): PeriodicWave | null {
    if (!this.ctx) return null;
    const harmonicCount = 18;
    const real = new Float32Array(harmonicCount);
    const imag = new Float32Array(harmonicCount);
    // Firing-order partial weights (V10/V8 exhaust pulse envelope)
    const weights = isSecondaryBank
      ? [0, 0.85, 0.62, 0.48, 0.28, 0.36, 0.22, 0.16, 0.14, 0.09, 0.11, 0.06, 0.05, 0.035, 0.025, 0.018, 0.012, 0.008]
      : [0, 1.0, 0.54, 0.64, 0.32, 0.42, 0.26, 0.19, 0.15, 0.11, 0.13, 0.07, 0.06, 0.04, 0.03, 0.02, 0.015, 0.01];
    for (let h = 1; h < harmonicCount; h++) {
      imag[h] = weights[h] || 0;
      real[h] = (weights[h] || 0) * (isSecondaryBank ? 0.18 : -0.12);
    }
    return this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  /**
   * Generates a looping 2.5-second pink noise buffer (1/f spectrum) for authentic
   * induction airbox hiss, road tire roar, wind rush, and rubber drift scrub.
   */
  private getPinkNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.sharedPinkNoiseBuffer) return this.sharedPinkNoiseBuffer;

    const length = Math.floor(this.ctx.sampleRate * 2.5);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    this.sharedPinkNoiseBuffer = buffer;
    return buffer;
  }

  public startEngine() {
    if (this.isRunning) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const bankAWave = this.createCombustionWave(false);
      const bankBWave = this.createCombustionWave(true);

      // 1. Primary Dual-Bank 4-Stroke Combustion Oscillators (Left & Right cylinder banks)
      this.engineOsc1 = this.ctx.createOscillator();
      if (bankAWave) this.engineOsc1.setPeriodicWave(bankAWave);
      else this.engineOsc1.type = 'sawtooth';
      this.engineOsc1.frequency.setValueAtTime(38, now);

      this.engineOsc2 = this.ctx.createOscillator();
      if (bankBWave) this.engineOsc2.setPeriodicWave(bankBWave);
      else this.engineOsc2.type = 'sawtooth';
      this.engineOsc2.detune.setValueAtTime(9, now); // Natural dual-bank exhaust phasing
      this.engineOsc2.frequency.setValueAtTime(57, now); // 1.5x fifth harmonic for exotic V10 howl

      // Subtle cam-lope idle flutter LFO (makes idle breathe like a real tuned supercar!)
      this.idleLfoOsc = this.ctx.createOscillator();
      this.idleLfoOsc.type = 'sine';
      this.idleLfoOsc.frequency.setValueAtTime(6.8, now);
      this.idleLfoGain = this.ctx.createGain();
      this.idleLfoGain.gain.setValueAtTime(1.8, now);
      this.idleLfoOsc.connect(this.idleLfoGain);
      this.idleLfoGain.connect(this.engineOsc1.frequency);

      // 2. High-Rev Intake / Valvetrain Harmonic Oscillator
      this.engineHarmonicOsc = this.ctx.createOscillator();
      if (bankBWave) this.engineHarmonicOsc.setPeriodicWave(bankBWave);
      else this.engineHarmonicOsc.type = 'triangle';
      this.engineHarmonicOsc.frequency.setValueAtTime(76, now);

      // 3. Sub-Bass Exhaust Canister Pulse Oscillator (0.5x firing fundamental)
      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'sine';
      this.engineSubOsc.frequency.setValueAtTime(19, now);

      // 4. Twin-Turbocharger Spool Whistle
      this.turboWhineOsc = this.ctx.createOscillator();
      this.turboWhineOsc.type = 'sine';
      this.turboWhineOsc.frequency.setValueAtTime(1450, now);

      // 5. Exhaust Header Lowpass + Deep Muffler Body Resonator
      this.exhaustFilter = this.ctx.createBiquadFilter();
      this.exhaustFilter.type = 'lowpass';
      this.exhaustFilter.frequency.setValueAtTime(340, now);
      this.exhaustFilter.Q.setValueAtTime(1.35, now);

      this.mufflerResonator = this.ctx.createBiquadFilter();
      this.mufflerResonator.type = 'peaking';
      this.mufflerResonator.frequency.setValueAtTime(128, now);
      this.mufflerResonator.Q.setValueAtTime(2.4, now);
      this.mufflerResonator.gain.setValueAtTime(7.5, now);

      this.intakeFilter = this.ctx.createBiquadFilter();
      this.intakeFilter.type = 'bandpass';
      this.intakeFilter.frequency.setValueAtTime(620, now);
      this.intakeFilter.Q.setValueAtTime(1.6, now);

      // 6. Warm Exhaust Manifold Saturation
      this.waveShaper = this.ctx.createWaveShaper();
      this.waveShaper.curve = this.makeDistortionCurve(11);
      this.waveShaper.oversample = '2x';

      // 7. Continuous Pink-Noise Automotive Texture Layer (Airbox + Road/Wind + Drift Tires)
      const pinkBuf = this.getPinkNoiseBuffer();
      if (pinkBuf) {
        this.noiseSource = this.ctx.createBufferSource();
        this.noiseSource.buffer = pinkBuf;
        this.noiseSource.loop = true;

        this.inductionNoiseFilter = this.ctx.createBiquadFilter();
        this.inductionNoiseFilter.type = 'bandpass';
        this.inductionNoiseFilter.frequency.setValueAtTime(420, now);
        this.inductionNoiseFilter.Q.setValueAtTime(1.1, now);
        this.inductionNoiseGain = this.ctx.createGain();
        this.inductionNoiseGain.gain.setValueAtTime(0.025, now);

        this.roadNoiseFilter = this.ctx.createBiquadFilter();
        this.roadNoiseFilter.type = 'lowpass';
        this.roadNoiseFilter.frequency.setValueAtTime(260, now);
        this.roadNoiseFilter.Q.setValueAtTime(0.7, now);
        this.roadNoiseGain = this.ctx.createGain();
        this.roadNoiseGain.gain.setValueAtTime(0.0, now);

        this.driftScreechFilter = this.ctx.createBiquadFilter();
        this.driftScreechFilter.type = 'bandpass';
        this.driftScreechFilter.frequency.setValueAtTime(980, now);
        this.driftScreechFilter.Q.setValueAtTime(6.8, now);
        this.driftScreechGain = this.ctx.createGain();
        this.driftScreechGain.gain.setValueAtTime(0.0, now);
      }

      // 8. Individual Gain Stages & Master Dynamics Compressor
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(0.16, now);

      this.harmonicGain = this.ctx.createGain();
      this.harmonicGain.gain.setValueAtTime(0.03, now);

      this.subGain = this.ctx.createGain();
      this.subGain.gain.setValueAtTime(0.18, now);

      this.turboGain = this.ctx.createGain();
      this.turboGain.gain.setValueAtTime(0.0, now);

      this.masterCompressor = this.ctx.createDynamicsCompressor();
      this.masterCompressor.threshold.setValueAtTime(-16, now);
      this.masterCompressor.knee.setValueAtTime(18, now);
      this.masterCompressor.ratio.setValueAtTime(4, now);
      this.masterCompressor.attack.setValueAtTime(0.008, now);
      this.masterCompressor.release.setValueAtTime(0.12, now);

      this.masterEngineGain = this.ctx.createGain();
      this.masterEngineGain.gain.setValueAtTime(this.isMuted ? 0 : 0.92, now);

      // Routing:
      // osc1 & osc2 -> exhaustFilter -> mufflerResonator -> waveShaper -> engineGain -> compressor
      this.engineOsc1.connect(this.exhaustFilter);
      this.engineOsc2.connect(this.exhaustFilter);
      this.exhaustFilter.connect(this.mufflerResonator);
      this.mufflerResonator.connect(this.waveShaper);
      this.waveShaper.connect(this.engineGain);
      this.engineGain.connect(this.masterCompressor);

      // harmonicOsc -> intakeFilter -> harmonicGain -> compressor
      this.engineHarmonicOsc.connect(this.intakeFilter);
      this.intakeFilter.connect(this.harmonicGain);
      this.harmonicGain.connect(this.masterCompressor);

      // subOsc -> subGain -> compressor
      this.engineSubOsc.connect(this.subGain);
      this.subGain.connect(this.masterCompressor);

      // turboWhineOsc -> turboGain -> compressor
      this.turboWhineOsc.connect(this.turboGain);
      this.turboGain.connect(this.masterCompressor);

      // Continuous pink noise -> induction / road / drift branches -> compressor
      if (
        this.noiseSource &&
        this.inductionNoiseFilter &&
        this.inductionNoiseGain &&
        this.roadNoiseFilter &&
        this.roadNoiseGain &&
        this.driftScreechFilter &&
        this.driftScreechGain
      ) {
        this.noiseSource.connect(this.inductionNoiseFilter);
        this.inductionNoiseFilter.connect(this.inductionNoiseGain);
        this.inductionNoiseGain.connect(this.masterCompressor);

        this.noiseSource.connect(this.roadNoiseFilter);
        this.roadNoiseFilter.connect(this.roadNoiseGain);
        this.roadNoiseGain.connect(this.masterCompressor);

        this.noiseSource.connect(this.driftScreechFilter);
        this.driftScreechFilter.connect(this.driftScreechGain);
        this.driftScreechGain.connect(this.masterCompressor);
        this.noiseSource.start(now);
      }

      // compressor -> masterEngineGain -> destination
      this.masterCompressor.connect(this.masterEngineGain);
      this.masterEngineGain.connect(this.ctx.destination);

      // Start oscillators
      this.engineOsc1.start(now);
      this.engineOsc2.start(now);
      this.idleLfoOsc.start(now);
      this.engineHarmonicOsc.start(now);
      this.engineSubOsc.start(now);
      this.turboWhineOsc.start(now);

      this.isRunning = true;
    } catch {
      // Audio context might be restricted before user interaction
    }
  }

  /**
   * Subtle overrun exhaust burble/crackle when lifting off the throttle at high RPM.
   */
  private playOverrunBurble(intensity: number) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const popCount = intensity > 0.6 ? 3 : 2;
    for (let i = 0; i < popCount; i++) {
      const t = now + i * (0.065 + Math.random() * 0.04);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(105 + Math.random() * 45, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.065);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);
      gain.gain.setValueAtTime(0.11 * intensity, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  /**
   * Real-time dynamic combustion engine audio modulation.
   * Tracks RPM, throttle load, bank harmony, exhaust/muffler resonance,
   * intake airbox roar, road/wind rush, continuous tire drift squeal, and overrun burbles.
   */
  public updateEngineRPM(telemetry: EngineAudioTelemetry) {
    if (!this.ctx || !this.isRunning) return;

    try {
      const now = this.ctx.currentTime;
      const {
        rpm,
        speedKmh,
        isAccelerating,
        isBraking,
        isBoosting,
        isDrifting = false,
        tune = 'hyper',
      } = telemetry;

      // Trigger realistic overrun exhaust burble when lifting off throttle at high revs
      if (this.wasAccelerating && !isAccelerating && rpm > 4300 && now - this.lastBurbleTime > 0.75) {
        this.lastBurbleTime = now;
        this.playOverrunBurble(Math.min(1, (rpm - 3500) / 4500));
      }
      this.wasAccelerating = isAccelerating;
      this.currentRpm = rpm;

      // Smooth engine throttle load (0.0 coasting -> 1.0 full load)
      const targetLoad = isBoosting ? 1.0 : isAccelerating ? 0.88 : isBraking ? 0.12 : 0.22;
      this.smoothedLoad += (targetLoad - this.smoothedLoad) * 0.18;

      // 1. Engine architecture acoustic tuning
      let idleFreq = 36; // ~850–1,000 RPM deep firing fundamental
      let maxFreq = 268; // High-revving V10 redline firing frequency
      let bank2Ratio = 1.5; // Perfect fifth gives unmistakable exotic V10 howl!
      let turboFactor = 1.0;
      let exhaustOpenness = 1.0;

      if (tune === 'hyper') {
        idleFreq = 38;
        maxFreq = 295;
        bank2Ratio = 1.5; // Exotic V10 harmony
        turboFactor = 1.1;
        exhaustOpenness = 1.15;
      } else if (tune === 'drift') {
        idleFreq = 34;
        maxFreq = 250;
        bank2Ratio = 1.25; // Aggressive twin-turbo inline-6 / V8 growl
        turboFactor = 1.55;
        exhaustOpenness = 1.1;
      } else if (tune === 'offroad') {
        idleFreq = 29;
        maxFreq = 210;
        bank2Ratio = 1.333; // Deep cross-plane V8 torque rumble
        turboFactor = 0.75;
        exhaustOpenness = 0.92;
      } else if (tune === 'beast') {
        idleFreq = 42;
        maxFreq = 330;
        bank2Ratio = 1.5; // Quad-turbo V12 scream
        turboFactor = 1.75;
        exhaustOpenness = 1.3;
      }

      // 2. Normalized RPM Progression (0.0 at 1,000 RPM, 1.0 at 8,800 RPM)
      const clampedRpm = Math.max(800, Math.min(8800, rpm));
      const rpmFrac = Math.max(0, Math.min(1, (clampedRpm - 1000) / 7800));

      const pitchPower = THREE_LIKE_POW(rpmFrac, 1.04);
      let targetFundFreq = idleFreq + pitchPower * (maxFreq - idleFreq);
      if (isBoosting) targetFundFreq += 14;

      // Authentic crisp ignition-cut rev-limiter bounce (> 8,400 RPM)
      let limiterGainMod = 1.0;
      if (clampedRpm >= 8400 && isAccelerating) {
        this.revLimiterPhase = (this.revLimiterPhase + 1) % 4;
        if (this.revLimiterPhase === 0) {
          targetFundFreq *= 0.93;
          limiterGainMod = 0.32;
        }
      }

      // 3. Modulate Dual Cylinder Banks & Cam-Lope Idle Pulse
      const smoothTime = 0.045;
      this.engineOsc1?.frequency.setTargetAtTime(targetFundFreq, now, smoothTime);
      this.engineOsc2?.frequency.setTargetAtTime(targetFundFreq * bank2Ratio, now, smoothTime);

      // Cam-lope rumble is strongest at idle and smooths out above 2,200 RPM
      const idleLopeAmt = Math.max(0, 1 - rpmFrac * 4.5) * 2.1;
      this.idleLfoGain?.gain.setTargetAtTime(idleLopeAmt, now, 0.08);

      // 4. Valvetrain / Upper Exhaust Harmonic (2.0x fundamental)
      this.engineHarmonicOsc?.frequency.setTargetAtTime(targetFundFreq * 2.0, now, smoothTime);
      const targetIntakeCutoff = 520 + rpmFrac * 1850 + this.smoothedLoad * 650;
      this.intakeFilter?.frequency.setTargetAtTime(Math.min(3400, targetIntakeCutoff), now, smoothTime);

      // 5. Sub-Bass Exhaust Pressure Pulse (0.5x fundamental)
      this.engineSubOsc?.frequency.setTargetAtTime(Math.max(22, targetFundFreq * 0.5), now, smoothTime);

      // 6. Twin-Turbo Spool Whistle (subtle & authentic under boost/high load)
      const turboMinRpmFrac = Math.max(0, (clampedRpm - 3100) / 5700);
      const targetTurboFreq = 1550 + turboMinRpmFrac * 2450 + (isBoosting ? 750 : 0);
      this.turboWhineOsc?.frequency.setTargetAtTime(targetTurboFreq, now, 0.09);

      const targetTurboVol = isBoosting
        ? 0.042 * turboFactor
        : isAccelerating && clampedRpm > 3400
        ? (0.006 + turboMinRpmFrac * 0.022) * turboFactor
        : 0.0;
      this.turboGain?.gain.setTargetAtTime(targetTurboVol, now, 0.09);

      // 7. Dynamic Exhaust Header Filter & Muffler Resonator
      // Off-throttle: warm deep muffled rumble (320-650 Hz)
      // Full throttle: uncorked titanium exhaust roar (up to 3,200 Hz)
      const exhaustCutoff =
        (320 + this.smoothedLoad * 950 + rpmFrac * (1100 + this.smoothedLoad * 1250) + (isBoosting ? 450 : 0)) *
        exhaustOpenness;
      this.exhaustFilter?.frequency.setTargetAtTime(Math.min(3600, exhaustCutoff), now, 0.055);
      this.mufflerResonator?.frequency.setTargetAtTime(115 + rpmFrac * 145, now, 0.08);

      // 8. Continuous Pink Noise Layers: Intake Airbox + Road/Wind + Drift Tire Squeal
      const speedNorm = Math.min(1, Math.max(0, speedKmh / 280));
      this.inductionNoiseFilter?.frequency.setTargetAtTime(360 + rpmFrac * 1250, now, 0.06);
      this.inductionNoiseGain?.gain.setTargetAtTime(
        (0.02 + this.smoothedLoad * 0.11 + rpmFrac * 0.06 + (isBoosting ? 0.06 : 0)) * limiterGainMod,
        now,
        0.06
      );

      this.roadNoiseFilter?.frequency.setTargetAtTime(160 + speedNorm * 680, now, 0.08);
      this.roadNoiseGain?.gain.setTargetAtTime(speedNorm * speedNorm * 0.14, now, 0.08);

      // Realistic rubber tire squeal during drifts (modulated slightly by speed)
      const driftActive = isDrifting && speedKmh > 22;
      this.driftScreechFilter?.frequency.setTargetAtTime(860 + speedNorm * 340, now, 0.06);
      this.driftScreechGain?.gain.setTargetAtTime(driftActive ? 0.11 + speedNorm * 0.07 : 0.0, now, 0.06);

      // 9. Dynamic Gain Balancing
      const targetEngineGain =
        (0.13 + this.smoothedLoad * 0.12 + rpmFrac * 0.09 + (isBoosting ? 0.045 : 0)) * limiterGainMod;
      const targetHarmonicGain =
        (0.02 + this.smoothedLoad * 0.06 + rpmFrac * 0.065 + (isBoosting ? 0.025 : 0)) * limiterGainMod;
      const targetSubGain =
        0.14 + this.smoothedLoad * 0.09 + (1 - rpmFrac) * 0.06;

      this.engineGain?.gain.setTargetAtTime(targetEngineGain, now, smoothTime);
      this.harmonicGain?.gain.setTargetAtTime(targetHarmonicGain, now, smoothTime);
      this.subGain?.gain.setTargetAtTime(targetSubGain, now, smoothTime);

      if (this.masterEngineGain) {
        this.masterEngineGain.gain.setTargetAtTime(
          this.isMuted ? 0 : 0.92,
          now,
          smoothTime
        );
      }
    } catch {
      // Ignore audio sync glitches
    }
  }

  /**
   * Backward-compatible update method.
   * If called with speedRatio and isBoosting, maps to a telemetry estimate.
   */
  public updateEnginePitch(speedRatioOrTelemetry: number | EngineAudioTelemetry, isBoostingParam?: boolean) {
    if (typeof speedRatioOrTelemetry === 'object') {
      this.updateEngineRPM(speedRatioOrTelemetry);
      return;
    }

    const speedRatio = speedRatioOrTelemetry;
    const isBoosting = isBoostingParam ?? false;
    const estimatedRpm = Math.round(1000 + Math.min(1, speedRatio) * 7200 + (isBoosting ? 600 : 0));
    this.updateEngineRPM({
      rpm: estimatedRpm,
      gear: Math.min(6, Math.max(1, Math.floor(speedRatio * 5) + 1)),
      speedKmh: Math.round(speedRatio * 280),
      isAccelerating: speedRatio > 0.05,
      isBraking: false,
      isBoosting,
    });
  }

  public stopEngine() {
    try {
      const stopNode = (node: AudioScheduledSourceNode | null) => {
        if (node) {
          try {
            node.stop();
            node.disconnect();
          } catch {}
        }
      };
      stopNode(this.engineOsc1);
      stopNode(this.engineOsc2);
      stopNode(this.idleLfoOsc);
      stopNode(this.engineHarmonicOsc);
      stopNode(this.engineSubOsc);
      stopNode(this.turboWhineOsc);
      stopNode(this.noiseSource);

      this.engineOsc1 = null;
      this.engineOsc2 = null;
      this.idleLfoOsc = null;
      this.engineHarmonicOsc = null;
      this.engineSubOsc = null;
      this.turboWhineOsc = null;
      this.noiseSource = null;
      this.isRunning = false;
    } catch {
      this.isRunning = false;
    }
  }

  public playBoostSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Realistic pressurized wastegate + nitrogen rush whoosh
      const pinkBuf = this.getPinkNoiseBuffer();
      if (pinkBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = pinkBuf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(520, now);
        filter.frequency.exponentialRampToValueAtTime(2400, now + 0.35);
        filter.Q.setValueAtTime(1.8, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.26, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.44);
      }
      // Deep exhaust ignition surge
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.25);
      oscGain.gain.setValueAtTime(0.18, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch {
      // Ignore
    }
  }

  public playTireScreech() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const pinkBuf = this.getPinkNoiseBuffer();
      if (!pinkBuf) return;

      // Realistic high-Q filtered rubber chirp instead of square wave
      const src = this.ctx.createBufferSource();
      src.buffer = pinkBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(980 + Math.random() * 240, now);
      filter.frequency.linearRampToValueAtTime(790, now + 0.16);
      filter.Q.setValueAtTime(8.5, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      src.start(now, Math.random() * 1.2, 0.18);
    } catch {
      // Ignore
    }
  }

  public playCollectSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5
      osc.frequency.setValueAtTime(1174.66, now + 0.16); // D6

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Ignore
    }
  }

  public playSpeedTrapSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.25);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // Ignore
    }
  }

  public playStuntJumpSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.4);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // Ignore
    }
  }

  public playCheckpointSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.5, now + 0.24); // C6

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // Ignore
    }
  }

  public playCrashSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;

      // White noise explosion burst
      const bufferSize = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(80, now + 0.4);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
    } catch {
      // Ignore
    }
  }

  // ==========================================
  // TURBO BLOW-OFF & WASTEGATE FLUTTER
  // ==========================================
  public playTurboFlutter() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      // High pressure hiss with flutter modulation
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.28);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] =
          (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI * 8);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.Q.setValueAtTime(3.0, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
    } catch {}
  }

  // ==========================================
  // SUPERCAR EXHAUST BACKFIRE / ANTI-LAG POP
  // ==========================================
  public playBackfire() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      // 1. Sharp explosive crack noise
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 + Math.random() * 600, now);
      filter.Q.setValueAtTime(1.8, now);

      const crackGain = this.ctx.createGain();
      crackGain.gain.setValueAtTime(0.25, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      noiseSource.connect(filter);
      filter.connect(crackGain);
      crackGain.connect(this.ctx.destination);

      // 2. Low-frequency exhaust canister thump
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(120, now);
      subOsc.frequency.exponentialRampToValueAtTime(35, now + 0.14);

      subGain.gain.setValueAtTime(0.3, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      subOsc.connect(subGain);
      subGain.connect(this.ctx.destination);

      noiseSource.start(now);
      subOsc.start(now);
      subOsc.stop(now + 0.14);
    } catch {}
  }

  // ==========================================
  // UI HAPTIC TICK / MENU INTERACTION
  // ==========================================
  public playMenuTick(pitchMod: number = 1.0) {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(900 * pitchMod, now);
      osc.frequency.exponentialRampToValueAtTime(1800 * pitchMod, now + 0.035);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.035);
    } catch {}
  }

  // ==========================================
  // NEAR MISS TRAFFIC WHOOSH
  // ==========================================
  public playNearMiss() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.35);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch {}
  }

  // ==========================================
  // AUTOMOTIVE TRAFFIC HORN
  // ==========================================
  public playTrafficHorn() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(380, now); // F4
      osc2.frequency.setValueAtTime(460, now); // A#4

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.22);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.22);
      osc2.stop(now + 0.22);
    } catch {}
  }

  // ==========================================
  // DUAL-CLUTCH TRANSMISSION (DCT) SHIFT BRAP & PADDLE CLICK
  // ==========================================
  public playShiftSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      this.init();
      const now = this.ctx.currentTime;

      // Brief ignition-cut exhaust brap thump
      const brapOsc = this.ctx.createOscillator();
      const brapGain = this.ctx.createGain();
      const brapFilter = this.ctx.createBiquadFilter();
      brapOsc.type = 'triangle';
      brapOsc.frequency.setValueAtTime(145, now);
      brapOsc.frequency.exponentialRampToValueAtTime(48, now + 0.085);
      brapFilter.type = 'lowpass';
      brapFilter.frequency.setValueAtTime(420, now);
      brapGain.gain.setValueAtTime(0.22, now);
      brapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      brapOsc.connect(brapFilter);
      brapFilter.connect(brapGain);
      brapGain.connect(this.ctx.destination);
      brapOsc.start(now);
      brapOsc.stop(now + 0.1);

      // Subtle mechanical paddle-shift click
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'sine';
      clickOsc.frequency.setValueAtTime(1350, now);
      clickOsc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
      clickGain.gain.setValueAtTime(0.06, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      clickOsc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.03);
    } catch {}
  }

  // ==========================================
  // PROCEDURAL SYNTHWAVE RADIO STATION
  // ==========================================
  private radioInterval: number | null = null;
  private isRadioPlaying: boolean = false;
  private radioStationName: string = 'NEON 99.4 FM';
  private stepIndex: number = 0;

  public toggleRadio(): { isPlaying: boolean; station: string } {
    this.isRadioPlaying = !this.isRadioPlaying;
    if (this.isRadioPlaying) {
      this.startRadio();
    } else {
      this.stopRadio();
    }
    return { isPlaying: this.isRadioPlaying, station: this.radioStationName };
  }

  public getRadioStatus(): { isPlaying: boolean; station: string } {
    return { isPlaying: this.isRadioPlaying, station: this.radioStationName };
  }

  public isRadioActive(): boolean {
    return this.isRadioPlaying;
  }

  private startRadio() {
    this.init();
    if (!this.ctx || this.radioInterval) return;

    // Pentatonic Cyberpunk Chord notes in Hz (Am / C / F / G progression)
    const chords = [
      [220, 261.63, 329.63, 440], // Am
      [174.61, 220, 261.63, 349.23], // F
      [196, 246.94, 293.66, 392], // G
      [164.81, 220, 261.63, 329.63], // Em
    ];
    const bassNotes = [55, 43.65, 49, 41.2]; // A1, F1, G1, E1

    this.stepIndex = 0;
    this.radioInterval = window.setInterval(() => {
      if (!this.ctx || this.isMuted || !this.isRadioPlaying) return;

      const chordIdx = Math.floor(this.stepIndex / 4) % chords.length;
      const noteIdx = this.stepIndex % 4;
      const chord = chords[chordIdx];
      const freq = chord[noteIdx];
      const bass = bassNotes[chordIdx];

      const now = this.ctx.currentTime;

      // Arpeggio synth lead
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 1.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.22);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.24);

      // Bass punch on beat 1
      if (noteIdx === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(bass, now);
        bassGain.gain.setValueAtTime(0.08, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        bassOsc.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + 0.42);
      }

      this.stepIndex++;
    }, 240); // ~125 BPM 16th groove
  }

  private stopRadio() {
    if (this.radioInterval) {
      clearInterval(this.radioInterval);
      this.radioInterval = null;
    }
  }

  // ==========================================
  // REALISTIC ENGINE AUDIO & GTA SOUND FX
  // ==========================================

  /**
   * Realistic starter motor crank sequence + throaty cold-start V10 bark
   */
  public playStarterMotorIgnition() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const wave = this.createCombustionWave(false);

      // 3 crisp mechanical starter compression cranks
      for (let i = 0; i < 3; i++) {
        const crankTime = now + i * 0.135;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        if (wave) osc.setPeriodicWave(wave);
        else osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(28 + i * 3, crankTime);
        osc.frequency.linearRampToValueAtTime(42 + i * 4, crankTime + 0.09);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, crankTime);

        gain.gain.setValueAtTime(0.15, crankTime);
        gain.gain.exponentialRampToValueAtTime(0.001, crankTime + 0.11);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(crankTime);
        osc.stop(crankTime + 0.12);
      }

      // Roaring dual-bank cold-start ignition bark settling into smooth idle
      const catchTime = now + 0.42;
      const roarA = this.ctx.createOscillator();
      const roarB = this.ctx.createOscillator();
      const roarGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      if (wave) {
        roarA.setPeriodicWave(wave);
        roarB.setPeriodicWave(wave);
      } else {
        roarA.type = 'sawtooth';
        roarB.type = 'sawtooth';
      }
      roarA.frequency.setValueAtTime(52, catchTime);
      roarA.frequency.exponentialRampToValueAtTime(148, catchTime + 0.22);
      roarA.frequency.exponentialRampToValueAtTime(42, catchTime + 0.85);

      roarB.frequency.setValueAtTime(78, catchTime);
      roarB.frequency.exponentialRampToValueAtTime(222, catchTime + 0.22);
      roarB.frequency.exponentialRampToValueAtTime(63, catchTime + 0.85);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, catchTime);
      filter.frequency.exponentialRampToValueAtTime(360, catchTime + 0.85);

      roarGain.gain.setValueAtTime(0.28, catchTime);
      roarGain.gain.exponentialRampToValueAtTime(0.001, catchTime + 0.92);

      roarA.connect(filter);
      roarB.connect(filter);
      filter.connect(roarGain);
      roarGain.connect(this.ctx.destination);
      roarA.start(catchTime);
      roarB.start(catchTime);
      roarA.stop(catchTime + 0.94);
      roarB.stop(catchTime + 0.94);
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * Authentic turbocharged compressor surge / blow-off valve flutter (stututu)
   */
  public playTurboBlowOffFlutter() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Staccato pressure pulse flutter
      const pulses = [1400, 1250, 1100, 950, 800];
      pulses.forEach((freq, idx) => {
        const pulseTime = now + idx * 0.065;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, pulseTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, pulseTime + 0.05);

        gain.gain.setValueAtTime(0.09 - idx * 0.015, pulseTime);
        gain.gain.exponentialRampToValueAtTime(0.001, pulseTime + 0.055);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(pulseTime);
        osc.stop(pulseTime + 0.06);
      });
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * Metal scrape and scratch sound on barrier/vehicle impact
   */
  public playMetalScratch() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.25;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.Q.setValueAtTime(8.0, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.25);
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * Door latch open and heavy door shut thud
   */
  public playDoorLatchSound(isOpening: boolean) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // High latch click
      const click = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(isOpening ? 1200 : 750, now);
      clickGain.gain.setValueAtTime(0.12, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      click.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      click.start(now);
      click.stop(now + 0.07);

      // Low mechanical door thud (especially on closing)
      if (!isOpening) {
        const thud = this.ctx.createOscillator();
        const thudGain = this.ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(95, now + 0.04);
        thud.frequency.exponentialRampToValueAtTime(32, now + 0.22);
        thudGain.gain.setValueAtTime(0.25, now + 0.04);
        thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        thud.connect(thudGain);
        thudGain.connect(this.ctx.destination);
        thud.start(now + 0.04);
        thud.stop(now + 0.25);
      }
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * On-foot walking / running footstep
   */
  public playFootstep() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(90 + Math.random() * 30, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * GTA Cash Register Cha-Ching!
   */
  public playCashRegisterChime() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // High bell twin-tone
      [987.77, 1318.51].forEach((freq, i) => {
        const bell = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.18, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
        bell.connect(gain);
        gain.connect(this.ctx!.destination);
        bell.start(now + i * 0.08);
        bell.stop(now + i * 0.08 + 0.42);
      });
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * GTA Mission Sound Cues
   */
  public playMissionJingle(type: 'accept' | 'complete' | 'fail') {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes =
        type === 'complete'
          ? [523.25, 659.25, 783.99, 1046.5] // C Major fanfare
          : type === 'accept'
          ? [440, 554.37, 659.25] // A Major chord
          : [440, 415.3, 392, 349.23]; // Descending fail

      notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.2, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.36);
      });
    } catch {
      // Audio fallback safe
    }
  }

  /**
   * GTA Police Siren (Dual-Tone Wailing Horn)
   */
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLfo: OscillatorNode | null = null;

  public setPoliceSiren(active: boolean) {
    if (this.isMuted || !active) {
      if (this.sirenOsc) {
        try {
          this.sirenGain?.gain.setTargetAtTime(0, this.ctx?.currentTime || 0, 0.1);
          setTimeout(() => {
            this.sirenOsc?.stop();
            this.sirenLfo?.stop();
            this.sirenOsc = null;
            this.sirenLfo = null;
            this.sirenGain = null;
          }, 150);
        } catch {}
      }
      return;
    }

    if (this.sirenOsc) return; // Already wailing
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenGain = this.ctx.createGain();
      this.sirenLfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();

      this.sirenOsc.type = 'sawtooth';
      this.sirenOsc.frequency.setValueAtTime(750, now);

      // LFO wails frequency between 600Hz and 1100Hz
      this.sirenLfo.type = 'sine';
      this.sirenLfo.frequency.setValueAtTime(1.4, now); // ~1.4 Hz wail speed
      lfoGain.gain.setValueAtTime(250, now);

      this.sirenLfo.connect(lfoGain);
      lfoGain.connect(this.sirenOsc.frequency);

      this.sirenGain.gain.setValueAtTime(0.08, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);

      this.sirenOsc.connect(filter);
      filter.connect(this.sirenGain);
      this.sirenGain.connect(this.ctx.destination);

      this.sirenOsc.start(now);
      this.sirenLfo.start(now);
    } catch {}
  }

  /**
   * GTA On-Foot Punch / Melee Attack Whoosh
   */
  public playPunchWhoosh() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch {}
  }

  /**
   * BEAST MODE ACTIVATION:
   * Explosive seismic low-frequency shockwave sweep with mechanical lock clack and turbine spin-up!
   */
  public playBeastModeActivation() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Deep Sub-Bass Seismic Thud & Sweep (35Hz to 180Hz)
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(45, now);
      sub.frequency.exponentialRampToValueAtTime(140, now + 0.25);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.95);
      subGain.gain.setValueAtTime(0.42, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

      const subFilter = this.ctx.createBiquadFilter();
      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(260, now);

      sub.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(this.ctx.destination);
      sub.start(now);
      sub.stop(now + 1.1);

      // 2. High-Frequency Turbine Spool / Plasma Laser Charge
      const turbine = this.ctx.createOscillator();
      const turbineGain = this.ctx.createGain();
      turbine.type = 'sine';
      turbine.frequency.setValueAtTime(280, now);
      turbine.frequency.exponentialRampToValueAtTime(2400, now + 0.65);
      turbineGain.gain.setValueAtTime(0.18, now);
      turbineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      turbine.connect(turbineGain);
      turbineGain.connect(this.ctx.destination);
      turbine.start(now);
      turbine.stop(now + 0.72);

      // 3. Metallic Hydraulic Lock Clack
      setTimeout(() => {
        if (!this.ctx) return;
        const clackTime = this.ctx.currentTime;
        const clackOsc = this.ctx.createOscillator();
        const clackGain = this.ctx.createGain();
        clackOsc.type = 'triangle';
        clackOsc.frequency.setValueAtTime(880, clackTime);
        clackOsc.frequency.exponentialRampToValueAtTime(120, clackTime + 0.08);
        clackGain.gain.setValueAtTime(0.35, clackTime);
        clackGain.gain.exponentialRampToValueAtTime(0.001, clackTime + 0.09);
        clackOsc.connect(clackGain);
        clackGain.connect(this.ctx.destination);
        clackOsc.start(clackTime);
        clackOsc.stop(clackTime + 0.1);
      }, 220);
    } catch {}
  }

  /**
   * BEAST V12 ROAR:
   * Throaty, guttural monster combustion with twin-turbo whine
   */
  public playBeastRoar() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.75);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450, now);
      filter.Q.setValueAtTime(2.5, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    } catch {}
  }

  /**
   * POLICE CRUISER ELIMINATED:
   * Heavy metal deformation crunch and fading siren choke
   */
  public playPoliceWreckSound() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      this.playCrashSound();
      this.playBackfire();

      const now = this.ctx.currentTime;
      const sirenChoke = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      sirenChoke.type = 'sawtooth';
      sirenChoke.frequency.setValueAtTime(950, now);
      sirenChoke.frequency.exponentialRampToValueAtTime(110, now + 0.45);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      sirenChoke.connect(gain);
      gain.connect(this.ctx.destination);
      sirenChoke.start(now);
      sirenChoke.stop(now + 0.5);
    } catch {}
  }

  /**
   * PROCEDURAL GUNSHOT SYNTHESIS:
   * Explosive burst noise + transient snap + low-end thud + environmental slapback echo
   */
  public playGunshot(weapon: 'pistol' | 'smg' | 'shotgun' = 'pistol') {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const duration = weapon === 'shotgun' ? 0.42 : weapon === 'smg' ? 0.22 : 0.28;

      // 1. Noise Burst for gunpowder blast
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.045));
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      // Filter noise for mechanical weight
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(weapon === 'shotgun' ? 2400 : weapon === 'smg' ? 3600 : 3100, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(180, now + duration);

      const noiseGain = this.ctx.createGain();
      const peakVol = weapon === 'shotgun' ? 0.65 : weapon === 'smg' ? 0.38 : 0.48;
      noiseGain.gain.setValueAtTime(peakVol, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      whiteNoise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      whiteNoise.start(now);

      // 2. Low-frequency punch / kick thump
      const punchOsc = this.ctx.createOscillator();
      const punchGain = this.ctx.createGain();
      punchOsc.type = 'triangle';
      const startPitch = weapon === 'shotgun' ? 160 : weapon === 'smg' ? 220 : 190;
      punchOsc.frequency.setValueAtTime(startPitch, now);
      punchOsc.frequency.exponentialRampToValueAtTime(35, now + 0.12);

      punchGain.gain.setValueAtTime(0.5, now);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      punchOsc.connect(punchGain);
      punchGain.connect(this.ctx.destination);
      punchOsc.start(now);
      punchOsc.stop(now + 0.15);

      // 3. High transient mechanical snap
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'sawtooth';
      snapOsc.frequency.setValueAtTime(1400, now);
      snapOsc.frequency.exponentialRampToValueAtTime(280, now + 0.035);

      snapGain.gain.setValueAtTime(0.35, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      snapOsc.connect(snapGain);
      snapGain.connect(this.ctx.destination);
      snapOsc.start(now);
      snapOsc.stop(now + 0.045);
    } catch {}
  }

  /**
   * BULLET IMPACT AUDIO:
   * Metal deflection ping or organic flesh thud
   */
  public playBulletImpact(isFlesh: boolean = false) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      if (isFlesh) {
        // Wet impact thud
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.09);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
      } else {
        // High-pitched metal ricochet ping
        const ping = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        ping.type = 'sine';
        const startFreq = 2200 + Math.random() * 800;
        ping.frequency.setValueAtTime(startFreq, now);
        ping.frequency.exponentialRampToValueAtTime(800 + Math.random() * 400, now + 0.09);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        ping.connect(gain);
        gain.connect(this.ctx.destination);
        ping.start(now);
        ping.stop(now + 0.13);
      }
    } catch {}
  }

  /**
   * WEAPON CYCLING / SWITCHING CLICK:
   * Tactical polymer and steel slide rack
   */
  public playWeaponSwitch() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(1100, now);
      osc1.frequency.exponentialRampToValueAtTime(300, now + 0.04);

      osc2.type = 'square';
      osc2.frequency.setValueAtTime(1600, now + 0.03);
      osc2.frequency.exponentialRampToValueAtTime(450, now + 0.07);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.05);
      osc2.start(now + 0.03);
      osc2.stop(now + 0.08);
    } catch {}
  }

  /**
   * MAGAZINE RELOAD SOUND:
   * Eject click followed by magazine insert lock
   */
  public playReloadSound() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Click 1: mag eject
      const click1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      click1.type = 'sawtooth';
      click1.frequency.setValueAtTime(800, now);
      click1.frequency.exponentialRampToValueAtTime(150, now + 0.05);
      gain1.gain.setValueAtTime(0.2, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      click1.connect(gain1);
      gain1.connect(this.ctx.destination);
      click1.start(now);
      click1.stop(now + 0.07);

      // Click 2: mag slap in
      const click2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      click2.type = 'square';
      click2.frequency.setValueAtTime(1200, now + 0.28);
      click2.frequency.exponentialRampToValueAtTime(250, now + 0.35);
      gain2.gain.setValueAtTime(0.3, now + 0.28);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      click2.connect(gain2);
      gain2.connect(this.ctx.destination);
      click2.start(now + 0.28);
      click2.stop(now + 0.37);
    } catch {}
  }

  /**
   * ENEMY HIT VOCALIZATION:
   * Grunt / stagger response
   */
  public playEnemyHurt() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.16);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch {}
  }

  /**
   * ENEMY DOWN / TARGET ELIMINATED:
   * Satisfying tactical hit chime + defeat drop
   */
  public playEnemyDown() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Tactical confirmed kill harmonic beep
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(650, now);
      osc1.frequency.setValueAtTime(880, now + 0.07);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(975, now);
      osc2.frequency.setValueAtTime(1320, now + 0.07);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.26);
      osc2.start(now);
      osc2.stop(now + 0.26);
    } catch {}
  }
}

function THREE_LIKE_POW(base: number, exp: number): number {
  return Math.pow(Math.max(0, base), exp);
}

export const soundEngine = new SoundEngine();
