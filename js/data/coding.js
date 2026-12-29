/**
 * 코딩 (언플러그드 코딩) — 별도 독립 교과
 * 1단원: 4×4 기초 길찾기 (1~4단계)
 * 2단원: 5×5 심화 길찾기 (5~10단계)
 * 전 단계 BFS 최단경로 검증 완료
 */

export const CODING_SUBJECT = {
  id: 'coding',
  title: '코딩',
  bookBadge: '언플러그드 코딩',
  subtitle: '화살표 명령으로 로봇 길찾기 · 순서 생각하기 10단계 퍼즐',
  icon: '🤖',
  color: '#8b5cf6',
  softBg: '#f5f3ff',
  border: '#ddd6fe',
  tags: ['10단계 퍼즐', 'BFS 검증'],
  units: [
    {
      id: 'cd-1',
      title: '1단원 · 기초 코딩 길찾기 (1~4단계)',
      desc: '4×4 격자에서 화살표 명령을 순서대로 놓아 로봇을 목적지까지 안내해요.',
      curriculumTag: '코딩 · 기초 (4×4)',
      sticker: { id: 'st-cd1', emoji: '🤖', name: '기초 코더' },
      mode: 'coding-maze',
      mazeStart: 0,
      mazeEnd: 4,
    },
    {
      id: 'cd-2',
      title: '2단원 · 심화 코딩 길찾기 (5~10단계)',
      desc: '5×5 넓은 격자에서 장애물을 피해 가는 멋진 탐험 길을 만들어요!',
      curriculumTag: '코딩 · 심화 (5×5)',
      sticker: { id: 'st-cd2', emoji: '🚀', name: '마스터 코더' },
      mode: 'coding-maze',
      mazeStart: 4,
      mazeEnd: 10,
    },
  ],
};
