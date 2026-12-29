/**
 * 새싹학교 1-1 — 교과별 인터랙티브 학습 모듈
 * 1. 시각 퀴즈 엔진 (SVG 도형·수 블록·태극기·비교·음성 읽기)
 * 2. 국어 글자 조합 연구소 (자음+모음 합체 & 낱말 미션)
 * 3. 국어 한글 따라 쓰기 칠판 (Pointer Canvas)
 * 4. 탐험 언플러그드 코딩 길찾기 (5단계 퍼즐)
 * 5. 즐거운 생활 무지개 실로폰 & 1학년 동요 연주
 * 6. 즐거운 생활 새싹 도화지 (그림·도장·저장)
 */

import { sound } from './sound.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ============================================================================
 * Visual Renderer for Quiz Cards (SVG & Manipulatives)
 * ========================================================================== */
function renderVisual(v) {
  if (!v) return '';

  switch (v.type) {
    case 'big-char':
      return `
        <div class="viz-box viz-big-char">
          <div class="big-glyph">${escapeHtml(v.char)}</div>
          ${v.hint ? `<div class="viz-caption">${escapeHtml(v.hint)}</div>` : ''}
        </div>
      `;

    case 'emoji-card':
      return `
        <div class="viz-box viz-emoji-card">
          <div class="big-emoji" aria-hidden="true">${v.emoji}</div>
          ${v.label ? `<div class="viz-caption">${escapeHtml(v.label)}</div>` : ''}
        </div>
      `;

    case 'count-items': {
      const items =
        v.count === 0
          ? `<div class="empty-plate">🍽️ <span class="viz-caption">(접시가 텅 비어 있어요)</span></div>`
          : `<div class="count-grid">${Array.from({ length: v.count }, () => `<span class="count-item">${v.emoji}</span>`).join('')}</div>`;
      return `<div class="viz-box">${items}</div>`;
    }

    case 'ordinal-row':
      return `
        <div class="viz-box">
          <div class="ordinal-dir">⬅️ 왼쪽부터 차례대로!</div>
          <div class="ordinal-row">
            ${v.items
              .map(
                (em, i) => `
              <div class="ordinal-cell ${i === v.targetIndex ? 'is-target' : ''}">
                <span class="ordinal-emoji">${em}</span>
                <span class="ordinal-num">${i + 1}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      `;

    case 'shape-3d': {
      let svg = '';
      if (v.shape === 'box') {
        svg = `
          <svg viewBox="0 0 180 140" class="shape-svg" aria-label="상자 모양">
            <polygon points="45,45 115,45 140,25 70,25" fill="#93c5fd" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/>
            <polygon points="45,45 115,45 115,115 45,115" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/>
            <polygon points="115,45 140,25 140,95 115,115" fill="#3b82f6" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/>
          </svg>`;
      } else if (v.shape === 'cylinder') {
        svg = `
          <svg viewBox="0 0 180 140" class="shape-svg" aria-label="둥근기둥 모양">
            <path d="M52,38 L52,106 A38,14 0 0,0 128,106 L128,38 Z" fill="#34d399" stroke="#047857" stroke-width="3"/>
            <ellipse cx="90" cy="38" rx="38" ry="14" fill="#6ee7b7" stroke="#047857" stroke-width="3"/>
          </svg>`;
      } else {
        svg = `
          <svg viewBox="0 0 180 140" class="shape-svg" aria-label="공 모양">
            <defs>
              <radialGradient id="ballGrad" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stop-color="#fde68a"/>
                <stop offset="55%" stop-color="#f59e0b"/>
                <stop offset="100%" stop-color="#b45309"/>
              </radialGradient>
            </defs>
            <circle cx="90" cy="70" r="46" fill="url(#ballGrad)" stroke="#92400e" stroke-width="3"/>
            <ellipse cx="74" cy="52" rx="12" ry="7" fill="rgba(255,255,255,0.45)" transform="rotate(-28 74 52)"/>
          </svg>`;
      }
      return `<div class="viz-box">${svg}</div>`;
    }

    case 'number-bond':
      return `
        <div class="viz-box">
          <svg viewBox="0 0 220 140" class="bond-svg" aria-label="모으기와 가르기">
            <line x1="110" y1="36" x2="62" y2="102" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
            <line x1="110" y1="36" x2="158" y2="102" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
            <circle cx="110" cy="34" r="26" fill="${v.total === '?' ? '#fef08a' : '#dbeafe'}" stroke="#3b82f6" stroke-width="3.5"/>
            <text x="110" y="43" text-anchor="middle" font-size="24" font-weight="800" fill="#1e3a8a">${escapeHtml(v.total)}</text>
            <circle cx="62" cy="104" r="24" fill="#dcfce7" stroke="#10b981" stroke-width="3.5"/>
            <text x="62" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#065f46">${escapeHtml(v.left)}</text>
            <circle cx="158" cy="104" r="24" fill="${v.right === '?' ? '#fef08a' : '#fee2e2'}" stroke="#f59e0b" stroke-width="3.5"/>
            <text x="158" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#92400e">${escapeHtml(v.right)}</text>
          </svg>
        </div>
      `;

    case 'math-add':
      return `
        <div class="viz-box math-op-box">
          <div class="math-group">${Array.from({ length: v.a }, () => `<span>${v.emoji}</span>`).join('')}</div>
          <div class="math-symbol">+</div>
          <div class="math-group">${v.b === 0 ? '<span class="zero-tag">0</span>' : Array.from({ length: v.b }, () => `<span>${v.emoji}</span>`).join('')}</div>
        </div>
      `;

    case 'math-sub':
      return `
        <div class="viz-box math-op-box">
          <div class="math-group">
            ${Array.from({ length: v.total }, (_, idx) => {
              const crossed = idx >= v.total - v.remove;
              return `<span class="sub-item ${crossed ? 'is-crossed' : ''}">${v.emoji}</span>`;
            }).join('')}
          </div>
          <div class="viz-caption">${v.total}개 중 ${v.remove}개가 줄어들었어요!</div>
        </div>
      `;

    case 'compare-length':
      return `
        <div class="viz-box compare-len-box">
          ${v.items
            .map(
              (it) => `
            <div class="len-row">
              <div class="len-label">${escapeHtml(it.label)}</div>
              <div class="len-track">
                <div class="len-bar" style="width:${it.pct}%; background:${it.color};"></div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      `;

    case 'compare-weight': {
      const tilt = v.heavySide === 'left' ? -11 : 11;
      const leftText = v.heavySide === 'left' ? v.heavy : v.light;
      const rightText = v.heavySide === 'left' ? v.light : v.heavy;
      return `
        <div class="viz-box">
          <svg viewBox="0 0 280 130" class="seesaw-svg" aria-label="시소 무게 비교">
            <polygon points="140,86 118,122 162,122" fill="#94a3b8"/>
            <g transform="rotate(${tilt} 140 86)">
              <rect x="26" y="80" width="228" height="12" rx="6" fill="#f59e0b"/>
              <text x="64" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#1e293b">${escapeHtml(leftText)}</text>
              <text x="216" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#1e293b">${escapeHtml(rightText)}</text>
            </g>
          </svg>
        </div>
      `;
    }

    case 'compare-area':
      return `
        <div class="viz-box area-viz">
          <div class="area-big">
            <span>${escapeHtml(v.aLabel)}</span>
            <div class="area-small">${escapeHtml(v.bLabel)}</div>
          </div>
        </div>
      `;

    case 'compare-volume':
      return `
        <div class="viz-box vol-viz">
          <div class="vol-item vol-big"><span>${v.aEmoji}</span><small>${escapeHtml(v.aLabel)}</small></div>
          <div class="vol-vs">VS</div>
          <div class="vol-item vol-small"><span>${v.bEmoji}</span><small>${escapeHtml(v.bLabel)}</small></div>
        </div>
      `;

    case 'base10':
      return `
        <div class="viz-box base10-box">
          <div class="base10-section">
            <div class="base10-rods">
              ${Array.from({ length: v.tens }, () => `<div class="ten-rod" title="10개 묶음"><span>10</span></div>`).join('')}
            </div>
            <div class="viz-caption">10개씩 묶음 ${v.tens}개</div>
          </div>
          <div class="base10-section">
            <div class="base10-ones">
              ${
                v.ones === 0
                  ? '<span class="zero-tag">낱개 없음</span>'
                  : Array.from({ length: v.ones }, () => `<div class="one-cube"></div>`).join('')
              }
            </div>
            <div class="viz-caption">낱개 ${v.ones}개</div>
          </div>
        </div>
      `;

    case 'taegeukgi':
      return `
        <div class="viz-box">
          <svg viewBox="0 0 240 160" class="flag-svg" aria-label="태극기">
            <rect x="2" y="2" width="236" height="156" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
            <!-- Taegeuk -->
            <g transform="translate(120,80) rotate(-33.7)">
              <circle r="36" fill="#0047a0"/>
              <path d="M-36,0 A36,36 0 0,1 36,0 A18,18 0 0,1 0,0 A18,18 0 0,0 -36,0 Z" fill="#cd2e3a"/>
            </g>
            <!-- Geon (top-left, 3 solid) -->
            <g transform="translate(54,40) rotate(-33.7)" fill="#111827">
              <rect x="-18" y="-12" width="36" height="5" rx="1"/>
              <rect x="-18" y="-3" width="36" height="5" rx="1"/>
              <rect x="-18" y="6" width="36" height="5" rx="1"/>
            </g>
            <!-- Gon (bottom-right, 3 broken) -->
            <g transform="translate(186,120) rotate(-33.7)" fill="#111827">
              <rect x="-18" y="-12" width="16" height="5" rx="1"/><rect x="2" y="-12" width="16" height="5" rx="1"/>
              <rect x="-18" y="-3" width="16" height="5" rx="1"/><rect x="2" y="-3" width="16" height="5" rx="1"/>
              <rect x="-18" y="6" width="16" height="5" rx="1"/><rect x="2" y="6" width="16" height="5" rx="1"/>
            </g>
            <!-- Gam (top-right, broken-solid-broken) -->
            <g transform="translate(186,40) rotate(33.7)" fill="#111827">
              <rect x="-18" y="-12" width="16" height="5" rx="1"/><rect x="2" y="-12" width="16" height="5" rx="1"/>
              <rect x="-18" y="-3" width="36" height="5" rx="1"/>
              <rect x="-18" y="6" width="16" height="5" rx="1"/><rect x="2" y="6" width="16" height="5" rx="1"/>
            </g>
            <!-- Ri (bottom-left, solid-broken-solid) -->
            <g transform="translate(54,120) rotate(33.7)" fill="#111827">
              <rect x="-18" y="-12" width="36" height="5" rx="1"/>
              <rect x="-18" y="-3" width="16" height="5" rx="1"/><rect x="2" y="-3" width="16" height="5" rx="1"/>
              <rect x="-18" y="6" width="36" height="5" rx="1"/>
            </g>
          </svg>
        </div>
      `;

    default:
      return '';
  }
}

/* ============================================================================
 * 1. Quiz Engine
 * ========================================================================== */
export function renderQuizActivity(container, { unit, color, onComplete, onBack }) {
  const questions = unit.questions || [];
  let idx = 0;
  let firstTryCorrect = 0;
  let hadWrongThisQ = false;
  let locked = false;

  function renderQuestion() {
    const q = questions[idx];
    hadWrongThisQ = false;
    locked = false;

    const pct = Math.round((idx / questions.length) * 100);
    container.innerHTML = `
      <div class="activity-card" style="--accent:${color}">
        <div class="quiz-progress-wrap">
          <div class="quiz-progress-meta">
            <span>${q.subjectBadge ? `<span class="mini-pill">${escapeHtml(q.subjectBadge)}</span> ` : ''}문제 <strong>${idx + 1}</strong> / ${questions.length}</span>
            <button type="button" class="btn-speak" id="btnSpeakQ">🔊 소리 듣기</button>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>

        ${renderVisual(q.visual)}

        <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>

        <div class="choice-grid">
          ${q.choices
            .map(
              (c, i) => `
            <button type="button" class="choice-btn" data-choice="${i}">
              <span class="choice-num">${i + 1}</span>
              <span class="choice-text">${escapeHtml(c)}</span>
            </button>`
            )
            .join('')}
        </div>

        <div class="feedback-box hidden" id="feedbackBox"></div>
      </div>
    `;

    const speakBtn = container.querySelector('#btnSpeakQ');
    speakBtn.addEventListener('click', () => {
      sound.playTap();
      sound.speak(q.prompt, { force: true });
    });

    sound.speak(q.prompt);

    const feedbackEl = container.querySelector('#feedbackBox');
    const btns = [...container.querySelectorAll('.choice-btn')];

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const picked = Number(btn.dataset.choice);

        if (picked === q.answer) {
          locked = true;
          if (!hadWrongThisQ) firstTryCorrect += 1;
          btn.classList.add('is-correct');
          sound.playCorrect();
          sound.speak(`정답이에요! ${q.explain}`, { rate: 0.96 });

          feedbackEl.className = 'feedback-box is-good';
          feedbackEl.innerHTML = `
            <div class="fb-text"><strong>🎉 참 잘했어요!</strong> ${escapeHtml(q.explain)}</div>
            <button type="button" class="btn-primary" id="btnNextQ">
              ${idx + 1 < questions.length ? '다음 문제 ➡️' : '결과 보기 🏆'}
            </button>
          `;
          feedbackEl.querySelector('#btnNextQ').addEventListener('click', () => {
            sound.playTap();
            idx += 1;
            if (idx < questions.length) {
              renderQuestion();
            } else {
              renderSummary();
            }
          });
        } else {
          hadWrongThisQ = true;
          btn.classList.add('is-wrong');
          btn.disabled = true;
          sound.playWrong();
          sound.speak('아쉬워요! 다시 한번 생각해 볼까요?', { rate: 0.98 });
          feedbackEl.className = 'feedback-box is-retry';
          feedbackEl.innerHTML = `<div class="fb-text">💡 괜찮아요! 다른 보기를 한 번 더 골라 볼까요?</div>`;
        }
      });
    });
  }

  function renderSummary() {
    const ratio = questions.length > 0 ? firstTryCorrect / questions.length : 1;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
    sound.playFanfare();
    sound.speak(`우와! ${unit.title}을 완료했어요! 별 ${stars}개를 받았어요!`);
    onComplete({ unitId: unit.id, stars, sticker: unit.sticker });

    container.innerHTML = `
      <div class="activity-card summary-card" style="--accent:${color}">
        <div class="summary-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <h3 class="summary-title">참 잘했어요! 학습 완료!</h3>
        <p class="summary-sub">${escapeHtml(unit.title)} — 첫 시도 정답 ${firstTryCorrect} / ${questions.length}문제</p>
        ${
          unit.sticker
            ? `<div class="sticker-earned">
                <span class="sticker-emoji">${unit.sticker.emoji}</span>
                <div>
                  <div class="sticker-badge-label">칭찬 스티커 획득!</div>
                  <strong>${escapeHtml(unit.sticker.name)}</strong>
                </div>
              </div>`
            : ''
        }
        <div class="summary-actions">
          <button type="button" class="btn-secondary" id="btnRetryUnit">🔄 한 번 더 풀기</button>
          <button type="button" class="btn-primary" id="btnDoneUnit">📚 목록으로 돌아가기</button>
        </div>
      </div>
    `;

    container.querySelector('#btnRetryUnit').addEventListener('click', () => {
      sound.playTap();
      idx = 0;
      firstTryCorrect = 0;
      renderQuestion();
    });
    container.querySelector('#btnDoneUnit').addEventListener('click', () => {
      sound.playTap();
      onBack();
    });
  }

  renderQuestion();
}

