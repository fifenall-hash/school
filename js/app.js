/**
 * 새싹학교 1-1 — 메인 앱 컨트롤러 (단원별 문항 정복 추적 + 전 교과 확장판)
 */

import { SUBJECTS, ALL_STICKERS, findSubject, findUnit, buildDailyMission, getTotalQuestionCount } from './curriculum.js';
import {
  renderQuizActivity,
  renderHangulLab,
  renderWritingBoard,
  renderCodingMaze,
  renderXylophone,
  renderDrawingPad,
} from './activities.js';
import { sound } from './sound.js';
import { PWAManager } from './pwa.js';

const STORAGE_KEY = 'school11_progress_v2';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

class SchoolApp {
  constructor() {
    this.mainEl = document.getElementById('mainView');
    this.totalStarsEl = document.getElementById('totalStarsLabel');
    this.toastEl = document.getElementById('toastEl');
    this.toastTimer = null;

    this.state = {
      view: 'home',
      subjectId: null,
      unitId: null,
      dailyUnit: null,
    };

    this.progress = this._loadProgress();
    this.bannerDismissed = sessionStorage.getItem('school11_banner_dismissed') === '1';

    this.pwa = new PWAManager({
      onStateChange: (pwaState) => this._updateInstallUI(pwaState),
      onToast: (msg) => this.showToast(msg),
    });

    this._bindGlobalControls();
    this._handleInitialHash();
  }

