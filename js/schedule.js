/**
 * 새싹학교 1-1 — 1학기 16주 80일 진짜 학교 시간표 스케줄러
 *
 * 실제 초등학교 1학년 1학기(3월~7월, 16주 × 주 5일 = 80일) 진도에 맞춰
 * 매일 1교시(국어) · 2교시(수학) · 3교시(통합교과) · 4교시(즐거운 생활/체험)를
 * 골고루 구성하며, 1일차~80일차를 순서대로 마치면 전 교과 474개 정선 문항과
 * 모든 체험 활동을 빠짐없이 100% 완주할 수 있습니다.
 */

import { findUnit } from './curriculum.js';

export const TOTAL_WEEKS = 16;
export const DAYS_PER_WEEK = 5;
export const TOTAL_DAYS = TOTAL_WEEKS * DAYS_PER_WEEK; // 80 school days

export const WEEK_THEMES = [
  { week: 1, month: '3월', title: '두근두근 입학! 학교 탐방과 모음자', integrated: '학교 1-1', labUnitId: 'ko-8', labHint: '✍️ 한글 따라 쓰기 칠판 (모음자)' },
  { week: 2, month: '3월', title: '우리 학교 공간과 9까지의 수', integrated: '학교 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (학교종이 땡땡땡)' },
  { week: 3, month: '3월', title: '함께 지키는 교실 약속과 자음자', integrated: '학교 1-1', labUnitId: 'ko-8', labHint: '✍️ 한글 따라 쓰기 칠판 (자음자)' },
  { week: 4, month: '4월', title: '안전한 등하굣길과 여러 가지 모양', integrated: '학교 1-1', labUnitId: 'jy-2', labHint: '🖍️ 새싹 도화지 (우리 학교 그리기)' },
  { week: 5, month: '4월', title: '사랑하는 우리 가족과 자음자 마무리', integrated: '사람들 1-1', labUnitId: 'ko-3', labHint: '🧩 글자 조합 연구소 (자음+모음)' },
  { week: 6, month: '4월', title: '이웃 배려 예절과 받침 없는 낱말', integrated: '사람들 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (나비야)' },
  { week: 7, month: '5월', title: '고마운 동네 이웃과 덧셈·뺄셈 시작', integrated: '사람들 1-1', labUnitId: 'ko-3', labHint: '🧩 글자 조합 연구소 (낱말 미션)' },
  { week: 8, month: '5월', title: '우리 동네 직업과 낱말 친해지기', integrated: '사람들 1-1', labUnitId: 'jy-2', labHint: '🖍️ 새싹 도화지 (봄 꽃동산)' },
  { week: 9, month: '5월', title: '태극기·무궁화와 받침 글자 읽기', integrated: '우리나라 1-1', labUnitId: 'ko-8', labHint: '✍️ 한글 따라 쓰기 칠판 (기초 글자)' },
  { week: 10, month: '6월', title: '한복·한옥 전통문화와 덧셈·뺄셈 탄탄', integrated: '우리나라 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (반짝반짝 작은 별)' },
  { week: 11, month: '6월', title: '신나는 전통놀이와 길이·무게 비교', integrated: '우리나라 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (떴다 떴다 비행기)' },
  { week: 12, month: '6월', title: '소중한 우리 땅 독도와 바른 인사말', integrated: '우리나라 1-1', labUnitId: 'ko-8', labHint: '✍️ 한글 따라 쓰기 칠판 (1학기 낱말)' },
  { week: 13, month: '6월', title: '봄·여름 동식물 관찰과 넓이·들이 비교', integrated: '탐험 1-1', labUnitId: 'ex-4', labHint: '🤖 언플러그드 코딩 (1~4단계)' },
  { week: 14, month: '7월', title: '지구 지키기와 50까지의 수 시작', integrated: '탐험 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (곰 세 마리·산토끼)' },
  { week: 15, month: '7월', title: '생활 과학 탐험과 또박또박 읽기', integrated: '탐험 1-1', labUnitId: 'ex-4', labHint: '🤖 언플러그드 코딩 (5~8단계)' },
  { week: 16, month: '7월', title: '1학기 총정리! 50까지의 수와 코딩 완주', integrated: '탐험 1-1', labUnitId: 'ex-4', labHint: '🤖 언플러그드 코딩 (9~10단계) & 🚀 우주 그리기' },
];

