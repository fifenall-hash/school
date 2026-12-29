/**
 * 새싹학교 1-1 — 통합 인터랙티브 학습 엔진
 * 지원 문항 타입 (단원 학습 & 60일 시간표 공통):
 *  - choice          : 4지선다 시각 퀴즈
 *  - hangul-combine  : 국어 글자 조합 문항 (초기 빈 상태, 글자 완성 후 즉시 초기화)
 *  - hangul-write    : 국어 따라 쓰기 문항 (검정 연필, 획 굵기 자동 일치, 70% 이상 채움 + 빈 영역 초과 시 초기화)
 *  - coding-maze     : 코딩 길찾기 퍼즐 1문항 (4×4 / 5×5 / 6×6)
 *  - drawing-trace   : 새싹 도화지 도안 1문항 (50% 채움, 지우개 점선 보호, 보통 굵기, 도장 없음)
 *  - xylophone-song  : 무지개 실로폰 1곡 연주 (6곡 로테이션 + 미리듣기)
 */

import { sound } from './sound.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Authentic miniature South Korean Taegeukgi SVG so Windows never renders "KR" text!
 */
export const TAEGEUKGI_SVG_INNER = `
  <svg viewBox="0 0 240 160" class="inline-flag-svg" role="img" aria-label="태극기">
    <rect x="3" y="3" width="234" height="154" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="6"/>
    <g transform="translate(120,80) rotate(33.69)">
      <circle r="36" fill="#0047a0"/>
      <path d="M-36,0 A36,36 0 0,1 36,0 A18,18 0 0,0 0,0 A18,18 0 0,1 -36,0 Z" fill="#cd2e3a"/>
    </g>
    <g transform="translate(56,37) rotate(-56.31)" fill="#111827">
      <rect x="-18" y="-12" width="36" height="5" rx="1"/>
      <rect x="-18" y="-2.5" width="36" height="5" rx="1"/>
      <rect x="-18" y="7" width="36" height="5" rx="1"/>
    </g>
    <g transform="translate(184,123) rotate(-56.31)" fill="#111827">
      <rect x="-18" y="-12" width="16" height="5" rx="1"/><rect x="2" y="-12" width="16" height="5" rx="1"/>
      <rect x="-18" y="-2.5" width="16" height="5" rx="1"/><rect x="2" y="-2.5" width="16" height="5" rx="1"/>
      <rect x="-18" y="7" width="16" height="5" rx="1"/><rect x="2" y="7" width="16" height="5" rx="1"/>
    </g>
    <g transform="translate(184,37) rotate(56.31)" fill="#111827">
      <rect x="-18" y="-12" width="16" height="5" rx="1"/><rect x="2" y="-12" width="16" height="5" rx="1"/>
      <rect x="-18" y="-2.5" width="36" height="5" rx="1"/>
      <rect x="-18" y="7" width="16" height="5" rx="1"/><rect x="2" y="7" width="16" height="5" rx="1"/>
    </g>
    <g transform="translate(56,123) rotate(56.31)" fill="#111827">
      <rect x="-18" y="-12" width="36" height="5" rx="1"/>
      <rect x="-18" y="-2.5" width="16" height="5" rx="1"/><rect x="2" y="-2.5" width="16" height="5" rx="1"/>
      <rect x="-18" y="7" width="36" height="5" rx="1"/>
    </g>
  </svg>
`;

export function renderRichIcon(str) {
  const escaped = escapeHtml(str ?? '');
  return escaped.replace(/\[\[KR\]\]/g, `<span class="kr-flag-wrap">${TAEGEUKGI_SVG_INNER}</span>`);
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestionChoices(q) {
  if (q.qType && q.qType !== 'choice') {
    return { ...q };
  }
  if (q.keepOrder || !Array.isArray(q.choices) || q.choices.length < 2) {
    return { ...q };
  }
  const indexed = q.choices.map((text, idx) => ({ text, isAns: idx === q.answer }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    choices: shuffled.map((x) => x.text),
    answer: shuffled.findIndex((x) => x.isAns),
  };
}

/* ============================================================================
 * Shared Constants (Hangul, Coding Directions, Xylophone Songs, Drawing Colors)
 * ========================================================================== */
const CHO_LIST = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const CHO_UNICODE_IDX = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18];
const JUNG_LIST = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];
const JUNG_UNICODE_IDX = [0, 2, 4, 6, 8, 12, 13, 17, 18, 20];

function combineHangul(choIdx, jungIdx) {
  if (choIdx === null || jungIdx === null) return '';
  const code = 0xac00 + CHO_UNICODE_IDX[choIdx] * 21 * 28 + JUNG_UNICODE_IDX[jungIdx] * 28;
  return String.fromCharCode(code);
}

const DIRS = {
  U: { dr: -1, dc: 0, icon: '⬆️', label: '위' },
  D: { dr: 1, dc: 0, icon: '⬇️', label: '아래' },
  L: { dr: 0, dc: -1, icon: '⬅️', label: '왼쪽' },
  R: { dr: 0, dc: 1, icon: '➡️', label: '오른쪽' },
};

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

export const GUIDED_SONGS = [
  {
    id: 'schoolbell',
    name: '🔔 학교종이 땡땡땡',
    notes: [4, 4, 5, 5, 4, 4, 2, 4, 4, 2, 2, 1, 4, 4, 5, 5, 4, 4, 2, 4, 2, 1, 2, 0],
  },
  {
    id: 'butterfly',
    name: '🦋 나비야',
    notes: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4, 4, 2, 2, 2, 3, 1, 1, 0, 2, 4, 4, 2],
  },
  {
    id: 'star',
    name: '⭐ 반짝반짝 작은 별',
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1],
  },
  {
    id: 'airplane',
    name: '✈️ 떴다 떴다 비행기',
    notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2, 1, 1, 2, 1, 0],
  },
  {
    id: 'bears',
    name: '🐻 곰 세 마리',
    notes: [0, 0, 0, 0, 0, 2, 4, 4, 2, 0, 4, 4, 2, 4, 4, 2, 0, 0, 0, 4, 4, 2, 0],
  },
  {
    id: 'rabbit',
    name: '🐇 산토끼',
    notes: [4, 2, 2, 4, 2, 0, 1, 2, 1, 0, 2, 4, 7, 4, 7, 4, 7, 4, 2, 0],
  },
];

export const SONGS = [{ id: 'free', name: '🎵 자유 연주', notes: [] }, ...GUIDED_SONGS];

const CRAYONS = ['#1e293b', '#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', 'eraser'];

