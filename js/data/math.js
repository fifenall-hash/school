/**
 * 수학 1-1 — 2022 개정 교육과정 초등학교 1학년 1학기
 * 5개 전 단원: 정선 100문항 + 단원별 무한 랜덤 문제 생성기 (1학기 내내 무한 복습 가능)
 */

const ORDINAL_KO = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
const COUNT_EMOJIS = [
  { emoji: '🍎', name: '사과', unit: '개' },
  { emoji: '🍊', name: '귤', unit: '개' },
  { emoji: '🍓', name: '딸기', unit: '개' },
  { emoji: '⭐', name: '별', unit: '개' },
  { emoji: '🎈', name: '풍선', unit: '개' },
  { emoji: '🍪', name: '과자', unit: '개' },
  { emoji: '🐥', name: '병아리', unit: '마리' },
  { emoji: '🌸', name: '꽃', unit: '송이' },
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeNumericChoices(answer, minVal, maxVal, suffix = '') {
  const set = new Set([answer]);
  let guard = 0;
  while (set.size < 4 && guard < 60) {
    guard += 1;
    const offset = randInt(-3, 3);
    const cand = answer + offset;
    if (cand >= minVal && cand <= maxVal && cand !== answer) {
      set.add(cand);
    }
  }
  for (let v = minVal; set.size < 4 && v <= maxVal; v++) {
    set.add(v);
  }
  const arr = [...set];
  return {
    choices: arr.map((n) => `${n}${suffix}`),
    answer: arr.indexOf(answer),
  };
}

function genUnit1(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const kind = i % 4;
    if (kind === 0) {
      const item = COUNT_EMOJIS[randInt(0, COUNT_EMOJIS.length - 1)];
      const n = randInt(1, 9);
      const { choices, answer } = makeNumericChoices(n, 1, 9, item.unit);
      out.push({
        visual: { type: 'count-items', emoji: item.emoji, count: n },
        prompt: `${item.name}은(는) 모두 몇 ${item.unit}일까요?`,
        choices,
        answer,
        explain: `차례대로 세어 보면 모두 ${n}${item.unit}예요!`,
      });
    } else if (kind === 1) {
      const n = randInt(1, 8);
      const { choices, answer } = makeNumericChoices(n + 1, 1, 9);
      out.push({
        visual: { type: 'big-char', char: String(n), hint: '1만큼 더 큰 수는?' },
        prompt: `${n}보다 1 더 큰 수는 무엇일까요?`,
        choices,
        answer,
        explain: `${n} 바로 다음 수는 ${n + 1}이에요!`,
      });
    } else if (kind === 2) {
      const n = randInt(2, 9);
      const { choices, answer } = makeNumericChoices(n - 1, 0, 9);
      out.push({
        visual: { type: 'big-char', char: String(n), hint: '1만큼 더 작은 수는?' },
        prompt: `${n}보다 1 더 작은 수는 무엇일까요?`,
        choices,
        answer,
        explain: `${n} 바로 앞의 수는 ${n - 1}이에요!`,
      });
    } else {
      let a = randInt(1, 9);
      let b = randInt(1, 9);
      while (a === b) b = randInt(1, 9);
      const askBigger = randInt(0, 1) === 0;
      const ans = askBigger ? Math.max(a, b) : Math.min(a, b);
      const other = askBigger ? Math.min(a, b) : Math.max(a, b);
      const decoy = randInt(1, 9);
      const cSet = new Set([String(ans), String(other), '서로 같아요', String(decoy === ans || decoy === other ? 0 : decoy)]);
      const choices = [...cSet].slice(0, 4);
      out.push({
        visual: { type: 'big-char', char: `${a}  🆚  ${b}`, hint: askBigger ? '더 큰 수 찾기' : '더 작은 수 찾기' },
        prompt: `${a}와 ${b} 중에서 더 ${askBigger ? '큰' : '작은'} 수는 무엇일까요?`,
        choices,
        answer: choices.indexOf(String(ans)),
        explain: `${Math.max(a, b)}이(가) ${Math.min(a, b)}보다 더 큰 수이므로 정답은 ${ans}이에요!`,
      });
    }
  }
  return out;
}

function genUnit2(count) {
  const pool = [
    { emoji: '🎲', name: '주사위', shape: 0 },
    { emoji: '📦', name: '택배 상자', shape: 0 },
    { emoji: '📚', name: '두꺼운 책', shape: 0 },
    { emoji: '🧱', name: '네모 벽돌', shape: 0 },
    { emoji: '🎁', name: '선물 상자', shape: 0 },
    { emoji: '🥫', name: '음료수 캔', shape: 1 },
    { emoji: '🥁', name: '북', shape: 1 },
    { emoji: '🧻', name: '두루마리 휴지', shape: 1 },
    { emoji: '🔋', name: '건전지', shape: 1 },
    { emoji: '⚽', name: '축구공', shape: 2 },
    { emoji: '🏀', name: '농구공', shape: 2 },
    { emoji: '🍊', name: '동그란 오렌지', shape: 2 },
    { emoji: '🌍', name: '지구본', shape: 2 },
    { emoji: '🎱', name: '당구공', shape: 2 },
  ];
  const shapeNames = ['상자 모양', '둥근기둥 모양', '공 모양', '별 모양'];
  const out = [];
  for (let i = 0; i < count; i++) {
    const it = pool[randInt(0, pool.length - 1)];
    out.push({
      visual: { type: 'emoji-card', emoji: it.emoji, label: it.name },
      prompt: `${it.name}은(는) 어떤 모양과 닮았을까요?`,
      choices: shapeNames,
      answer: it.shape,
      explain: `${it.name}은(는) ${shapeNames[it.shape]}과 닮았어요!`,
    });
  }
  return out;
}

function genUnit3(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const kind = i % 3;
    const item = COUNT_EMOJIS[randInt(0, COUNT_EMOJIS.length - 1)];
    if (kind === 0) {
      const a = randInt(1, 5);
      const b = randInt(1, 9 - a);
      const ans = a + b;
      const { choices, answer } = makeNumericChoices(ans, 1, 9);
      out.push({
        visual: { type: 'math-add', emoji: item.emoji, a, b },
        prompt: `${item.name} ${a}${item.unit}와 ${b}${item.unit}를 합하면 모두 얼마일까요? (${a} + ${b})`,
        choices,
        answer,
        explain: `${a} + ${b} = ${ans}이에요!`,
      });
    } else if (kind === 1) {
      const total = randInt(3, 9);
      const remove = randInt(1, total);
      const ans = total - remove;
      const { choices, answer } = makeNumericChoices(ans, 0, 9);
      out.push({
        visual: { type: 'math-sub', emoji: item.emoji, total, remove },
        prompt: `${item.name} ${total}${item.unit} 중 ${remove}${item.unit}를 덜어내면 몇 ${item.unit}가 남을까요? (${total} - ${remove})`,
        choices,
        answer,
        explain: `${total} - ${remove} = ${ans}이에요!`,
      });
    } else {
      const total = randInt(4, 9);
      const left = randInt(1, total - 1);
      const right = total - left;
      const { choices, answer } = makeNumericChoices(right, 1, 9);
      out.push({
        visual: { type: 'number-bond', total, left, right: '?' },
        prompt: `${total}을(를) ${left}와(과) ( ? )로 가를 수 있어요. 빈칸에 알맞은 수는?`,
        choices,
        answer,
        explain: `${left}와 ${right}을(를) 모으면 ${total}이(가) 돼요!`,
      });
    }
  }
  return out;
}