/**
 * Splits a list of items across `numDays` consecutively, guaranteeing every
 * single item is placed in order. If total slots exceed item count (e.g. for
 * weekly review), wraps cleanly over the unit's questions as review items.
 */
function buildTrackPlan(segments) {
  // Returns array of length TOTAL_DAYS; each entry = array of { unitId, qIndex, isReview, useGenerator }
  const plan = Array.from({ length: TOTAL_DAYS }, () => []);

  for (const seg of segments) {
    const found = findUnit(seg.unitId);
    const totalQ = found?.unit?.questions?.length || 0;
    const numDays = seg.endDay - seg.startDay + 1;

    if (seg.mode === 'exact-spread') {
      // Spread totalQ evenly across numDays (each day gets floor or ceil items, 100% exact coverage)
      let cursor = 0;
      for (let d = 0; d < numDays; d++) {
        const remainDays = numDays - d;
        const remainQ = totalQ - cursor;
        const take = Math.ceil(remainQ / remainDays);
        for (let k = 0; k < take && cursor < totalQ; k++) {
          plan[seg.startDay - 1 + d].push({
            unitId: seg.unitId,
            qIndex: cursor,
            isReview: false,
            useGenerator: false,
          });
          cursor += 1;
        }
      }
    } else if (seg.mode === 'fixed-per-day') {
      // Fixed `perDay` slots each day; exhausts all curated questions first, then fills remaining slots
      // either with procedural generator (for Math) or spaced review (for Korean)
      let cursor = 0;
      for (let d = 0; d < numDays; d++) {
        for (let k = 0; k < seg.perDay; k++) {
          if (cursor < totalQ) {
            plan[seg.startDay - 1 + d].push({
              unitId: seg.unitId,
              qIndex: cursor,
              isReview: false,
              useGenerator: false,
            });
            cursor += 1;
          } else if (seg.fallback === 'generator') {
            plan[seg.startDay - 1 + d].push({
              unitId: seg.unitId,
              qIndex: -1,
              isReview: true,
              useGenerator: true,
            });
          } else {
            // Spaced review of earlier questions in the same unit
            const reviewIdx = (cursor - totalQ) % totalQ;
            plan[seg.startDay - 1 + d].push({
              unitId: seg.unitId,
              qIndex: reviewIdx,
              isReview: true,
              useGenerator: false,
            });
            cursor += 1;
          }
        }
      }
    }
  }
  return plan;
}

// 1교시 국어 트랙 (80일 × 2문항 = 160슬롯, 원본 136문항 100% 순차 포함 + 단원 마무리 복습 24문항)
const KOREAN_SEGMENTS = [
  { unitId: 'ko-1', startDay: 1, endDay: 13, mode: 'fixed-per-day', perDay: 2, fallback: 'review' },
  { unitId: 'ko-2', startDay: 14, endDay: 27, mode: 'fixed-per-day', perDay: 2, fallback: 'review' },
  { unitId: 'ko-4', startDay: 28, endDay: 40, mode: 'fixed-per-day', perDay: 2, fallback: 'review' },
  { unitId: 'ko-5', startDay: 41, endDay: 55, mode: 'fixed-per-day', perDay: 2, fallback: 'review' },
  { unitId: 'ko-6', startDay: 56, endDay: 67, mode: 'fixed-per-day', perDay: 2, fallback: 'review' },
  { unitId: 'ko-7', startDay: 68, endDay: 80, mode: 'fixed-per-day', perDay: 2, fallback: 'review' },
];