/* ============================================================================
 * Visual Renderer for Choice Quiz Cards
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
          <div class="big-emoji" aria-hidden="true">${renderRichIcon(v.emoji)}</div>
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

    case 'ordinal-row': {
      const fromRight = v.from === 'right';
      return `
        <div class="viz-box">
          <div class="ordinal-dir">${fromRight ? '오른쪽부터 차례대로 세어 보세요! ➡️' : '⬅️ 왼쪽부터 차례대로 세어 보세요!'}</div>
          <div class="ordinal-row">
            ${v.items
              .map(
                (em, i) => `
              <div class="ordinal-cell ${i === v.targetIndex ? 'is-target' : ''}">
                <span class="ordinal-emoji">${em}</span>
                ${i === v.targetIndex ? '<span class="ordinal-pin">👇</span>' : ''}
              </div>`
              )
              .join('')}
          </div>
        </div>
      `;
    }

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
            <circle cx="62" cy="104" r="24" fill="${v.left === '?' ? '#fef08a' : '#dcfce7'}" stroke="#10b981" stroke-width="3.5"/>
            <text x="62" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#065f46">${escapeHtml(v.left)}</text>
            <circle cx="158" cy="104" r="24" fill="${v.right === '?' ? '#fef08a' : '#fee2e2'}" stroke="#f59e0b" stroke-width="3.5"/>
            <text x="158" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#92400e">${escapeHtml(v.right)}</text>
          </svg>
        </div>
      `;

    case 'math-add':
      return `
        <div class="viz-box math-op-box">
          <div class="math-group">${v.a === 0 ? '<span class="zero-tag">0</span>' : Array.from({ length: v.a }, () => `<span>${v.emoji}</span>`).join('')}</div>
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
              <text x="64" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#1e293b">${escapeHtml(leftText)}</text>
              <text x="216" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#1e293b">${escapeHtml(rightText)}</text>
            </g>
          </svg>
        </div>
      `;
    }

    case 'compare-area':
      return `
        <div class="viz-box area-viz">
          <div class="area-big" style="background:${v.bigBg || '#bfdbfe'}; border-color:${v.bigBorder || '#2563eb'};">
            <span>${escapeHtml(v.aLabel)}</span>
            <div class="area-small" style="background:${v.smallBg || '#fde68a'}; border-color:${v.smallBorder || '#d97706'};">${escapeHtml(v.bLabel)}</div>
          </div>
        </div>
      `;

    case 'compare-volume': {
      const swap = v.bigSide === 'right';
      const left = swap
        ? { emoji: v.bEmoji, label: v.bLabel, cls: 'vol-small' }
        : { emoji: v.aEmoji, label: v.aLabel, cls: 'vol-big' };
      const right = swap
        ? { emoji: v.aEmoji, label: v.aLabel, cls: 'vol-big' }
        : { emoji: v.bEmoji, label: v.bLabel, cls: 'vol-small' };
      return `
        <div class="viz-box vol-viz">
          <div class="vol-item ${left.cls}"><span>${left.emoji}</span><small>${escapeHtml(left.label)}</small></div>
          <div class="vol-vs">VS</div>
          <div class="vol-item ${right.cls}"><span>${right.emoji}</span><small>${escapeHtml(right.label)}</small></div>
        </div>
      `;
    }

    case 'base10':
      return `
        <div class="viz-box base10-box">
          <div class="base10-section">
            <div class="base10-rods">
              ${
                v.tens === 0
                  ? '<span class="zero-tag">10묶음 없음</span>'
                  : Array.from({ length: v.tens }, () => `<div class="ten-rod" title="10개 묶음"><span>10</span></div>`).join('')
              }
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
          <svg viewBox="0 0 240 160" class="flag-svg" aria-label="대한민국 태극기">
            <rect x="2" y="2" width="236" height="156" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
            <g transform="translate(120,80) rotate(33.69)">
              <circle r="36" fill="#0047a0"/>
              <path d="M-36,0 A36,36 0 0,1 36,0 A18,18 0 0,0 0,0 A18,18 0 0,1 -36,0 Z" fill="#cd2e3a"/>
            </g>
            <g transform="translate(56,37) rotate(-56.31)" fill="#111827">
              <rect x="-18" y="-12" width="36" height="5" rx="1"/>
              <rect x="-18" y="-2.5" width="36" height="5" rx="1"/>
              <rect x="-18" y="7" width="36" height="5" rx="1"/>
            </g>
            <g transform="translate(184,123) rotate(-56.31)" fill="#111827">
              <rect x="-18" y="-12" width="16" height="5" rx="1"/><rect x="2" y="-12" width="16" height="5" rx="1"/>
              <rect x="-18" y="-2.5" width="16" height="5" rx="1"/><rect x="2" y="-2.5" width="16" height="5" rx="1"/>
              <rect x="-18" y="7" width="16" height="5" rx="1"/><rect x="2" y="7" width="16" height="5" rx="1"/>
            </g>
            <g transform="translate(184,37) rotate(56.31)" fill="#111827">
              <rect x="-18" y="-12" width="16" height="5" rx="1"/><rect x="2" y="-12" width="16" height="5" rx="1"/>
              <rect x="-18" y="-2.5" width="36" height="5" rx="1"/>
              <rect x="-18" y="7" width="16" height="5" rx="1"/><rect x="2" y="7" width="16" height="5" rx="1"/>
            </g>
            <g transform="translate(56,123) rotate(56.31)" fill="#111827">
              <rect x="-18" y="-12" width="36" height="5" rx="1"/>
              <rect x="-18" y="-2.5" width="16" height="5" rx="1"/><rect x="2" y="-2.5" width="16" height="5" rx="1"/>
              <rect x="-18" y="7" width="36" height="5" rx="1"/>
            </g>
          </svg>
        </div>
      `;

    default:
      return '';
  }
}

/* ============================================================================
 * Vector Template Drawer + Pixel-Mask Helpers (70% Write & 50% Draw)
 * ========================================================================== */
function strokeVectorShapes(ctx, shapes) {
  for (const s of shapes || []) {
    const kind = s[0];
    if (kind === 'rect') {
      ctx.strokeRect(s[1], s[2], s[3], s[4]);
    } else if (kind === 'circle') {
      ctx.beginPath();
      ctx.arc(s[1], s[2], s[3], 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse(s[1], s[2], s[3], s[4], s[5] || 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 'line') {
      ctx.beginPath();
      ctx.moveTo(s[1], s[2]);
      ctx.lineTo(s[3], s[4]);
      ctx.stroke();
    } else if (kind === 'arc') {
      ctx.beginPath();
      ctx.arc(s[1], s[2], s[3], s[4], s[5]);
      ctx.stroke();
    } else if (kind === 'quad') {
      ctx.beginPath();
      ctx.moveTo(s[1], s[2]);
      ctx.quadraticCurveTo(s[3], s[4], s[5], s[6]);
      ctx.stroke();
    } else if (kind === 'poly') {
      const pts = s[1];
      if (pts && pts.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        if (s[2] !== false) ctx.closePath();
        ctx.stroke();
      }
    }
  }
}

function extractMaskIndices(ctx, width, height, alphaThreshold = 60) {
  const data = ctx.getImageData(0, 0, width, height).data;
  const indices = [];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] >= alphaThreshold) indices.push(i);
  }
  return indices;
}

function measureCoveragePercent(userCtx, width, height, targetIndices, alphaThreshold = 60) {
  if (!targetIndices || targetIndices.length === 0) return 100;
  const data = userCtx.getImageData(0, 0, width, height).data;
  let hit = 0;
  for (let k = 0; k < targetIndices.length; k++) {
    if (data[targetIndices[k]] >= alphaThreshold) hit += 1;
  }
  return Math.round((hit / targetIndices.length) * 100);
}

function measureGuideStrokeWidth(maskCtx, width, height, fallbackWidth) {
  const data = maskCtx.getImageData(0, 0, width, height).data;
  const runs = [];
  for (let y = 0; y < height; y += 4) {
    let run = 0;
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a >= 100) run += 1;
      else {
        if (run >= 6 && run <= 60) runs.push(run);
        run = 0;
      }
    }
  }
  for (let x = 0; x < width; x += 4) {
    let run = 0;
    for (let y = 0; y < height; y++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a >= 100) run += 1;
      else {
        if (run >= 6 && run <= 60) runs.push(run);
        run = 0;
      }
    }
  }
  if (runs.length < 10) return fallbackWidth;
  runs.sort((a, b) => a - b);
  const measured = runs[Math.floor(runs.length * 0.35)];
  return Math.max(14, Math.min(42, Math.round(measured)));
}

/* ============================================================================
 * 1. Unified Smart Quiz Engine (ALL 6 Question Types + 60-Day School Timetable)
 * ========================================================================== */
const ROUND_SIZE = 8;

