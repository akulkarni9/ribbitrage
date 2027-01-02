/**
 * 100% original procedural 8-bit chiptune BGM & SFX engine using Web Audio API.
 * Zero external audio files, zero copyright issues.
 */

const NOTE_FREQ = {
  R: 0,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5,
};

// 6 distinct original chiptune tracks (16-step 8th-note patterns)
const WORLD_TRACKS = {
  // World 1: Hop & Pray Hills — upbeat jaunty C-major bounce
  1: {
    stepTicks: 9,
    leadWave: 'square',
    lead: ['E5', 'R', 'G5', 'E5', 'C5', 'D5', 'E5', 'R', 'F5', 'E5', 'D5', 'C5', 'D5', 'G4', 'R', 'R'],
    bass: ['C3', 'G3', 'C3', 'G3', 'A3', 'E3', 'A3', 'E3', 'F3', 'C3', 'G3', 'D3', 'G3', 'B3', 'G3', 'R'],
    hats: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  },
  // World 2: Toadally Unfair Tunnels — funky underground minor groove
  2: {
    stepTicks: 10,
    leadWave: 'square',
    lead: ['A4', 'R', 'C5', 'R', 'D5', 'Eb5', 'D5', 'C5', 'A4', 'R', 'G4', 'A4', 'R', 'E4', 'R', 'R'],
    bass: ['A3', 'R', 'A3', 'C3', 'D3', 'R', 'Eb3', 'D3', 'A3', 'R', 'G3', 'A3', 'E3', 'G3', 'A3', 'R'],
    hats: [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0],
  },
  // World 3: Leap of Nope — breezy athletic sky arpeggio
  3: {
    stepTicks: 8,
    leadWave: 'square',
    lead: ['G5', 'E5', 'C5', 'E5', 'A5', 'F5', 'D5', 'F5', 'G5', 'D5', 'B4', 'D5', 'C5', 'E5', 'G5', 'R'],
    bass: ['C3', 'R', 'G3', 'R', 'F3', 'R', 'A3', 'R', 'G3', 'R', 'B3', 'R', 'C3', 'G3', 'C3', 'R'],
    hats: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0],
  },
  // World 4: Butter-Feet Peaks — crystalline chilly chime
  4: {
    stepTicks: 9,
    leadWave: 'triangle',
    lead: ['B5', 'Fs5', 'D5', 'B4', 'A5', 'E5', 'Cs5', 'A4', 'G5', 'D5', 'B4', 'G4', 'Fs5', 'A5', 'B5', 'R'],
    bass: ['B3', 'R', 'Fs3', 'R', 'A3', 'R', 'E3', 'R', 'G3', 'R', 'D3', 'R', 'Fs3', 'R', 'B3', 'R'],
    hats: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0],
  },
  // World 5: Croak & Dagger Manor — creeping chromatic spook
  5: {
    stepTicks: 11,
    leadWave: 'sawtooth',
    lead: ['E5', 'Eb5', 'D5', 'Cs5', 'C5', 'R', 'B4', 'E5', 'G5', 'Fs5', 'F5', 'E5', 'Eb5', 'R', 'B4', 'R'],
    bass: ['E3', 'R', 'B3', 'R', 'E3', 'R', 'Bb3', 'R', 'A3', 'R', 'E3', 'R', 'B3', 'R', 'E3', 'R'],
    hats: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1],
  },
  // World 6: Crispy Frog Castle — urgent lava boss march
  6: {
    stepTicks: 7,
    leadWave: 'square',
    lead: ['D5', 'D5', 'F5', 'E5', 'D5', 'Cs5', 'D5', 'A5', 'Bb5', 'A5', 'G5', 'F5', 'E5', 'Cs5', 'A4', 'R'],
    bass: ['D3', 'D3', 'A3', 'D3', 'Bb3', 'Bb3', 'F3', 'Bb3', 'G3', 'G3', 'D3', 'G3', 'A3', 'A3', 'E3', 'A3'],
    hats: [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
  },
};

