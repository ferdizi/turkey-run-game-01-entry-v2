// Gobble Dash II — synthesised sound.
// One clear job: every gobble, thud and jingle, plus the music loop, made
// with the WebAudio API and no audio files. Everything is guarded so the
// game plays on even when audio is unavailable (headless screenshots).

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      // A mute pressed before the first sound still counts: the master
      // starts silent when the player already asked for silence.
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch (error) {
      return false;
    }
  }

  resume() {
    if (this.ensure() && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ensure() || this.muted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(vol || 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (error) {
      // A missed blip never stops the game.
    }
  }

  gobble() {
    this.tone(320, 0.09, 'square', 0.16, 180);
    setTimeout(() => this.tone(260, 0.09, 'square', 0.16, 150), 90);
    setTimeout(() => this.tone(340, 0.12, 'square', 0.18, 200), 190);
  }

  hop() {
    this.tone(300, 0.16, 'sine', 0.2, 620);
  }

  hopAgain() {
    this.tone(420, 0.14, 'sine', 0.2, 880);
    this.tone(1200, 0.1, 'triangle', 0.1, 1600);
  }

  dash() {
    this.tone(900, 0.12, 'sawtooth', 0.1, 240);
  }

  coin() {
    this.tone(988, 0.08, 'sine', 0.18);
    setTimeout(() => this.tone(1319, 0.12, 'sine', 0.18), 70);
  }

  gold() {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.14, 'triangle', 0.18), i * 70);
    });
  }

  feather() {
    this.tone(1568, 0.2, 'sine', 0.16, 2093);
    setTimeout(() => this.tone(2093, 0.24, 'sine', 0.14, 2637), 110);
  }

  thud() {
    this.tone(140, 0.18, 'triangle', 0.3, 60);
    this.tone(90, 0.22, 'sawtooth', 0.14, 45);
  }

  cloak() {
    this.tone(500, 0.4, 'sine', 0.12, 120);
    this.tone(750, 0.35, 'triangle', 0.07, 180);
  }

  warn() {
    this.tone(220, 0.14, 'sawtooth', 0.16, 330);
    setTimeout(() => this.tone(220, 0.14, 'sawtooth', 0.16, 330), 160);
  }

  spotted() {
    this.tone(660, 0.1, 'square', 0.14, 880);
    setTimeout(() => this.tone(880, 0.16, 'square', 0.14, 660), 100);
  }

  caught() {
    [392, 330, 262, 196].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.22, 'sawtooth', 0.16), i * 150);
    });
  }

  escaped() {
    [523, 659, 784, 1047, 1319].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.2, 'triangle', 0.18), i * 110);
    });
  }

  startMusic() {
    if (!this.ensure() || this.musicTimer) return;
    const bass = [131, 165, 196, 165, 131, 147, 175, 196];
    const pluck = [523, 587, 659, 587, 698, 659, 587, 523];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const step = this.musicStep % 8;
      this.tone(bass[step], 0.22, 'triangle', 0.1);
      if (step % 2 === 0) this.tone(pluck[step], 0.12, 'sine', 0.05);
      this.musicStep += 1;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    // Restarting the run restarts the tune from its first bar.
    this.musicStep = 0;
  }
}