export function renderQuizActivity(
  container,
  {
    unit,
    color,
    solvedIndices = [],
    onSolveQuestion,
    onComplete,
    onBack,
    onNextDay,
    onOpenRoadmap,
    onDismissSchool,
    onExploreMore,
    completedDaysCount = 0,
    totalCourseDays = 60,
  }
) {
  const bank = unit.questions || [];
  const hasGenerator = typeof unit.generateQuestions === 'function';
  const isSchoolDay = !!unit.isSchoolDay;
  let solvedSet = new Set(solvedIndices);
  let sessionMode = 'curated';
  let sessionQuestions = [];
  let idx = 0;
  let firstTryCorrect = 0;
  let hadWrongThisQ = false;
  let locked = false;
  let cleanupActiveKeyListener = null;

  function clearKeyListener() {
    if (cleanupActiveKeyListener) {
      cleanupActiveKeyListener();
      cleanupActiveKeyListener = null;
    }
  }

  function pickCuratedRound() {
    sessionMode = 'curated';
    if (unit.keepSessionOrder) {
      sessionQuestions = bank.map((q) => prepareQuestionChoices({ ...q }));
    } else {
      const tagged = bank.map((q, origIdx) => ({ ...q, _origIdx: origIdx, _sourceUnitId: unit.id }));
      if (tagged.length <= ROUND_SIZE) {
        sessionQuestions = shuffleArray(tagged).map(prepareQuestionChoices);
      } else {
        const unseen = shuffleArray(tagged.filter((q) => !solvedSet.has(q._origIdx)));
        const seen = shuffleArray(tagged.filter((q) => solvedSet.has(q._origIdx)));
        const chosen = [...unseen, ...seen].slice(0, ROUND_SIZE);
        sessionQuestions = chosen.map(prepareQuestionChoices);
      }
    }
    idx = 0;
    firstTryCorrect = 0;
  }

  function pickInfiniteRound() {
    sessionMode = 'infinite';
    sessionQuestions = unit.generateQuestions(ROUND_SIZE).map((q) => prepareQuestionChoices({ ...q, _origIdx: -1 }));
    idx = 0;
    firstTryCorrect = 0;
  }

  function completeCurrentQuestion(q, feedbackEl) {
    if (locked) return;
    locked = true;
    clearKeyListener();
    if (!hadWrongThisQ) firstTryCorrect += 1;
    const targetUnitId = q._sourceUnitId || unit.id;
    if (typeof q._origIdx === 'number' && q._origIdx >= 0 && targetUnitId) {
      if (targetUnitId === unit.id) solvedSet.add(q._origIdx);
      onSolveQuestion?.(targetUnitId, q._origIdx);
    }

    sound.playCorrect();
    sound.speak(`참 잘했어요! ${q.explain}`, { rate: 0.96 });

    feedbackEl.className = 'feedback-box is-good';
    feedbackEl.innerHTML = `
      <div class="fb-text"><strong>🎉 참 잘했어요!</strong> ${escapeHtml(q.explain)}</div>
      <button type="button" class="btn-primary" id="btnNextQ">
        ${idx + 1 < sessionQuestions.length ? '다음 문제 ➡️' : '오늘 수업 결과 보기 🏆'}
      </button>
    `;
    feedbackEl.querySelector('#btnNextQ').addEventListener('click', () => {
      sound.playTap();
      idx += 1;
      if (idx < sessionQuestions.length) {
        renderQuestion();
      } else {
        renderSummary();
      }
    });
  }

  function renderQuestion() {
    clearKeyListener();
    const q = sessionQuestions[idx];
    hadWrongThisQ = false;
    locked = false;

    const pct = Math.round((idx / sessionQuestions.length) * 100);
    const activeAccent = q.periodColor || color;
    const masteryBadge =
      sessionMode === 'infinite'
        ? `<span class="mini-pill is-inf">♾️ 무한 새 문제 연습</span>`
        : !isSchoolDay && bank.length > ROUND_SIZE
        ? `<span class="mini-pill">단원 정복 ${solvedSet.size}/${bank.length}문항</span>`
        : '';

    const periodBarHtml =
      isSchoolDay && Array.isArray(unit.periods)
        ? `<div class="period-strip is-compact" aria-label="오늘의 전 과목 시간표">
            ${unit.periods
              .map((p) => {
                const isNow = q.periodNum === p.period;
                const isDone = q.periodNum > p.period;
                return `
                  <div class="period-pill ${isNow ? 'is-now' : isDone ? 'is-done' : ''}" style="--p-color:${p.color}">
                    <span>${isDone ? '✅' : `${p.period}`}</span>
                    <strong>${renderRichIcon(p.subjectIcon)} ${escapeHtml(p.subjectTitle)}</strong>
                  </div>`;
              })
              .join('')}
          </div>`
        : '';

    container.innerHTML = `
      <div class="activity-card" style="--accent:${activeAccent}">
        ${periodBarHtml}
        ${
          hasGenerator
            ? `<div class="mode-switch-bar">
                <button type="button" class="sample-btn ${sessionMode === 'curated' ? 'is-active' : ''}" id="btnModeCurated">
                  📘 교과서 정선 문제 (${solvedSet.size}/${bank.length})
                </button>
                <button type="button" class="sample-btn ${sessionMode === 'infinite' ? 'is-active' : ''}" id="btnModeInfinite">
                  ♾️ 무한 랜덤 연습
                </button>
              </div>`
            : ''
        }

        <div class="quiz-progress-wrap">
          <div class="quiz-progress-meta">
            <span>
              ${q.subjectBadge ? `<span class="mini-pill is-period" style="background:${activeAccent}18;color:${activeAccent};">${renderRichIcon(q.subjectBadge)}</span> ` : ''}
              ${q.unitBadge ? `<span class="unit-sub-crumb">${escapeHtml(q.unitBadge)}</span> ` : ''}
              ${masteryBadge}
              문제 <strong>${idx + 1}</strong> / ${sessionQuestions.length}
            </span>
            <button type="button" class="btn-speak" id="btnSpeakQ">🔊 소리 듣기</button>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>

        <div id="questionBody"></div>
        <div class="feedback-box hidden" id="feedbackBox"></div>
      </div>
    `;

    container.querySelector('#btnModeCurated')?.addEventListener('click', () => {
      if (sessionMode === 'curated') return;
      sound.playTap();
      pickCuratedRound();
      renderQuestion();
    });

    container.querySelector('#btnModeInfinite')?.addEventListener('click', () => {
      sound.playTap();
      pickInfiniteRound();
      renderQuestion();
    });

    const speakText = q.qType === 'hangul-write' ? `${q.char}. ${q.prompt}` : q.prompt;
    container.querySelector('#btnSpeakQ').addEventListener('click', () => {
      sound.playTap();
      sound.speak(speakText, { force: true });
    });

    sound.speak(speakText);

    const bodyEl = container.querySelector('#questionBody');
    const feedbackEl = container.querySelector('#feedbackBox');

    if (q.qType === 'hangul-combine') {
      mountCombineQuestion(bodyEl, feedbackEl, q);
    } else if (q.qType === 'hangul-write') {
      mountWriteQuestion(bodyEl, feedbackEl, q);
    } else if (q.qType === 'coding-maze') {
      mountCodingMazeQuestion(bodyEl, feedbackEl, q);
    } else if (q.qType === 'drawing-trace') {
      mountDrawingTraceQuestion(bodyEl, feedbackEl, q);
    } else if (q.qType === 'xylophone-song') {
      mountXylophoneSongQuestion(bodyEl, feedbackEl, q);
    } else {
      mountChoiceQuestion(bodyEl, feedbackEl, q);
    }
  }

  /* --- 1) Standard 4-Choice Question --- */
  function mountChoiceQuestion(bodyEl, feedbackEl, q) {
    bodyEl.innerHTML = `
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
    `;

    const btns = [...bodyEl.querySelectorAll('.choice-btn')];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const picked = Number(btn.dataset.choice);
        if (picked === q.answer) {
          btn.classList.add('is-correct');
          completeCurrentQuestion(q, feedbackEl);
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

  /* --- 2) Interactive Word-Combine Question (empty start, resets empty per syllable) --- */
  function mountCombineQuestion(bodyEl, feedbackEl, q) {
    let selCho = null;
    let selJung = null;
    let builtChars = [];

    function renderCombine() {
      const hasBoth = selCho !== null && selJung !== null;
      const currentSyllable = hasBoth ? combineHangul(selCho, selJung) : '';
      const wordChars = [...q.word];

      bodyEl.innerHTML = `
        <div class="lab-mission-bar">
          <div class="lab-mission-info">
            <span class="lab-mission-emoji">${renderRichIcon(q.emoji)}</span>
            <div>
              <div class="mini-pill">글자 조합 문항</div>
              <div class="lab-mission-target">목표 낱말: <strong>${escapeHtml(q.word)}</strong></div>
            </div>
          </div>
          <div class="word-slots" aria-label="완성 중인 낱말">
            ${wordChars
              .map((_, i) => {
                const filled = builtChars[i];
                const isNext = i === builtChars.length && !locked;
                return `<span class="word-slot ${filled ? 'is-filled' : isNext ? 'is-next' : ''}">${filled || '□'}</span>`;
              })
              .join('')}
          </div>
        </div>

        <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>

        <div class="hangul-stage">
          <div class="hangul-eq">
            <span class="tile-cho ${selCho === null ? 'is-empty' : ''}">${selCho === null ? '?' : CHO_LIST[selCho]}</span>
            <span class="tile-plus">+</span>
            <span class="tile-jung ${selJung === null ? 'is-empty' : ''}">${selJung === null ? '?' : JUNG_LIST[selJung]}</span>
            <span class="tile-plus">=</span>
            <button type="button" class="tile-result ${!hasBoth ? 'is-empty' : ''}" id="btnPlaySyllable" ${!hasBoth ? 'disabled' : ''}>
              ${hasBoth ? currentSyllable : '?'}
            </button>
          </div>
          <div class="hangul-stage-actions">
            <button type="button" class="btn-secondary" id="btnClearCombine" ${selCho === null && selJung === null ? 'disabled' : ''}>🔄 비우기</button>
            <button type="button" class="btn-primary" id="btnPutSyllable" ${!hasBoth || locked ? 'disabled' : ''}>
              ${hasBoth ? `✨ "${currentSyllable}" 글자 넣기` : '자음자와 모음자를 골라 주세요'}
            </button>
          </div>
        </div>

        <div class="picker-section">
          <div class="picker-title">1. 자음자 고르기</div>
          <div class="char-grid">
            ${CHO_LIST.map(
              (ch, i) => `
              <button type="button" class="char-chip chip-cho ${i === selCho ? 'is-active' : ''}" data-cho="${i}" ${locked ? 'disabled' : ''}>${ch}</button>`
            ).join('')}
          </div>
        </div>

        <div class="picker-section">
          <div class="picker-title">2. 모음자 고르기</div>
          <div class="char-grid">
            ${JUNG_LIST.map(
              (ch, i) => `
              <button type="button" class="char-chip chip-jung ${i === selJung ? 'is-active' : ''}" data-jung="${i}" ${locked ? 'disabled' : ''}>${ch}</button>`
            ).join('')}
          </div>
        </div>
      `;

      bodyEl.querySelector('#btnPlaySyllable')?.addEventListener('click', () => {
        if (!currentSyllable) return;
        sound.playTap();
        sound.speak(currentSyllable, { force: true });
      });

      bodyEl.querySelector('#btnClearCombine')?.addEventListener('click', () => {
        if (locked) return;
        selCho = null;
        selJung = null;
        sound.playTap();
        renderCombine();
      });

      bodyEl.querySelectorAll('[data-cho]').forEach((b) =>
        b.addEventListener('click', () => {
          if (locked) return;
          selCho = Number(b.dataset.cho);
          sound.playTap();
          if (selJung !== null) sound.speak(combineHangul(selCho, selJung), { force: true });
          renderCombine();
        })
      );

      bodyEl.querySelectorAll('[data-jung]').forEach((b) =>
        b.addEventListener('click', () => {
          if (locked) return;
          selJung = Number(b.dataset.jung);
          sound.playTap();
          if (selCho !== null) sound.speak(combineHangul(selCho, selJung), { force: true });
          renderCombine();
        })
      );

      bodyEl.querySelector('#btnPutSyllable')?.addEventListener('click', () => {
        if (locked || !hasBoth) return;
        const targetChar = q.word[builtChars.length];
        if (currentSyllable === targetChar) {
          builtChars.push(currentSyllable);
          selCho = null;
          selJung = null;

          if (builtChars.length === q.word.length) {
            renderCombine();
            completeCurrentQuestion(q, feedbackEl);
          } else {
            sound.playCorrect();
            feedbackEl.className = 'feedback-box is-good';
            feedbackEl.innerHTML = `<div class="fb-text">✨ "${escapeHtml(currentSyllable)}" 맞았어요! 이제 다음 글자를 만들어 보세요!</div>`;
            sound.speak(`${currentSyllable} 맞았어요! 다음 글자를 만들어 보세요.`, { force: true });
            renderCombine();
          }
        } else {
          hadWrongThisQ = true;
          sound.playWrong();
          feedbackEl.className = 'feedback-box is-retry';
          feedbackEl.innerHTML = `<div class="fb-text">💡 힌트! "${escapeHtml(q.word)}"의 ${builtChars.length + 1}번째 글자는 "${escapeHtml(targetChar)}"예요. (${escapeHtml(q.hint)})</div>`;
          sound.speak(`힌트! ${targetChar} 글자를 만들어 보세요.`, { force: true });
        }
      });
    }

    renderCombine();
  }

  /* --- 3) Interactive Hangul Writing Question (Black ink, matched stroke width, >=70% coverage & inside>=outside) --- */
  function mountWriteQuestion(bodyEl, feedbackEl, q) {
    const sample = q.char;
    const W = 600;
    const H = 340;
    const TARGET_PCT = 70;
    const fontSize = sample.length >= 3 ? 132 : sample.length === 2 ? 172 : 226;
    const fontSpec = `800 ${fontSize}px "Malgun Gothic", "Nanum Gothic", "Apple SD Gothic Neo", sans-serif`;
    const fallbackWidth = sample.length >= 3 ? 18 : sample.length === 2 ? 24 : 31;

    bodyEl.innerHTML = `
      <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>

      <div class="coverage-bar-wrap">
        <div class="coverage-meta">
          <span id="writeCovLabel">연필 채우기: <strong>0%</strong> (${TARGET_PCT}% 이상 채우면 완료 버튼이 열려요!)</span>
          <span class="mini-pill">검정 연필 · ${TARGET_PCT}% 목표</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" id="writeCovFill" style="width:0%"></div></div>
      </div>

      <div class="writing-canvas-wrap">
        <canvas id="writeCanvas" width="${W}" height="${H}"></canvas>
      </div>

      <div class="board-controls" style="justify-content:center;">
        <div class="board-btns">
          <button type="button" class="btn-secondary" id="btnClearWrite">🧹 다시 쓰기</button>
          <button type="button" class="btn-primary" id="btnFinishWrite" disabled>⭐ 다 썼어요! (0% / ${TARGET_PCT}%)</button>
        </div>
      </div>
    `;

    const displayCanvas = bodyEl.querySelector('#writeCanvas');
    const dCtx = displayCanvas.getContext('2d');
    const covLabel = bodyEl.querySelector('#writeCovLabel');
    const covFill = bodyEl.querySelector('#writeCovFill');
    const finishBtn = bodyEl.querySelector('#btnFinishWrite');

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = W;
    maskCanvas.height = H;
    const mCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
    mCtx.font = fontSpec;
    mCtx.textAlign = 'center';
    mCtx.textBaseline = 'middle';
    mCtx.fillStyle = '#000000';
    mCtx.fillText(sample, W / 2, H / 2 + 8);

    // Build fast guide-pixel lookup map to compare painted inside area vs painted empty/outside area
    const maskData = mCtx.getImageData(0, 0, W, H).data;
    const totalPixels = W * H;
    const isGuidePixel = new Uint8Array(totalPixels);
    let totalGuidePixels = 0;
    for (let px = 0; px < totalPixels; px++) {
      if (maskData[px * 4 + 3] >= 90) {
        isGuidePixel[px] = 1;
        totalGuidePixels += 1;
      }
    }
    const pencilWidth = measureGuideStrokeWidth(mCtx, W, H, fallbackWidth);

    const inkCanvas = document.createElement('canvas');
    inkCanvas.width = W;
    inkCanvas.height = H;
    const iCtx = inkCanvas.getContext('2d', { willReadFrequently: true });

    let drawing = false;
    let coveragePct = 0;
    let lastCheckTs = 0;

    function compositeCanvas() {
      dCtx.clearRect(0, 0, W, H);
      dCtx.fillStyle = '#ffffff';
      dCtx.fillRect(0, 0, W, H);

      dCtx.save();
      dCtx.strokeStyle = '#e2e8f0';
      dCtx.lineWidth = 2;
      dCtx.setLineDash([8, 8]);
      dCtx.beginPath();
      dCtx.moveTo(0, H / 2);
      dCtx.lineTo(W, H / 2);
      dCtx.moveTo(W / 2, 0);
      dCtx.lineTo(W / 2, H);
      dCtx.stroke();
      dCtx.setLineDash([]);

      dCtx.font = fontSpec;
      dCtx.textAlign = 'center';
      dCtx.textBaseline = 'middle';
      dCtx.fillStyle = 'rgba(148, 163, 184, 0.34)';
      dCtx.fillText(sample, W / 2, H / 2 + 8);
      dCtx.restore();

      dCtx.drawImage(inkCanvas, 0, 0);
    }

    function updateCoverage(force = false) {
      const now = performance.now();
      if (!force && now - lastCheckTs < 110) return;
      lastCheckTs = now;

      const inkData = iCtx.getImageData(0, 0, W, H).data;
      let insideInk = 0;
      let outsideInk = 0;
      for (let px = 0; px < totalPixels; px++) {
        if (inkData[px * 4 + 3] >= 80) {
          if (isGuidePixel[px]) insideInk += 1;
          else outsideInk += 1;
        }
      }

      coveragePct = totalGuidePixels > 0 ? Math.round((insideInk / totalGuidePixels) * 100) : 100;

      // If 70%+ filled BUT outside (blank) painted area > inside (guide) painted area -> auto-clear & retry!
      if (coveragePct >= TARGET_PCT && outsideInk > insideInk) {
        drawing = false;
        hadWrongThisQ = true;
        iCtx.clearRect(0, 0, W, H);
        compositeCanvas();
        coveragePct = 0;
        covFill.style.width = '0%';
        covFill.classList.remove('is-ready');
        covLabel.innerHTML = `연필 채우기: <strong>0%</strong> (${TARGET_PCT}% 이상 채우면 완료 버튼이 열려요!)`;
        finishBtn.disabled = true;
        finishBtn.textContent = `⭐ 다 썼어요! (0% / ${TARGET_PCT}%)`;

        sound.playWrong();
        feedbackEl.className = 'feedback-box is-retry';
        feedbackEl.innerHTML = `<div class="fb-text">💡 반투명 글자 바깥의 빈 곳에 더 많이 칠해져서 칠판을 깨끗이 지웠어요! 글자 모양을 따라 천천히 다시 써 볼까요?</div>`;
        sound.speak('반투명 글자 바깥의 빈 곳에 더 많이 칠해졌어요. 글자 모양을 따라 천천히 다시 써 볼까요?', { force: true });
        return;
      }

      const ready = coveragePct >= TARGET_PCT;
      if (ready && feedbackEl.classList.contains('is-retry')) {
        feedbackEl.className = 'feedback-box hidden';
        feedbackEl.innerHTML = '';
      }
      covFill.style.width = `${Math.min(100, Math.round((coveragePct / TARGET_PCT) * 100))}%`;
      covFill.classList.toggle('is-ready', ready);
      covLabel.innerHTML = ready
        ? `🎉 연필 채우기: <strong>${coveragePct}%</strong> 달성! 이제 '다 썼어요!' 버튼을 눌러 주세요!`
        : `연필 채우기: <strong>${coveragePct}%</strong> (${TARGET_PCT}% 이상 채우면 완료 버튼이 열려요!)`;
      finishBtn.disabled = !ready || locked;
      finishBtn.textContent = ready ? '⭐ 다 썼어요!' : `⭐ 다 썼어요! (${coveragePct}% / ${TARGET_PCT}%)`;
    }

    function getPos(e) {
      const rect = displayCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * W,
        y: ((e.clientY - rect.top) / rect.height) * H,
      };
    }

    displayCanvas.addEventListener('pointerdown', (e) => {
      if (locked) return;
      e.preventDefault();
      displayCanvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getPos(e);
      iCtx.beginPath();
      iCtx.moveTo(p.x, p.y);
      iCtx.lineTo(p.x + 0.1, p.y + 0.1);
      iCtx.lineCap = 'round';
      iCtx.lineJoin = 'round';
      iCtx.lineWidth = pencilWidth;
      iCtx.strokeStyle = '#111827';
      iCtx.stroke();
      compositeCanvas();
      updateCoverage(true);
    });

    displayCanvas.addEventListener('pointermove', (e) => {
      if (!drawing || locked) return;
      const p = getPos(e);
      iCtx.lineTo(p.x, p.y);
      iCtx.stroke();
      compositeCanvas();
      updateCoverage(false);
    });

    const endDraw = () => {
      if (!drawing) return;
      drawing = false;
      updateCoverage(true);
    };
    displayCanvas.addEventListener('pointerup', endDraw);
    displayCanvas.addEventListener('pointercancel', endDraw);

    bodyEl.querySelector('#btnClearWrite').addEventListener('click', () => {
      if (locked) return;
      sound.playTap();
      iCtx.clearRect(0, 0, W, H);
      compositeCanvas();
      updateCoverage(true);
    });

    finishBtn.addEventListener('click', () => {
      if (locked || coveragePct < TARGET_PCT) return;
      finishBtn.disabled = true;
      completeCurrentQuestion(q, feedbackEl);
    });

    compositeCanvas();
  }

  /* --- 4) Coding Maze Puzzle Question (1 puzzle = 1 question!) --- */
  function mountCodingMazeQuestion(bodyEl, feedbackEl, q) {
    const lv = q.maze;
    let queue = [];
    let botPos = [...lv.start];
    let running = false;
    const isRock = (r, c) => lv.rocks.some(([rr, cc]) => rr === r && cc === c);
    const maxCmds = lv.size >= 6 ? 24 : 20;

    function renderMaze() {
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

      bodyEl.innerHTML = `
        <div class="maze-title" style="margin-bottom:8px;">🤖 ${escapeHtml(lv.name)} (${lv.size}×${lv.size})</div>
        <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>

        <div class="maze-grid ${lv.size >= 6 ? 'is-size-6' : ''}" style="grid-template-columns: repeat(${lv.size}, 1fr);">
          ${cellsHtml}
        </div>

        <div class="queue-box">
          <div class="queue-label">명령 카드 (${queue.length} / ${maxCmds}개):</div>
          <div class="queue-list">
            ${
              queue.length === 0
                ? '<span class="queue-empty">아래 화살표 버튼을 눌러 로봇이 갈 길을 만들어 보세요!</span>'
                : queue.map((d) => `<span class="queue-chip">${DIRS[d].icon}</span>`).join('')
            }
          </div>
        </div>

        <div class="maze-controls">
          <div class="dir-pad">
            ${['U', 'D', 'L', 'R']
              .map(
                (k) =>
                  `<button type="button" class="dir-btn" data-dir="${k}" ${running || locked ? 'disabled' : ''}>${DIRS[k].icon}<span>${DIRS[k].label}</span></button>`
              )
              .join('')}
          </div>
          <div class="board-btns">
            <button type="button" class="btn-secondary" id="btnMazeUndo" ${running || locked ? 'disabled' : ''}>↩️ 하나 지우기</button>
            <button type="button" class="btn-secondary" id="btnMazeReset" ${running || locked ? 'disabled' : ''}>🔄 처음부터</button>
            <button type="button" class="btn-primary" id="btnMazeRun" ${running || locked ? 'disabled' : ''}>▶ 출발!</button>
          </div>
        </div>
      `;

      bodyEl.querySelectorAll('[data-dir]').forEach((b) =>
        b.addEventListener('click', () => {
          if (running || locked || queue.length >= maxCmds) return;
          sound.playTap();
          queue.push(b.dataset.dir);
          renderMaze();
        })
      );

      bodyEl.querySelector('#btnMazeUndo').addEventListener('click', () => {
        if (running || locked || queue.length === 0) return;
        sound.playTap();
        queue.pop();
        renderMaze();
      });

      bodyEl.querySelector('#btnMazeReset').addEventListener('click', () => {
        if (running || locked) return;
        sound.playTap();
        queue = [];
        botPos = [...lv.start];
        feedbackEl.className = 'feedback-box hidden';
        renderMaze();
      });

      bodyEl.querySelector('#btnMazeRun').addEventListener('click', async () => {
        if (running || locked) return;
        if (queue.length === 0) {
          sound.playWrong();
          feedbackEl.className = 'feedback-box is-retry';
          feedbackEl.innerHTML = `<div class="fb-text">💡 화살표 명령을 먼저 넣어 주세요!</div>`;
          return;
        }
        running = true;
        botPos = [...lv.start];
        feedbackEl.className = 'feedback-box is-good';
        feedbackEl.innerHTML = `<div class="fb-text">🤖 출발합니다!</div>`;
        renderMaze();

        for (let step = 0; step < queue.length; step++) {
          await new Promise((r) => setTimeout(r, 270));
          if (!bodyEl.isConnected) return;
          const d = DIRS[queue[step]];
          const nr = botPos[0] + d.dr;
          const nc = botPos[1] + d.dc;

          if (nr < 0 || nr >= lv.size || nc < 0 || nc >= lv.size || isRock(nr, nc)) {
            running = false;
            hadWrongThisQ = true;
            sound.playWrong();
            feedbackEl.className = 'feedback-box is-retry';
            feedbackEl.innerHTML = `<div class="fb-text">💡 앗! 바위나 벽에 부딪혔어요. 명령을 고쳐 볼까요?</div>`;
            sound.speak('앗! 바위나 벽에 부딪혔어요. 다시 도전해 봐요!');
            renderMaze();
            return;
          }

          botPos = [nr, nc];
          sound.playTone(440 + step * 26, 0.08, 'triangle', 0.14);
          renderMaze();

          if (botPos[0] === lv.goal[0] && botPos[1] === lv.goal[1]) {
            running = false;
            renderMaze();
            completeCurrentQuestion(q, feedbackEl);
            return;
          }
        }

        running = false;
        hadWrongThisQ = true;
        sound.playWrong();
        feedbackEl.className = 'feedback-box is-retry';
        feedbackEl.innerHTML = `<div class="fb-text">💡 조금 모자라요! 화살표를 더 이어 붙여 볼까요?</div>`;
        renderMaze();
      });
    }

    renderMaze();
  }

  /* --- 5) Drawing Trace Question (1 template = 1 question, 50% coverage, safe eraser, normal brush) --- */
  function mountDrawingTraceQuestion(bodyEl, feedbackEl, q) {
    const tpl = q.template;
    const W = 720;
    const H = 420;
    const NORMAL_BRUSH = 12;
    const ERASER_BRUSH = 24;
    const TARGET_PCT = 50;

    let activeCrayon = '#1e293b';
    let coveragePct = 0;
    const history = [];

    bodyEl.innerHTML = `
      <h3 class="quiz-prompt">${renderRichIcon(tpl.emoji)} ${escapeHtml(q.prompt)}</h3>

      <div class="draw-tools-row" style="justify-content:center;">
        <div class="color-dots">
          ${CRAYONS.map(
            (c) => `
            <button type="button" class="color-dot ${c === activeCrayon ? 'is-active' : ''} ${c === 'eraser' ? 'is-eraser' : ''}"
              data-crayon="${c}" style="background:${c === 'eraser' ? '#ffffff' : c}" title="${c === 'eraser' ? '지우개 (도안 점선은 안 지워져요!)' : '크레파스'}">
              ${c === 'eraser' ? '🧽' : ''}
            </button>`
          ).join('')}
        </div>
      </div>

      <div class="coverage-bar-wrap">
        <div class="coverage-meta">
          <span id="drawCovLabel">도안 점선 채우기: <strong>0%</strong> (${TARGET_PCT}% 이상 채우면 '작품 완성!'이 열려요!)</span>
          <span class="mini-pill">보통 굵기 · 지우개 점선 유지</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" id="drawCovFill" style="width:0%"></div></div>
      </div>

      <div class="writing-canvas-wrap">
        <canvas id="drawCanvas" width="${W}" height="${H}"></canvas>
      </div>

      <div class="board-btns" style="justify-content:center; margin-top:12px;">
        <button type="button" class="btn-secondary" id="btnUndoDraw">↩️ 되돌리기</button>
        <button type="button" class="btn-secondary" id="btnClearDraw">🧹 도화지 비우기</button>
        <button type="button" class="btn-primary" id="btnDoneDraw" disabled>🎨 작품 완성! (0% / ${TARGET_PCT}%)</button>
      </div>
    `;

    const displayCanvas = bodyEl.querySelector('#drawCanvas');
    const dCtx = displayCanvas.getContext('2d');
    const covLabel = bodyEl.querySelector('#drawCovLabel');
    const covFill = bodyEl.querySelector('#drawCovFill');
    const doneBtn = bodyEl.querySelector('#btnDoneDraw');

    // Offscreen 1: Visible dashed template layer (untouched by eraser)
    const tplCanvas = document.createElement('canvas');
    tplCanvas.width = W;
    tplCanvas.height = H;
    const tCtx = tplCanvas.getContext('2d');
    tCtx.strokeStyle = 'rgba(100, 116, 139, 0.58)';
    tCtx.lineWidth = 4;
    tCtx.setLineDash([9, 7]);
    strokeVectorShapes(tCtx, tpl.shapes);

    // Offscreen 2: Template hit mask
    const tplMaskCanvas = document.createElement('canvas');
    tplMaskCanvas.width = W;
    tplMaskCanvas.height = H;
    const tmCtx = tplMaskCanvas.getContext('2d', { willReadFrequently: true });
    tmCtx.strokeStyle = '#000000';
    tmCtx.lineWidth = 8;
    tmCtx.setLineDash([9, 7]);
    strokeVectorShapes(tmCtx, tpl.shapes);
    const templatePixels = extractMaskIndices(tmCtx, W, H, 80);

    // Offscreen 3: User ink layer
    const userCanvas = document.createElement('canvas');
    userCanvas.width = W;
    userCanvas.height = H;
    const uCtx = userCanvas.getContext('2d', { willReadFrequently: true });

    let drawing = false;
    let lastCheckTs = 0;

    function composite() {
      dCtx.clearRect(0, 0, W, H);
      dCtx.fillStyle = '#ffffff';
      dCtx.fillRect(0, 0, W, H);
      dCtx.drawImage(tplCanvas, 0, 0);
      dCtx.drawImage(userCanvas, 0, 0);
    }

    function updateCoverage(force = false) {
      const now = performance.now();
      if (!force && now - lastCheckTs < 120) return;
      lastCheckTs = now;

      coveragePct = measureCoveragePercent(uCtx, W, H, templatePixels, 60);
      const ready = coveragePct >= TARGET_PCT;
      if (ready && feedbackEl.classList.contains('is-retry')) {
        feedbackEl.className = 'feedback-box hidden';
        feedbackEl.innerHTML = '';
      }
      covFill.style.width = `${Math.min(100, Math.round((coveragePct / TARGET_PCT) * 100))}%`;
      covFill.classList.toggle('is-ready', ready);
      covLabel.innerHTML = ready
        ? `🎉 도안 점선 채우기: <strong>${coveragePct}%</strong> 달성! 이제 '작품 완성!' 버튼을 눌러 주세요!`
        : `도안 점선 채우기: <strong>${coveragePct}%</strong> (${TARGET_PCT}% 이상 채우면 '작품 완성!'이 열려요!)`;
      doneBtn.disabled = !ready || locked;
      doneBtn.textContent = ready ? '🎨 작품 완성!' : `🎨 작품 완성! (${coveragePct}% / ${TARGET_PCT}%)`;
    }

    function saveSnapshot() {
      if (history.length > 20) history.shift();
      history.push(uCtx.getImageData(0, 0, W, H));
    }

    function getPos(e) {
      const rect = displayCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * W,
        y: ((e.clientY - rect.top) / rect.height) * H,
      };
    }

    saveSnapshot();
    composite();

    displayCanvas.addEventListener('pointerdown', (e) => {
      if (locked) return;
      e.preventDefault();
      saveSnapshot();
      displayCanvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getPos(e);
      uCtx.save();
      uCtx.beginPath();
      uCtx.moveTo(p.x, p.y);
      uCtx.lineTo(p.x + 0.1, p.y + 0.1);
      uCtx.lineCap = 'round';
      uCtx.lineJoin = 'round';
      if (activeCrayon === 'eraser') {
        uCtx.globalCompositeOperation = 'destination-out';
        uCtx.lineWidth = ERASER_BRUSH;
        uCtx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        uCtx.globalCompositeOperation = 'source-over';
        uCtx.lineWidth = NORMAL_BRUSH;
        uCtx.strokeStyle = activeCrayon;
      }
      uCtx.stroke();
      uCtx.restore();
      composite();
      updateCoverage(true);
    });

    displayCanvas.addEventListener('pointermove', (e) => {
      if (!drawing || locked) return;
      const p = getPos(e);
      uCtx.save();
      uCtx.lineCap = 'round';
      uCtx.lineJoin = 'round';
      if (activeCrayon === 'eraser') {
        uCtx.globalCompositeOperation = 'destination-out';
        uCtx.lineWidth = ERASER_BRUSH;
        uCtx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        uCtx.globalCompositeOperation = 'source-over';
        uCtx.lineWidth = NORMAL_BRUSH;
        uCtx.strokeStyle = activeCrayon;
      }
      uCtx.lineTo(p.x, p.y);
      uCtx.stroke();
      uCtx.restore();
      composite();
      updateCoverage(false);
    });

    const stop = () => {
      if (!drawing) return;
      drawing = false;
      updateCoverage(true);
    };
    displayCanvas.addEventListener('pointerup', stop);
    displayCanvas.addEventListener('pointercancel', stop);

    bodyEl.querySelectorAll('[data-crayon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCrayon = btn.dataset.crayon;
        bodyEl.querySelectorAll('[data-crayon]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        sound.playTap();
      });
    });

    bodyEl.querySelector('#btnUndoDraw').addEventListener('click', () => {
      if (locked || history.length === 0) return;
      sound.playTap();
      const prev = history.pop();
      uCtx.putImageData(prev, 0, 0);
      composite();
      updateCoverage(true);
    });

    bodyEl.querySelector('#btnClearDraw').addEventListener('click', () => {
      if (locked) return;
      sound.playTap();
      saveSnapshot();
      uCtx.clearRect(0, 0, W, H);
      composite();
      updateCoverage(true);
    });

    doneBtn.addEventListener('click', () => {
      if (locked || coveragePct < TARGET_PCT) return;
      doneBtn.disabled = true;
      completeCurrentQuestion(q, feedbackEl);
    });
  }

  /* --- 6) Xylophone Song Question (1 guided song inside 60-day course!) --- */
  function mountXylophoneSongQuestion(bodyEl, feedbackEl, q) {
    const song = GUIDED_SONGS[q.songIndex % GUIDED_SONGS.length];
    let noteStep = 0;
    let demoPlaying = false;

    function renderSong() {
      const expectedIdx = locked ? -1 : song.notes[noteStep];
      bodyEl.innerHTML = `
        <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>
        <div class="song-sheet-head">
          <span class="mini-pill">${escapeHtml(song.name)} · 진행 ${noteStep} / ${song.notes.length}음</span>
          <div class="board-btns">
            <button type="button" class="btn-speak" id="btnDemoSongQ" ${demoPlaying || locked ? 'disabled' : ''}>${demoPlaying ? '🎵 연주 중...' : '▶ 미리 듣기'}</button>
            <button type="button" class="btn-secondary" id="btnRestartSongQ" ${locked ? 'disabled' : ''}>🔄 처음부터</button>
          </div>
        </div>
        <div class="song-sheet">
          ${song.notes
            .map((nIdx, i) => {
              const cls = i < noteStep || locked ? 'is-done' : i === noteStep ? 'is-now' : '';
              return `<span class="sheet-note ${cls}">${XYLO_BARS[nIdx].note}</span>`;
            })
            .join('')}
        </div>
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
      `;

      bodyEl.querySelector('#btnRestartSongQ')?.addEventListener('click', () => {
        if (locked) return;
        demoPlaying = false;
        noteStep = 0;
        sound.playTap();
        renderSong();
      });

      bodyEl.querySelector('#btnDemoSongQ')?.addEventListener('click', async () => {
        if (demoPlaying || locked) return;
        demoPlaying = true;
        renderSong();
        for (const nIdx of song.notes) {
          if (!demoPlaying || !bodyEl.isConnected || locked) break;
          sound.playXylophone(XYLO_BARS[nIdx].freq);
          const btn = bodyEl.querySelector(`[data-bar="${nIdx}"]`);
          btn?.classList.add('is-hit');
          setTimeout(() => btn?.classList.remove('is-hit'), 180);
          await new Promise((r) => setTimeout(r, 320));
        }
        demoPlaying = false;
        if (bodyEl.isConnected && !locked) renderSong();
      });

      bodyEl.querySelectorAll('[data-bar]').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          triggerBar(Number(btn.dataset.bar), btn);
        });
      });
    }

    function triggerBar(i, btnEl) {
      sound.playXylophone(XYLO_BARS[i].freq);
      if (btnEl) {
        btnEl.classList.add('is-hit');
        setTimeout(() => btnEl.classList.remove('is-hit'), 160);
      }
      if (locked || demoPlaying) return;
      if (i === song.notes[noteStep]) {
        noteStep += 1;
        if (noteStep >= song.notes.length) {
          renderSong();
          completeCurrentQuestion(q, feedbackEl);
        } else {
          renderSong();
        }
      }
    }

    const onKeyDown = (e) => {
      if (!bodyEl.isConnected || locked) return;
      const barIdx = XYLO_BARS.findIndex((b) => b.key === e.key.toLowerCase());
      if (barIdx !== -1) {
        triggerBar(barIdx, bodyEl.querySelector(`[data-bar="${barIdx}"]`));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    cleanupActiveKeyListener = () => window.removeEventListener('keydown', onKeyDown);

    renderSong();
  }

  function renderSummary() {
    clearKeyListener();
    const ratio = sessionQuestions.length > 0 ? firstTryCorrect / sessionQuestions.length : 1;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
    const remaining = Math.max(0, bank.length - solvedSet.size);

    sound.playFanfare();
    sound.speak(
      isSchoolDay
        ? `우와! ${unit.title} 전 과목 수업을 멋지게 마쳤어요! 별 ${stars}개를 받았어요!`
        : `우와! ${unit.title} 세트를 완료했어요! 별 ${stars}개를 받았어요!`
    );
    onComplete({ unitId: unit.id, dayNumber: unit.dayNumber, stars, sticker: unit.sticker });

    const isAttendance = !!(isSchoolDay && unit.isAttendanceSession);
    const isGraduated = isSchoolDay && (unit.dayNumber === totalCourseDays || completedDaysCount + 1 >= totalCourseDays);

    container.innerHTML = `
      <div class="activity-card summary-card" style="--accent:${color}">
        <div class="summary-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <h3 class="summary-title">${isSchoolDay ? `🎉 ${escapeHtml(unit.title)} 수업 완료!` : '참 잘했어요! 학습 완료!'}</h3>
        <p class="summary-sub">
          ${escapeHtml(isSchoolDay ? unit.desc : unit.title)} — 완료 ${sessionQuestions.length}개 활동
          ${
            !isSchoolDay && sessionMode === 'curated' && bank.length > ROUND_SIZE
              ? `<br/><strong>전체 문항 정복: ${solvedSet.size} / ${bank.length}문항</strong>${remaining > 0 ? ` (새 문항 ${remaining}개 남음!)` : ' 🎉 이 단원의 모든 문항을 정복했어요!'}`
              : ''
          }
        </p>
        ${
          isGraduated
            ? `<div class="grad-banner">
                <div class="grad-emoji">🎓🏆🎉</div>
                <h4>축하합니다! 초등학교 1학년 1학기 ${totalCourseDays}일 전 과정 완주!</h4>
                <p>국어·수학·학교·사람들·우리나라·탐험·코딩·음악·도화지·놀이 퀴즈까지 모두 해냈어요!</p>
              </div>`
            : ''
        }
        ${
          unit.sticker
            ? `<div class="sticker-earned">
                <span class="sticker-emoji">${renderRichIcon(unit.sticker.emoji)}</span>
                <div>
                  <div class="sticker-badge-label">칭찬 스티커 획득!</div>
                  <strong>${escapeHtml(unit.sticker.name)}</strong>
                </div>
              </div>`
            : ''
        }
        <div class="summary-actions">
          ${
            isAttendance
              ? `<button type="button" class="btn-dismiss-school" id="btnDismissSchool">🏠 하교하기 (앱 종료)</button>
                 <button type="button" class="btn-secondary" id="btnExploreMore">🔍 학교 더 둘러보기</button>`
              : isSchoolDay
              ? `<button type="button" class="btn-primary" id="btnSummaryRoadmap">📅 60일 시간표 보기</button>
                 <button type="button" class="btn-secondary" id="btnDoneUnit">📚 홈으로 돌아가기</button>`
              : `<button type="button" class="btn-primary" id="btnMoreRound">
                  ${remaining > 0 ? `✨ 새 문항 ${Math.min(ROUND_SIZE, remaining)}개 더 풀기` : '🔄 한 번 더 도전하기'}
                </button>
                ${
                  hasGenerator
                    ? `<button type="button" class="btn-secondary" id="btnInfMore">♾️ 무한 랜덤 연습</button>`
                    : ''
                }
                <button type="button" class="btn-secondary" id="btnDoneUnit">📚 목록으로 돌아가기</button>`
          }
        </div>
      </div>
    `;

    container.querySelector('#btnDismissSchool')?.addEventListener('click', () => {
      sound.playTap();
      onDismissSchool?.();
    });
    container.querySelector('#btnExploreMore')?.addEventListener('click', () => {
      sound.playTap();
      onExploreMore?.();
    });
    container.querySelector('#btnGoNextDay')?.addEventListener('click', () => {
      sound.playTap();
      onNextDay(unit.dayNumber + 1);
    });
    container.querySelector('#btnSummaryRoadmap')?.addEventListener('click', () => {
      sound.playTap();
      onOpenRoadmap();
    });
    container.querySelector('#btnMoreRound')?.addEventListener('click', () => {
      sound.playTap();
      if (sessionMode === 'infinite') pickInfiniteRound();
      else pickCuratedRound();
      renderQuestion();
    });
    container.querySelector('#btnInfMore')?.addEventListener('click', () => {
      sound.playTap();
      pickInfiniteRound();
      renderQuestion();
    });
    container.querySelector('#btnDoneUnit')?.addEventListener('click', () => {
      sound.playTap();
      onBack();
    });
  }

  pickCuratedRound();
  renderQuestion();
}