/* ============================================================================
 * 2. 국어 1-1: 글자를 만들어요 (자음 + 모음 조합 연구소 & 낱말 미션)
 * ========================================================================== */
const CHO_LIST = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const CHO_UNICODE_IDX = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18];
const JUNG_LIST = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];
const JUNG_UNICODE_IDX = [0, 2, 4, 6, 8, 12, 13, 17, 18, 20];

const WORD_MISSIONS = [
  { word: '나무', emoji: '🌳', hint: 'ㄴ+ㅏ, ㅁ+ㅜ' },
  { word: '모자', emoji: '🧢', hint: 'ㅁ+ㅗ, ㅈ+ㅏ' },
  { word: '바다', emoji: '🌊', hint: 'ㅂ+ㅏ, ㄷ+ㅏ' },
  { word: '사자', emoji: '🦁', hint: 'ㅅ+ㅏ, ㅈ+ㅏ' },
  { word: '오리', emoji: '🦆', hint: 'ㅇ+ㅗ, ㄹ+ㅣ' },
  { word: '하마', emoji: '🦛', hint: 'ㅎ+ㅏ, ㅁ+ㅏ' },
];

function combineHangul(choIdx, jungIdx) {
  const code = 0xac00 + CHO_UNICODE_IDX[choIdx] * 21 * 28 + JUNG_UNICODE_IDX[jungIdx] * 28;
  return String.fromCharCode(code);
}

