/**
 * 새싹학교 1-1 — 효과음(Web Audio), 실로폰 신스, 한국어 읽어주기(TTS)
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.ttsEnabled = true;
    this.autoRead = true;
    this._loadPrefs();
  }

  _loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem('school11_sound_prefs') || '{}');
      if (typeof saved.sfxEnabled === 'boolean') this.sfxEnabled = saved.sfxEnabled;
      if (typeof saved.ttsEnabled === 'boolean') this.ttsEnabled = saved.ttsEnabled;
      if (typeof saved.autoRead === 'boolean') this.autoRead = saved.autoRead;
    } catch {
      // ignore
    }
  }

  _savePrefs() {
    try {
      localStorage.setItem(
        'school11_sound_prefs',
        JSON.stringify({
          sfxEnabled: this.sfxEnabled,
          ttsEnabled: this.ttsEnabled,
          autoRead: this.autoRead,
        })
      );
    } catch {
      // ignore
    }
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    this._savePrefs();
    if (this.sfxEnabled) this.playTap();
    return this.sfxEnabled;
  }

  toggleAutoRead() {
    this.autoRead = !this.autoRead;
    this._savePrefs();
    return this.autoRead;
  }

  playTone(freq, duration = 0.16, type = 'sine', volume = 0.18, delay = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone(587.33, 0.07, 'triangle', 0.12);
  }

  playCorrect() {
    // Bright C-E-G-C chime
    this.playTone(523.25, 0.14, 'triangle', 0.18, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.18, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.2, 0.18);
  }

  playWrong() {
    // Gentle soft boing (not harsh for 1st graders)
    this.playTone(310, 0.16, 'sine', 0.14, 0);
    this.playTone(255, 0.22, 'sine', 0.14, 0.11);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 3 ? 0.42 : 0.16, 'triangle', 0.2, idx * 0.1);
    });
  }

  playSchoolBell() {
    // Classic Korean elementary school chime: 미-도-레-솔 (E5-C5-D5-G4)
    const chime = [
      { f: 659.25, t: 0.0, d: 0.34 },
      { f: 523.25, t: 0.32, d: 0.34 },
      { f: 587.33, t: 0.64, d: 0.34 },
      { f: 392.0, t: 0.96, d: 0.52 },
    ];
    chime.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.2, n.t));
  }

  playDismissalBell() {
    // Warm afternoon dismissal chime: 솔-레-미-도 (G4-D5-E5-C5)
    const chime = [
      { f: 392.0, t: 0.0, d: 0.32 },
      { f: 587.33, t: 0.3, d: 0.32 },
      { f: 659.25, t: 0.6, d: 0.32 },
      { f: 523.25, t: 0.92, d: 0.55 },
    ];
    chime.forEach((n) => this.playTone(n.f, n.d, 'sine', 0.2, n.t));
  }

  playXylophone(freq) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Fundamental + bright wood-bar overtone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 3, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    gain2.gain.setValueAtTime(0.001, now);
    gain2.gain.exponentialRampToValueAtTime(0.09, now + 0.005);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc1.connect(gain);
    osc2.connect(gain2);
    gain.connect(ctx.destination);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.7);
    osc2.stop(now + 0.22);
  }

  speak(text, { force = false, rate = 0.92 } = {}) {
    if (!('speechSynthesis' in window)) return;
    if (!force && !this.autoRead) return;
    if (!text) return;

    try {
      window.speechSynthesis.cancel();
      // Strip emojis and excess punctuation for clean Korean pronunciation
      const cleaned = String(text)
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleaned) return;

      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = 'ko-KR';
      utter.rate = rate;
      utter.pitch = 1.08;

      const voices = window.speechSynthesis.getVoices?.() || [];
      const koVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko') && v.localService) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko'));
      if (koVoice) utter.voice = koVoice;

      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis errors
    }
  }

  stopSpeak() {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
  }
}

export const sound = new SoundEngine();