// 2교시 수학 트랙 (80일 × 2문항 = 160슬롯, 단원당 16일: 20정선 문항 100% + 12동적 복습 문항)
const MATH_SEGMENTS = [
  { unitId: 'ma-1', startDay: 1, endDay: 16, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-2', startDay: 17, endDay: 32, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-3', startDay: 33, endDay: 48, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-4', startDay: 49, endDay: 64, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-5', startDay: 65, endDay: 80, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
];

// 3교시 통합교과 트랙 (학교 → 사람들 → 우리나라 → 탐험, 총 218문항 100% 순차 배정)
const INTEGRATED_SEGMENTS = [
  // 1~4주: 학교 1-1 (56문항)
  { unitId: 'sc-1', startDay: 1, endDay: 6, mode: 'exact-spread' },
  { unitId: 'sc-2', startDay: 7, endDay: 12, mode: 'exact-spread' },
  { unitId: 'sc-3', startDay: 13, endDay: 20, mode: 'exact-spread' },
  // 5~8주: 사람들 1-1 (54문항)
  { unitId: 'pp-1', startDay: 21, endDay: 26, mode: 'exact-spread' },
  { unitId: 'pp-2', startDay: 27, endDay: 33, mode: 'exact-spread' },
  { unitId: 'pp-3', startDay: 34, endDay: 40, mode: 'exact-spread' },
  // 9~12주: 우리나라 1-1 (54문항)
  { unitId: 'kr-1', startDay: 41, endDay: 46, mode: 'exact-spread' },
  { unitId: 'kr-2', startDay: 47, endDay: 53, mode: 'exact-spread' },
  { unitId: 'kr-3', startDay: 54, endDay: 60, mode: 'exact-spread' },
  // 13~16주: 탐험 1-1 (54문항)
  { unitId: 'ex-1', startDay: 61, endDay: 66, mode: 'exact-spread' },
  { unitId: 'ex-2', startDay: 67, endDay: 73, mode: 'exact-spread' },
  { unitId: 'ex-3', startDay: 74, endDay: 80, mode: 'exact-spread' },
];

// 4교시 즐거운 생활 트랙 (20문항을 16주 전체에 4일 간격으로 100% 균등 배정: 4, 8, 12, ..., 80일차)
function buildJoyTrack() {
  const plan = Array.from({ length: TOTAL_DAYS }, () => []);
  const found = findUnit('jy-3');
  const totalQ = found?.unit?.questions?.length || 0;
  for (let i = 0; i < totalQ; i++) {
    const dayIdx = Math.min(TOTAL_DAYS - 1, (i + 1) * 4 - 1); // 0-based: 3, 7, 11, ..., 79
    plan[dayIdx].push({
      unitId: 'jy-3',
      qIndex: i,
      isReview: false,
      useGenerator: false,
    });
  }
  return plan;
}

let _cachedTracks = null;

function getTracks() {
  if (!_cachedTracks) {
    _cachedTracks = {
      korean: buildTrackPlan(KOREAN_SEGMENTS),
      math: buildTrackPlan(MATH_SEGMENTS),
      integrated: buildTrackPlan(INTEGRATED_SEGMENTS),
      joy: buildJoyTrack(),
    };
  }
  return _cachedTracks;
}

/**
 * Returns lightweight metadata for any school day (1..80) for the 16-week timetable UI.
 */
export function getDayPlanMeta(dayNumber) {
  const clamped = Math.max(1, Math.min(TOTAL_DAYS, Number(dayNumber) || 1));
  const idx = clamped - 1;
  const week = Math.floor(idx / DAYS_PER_WEEK) + 1;
  const dayInWeek = (idx % DAYS_PER_WEEK) + 1;
  const weekInfo = WEEK_THEMES[week - 1];
  const tracks = getTracks();

  const describePeriod = (periodNum, items) => {
    if (!items || items.length === 0) return null;
    const first = findUnit(items[0].unitId);
    if (!first) return null;
    const reviewOnly = items.every((x) => x.isReview);
    return {
      period: periodNum,
      subjectId: first.subject.id,
      subjectIcon: first.subject.icon,
      subjectTitle: first.subject.title,
      color: first.subject.color,
      unitId: first.unit.id,
      unitTitle: first.unit.title,
      count: items.length,
      isReview: reviewOnly,
    };
  };

  const periods = [
    describePeriod(1, tracks.korean[idx]),
    describePeriod(2, tracks.math[idx]),
    describePeriod(3, tracks.integrated[idx]),
    describePeriod(4, tracks.joy[idx]),
  ].filter(Boolean);

  const totalQuestions = periods.reduce((acc, p) => acc + p.count, 0);

  return {
    dayNumber: clamped,
    week,
    dayInWeek,
    month: weekInfo.month,
    weekTitle: weekInfo.title,
    integratedBook: weekInfo.integrated,
    labUnitId: weekInfo.labUnitId,
    labHint: weekInfo.labHint,
    periods,
    totalQuestions,
  };
}

/**
 * Builds the executable quiz unit for a specific school day (1..80),
 * preserving exact source unit & question index so mastery syncs automatically!
 */
export function buildSchoolDayMission(dayNumber) {
  const meta = getDayPlanMeta(dayNumber);
  const idx = meta.dayNumber - 1;
  const tracks = getTracks();

  const materialize = (periodNum, items) => {
    const out = [];
    for (const item of items) {
      const found = findUnit(item.unitId);
      if (!found) continue;
      let qObj = null;
      if (item.useGenerator && typeof found.unit.generateQuestions === 'function') {
        qObj = found.unit.generateQuestions(1)[0];
      } else {
        qObj = found.unit.questions?.[item.qIndex];
      }
      if (!qObj) continue;

      out.push({
        ...qObj,
        periodNum,
        periodColor: found.subject.color,
        subjectBadge: `${periodNum}교시 · ${found.subject.icon} ${found.subject.title}${item.isReview ? ' 복습' : ''}`,
        unitBadge: found.unit.title,
        _sourceUnitId: item.useGenerator ? null : item.unitId,
        _origIdx: item.useGenerator ? -1 : item.qIndex,
      });
    }
    return out;
  };

  const questions = [
    ...materialize(1, tracks.korean[idx]),
    ...materialize(2, tracks.math[idx]),
    ...materialize(3, tracks.integrated[idx]),
    ...materialize(4, tracks.joy[idx]),
  ];

  return {
    id: `school-day-${meta.dayNumber}`,
    dayNumber: meta.dayNumber,
    week: meta.week,
    dayInWeek: meta.dayInWeek,
    title: `${meta.week}주차 ${meta.dayInWeek}일차 (${meta.dayNumber}일째 등교)`,
    desc: `${meta.month} · ${meta.weekTitle}`,
    curriculumTag: `${meta.month} · ${meta.week}주차 시간표`,
    sticker: meta.dayNumber === TOTAL_DAYS
      ? { id: 'st-graduate', emoji: '🎓', name: '1학년 1학기 수료왕' }
      : { id: 'st-daily', emoji: '🌟', name: '매일 등교 왕관' },
    mode: 'quiz',
    isSchoolDay: true,
    keepSessionOrder: true,
    periods: meta.periods,
    labUnitId: meta.labUnitId,
    labHint: meta.labHint,
    questions,
  };
}

/**
 * Returns the next incomplete day number (1..80). If all 80 days are done, returns 80.
 */
export function getNextSchoolDay(completedDays = []) {
  const doneSet = new Set(completedDays);
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    if (!doneSet.has(d)) return d;
  }
  return TOTAL_DAYS;
}

/**
 * Returns all 16 weeks grouped with their 5 day metadata entries for the roadmap UI.
 */
export function getSemesterRoadmap() {
  return WEEK_THEMES.map((w) => {
    const startDay = (w.week - 1) * DAYS_PER_WEEK + 1;
    const days = Array.from({ length: DAYS_PER_WEEK }, (_, i) => getDayPlanMeta(startDay + i));
    return {
      ...w,
      days,
    };
  });
}
