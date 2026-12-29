/**
 * 새싹학교 1-1 — 효과음(Web Audio), 실로폰 신스, 상냥한 선생님 톤 한국어 읽어주기(TTS)
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.ttsEnabled = true;
    this.autoRead = true;
    this.cachedVoice = null;
    this._loadPrefs();
    this._initVoices();
  }

  _initVoices() {
    if (!('speechSynthesis' in window)) return;
    const refresh = () => {
      this.cachedVoice = this._pickBestKoreanVoice();
    };
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
  }

  /**
   * Prioritizes warm, natural neural Korean female teacher voices over robotic local SAPI voices:
   * 1) Microsoft SunHi / SeoHyeon / YuJin / JiMin Online (Natural)
   * 2) Google 한국의
   * 3) Apple Yuna / Sora (Enhanced / Premium)
   * 4) Any other ko-KR voice
   */
  _pickBestKoreanVoice() {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const koVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('ko'));
    if (koVoices.length === 0) return null;

    const scoreVoice = (v) => {
      const name = (v.name || '').toLowerCase();
      let score = 0;
      if (name.includes('natural')) score += 100;
      if (name.includes('sunhi') || name.includes('선희')) score += 60;
      if (name.includes('seohyeon') || name.includes('서현') || name.includes('yujin') || name.includes('jimin')) score += 50;
      if (name.includes('google') && (name.includes('한국') || name.includes('korean'))) score += 80;
      if (name.includes('yuna') || name.includes('유나') || name.includes('sora')) score += 70;
      if (name.includes('enhanced') || name.includes('premium')) score += 25;
      if (name.includes('online')) score += 20;
      // Avoid male / stiff legacy desktop voices when warmer ones exist
      if (name.includes('injoon') || name.includes('bongjin') || name.includes('hyunsu')) score -= 25;
      if (name.includes('heami') && v.localService) score -= 10;
      if (v.lang.toLowerCase() === 'ko-kr') score += 5;
      return score;
    };

    koVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
    return koVoices[0];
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
    this.playTone(523.25, 0.14, 'triangle', 0.18, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.18, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.2, 0.18);
  }

  playWrong() {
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
    const chime = [
      { f: 659.25, t: 0.0, d: 0.34 },
      { f: 523.25, t: 0.32, d: 0.34 },
      { f: 587.33, t: 0.64, d: 0.34 },
      { f: 392.0, t: 0.96, d: 0.52 },
    ];
    chime.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.2, n.t));
  }

  playDismissalBell() {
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

  /**
   * Formats prompt text so the teacher speaks naturally and warmly instead of reading raw symbols.
   */
  _formatTeacherSpeech(raw) {
    return String(raw)
      .replace(/\[\[KR\]\]/g, '태극기')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '')
      .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 더하기 $2')
      .replace(/(\d+)\s*-\s*(\d+)/g, '$1 빼기 $2')
      .replace(/\s*=\s*/g, ' 은 ')
      .replace(/□/g, '빈칸')
      .replace(/\(\s*\?\s*\)/g, '빈칸')
      .replace(/\(\s*\)/g, '빈칸')
      .replace(/·/g, ', ')
      .replace(/—/g, ', ')
      .replace(/은\(는\)/g, '은')
      .replace(/이\(가\)/g, '이')
      .replace(/을\(를\)/g, '을')
      .replace(/와\(과\)/g, '와')
      .replace(/"/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  speak(text, { force = false, rate = 0.93 } = {}) {
    if (!('speechSynthesis' in window)) return;
    if (!force && !this.autoRead) return;
    if (!text) return;

    try {
      window.speechSynthesis.cancel();
      const cleaned = this._formatTeacherSpeech(text);
      if (!cleaned) return;

      const voice = this.cachedVoice || this._pickBestKoreanVoice();
      if (voice) this.cachedVoice = voice;
      const isNeural = voice && /natural|google|yuna|sora|online/i.test(voice.name || '');

      // Split into natural gentle sentences so the teacher breathes between clauses
      const chunks = cleaned
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      chunks.forEach((chunk) => {
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = 'ko-KR';
        if (voice) utter.voice = voice;
        // Neural voices sound warmest near natural pitch (1.03); legacy voices sound softer slightly slower & gentler
        utter.rate = isNeural ? Math.min(0.96, rate) : Math.min(0.9, rate);
        utter.pitch = isNeural ? 1.04 : 1.12;
        utter.volume = 0.96;
        window.speechSynthesis.speak(utter);
      });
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