export class AudioSystem {
  constructor(saveManager) {
    this.saveManager = saveManager;
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.noiseBuffer = null;

    this.muted = Boolean(saveManager?.data?.muted);
    this.sfxMuted = Boolean(saveManager?.data?.sfxMuted);
    this.bgmMuted = Boolean(saveManager?.data?.bgmMuted);

    this.currentWorld = 1;
    this.bgmPlaying = false;
    this._bgmStep = 0;
    this._bgmTickAccum = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.bgmGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this._createNoiseBuffer();
      this._applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, Math.floor(sampleRate * 0.2), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  _applyVolumes() {
    if (!this.masterGain) return;
    this.masterGain.gain.value = this.muted ? 0 : 0.45;
    this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.85;
    this.bgmGain.gain.value = this.bgmMuted ? 0 : 0.26;
  }

  toggleMute() {
    this.muted = !this.muted;
    this.saveManager?.setMuted(this.muted);
    this._applyVolumes();
    return this.muted;
  }

  toggleSfx() {
    if (this.muted) {
      this.muted = false;
      this.saveManager?.setMuted(false);
    }
    this.sfxMuted = !this.sfxMuted;
    this.saveManager?.setSfxMuted?.(this.sfxMuted);
    this._applyVolumes();
    return this.sfxMuted;
  }

  toggleBgm() {
    if (this.muted) {
      this.muted = false;
      this.saveManager?.setMuted(false);
    }
    this.bgmMuted = !this.bgmMuted;
    this.saveManager?.setBgmMuted?.(this.bgmMuted);
    this._applyVolumes();
    return this.bgmMuted;
  }

  startBgm(worldNum = 1) {
    this.currentWorld = Math.max(1, Math.min(6, worldNum));
    this.bgmPlaying = true;
    this._bgmStep = 0;
    this._bgmTickAccum = 0;
  }

  stopBgm() {
    this.bgmPlaying = false;
  }

  /**
   * Called once per fixed 60Hz tick to advance the original chiptune sequencer.
   */
  update() {
    if (!this.bgmPlaying || !this.ctx || this.ctx.state !== 'running' || this.muted || this.bgmMuted) {
      return;
    }
    const track = WORLD_TRACKS[this.currentWorld] || WORLD_TRACKS[1];
    this._bgmTickAccum += 1;
    if (this._bgmTickAccum < track.stepTicks) return;
    this._bgmTickAccum = 0;

    const idx = this._bgmStep % track.lead.length;
    const dur = (track.stepTicks / 60) * 0.85;
    const leadFreq = NOTE_FREQ[track.lead[idx]];
    const bassFreq = NOTE_FREQ[track.bass[idx]];

    if (leadFreq) {
      this._tone(leadFreq, dur, track.leadWave, 0.22, this.bgmGain);
    }
    if (bassFreq) {
      this._tone(bassFreq, dur * 0.95, 'triangle', 0.32, this.bgmGain);
    }
    if (track.hats[idx]) {
      this._noise(0.035, 4200, 0.08, this.bgmGain);
    }

    this._bgmStep += 1;
  }

  play(sfx) {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.sfxMuted) return;
    const now = this.ctx.currentTime;

    switch (sfx) {
      case 'jump':
        this._sweep(220, 620, 0.11, 'square', 0.22);
        break;
      case 'doubleJump':
        this._sweep(340, 860, 0.11, 'square', 0.22);
        break;
      case 'bonk':
        this._sweep(190, 85, 0.09, 'square', 0.3);
        break;
      case 'coin':
        // Bright classic 2-tone retro coin chime (B5 -> E6)
        this._toneAt(NOTE_FREQ.B5, now, 0.055, 'square', 0.22);
        this._toneAt(1318.51, now + 0.055, 0.16, 'square', 0.22);
        break;
      case 'coinFake':
        this._toneAt(NOTE_FREQ.B5, now, 0.06, 'square', 0.22);
        this._toneAt(NOTE_FREQ.E5, now + 0.06, 0.14, 'square', 0.22);
        break;
      case 'coinTax':
        this._sweep(310, 120, 0.16, 'sawtooth', 0.24, now);
        break;
      case 'powerup':
        // Classic rising Mario-inspired power-up emerge arpeggio
        [330, 392, 494, 587, 659, 784].forEach((f, i) => {
          this._toneAt(f, now + i * 0.045, 0.055, 'square', 0.2);
        });
        break;
      case 'crumble':
        this._noise(0.09, 1200, 0.22, this.sfxGain);
        break;
      case 'die':
        this._sweep(420, 110, 0.18, 'sawtooth', 0.26);
        this._noise(0.08, 900, 0.18, this.sfxGain);
        break;
      case 'vineBoom':
        this._sweep(145, 34, 0.34, 'sine', 0.72);
        this._sweep(95, 28, 0.28, 'triangle', 0.45);
        this._noise(0.07, 450, 0.24, this.sfxGain);
        break;
      case 'flip':
        this._sweep(280, 840, 0.12, 'triangle', 0.25);
        this._toneAt(640, now + 0.09, 0.08, 'square', 0.16);
        break;
      case 'clear':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this._toneAt(f, now + i * 0.08, i === 3 ? 0.28 : 0.075, 'square', 0.24);
        });
        break;
      case 'fakeClear':
        this._toneAt(523.25, now, 0.08, 'square', 0.24);
        this._toneAt(659.25, now + 0.08, 0.08, 'square', 0.24);
        this._toneAt(783.99, now + 0.16, 0.08, 'square', 0.24);
        this._sweep(740, 210, 0.32, 'sawtooth', 0.3, now + 0.24);
        break;
      case 'menuMove':
        this._toneAt(520, now, 0.04, 'square', 0.14);
        break;
      case 'menuSelect':
        this._toneAt(660, now, 0.05, 'square', 0.18);
        this._toneAt(880, now + 0.05, 0.09, 'square', 0.18);
        break;
      case 'pipe':
        // Classic 3-beat retro warp pipe woop-woop-woop
        this._sweep(360, 140, 0.09, 'square', 0.24, now);
        this._sweep(320, 120, 0.09, 'square', 0.24, now + 0.11);
        this._sweep(280, 95, 0.11, 'square', 0.24, now + 0.22);
        break;
      case 'timeWarn':
        this._toneAt(NOTE_FREQ.A5, now, 0.045, 'square', 0.2);
        this._toneAt(NOTE_FREQ.C6, now + 0.05, 0.055, 'square', 0.2);
        break;
      case 'bossHit':
        this._sweep(480, 140, 0.14, 'square', 0.3, now);
        this._toneAt(NOTE_FREQ.G5, now + 0.06, 0.08, 'triangle', 0.24);
        break;
      case 'bossDefeat':
        [392, 494, 587, 784, 988, 1046.5].forEach((f, i) => {
          this._toneAt(f, now + i * 0.075, i === 5 ? 0.35 : 0.07, 'square', 0.28);
        });
        break;
      case 'laugh':
        // Cheeky 8-bit mocking "ha-ha-ha!" chuckle
        [587.33, 523.25, 493.88, 440].forEach((f, i) => {
          this._toneAt(f, now + i * 0.075, 0.05, 'triangle', 0.2);
          this._toneAt(f * 1.25, now + i * 0.075 + 0.02, 0.035, 'square', 0.11);
        });
        break;
      case 'checkpoint':
        // Crisp 3-note Mario-style midway flag chime
        [659.25, 783.99, 1046.5].forEach((f, i) => {
          this._toneAt(f, now + i * 0.06, i === 2 ? 0.18 : 0.055, 'square', 0.22);
        });
        break;
      case 'pause':
        // Classic 4-note retro Super Mario-style pause chime
        [659.25, 523.25, 659.25, 523.25].forEach((f, i) => {
          this._toneAt(f, now + i * 0.05, 0.045, 'square', 0.22);
        });
        break;
      case 'buy':
        // Bright retro shop purchase jingle
        [587.33, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          this._toneAt(f, now + i * 0.055, i === 3 ? 0.18 : 0.05, 'square', 0.22);
        });
        break;
      case 'achievement':
        // Sparkling trophy unlock fanfare
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          this._toneAt(f, now + i * 0.06, i === 4 ? 0.24 : 0.055, 'square', 0.22);
          this._toneAt(f * 0.5, now + i * 0.06, 0.06, 'triangle', 0.16);
        });
        break;
      default:
        break;
    }
  }

  _tone(freq, dur, type, vol, dest) {
    this._toneAt(freq, this.ctx.currentTime, dur, type, vol, dest);
  }

  _toneAt(freq, startTime, dur, type = 'square', vol = 0.2, dest = this.sfxGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.01);
  }

  _sweep(fromFreq, toFreq, dur, type = 'square', vol = 0.25, startTime = null) {
    const t = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, toFreq), t + dur);

    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  _noise(dur, filterFreq, vol, dest = this.sfxGain) {
    if (!this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(filterFreq, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.01);
  }
}
