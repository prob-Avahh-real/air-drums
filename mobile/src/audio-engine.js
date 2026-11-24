/**
 * Web Audio drum synthesizer — procedural kick/snare/hat/tom/cymbals.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.profile = null;
  }

  async ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.7;
    this.master.connect(this.ctx.destination);
  }

  setProfile(profile) {
    this.profile = profile;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.02);
    }
  }

  /**
   * @param {string} padId
   * @param {{ velocity?: number }} opts
   */
  async hit(padId, opts = {}) {
    await this.ensure();
    if (this.muted) return;

    const velocity = Math.min(1.3, Math.max(0.3, opts.velocity ?? 0.85));
    const p = this.profile || {};
    const now = this.ctx.currentTime;

    switch (padId) {
      case 'kick':
        this._kick(now, velocity, p);
        break;
      case 'snare':
        this._snare(now, velocity, p);
        break;
      case 'hihat':
        this._hihat(now, velocity, p);
        break;
      case 'tom':
        this._tom(now, velocity, p);
        break;
      case 'crash':
        this._cymbal(now, velocity, p, 'crash');
        break;
      case 'ride':
        this._cymbal(now, velocity, p, 'ride');
        break;
      default:
        this._snare(now, velocity, p);
    }
  }

  _kick(t, v, p) {
    const pitch = p.kickPitch ?? 55;
    const decay = p.kickDecay ?? 0.45;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 2.2, t);
    osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.08);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.95 * v, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + decay + 0.05);

    // Click transient
    const click = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    click.type = 'triangle';
    click.frequency.value = 180;
    clickGain.gain.setValueAtTime(0.25 * v, t);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    click.connect(clickGain);
    clickGain.connect(this.master);
    click.start(t);
    click.stop(t + 0.05);
  }

  _snare(t, v, p) {
    const noiseAmt = p.snareNoise ?? 0.85;
    const tone = p.snareTone ?? 185;
    const bright = p.brightness ?? 1;

    // Tonal body
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(tone, t);
    osc.frequency.exponentialRampToValueAtTime(tone * 0.7, t + 0.12);
    oscGain.gain.setValueAtTime(0.35 * v, t);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(oscGain);
    oscGain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.2);

    // Noise crack
    const noise = this._noiseBuffer(0.2);
    const src = this.ctx.createBufferSource();
    src.buffer = noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 900 * bright;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.55 * v * noiseAmt, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.master);
    src.start(t);
  }

  _hihat(t, v, p) {
    const decay = p.hatDecay ?? 0.08;
    const bright = p.brightness ?? 1;
    const noise = this._noiseBuffer(0.15);
    const src = this.ctx.createBufferSource();
    src.buffer = noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 7000 * bright;
    bp.Q.value = 0.8;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5000;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4 * v, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(this.master);
    src.start(t);
  }

  _tom(t, v, p) {
    const pitch = p.tomPitch ?? 120;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 1.6, t);
    osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.15);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.7 * v, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  _cymbal(t, v, p, kind) {
    const decay = kind === 'crash' ? p.crashDecay ?? 1.4 : p.rideDecay ?? 0.9;
    const bright = p.brightness ?? 1;
    const base = kind === 'crash' ? 4200 : 5200;
    const noise = this._noiseBuffer(Math.min(2, decay + 0.2));
    const src = this.ctx.createBufferSource();
    src.buffer = noise;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = base * bright;
    bp.Q.value = kind === 'ride' ? 1.4 : 0.6;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = kind === 'ride' ? 3500 : 2500;

    const gain = this.ctx.createGain();
    const peak = kind === 'crash' ? 0.45 * v : 0.32 * v;
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    // Metallic partials for ride
    if (kind === 'ride') {
      const partial = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      partial.type = 'sine';
      partial.frequency.value = 880;
      pg.gain.setValueAtTime(0.08 * v, t);
      pg.gain.exponentialRampToValueAtTime(0.0001, t + decay * 0.7);
      partial.connect(pg);
      pg.connect(this.master);
      partial.start(t);
      partial.stop(t + decay);
    }

    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(this.master);
    src.start(t);
  }

  _noiseBuffer(duration) {
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }
}
