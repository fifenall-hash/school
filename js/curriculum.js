/**
 * 새싹학교 1-1 — 2022 개정 교육과정 초등학교 1학년 1학기 전 교과 통합 로더
 */

import { KOREAN_SUBJECT } from './data/korean.js';
import { MATH_SUBJECT } from './data/math.js';
import { SCHOOL_SUBJECT } from './data/school.js';
import { PEOPLE_SUBJECT } from './data/people.js';
import { KOREA_SUBJECT } from './data/korea.js';
import { EXPLORE_SUBJECT } from './data/explore.js';
import { CODING_SUBJECT } from './data/coding.js';
import { JOY_SUBJECT } from './data/joy.js';

export const SUBJECTS = [
  KOREAN_SUBJECT,
  MATH_SUBJECT,
  SCHOOL_SUBJECT,
  PEOPLE_SUBJECT,
  KOREA_SUBJECT,
  EXPLORE_SUBJECT,
  CODING_SUBJECT,
  JOY_SUBJECT,
];

export const ALL_STICKERS = [
  ...SUBJECTS.flatMap((s) =>
    s.units.map((u) => ({
      ...u.sticker,
      subjectTitle: s.title,
      unitTitle: u.title,
      color: s.color,
    }))
  ),
  {
    id: 'st-daily',
    emoji: '🌟',
    name: '매일 등교 왕관',
    subjectTitle: '오늘의 학교 시간표',
    unitTitle: '오늘의 학교 수업 완료',
    color: '#f59e0b',
  },
  {
    id: 'st-graduate',
    emoji: '🎓',
    name: '1학년 1학기 60일 수료왕',
    subjectTitle: '1학기 60일 완주',
    unitTitle: '12주 60일 전 교과 완주!',
    color: '#0ea5e9',
  },
];

export function findSubject(subjectId) {
  return SUBJECTS.find((s) => s.id === subjectId) || null;
}

export function findUnit(unitId) {
  for (const s of SUBJECTS) {
    const u = s.units.find((x) => x.id === unitId);
    if (u) return { subject: s, unit: u };
  }
  return null;
}

export function getTotalQuestionCount() {
  return SUBJECTS.reduce(
    (sum, s) => sum + s.units.reduce((usum, u) => usum + (u.questions?.length || 0), 0),
    0
  );
}

/**
 * Generates a balanced Daily 5-Minute Mission (8 fresh questions across 국어 · 수학 · 통합교과 · 즐거운 생활)
 */
export function buildDailyMission() {
  const pickRandom = (arr, n) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, n);
  };

  const gatherQuestions = (subjectIds) =>
    SUBJECTS.filter((s) => subjectIds.includes(s.id)).flatMap((s) =>
      s.units
        .filter((u) => u.mode === 'quiz' && Array.isArray(u.questions))
        .flatMap((u) =>
          u.questions.map((q) => ({
            ...q,
            subjectBadge: `${s.icon} ${s.title}`,
          }))
        )
    );

  const ko = pickRandom(gatherQuestions(['korean']), 2);
  const ma = pickRandom(gatherQuestions(['math']), 2);
  const integrated = pickRandom(gatherQuestions(['school', 'people', 'korea', 'explore', 'joy']), 4);

  return {
    id: 'daily-mission',
    title: '🌟 오늘의 5분 종합 미션',
    desc: '국어 · 수학 · 통합교과 · 즐거운 생활에서 골고루 8문제를 풀어 봐요!',
    curriculumTag: '전 교과 5분 복습',
    sticker: { id: 'st-daily', emoji: '🌟', name: '매일 5분 왕관' },
    mode: 'quiz',
    questions: [...ko, ...ma, ...integrated],
  };
}
