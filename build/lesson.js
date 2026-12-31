/* 작문 1과 '아니라고 말하기': 규칙 설명, 단어 조합, 틀린 이유.
   문장은 외울 수 없게 누가 × 말 × 그렇다/아니다 를 매번 새로 섞는다. */
(function (root) {
  'use strict';
  // [우리말, 영어, i 나 / p 너·여럿 / s 하나]
  const PEOPLE = [['저', 'I', 'i'], ['저희', 'we', 'p'], ['그 사람들', 'they', 'p'], ['그 (남자)', 'he', 's'], ['그 (여자)', 'she', 's'], ['제 상사', 'my boss', 's'], ['제 친구', 'my friend', 's'], ['제 동료들', 'my co-workers', 'p'], ['제 이웃들', 'my neighbors', 'p']];
  // [우리말, 영어, a 행동 / b 상태]
  const HUMAN = [['커피를 마시다', 'drink coffee', 'a'], ['여기서 일하다', 'work here', 'a'], ['시간이 필요하다', 'need time', 'a'], ['이 노래를 좋아하다', 'like this song', 'a'], ['답을 알다', 'know the answer', 'a'], ['차가 있다 (가지고 있다)', 'have a car', 'a'], ['고기를 먹다', 'eat meat', 'a'], ['이 근처에 살다', 'live near here', 'a'], ['영어를 공부하다', 'study English', 'a'], ['TV를 보다', 'watch TV', 'a'], ['매일 운동하다', 'exercise every day', 'a'], ['그것을 믿다', 'believe it', 'a'], ['집에서 요리하다', 'cook at home', 'a'], ['도움을 원하다', 'want help', 'a'],
    ['바쁘다', 'busy', 'b'], ['피곤하다', 'tired', 'b'], ['준비됐다', 'ready', 'b'], ['배고프다', 'hungry', 'b'], ['화났다', 'angry', 'b'], ['집에 있다', 'at home', 'b'], ['회의실에 있다', 'in the meeting room', 'b'], ['행복하다', 'happy', 'b']];
  const THINGS = [
    [['이 프로젝트', 'this project', 's'], [['시간이 더 필요하다', 'need more time', 'a'], ['쉽다', 'easy', 'b'], ['중요하다', 'important', 'b']]],
    [['저희 회사', 'our company', 's'], [['차를 만들다', 'make cars', 'a'], ['유명하다', 'famous', 'b'], ['크다', 'big', 'b']]],
    [['그 회의', 'the meeting', 's'], [['아홉 시에 시작하다', 'start at nine', 'a'], ['길다', 'long', 'b']]],
    [['그 가게들', 'the stores', 'p'], [['일찍 열다', 'open early', 'a'], ['비싸다', 'expensive', 'b']]],
  ];
  const ALL = []; PEOPLE.forEach(w => HUMAN.forEach(v => ALL.push([w, v]))); THINGS.forEach(([w, vs]) => vs.forEach(v => ALL.push([w, v])));

  const s3 = v => { const [h, ...r] = v.split(' '); const x = h === 'have' ? 'has' : /(s|sh|ch|x|z|o)$/.test(h) ? h + 'es' : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + 'ies' : h + 's'; return [x, ...r].join(' '); };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const BE = { i: 'am', p: 'are', s: 'is' };
  const SHOW = { 'am not': '’m not', 'are not': ' aren’t', 'is not': ' isn’t' };

  /* 조합 하나 → 문제. rule: 1 상태 / 2 행동 / 3 행동 + 하나 */
  function item([w, v], neg) {
    const S = cap(w[1]), n = w[2], V = v[1], one = n === 's', be = BE[n], out = { who: w[0], what: v[0], whoEn: w[1], whatEn: V, neg, rule: v[2] === 'b' ? 1 : one ? 3 : 2, wrong: [] };
    const bad = (body, rule, msg) => out.wrong.push({ en: S + ' ' + body + '.', rule, msg });
    if (v[2] === 'b') {
      out.en = neg ? S + (n === 'i' ? SHOW['am not'] : SHOW[be + ' not']) + ' ' + V + '.' : S + ' ' + be + ' ' + V + '.';
      const other = one ? 'are' : 'is';
      out.why = '‘' + v[0] + '’는 상태라서 ' + be + ' 를 써요.' + (neg ? ' am·are·is 는 뒤에 not 만 붙이면 끝나요.' : '');
      if (neg) { bad((one ? 'doesn’t ' : 'don’t ') + V, 1, '‘' + v[0] + '’는 행동이 아니라 상태예요. do 는 행동을 말할 때만 불러와요.'); bad(other + ' not ' + V, 1, S + ' 와 짝이 되는 말은 ' + be + ' 예요.'); bad('not ' + V, 1, '상태를 말할 때는 ' + be + ' 가 꼭 있어야 해요.'); }
      else { bad(V, 1, '상태를 말할 때는 ' + be + ' 가 꼭 있어야 해요.'); bad(other + ' ' + V, 1, S + ' 와 짝이 되는 말은 ' + be + ' 예요.'); }
    } else {
      out.en = S + ' ' + (neg ? (one ? 'doesn’t ' : 'don’t ') + V : one ? s3(V) : V) + '.';
      out.why = neg ? '‘' + v[0] + '’는 행동이라서 do 를 불러와요.' + (one ? ' 나·너가 아닌 하나니까 does, 그리고 동사는 원래 모양이에요.' : '') : one ? '나·너가 아닌 하나니까 동사에 s 가 붙어요.' : '행동이니까 동사를 그대로 써요.';
      if (neg) {
        bad(be + ' not ' + V, 2, '‘' + v[0] + '’는 행동이에요. am·are·is 는 상태를 말할 때만 써요.');
        if (one) { bad('don’t ' + V, 3, S + ' 는 나·너가 아닌 하나예요. do 가 does 로 바뀌어요.'); bad('doesn’t ' + s3(V), 3, 's 는 does 가 가져갔어요. 동사는 원래 모양으로 돌아와요.'); }
        else { bad('doesn’t ' + V, 3, 'does 는 나·너가 아닌 하나일 때만 써요. 여기서는 do 예요.'); bad('not ' + V, 2, 'not 은 동사 앞에 혼자 올 수 없어요. do 를 불러와요.'); }
      } else { bad(be + ' ' + V, 2, '동사가 이미 있어요. ' + be + ' 를 같이 쓰지 않아요.'); bad(one ? V : s3(V), 3, one ? S + ' 는 하나라서 동사에 s 가 붙어요.' : S + ' 뒤에서는 동사에 s 를 붙이지 않아요.'); }
    }
    return out;
  }
  const norm = s => String(s).toLowerCase().replace(/[‘’`´]/g, "'").replace(/\b(do|does|is|are)n'?t\b/g, '$1 not').replace(/\bi'?m\b/g, 'i am').replace(/'re\b/g, ' are').replace(/'s\b/g, ' is').replace(/co-?workers/g, 'coworkers').replace(/colleagues/g, 'coworkers').replace(/neighbours/g, 'neighbors').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  /* 쓴 문장 채점 → ok(뒤에 더 붙여도 맞음) / rule(어긴 규칙) / word(규칙은 맞고 낱말이 다름) */
  function grade(it, text, check) {
    const a = norm(text), b = norm(it.en);
    if (a === b) return { k: 'ok' };
    const hit = it.wrong.slice().sort((x, y) => y.en.length - x.en.length).find(w => { const c = norm(w.en); return a === c || a.startsWith(c + ' '); });
    if (hit) return { k: 'rule', rule: hit.rule, msg: hit.msg };
    const r = check(text);
    if (r.bad.length) return { k: 'rule', rule: r.bad[0].rule, msg: r.bad[0].msg };
    if (a.startsWith(b + ' ')) return { k: 'ok', more: true };
    if (it.neg && !r.neg) return { k: 'rule', rule: it.rule, msg: '아니라고 말하는 문장인데 not 이 안 보여요.' };
    if (!it.neg && r.neg) return { k: 'rule', rule: it.rule, msg: '이번에는 그렇다고 말하는 문장이에요. not 을 빼세요.' };
    return { k: 'word' };
  }
  const rnd = n => Math.floor(Math.random() * n);
  /* 규칙 번호를 골라 새 조합을 뽑는다. used 에 있는 조합은 피한다. */
  function draw(rule, neg, used) {
    const fit = ALL.filter(([w, v]) => (v[2] === 'b' ? 1 : w[2] === 's' ? 3 : 2) === rule);
    const fresh = fit.filter(([w, v]) => !used.has(w[1] + '|' + v[1]) && !used.has('last|' + w[1]) && !used.has('last|' + v[1]));
    const p = (fresh.length ? fresh : fit)[rnd((fresh.length ? fresh : fit).length)];
    [...used].filter(x => x.startsWith('last|')).forEach(x => used.delete(x));
    used.add(p[0][1] + '|' + p[1][1]).add('last|' + p[0][1]).add('last|' + p[1][1]);
    return item(p, neg);
  }

  const LESSON = {
    id: 'neg', title: '아니라고 말하기', goal: 'not · don’t · doesn’t',
    rules: [
      ['상태는 am·are·is 뒤에 not', 'I’m not busy.'],
      ['행동은 do 를 불러와 don’t', 'I don’t work here.'],
      ['나·너 말고 하나면 doesn’t, 동사의 s 는 사라져요', 'He doesn’t work here.'],
    ],
    pages: [
      { h: '영어 문장은 두 종류예요', p: ['먼저 이것부터 갈라야 해요. 상태를 말하나요, 행동을 말하나요?', '상태는 ‘어떻다, 누구다, 어디 있다’예요. 이때는 am·are·is 를 써요. 행동은 drink, work, like, need 같은 동사를 써요.', '좋아하다, 필요하다, 알다처럼 몸을 안 움직여도 동사가 있으면 행동 쪽이에요.'], ex: [['저는 바빠요. (상태)', 'I **am** busy.'], ['저는 여기서 일해요. (행동)', 'I **work** here.']] },
      { h: '규칙 1. 상태는 not 만 붙여요', p: ['am·are·is 는 혼자서도 힘이 있는 말이에요. 그래서 바로 뒤에 not 만 붙이면 끝나요.', 'I 는 am, 너와 여럿은 are, 그 밖의 하나는 is 예요.'], ex: [['저는 안 바빠요.', 'I am **not** busy. → I’m not busy.'], ['제 동료들은 준비가 안 됐어요.', 'My co-workers are **not** ready. → aren’t ready'], ['제 상사는 집에 없어요.', 'My boss is **not** at home. → isn’t at home']] },
      { h: '규칙 2. 행동은 do 를 불러와요', p: ['drink, work 같은 동사는 not 을 직접 못 붙여요. 그래서 도와주는 말 do 를 불러와 not 을 대신 들게 해요.', '여기서 do 는 ‘하다’라는 뜻이 아니에요. not 을 들어 주는 일만 해요.'], ex: [['저는 커피를 안 마셔요.', 'I **do not** drink coffee. → I don’t drink coffee.'], ['저희는 시간이 안 필요해요.', 'We **do not** need time. → We don’t need time.']], bad: [['I not drink coffee.', 'not 을 들어 줄 do 가 없어요'], ['I’m not drink coffee.', 'am 은 상태를 말할 때만 써요']] },
      { h: '규칙 3. 하나면 s 가 옮겨 가요', p: ['나도 너도 아닌 한 사람, 한 가지면 동사에 s 가 붙어요. He drinks coffee.', '아니라고 할 때 do 를 불러오면 그 s 를 do 가 가져가요. 그래서 do 는 does 가 되고, 동사는 s 를 잃고 원래 모양으로 돌아와요.', 's 는 한 문장에 한 번만 있으면 돼요.'], ex: [['그는 커피를 마셔요.', 'He drink**s** coffee.'], ['그는 커피를 안 마셔요.', 'He do**es**n’t drink coffee.'], ['이 프로젝트는 시간이 더 안 필요해요.', 'This project do**es**n’t need more time.']], bad: [['He doesn’t drinks coffee.', 's 를 두 번 썼어요'], ['He don’t drink coffee.', 's 가 사라졌어요']] },
      { h: '머릿속 순서는 이거예요', p: ['말하기 전에 두 번만 물어보세요. 처음엔 느려도 괜찮아요. 여러 번 만들다 보면 묻지 않아도 나와요.'], ask: ['상태야, 행동이야? 상태면 am·are·is + not 으로 끝.', '행동이면, 나·너 말고 하나야? 아니면 don’t, 맞으면 doesn’t.', '그 뒤에 동사는 원래 모양 그대로.'] },
    ],
    own: ['내가 안 하는 일 (커피, 운동, 요리…)', '가까운 사람 한 명이 안 하거나 안 좋아하는 것', '지금 내 상태가 아닌 것 (바쁘지 않다, 집에 없다…)'],
  };
  const NEXT = [['물어보기', '옮기거나, do 를 불러오거나'], ['지난 일 말하기', '했다 · 안 했다 · 했어?'], ['지금 하는 중 · 앞으로 할 일', '-ing · will · going to'], ['할 수 있다 · 해야 한다', 'can · should · have to'], ['‘하는 것’ · ‘하려고’', 'to 와 -ing'], ['문장 이어 붙이기', 'because · so · when · if']];
  const api = { LESSON, NEXT, ALL, item, grade, draw, norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WriteLesson = api;
})(typeof window !== 'undefined' ? window : globalThis);
