const MUTE_KEY = 'logique_live_muted';

class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.08,
    delaySec = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  public playTick(urgent = false): void {
    this.playTone(urgent ? 880 : 520, urgent ? 0.08 : 0.05, 'triangle', urgent ? 0.065 : 0.035);
  }

  public playLockIn(): void {
    this.playTone(440, 0.1, 'sine', 0.06, 0);
    this.playTone(660, 0.16, 'sine', 0.06, 0.07);
  }

  public playCorrect(): void {
    this.playTone(523.25, 0.22, 'triangle', 0.09, 0); // C5
    this.playTone(659.25, 0.24, 'triangle', 0.08, 0.08); // E5
    this.playTone(783.99, 0.36, 'triangle', 0.09, 0.16); // G5
  }

  public playWrong(): void {
    this.playTone(293.66, 0.22, 'sawtooth', 0.045, 0);
    this.playTone(220, 0.34, 'sawtooth', 0.045, 0.12);
  }

  public playQuestionStart(): void {
    this.playTone(392, 0.14, 'triangle', 0.06, 0);
    this.playTone(587.33, 0.25, 'triangle', 0.07, 0.1);
  }

  public playFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.55 : 0.2, 'triangle', 0.085, idx * 0.11);
    });
  }
}

export const sound = new SoundManager();
