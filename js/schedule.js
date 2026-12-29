/**
 * 새싹학교 1-1 — 60일(12주) 전 과목 완성 학교 시간표 스케줄러
 *
 * 매일 전 과목을 골고루 경험하며 60일 만에 1학년 1학기 840문항 + 동요 6곡을 100% 완주합니다:
 *  1교시 국어 4문항 (4×60 = 240)
 *  2교시 수학 2문항 (2×60 = 120)
 *  3교시 학교 1문항 (1×60 = 60)
 *  4교시 사람들 2문항 (2×60 = 120)
 *  5교시 우리나라 1문항 (1×60 = 60)
 *  6교시 탐험 1문항 (1×60 = 60)
 *  7교시 코딩 1문항 (1×60 = 60)
 *  8교시 음악놀이 1곡 (6곡 매일 로테이션 × 10회 = 60)
 *  9교시 새싹 도화지 1문항 (1×60 = 60)
 * 10교시 음악·미술·신체 놀이 퀴즈 1문항 (1×60 = 60)
 */

import { SUBJECTS, findSubject } from './curriculum.js';
import { GUIDED_SONGS } from './activities.js';

export const TOTAL_WEEKS = 12;
export const DAYS_PER_WEEK = 5;
export const TOTAL_DAYS = TOTAL_WEEKS * DAYS_PER_WEEK; // 60 days

export const WEEK_THEMES = [
  { week: 1, month: '3월', title: '입학 첫 주! 모음자·9까지의 수·학교 탐방' },
  { week: 2, month: '3월', title: '모음자 쓰기와 학교·인사·기초 코딩' },
  { week: 3, month: '4월', title: '자음자 놀이와 여러 가지 모양 시작' },
  { week: 4, month: '4월', title: '자음자 마스터·가족 사랑·전통문화' },
  { week: 5, month: '4월', title: '글자를 만들어요! 자음+모음 조합 놀이' },
  { week: 6, month: '5월', title: '기초 글자 쓰기와 덧셈·뺄셈 시작' },
  { week: 7, month: '5월', title: '받침 없는 낱말과 이웃 배려·전통놀이' },
  { week: 8, month: '5월', title: '덧셈·뺄셈 탄탄과 5×5 코딩 탐험' },
  { week: 9, month: '6월', title: '받침 있는 낱말과 길이·무게 비교하기' },
  { week: 10, month: '6월', title: '받침 낱말 완성·우리 동네 고마운 직업' },
  { week: 11, month: '7월', title: '또박또박 읽기와 50까지의 수·6×6 코딩' },
  { week: 12, month: '7월', title: '1학기 총정리! 전 과목 840문항 60일 완주' },
];

/**
 * Flattens all quiz questions of a subject (or specific unit) in exact curriculum order.
 */
function flattenSubjectQuestions(subjectId, unitIdFilter = null) {
  const subj = findSubject(subjectId);
  if (!subj) return [];
  const out = [];
  for (const u of subj.units) {
    if (unitIdFilter && u.id !== unitIdFilter) continue;
    if (u.mode !== 'quiz' || !Array.isArray(u.questions)) continue;
    u.questions.forEach((q, qIdx) => {
      out.push({
        subject: subj,
        unit: u,
        qIndex: qIdx,
        question: q,
      });
    });
  }
  return out;
}

const DAILY_TRACKS_SPEC = [
  { period: 1, key: 'korean', subjectId: 'korean', unitId: null, perDay: 4, label: '국어', icon: '📖', color: '#ff6b6b' },
  { period: 2, key: 'math', subjectId: 'math', unitId: null, perDay: 2, label: '수학', icon: '🔢', color: '#3b82f6' },
  { period: 3, key: 'school', subjectId: 'school', unitId: null, perDay: 1, label: '학교', icon: '🏫', color: '#10b981' },
  { period: 4, key: 'people', subjectId: 'people', unitId: null, perDay: 2, label: '사람들', icon: '🤝', color: '#f59e0b' },
  { period: 5, key: 'korea', subjectId: 'korea', unitId: null, perDay: 1, label: '우리나라', icon: '[[KR]]', color: '#6366f1' },
  { period: 6, key: 'explore', subjectId: 'explore', unitId: null, perDay: 1, label: '탐험', icon: '🔍', color: '#06b6d4' },
  { period: 7, key: 'coding', subjectId: 'coding', unitId: null, perDay: 1, label: '코딩', icon: '🤖', color: '#8b5cf6' },
  { period: 8, key: 'music', subjectId: 'joy', unitId: 'jy-1', perDay: 1, label: '음악놀이', icon: '🎵', color: '#ec4899', isMusic: true },
  { period: 9, key: 'drawing', subjectId: 'joy', unitId: 'jy-2', perDay: 1, label: '도화지', icon: '🖍️', color: '#f43f5e' },
  { period: 10, key: 'joyquiz', subjectId: 'joy', unitId: 'jy-3', perDay: 1, label: '놀이퀴즈', icon: '🎭', color: '#d946ef' },
];

