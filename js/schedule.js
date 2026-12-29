/**
 * 새싹학교 1-1 — 1학기 16주 80일 진짜 학교 시간표 스케줄러
 *
 * 1일차~80일차를 순서대로 마치면 전 교과 550개 정선 문항
 * (객관식 + 국어 글자 조합 + 한글 따라 쓰기 포함)과
 * 코딩·실로폰·도화지 체험 활동을 빠짐없이 100% 완주할 수 있습니다.
 */

import { findUnit } from './curriculum.js';

export const TOTAL_WEEKS = 16;
export const DAYS_PER_WEEK = 5;
export const TOTAL_DAYS = TOTAL_WEEKS * DAYS_PER_WEEK; // 80 school days

export const WEEK_THEMES = [
  { week: 1, month: '3월', title: '두근두근 입학! 학교 탐방과 모음자', integrated: '학교 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (학교종이 땡땡땡)' },
  { week: 2, month: '3월', title: '교실 약속 익히기와 9까지의 수', integrated: '학교 1-1', labUnitId: 'jy-2', labHint: '🖍️ 새싹 도화지 (우리 학교 그리기)' },
  { week: 3, month: '3월', title: '안전한 등하굣길과 자음자 시작', integrated: '학교 1-1', labUnitId: 'cd-1', labHint: '🤖 코딩 기초 길찾기 (1~2단계)' },
  { week: 4, month: '4월', title: '학교 안전 마무리 · 인사말과 여러 가지 모양', integrated: '학교 · 사람들', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (나비야)' },
  { week: 5, month: '4월', title: '반갑게 인사해요 & 자음자 놀이', integrated: '사람들 1-1', labUnitId: 'cd-1', labHint: '🤖 코딩 기초 길찾기 (3~4단계)' },
  { week: 6, month: '4월', title: '사랑하는 우리 가족과 글자 만들기', integrated: '사람들 1-1', labUnitId: 'jy-2', labHint: '🖍️ 새싹 도화지 (봄 꽃동산)' },
  { week: 7, month: '5월', title: '다정한 이웃 예절과 덧셈·뺄셈 시작', integrated: '사람들 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (반짝반짝 작은 별)' },
  { week: 8, month: '5월', title: '우리 동네 고마운 직업과 글자 조합', integrated: '사람들 1-1', labUnitId: 'jy-2', labHint: '🖍️ 새싹 도화지 (예쁜 나비)' },
  { week: 9, month: '5월', title: '태극기·무궁화와 받침 없는 낱말', integrated: '우리나라 1-1', labUnitId: 'cd-2', labHint: '🚀 코딩 심화 길찾기 (5~6단계)' },
  { week: 10, month: '6월', title: '전통문화·명절과 덧셈·뺄셈 탄탄', integrated: '우리나라 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (떴다 떴다 비행기)' },
  { week: 11, month: '6월', title: '전통놀이와 길이·무게 비교하기', integrated: '우리나라 1-1', labUnitId: 'cd-2', labHint: '🚀 코딩 심화 길찾기 (7~8단계)' },
  { week: 12, month: '6월', title: '소중한 우리 땅 독도와 받침 있는 낱말', integrated: '우리나라 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (곰 세 마리)' },
  { week: 13, month: '6월', title: '봄·여름 동식물 관찰과 넓이·들이 비교', integrated: '탐험 1-1', labUnitId: 'jy-2', labHint: '🖍️ 새싹 도화지 (우주 탐험)' },
  { week: 14, month: '7월', title: '날씨·지구 지키기와 50까지의 수', integrated: '탐험 1-1', labUnitId: 'jy-1', labHint: '🎵 무지개 실로폰 (산토끼)' },
  { week: 15, month: '7월', title: '생활 과학 탐험과 또박또박 읽기', integrated: '탐험 1-1', labUnitId: 'cd-2', labHint: '🚀 코딩 심화 길찾기 (9단계)' },
  { week: 16, month: '7월', title: '1학기 총정리! 50까지의 수와 10단계 코딩', integrated: '탐험 1-1', labUnitId: 'cd-2', labHint: '🚀 코딩 심화 길찾기 (10단계 완주)' },
];

function buildTrackPlan(segments) {
  const plan = Array.from({ length: TOTAL_DAYS }, () => []);

  for (const seg of segments) {
    const found = findUnit(seg.unitId);
    const totalQ = found?.unit?.questions?.length || 0;
    const numDays = seg.endDay - seg.startDay + 1;

    if (seg.mode === 'exact-spread') {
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

// 1교시 국어 트랙 (192문항 전체 100% 순차 포함: 객관식 + 글자 조합 + 한글 쓰기)
const KOREAN_SEGMENTS = [
  { unitId: 'ko-1', startDay: 1, endDay: 13, mode: 'exact-spread' },  // 32문항 (모음자 22 + 쓰기 10)
  { unitId: 'ko-2', startDay: 14, endDay: 29, mode: 'exact-spread' }, // 38문항 (자음자 24 + 쓰기 14)
  { unitId: 'ko-3', startDay: 30, endDay: 43, mode: 'exact-spread' }, // 34문항 (글자조합 20 + 기초쓰기 14)
  { unitId: 'ko-4', startDay: 44, endDay: 55, mode: 'exact-spread' }, // 30문항 (받침없는낱말 22 + 쓰기 8)
  { unitId: 'ko-5', startDay: 56, endDay: 70, mode: 'exact-spread' }, // 36문항 (받침낱말 26 + 쓰기 10)
  { unitId: 'ko-6', startDay: 71, endDay: 80, mode: 'exact-spread' }, // 22문항 (또박또박 읽기)
];

// 2교시 수학 트랙 (80일 × 2문항 = 160슬롯, 단원당 16일: 20정선 문항 100% + 12동적 복습 문항)
const MATH_SEGMENTS = [
  { unitId: 'ma-1', startDay: 1, endDay: 16, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-2', startDay: 17, endDay: 32, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-3', startDay: 33, endDay: 48, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-4', startDay: 49, endDay: 64, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
  { unitId: 'ma-5', startDay: 65, endDay: 80, mode: 'fixed-per-day', perDay: 2, fallback: 'generator' },
];

// 3교시 통합교과 트랙 (학교 56 + 사람들 74 + 우리나라 54 + 탐험 54 = 238문항 100% 순차 배정)
const INTEGRATED_SEGMENTS = [
  // 학교 1-1 (Days 1–19, 56문항)
  { unitId: 'sc-1', startDay: 1, endDay: 6, mode: 'exact-spread' },
  { unitId: 'sc-2', startDay: 7, endDay: 12, mode: 'exact-spread' },
  { unitId: 'sc-3', startDay: 13, endDay: 19, mode: 'exact-spread' },
  // 사람들 1-1 (Days 20–44, 74문항: 인사 20 + 가족 18 + 이웃 18 + 직업 18)
  { unitId: 'pp-1', startDay: 20, endDay: 26, mode: 'exact-spread' },
  { unitId: 'pp-2', startDay: 27, endDay: 32, mode: 'exact-spread' },
  { unitId: 'pp-3', startDay: 33, endDay: 38, mode: 'exact-spread' },
  { unitId: 'pp-4', startDay: 39, endDay: 44, mode: 'exact-spread' },
  // 우리나라 1-1 (Days 45–62, 54문항)
  { unitId: 'kr-1', startDay: 45, endDay: 50, mode: 'exact-spread' },
  { unitId: 'kr-2', startDay: 51, endDay: 56, mode: 'exact-spread' },
  { unitId: 'kr-3', startDay: 57, endDay: 62, mode: 'exact-spread' },
  // 탐험 1-1 (Days 63–80, 54문항)
  { unitId: 'ex-1', startDay: 63, endDay: 68, mode: 'exact-spread' },
  { unitId: 'ex-2', startDay: 69, endDay: 74, mode: 'exact-spread' },
  { unitId: 'ex-3', startDay: 75, endDay: 80, mode: 'exact-spread' },
];

// 4교시 즐거운 생활 트랙 (20문항을 4일 간격으로 100% 균등 배정)
function buildJoyTrack() {
  const plan = Array.from({ length: TOTAL_DAYS }, () => []);
  const found = findUnit('jy-3');
  const totalQ = found?.unit?.questions?.length || 0;
  for (let i = 0; i < totalQ; i++) {
    const dayIdx = Math.min(TOTAL_DAYS - 1, (i + 1) * 4 - 1);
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

export function getNextSchoolDay(completedDays = []) {
  const doneSet = new Set(completedDays);
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    if (!doneSet.has(d)) return d;
  }
  return TOTAL_DAYS;
}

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
