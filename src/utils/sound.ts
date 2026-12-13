class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.08,
    delay = 0,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  flip(): void {
    this.playTone(420, 0.07, 'triangle', 0.06);
  }

  match(): void {
    this.playTone(523.25, 0.14, 'sine', 0.09, 0);
    this.playTone(659.25, 0.16, 'sine', 0.09, 0.07);
    this.playTone(783.99, 0.22, 'sine', 0.08, 0.14);
  }

  mismatch(): void {
    this.playTone(210, 0.16, 'triangle', 0.07, 0);
    this.playTone(170, 0.18, 'triangle', 0.06, 0.09);
  }

  spotFound(): void {
    this.playTone(587.33, 0.12, 'sine', 0.09, 0);
    this.playTone(880, 0.24, 'sine', 0.09, 0.08);
  }

  wrongTap(): void {
    this.playTone(155, 0.14, 'sawtooth', 0.045, 0);
  }

  victory(): void {
    this.playTone(523.25, 0.16, 'sine', 0.09, 0);
    this.playTone(659.25, 0.16, 'sine', 0.09, 0.1);
    this.playTone(783.99, 0.16, 'sine', 0.09, 0.2);
    this.playTone(1046.5, 0.35, 'sine', 0.1, 0.3);
  }
}

export const soundFx = new SoundEngine();