/* ============================================================================
 * 2. Standalone Rainbow Xylophone Playground (즐거운 생활 1단원)
 * ========================================================================== */
export function renderXylophone(container, { unit, color, onComplete }) {
  let activeSong = SONGS[1];
  let noteStep = 0;
  let songsFinished = 0;
  let demoPlaying = false;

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
            ? `<div class="song-sheet-head">
                <span class="mini-pill">진행: ${noteStep} / ${activeSong.notes.length}음</span>
                <div class="board-btns">
                  <button type="button" class="btn-speak" id="btnDemoSong" ${demoPlaying ? 'disabled' : ''}>${demoPlaying ? '🎵 연주 중...' : '▶ 미리 듣기'}</button>
                  <button type="button" class="btn-secondary" id="btnRestartSong">🔄 처음부터</button>
                </div>
              </div>
              <div class="song-sheet">
                ${activeSong.notes
                  .map((nIdx, i) => {
                    const cls = i < noteStep ? 'is-done' : i === noteStep ? 'is-now' : '';
                    return `<span class="sheet-note ${cls}">${XYLO_BARS[nIdx].note}</span>`;
                  })
                  .join('')}
              </div>`
            : `<div class="viz-caption" style="text-align:center;margin:10px 0;">자유롭게 무지개 건반을 눌러 나만의 멜로디를 연주해 보세요! (키보드 A~K 지원)</div>`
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
        demoPlaying = false;
        activeSong = SONGS.find((s) => s.id === b.dataset.song) || SONGS[0];
        noteStep = 0;
        sound.playTap();
        render();
      });
    });

    container.querySelector('#btnRestartSong')?.addEventListener('click', () => {
      demoPlaying = false;
      noteStep = 0;
      sound.playTap();
      render();
    });

    container.querySelector('#btnDemoSong')?.addEventListener('click', async () => {
      if (demoPlaying || activeSong.notes.length === 0) return;
      demoPlaying = true;
      render();
      const targetSong = activeSong;
      for (const nIdx of targetSong.notes) {
        if (!demoPlaying || !container.isConnected || activeSong !== targetSong) break;
        sound.playXylophone(XYLO_BARS[nIdx].freq);
        const btn = container.querySelector(`[data-bar="${nIdx}"]`);
        btn?.classList.add('is-hit');
        setTimeout(() => btn?.classList.remove('is-hit'), 180);
        await new Promise((r) => setTimeout(r, 340));
      }
      demoPlaying = false;
      if (container.isConnected) render();
    });

    container.querySelectorAll('[data-bar]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        triggerBar(Number(btn.dataset.bar), btn);
      });
    });
  }

  function triggerBar(i, btnEl) {
    sound.playXylophone(XYLO_BARS[i].freq);
    if (btnEl) {
      btnEl.classList.add('is-hit');
      setTimeout(() => btnEl.classList.remove('is-hit'), 160);
    }

    if (activeSong.notes.length > 0 && !demoPlaying && i === activeSong.notes[noteStep]) {
      noteStep += 1;
      if (noteStep >= activeSong.notes.length) {
        songsFinished += 1;
        noteStep = 0;
        setTimeout(() => {
          sound.playFanfare();
          sound.speak(`${activeSong.name} 연주를 멋지게 끝냈어요!`, { force: true });
          onComplete({ unitId: unit.id, stars: 3, sticker: unit.sticker });
          if (container.isConnected) render();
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
      triggerBar(idx, container.querySelector(`[data-bar="${idx}"]`));
    }
  };
  window.addEventListener('keydown', onKeyDown);

  render();
}
