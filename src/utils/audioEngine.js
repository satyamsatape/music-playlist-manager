/**
 * Lightweight Web Audio API music synthesizer that generates pleasant,
 * genre-tailored instrumental loops for each track without external audio files.
 */

const GENRE_PROFILES = {
  Synthwave: {
    bpm: 104,
    waveform: 'sawtooth',
    padWaveform: 'triangle',
    filterFreq: 950,
    chords: [
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64], // Fmaj7
      [48, 52, 55, 59], // Cmaj7
      [55, 59, 62, 67], // G6
    ],
    arpPattern: [0, 1, 2, 3, 2, 1, 3, 2],
  },
  'Lo-Fi': {
    bpm: 74,
    waveform: 'triangle',
    padWaveform: 'sine',
    filterFreq: 750,
    chords: [
      [50, 53, 57, 60], // Dm7
      [55, 59, 62, 65], // G7
      [48, 52, 55, 59], // Cmaj7
      [45, 48, 52, 55], // Am7
    ],
    arpPattern: [0, 2, 1, 3, 2, 0, 3, 1],
  },
  'Indie Rock': {
    bpm: 112,
    waveform: 'triangle',
    padWaveform: 'triangle',
    filterFreq: 1300,
    chords: [
      [52, 56, 59, 64], // E
      [49, 52, 56, 61], // C#m
      [45, 49, 52, 57], // A
      [47, 51, 54, 59], // B
    ],
    arpPattern: [0, 1, 2, 1, 3, 2, 1, 0],
  },
  Jazz: {
    bpm: 88,
    waveform: 'sine',
    padWaveform: 'sine',
    filterFreq: 1050,
    chords: [
      [53, 57, 60, 64], // Fmaj7
      [50, 53, 57, 60], // Dm7
      [55, 59, 62, 65], // G7
      [48, 52, 55, 59], // Cmaj7
    ],
    arpPattern: [0, 2, 3, 1, 2, 3, 0, 2],
  },
  Electronic: {
    bpm: 120,
    waveform: 'sawtooth',
    padWaveform: 'sine',
    filterFreq: 1150,
    chords: [
      [45, 48, 52, 55], // Am7
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // G6
      [52, 55, 59, 62], // Em7
    ],
    arpPattern: [0, 3, 1, 2, 0, 3, 2, 1],
  },
  Pop: {
    bpm: 116,
    waveform: 'triangle',
    padWaveform: 'sine',
    filterFreq: 1450,
    chords: [
      [48, 52, 55, 60], // C
      [55, 59, 62, 67], // G
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
    ],
    arpPattern: [0, 1, 2, 3, 3, 2, 1, 0],
  },
};

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function hashSongSeed(songId = '') {
  let hash = 0;
  for (let i = 0; i < songId.length; i += 1) {
    hash = (hash * 31 + songId.charCodeAt(i)) % 997;
  }
  return hash;
}

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.schedulerId = null;
    this.stepIndex = 0;
    this.volume = 0.65;
    this.muted = false;
    this.currentSong = null;
    this.activeOscillators = new Set();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.45;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;

      // Subtle warm stereo-like echo bus
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.28;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.22;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1600;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.masterGain);

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  setVolume(nextVolume) {
    this.volume = Math.min(1, Math.max(0, nextVolume));
    this.applyGain();
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    this.applyGain();
  }

  applyGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.muted ? 0 : this.volume * 0.45;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
  }

  playTone(freq, { duration = 0.35, type = 'triangle', gain = 0.14, filterFreq = 1200, sendDelay = true } = {}) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.2;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (sendDelay && this.delayNode) {
      env.connect(this.delayNode);
    }

    this.activeOscillators.add(osc);
    osc.onended = () => {
      this.activeOscillators.delete(osc);
      osc.disconnect();
      filter.disconnect();
      env.disconnect();
    };

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSoftPulse(isAccent) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isAccent ? 115 : 82, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(isAccent ? 0.18 : 0.09, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(env);
    env.connect(this.masterGain);

    this.activeOscillators.add(osc);
    osc.onended = () => {
      this.activeOscillators.delete(osc);
      osc.disconnect();
      env.disconnect();
    };

    osc.start(now);
    osc.stop(now + 0.16);
  }

  triggerStep() {
    if (!this.currentSong || !this.ctx) return;

    const profile =
      GENRE_PROFILES[this.currentSong.genre] || GENRE_PROFILES.Pop;
    const seed = hashSongSeed(this.currentSong.id);
    const transpose = (seed % 7) - 3; // Give each song a distinct key center

    const chordIndex =
      Math.floor(this.stepIndex / 8) % profile.chords.length;
    const chord = profile.chords[chordIndex];
    const stepInBar = this.stepIndex % 8;

    // On beat 0 of each bar, play warm chord pad + root bass
    if (stepInBar === 0) {
      const rootMidi = chord[0] - 12 + transpose;
      this.playTone(midiToFreq(rootMidi), {
        duration: 1.5,
        type: 'sine',
        gain: 0.2,
        filterFreq: 420,
        sendDelay: false,
      });

      chord.forEach((note) => {
        this.playTone(midiToFreq(note + transpose), {
          duration: 1.45,
          type: profile.padWaveform,
          gain: 0.055,
          filterFreq: profile.filterFreq * 0.8,
          sendDelay: false,
        });
      });
    }

    // Soft rhythmic pulse on downbeats
    if (stepInBar === 0 || stepInBar === 4) {
      this.playSoftPulse(stepInBar === 0);
    }

    // Melodic arpeggio note per eighth-note step (with occasional rests for musicality)
    const arpIdx = (stepInBar + (seed % 4)) % profile.arpPattern.length;
    const chordNoteIdx = profile.arpPattern[arpIdx];
    const shouldPlayLead = (stepInBar + seed) % 5 !== 4;
    if (shouldPlayLead) {
      const leadMidi = chord[chordNoteIdx] + 12 + transpose;
      this.playTone(midiToFreq(leadMidi), {
        duration: 0.42,
        type: profile.waveform,
        gain: 0.09,
        filterFreq: profile.filterFreq,
        sendDelay: true,
      });
    }

    this.stepIndex += 1;
  }

  start(song, startAtSeconds = 0) {
    if (!song) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopScheduleOnly();
    this.currentSong = song;

    const profile = GENRE_PROFILES[song.genre] || GENRE_PROFILES.Pop;
    const stepMs = Math.round((60 / profile.bpm / 2) * 1000);
    this.stepIndex = Math.max(0, Math.floor((startAtSeconds * 1000) / stepMs));

    this.applyGain();
    this.triggerStep();
    this.schedulerId = window.setInterval(() => {
      this.triggerStep();
    }, stepMs);
  }

  stopScheduleOnly() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Ignore already-stopped oscillators
      }
    });
    this.activeOscillators.clear();
  }

  pause() {
    this.stopScheduleOnly();
  }
}

export const audioEngine = new AudioEngine();
