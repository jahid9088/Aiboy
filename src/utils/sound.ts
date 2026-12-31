export type SoundType = 'open' | 'number' | 'size' | 'tap' | 'ok' | 'back';

const MELODIES: Record<SoundType, number[]> = {
  open: [261.63, 392, 523.25, 659.25],
  number: [659, 988, 1318],
  size: [440, 554, 880],
  tap: [830],
  ok: [523, 784],
  back: [370],
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.muted) return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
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

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public play(type: SoundType): void {
    const audio = this.ensureContext();
    if (!audio || audio.state !== 'running') return;

    const now = audio.currentTime;
    const opening = type === 'open';
    const notes = MELODIES[type];

    notes.forEach((hz, idx) => {
      try {
        const osc = audio.createOscillator();
        const vol = audio.createGain();
        const start = now + idx * (opening ? 0.115 : 0.061);
        const end = start + (opening ? 0.63 : type === 'tap' ? 0.065 : 0.21);
        osc.frequency.value = hz;
        vol.gain.setValueAtTime(0.0001, start);
        vol.gain.exponentialRampToValueAtTime(opening ? 0.086 : 0.105, start + 0.009);
        vol.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(vol).connect(audio.destination);
        osc.start(start);
        osc.stop(end + 0.01);
      } catch {
        // Ignore audio scheduling errors in restricted environments
      }
    });
  }
}

export const soundEngine = new SoundEngine();
