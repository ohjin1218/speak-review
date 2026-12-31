/* 구동사 '원리 한 줄' — 정답을 본 뒤 아래에 작게 보여 준다. (시험판: off · out · over · up)
   외우기 쉽게 잡은 그림이지 어원 설명이 아니다. 위에서부터 먼저 맞는 규칙을 쓴다.
   뜻이 여러 개인 표현은 뜻마다 규칙을 따로 둔다. 새 문장이 안 맞으면 아무것도 안 보인다. */
(function (root) {
  'use strict';
  const RULES = [
    // ── off = 떨어짐(분리) ──
    [/\b(make|made) (money )?off of\b/i, 'off of = ~에서 떼어 냄 → ~로 돈을 벌다'],
    [/\bmade off\b/i, 'off = 떨어짐 → 자리에서 급히 떨어져 나가다 = 도망가다'],
    [/\bget off work\b/i, 'off = 떨어짐 → 일에서 떨어져 나오다 = 퇴근하다'],
    [/\bgot off (with|without)\b/i, 'off = 떨어짐 → 큰 벌에서 벗어나다 = 가볍게 넘어가다'],
    [/\b(get|got) .*\boff\b/i, 'off = 떨어짐 → 그 기간을 일에서 떼어 받다 = 휴가를 얻다'],
    [/\btake .*(boots|hat|scarf) off\b/i, 'off = 떨어짐 → 몸에서 떼어 내다 = 벗다'],
    [/\btake .*(week|days?|monday)\b.* ?off\b/i, 'off = 떨어짐 → 그 기간을 일에서 떼어 내다 = 쉬다'],
    [/\btakes off\b/i, 'off = 떨어짐 → 비행기가 땅에서 뜨듯 = 확 잘되다'],
    [/\btook off\b/i, 'off = 떨어짐 → 있던 곳에서 떨어져 나가다 = 자리를 뜨다'],
    // ── out = 밖으로 ──
    [/\bmade? .* out to be\b/i, 'make A out to be B = A를 B인 것처럼 그려 내다'],
    [/\bmade out that\b/i, 'make out that ~ = ~라고 꾸며 내보이다 = ~인 척하다'],
    [/\bmade out (on|in)\b/i, 'make out = 키스하다. 원리로 풀기보다 통째로 외우는 표현이에요'],
    [/\bmake out (what|the)\b/i, 'out = 밖으로 → 흐릿한 것에서 뜻을 꺼내다 = 알아듣다'],
    [/\btakeout\b/i, 'out = 밖으로 → 식당 밖으로 가져가는 음식 = 포장 음식'],
    [/\btook .*\bout for\b/i, 'out = 밖으로 → 사람을 밖으로 데리고 나가다. for 뒤에는 목적'],
    [/\btook .*\bout from\b/i, 'out = 밖으로 → 계좌·기계에서 꺼내다 = 돈을 뽑다'],
    [/\btake out the\b.*\bbox/i, 'out = 밖으로 → 집 밖으로 내놓다 = 갖다 버리다'],
    [/\btook out\b/i, 'out = 밖으로 → 판 밖으로 치워 버리다 = 해치우다'],
    [/\bworking out\b/i, 'out = 밖으로 → 답이 밖으로 나올 때까지 풀다 = 조율하다'],
    [/\bwork out\b/i, 'out = 밖으로 → 결과가 잘 나오다 = 잘 풀리다'],
    // ── over = 넘어서 ──
    [/\bget .*\bover with\b/i, 'over = 끝난 → 끝난 상태로 만들어 버리다 = 얼른 해치우다'],
    [/\bcan't get over (this|how)\b/i, 'over = 넘어서 → 놀라움을 못 넘어가다 = 믿기지 않는다'],
    [/\b(get|getting|gotten) over\b.*\b(cold|flu)\b/i, 'over = 넘어서 → 병을 넘어가다 = 낫다'],
    [/\b(get|getting|gotten) over\b/i, 'over = 넘어서 → 힘든 일을 넘어가다 = 극복하다'],
    [/\btake over\b/i, 'over = 넘어서 → 하던 일이 내 쪽으로 넘어오다 = 대신 맡다'],
    [/\btook over\b/i, 'over = 넘어서 → 주도권이 넘어오다 = 인수하다, 장악하다'],
    // ── up = 위로 · 끝까지 채움 ──
    [/\bma[dk]e it up to\b/i, 'up = 채움 → 미안한 만큼 채워 주다 = 만회하다'],
    [/\b(make|made) up (my|your) mind\b/i, 'up = 끝까지 → 마음을 끝까지 짓다 = 마음을 정하다'],
    [/\bmade up of\b/i, 'up = 채움 → ~로 채워져 있다 = ~로 이루어지다'],
    [/\bmakes up most\b/i, 'up = 채움 → 대부분을 채우다 = 대부분을 차지하다'],
    [/\bmade up (an excuse|a story)\b/i, 'make up = 없던 것을 만들어 내다 = 지어내다'],
    [/\bmade up (with|over|after)\b/i, 'up = 채움 → 벌어진 사이를 메우다 = 화해하다'],
    [/\b(make|made) up\b/i, 'up = 채움 → 모자란 만큼 채우다 = 메우다, 만회하다'],
    [/\btak(e|ing) it up with\b/i, 'up = 위로 → 문제를 들어 올려 상대에게 꺼내다 = 따지다'],
    [/\btakes up\b/i, 'up = 채움 → 시간·공간을 채워 버리다 = 차지하다, 잡아먹다'],
    [/\btook up\b/i, 'up = 위로 → 내민 것을 집어 들다 = 받아들이다'],
    [/\btake up\b/i, 'up = 위로 → 새로 집어 들다 = (취미를) 시작하다'],
    [/\bcoming up\b/i, 'up = 위로 → 눈앞으로 올라오다 = 다가오다'],
    [/\b(come|came) up\b/i, 'up = 위로 → 수면 위로 올라오다 = 언급되다, 생기다'],
    [/\bbreaking up\b/i, 'break up = 조각나다 → 소리가 조각조각 = 끊기다'],
    [/\b(break|broke) up the\b/i, 'break up = 조각나다 → 뭉친 것을 갈라놓다 = 해산시키다, 말리다'],
    [/\bbreak up\b/i, 'break up = 조각나다 → 사이가 갈라지다 = 헤어지다'],
    [/\bpicked\b.*\bup from\b.*\blibrary\b|\bpicked up the students\b/i, 'up = 위로 → 차에 올려 태우다 = 데려오다'],
    [/\bpicked up\b/i, 'up = 위로 → 집어 올리다 = 줍다'],
  ];
  function of(rec) {
    if (!rec || rec.deck !== '구동사') return '';
    const en = String(rec.en).replace(/[’‘]/g, "'");
    const hit = RULES.find(r => r[0].test(en));
    return hit ? hit[1] : '';
  }
  const API = { RULES, of };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Principles = API;
})(typeof window !== 'undefined' ? window : globalThis);