function genUnit4(count) {
  const lenPairs = [
    ['파란 연필', '#3b82f6', '빨간 연필', '#ef4444'],
    ['초록 리본', '#10b981', '노란 리본', '#f59e0b'],
    ['보라 빨대', '#8b5cf6', '분홍 빨대', '#ec4899'],
  ];
  const weightPairs = [
    ['🍉 수박', '🍓 딸기'],
    ['🐘 코끼리', '🐥 병아리'],
    ['🎒 무거운 책가방', '✏️ 연필 한 자루'],
    ['🐻 큰 곰', '🐁 작은 생쥐'],
    ['🎃 호박', '🍒 체리'],
  ];
  const out = [];
  for (let i = 0; i < count; i++) {
    if (i % 2 === 0) {
      const [n1, c1, n2, c2] = lenPairs[randInt(0, lenPairs.length - 1)];
      const firstLonger = randInt(0, 1) === 0;
      const p1 = firstLonger ? randInt(72, 92) : randInt(28, 48);
      const p2 = firstLonger ? randInt(28, 48) : randInt(72, 92);
      const askLonger = randInt(0, 1) === 0;
      const ansIdx = askLonger ? (firstLonger ? 0 : 1) : firstLonger ? 1 : 0;
      out.push({
        visual: {
          type: 'compare-length',
          items: [
            { label: n1, pct: p1, color: c1 },
            { label: n2, pct: p2, color: c2 },
          ],
        },
        prompt: `두 물건 중에서 더 ${askLonger ? '긴' : '짧은'} 것은 어느 것일까요?`,
        choices: [n1, n2, '길이가 같아요', '알 수 없어요'],
        answer: ansIdx,
        explain: `끝을 맞추어 비교하면 ${ansIdx === 0 ? n1 : n2}이(가) 더 ${askLonger ? '길어요' : '짧아요'}!`,
      });
    } else {
      const [heavy, light] = weightPairs[randInt(0, weightPairs.length - 1)];
      const heavySide = randInt(0, 1) === 0 ? 'left' : 'right';
      const askHeavy = randInt(0, 1) === 0;
      out.push({
        visual: { type: 'compare-weight', heavy, light, heavySide },
        prompt: `시소를 보고 더 ${askHeavy ? '무거운' : '가벼운'} 것을 찾아보세요.`,
        choices: [heavy, light, '무게가 같아요', '알 수 없어요'],
        answer: askHeavy ? 0 : 1,
        explain: askHeavy
          ? `시소가 아래로 내려간 ${heavy}이(가) 더 무거워요!`
          : `시소가 위로 올라간 ${light}이(가) 더 가벼워요!`,
      });
    }
  }
  return out;
}

function genUnit5(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const kind = i % 3;
    if (kind === 0) {
      const tens = randInt(1, 4);
      const ones = randInt(0, 9);
      const val = tens * 10 + ones;
      const { choices, answer } = makeNumericChoices(val, 10, 50);
      out.push({
        visual: { type: 'base10', tens, ones },
        prompt: `10개씩 묶음 ${tens}개와 낱개 ${ones}개는 얼마일까요?`,
        choices,
        answer,
        explain: `10이 ${tens}개(${tens * 10})와 낱개 ${ones}개가 모이면 ${val}이에요!`,
      });
    } else if (kind === 1) {
      const n = randInt(10, 49);
      const { choices, answer } = makeNumericChoices(n + 1, 10, 50);
      out.push({
        visual: { type: 'big-char', char: `${n}  ·  □`, hint: '1만큼 더 큰 수는?' },
        prompt: `${n}보다 1 더 큰 수는 무엇일까요?`,
        choices,
        answer,
        explain: `${n} 바로 다음 수는 ${n + 1}이에요!`,
      });
    } else {
      let a = randInt(11, 50);
      let b = randInt(11, 50);
      while (a === b) b = randInt(11, 50);
      const askBigger = randInt(0, 1) === 0;
      const ans = askBigger ? Math.max(a, b) : Math.min(a, b);
      const other = askBigger ? Math.min(a, b) : Math.max(a, b);
      const c3 = Math.min(50, Math.max(10, ans + (ans < 45 ? 5 : -5)));
      const choices = [String(ans), String(other), '서로 같아요', String(c3 === other ? 10 : c3)];
      out.push({
        visual: { type: 'big-char', char: `${a}  🆚  ${b}`, hint: '10의 자리부터 비교해요' },
        prompt: `${a}와 ${b} 중에서 더 ${askBigger ? '큰' : '작은'} 수는 무엇일까요?`,
        choices,
        answer: 0,
        explain: `10개씩 묶음과 낱개를 비교하면 ${ans}이(가) 더 ${askBigger ? '커요' : '작아요'}!`,
      });
    }
  }
  return out;
}

