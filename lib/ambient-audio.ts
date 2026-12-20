/**
 * Gentle, clearly audible optional ambient music built with the Web Audio API.
 * Strictly opt-in: AudioContext is created and resumed only on explicit click.
 */

const PROGRESSION: readonly (readonly number[])[] = [
  // Dmaj7 (D4, F#4, A4, C#5, E5)
  [293.66, 369.99, 440.0, 554.37, 659.25],
  // Bm7 (B3, D4, F#4, A4, D5)
  [246.94, 293.66, 369.99, 440.0, 587.33],
  // Gmaj7 (G3, B3, D4, F#4, B4)
  [196.0, 246.94, 293.66, 369.99, 493.88],
  // A6 (A3, C#4, E4, F#4, C#5)
  [220.0, 277.18, 329.63, 369.99, 554.37],
];

// Gentle plucked pattern stepping through each chord's notes
const MELODY_INDICES = [0, 2, 4, 3, 2, 4, 1, 3] as const;

export class AmbientSoundEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private padOscillators: OscillatorNode[] = [];
  private padGains: GainNode[] = [];
  private stepTimer: number | null = null;
  private cleanupTimer: number | null = null;
  private stepIndex = 0;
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
      if (this.cleanupTimer !== null) {
        window.clearTimeout(this.cleanupTimer);
        this.cleanupTimer = null;
      }

      if (!this.context || this.context.state === "closed") {
        this.context = new AudioCtx();
      }

      // Synchronous resume inside click handler unlocks iOS/Android Web Audio
      if (this.context.state === "suspended") {
        void this.context.resume();
      }

      const ctx = this.context;
      const now = ctx.currentTime;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);

      // Warm midrange-friendly filter (audible on phone & laptop speakers)
      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = "lowpass";
      masterFilter.frequency.setValueAtTime(1500, now);
      masterFilter.Q.setValueAtTime(0.5, now);

      masterFilter.connect(masterGain);
      masterGain.connect(ctx.destination);
      masterGain.gain.linearRampToValueAtTime(0.26, now + 0.3);

      this.masterGain = masterGain;
      this.masterFilter = masterFilter;
      this.stepIndex = 0;
      this.isPlaying = true;

      // Soft warm backing pad following the current chord
      this.startPadChord(PROGRESSION[0]);

      // Trigger first gentle note immediately for instant audible feedback
      this.playPluckStep();

      this.stepTimer = window.setInterval(() => {
        if (!this.isPlaying) return;
        this.playPluckStep();
      }, 1600);

      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  private startPadChord(notes: readonly number[]): void {
    const ctx = this.context;
    const filter = this.masterFilter;
    if (!ctx || !filter) return;

    this.fadeOutPad();

    const now = ctx.currentTime;
    const chordVoices = notes.slice(0, 3);
    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    chordVoices.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.9);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);

      oscs.push(osc);
      gains.push(gain);
    });

    this.padOscillators = oscs;
    this.padGains = gains;
  }

  private fadeOutPad(): void {
    const ctx = this.context;
    const oldOscs = this.padOscillators;
    const oldGains = this.padGains;

    this.padOscillators = [];
    this.padGains = [];

    if (!ctx || oldOscs.length === 0) return;

    const now = ctx.currentTime;
    oldGains.forEach((gain) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      } catch {
        // Ignore stopped gain nodes
      }
    });

    window.setTimeout(() => {
      oldOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
      oldGains.forEach((gain) => {
        try {
          gain.disconnect();
        } catch {
          // Ignore already disconnected gains
        }
      });
    }, 900);
  }

  private playPluckStep(): void {
    const ctx = this.context;
    const filter = this.masterFilter;
    if (!ctx || !filter || !this.isPlaying) return;

    const chordIndex =
      Math.floor(this.stepIndex / 4) % PROGRESSION.length;
    const noteSlot = MELODY_INDICES[this.stepIndex % MELODY_INDICES.length];
    const chord = PROGRESSION[chordIndex];

    // Shift warm pad whenever a new chord begins (after step 0)
    if (this.stepIndex > 0 && this.stepIndex % 4 === 0) {
      this.startPadChord(chord);
    }

    const freq = chord[noteSlot];
    const now = ctx.currentTime;

    // Soft electric-piano / music-box voice (fundamental sine + warm triangle)
    const fundamental = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    fundamental.type = "sine";
    fundamental.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.16, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.32, now + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);

    fundamental.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(filter);

    fundamental.start(now);
    overtone.start(now);
    fundamental.stop(now + 2.5);
    overtone.stop(now + 2.5);

    this.stepIndex += 1;
  }

  stop(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }

    if (!this.context || !this.masterGain || !this.isPlaying) {
      this.isPlaying = false;
      return;
    }

    const now = this.context.currentTime;
    const gain = this.masterGain;
    const filter = this.masterFilter;

    this.isPlaying = false;
    this.masterGain = null;
    this.masterFilter = null;
    this.fadeOutPad();

    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      this.cleanupTimer = window.setTimeout(() => {
        this.cleanupTimer = null;
        try {
          filter?.disconnect();
          gain.disconnect();
        } catch {
          // Already disconnected
        }
      }, 420);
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
      }, 500);
    }
  }
}
