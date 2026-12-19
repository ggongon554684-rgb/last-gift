/**
 * Subtle optional ambient pad built with the Web Audio API.
 * Strictly opt-in: AudioContext is created lazily only after an explicit click.
 */

export class AmbientSoundEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private lfo: OscillatorNode | null = null;
  private isPlaying = false;

  start(): boolean {
    if (this.isPlaying) {
      return true;
    }

    if (typeof window === "undefined") {
      return false;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) {
      return false;
    }

    try {
      if (!this.context) {
        this.context = new AudioCtx();
      }

      if (this.context.state === "suspended") {
        void this.context.resume();
      }

      const now = this.context.currentTime;
      const masterGain = this.context.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);

      const filter = this.context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, now);
      filter.Q.setValueAtTime(0.6, now);

      const lfo = this.context.createOscillator();
      const lfoGain = this.context.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.08, now);
      lfoGain.gain.setValueAtTime(85, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      // Soft warm open-fifth chord (D3, A3, E4, F#4)
      const frequencies = [146.83, 220.0, 329.63, 369.99];
      const oscillators = frequencies.map((freq, index) => {
        const osc = this.context!.createOscillator();
        const oscGain = this.context!.createGain();
        osc.type = index === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(index % 2 === 0 ? -3 : 3, now);
        oscGain.gain.setValueAtTime(index === 0 ? 0.34 : 0.14, now);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(now);
        return osc;
      });

      lfo.start(now);
      filter.connect(masterGain);
      masterGain.connect(this.context.destination);

      masterGain.gain.exponentialRampToValueAtTime(0.028, now + 1.4);

      this.masterGain = masterGain;
      this.oscillators = oscillators;
      this.lfo = lfo;
      this.isPlaying = true;
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  stop(): void {
    if (!this.context || !this.masterGain || !this.isPlaying) {
      return;
    }

    const now = this.context.currentTime;
    const gain = this.masterGain;
    const oscillators = this.oscillators;
    const lfo = this.lfo;

    this.isPlaying = false;
    this.oscillators = [];
    this.lfo = null;
    this.masterGain = null;

    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      window.setTimeout(() => {
        oscillators.forEach((osc) => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Oscillator may already be stopped.
          }
        });
        if (lfo) {
          try {
            lfo.stop();
            lfo.disconnect();
          } catch {
            // LFO may already be stopped.
          }
        }
        gain.disconnect();
      }, 520);
    } catch {
      // Ignore cleanup errors on closing contexts.
    }
  }

  dispose(): void {
    this.stop();
    const ctx = this.context;
    this.context = null;
    if (ctx) {
      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 600);
    }
  }
}