export const MATH_SUBJECT = {
  id: 'math',
  title: '수학',
  bookBadge: '수학 1-1',
  subtitle: '9까지의 수 · 여러 가지 모양 · 덧셈과 뺄셈 · 비교하기 · 50까지의 수',
  icon: '🔢',
  color: '#3b82f6',
  softBg: '#eff6ff',
  border: '#bfdbfe',
  tags: ['120문항', '♾️ 무한 랜덤 연습'],
  units: [
    {
      id: 'ma-1',
      title: '1단원 · 9까지의 수',
      desc: '0부터 9까지 세고, 순서(몇째)와 수의 크기를 비교해요.',
      curriculumTag: '수학 1-1',
      sticker: { id: 'st-ma1', emoji: '🍎', name: '수 세기 달인' },
      mode: 'quiz',
      generateQuestions: genUnit1,
      questions: [
        {
          visual: { type: 'count-items', emoji: '🍎', count: 6 },
          prompt: '사과는 모두 몇 개일까요?',
          choices: ['5개', '6개', '7개', '8개'],
          answer: 1,
          explain: '하나, 둘, 셋, 넷, 다섯, 여섯! 사과는 모두 6개예요.',
        },
        {
          visual: { type: 'count-items', emoji: '⭐', count: 8 },
          prompt: '별은 모두 몇 개일까요?',
          choices: ['6개', '7개', '8개', '9개'],
          answer: 2,
          explain: '차례대로 세어 보면 별은 8개(여덟)예요!',
        },
        {
          visual: { type: 'count-items', emoji: '🐥', count: 9 },
          prompt: '병아리는 모두 몇 마리일까요?',
          choices: ['7마리', '8마리', '9마리', '5마리'],
          answer: 2,
          explain: '병아리는 모두 9마리(아홉)예요!',
        },
        {
          visual: { type: 'count-items', emoji: '🍓', count: 0 },
          prompt: '접시에 딸기가 하나도 없어요. 수로 어떻게 쓸까요?',
          choices: ['0', '1', '2', '9'],
          answer: 0,
          explain: '아무것도 없을 때는 숫자 "0(영)"으로 나타내요!',
        },
        {
          visual: { type: 'count-items', emoji: '🎈', count: 4 },
          prompt: '풍선은 모두 몇 개일까요?',
          choices: ['3개', '4개', '5개', '6개'],
          answer: 1,
          explain: '풍선은 하나, 둘, 셋, 넷! 모두 4개예요.',
        },
        {
          visual: { type: 'count-items', emoji: '🌸', count: 7 },
          prompt: '꽃은 모두 몇 송이일까요?',
          choices: ['5송이', '6송이', '7송이', '8송이'],
          answer: 2,
          explain: '차례대로 세면 꽃은 7송이(일곱)예요!',
        },
        {
          visual: { type: 'ordinal-row', items: ['🐶', '🐱', '🐰', '🐻', '🐼'], targetIndex: 2, from: 'left' },
          prompt: '왼쪽부터 셀 때, 🐰 토끼는 몇째일까요?',
          choices: ['첫째', '둘째', '셋째', '넷째'],
          answer: 2,
          explain: '강아지(첫째), 고양이(둘째), 토끼는 셋째예요!',
        },
        {
          visual: { type: 'ordinal-row', items: ['🍎', '🍌', '🍇', '🍊', '🍉'], targetIndex: 4, from: 'left' },
          prompt: '왼쪽부터 셀 때, 🍉 수박은 몇째일까요?',
          choices: ['셋째', '넷째', '다섯째', '둘째'],
          answer: 2,
          explain: '사과(1), 바나나(2), 포도(3), 귤(4), 수박은 다섯째예요!',
        },
        {
          visual: { type: 'ordinal-row', items: ['🚗', '🚌', '🚒', '🚓', '🚑'], targetIndex: 1, from: 'left' },
          prompt: '왼쪽부터 셀 때, 🚌 버스는 몇째일까요?',
          choices: ['첫째', '둘째', '셋째', '넷째'],
          answer: 1,
          explain: '자동차 다음인 버스는 왼쪽에서 둘째예요!',
        },
        {
          visual: { type: 'ordinal-row', items: ['🐶', '🐱', '🐰', '🐻', '🐼'], targetIndex: 3, from: 'right' },
          prompt: '오른쪽부터 셀 때, 🐻 곰은 몇째일까요?',
          choices: ['첫째', '둘째', '셋째', '넷째'],
          answer: 1,
          explain: '오른쪽 끝 판다가 첫째, 바로 옆 곰은 둘째예요!',
        },
        {
          visual: { type: 'big-char', char: '5', hint: '1만큼 더 큰 수는?' },
          prompt: '5보다 1 더 큰 수는 무엇일까요?',
          choices: ['4', '6', '7', '8'],
          answer: 1,
          explain: '5 다음 수는 6이에요. 5보다 1 더 큰 수는 6!',
        },
        {
          visual: { type: 'big-char', char: '7', hint: '1만큼 더 작은 수는?' },
          prompt: '7보다 1 더 작은 수는 무엇일까요?',
          choices: ['5', '6', '8', '9'],
          answer: 1,
          explain: '7 바로 앞의 수는 6이에요!',
        },
        {
          visual: { type: 'big-char', char: '8', hint: '1만큼 더 큰 수는?' },
          prompt: '8보다 1 더 큰 수는 무엇일까요?',
          choices: ['7', '8', '9', '6'],
          answer: 2,
          explain: '8보다 1 더 큰 수는 9예요!',
        },
        {
          visual: { type: 'big-char', char: '1', hint: '1만큼 더 작은 수는?' },
          prompt: '1보다 1 더 작은 수는 무엇일까요?',
          choices: ['0', '2', '3', '9'],
          answer: 0,
          explain: '1에서 1만큼 줄어들면 0이 돼요!',
        },
        {
          visual: { type: 'big-char', char: '4  🆚  8', hint: '크기 비교' },
          prompt: '4와 8 중에서 더 큰 수는 무엇일까요?',
          choices: ['4', '8', '서로 같아요', '0'],
          answer: 1,
          explain: '8이 4보다 더 큰 수예요!',
        },
        {
          visual: { type: 'big-char', char: '9  🆚  3', hint: '크기 비교' },
          prompt: '9와 3 중에서 더 작은 수는 무엇일까요?',
          choices: ['9', '3', '서로 같아요', '6'],
          answer: 1,
          explain: '3이 9보다 더 작은 수예요!',
        },
        {
          visual: { type: 'big-char', char: '3 · 4 · □ · 6', hint: '수의 순서' },
          prompt: '빈칸 □에 들어갈 알맞은 수는 무엇일까요?',
          choices: ['2', '5', '7', '8'],
          answer: 1,
          explain: '3, 4, 5, 6! 빈칸에는 5가 들어가요.',
        },
        {
          visual: { type: 'big-char', char: '9 · 8 · 7 · □', hint: '거꾸로 세기' },
          prompt: '거꾸로 셀 때 빈칸 □에 들어갈 수는 무엇일까요?',
          choices: ['5', '6', '8', '4'],
          answer: 1,
          explain: '9, 8, 7 다음 거꾸로 세면 6이에요!',
        },
        {
          visual: { type: 'big-char', char: '일곱', hint: '숫자로 나타내기' },
          prompt: '"일곱"을 숫자로 바르게 쓴 것은 무엇일까요?',
          choices: ['6', '7', '8', '9'],
          answer: 1,
          explain: '7은 "칠" 또는 "일곱"이라고 읽어요!',
        },
        {
          visual: { type: 'big-char', char: '여덟', hint: '숫자로 나타내기' },
          prompt: '"여덟"을 숫자로 바르게 쓴 것은 무엇일까요?',
          choices: ['6', '7', '8', '9'],
          answer: 2,
          explain: '8은 "팔" 또는 "여덟"이라고 읽어요!',
        },
        {
          visual: { type: 'count-items', emoji: '🍪', count: 5 },
          prompt: '과자는 모두 몇 개일까요?',
          choices: ['4개', '5개', '6개', '7개'],
          answer: 1,
          explain: '하나, 둘, 셋, 넷, 다섯! 과자는 5개예요.',
        },
        {
          visual: { type: 'count-items', emoji: '🍊', count: 3 },
          prompt: '귤은 모두 몇 개일까요?',
          choices: ['2개', '3개', '4개', '5개'],
          answer: 1,
          explain: '귤은 하나, 둘, 셋! 3개예요.',
        },
        {
          visual: { type: 'big-char', char: '아홉', hint: '숫자로 나타내기' },
          prompt: '"아홉"을 숫자로 바르게 쓴 것은 무엇일까요?',
          choices: ['7', '8', '9', '6'],
          answer: 2,
          explain: '9는 "구" 또는 "아홉"이라고 읽어요!',
        },
        {
          visual: { type: 'big-char', char: '6  🆚  2', hint: '크기 비교' },
          prompt: '6과 2 중에서 더 큰 수는 무엇일까요?',
          choices: ['6', '2', '서로 같아요', '4'],
          answer: 0,
          explain: '6이 2보다 더 큰 수예요!',
        },
      ],
    },
    {
      id: 'ma-2',
      title: '2단원 · 여러 가지 모양',
      desc: '상자 모양, 둥근기둥 모양, 공 모양의 특징과 주변 물건을 찾아요.',
      curriculumTag: '수학 1-1',
      sticker: { id: 'st-ma2', emoji: '🧊', name: '도형 탐험가' },
      mode: 'quiz',
      generateQuestions: genUnit2,
      questions: [
        {
          visual: { type: 'shape-3d', shape: 'box' },
          prompt: '뾰족한 부분이 있고 평평한 면이 있는 이 모양의 이름은?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '별 모양'],
          answer: 0,
          explain: '각이 져 있고 평평한 면으로 이루어진 "상자 모양"이에요!',
        },
        {
          visual: { type: 'shape-3d', shape: 'cylinder' },
          prompt: '위아래는 둥글고 평평하며, 눕히면 굴러가는 이 모양은?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '세모 모양'],
          answer: 1,
          explain: '음료수 캔이나 딱풀처럼 생긴 "둥근기둥 모양"이에요!',
        },
        {
          visual: { type: 'shape-3d', shape: 'sphere' },
          prompt: '어느 쪽으로 밀어도 데굴데굴 잘 굴러가는 이 모양은?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '네모 모양'],
          answer: 2,
          explain: '어느 방향으로도 둥글게 굴러가는 "공 모양"이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🎲', label: '주사위' },
          prompt: '주사위는 어떤 모양과 닮았을까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '세모 모양'],
          answer: 0,
          explain: '주사위는 네모 반듯한 "상자 모양"이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🥫', label: '음료수 캔' },
          prompt: '음료수 캔은 어떤 모양과 닮았을까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '하트 모양'],
          answer: 1,
          explain: '음료수 캔은 세울 수도 있고 눕혀서 굴릴 수도 있는 "둥근기둥 모양"이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '⚽🏀', label: '축구공과 농구공' },
          prompt: '축구공과 농구공처럼 높이 쌓기 가장 어려운 모양은?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '네모 블록'],
          answer: 2,
          explain: '공 모양은 둥글둥글 굴러가서 위로 쌓기가 어려워요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '📦📚', label: '상자 모양 찾기' },
          prompt: '상자 모양과 같은 물건으로만 짝지어진 것은?',
          choices: ['주사위, 지우개', '축구공, 구슬', '딱풀, 휴지심', '농구공, 주사위'],
          answer: 0,
          explain: '주사위와 네모난 지우개는 모두 상자 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🧻🔋', label: '둥근기둥 모양 찾기' },
          prompt: '두루마리 휴지와 건전지는 어떤 모양과 닮았을까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '별 모양'],
          answer: 1,
          explain: '두루마리 휴지와 건전지는 모두 둥근기둥 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🌍⚾', label: '지구본과 야구공' },
          prompt: '지구본과 야구공은 어떤 모양과 닮았을까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '네모 모양'],
          answer: 2,
          explain: '동글동글한 지구본과 야구공은 모두 공 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🧱🏗️', label: '블록 쌓기 놀이' },
          prompt: '어느 쪽으로 놓아도 굴러가지 않아 높이 쌓기 가장 좋은 모양은?',
          choices: ['상자 모양', '공 모양', '둥근 구슬', '축구공'],
          answer: 0,
          explain: '평평한 면만 있는 상자 모양이 가장 튼튼하게 쌓여요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🎁', label: '네모난 선물 상자' },
          prompt: '선물 상자를 비탈길에 놓으면 어떻게 될까요?',
          choices: ['미끄러지거나 멈춰 있어요', '공처럼 어느 방향으로도 데굴데굴 굴러가요', '하늘로 날아가요', '물처럼 흘러가요'],
          answer: 0,
          explain: '상자 모양은 둥근 부분이 없어 굴러가지 않고 미끄러져요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🥁', label: '둥근 북' },
          prompt: '북은 어떤 모양과 닮았을까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '세모 모양'],
          answer: 1,
          explain: '위아래가 동그랗고 평평한 북은 둥근기둥 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🥛', label: '세워 놓은 컵' },
          prompt: '둥근기둥 모양을 똑바로 세워 놓으면 위아래로 쌓을 수 있을까요?',
          choices: ['네, 평평한 면이 있어서 쌓을 수 있어요', '아니요, 전혀 쌓을 수 없어요', '공 모양보다 못 쌓아요', '뾰족해서 못 세워요'],
          answer: 0,
          explain: '둥근기둥 모양은 위아래 평평한 면이 있어 세워서 쌓을 수 있어요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🧸🎳', label: '볼링공 굴리기' },
          prompt: '굴러가는 성질을 가진 모양으로만 묶인 것은?',
          choices: ['공 모양, 둥근기둥 모양', '상자 모양, 책', '주사위, 지우개', '상자 모양, 벽돌'],
          answer: 0,
          explain: '공 모양과 둥근기둥 모양(눕혔을 때)은 둥근 부분이 있어 굴러가요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '📘✏️', label: '교실 물건 관찰' },
          prompt: '교실의 칠판 지우개와 교과서는 어떤 모양에 가까울까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '동그라미'],
          answer: 0,
          explain: '칠판 지우개와 교과서는 반듯한 상자 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🍊', label: '동그란 오렌지' },
          prompt: '보기 중에서 공 모양과 닮은 물건은 무엇일까요?',
          choices: ['오렌지', '우유곽', '딱풀', '필통'],
          answer: 0,
          explain: '오렌지는 어느 쪽에서 보아도 둥근 공 모양과 닮았어요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🧃', label: '네모난 주스 팩' },
          prompt: '네모난 우유곽이나 주스 팩은 어떤 모양일까요?',
          choices: ['상자 모양', '둥근기둥 모양', '공 모양', '별 모양'],
          answer: 0,
          explain: '네모난 우유곽은 평평한 면과 뾰족한 모서리가 있는 상자 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🚗', label: '장난감 자동차 바퀴' },
          prompt: '장난감 자동차가 앞으로 잘 굴러가려면 바퀴는 어떤 모양이 좋을까요?',
          choices: ['둥근기둥 모양', '상자 모양', '뾰족한 세모 모양', '별 모양'],
          answer: 0,
          explain: '둥근기둥 모양 바퀴가 매끄럽게 잘 굴러가요!',
        },
        {
          visual: { type: 'shape-3d', shape: 'box' },
          prompt: '상자 모양과 공 모양의 다른 점으로 알맞은 것은?',
          choices: [
            '상자 모양은 뾰족한 부분이 있고, 공 모양은 뾰족한 부분이 없어요',
            '둘 다 어느 쪽으로나 잘 굴러가요',
            '공 모양은 평평한 면이 많아요',
            '상자 모양은 둥글둥글해요',
          ],
          answer: 0,
          explain: '상자 모양은 평평한 면과 뾰족한 꼭짓점이 있고, 공 모양은 전체가 둥글어요!',
        },
        {
          visual: { type: 'shape-3d', shape: 'cylinder' },
          prompt: '둥근기둥 모양의 특징으로 바른 것은 무엇일까요?',
          choices: [
            '평평한 부분과 둥근 부분이 모두 있어요',
            '뾰족한 부분이 아주 많아요',
            '어느 쪽으로 놓아도 절대 굴러가지 않아요',
            '평평한 면이 하나도 없어요',
          ],
          answer: 0,
          explain: '둥근기둥 모양은 위아래에 평평한 면이, 옆면에 둥근 부분이 있어요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🍉', label: '동그란 수박' },
          prompt: '통째로 된 둥근 수박은 어떤 모양과 가장 닮았을까요?',
          choices: ['공 모양', '상자 모양', '둥근기둥 모양', '세모 모양'],
          answer: 0,
          explain: '동글동글 굴러가는 수박은 "공 모양"과 닮았어요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🧰', label: '네모난 공구 상자' },
          prompt: '네모난 필통이나 도시락 통은 어떤 모양과 닮았을까요?',
          choices: ['상자 모양', '공 모양', '둥근기둥 모양', '별 모양'],
          answer: 0,
          explain: '평평한 면과 모서리가 있는 필통·도시락 통은 상자 모양이에요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🕯️', label: '둥근 양초' },
          prompt: '동그랗고 길쭉한 양초나 딱풀은 어떤 모양일까요?',
          choices: ['둥근기둥 모양', '공 모양', '상자 모양', '하트 모양'],
          answer: 0,
          explain: '위아래는 평평하고 옆면이 둥근 "둥근기둥 모양"이에요!',
        },
        {
          visual: { type: 'shape-3d', shape: 'sphere' },
          prompt: '공 모양을 바닥에 놓고 살짝 밀면 어떻게 움직일까요?',
          choices: ['데굴데굴 잘 굴러가요', '그 자리에 꼼짝 않고 서 있어요', '뾰족한 모서리에 걸려 멈춰요', '위로 높이 쌓여요'],
          answer: 0,
          explain: '공 모양은 둥근 면만 있어서 어느 쪽으로 밀어도 잘 굴러가요!',
        },
      ],
    },
    {
      id: 'ma-3',
      title: '3단원 · 덧셈과 뺄셈',
      desc: '모으기와 가르기, 9 이하 덧셈과 뺄셈, 0이 있는 계산을 완벽히 익혀요.',
      curriculumTag: '수학 1-1',
      sticker: { id: 'st-ma3', emoji: '➕', name: '계산 척척박사' },
      mode: 'quiz',
      generateQuestions: genUnit3,
      questions: [
        {
          visual: { type: 'number-bond', total: 5, left: 2, right: '?' },
          prompt: '5를 2와 ( ? )로 가를 수 있어요. 빈칸에 알맞은 수는?',
          choices: ['2', '3', '4', '1'],
          answer: 1,
          explain: '2와 3을 모으면 5가 돼요! (5는 2와 3으로 가르기)',
        },
        {
          visual: { type: 'number-bond', total: '?', left: 4, right: 3 },
          prompt: '4와 3을 모으면 얼마가 될까요?',
          choices: ['6', '7', '8', '9'],
          answer: 1,
          explain: '4와 3을 모으면 7이에요! (4 + 3 = 7)',
        },
        {
          visual: { type: 'number-bond', total: 8, left: 5, right: '?' },
          prompt: '8을 5와 ( ? )로 가를 수 있어요. 빈칸에 알맞은 수는?',
          choices: ['2', '3', '4', '5'],
          answer: 1,
          explain: '5와 3을 모으면 8이에요!',
        },
        {
          visual: { type: 'number-bond', total: 9, left: '?', right: 4 },
          prompt: '9를 ( ? )와 4로 가를 수 있어요. 빈칸에 알맞은 수는?',
          choices: ['4', '5', '6', '3'],
          answer: 1,
          explain: '5와 4를 모으면 9가 돼요!',
        },
        {
          visual: { type: 'number-bond', total: 7, left: 1, right: '?' },
          prompt: '7을 1과 ( ? )로 가를 수 있어요. 빈칸에 알맞은 수는?',
          choices: ['5', '6', '7', '8'],
          answer: 1,
          explain: '1과 6을 모으면 7이에요!',
        },
        {
          visual: { type: 'math-add', emoji: '🍊', a: 3, b: 2 },
          prompt: '귤 3개와 2개를 합하면 모두 몇 개일까요? (3 + 2)',
          choices: ['4', '5', '6', '7'],
          answer: 1,
          explain: '3 + 2 = 5! 모두 5개예요.',
        },
        {
          visual: { type: 'math-add', emoji: '🎈', a: 5, b: 4 },
          prompt: '풍선 5개에 4개를 더하면 모두 몇 개일까요? (5 + 4)',
          choices: ['7', '8', '9', '6'],
          answer: 2,
          explain: '5 + 4 = 9! 풍선은 모두 9개예요.',
        },
        {
          visual: { type: 'math-add', emoji: '🍎', a: 4, b: 4 },
          prompt: '사과 4개와 4개를 모으면 모두 몇 개일까요? (4 + 4)',
          choices: ['6', '7', '8', '9'],
          answer: 2,
          explain: '4 + 4 = 8이에요!',
        },
        {
          visual: { type: 'math-add', emoji: '⭐', a: 2, b: 6 },
          prompt: '별 2개와 6개를 합하면 몇 개일까요? (2 + 6)',
          choices: ['7', '8', '9', '6'],
          answer: 1,
          explain: '2 + 6 = 8이에요!',
        },
        {
          visual: { type: 'math-add', emoji: '🐥', a: 1, b: 7 },
          prompt: '병아리 1마리와 7마리가 모이면 몇 마리일까요? (1 + 7)',
          choices: ['6', '7', '8', '9'],
          answer: 2,
          explain: '1 + 7 = 8이에요!',
        },
        {
          visual: { type: 'math-add', emoji: '🍬', a: 6, b: 0 },
          prompt: '사탕 6개에 0개를 더하면 몇 개일까요? (6 + 0)',
          choices: ['0', '5', '6', '7'],
          answer: 2,
          explain: '어떤 수에 0을 더해도 그대로예요! 6 + 0 = 6',
        },
        {
          visual: { type: 'math-add', emoji: '🍓', a: 0, b: 5 },
          prompt: '0 + 5는 얼마일까요?',
          choices: ['0', '4', '5', '6'],
          answer: 2,
          explain: '0에 5를 더하면 5예요! (0 + 5 = 5)',
        },
        {
          visual: { type: 'math-sub', emoji: '🍪', total: 6, remove: 2 },
          prompt: '과자 6개 중 2개를 먹었어요. 몇 개가 남았을까요? (6 - 2)',
          choices: ['3', '4', '5', '2'],
          answer: 1,
          explain: '6 - 2 = 4! 과자 4개가 남았어요.',
        },
        {
          visual: { type: 'math-sub', emoji: '🐦', total: 8, remove: 3 },
          prompt: '새 8마리 중 3마리가 날아갔어요. 남은 새는? (8 - 3)',
          choices: ['4', '5', '6', '3'],
          answer: 1,
          explain: '8 - 3 = 5! 새 5마리가 남았어요.',
        },
        {
          visual: { type: 'math-sub', emoji: '🌸', total: 5, remove: 5 },
          prompt: '꽃 5송이에서 5송이를 모두 선물했어요. 남은 꽃은? (5 - 5)',
          choices: ['0', '1', '5', '4'],
          answer: 0,
          explain: '같은 수에서 같은 수를 빼면 0이 돼요! 5 - 5 = 0',
        },
        {
          visual: { type: 'math-sub', emoji: '🎈', total: 9, remove: 4 },
          prompt: '풍선 9개 중 4개가 터졌어요. 남은 풍선은? (9 - 4)',
          choices: ['4', '5', '6', '3'],
          answer: 1,
          explain: '9 - 4 = 5예요!',
        },
        {
          visual: { type: 'math-sub', emoji: '🍎', total: 7, remove: 0 },
          prompt: '사과 7개에서 하나도 먹지 않았어요. 남은 사과는? (7 - 0)',
          choices: ['0', '6', '7', '8'],
          answer: 2,
          explain: '어떤 수에서 0을 빼면 그대로예요! 7 - 0 = 7',
        },
        {
          visual: { type: 'math-sub', emoji: '🐥', total: 9, remove: 6 },
          prompt: '9 - 6은 얼마일까요?',
          choices: ['2', '3', '4', '5'],
          answer: 1,
          explain: '9 - 6 = 3이에요!',
        },
        {
          visual: { type: 'big-char', char: '3 + □ = 8', hint: '빈칸 채우기' },
          prompt: '3에 얼마를 더하면 8이 될까요?',
          choices: ['4', '5', '6', '3'],
          answer: 1,
          explain: '3 + 5 = 8이에요!',
        },
        {
          visual: { type: 'big-char', char: '7 - □ = 2', hint: '빈칸 채우기' },
          prompt: '7에서 얼마를 빼면 2가 될까요?',
          choices: ['4', '5', '6', '3'],
          answer: 1,
          explain: '7 - 5 = 2예요!',
        },
        {
          visual: { type: 'math-add', emoji: '🍓', a: 3, b: 6 },
          prompt: '딸기 3개와 6개를 합하면 모두 몇 개일까요? (3 + 6)',
          choices: ['7', '8', '9', '6'],
          answer: 2,
          explain: '3 + 6 = 9! 딸기는 모두 9개예요.',
        },
        {
          visual: { type: 'math-sub', emoji: '⭐', total: 9, remove: 2 },
          prompt: '별 9개 중 2개가 사라졌어요. 남은 별은? (9 - 2)',
          choices: ['6', '7', '8', '5'],
          answer: 1,
          explain: '9 - 2 = 7이에요!',
        },
        {
          visual: { type: 'number-bond', total: 6, left: 4, right: '?' },
          prompt: '6을 4와 ( ? )로 가를 수 있어요. 빈칸에 알맞은 수는?',
          choices: ['1', '2', '3', '4'],
          answer: 1,
          explain: '4와 2를 모으면 6이 돼요!',
        },
        {
          visual: { type: 'math-add', emoji: '🍪', a: 2, b: 5 },
          prompt: '과자 2개에 5개를 더하면 몇 개일까요? (2 + 5)',
          choices: ['6', '7', '8', '9'],
          answer: 1,
          explain: '2 + 5 = 7이에요!',
        },
      ],
    },
    {
      id: 'ma-4',
      title: '4단원 · 비교하기',
      desc: '길이, 무게, 넓이, 담을 수 있는 양(들이)을 비교해요.',
      curriculumTag: '수학 1-1',
      sticker: { id: 'st-ma4', emoji: '⚖️', name: '비교 명탐정' },
      mode: 'quiz',
      generateQuestions: genUnit4,
      questions: [
        {
          visual: { type: 'compare-length', items: [{ label: '파란 연필', pct: 86, color: '#3b82f6' }, { label: '빨간 연필', pct: 48, color: '#ef4444' }] },
          prompt: '두 연필 중에서 더 긴 연필은 어느 것일까요?',
          choices: ['파란 연필', '빨간 연필', '길이가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '끝을 맞추어 비교하면 파란 연필이 더 길어요!',
        },
        {
          visual: { type: 'compare-length', items: [{ label: '노란 리본', pct: 38, color: '#f59e0b' }, { label: '초록 리본', pct: 78, color: '#10b981' }] },
          prompt: '두 리본 중에서 더 짧은 리본은 어느 것일까요?',
          choices: ['노란 리본', '초록 리본', '길이가 같아요', '둘 다 길어요'],
          answer: 0,
          explain: '노란 리본이 초록 리본보다 더 짧아요!',
        },
        {
          visual: {
            type: 'compare-length',
            items: [
              { label: '가 막대', pct: 45, color: '#8b5cf6' },
              { label: '나 막대', pct: 90, color: '#06b6d4' },
              { label: '다 막대', pct: 65, color: '#ec4899' },
            ],
          },
          prompt: '세 막대 중에서 가장 긴 막대는 어느 것일까요?',
          choices: ['가 막대', '나 막대', '다 막대', '모두 같아요'],
          answer: 1,
          explain: '나 막대가 가장 길고, 가 막대가 가장 짧아요!',
        },
        {
          visual: {
            type: 'compare-length',
            items: [
              { label: '가 막대', pct: 82, color: '#3b82f6' },
              { label: '나 막대', pct: 32, color: '#f97316' },
              { label: '다 막대', pct: 60, color: '#10b981' },
            ],
          },
          prompt: '세 막대 중에서 가장 짧은 막대는 어느 것일까요?',
          choices: ['가 막대', '나 막대', '다 막대', '모두 같아요'],
          answer: 1,
          explain: '나 막대가 가장 짧아요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🦒🐢', label: '키 비교' },
          prompt: '기린과 거북이 중에서 키가 더 큰 동물은?',
          choices: ['기린', '거북이', '키가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '목이 긴 기린이 거북이보다 키가 훨씬 커요!',
        },
        {
          visual: { type: 'compare-weight', heavy: '🍉 수박', light: '🍓 딸기', heavySide: 'left' },
          prompt: '시소가 수박 쪽으로 내려갔어요. 더 무거운 것은 무엇일까요?',
          choices: ['🍉 수박', '🍓 딸기', '무게가 같아요', '모두 가벼워요'],
          answer: 0,
          explain: '시소는 더 무거운 쪽이 아래로 내려가요! 수박이 더 무거워요.',
        },
        {
          visual: { type: 'compare-weight', heavy: '🐘 코끼리', light: '🐥 병아리', heavySide: 'right' },
          prompt: '시소를 보고 더 가벼운 동물을 찾아보세요.',
          choices: ['🐘 코끼리', '🐥 병아리', '무게가 같아요', '알 수 없어요'],
          answer: 1,
          explain: '위로 높이 올라간 병아리가 더 가벼워요!',
        },
        {
          visual: { type: 'compare-weight', heavy: '📚 책 5권', light: '✏️ 연필 1자루', heavySide: 'right' },
          prompt: '시소를 보고 더 무거운 쪽을 찾아보세요.',
          choices: ['📚 책 5권', '✏️ 연필 1자루', '무게가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '아래로 내려간 책 5권이 연필 1자루보다 더 무거워요!',
        },
        {
          visual: { type: 'compare-weight', heavy: '🎃 호박', light: '🍒 체리', heavySide: 'left' },
          prompt: '호박과 체리 중에서 더 가벼운 것은 무엇일까요?',
          choices: ['🎃 호박', '🍒 체리', '무게가 같아요', '알 수 없어요'],
          answer: 1,
          explain: '위로 올라간 체리가 더 가벼워요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '⚖️🍎🍌', label: '무게 재기 방법' },
          prompt: '두 물건의 무게를 직접 비교하는 좋은 방법은?',
          choices: ['양손에 하나씩 들어 보거나 양팔저울에 올려 봐요', '냄새를 맡아 봐요', '색깔을 비교해요', '이름의 글자 수를 세어 봐요'],
          answer: 0,
          explain: '양손에 들거나 양팔저울·시소에 올려 보면 무게를 정확히 비교할 수 있어요!',
        },
        {
          visual: { type: 'compare-area', aLabel: '도화지', bLabel: '손수건' },
          prompt: '도화지와 손수건을 겹쳐 보니 도화지가 바깥으로 남았어요. 더 넓은 것은?',
          choices: ['도화지', '손수건', '넓이가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '맞대어 겹쳤을 때 바깥으로 남는 도화지가 더 넓어요!',
        },
        {
          visual: { type: 'compare-area', aLabel: '교과서', bLabel: '지우개', bigBg: '#dcfce7', bigBorder: '#16a34a', smallBg: '#fee2e2', smallBorder: '#dc2626' },
          prompt: '교과서와 지우개 중에서 더 좁은 것은 어느 것일까요?',
          choices: ['교과서', '지우개', '넓이가 같아요', '알 수 없어요'],
          answer: 1,
          explain: '교과서 안에 쏙 들어가는 지우개가 더 좁아요!',
        },
        {
          visual: { type: 'compare-area', aLabel: '운동장', bLabel: '교실', bigBg: '#fef3c7', bigBorder: '#d97706', smallBg: '#e0e7ff', smallBorder: '#4f46e5' },
          prompt: '학교 운동장과 우리 반 교실 중 더 넓은 곳은?',
          choices: ['운동장', '교실', '넓이가 같아요', '교실이 더 넓어요'],
          answer: 0,
          explain: '모두가 뛰어노는 운동장이 교실보다 훨씬 넓어요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '📐🖍️', label: '길이 비교 약속' },
          prompt: '두 연필의 길이를 바르게 비교하려면 어떻게 놓아야 할까요?',
          choices: ['한쪽 끝을 나란히 맞추어 놓고 비교해요', '아무렇게나 떨어뜨려 놓고 봐요', '하나를 반으로 구부려요', '눈을 감고 만져요'],
          answer: 0,
          explain: '한쪽 끝을 똑같이 맞추고 곧게 펴야 길이를 정확히 비교할 수 있어요!',
        },
        {
          visual: { type: 'compare-volume', aEmoji: '🪣', aLabel: '큰 양동이', bEmoji: '🥛', bLabel: '작은 컵', bigSide: 'left' },
          prompt: '물을 더 많이 담을 수 있는 그릇은 어느 것일까요?',
          choices: ['큰 양동이', '작은 컵', '똑같이 담겨요', '둘 다 못 담아요'],
          answer: 0,
          explain: '큰 양동이에 물을 훨씬 더 많이 담을 수 있어요!',
        },
        {
          visual: { type: 'compare-volume', aEmoji: '🫖', aLabel: '큰 주전자', bEmoji: '🥄', bLabel: '숟가락', bigSide: 'right' },
          prompt: '물을 더 적게 담을 수 있는 것은 어느 것일까요?',
          choices: ['큰 주전자', '숟가락', '똑같이 담겨요', '알 수 없어요'],
          answer: 1,
          explain: '숟가락이 주전자보다 물을 훨씬 적게 담을 수 있어요!',
        },
        {
          visual: { type: 'compare-volume', aEmoji: '🛁', aLabel: '욕조', bEmoji: '🥣', bLabel: '국그릇', bigSide: 'left' },
          prompt: '욕조와 국그릇 중 물을 더 많이 담을 수 있는 것은?',
          choices: ['욕조', '국그릇', '똑같이 담겨요', '국그릇이 더 많아요'],
          answer: 0,
          explain: '몸이 들어가는 욕조가 국그릇보다 물을 훨씬 많이 담아요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🥤💧', label: '들이 비교하기' },
          prompt: '가 컵의 물을 나 컵에 가득 부었는데 가 컵에 물이 남았어요. 더 많이 담는 컵은?',
          choices: ['가 컵', '나 컵', '똑같아요', '알 수 없어요'],
          answer: 0,
          explain: '나 컵을 가득 채우고도 가 컵에 물이 남았으니 가 컵이 더 많이 담아요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🪶🪨', label: '깃털과 돌멩이' },
          prompt: '새의 깃털과 커다란 돌멩이 중 더 무거운 것은?',
          choices: ['커다란 돌멩이', '새의 깃털', '무게가 같아요', '깃털이 더 무거워요'],
          answer: 0,
          explain: '돌멩이가 깃털보다 훨씬 무거워요!',
        },
        {
          visual: { type: 'emoji-card', emoji: '🧣📏', label: '구부러진 끈과 곧은 끈' },
          prompt: '꼬불꼬불 구부러진 끈과 곧은 끈의 길이를 정확히 비교하려면?',
          choices: ['두 끈을 모두 똑바로 펴고 끝을 맞추어 비교해요', '구부러진 그대로 눈으로만 봐요', '끈을 잘라 버려요', '색깔이 진한 쪽이 길어요'],
          answer: 0,
          explain: '구부러진 끈은 쭉 펴야 진짜 길이를 알 수 있어요!',
        },
        {
          visual: { type: 'compare-length', items: [{ label: '보라 빨대', pct: 90, color: '#8b5cf6' }, { label: '분홍 빨대', pct: 42, color: '#ec4899' }] },
          prompt: '두 빨대 중에서 더 긴 빨대는 어느 것일까요?',
          choices: ['보라 빨대', '분홍 빨대', '길이가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '보라 빨대가 분홍 빨대보다 더 길어요!',
        },
        {
          visual: { type: 'compare-weight', heavy: '🐻 큰 곰', light: '🐁 작은 생쥐', heavySide: 'left' },
          prompt: '시소를 보고 더 무거운 동물을 찾아보세요.',
          choices: ['🐻 큰 곰', '🐁 작은 생쥐', '무게가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '아래로 내려간 큰 곰이 더 무거워요!',
        },
        {
          visual: { type: 'compare-area', aLabel: '책상', bLabel: '필통', bigBg: '#e0f2fe', bigBorder: '#0284c7', smallBg: '#fce7f3', smallBorder: '#db2777' },
          prompt: '책상 윗면과 필통 중에서 더 넓은 것은?',
          choices: ['책상', '필통', '넓이가 같아요', '알 수 없어요'],
          answer: 0,
          explain: '필통을 올려놓아도 공간이 많이 남는 책상이 더 넓어요!',
        },
        {
          visual: { type: 'compare-volume', aEmoji: '🏺', aLabel: '큰 항아리', bEmoji: '☕', bLabel: '작은 찻잔', bigSide: 'right' },
          prompt: '물을 더 많이 담을 수 있는 그릇은 어느 것일까요?',
          choices: ['큰 항아리', '작은 찻잔', '똑같이 담겨요', '알 수 없어요'],
          answer: 0,
          explain: '큰 항아리에 물을 훨씬 더 많이 담을 수 있어요!',
        },
      ],
    },
    {
      id: 'ma-5',
      title: '5단원 · 50까지의 수',
      desc: '10개씩 묶음과 낱개로 50까지의 수를 읽고, 뛰어 세고, 비교해요.',
      curriculumTag: '수학 1-1',
      sticker: { id: 'st-ma5', emoji: '🏆', name: '50 수 챔피언' },
      mode: 'quiz',
      generateQuestions: genUnit5,
      questions: [
        {
          visual: { type: 'base10', tens: 1, ones: 0 },
          prompt: '10개씩 묶음 1개는 얼마일까요?',
          choices: ['1', '10', '20', '11'],
          answer: 1,
          explain: '낱개 10개가 모이면 10(십 / 열)이에요!',
        },
        {
          visual: { type: 'base10', tens: 1, ones: 4 },
          prompt: '10개씩 묶음 1개와 낱개 4개는 얼마일까요?',
          choices: ['13', '14', '41', '15'],
          answer: 1,
          explain: '10과 4가 모이면 14(십사 / 열넷)예요!',
        },
        {
          visual: { type: 'base10', tens: 1, ones: 9 },
          prompt: '10개씩 묶음 1개와 낱개 9개는 얼마일까요?',
          choices: ['18', '19', '29', '91'],
          answer: 1,
          explain: '10과 9가 모이면 19예요!',
        },
        {
          visual: { type: 'base10', tens: 2, ones: 0 },
          prompt: '10개씩 묶음 2개는 얼마일까요?',
          choices: ['12', '20', '22', '30'],
          answer: 1,
          explain: '10이 2개 모이면 20(이십 / 스물)이에요!',
        },
        {
          visual: { type: 'base10', tens: 2, ones: 6 },
          prompt: '10개씩 묶음 2개와 낱개 6개는 얼마일까요?',
          choices: ['24', '26', '36', '62'],
          answer: 1,
          explain: '10이 2개면 20, 낱개 6개를 더하면 26이에요!',
        },
        {
          visual: { type: 'base10', tens: 3, ones: 0 },
          prompt: '10개씩 묶음 3개는 얼마일까요?',
          choices: ['13', '20', '30', '40'],
          answer: 2,
          explain: '10이 3개 모이면 30(삼십 / 서른)이에요!',
        },
        {
          visual: { type: 'base10', tens: 3, ones: 7 },
          prompt: '10개씩 묶음 3개와 낱개 7개는 얼마일까요?',
          choices: ['36', '37', '47', '27'],
          answer: 1,
          explain: '30과 7이 모이면 37이에요!',
        },
        {
          visual: { type: 'base10', tens: 4, ones: 5 },
          prompt: '그림의 블록은 모두 몇 개일까요?',
          choices: ['35', '44', '45', '50'],
          answer: 2,
          explain: '10개씩 묶음 4개(40)와 낱개 5개는 45예요!',
        },
        {
          visual: { type: 'base10', tens: 5, ones: 0 },
          prompt: '10개씩 묶음 5개는 얼마일까요?',
          choices: ['15', '40', '45', '50'],
          answer: 3,
          explain: '10이 5개 모이면 50(오십 / 쉰)이에요!',
        },
        {
          visual: { type: 'big-char', char: '10 · 20 · □ · 40 · 50', hint: '10씩 뛰어 세기' },
          prompt: '빈칸 □에 들어갈 알맞은 수는 무엇일까요?',
          choices: ['25', '30', '35', '21'],
          answer: 1,
          explain: '10씩 뛰어 세면 10, 20, 30, 40, 50이에요!',
        },
        {
          visual: { type: 'big-char', char: '19  ·  □  ·  21', hint: '수의 순서' },
          prompt: '19와 21 사이의 수는 무엇일까요?',
          choices: ['18', '20', '22', '30'],
          answer: 1,
          explain: '19 다음, 21 바로 앞 수는 20이에요!',
        },
        {
          visual: { type: 'big-char', char: '28  ·  29  ·  □', hint: '29 다음 수는?' },
          prompt: '29보다 1 더 큰 수는 무엇일까요?',
          choices: ['20', '30', '31', '28'],
          answer: 1,
          explain: '29 다음 수는 30이에요!',
        },
        {
          visual: { type: 'big-char', char: '39  ·  □', hint: '39 다음 수는?' },
          prompt: '39보다 1 더 큰 수는 무엇일까요?',
          choices: ['38', '40', '41', '30'],
          answer: 1,
          explain: '39보다 1 더 큰 수는 40이에요!',
        },
        {
          visual: { type: 'big-char', char: '49  ·  □', hint: '1학기 수학의 가장 큰 수!' },
          prompt: '49보다 1 더 큰 수는 무엇일까요?',
          choices: ['48', '40', '50', '39'],
          answer: 2,
          explain: '49보다 1 더 큰 수는 50이에요!',
        },
        {
          visual: { type: 'big-char', char: '30', hint: '1만큼 더 작은 수는?' },
          prompt: '30보다 1 더 작은 수는 무엇일까요?',
          choices: ['29', '31', '20', '28'],
          answer: 0,
          explain: '30 바로 앞의 수는 29예요!',
        },
        {
          visual: { type: 'big-char', char: '37  🆚  42', hint: '10의 자리부터 비교해요' },
          prompt: '37과 42 중에서 더 큰 수는 무엇일까요?',
          choices: ['37', '42', '서로 같아요', '30'],
          answer: 1,
          explain: '10개씩 묶음이 4개인 42가 3개인 37보다 더 커요!',
        },
        {
          visual: { type: 'big-char', char: '25  🆚  28', hint: '10의 자리가 같을 때는?' },
          prompt: '25와 28 중에서 더 작은 수는 무엇일까요?',
          choices: ['25', '28', '서로 같아요', '20'],
          answer: 0,
          explain: '10묶음이 2개로 같으므로 낱개가 5개인 25가 8개인 28보다 작아요!',
        },
        {
          visual: { type: 'big-char', char: '스물셋', hint: '숫자로 쓰기' },
          prompt: '"스물셋"을 숫자로 바르게 쓴 것은 무엇일까요?',
          choices: ['13', '23', '32', '33'],
          answer: 1,
          explain: '23은 "이십삼" 또는 "스물셋"이라고 읽어요!',
        },
        {
          visual: { type: 'big-char', char: '서른다섯', hint: '숫자로 쓰기' },
          prompt: '"서른다섯"을 숫자로 바르게 쓴 것은 무엇일까요?',
          choices: ['25', '35', '45', '34'],
          answer: 1,
          explain: '35는 "삼십오" 또는 "서른다섯"이라고 읽어요!',
        },
        {
          visual: { type: 'big-char', char: '마흔둘', hint: '숫자로 쓰기' },
          prompt: '"마흔둘"을 숫자로 바르게 쓴 것은 무엇일까요?',
          choices: ['24', '32', '42', '44'],
          answer: 2,
          explain: '42는 "사십이" 또는 "마흔둘"이라고 읽어요!',
        },
        {
          visual: { type: 'base10', tens: 2, ones: 3 },
          prompt: '10개씩 묶음 2개와 낱개 3개는 얼마일까요?',
          choices: ['22', '23', '32', '13'],
          answer: 1,
          explain: '20과 3이 모이면 23이에요!',
        },
        {
          visual: { type: 'base10', tens: 4, ones: 8 },
          prompt: '10개씩 묶음 4개와 낱개 8개는 얼마일까요?',
          choices: ['38', '47', '48', '50'],
          answer: 2,
          explain: '40과 8이 모이면 48이에요!',
        },
        {
          visual: { type: 'big-char', char: '45  🆚  39', hint: '크기 비교' },
          prompt: '45와 39 중에서 더 큰 수는 무엇일까요?',
          choices: ['45', '39', '서로 같아요', '40'],
          answer: 0,
          explain: '10개씩 묶음이 4개인 45가 3개인 39보다 더 커요!',
        },
        {
          visual: { type: 'big-char', char: '20', hint: '1만큼 더 작은 수는?' },
          prompt: '20보다 1 더 작은 수는 무엇일까요?',
          choices: ['19', '21', '18', '10'],
          answer: 0,
          explain: '20 바로 앞의 수는 19예요!',
        },
      ],
    },
  ],
};
