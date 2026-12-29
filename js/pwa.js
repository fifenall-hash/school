/**
 * 새싹학교 1-1 — PWA 간편 설치 및 오프라인 Service Worker 매니저
 */

export class PWAManager {
  constructor({ onStateChange, onToast } = {}) {
    this.deferredPrompt = null;
    this.isInstalled = this._detectStandalone();
    this.isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    this.isAndroid = /Android/i.test(navigator.userAgent);
    this.isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    this.swReady = false;
    this.onStateChange = onStateChange || (() => {});
    this.onToast = onToast || (() => {});

    this._init();
  }

  _detectStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      window.navigator.standalone === true
    );
  }

  _init() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.onStateChange(this.getState());
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.isInstalled = true;
      this.onStateChange(this.getState());
      this.onToast('🎉 새싹학교 1-1 앱이 기기에 설치되었어요!');
    });

    const modes = ['(display-mode: standalone)', '(display-mode: fullscreen)'];
    for (const q of modes) {
      const mq = window.matchMedia(q);
      mq.addEventListener?.('change', () => {
        this.isInstalled = this._detectStandalone();
        this.onStateChange(this.getState());
      });
    }

    const canRegisterSW =
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' ||
        location.hostname === 'localhost' ||
        location.hostname === '127.0.0.1');

    if (canRegisterSW) {
      const registerSW = async () => {
        try {
          const reg = await navigator.serviceWorker.register('./sw.js');
          this.swReady = true;
          this.onStateChange(this.getState());

          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.onToast('✨ 새 버전이 준비되었어요! 새로고침하면 적용돼요.');
              }
            });
          });
        } catch (err) {
          console.warn('[PWA] Service Worker 등록 생략:', err);
        }
      };

      if (document.readyState === 'complete') {
        registerSW();
      } else {
        window.addEventListener('load', registerSW, { once: true });
      }
    }

    this.onStateChange(this.getState());
  }

  getState() {
    return {
      isInstalled: this.isInstalled,
      canNativePrompt: !!this.deferredPrompt,
      isIOS: this.isIOS,
      isAndroid: this.isAndroid,
      isSafari: this.isSafari,
      swReady: this.swReady,
    };
  }

  async triggerInstall() {
    if (this.isInstalled) {
      this.onToast('✅ 이미 앱으로 설치되어 실행 중이에요!');
      return { status: 'already-installed' };
    }

    if (this.deferredPrompt) {
      const promptEvent = this.deferredPrompt;
      this.deferredPrompt = null;
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      this.onStateChange(this.getState());
      if (outcome === 'accepted') {
        this.onToast('📲 앱을 설치하고 있어요! 잠시만 기다려 주세요.');
        return { status: 'accepted' };
      }
      return { status: 'dismissed' };
    }

    return { status: 'manual-guide' };
  }
}
