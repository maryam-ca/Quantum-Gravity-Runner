class AudioService {
  private ctx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  public playTone(freq: number, type: OscillatorType, duration: number, volume = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() {
    this.playTone(200, 'square', 0.2, 0.05);
    this.playTone(400, 'sine', 0.1, 0.05);
  }

  playFlip() {
    this.playTone(150, 'sawtooth', 0.15, 0.05);
  }

  playCollect() {
    this.playTone(800, 'sine', 0.1, 0.1);
    this.playTone(1200, 'sine', 0.1, 0.1);
  }

  resume() {
    this.ctx?.resume();
  }

  playCollision() {
    this.playTone(100, 'sawtooth', 0.5, 0.2);
  }

  playSiren() {
    this.playTone(400, 'sine', 1.0, 0.05);
    this.playTone(600, 'sine', 1.0, 0.05);
  }

  playExplosion() {
    this.playTone(50, 'sawtooth', 0.8, 0.3);
  }

  playPowerUp() {
    this.playTone(600, 'sine', 0.3, 0.1);
    this.playTone(900, 'sine', 0.4, 0.1);
  }
}

export const audioService = new AudioService();
