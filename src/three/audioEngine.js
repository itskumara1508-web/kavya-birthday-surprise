const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, Bb5: 932.33, C6: 1046.50,
};

// Expressive "Happy Birthday to You" in F major (warm & celebratory)
const MELODY_PHRASES = [
  // "Happy birthday to you"
  { note: 'C4', beats: 0.75, chord: ['F3', 'A3', 'C4', 'E4'] },
  { note: 'C4', beats: 0.25 },
  { note: 'D4', beats: 1.0 },
  { note: 'C4', beats: 1.0 },
  { note: 'F4', beats: 1.0 },
  { note: 'E4', beats: 2.0, chord: ['C3', 'G3', 'Bb3', 'E4'] },
  // "Happy birthday to you"
  { note: 'C4', beats: 0.75 },
  { note: 'C4', beats: 0.25 },
  { note: 'D4', beats: 1.0 },
  { note: 'C4', beats: 1.0 },
  { note: 'G4', beats: 1.0 },
  { note: 'F4', beats: 2.0, chord: ['F3', 'A3', 'C4', 'F4'] },
  // "Happy birthday dear Kavya"
  { note: 'C4', beats: 0.75, chord: ['D3', 'A3', 'C4', 'F4'] },
  { note: 'C4', beats: 0.25 },
  { note: 'C5', beats: 1.0 },
  { note: 'A4', beats: 1.0 },
  { note: 'F4', beats: 1.0, chord: ['Bb3', 'D4', 'F4', 'A4'] },
  { note: 'E4', beats: 1.0 },
  { note: 'D4', beats: 2.0 },
  // "Happy birthday to you"
  { note: 'Bb4', beats: 0.75, chord: ['G3', 'Bb3', 'D4', 'F4'] },
  { note: 'Bb4', beats: 0.25 },
  { note: 'A4', beats: 1.0 },
  { note: 'F4', beats: 1.0, chord: ['C3', 'G3', 'Bb3', 'E4'] },
  { note: 'G4', beats: 1.0 },
  { note: 'F4', beats: 2.5, chord: ['F3', 'A3', 'C4', 'F4'] },
];

export class MultiLayerAudioEngine {
  constructor() {
    this.ctx = null;
    this.started = false;
    this.masterMuted = false;
    this.masterVolume = 0.85;
    this.videoDucking = false;

    this.layers = {
      pad:    { id: 'pad',    name: '1. Cosmic Ambient Pad',   volume: 0.72, muted: false },
      melody: { id: 'melody', name: '2. Birthday Celesta',     volume: 0.85, muted: false },
      groove: { id: 'groove', name: '3. Sparkle & Sub Pulse',  volume: 0.65, muted: false },
      sfx:    { id: 'sfx',    name: '4. 3D Fireworks & Chimes',volume: 0.90, muted: false },
      video:  { id: 'video',  name: '5. Video Memories Audio', volume: 0.92, muted: false },
    };

    this.layerGains = {};
    this.videoSources = new WeakMap();
    this.stepIdx = 0;
    this.nextNoteTime = 0;
    this.arpStep = 0;
    this.nextArpTime = 0;
    this.schedulerTimer = null;
    this.freqData = null;
  }

  getLayersMeta() {
    return Object.values(this.layers);
  }