  _loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem('school11_progress_v1') || '{}');
      return {
        starsByUnit: parsed.starsByUnit || {},
        solvedByUnit: parsed.solvedByUnit || {},
        stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
        dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
      };
    } catch {
      return { starsByUnit: {}, solvedByUnit: {}, stickers: [], dailyCompletedDates: [] };
    }
  }

  _saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // ignore
    }
    this._updateStatsHeader();
  }

  _getTotalStars() {
    return Object.values(this.progress.starsByUnit).reduce((a, b) => a + Number(b || 0), 0);
  }

  _getTotalSolvedQuestions() {
    return Object.values(this.progress.solvedByUnit).reduce(
      (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
      0
    );
  }

  _todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  _updateStatsHeader() {
    if (this.totalStarsEl) {
      this.totalStarsEl.textContent = String(this._getTotalStars());
    }
  }

  showToast(msg) {
    if (!this.toastEl) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3400);
  }

  _bindGlobalControls() {
    this._updateStatsHeader();

    document.getElementById('btnHomeBrand')?.addEventListener('click', () => {
      sound.stopSpeak();
      sound.playTap();
      this.navigateHome();
    });

    document.getElementById('btnStickersNav')?.addEventListener('click', () => {
      sound.stopSpeak();
      sound.playTap();
      this.navigateStickers();
    });

    const btnRead = document.getElementById('btnToggleRead');
    const syncReadBtn = () => {
      if (!btnRead) return;
      btnRead.textContent = sound.autoRead ? '🗣️' : '🤫';
      btnRead.setAttribute('aria-pressed', String(sound.autoRead));
      btnRead.title = sound.autoRead ? '자동 읽어주기 켜짐 (누르면 끄기)' : '자동 읽어주기 꺼짐 (누르면 켜기)';
    };
    syncReadBtn();
    btnRead?.addEventListener('click', () => {
      const on = sound.toggleAutoRead();
      syncReadBtn();
      this.showToast(on ? '🗣️ 문제 자동 읽어주기를 켰어요!' : '🤫 자동 읽어주기를 껐어요. (🔊 버튼으로 들을 수 있어요)');
    });

    const btnSfx = document.getElementById('btnToggleSfx');
    const syncSfxBtn = () => {
      if (!btnSfx) return;
      btnSfx.textContent = sound.sfxEnabled ? '🔊' : '🔇';
      btnSfx.setAttribute('aria-pressed', String(sound.sfxEnabled));
    };
    syncSfxBtn();
    btnSfx?.addEventListener('click', () => {
      const on = sound.toggleSfx();
      syncSfxBtn();
      this.showToast(on ? '🔊 효과음을 켰어요!' : '🔇 효과음을 껐어요.');
    });

    const handleInstallClick = async () => {
      sound.playTap();
      const res = await this.pwa.triggerInstall();
      if (res.status === 'manual-guide') {
        this._openInstallModal();
      }
    };

    document.getElementById('btnHeaderInstall')?.addEventListener('click', handleInstallClick);
    document.getElementById('btnBannerInstall')?.addEventListener('click', handleInstallClick);
    document.getElementById('btnFooterInstall')?.addEventListener('click', () => {
      sound.playTap();
      this._openInstallModal();
    });

    document.getElementById('btnDismissBanner')?.addEventListener('click', () => {
      this.bannerDismissed = true;
      sessionStorage.setItem('school11_banner_dismissed', '1');
      document.getElementById('installBanner')?.classList.add('hidden');
    });

    const closeModal = () => document.getElementById('installModal')?.classList.add('hidden');
    document.getElementById('btnCloseInstallModal')?.addEventListener('click', closeModal);
    document.getElementById('btnModalOk')?.addEventListener('click', closeModal);
    document.getElementById('installModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'installModal') closeModal();
    });
    document.getElementById('btnModalNativeInstall')?.addEventListener('click', async () => {
      const res = await this.pwa.triggerInstall();
      if (res.status === 'accepted') closeModal();
    });

    document.getElementById('btnResetProgress')?.addEventListener('click', () => {
      if (confirm('모아 둔 별, 문제 풀이 기록, 칭찬 스티커를 모두 처음부터 다시 시작할까요?')) {
        this.progress = { starsByUnit: {}, solvedByUnit: {}, stickers: [], dailyCompletedDates: [] };
        this._saveProgress();
        this.showToast('🔄 학습 기록을 초기화했어요!');
        this.render();
      }
    });

    window.addEventListener('hashchange', () => this._handleInitialHash());
  }

  _updateInstallUI(pwaState) {
    const headerBtn = document.getElementById('btnHeaderInstall');
    const headerLabel = document.getElementById('headerInstallLabel');
    const banner = document.getElementById('installBanner');
    const bannerDesc = document.getElementById('installBannerDesc');

    if (headerBtn && headerLabel) {
      if (pwaState.isInstalled) {
        headerBtn.classList.add('is-installed');
        headerLabel.textContent = '설치됨';
      } else {
        headerBtn.classList.remove('is-installed');
        headerLabel.textContent = pwaState.canNativePrompt ? '원터치 설치' : '앱 설치';
      }
    }

    if (banner) {
      if (pwaState.isInstalled || this.bannerDismissed) {
        banner.classList.add('hidden');
      } else {
        banner.classList.remove('hidden');
        if (bannerDesc) {
          if (pwaState.canNativePrompt) {
            bannerDesc.textContent = '오른쪽 버튼을 한 번만 누르면 바로 앱으로 설치돼요! (오프라인 학습 지원)';
          } else if (pwaState.isIOS) {
            bannerDesc.textContent = 'Safari 공유 버튼 → "홈 화면에 추가"로 앱처럼 바로 열 수 있어요!';
          } else {
            bannerDesc.textContent = '한 번 설치하면 앱처럼 빠르게 열고, 인터넷 없이도 공부할 수 있어요!';
          }
        }
      }
    }
  }

  _openInstallModal() {
    const modal = document.getElementById('installModal');
    const body = document.getElementById('installModalBody');
    const nativeBtn = document.getElementById('btnModalNativeInstall');
    if (!modal || !body) return;

    const st = this.pwa.getState();

    if (nativeBtn) {
      nativeBtn.style.display = st.canNativePrompt ? 'inline-flex' : 'none';
    }

    if (st.isInstalled) {
      body.innerHTML = `
        <div class="install-status-ok">
          <span>✅</span>
          <div>
            <strong>이미 새싹학교 1-1 앱으로 실행 중이에요!</strong>
            <p>오프라인 상태에서도 국어·수학·통합교과를 모두 학습할 수 있습니다.</p>
          </div>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="guide-grid">
          <div class="guide-card ${st.isAndroid || st.canNativePrompt ? 'is-highlight' : ''}">
            <h3>🤖 안드로이드 (Chrome · 삼성 인터넷)</h3>
            <ol>
              <li>상단의 <strong>[📲 앱 설치]</strong> 버튼을 누르거나, 브라우저 메뉴(⋮)를 열어요.</li>
              <li><strong>"앱 설치"</strong> 또는 <strong>"홈 화면에 추가"</strong>를 눌러요.</li>
              <li>바탕화면에 새싹학교 아이콘이 생겨요!</li>
            </ol>
          </div>

          <div class="guide-card ${st.isIOS ? 'is-highlight' : ''}">
            <h3>🍎 아이폰 · 아이패드 (Safari)</h3>
            <ol>
              <li>화면 아래쪽(또는 위쪽)의 <strong>공유 버튼(⬆️)</strong>을 눌러요.</li>
              <li>아래로 내려 <strong>"홈 화면에 추가"</strong>를 선택해요.</li>
              <li>오른쪽 위 <strong>"추가"</strong>를 누르면 설치 완료!</li>
            </ol>
          </div>

          <div class="guide-card ${!st.isIOS && !st.isAndroid ? 'is-highlight' : ''}">
            <h3>💻 PC (Chrome · Edge)</h3>
            <ol>
              <li>주소창 오른쪽 끝의 <strong>설치 아이콘(⊕ / 💻↓)</strong>을 클릭해요.</li>
              <li>또는 상단 <strong>[📲 앱 설치]</strong> 버튼을 눌러 <strong>"설치"</strong>를 클릭해요.</li>
              <li>독립된 앱 창으로 깔끔하게 공부할 수 있어요!</li>
            </ol>
          </div>
        </div>
      `;
    }

    modal.classList.remove('hidden');
  }

  _handleInitialHash() {
    const hash = location.hash || '';
    if (hash === '#daily') {
      this.startDailyMission();
      return;
    }
    if (hash.startsWith('#subject-')) {
      const sid = hash.replace('#subject-', '');
      if (findSubject(sid)) {
        this.navigateSubject(sid);
        return;
      }
    }
    this.navigateHome();
  }

  navigateHome() {
    this.state = { view: 'home', subjectId: null, unitId: null, dailyUnit: null };
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navigateSubject(subjectId) {
    this.state = { view: 'subject', subjectId, unitId: null, dailyUnit: null };
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navigateActivity(unitId) {
    this.state = { view: 'activity', subjectId: this.state.subjectId, unitId, dailyUnit: null };
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  startDailyMission() {
    const daily = buildDailyMission();
    this.state = { view: 'activity', subjectId: null, unitId: 'daily-mission', dailyUnit: daily };
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navigateStickers() {
    this.state = { view: 'stickers', subjectId: null, unitId: null, dailyUnit: null };
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  _recordSolvedQuestion(unitId, origIdx) {
    if (!unitId || unitId === 'daily-mission' || origIdx < 0) return;
    if (!Array.isArray(this.progress.solvedByUnit[unitId])) {
      this.progress.solvedByUnit[unitId] = [];
    }
    if (!this.progress.solvedByUnit[unitId].includes(origIdx)) {
      this.progress.solvedByUnit[unitId].push(origIdx);
      this._saveProgress();
    }
  }

  _recordCompletion({ unitId, stars, sticker }) {
    const prev = Number(this.progress.starsByUnit[unitId] || 0);
    if (stars > prev) {
      this.progress.starsByUnit[unitId] = stars;
    }
    if (sticker && !this.progress.stickers.includes(sticker.id)) {
      this.progress.stickers.push(sticker.id);
    }
    if (unitId === 'daily-mission') {
      const today = this._todayKey();
      if (!this.progress.dailyCompletedDates.includes(today)) {
        this.progress.dailyCompletedDates.push(today);
      }
    }
    this._saveProgress();
  }

  render() {
    sound.stopSpeak();
    if (this.state.view === 'home') return this._renderHome();
    if (this.state.view === 'subject') return this._renderSubject();
    if (this.state.view === 'activity') return this._renderActivity();
    if (this.state.view === 'stickers') return this._renderStickers();
  }

  _renderHome() {
    const totalUnits = SUBJECTS.reduce((acc, s) => acc + s.units.length, 0);
    const doneUnits = SUBJECTS.reduce(
      (acc, s) => acc + s.units.filter((u) => (this.progress.starsByUnit[u.id] || 0) > 0).length,
      0
    );
    const totalQuestions = getTotalQuestionCount();
    const solvedQuestions = this._getTotalSolvedQuestions();
    const todayDone = this.progress.dailyCompletedDates.includes(this._todayKey());

    this.mainEl.innerHTML = `
      <section class="hero-card">
        <div class="hero-left">
          <div class="hero-pill">🌱 2022 개정 교육과정 · 1학년 1학기 전 교과 (${totalQuestions}문항 + 무한 수학 + 체험 놀이터)</div>
          <h1>안녕, 멋진 1학년! 오늘 어떤 공부를 해 볼까요?</h1>
          <p class="hero-desc">
            국어, 수학, 통합교과(학교·사람들·우리나라·탐험)와 즐거운 생활까지 1학기 내내 넉넉하게 배워요!
          </p>
          <div class="hero-actions">
            <button type="button" class="btn-hero-primary" id="btnStartDaily">
              🌟 오늘의 5분 종합 미션 ${todayDone ? '(완료! 또 도전)' : '시작하기'}
            </button>
            <button type="button" class="btn-hero-secondary" id="btnOpenStickersHero">
              🏅 칭찬 스티커 도감 (${this.progress.stickers.length}/${ALL_STICKERS.length})
            </button>
          </div>
        </div>
        <div class="hero-stats">
          <div class="stat-box">
            <span class="stat-num">${solvedQuestions}/${totalQuestions}</span>
            <span class="stat-label">정복한 문제</span>
          </div>
          <div class="stat-box">
            <span class="stat-num">${doneUnits}/${totalUnits}</span>
            <span class="stat-label">완료한 단원</span>
          </div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-head">
          <h2>📚 1학년 1학기 교과서 전체 보기</h2>
          <span class="section-hint">배우고 싶은 교과를 눌러 보세요!</span>
        </div>

        <div class="subject-grid">
          ${SUBJECTS.map((s) => {
            const cleared = s.units.filter((u) => (this.progress.starsByUnit[u.id] || 0) > 0).length;
            const stars = s.units.reduce((acc, u) => acc + (this.progress.starsByUnit[u.id] || 0), 0);
            const maxStars = s.units.length * 3;
            const qTotal = s.units.reduce((acc, u) => acc + (u.questions?.length || 0), 0);
            const qSolved = s.units.reduce(
              (acc, u) => acc + (this.progress.solvedByUnit[u.id]?.length || 0),
              0
            );
            return `
              <button type="button" class="subject-card" data-subject="${s.id}"
                style="--card-accent:${s.color}; --card-soft:${s.softBg}; --card-border:${s.border};">
                <div class="subject-top">
                  <div class="subject-icon">${s.icon}</div>
                  <span class="subject-book">${escapeHtml(s.bookBadge)}</span>
                </div>
                <div class="subject-title">${escapeHtml(s.title)}</div>
                <div class="subject-sub">${escapeHtml(s.subtitle)}</div>
                <div class="subject-tags">
                  ${s.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}
                </div>
                <div class="subject-foot">
                  <span>단원 ${cleared}/${s.units.length}${qTotal > 0 ? ` · ${qSolved}/${qTotal}문항` : ''}</span>
                  <span>⭐ ${stars}/${maxStars}</span>
                </div>
              </button>`;
          }).join('')}
        </div>
      </section>
    `;

    this.mainEl.querySelector('#btnStartDaily').addEventListener('click', () => {
      sound.playTap();
      this.startDailyMission();
    });

    this.mainEl.querySelector('#btnOpenStickersHero').addEventListener('click', () => {
      sound.playTap();
      this.navigateStickers();
    });

    this.mainEl.querySelectorAll('[data-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playTap();
        this.navigateSubject(btn.dataset.subject);
      });
    });
  }

  _renderSubject() {
    const subject = findSubject(this.state.subjectId);
    if (!subject) return this.navigateHome();

    this.mainEl.innerHTML = `
      <div class="subpage-nav">
        <button type="button" class="btn-back" id="btnBackHome">⬅️ 교과 목록으로</button>
      </div>

      <section class="subject-banner" style="--card-accent:${subject.color}; --card-soft:${subject.softBg}; --card-border:${subject.border};">
        <div class="subject-banner-icon">${subject.icon}</div>
        <div>
          <div class="mini-pill">${escapeHtml(subject.bookBadge)}</div>
          <h1>${escapeHtml(subject.title)} 학습하기</h1>
          <p>${escapeHtml(subject.subtitle)}</p>
        </div>
      </section>

      <div class="unit-list">
        ${subject.units
          .map((u, i) => {
            const stars = this.progress.starsByUnit[u.id] || 0;
            const solvedCnt = this.progress.solvedByUnit[u.id]?.length || 0;
            const totalCnt = u.questions?.length || 0;
            const hasInf = typeof u.generateQuestions === 'function';
            const modeLabel =
              u.mode === 'quiz'
                ? `정복 ${solvedCnt}/${totalCnt}문항${hasInf ? ' · ♾️무한연습' : ''}`
                : u.mode === 'hangul-lab'
                ? '낱말 미션 20개'
                : u.mode === 'writing-board'
                ? '따라 쓰기 54자'
                : u.mode === 'coding-maze'
                ? '코딩 퍼즐 10단계'
                : u.mode === 'xylophone'
                ? '동요 6곡 + 자유연주'
                : '도안 4종 + 자유그림';
            return `
              <button type="button" class="unit-card" data-unit="${u.id}" style="--accent:${subject.color}">
                <div class="unit-left">
                  <div class="unit-sticker-badge">${u.sticker ? u.sticker.emoji : i + 1}</div>
                  <div>
                    <div class="unit-meta">
                      <span class="unit-tag">${escapeHtml(u.curriculumTag)}</span>
                      <span class="unit-mode">${escapeHtml(modeLabel)}</span>
                    </div>
                    <div class="unit-title">${escapeHtml(u.title)}</div>
                    <div class="unit-desc">${escapeHtml(u.desc)}</div>
                  </div>
                </div>
                <div class="unit-right">
                  <div class="unit-stars">${stars > 0 ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '도전하기 ➡️'}</div>
                </div>
              </button>`;
          })
          .join('')}
      </div>
    `;

    this.mainEl.querySelector('#btnBackHome').addEventListener('click', () => {
      sound.playTap();
      this.navigateHome();
    });

    this.mainEl.querySelectorAll('[data-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playTap();
        this.navigateActivity(btn.dataset.unit);
      });
    });
  }

  _renderActivity() {
    let unit = null;
    let subject = null;
    let color = '#f59e0b';

    if (this.state.unitId === 'daily-mission' && this.state.dailyUnit) {
      unit = this.state.dailyUnit;
      color = '#f59e0b';
    } else {
      const found = findUnit(this.state.unitId);
      if (!found) return this.navigateHome();
      subject = found.subject;
      unit = found.unit;
      color = subject.color;
    }

    this.mainEl.innerHTML = `
      <div class="subpage-nav">
        <button type="button" class="btn-back" id="btnBackFromActivity">
          ⬅️ ${subject ? `${escapeHtml(subject.title)} 단원으로` : '홈으로'}
        </button>
        <div class="activity-crumb">${escapeHtml(unit.curriculumTag)} · <strong>${escapeHtml(unit.title)}</strong></div>
      </div>
      <div id="activityMount"></div>
    `;

    const goBack = () => {
      sound.stopSpeak();
      if (subject) this.navigateSubject(subject.id);
      else this.navigateHome();
    };

    this.mainEl.querySelector('#btnBackFromActivity').addEventListener('click', () => {
      sound.playTap();
      goBack();
    });

    const mount = this.mainEl.querySelector('#activityMount');
    const commonProps = {
      unit,
      color,
      solvedIndices: this.progress.solvedByUnit[unit.id] || [],
      onSolveQuestion: (uid, qIdx) => this._recordSolvedQuestion(uid, qIdx),
      onComplete: (result) => this._recordCompletion(result),
      onBack: goBack,
    };

    if (unit.mode === 'quiz') renderQuizActivity(mount, commonProps);
    else if (unit.mode === 'hangul-lab') renderHangulLab(mount, commonProps);
    else if (unit.mode === 'writing-board') renderWritingBoard(mount, commonProps);
    else if (unit.mode === 'coding-maze') renderCodingMaze(mount, commonProps);
    else if (unit.mode === 'xylophone') renderXylophone(mount, commonProps);
    else if (unit.mode === 'drawing-pad') renderDrawingPad(mount, commonProps);
  }

  _renderStickers() {
    const owned = new Set(this.progress.stickers);
    this.mainEl.innerHTML = `
      <div class="subpage-nav">
        <button type="button" class="btn-back" id="btnBackStickers">⬅️ 홈으로</button>
      </div>

      <section class="subject-banner" style="--card-accent:#f59e0b; --card-soft:#fffbeb; --card-border:#fde68a;">
        <div class="subject-banner-icon">🏅</div>
        <div>
          <div class="mini-pill">칭찬 스티커판</div>
          <h1>나의 스티커 도감 (${owned.size} / ${ALL_STICKERS.length})</h1>
          <p>각 단원을 완료하면 반짝반짝 귀여운 칭찬 스티커가 채워져요!</p>
        </div>
      </section>

      <div class="sticker-grid">
        ${ALL_STICKERS.map((st) => {
          const has = owned.has(st.id);
          return `
            <div class="sticker-slot ${has ? 'is-owned' : 'is-locked'}" style="--accent:${st.color}">
              <div class="sticker-slot-emoji">${has ? st.emoji : '❓'}</div>
              <div class="sticker-slot-name">${has ? escapeHtml(st.name) : '아직 잠겨 있어요'}</div>
              <div class="sticker-slot-sub">${escapeHtml(st.subjectTitle)}</div>
            </div>`;
        }).join('')}
      </div>
    `;

    this.mainEl.querySelector('#btnBackStickers').addEventListener('click', () => {
      sound.playTap();
      this.navigateHome();
    });
  }
}

new SchoolApp();
