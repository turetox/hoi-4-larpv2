// Lightweight Web Audio API procedural war-room sound effects (muteable, zero external assets)

class SoundController {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

  public playTone(
    freq: number,
    duration = 0.09,
    type: OscillatorType = 'triangle',
    gainLevel = 0.06
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio errors in headless environments
    }
  }

  public click(): void {
    this.playTone(480, 0.045, 'triangle', 0.04);
  }

  public focusComplete(): void {
    this.playTone(440, 0.12, 'triangle', 0.06);
    setTimeout(() => this.playTone(554, 0.16, 'triangle', 0.06), 90);
  }

  public researchComplete(): void {
    this.playTone(587, 0.09, 'sine', 0.05);
    setTimeout(() => this.playTone(784, 0.14, 'sine', 0.05), 85);
  }

  public ultimatumAlert(): void {
    this.playTone(290, 0.18, 'sawtooth', 0.05);
    setTimeout(() => this.playTone(240, 0.24, 'sawtooth', 0.05), 160);
  }

  public warDeclared(): void {
    this.playTone(130, 0.26, 'sawtooth', 0.07);
    setTimeout(() => this.playTone(110, 0.32, 'sawtooth', 0.06), 140);
  }

  public victory(): void {
    this.playTone(392, 0.14, 'triangle', 0.06);
    setTimeout(() => this.playTone(494, 0.14, 'triangle', 0.06), 110);
    setTimeout(() => this.playTone(587, 0.24, 'triangle', 0.07), 220);
  }
}

export const soundFx = new SoundController();
