class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;
  private bgmInterval: number | null = null;
  private bgmStep: number = 0;

  public init(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public toggleMute(): boolean {
    this.init();
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    } else {
      this.startBgm();
      this.playTone(587.33, 'sine', 0.14, 0.1);
    }
    return this.muted;
  }

  public playTone(
    freq: number,
    type: OscillatorType = 'sine',
    duration = 0.18,
    gainVal = 0.13,
    delay = 0
  ): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio context autoplay restrictions
    }
  }

  public playDrawTick(stepCount: number): void {
    // Pelog / Pentatonic Nusantara chime scale
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[stepCount % scale.length];
    this.playTone(freq, 'sine', 0.08, 0.045);
  }

  public playBlocked(): void {
    this.playTone(155, 'triangle', 0.12, 0.14);
  }

  public playTapInspect(): void {
    this.playTone(783.99, 'sine', 0.1, 0.085);
    this.playTone(1046.5, 'sine', 0.12, 0.06, 0.04);
  }

  public playConnectSuccess(): void {
    this.playTone(523.25, 'triangle', 0.22, 0.15, 0);
    this.playTone(659.25, 'triangle', 0.24, 0.15, 0.06);
    this.playTone(783.99, 'sine', 0.3, 0.17, 0.12);
    this.playTone(1046.5, 'sine', 0.38, 0.16, 0.18);
  }

  public playConnectWrong(): void {
    this.playTone(235, 'sawtooth', 0.18, 0.1, 0);
    this.playTone(180, 'sawtooth', 0.26, 0.1, 0.11);
  }

  public playFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.26, 0.15, idx * 0.1);
    });
  }

  public playConfettiVictory(): void {
    // Festive celebratory multi-burst chord & high sparkle arpeggio
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    fanfare.forEach((freq, idx) => {
      this.playTone(freq, 'triangle', 0.32, 0.16, idx * 0.065);
    });
    // Pop burst accents
    this.playTone(880, 'sine', 0.18, 0.14, 0.12);
    this.playTone(1174.66, 'sine', 0.22, 0.14, 0.26);
    this.playTone(1760, 'sine', 0.36, 0.15, 0.42);
  }

  public playWrongBuzzer(): void {
    // Clear, kid-friendly descending double buzzer for wrong quiz option
    this.playTone(220, 'sawtooth', 0.2, 0.13, 0);
    this.playTone(164.81, 'sawtooth', 0.32, 0.14, 0.16);
  }

  private playKick(delay = 0): void {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // Ignore audio errors
    }
  }

  private playHiHat(delay = 0): void {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(3200 + (this.bgmStep % 3) * 450, now);
      gain.gain.setValueAtTime(0.012, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Ignore audio errors
    }
  }

  public startBgm(): void {
    if (this.muted || this.bgmInterval !== null) return;
    this.init();

    // Suspenseful & energetic D-minor / Nusantara Phrygian Arcade Game Loop (16-step pattern @ 185ms per step)
    const bassNotes = [
      73.42, 73.42, 146.83, 73.42, // D2 groove
      87.31, 87.31, 174.61, 87.31, // F2 groove
      98.0, 98.0, 116.54, 98.0,    // G2 -> Bb2 tension
      110.0, 98.0, 87.31, 82.41,   // A2 -> G2 -> F2 -> E2 turnaround
    ];

    const leadArp = [
      293.66, 349.23, 440.0, 587.33,
      523.25, 466.16, 440.0, 349.23,
      392.0, 466.16, 587.33, 659.25,
      587.33, 554.37, 440.0, 329.63,
    ];

    const counterHarmony = [
      0, 0, 220.0, 0,
      0, 0, 261.63, 0,
      0, 0, 293.66, 0,
      277.18, 0, 220.0, 0,
    ];

    this.bgmInterval = window.setInterval(() => {
      if (this.muted) return;
      const step = this.bgmStep % 16;

      // 1. Driving Synth Bass Pulse
      const bassFreq = bassNotes[step];
      this.playTone(bassFreq, 'sawtooth', 0.15, 0.026);

      // 2. Suspenseful Pluck Lead Arpeggio
      const leadFreq = leadArp[step];
      this.playTone(leadFreq, 'triangle', 0.14, 0.022);

      // 3. Tension Counter-Accent
      const harmFreq = counterHarmony[step];
      if (harmFreq > 0) {
        this.playTone(harmFreq, 'sine', 0.2, 0.018);
      }

      // 4. Arcade Percussion Pulse (Kick on beats 0, 4, 8, 12 + syncopated beat 14; Hi-hat on offbeats)
      if (step % 4 === 0 || step === 14) {
        this.playKick();
      }
      if (step % 2 === 1) {
        this.playHiHat();
      }

      this.bgmStep++;
    }, 185);
  }

  public stopBgm(): void {
    if (this.bgmInterval !== null) {
      window.clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