export function renderHangulLab(container, { unit, color, onComplete }) {
  let selCho = 0;
  let selJung = 0;
  let missionIdx = 0;
  let builtChars = [];
  let completedCount = 0;

  function render() {
    const currentSyllable = combineHangul(selCho, selJung);
    const mission = WORD_MISSIONS[missionIdx];

    container.innerHTML = `
      <div class="activity-card" style="--accent:${color}">
        <div class="lab-mission-bar">
          <div class="lab-mission-info">
            <span class="lab-mission-emoji">${mission.emoji}</span>
            <div>
              <div class="mini-pill">낱말 미션 ${missionIdx + 1} / ${WORD_MISSIONS.length}</div>
              <div class="lab-mission-target">
                목표 낱말: <strong>${mission.word}</strong>
                <span class="lab-built">(${builtChars.join('') || '글자를 만들어 넣어 봐요'})</span>
              </div>
            </div>
          </div>
          <button type="button" class="btn-speak" id="btnSpeakMission">🔊 ${mission.word} 듣기</button>
        </div>

        <div class="hangul-stage">
          <div class="hangul-eq">
            <span class="tile-cho">${CHO_LIST[selCho]}</span>
            <span class="tile-plus">+</span>
            <span class="tile-jung">${JUNG_LIST[selJung]}</span>
            <span class="tile-plus">=</span>
            <button type="button" class="tile-result" id="btnPlaySyllable" title="눌러서 소리 듣기">
              ${currentSyllable}
            </button>
          </div>
          <div class="hangul-stage-actions">
            <button type="button" class="btn-secondary" id="btnSaySyllable">🔊 "${currentSyllable}" 소리 듣기</button>
            <button type="button" class="btn-primary" id="btnPutSyllable">✨ "${currentSyllable}" 글자 넣기</button>
          </div>
        </div>

        <div class="picker-section">
          <div class="picker-title">1. 자음자 고르기</div>
          <div class="char-grid">
            ${CHO_LIST.map(
              (ch, i) => `
              <button type="button" class="char-chip chip-cho ${i === selCho ? 'is-active' : ''}" data-cho="${i}">${ch}</button>`
            ).join('')}
          </div>
        </div>

        <div class="picker-section">
          <div class="picker-title">2. 모음자 고르기</div>
          <div class="char-grid">
            ${JUNG_LIST.map(
              (ch, i) => `
              <button type="button" class="char-chip chip-jung ${i === selJung ? 'is-active' : ''}" data-jung="${i}">${ch}</button>`
            ).join('')}
          </div>
        </div>

        <div class="feedback-box ${completedCount > 0 ? 'is-good' : 'hidden'}" id="labFeedback">
          ${completedCount > 0 ? `🎉 지금까지 ${completedCount}개의 낱말을 완성했어요!` : ''}
        </div>
      </div>
    `;

    container.querySelector('#btnSpeakMission').addEventListener('click', () => {
      sound.playTap();
      sound.speak(mission.word, { force: true });
    });

    const playCurrent = () => {
      sound.playTap();
      sound.speak(currentSyllable, { force: true });
    };
    container.querySelector('#btnPlaySyllable').addEventListener('click', playCurrent);
    container.querySelector('#btnSaySyllable').addEventListener('click', playCurrent);

    container.querySelectorAll('[data-cho]').forEach((b) =>
      b.addEventListener('click', () => {
        selCho = Number(b.dataset.cho);
        const s = combineHangul(selCho, selJung);
        sound.playTap();
        sound.speak(s, { force: true });
        render();
      })
    );

    container.querySelectorAll('[data-jung]').forEach((b) =>
      b.addEventListener('click', () => {
        selJung = Number(b.dataset.jung);
        const s = combineHangul(selCho, selJung);
        sound.playTap();
        sound.speak(s, { force: true });
        render();
      })
    );

    container.querySelector('#btnPutSyllable').addEventListener('click', () => {
      const targetChar = mission.word[builtChars.length];
      if (currentSyllable === targetChar) {
        builtChars.push(currentSyllable);
        sound.playCorrect();
        if (builtChars.length === mission.word.length) {
          completedCount += 1;
          sound.playFanfare();
          sound.speak(`와! ${mission.word}를 완성했어요!`, { force: true });
          if (completedCount >= 3) {
            onComplete({ unitId: unit.id, stars: 3, sticker: unit.sticker });
          }
          setTimeout(() => {
            missionIdx = (missionIdx + 1) % WORD_MISSIONS.length;
            builtChars = [];
            render();
          }, 950);
          render();
        } else {
          sound.speak(`${currentSyllable}! 다음 글자도 만들어 볼까요?`, { force: true });
          render();
        }
      } else {
        sound.playWrong();
        const fb = container.querySelector('#labFeedback');
        fb.className = 'feedback-box is-retry';
        fb.textContent = `💡 힌트! "${mission.word}"의 ${builtChars.length + 1}번째 글자는 "${targetChar}"예요. (${mission.hint})`;
        sound.speak(`힌트! ${targetChar} 글자를 만들어 보세요.`, { force: true });
      }
    });
  }

  render();
}