let _flattenedCache = null;

function getFlattenedTracks() {
  if (!_flattenedCache) {
    _flattenedCache = {};
    for (const spec of DAILY_TRACKS_SPEC) {
      if (!spec.isMusic) {
        _flattenedCache[spec.key] = flattenSubjectQuestions(spec.subjectId, spec.unitId);
      }
    }
  }
  return _flattenedCache;
}

export function getDayPlanMeta(dayNumber) {
  const clamped = Math.max(1, Math.min(TOTAL_DAYS, Number(dayNumber) || 1));
  const idx = clamped - 1;
  const week = Math.floor(idx / DAYS_PER_WEEK) + 1;
  const dayInWeek = (idx % DAYS_PER_WEEK) + 1;
  const weekInfo = WEEK_THEMES[week - 1];
  const tracks = getFlattenedTracks();
  const song = GUIDED_SONGS[idx % GUIDED_SONGS.length];

  const periods = DAILY_TRACKS_SPEC.map((spec) => {
    if (spec.isMusic) {
      return {
        period: spec.period,
        subjectId: spec.subjectId,
        subjectIcon: spec.icon,
        subjectTitle: spec.label,
        color: spec.color,
        unitId: 'jy-1',
        unitTitle: song.name,
        count: 1,
      };
    }
    const list = tracks[spec.key] || [];
    const start = idx * spec.perDay;
    const first = list[start];
    return {
      period: spec.period,
      subjectId: spec.subjectId,
      subjectIcon: spec.icon,
      subjectTitle: spec.label,
      color: spec.color,
      unitId: first?.unit?.id || null,
      unitTitle: first?.unit?.title || spec.label,
      count: spec.perDay,
    };
  });

  const totalQuestions = periods.reduce((acc, p) => acc + p.count, 0);

  return {
    dayNumber: clamped,
    week,
    dayInWeek,
    month: weekInfo.month,
    weekTitle: weekInfo.title,
    songName: song.name,
    periods,
    totalQuestions,
  };
}

export function buildSchoolDayMission(dayNumber) {
  const meta = getDayPlanMeta(dayNumber);
  const idx = meta.dayNumber - 1;
  const tracks = getFlattenedTracks();
  const songIndex = idx % GUIDED_SONGS.length;
  const song = GUIDED_SONGS[songIndex];

  const questions = [];

  for (const spec of DAILY_TRACKS_SPEC) {
    if (spec.isMusic) {
      questions.push({
        qType: 'xylophone-song',
        songIndex,
        prompt: `오늘의 음악놀이! 무지개 실로폰으로 "${song.name}"을 연주해 보세요!`,
        explain: `"${song.name}" 연주를 정말 멋지게 끝냈어요!`,
        periodNum: spec.period,
        periodColor: spec.color,
        subjectBadge: `${spec.period}교시 · ${spec.icon} ${spec.label}`,
        unitBadge: song.name,
        _sourceUnitId: null,
        _origIdx: -1,
      });
      continue;
    }

    const list = tracks[spec.key] || [];
    const start = idx * spec.perDay;
    for (let k = 0; k < spec.perDay; k++) {
      const entry = list[start + k];
      if (!entry) continue;
      questions.push({
        ...entry.question,
        periodNum: spec.period,
        periodColor: spec.color,
        subjectBadge: `${spec.period}교시 · ${spec.icon} ${spec.label}`,
        unitBadge: entry.unit.title,
        _sourceUnitId: entry.unit.id,
        _origIdx: entry.qIndex,
      });
    }
  }

  return {
    id: `school-day-${meta.dayNumber}`,
    dayNumber: meta.dayNumber,
    week: meta.week,
    dayInWeek: meta.dayInWeek,
    title: `${meta.week}주차 ${meta.dayInWeek}일차 (${meta.dayNumber} / ${TOTAL_DAYS}일)`,
    desc: `${meta.month} · ${meta.weekTitle}`,
    curriculumTag: `${meta.month} · ${meta.week}주차 전 과목 시간표`,
    sticker:
      meta.dayNumber === TOTAL_DAYS
        ? { id: 'st-graduate', emoji: '🎓', name: '1학년 1학기 60일 수료왕' }
        : { id: 'st-daily', emoji: '🌟', name: '매일 등교 왕관' },
    mode: 'quiz',
    isSchoolDay: true,
    keepSessionOrder: true,
    periods: meta.periods,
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
