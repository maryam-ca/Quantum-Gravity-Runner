class VoiceService {
  private synth: SpeechSynthesis | null = null;
  private voice: SpeechSynthesisVoice | null = null;
  public enabled: boolean = true;
  public volume: number = 0.5;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      window.speechSynthesis.onvoiceschanged = () => this.initVoice();
      setTimeout(() => this.initVoice(), 500);
    }
  }

  private initVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    // Try to find a smooth futuristic female voice
    this.voice = voices.find(v => 
      (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('victoria')) && 
      v.lang.startsWith('en')
    ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
  }

  speak(text: string) {
    if (!this.synth || !this.enabled) return;
    
    // Always cancel previous speech to ensure important alerts are heard immediately
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.voice) {
      utterance.voice = this.voice;
    }
    utterance.rate = 1.0; 
    utterance.pitch = 1.2; // Slightly higher for female AI tone
    utterance.volume = this.volume;
    
    this.synth.speak(utterance);
  }

  announceMissionStart() {
    this.speak("Mission started");
  }

  announceGravityShift() {
    this.speak("Gravity shifted");
  }

  announceLevelUp() {
    this.speak("Level upgraded");
  }

  announceBoss() {
    this.speak("Warning. Boss detected");
  }

  announcePowerUp() {
    this.speak("Power activated");
  }

  announceCritical() {
    this.speak("Critical condition");
  }

  announceMissionFailed() {
    this.speak("Mission failed");
  }

  announceVictory() {
    this.speak("Excellent performance");
  }

  announceUpgrade() {
    this.speak("System upgraded");
  }

  announceCombo() {
    this.speak("Combo stabilized");
  }

  announceShield() {
    this.speak("Shield online");
  }
}

export const voiceService = new VoiceService();