/* ============================================================================
 * 3. 국어 1-1: 한글 따라 쓰기 칠판 (Pointer Canvas)
 * ========================================================================== */
const WRITE_SAMPLES = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅅ', '가', '나', '나무', '바다', '학교'];

export function renderWritingBoard(container, { unit, color, onComplete }) {
  let activeSample = WRITE_SAMPLES[0];
  let brushColor = '#1e293b';
  let practiced = new Set();

  container.innerHTML = `
    <div class="activity-card" style="--accent:${color}">
      <div class="board-toolbar">
        <div class="sample-strip" id="writeSamples">
          ${WRITE_SAMPLES.map(
            (s, i) => `<button type="button" class="sample-btn ${i === 0 ? 'is-active' : ''}" data-sample="${s}">${s}</button>`
          ).join('')}
        </div>
      </div>

      <div class="writing-canvas-wrap">
        <canvas id="writeCanvas" width="600" height="360"></canvas>
      </div>

      <div class="board-controls">
        <div class="color-dots">
          ${['#1e293b', '#ef4444', '#2563eb', '#10b981', '#9333ea']
            .map(
              (c, i) =>
                `<button type="button" class="color-dot ${i === 0 ? 'is-active' : ''}" data-color="${c}" style="background:${c}" aria-label="색상 선택"></button>`
            )
            .join('')}
        </div>
        <div class="board-btns">
          <button type="button" class="btn-secondary" id="btnSpeakWrite">🔊 소리 듣기</button>
          <button type="button" class="btn-secondary" id="btnClearWrite">🧹 지우기</button>
          <button type="button" class="btn-primary" id="btnFinishWrite">⭐ 다 썼어요!</button>
        </div>
      </div>
      <div class="feedback-box hidden" id="writeFeedback"></div>
    </div>
  `;

  const canvas = container.querySelector('#writeCanvas');
  const ctx = canvas.getContext('2d');
  let drawing = false;
  let strokeDrawn = false;

  function drawGuide() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Notebook grid lines
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Faint letter guide
    const fontSize = activeSample.length > 1 ? 180 : 240;
    ctx.font = `800 ${fontSize}px "Nanum Gothic", "Malgun Gothic", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.fillText(activeSample, canvas.width / 2, canvas.height / 2 + 8);
    ctx.restore();
    strokeDrawn = false;
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing = true;
    strokeDrawn = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = brushColor;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });

  const endDraw = () => {
    drawing = false;
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  container.querySelectorAll('.sample-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.sample-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeSample = btn.dataset.sample;
      sound.playTap();
      sound.speak(activeSample, { force: true });
      drawGuide();
    });
  });

  container.querySelectorAll('.color-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      container.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('is-active'));
      dot.classList.add('is-active');
      brushColor = dot.dataset.color;
      sound.playTap();
    });
  });

  container.querySelector('#btnSpeakWrite').addEventListener('click', () => {
    sound.playTap();
    sound.speak(activeSample, { force: true });
  });

  container.querySelector('#btnClearWrite').addEventListener('click', () => {
    sound.playTap();
    drawGuide();
  });

  container.querySelector('#btnFinishWrite').addEventListener('click', () => {
    const fb = container.querySelector('#writeFeedback');
    if (!strokeDrawn) {
      sound.playWrong();
      fb.className = 'feedback-box is-retry';
      fb.textContent = '✏️ 먼저 칠판 위에 글자를 따라 써 보세요!';
      return;
    }
    practiced.add(activeSample);
    sound.playCorrect();
    fb.className = 'feedback-box is-good';
    fb.textContent = `🎉 "${activeSample}" 정말 또박또박 잘 썼어요! (${practiced.size}개 글자 연습 완료!)`;
    sound.speak(`${activeSample} 정말 잘 썼어요!`, { force: true });
    onComplete({ unitId: unit.id, stars: Math.min(3, practiced.size), sticker: unit.sticker });
  });

  drawGuide();
}

/* ============================================================================
 * 4. 탐험 1-1: 언플러그드 코딩 길찾기 (5단계 퍼즐)
 * ========================================================================== */
const MAZE_LEVELS = [
  {
    name: '1단계 · 학교 가는 길',
    size: 4,
    start: [3, 0],
    goal: [3, 3],
    rocks: [[1, 1], [1, 2]],
    goalEmoji: '🏫',
  },
  {
    name: '2단계 · 돌멩이 피해 가기',
    size: 4,
    start: [3, 0],
    goal: [0, 3],
    rocks: [[2, 0], [2, 1], [1, 2]],
    goalEmoji: '⭐',
  },
  {
    name: '3단계 · 꽃밭 지나가기',
    size: 4,
    start: [0, 0],
    goal: [3, 3],
    rocks: [[0, 2], [1, 1], [2, 2], [3, 1]],
    goalEmoji: '🌸',
  },
  {
    name: '4단계 · 연못 돌아가기',
    size: 5,
    start: [4, 0],
    goal: [0, 4],
    rocks: [[3, 1], [2, 1], [2, 2], [1, 3], [3, 3]],
    goalEmoji: '🏆',
  },
  {
    name: '5단계 · 우주 보물 탐험',
    size: 5,
    start: [4, 2],
    goal: [0, 2],
    rocks: [[3, 2], [2, 1], [2, 2], [2, 3], [1, 1]],
    goalEmoji: '🚀',
  },
];

const DIRS = {
  U: { dr: -1, dc: 0, icon: '⬆️', label: '위' },
  D: { dr: 1, dc: 0, icon: '⬇️', label: '아래' },
  L: { dr: 0, dc: -1, icon: '⬅️', label: '왼쪽' },
  R: { dr: 0, dc: 1, icon: '➡️', label: '오른쪽' },
};

export function renderCodingMaze(container, { unit, color, onComplete }) {
  let lvlIdx = 0;
  let queue = [];
  let botPos = [...MAZE_LEVELS[0].start];
  let running = false;
  let clearedLevels = new Set();

  function loadLevel(i) {
    lvlIdx = i;
    queue = [];
    botPos = [...MAZE_LEVELS[lvlIdx].start];
    running = false;
    render();
  }

  function render(statusMsg = '', statusType = '') {
    const lv = MAZE_LEVELS[lvlIdx];
    const isRock = (r, c) => lv.rocks.some(([rr, cc]) => rr === r && cc === c);

    let cellsHtml = '';
    for (let r = 0; r < lv.size; r++) {
      for (let c = 0; c < lv.size; c++) {
        const isBot = botPos[0] === r && botPos[1] === c;
        const isGoal = lv.goal[0] === r && lv.goal[1] === c;
        const rock = isRock(r, c);
        let content = '';
        let cls = 'maze-cell';
        if (rock) {
          content = '🪨';
          cls += ' is-rock';
        } else if (isBot && isGoal) {
          content = '🎉';
          cls += ' is-goal';
        } else if (isBot) {
          content = '🤖';
          cls += ' is-bot';
        } else if (isGoal) {
          content = lv.goalEmoji;
          cls += ' is-goal';
        }
        cellsHtml += `<div class="${cls}">${content}</div>`;
      }
    }

    container.innerHTML = `
      <div class="activity-card" style="--accent:${color}">
        <div class="maze-header">
          <div class="sample-strip">
            ${MAZE_LEVELS.map(
              (m, i) => `
              <button type="button" class="sample-btn ${i === lvlIdx ? 'is-active' : ''}" data-lvl="${i}">
                ${clearedLevels.has(i) ? '⭐ ' : ''}${i + 1}단계
              </button>`
            ).join('')}
          </div>
          <div class="maze-title">${escapeHtml(lv.name)}</div>
        </div>

        <div class="maze-grid" style="grid-template-columns: repeat(${lv.size}, 1fr);">
          ${cellsHtml}
        </div>

        <div class="queue-box">
          <div class="queue-label">명령 카드 (${queue.length}개):</div>
          <div class="queue-list">
            ${
              queue.length === 0
                ? '<span class="queue-empty">아래 화살표 버튼을 눌러 길을 만들어 보세요!</span>'
                : queue.map((d) => `<span class="queue-chip">${DIRS[d].icon}</span>`).join('')
            }
          </div>
        </div>

        <div class="maze-controls">
          <div class="dir-pad">
            ${['U', 'D', 'L', 'R']
              .map(
                (k) =>
                  `<button type="button" class="dir-btn" data-dir="${k}" ${running ? 'disabled' : ''}>${DIRS[k].icon}<span>${DIRS[k].label}</span></button>`
              )
              .join('')}
          </div>
          <div class="board-btns">
            <button type="button" class="btn-secondary" id="btnMazeUndo" ${running ? 'disabled' : ''}>↩️ 하나 지우기</button>
            <button type="button" class="btn-secondary" id="btnMazeReset" ${running ? 'disabled' : ''}>🔄 처음부터</button>
            <button type="button" class="btn-primary" id="btnMazeRun" ${running ? 'disabled' : ''}>▶ 출발!</button>
          </div>
        </div>

        <div class="feedback-box ${statusMsg ? statusType : 'hidden'}">${escapeHtml(statusMsg)}</div>
      </div>
    `;

    container.querySelectorAll('[data-lvl]').forEach((b) =>
      b.addEventListener('click', () => {
        if (running) return;
        sound.playTap();
        loadLevel(Number(b.dataset.lvl));
      })
    );

    container.querySelectorAll('[data-dir]').forEach((b) =>
      b.addEventListener('click', () => {
        if (running || queue.length >= 16) return;
        sound.playTap();
        queue.push(b.dataset.dir);
        render();
      })
    );

    container.querySelector('#btnMazeUndo').addEventListener('click', () => {
      if (running || queue.length === 0) return;
      sound.playTap();
      queue.pop();
      render();
    });

    container.querySelector('#btnMazeReset').addEventListener('click', () => {
      if (running) return;
      sound.playTap();
      loadLevel(lvlIdx);
    });

    container.querySelector('#btnMazeRun').addEventListener('click', async () => {
      if (running) return;
      if (queue.length === 0) {
        sound.playWrong();
        render('화살표 명령을 먼저 넣어 주세요!', 'is-retry');
        return;
      }
      running = true;
      botPos = [...lv.start];
      render('🤖 출발합니다!', 'is-good');

      for (let step = 0; step < queue.length; step++) {
        await new Promise((r) => setTimeout(r, 340));
        const d = DIRS[queue[step]];
        const nr = botPos[0] + d.dr;
        const nc = botPos[1] + d.dc;

        if (nr < 0 || nr >= lv.size || nc < 0 || nc >= lv.size || isRock(nr, nc)) {
          running = false;
          sound.playWrong();
          render('앗! 바위나 벽에 부딪혔어요. 명령을 고쳐 볼까요?', 'is-retry');
          sound.speak('앗! 바위나 벽에 부딪혔어요. 다시 도전해 봐요!');
          return;
        }

        botPos = [nr, nc];
        sound.playTone(440 + step * 35, 0.1, 'triangle', 0.15);
        render('🤖 씩씩하게 이동 중...', 'is-good');

        if (botPos[0] === lv.goal[0] && botPos[1] === lv.goal[1]) {
          running = false;
          clearedLevels.add(lvlIdx);
          sound.playFanfare();
          const stars = clearedLevels.size >= 3 ? 3 : clearedLevels.size >= 2 ? 2 : 1;
          onComplete({ unitId: unit.id, stars, sticker: unit.sticker });
          const nextHint =
            lvlIdx + 1 < MAZE_LEVELS.length ? ' 다음 단계에도 도전해 봐요!' : ' 모든 탐험 단계를 성공했어요!';
          render(`🎉 성공! 목적지에 도착했어요!${nextHint}`, 'is-good');
          sound.speak('성공! 목적지에 멋지게 도착했어요!', { force: true });
          return;
        }
      }

      running = false;
      sound.playWrong();
      render('조금 모자라요! 화살표를 더 이어 붙여 볼까요?', 'is-retry');
    });
  }

  render();
}

/* ============================================================================
 * 5. 즐거운 생활: 무지개 실로폰 & 1학년 동요 연주
 * ========================================================================== */
const XYLO_BARS = [
  { note: '도', freq: 523.25, color: '#ef4444', key: 'a', h: 100 },
  { note: '레', freq: 587.33, color: '#f97316', key: 's', h: 94 },
  { note: '미', freq: 659.25, color: '#eab308', key: 'd', h: 88 },
  { note: '파', freq: 698.46, color: '#22c55e', key: 'f', h: 82 },
  { note: '솔', freq: 783.99, color: '#06b6d4', key: 'g', h: 76 },
  { note: '라', freq: 880.0, color: '#3b82f6', key: 'h', h: 70 },
  { note: '시', freq: 987.77, color: '#8b5cf6', key: 'j', h: 64 },
  { note: '도↑', freq: 1046.5, color: '#ec4899', key: 'k', h: 58 },
];

const SONGS = [
  { id: 'free', name: '🎵 자유 연주', notes: [] },
  {
    id: 'schoolbell',
    name: '🔔 학교종이 땡땡땡',
    notes: [4, 4, 5, 5, 4, 4, 2, 4, 4, 2, 2, 1], // 솔솔라라솔솔미 솔솔미미레
  },
  {
    id: 'butterfly',
    name: '🦋 나비야',
    notes: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4], // 솔미미 파레레 도레미파솔솔솔
  },
  {
    id: 'star',
    name: '⭐ 반짝반짝 작은 별',
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], // 도도솔솔라라솔 파파미미레레도
  },
];

export function renderXylophone(container, { unit, color, onComplete }) {
  let activeSong = SONGS[1]; // Start with 학교종이 땡땡땡!
  let noteStep = 0;
  let songsFinished = 0;

  function render() {
    const isGuided = activeSong.notes.length > 0;
    const expectedIdx = isGuided ? activeSong.notes[noteStep] : -1;

    container.innerHTML = `
      <div class="activity-card" style="--accent:${color}">
        <div class="sample-strip">
          ${SONGS.map(
            (s) =>
              `<button type="button" class="sample-btn ${s.id === activeSong.id ? 'is-active' : ''}" data-song="${s.id}">${s.name}</button>`
          ).join('')}
        </div>

        ${
          isGuided
            ? `<div class="song-sheet">
                ${activeSong.notes
                  .map((nIdx, i) => {
                    const cls = i < noteStep ? 'is-done' : i === noteStep ? 'is-now' : '';
                    return `<span class="sheet-note ${cls}">${XYLO_BARS[nIdx].note}</span>`;
                  })
                  .join('')}
              </div>`
            : `<div class="viz-caption" style="text-align:center;margin:10px 0;">자유롭게 무지개 건반을 눌러 나만의 멜로디를 연주해 보세요!</div>`
        }

        <div class="xylo-stage">
          ${XYLO_BARS.map(
            (bar, i) => `
            <button type="button" class="xylo-bar ${i === expectedIdx ? 'is-guide' : ''}" data-bar="${i}"
              style="--bar-color:${bar.color}; --bar-h:${bar.h}%;">
              <span class="xylo-pin"></span>
              <span class="xylo-note">${bar.note}</span>
              <span class="xylo-key">${bar.key.toUpperCase()}</span>
              <span class="xylo-pin"></span>
            </button>`
          ).join('')}
        </div>

        <div class="feedback-box ${songsFinished > 0 ? 'is-good' : 'hidden'}" id="xyloFb">
          ${songsFinished > 0 ? `🎉 멋진 연주예요! 지금까지 ${songsFinished}곡을 완주했어요!` : ''}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-song]').forEach((b) => {
      b.addEventListener('click', () => {
        activeSong = SONGS.find((s) => s.id === b.dataset.song) || SONGS[0];
        noteStep = 0;
        sound.playTap();
        render();
      });
    });

    container.querySelectorAll('[data-bar]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const i = Number(btn.dataset.bar);
        triggerBar(i, btn);
      });
    });
  }

  function triggerBar(i, btnEl) {
    sound.playXylophone(XYLO_BARS[i].freq);
    if (btnEl) {
      btnEl.classList.add('is-hit');
      setTimeout(() => btnEl.classList.remove('is-hit'), 160);
    }

    if (activeSong.notes.length > 0 && i === activeSong.notes[noteStep]) {
      noteStep += 1;
      if (noteStep >= activeSong.notes.length) {
        songsFinished += 1;
        noteStep = 0;
        setTimeout(() => {
          sound.playFanfare();
          sound.speak(`${activeSong.name} 연주를 멋지게 끝냈어요!`, { force: true });
          onComplete({ unitId: unit.id, stars: 3, sticker: unit.sticker });
          render();
        }, 280);
      } else {
        render();
      }
    }
  }

  const onKeyDown = (e) => {
    if (!container.isConnected) {
      window.removeEventListener('keydown', onKeyDown);
      return;
    }
    const idx = XYLO_BARS.findIndex((b) => b.key === e.key.toLowerCase());
    if (idx !== -1) {
      const btn = container.querySelector(`[data-bar="${idx}"]`);
      triggerBar(idx, btn);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  render();
}

/* ============================================================================
 * 6. 즐거운 생활: 새싹 도화지 (자유 그림판 & 도장 놀이)
 * ========================================================================== */
const CRAYONS = ['#1e293b', '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff'];
const STAMPS = ['🏫', '🌱', '🌸', '⭐', '🦋', '🌈', '☀️', '❤️'];

export function renderDrawingPad(container, { unit, color, onComplete }) {
  let mode = 'draw'; // 'draw' | 'stamp'
  let brushColor = '#ef4444';
  let brushSize = 10;
  let activeStamp = '⭐';

  container.innerHTML = `
    <div class="activity-card" style="--accent:${color}">
      <div class="draw-tools-row">
        <div class="color-dots">
          ${CRAYONS.map(
            (c) => `
            <button type="button" class="color-dot ${c === brushColor ? 'is-active' : ''} ${c === '#ffffff' ? 'is-eraser' : ''}"
              data-crayon="${c}" style="background:${c}" title="${c === '#ffffff' ? '지우개' : '크레파스'}">
              ${c === '#ffffff' ? '🧽' : ''}
            </button>`
          ).join('')}
        </div>
        <div class="size-strip">
          <button type="button" class="sample-btn" data-size="5">가늘게</button>
          <button type="button" class="sample-btn is-active" data-size="10">보통</button>
          <button type="button" class="sample-btn" data-size="22">굵게</button>
        </div>
      </div>

      <div class="stamp-strip">
        <span class="stamp-label">도장 찍기:</span>
        ${STAMPS.map((st) => `<button type="button" class="stamp-btn" data-stamp="${st}">${st}</button>`).join('')}
      </div>

      <div class="writing-canvas-wrap">
        <canvas id="drawCanvas" width="720" height="420"></canvas>
      </div>

      <div class="board-btns" style="justify-content:center; margin-top:12px;">
        <button type="button" class="btn-secondary" id="btnClearDraw">🧹 도화지 비우기</button>
        <button type="button" class="btn-secondary" id="btnSaveDraw">💾 그림 저장하기</button>
        <button type="button" class="btn-primary" id="btnDoneDraw">🎨 작품 완성! 스티커 받기</button>
      </div>
      <div class="feedback-box hidden" id="drawFb"></div>
    </div>
  `;

  const canvas = container.querySelector('#drawCanvas');
  const ctx = canvas.getContext('2d');
  let drawing = false;

  function fillWhite() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  fillWhite();

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = getPos(e);
    if (mode === 'stamp') {
      ctx.font = '46px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeStamp, p.x, p.y);
      sound.playTap();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushColor === '#ffffff' ? 26 : brushSize;
    ctx.strokeStyle = brushColor;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || mode !== 'draw') return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });

  const stop = () => (drawing = false);
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  container.querySelectorAll('[data-crayon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = 'draw';
      brushColor = btn.dataset.crayon;
      container.querySelectorAll('[data-crayon]').forEach((b) => b.classList.remove('is-active'));
      container.querySelectorAll('[data-stamp]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      sound.playTap();
    });
  });

  container.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = 'draw';
      brushSize = Number(btn.dataset.size);
      container.querySelectorAll('[data-size]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      sound.playTap();
    });
  });

  container.querySelectorAll('[data-stamp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = 'stamp';
      activeStamp = btn.dataset.stamp;
      container.querySelectorAll('[data-stamp]').forEach((b) => b.classList.remove('is-active'));
      container.querySelectorAll('[data-crayon]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      sound.playTap();
    });
  });

  container.querySelector('#btnClearDraw').addEventListener('click', () => {
    sound.playTap();
    fillWhite();
  });

  container.querySelector('#btnSaveDraw').addEventListener('click', () => {
    sound.playCorrect();
    const link = document.createElement('a');
    link.download = '새싹학교-내그림.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  container.querySelector('#btnDoneDraw').addEventListener('click', () => {
    sound.playFanfare();
    sound.speak('정말 멋진 작품이에요! 꼬마 화가 스티커를 받았어요!', { force: true });
    onComplete({ unitId: unit.id, stars: 3, sticker: unit.sticker });
    const fb = container.querySelector('#drawFb');
    fb.className = 'feedback-box is-good';
    fb.textContent = '🎉 우와! 정말 멋진 작품이에요! 🎨 꼬마 화가 스티커를 받았어요!';
  });
}