  async start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this._buildGraph();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (!this.started) {
      this.started = true;
      this._startAmbientPadLoop();
      this.nextNoteTime = this.ctx.currentTime + 0.15;
      this.nextArpTime = this.ctx.currentTime + 0.1;
      this.schedulerTimer = setInterval(() => this._scheduleMusic(), 45);
    }
  }

  _buildGraph() {
    const ctx = this.ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.masterVolume;

    this.musicDuckGain = ctx.createGain();
    this.musicDuckGain.gain.value = 1.0;

    // Gentle limiting compressor so multi-layer audio stays lush and distortion-free
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.01;
    this.compressor.release.value = 0.22;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.82;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    // Algorithmic stereo reverb impulse
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = this._createReverbImpulse(2.6, 2.4);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.34;
    this.reverbSend.connect(this.reverbNode);
    this.reverbNode.connect(this.compressor);

    // Layer gain buses
    for (const id of Object.keys(this.layers)) {
      const g = ctx.createGain();
      g.gain.value = this.layers[id].volume;
      this.layerGains[id] = g;
      if (id === 'pad' || id === 'melody' || id === 'groove') {
        g.connect(this.musicDuckGain);
      } else {
        g.connect(this.compressor);
      }
    }

    this.musicDuckGain.connect(this.compressor);
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);
  }

  _createReverbImpulse(duration, decay) {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  _startAmbientPadLoop() {
    // Persistent warm analog stereo pad drones (Fmaj7 shimmer)
    const ctx = this.ctx;
    const freqs = [NOTE_FREQ.F3 / 2, NOTE_FREQ.C3, NOTE_FREQ.A3, NOTE_FREQ.E4];
    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 720;
    this.padFilter.Q.value = 1.4;
    this.padFilter.connect(this.layerGains.pad);
    this.padFilter.connect(this.reverbSend);

    // Slow LFO sweeping the pad filter
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 340;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padFilter.frequency);
    lfo.start();

    freqs.forEach((f, idx) => {
      [-7, 7].forEach((detune) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = detune;
        g.gain.value = 0.042;
        osc.connect(g);
        g.connect(this.padFilter);
        osc.start();
      });
    });
  }

  _scheduleMusic() {
    if (!this.started || !this.ctx) return;
    const ctx = this.ctx;
    const lookAhead = 0.16;
    const beatSec = 0.62; // ~97 BPM warm celebratory tempo

    while (this.nextNoteTime < ctx.currentTime + lookAhead) {
      const step = MELODY_PHRASES[this.stepIdx];
      this._triggerCelestaNote(NOTE_FREQ[step.note], this.nextNoteTime, step.beats * beatSec);
      if (step.chord) {
        this._triggerWarmChord(step.chord.map((n) => NOTE_FREQ[n]), this.nextNoteTime, beatSec * 2.4);
      }
      this.nextNoteTime += step.beats * beatSec;
      this.stepIdx = (this.stepIdx + 1) % MELODY_PHRASES.length;
    }

    const arpInterval = beatSec / 2;
    const arpScale = ['F4', 'A4', 'C5', 'E5', 'G5', 'C5', 'A4', 'F4'];
    while (this.nextArpTime < ctx.currentTime + lookAhead) {
      const freq = NOTE_FREQ[arpScale[this.arpStep % arpScale.length]];
      this._triggerSparklePluck(freq, this.nextArpTime);
      if (this.arpStep % 2 === 0) {
        this._triggerSubPulse(this.arpStep % 4 === 0 ? NOTE_FREQ.F3 / 2 : NOTE_FREQ.C3 / 2, this.nextArpTime);
      }
      this.nextArpTime += arpInterval;
      this.arpStep++;
    }
  }

  _triggerCelestaNote(freq, time, dur) {
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.24, time);
    overtoneGain.gain.exponentialRampToValueAtTime(0.01, time + Math.min(dur, 0.5));

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.24, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.35, dur * 1.15));

    osc1.connect(env);
    osc2.connect(overtoneGain);
    overtoneGain.connect(env);

    env.connect(this.layerGains.melody);
    env.connect(this.reverbSend);

    osc1.start(time);
    osc2.start(time);
    const stopAt = time + Math.max(0.4, dur * 1.25);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  _triggerWarmChord(freqs, time, dur) {
    const ctx = this.ctx;
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.055, time + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(g);
      g.connect(this.layerGains.pad);
      g.connect(this.reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    });
  }

  _triggerSparklePluck(freq, time) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.045, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.24);
    osc.connect(g);
    g.connect(this.layerGains.groove);
    g.connect(this.reverbSend);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  _triggerSubPulse(freq, time) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.14, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.34);
    osc.connect(g);
    g.connect(this.layerGains.groove);
    osc.start(time);
    osc.stop(time + 0.36);
  }

  // ---- LAYER 4: PROCEDURAL 3D SFX ----
  playCandleIgnite(index = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const pitch = 523.25 * Math.pow(1.06, index);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
    osc.connect(g);
    g.connect(this.layerGains.sfx);
    g.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  playCandleBlow() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Soft airy breath noise + magical chime cascade
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.9, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.8);
    filter.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.layerGains.sfx);
    noise.start(now);
    noise.stop(now + 0.9);

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this._triggerCelestaNote(freq, now + 0.18 + i * 0.08, 0.55);
    });
  }

  playCameraSwoosh() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(this.layerGains.sfx);
    g.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playFireworkLaunch() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320 + Math.random() * 120, now);
    osc.frequency.exponentialRampToValueAtTime(1450 + Math.random() * 300, now + 0.45);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
    osc.connect(g);
    g.connect(this.layerGains.sfx);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playFireworkBurst(intensity = 0.8) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Low boom
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(125, now);
    boomOsc.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    boomGain.gain.setValueAtTime(0.32 * intensity, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    boomOsc.connect(boomGain);
    boomGain.connect(this.layerGains.sfx);
    boomOsc.start(now);
    boomOsc.stop(now + 0.44);

    // Filtered burst crackle
    const len = Math.floor(ctx.sampleRate * 0.75);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.9);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + 0.7);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28 * intensity, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(this.layerGains.sfx);
    nGain.connect(this.reverbSend);
    src.start(now);
    src.stop(now + 0.75);
  }

  playKeyBeep(pitch = 660) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    osc.connect(g);
    g.connect(this.layerGains.sfx);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playErrorBuzz() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(135, now + 0.18);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.layerGains.sfx);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playShutter() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.layerGains.sfx);
    src.start(now);
    src.stop(now + 0.09);
  }

  playBalloonPop() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.09);
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.layerGains.sfx);
    osc.start(now);
    osc.stop(now + 0.12);
    this._triggerCelestaNote(880, now + 0.04, 0.28);
  }

  playCelebrateChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this._triggerCelestaNote(freq, now + i * 0.07, 0.45);
    });
  }

  // ---- LAYER 5: VIDEO MEMORIES AUDIO + AUTO-DUCKING ----
  connectVideoElement(videoEl) {
    if (!this.ctx || !videoEl || this.videoSources.has(videoEl)) return;
    try {
      const src = this.ctx.createMediaElementSource(videoEl);
      src.connect(this.layerGains.video);
      this.videoSources.set(videoEl, src);
    } catch (err) {
      console.warn('Could not route video audio through WebAudio:', err);
    }
  }

  setVideoDucking(active) {
    this.videoDucking = active;
    if (!this.ctx || !this.musicDuckGain) return;
    const now = this.ctx.currentTime;
    const target = active && !this.layers.video.muted ? 0.28 : 1.0;
    this.musicDuckGain.gain.cancelScheduledValues(now);
    this.musicDuckGain.gain.setTargetAtTime(target, now, 0.22);
  }

  // ---- CONTROLS & ENERGY ----
  setLayerVolume(id, value) {
    const layer = this.layers[id];
    if (!layer) return;
    layer.volume = value;
    if (this.layerGains[id] && !layer.muted) {
      this.layerGains[id].gain.setTargetAtTime(value, this.ctx.currentTime, 0.05);
    }
  }

  toggleLayerMute(id) {
    const layer = this.layers[id];
    if (!layer) return false;
    layer.muted = !layer.muted;
    if (this.layerGains[id]) {
      const target = layer.muted ? 0 : layer.volume;
      this.layerGains[id].gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
    if (id === 'video') {
      this.setVideoDucking(this.videoDucking);
    }
    return layer.muted;
  }

  setMasterVolume(val) {
    this.masterVolume = val;
    if (this.masterGain && !this.masterMuted) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.05);
    }
  }

  toggleMasterMute() {
    this.masterMuted = !this.masterMuted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.masterMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.05);
    }
    return this.masterMuted;
  }

  getEnergy() {
    if (!this.analyser || !this.freqData) {
      return { bass: 0.15, mid: 0.15, high: 0.12, overall: 0.15 };
    }
    this.analyser.getByteFrequencyData(this.freqData);
    let bass = 0, mid = 0, high = 0;
    for (let i = 0; i < 10; i++) bass += this.freqData[i];
    for (let i = 10; i < 42; i++) mid += this.freqData[i];
    for (let i = 42; i < 96; i++) high += this.freqData[i];
    bass /= 10 * 255;
    mid /= 32 * 255;
    high /= 54 * 255;
    return {
      bass,
      mid,
      high,
      overall: bass * 0.45 + mid * 0.35 + high * 0.2,
    };
  }

  drawVisualizer(canvas) {
    if (!canvas || !this.analyser || !this.freqData) return;
    const ctx2d = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx2d.clearRect(0, 0, w, h);
    const bars = 36;
    const step = Math.floor(this.freqData.length / bars);
    const barW = w / bars;
    for (let i = 0; i < bars; i++) {
      const val = this.freqData[i * step] / 255;
      const barH = Math.max(3, val * (h - 6));
      const grad = ctx2d.createLinearGradient(0, h, 0, h - barH);
      grad.addColorStop(0, '#ff2d55');
      grad.addColorStop(1, '#ffd180');
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(i * barW + 2, h - barH, barW - 4, barH);
    }
  }

  dispose() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
  }
}
