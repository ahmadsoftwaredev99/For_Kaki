// Soft romantic music box & warm pad synthesizer using the Web Audio API.
// Zero external audio dependencies — works reliably offline and on Vercel.

const PROGRESSION = [
  // Fmaj7
  [174.61, 220.0, 261.63, 329.63, 523.25],
  // Dm7
  [146.83, 220.0, 261.63, 349.23, 440.0],
  // Bbmaj7
  [116.54, 174.61, 220.0, 293.66, 349.23],
  // C6 / Cmaj9
  [130.81, 196.0, 261.63, 329.63, 440.0],
];

class RomanticMusicPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.intervalId = null;
    this.isPlaying = false;
    this.chordIndex = 0;
    this.stepIndex = 0;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1850;
    lowpass.Q.value = 0.8;

    this.masterGain.connect(lowpass);
    lowpass.connect(this.ctx.destination);
    return this.ctx;
  }

  playNote(freq, startTime, duration, volume, type = 'sine') {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(volume, startTime + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.08);
  }

  scheduleStep() {
    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime + 0.04;
    const chord = PROGRESSION[this.chordIndex % PROGRESSION.length];

    // Warm soft pad at the start of every chord
    if (this.stepIndex === 0) {
      this.playNote(chord[0], now, 3.6, 0.14, 'triangle');
      this.playNote(chord[1], now + 0.05, 3.4, 0.08, 'sine');
    }

    // Delicate music-box arpeggio
    const melodyPattern = [2, 3, 4, 3, 2, 4, 3, 1];
    const noteIndex = melodyPattern[this.stepIndex % melodyPattern.length];
    const noteFreq = chord[noteIndex] * (this.stepIndex === 2 || this.stepIndex === 5 ? 2 : 1);

    this.playNote(noteFreq, now, 1.9, 0.11, 'sine');
    // Subtle crystalline harmonic overtone
    this.playNote(noteFreq * 2, now, 1.0, 0.025, 'sine');

    this.stepIndex += 1;
    if (this.stepIndex >= 8) {
      this.stepIndex = 0;
      this.chordIndex = (this.chordIndex + 1) % PROGRESSION.length;
    }
  }

  async play() {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.32, now + 0.9);

    this.scheduleStep();
    this.intervalId = window.setInterval(() => this.scheduleStep(), 540);
    return true;
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.intervalId) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  async toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }
}

export const musicPlayer = new RomanticMusicPlayer();
