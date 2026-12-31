/* 작문 단원: 규칙 설명, 단어 조합, 틀린 이유.
   문장은 외울 수 없게 누가 × 내용 × 그렇다/아니다/묻기/콕 집어 묻기(pos·neg·ask·wh) 를 매번 새로 섞는다. */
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

  /* 물을 때는 나·저희 대신 상대방에게 묻는다 */
  const YOU = ['상대방 (당신)', 'you', 'p'];
  const ASK = ALL.filter(([w]) => w[1] !== 'I' && w[1] !== 'we'); HUMAN.forEach(v => ASK.push([YOU, v], [YOU, v]));
  /* 콕 집어 묻기: 내용 안에 묻는 말이 들어 있다. [우리말, 나머지 영어, a/b, 묻는 말] */
  const WPEOPLE = [YOU, YOU, ['그 사람들', 'they', 'p'], ['그 (남자)', 'he', 's'], ['그 (여자)', 'she', 's'], ['상대방의 상사', 'your boss', 's'], ['상대방의 친구', 'your friend', 's'], ['상대방의 동료들', 'your co-workers', 'p']];
  const WHUMAN = [['무엇을 원하다', 'want', 'a', 'what'], ['무엇을 마시다', 'drink', 'a', 'what'], ['무엇을 공부하다', 'study', 'a', 'what'], ['어디서 일하다', 'work', 'a', 'where'], ['어디에 살다', 'live', 'a', 'where'], ['언제 운동하다', 'exercise', 'a', 'when'], ['언제 집에 가다', 'go home', 'a', 'when'], ['왜 영어를 공부하다', 'study English', 'a', 'why'], ['왜 시간이 더 필요하다', 'need more time', 'a', 'why'], ['어떻게 출근하다', 'get to work', 'a', 'how'], ['누구를 믿다', 'trust', 'a', 'who'],
    ['어디에 있다', '', 'b', 'where'], ['왜 바쁘다', 'busy', 'b', 'why'], ['왜 화났다', 'angry', 'b', 'why'], ['왜 여기 있다', 'here', 'b', 'why'], ['언제 한가하다', 'free', 'b', 'when']];
  const WTHINGS = [
    [['그 회의', 'the meeting', 's'], [['언제 시작하다', 'start', 'a', 'when'], ['어디다 (장소)', '', 'b', 'where'], ['왜 길다', 'long', 'b', 'why']]],
    [['그 가게들', 'the stores', 'p'], [['언제 열다', 'open', 'a', 'when'], ['어디에 있다', '', 'b', 'where']]],
    [['이것', 'this', 's'], [['무엇이다', '', 'b', 'what'], ['얼마다', '', 'b', 'how much']]],
  ];
  const WHOM = ['누구인지 몰라요', 'who', 'w'];
  const WHO = [['여기서 일하다', 'work here', 'a'], ['답을 알다', 'know the answer', 'a'], ['커피를 원하다', 'want coffee', 'a'], ['차가 있다 (가지고 있다)', 'have a car', 'a'], ['도움이 필요하다', 'need help', 'a'], ['이 근처에 살다', 'live near here', 'a'], ['영어를 하다', 'speak English', 'a'], ['준비됐다', 'ready', 'b'], ['회의실에 있다', 'in the meeting room', 'b'], ['한가하다', 'free', 'b']];
  const WH = []; WPEOPLE.forEach(w => WHUMAN.forEach(v => WH.push([w, v]))); WTHINGS.forEach(([w, vs]) => vs.forEach(v => WH.push([w, v]))); WHO.forEach(v => WH.push([WHOM, v]));
  const pool = mode => mode === 'ask' ? ASK : mode === 'wh' ? WH : ALL;
  const ruleOf = ([w, v], mode) => mode === 'wh' ? (w === WHOM ? 3 : v[2] === 'b' ? 1 : 2) : v[2] === 'b' ? 1 : w[2] === 's' ? 3 : 2;

  const s3 = v => { const [h, ...r] = v.split(' '); const x = h === 'have' ? 'has' : /(s|sh|ch|x|z|o)$/.test(h) ? h + 'es' : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + 'ies' : h + 's'; return [x, ...r].join(' '); };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const BE = { i: 'am', p: 'are', s: 'is' };
  const SHOW = { 'am not': '’m not', 'are not': ' aren’t', 'is not': ' isn’t' };

  /* 조합 하나 → 문제. rule: 1 상태 / 2 행동 / 3 행동 + 하나 */
  function item([w, v], mode) {
    if (mode === 'ask') return askItem([w, v]);
    if (mode === 'wh') return whItem([w, v]);
    const neg = mode === 'neg';
    const S = cap(w[1]), n = w[2], V = v[1], one = n === 's', be = BE[n], out = { who: w[0], what: v[0], whoEn: w[1], whatEn: V, mode, neg, rule: v[2] === 'b' ? 1 : one ? 3 : 2, wrong: [] };
    const bad = (body, rule, msg) => out.wrong.push({ en: S + ' ' + body + '.', rule, msg });
    if (v[2] === 'b') {
      out.en = neg ? S + (n === 'i' ? SHOW['am not'] : SHOW[be + ' not']) + ' ' + V + '.' : S + ' ' + be + ' ' + V + '.';
      const other = one ? 'are' : 'is';
      out.why = '‘' + v[0] + '’는 상태라서 ' + be + ' 를 써요.' + (neg ? ' am·are·is 는 뒤에 not 만 붙이면 끝나요.' : '');
      if (neg) { bad((one ? 'doesn’t ' : 'don’t ') + V, 1, '‘' + v[0] + '’는 행동이 아니라 상태예요. do 는 행동을 말할 때만 불러와요.'); bad(other + ' not ' + V, 1, S + ' 와 짝이 되는 말은 ' + be + ' 예요.'); bad('not ' + V, 1, '상태를 말할 때는 ' + be + ' 가 꼭 있어야 해요.'); }
      else { bad(V, 1, '상태를 말할 때는 ' + be + ' 가 꼭 있어야 해요.'); bad(other + ' ' + V, 1, S + ' 와 짝이 되는 말은 ' + be + ' 예요.'); bad(V + ' ' + be, 1, '우리말 순서예요. 영어는 ' + be + ' 가 ‘누가’ 바로 뒤에 와요.'); }
    } else {
      out.en = S + ' ' + (neg ? (one ? 'doesn’t ' : 'don’t ') + V : one ? s3(V) : V) + '.';
      out.why = neg ? '‘' + v[0] + '’는 행동이라서 do 를 불러와요.' + (one ? ' 나·너가 아닌 하나니까 does, 그리고 동사는 원래 모양이에요.' : '') : one ? '나·너가 아닌 하나니까 동사에 s 가 붙어요.' : '행동이니까 동사를 그대로 써요.';
      if (neg) {
        bad(be + ' not ' + V, 2, '‘' + v[0] + '’는 행동이에요. am·are·is 는 상태를 말할 때만 써요.');
        if (one) { bad('don’t ' + V, 3, S + ' 는 나·너가 아닌 하나예요. do 가 does 로 바뀌어요.'); bad('doesn’t ' + s3(V), 3, 's 는 does 가 가져갔어요. 동사는 원래 모양으로 돌아와요.'); }
        else { bad('doesn’t ' + V, 3, 'does 는 나·너가 아닌 하나일 때만 써요. 여기서는 do 예요.'); bad('not ' + V, 2, 'not 은 동사 앞에 혼자 올 수 없어요. do 를 불러와요.'); }
      } else { bad(be + ' ' + V, 2, '동사가 이미 있어요. ' + be + ' 를 같이 쓰지 않아요.'); bad(one ? V : s3(V), 3, one ? S + ' 는 하나라서 동사에 s 가 붙어요.' : S + ' 뒤에서는 동사에 s 를 붙이지 않아요.');
        const [h, ...rest] = V.split(' '); bad(rest.join(' ') + ' ' + (one ? s3(h) : h), 2, '우리말 순서예요. 영어는 동사가 ‘누가’ 바로 뒤로 와요.'); }
    }
    return out;
  }
  function askItem([w, v]) {
    const S = w[1], n = w[2], V = v[1], one = n === 's', be = BE[n], Be = cap(be), Do = one ? 'Does' : 'Do', k = '‘' + v[0] + '’';
    const [h, ...rest] = V.split(' '), tail = rest.length ? ' ' + rest.join(' ') : '';
    const out = { who: w[0], what: v[0], whoEn: S, whatEn: V, mode: 'ask', rule: v[2] === 'b' ? 1 : one ? 3 : 2, wrong: [] };
    // soft: 고르기 보기에는 안 넣고, 직접 썼을 때만 알려 준다
    const bad = (en, rule, msg, soft) => out.wrong.push({ en: en + '?', rule, msg, soft });
    if (v[2] === 'b') {
      out.en = Be + ' ' + S + ' ' + V + '?';
      out.why = k + '는 상태라서 ' + be + ' 를 맨 앞으로 옮기면 끝나요.';
      bad(Do + ' ' + S + ' ' + V, 1, k + '는 행동이 아니라 상태예요. do 를 부르지 않고 ' + be + ' 를 앞으로 옮겨요.');
      bad((one ? 'Are ' : 'Is ') + S + ' ' + V, 1, S + ' 와 짝이 되는 말은 ' + be + ' 예요.');
      bad(Do + ' ' + S + ' ' + be + ' ' + V, 1, be + ' 는 스스로 앞으로 갈 수 있어요. ' + Do + ' 를 또 부르지 않아요.');
      bad(cap(S) + ' ' + be + ' ' + V, 1, '묻는 말이니까 ' + be + ' 를 맨 앞으로 옮겨 보세요. 이 순서는 편한 사이에 “그래?” 하고 되물을 때 써요.', true);
    } else {
      out.en = Do + ' ' + S + ' ' + V + '?';
      out.why = k + '는 행동이라서 맨 앞에 do 를 불러와요.' + (one ? ' 나·너가 아닌 하나니까 Does, 그리고 동사는 원래 모양이에요.' : '');
      bad(Be + ' ' + S + ' ' + V, 2, k + '는 행동이에요. ' + be + ' 는 상태를 물을 때만 앞으로 와요.');
      bad(cap(one ? s3(h) : h) + ' ' + S + tail, 2, '일반 동사는 스스로 앞으로 못 가요. 대신 ' + Do + ' 가 맨 앞에 서요.');
      if (one) { bad('Do ' + S + ' ' + V, 3, S + ' 는 나·너가 아닌 하나예요. Do 가 Does 로 바뀌어요.'); bad('Does ' + S + ' ' + s3(V), 3, 's 는 Does 가 가져갔어요. 동사는 원래 모양으로 돌아와요.'); }
      else bad('Does ' + S + ' ' + V, 3, 'Does 는 나·너가 아닌 하나일 때만 써요. 여기서는 Do 예요.');
      bad(cap(S) + ' ' + (one ? s3(V) : V), 2, '묻는 말이니까 맨 앞에 ' + Do + ' 를 불러와 보세요. 이 순서는 편한 사이에 “그래?” 하고 되물을 때 써요.', true);
    }
    return out;
  }
  function whItem([w, v]) {
    const S = w[1], n = w[2], V = v[1], one = n === 's', out = { who: w[0], what: v[0], whoEn: S, whatEn: (v[3] ? v[3] + ' · ' : '') + (V || 'am·are·is'), mode: 'wh', rule: ruleOf([w, v], 'wh'), wrong: [] };
    const sp = a => a.filter(Boolean).join(' '), bad = (a, rule, msg, soft) => out.wrong.push({ en: cap(sp(a)) + '?', rule, msg, soft });
    if (w === WHOM) {
      if (v[2] === 'b') {
        out.en = 'Who is ' + V + '?'; out.why = 'who 가 ‘누가’ 자리에 앉아 있어요. 자리를 바꿀 것 없이 바로 is 를 써요.';
        bad(['who', V], 3, '상태를 말할 때는 is 가 꼭 있어야 해요.'); bad(['who', 'does', V], 3, '‘' + v[0] + '’는 상태예요. does 가 아니라 is 를 써요.'); bad(['who', 'are', V], 3, '누군지 모를 때 who 는 하나로 쳐요. 그래서 is 예요.');
      } else {
        out.en = 'Who ' + s3(V) + '?'; out.why = 'who 가 ‘누가’ 자리에 앉아 있어요. 그래서 do 를 부르지 않고 바로 동사가 와요. who 는 하나로 쳐서 s 를 붙여요.';
        bad(['who', 'does', V], 3, 'who 자체가 ‘누가’예요. 이럴 때는 does 를 부르지 않아요.'); bad(['who', V], 3, 'who 는 하나로 쳐요. 동사에 s 를 붙여요.'); bad(['who', 'is', V], 3, '‘' + v[0] + '’는 행동이에요. is 는 상태를 물을 때만 써요.');
      }
      return out;
    }
    const Q = v[3], be = BE[n], D = one ? 'does' : 'do', k = '‘' + v[0] + '’';
    if (v[2] === 'b') {
      out.en = cap(sp([Q, be, S, V])) + '?'; out.why = '묻는 말 ' + Q + ' 를 맨 앞에 두고, 상태니까 ' + be + ' 가 그 뒤로 와요. 뒤는 3과와 같아요.';
      bad([Q, S, be, V], 1, Q + ' 가 앞에 와도 묻는 순서는 그대로예요. ' + be + ' 를 ‘누가’ 앞으로 옮겨요.'); bad([Q, one ? 'are' : 'is', S, V], 1, S + ' 와 짝이 되는 말은 ' + be + ' 예요.');
      if (V) bad([Q, D, S, V], 1, k + '는 상태예요. do 를 부르지 않고 ' + be + ' 를 앞으로 옮겨요.');
    } else {
      out.en = cap(sp([Q, D, S, V])) + '?'; out.why = '묻는 말 ' + Q + ' 를 맨 앞에 두고, 행동이니까 ' + D + ' 를 불러와요. 뒤는 3과와 같아요.';
      bad([Q, S, one ? s3(V) : V], 2, Q + ' 만으로는 묻는 말이 안 돼요. 그 뒤에 ' + D + ' 를 불러와요.'); bad([Q, be, S, V], 2, k + '는 행동이에요. ' + be + ' 는 상태를 물을 때만 써요.');
      if (one) { bad([Q, 'do', S, V], 2, S + ' 는 나·너가 아닌 하나예요. do 가 does 로 바뀌어요.'); bad([Q, 'does', S, s3(V)], 2, 's 는 does 가 가져갔어요. 동사는 원래 모양이에요.'); } else bad([Q, 'does', S, V], 2, 'does 는 나·너가 아닌 하나일 때만 써요. 여기서는 do 예요.');
      bad([D, S, V, Q], 2, '묻는 말 ' + Q + ' 는 맨 앞으로 보내요.', true);
    }
    return out;
  }
  const ASKS = new Set(['ask', 'wh']);
  const norm = s => String(s).toLowerCase().replace(/[‘’`´]/g, "'").replace(/é/g, 'e').replace(/\bcan'?t\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not')
    .replace(/\b(do|does|did|is|are|was|were|has|have|had|could|would|should|must)n'?t\b/g, '$1 not').replace(/\bi'?m\b/g, 'i am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is')
    .replace(/\bcancelled\b/g, 'canceled').replace(/\b(3rd)\b/g, 'third').replace(/\b(2|3|9)\b/g, d => ({ 2: 'two', 3: 'three', 9: 'nine' }[d])).replace(/\bgonna\b/g, 'going to').replace(/co-?workers/g, 'coworkers').replace(/colleagues/g, 'coworkers').replace(/neighbours/g, 'neighbors').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  /* 쓴 문장 채점 → ok(뒤에 더 붙여도 맞음) / rule(어긴 규칙) / word(규칙은 맞고 낱말이 다름) */
  function grade(it, text, check) {
    if (it.rows) return gradeRows(it, text, check);
    const a = norm(text), b = norm(it.en);
    if (a === b) return { k: 'ok' };
    const hit = it.wrong.slice().sort((x, y) => y.en.length - x.en.length).find(w => { const c = norm(w.en); return a === c || a.startsWith(c + ' '); });
    if (hit) return { k: 'rule', rule: hit.rule, msg: hit.msg };
    const r = check(text);
    if (r.bad.length) return { k: 'rule', rule: r.bad[0].rule, msg: r.bad[0].msg, mode: r.bad[0].kind };
    if (a.startsWith(b + ' ')) return { k: 'ok', more: true };
    if (it.mode === 'neg' && !r.neg) return { k: 'rule', rule: it.rule, msg: '아니라고 말하는 문장인데 not 이 안 보여요.' };
    if (!ASKS.has(it.mode) && /\?\s*$/.test(text)) return { k: 'rule', rule: it.rule, msg: '이번에는 묻는 말이 아니에요. ‘누가’부터 시작하세요.' };
    if (it.mode !== 'neg' && r.neg) return { k: 'rule', rule: it.rule, msg: ASKS.has(it.mode) ? '이번에는 그냥 물어보는 문장이에요. not 을 빼세요.' : '이번에는 그렇다고 말하는 문장이에요. not 을 빼세요.' };
    if (it.mode === 'wh') { const q = norm(it.en).split(' ')[0]; if (a.split(' ')[0] !== q) return { k: 'rule', rule: it.rule, msg: '묻는 말 ' + q + ' 를 맨 앞에 두세요.' }; }
    return { k: 'word' };
  }
  function gradeRows(it, text, check) {
    const l = lessonOf(it.mode), a = norm(l.pre ? l.pre(text) : text), hit = (en, c = norm(en)) => a === c ? 2 : a.startsWith(c + ' ') ? 1 : 0;
    const good = [it.en, ...it.alts].map(en => [hit(en), norm(en).length]).filter(x => x[0]).sort((x, y) => y[1] - x[1])[0];
    if (good && good[0] === 2) return { k: 'ok' };
    const bad = it.wrong.map(w => [hit(w.en), norm(w.en).length, w]).filter(x => x[0]).sort((x, y) => y[1] - x[1])[0];
    if (bad && (!good || bad[1] > good[1])) return { k: 'rule', rule: bad[2].rule, msg: bad[2].msg, mode: it.mode };
    const own = slips(it.mode, text), r = own.length ? own : check(text).bad;
    if (r.length) return { k: 'rule', rule: r[0].rule, msg: r[0].msg, mode: r[0].kind };
    if (good) return { k: 'ok', more: true };
    if (!usesRule(l, text)) return { k: 'rule', rule: it.rule, msg: l.unused, mode: it.mode };
    return { k: 'word' };
  }
  const rnd = n => Math.floor(Math.random() * n);
  /* 규칙 번호를 골라 새 조합을 뽑는다. used 에 있는 조합은 피한다. */
  function draw(rule, mode, used) {
    if (lessonOf(mode).items) {
      const all = bank(mode).filter(it => it.rule === rule), key = it => mode + '|' + it.en, tags = it => it.rows.map(r => 'last|' + r[1]).filter((x, i) => i < 2);
      const f = [it => !used.has(key(it)) && !tags(it).some(t => used.has(t)), it => !used.has(key(it)), () => true].map(q => all.filter(q)).find(x => x.length), it = f[rnd(f.length)];
      [...used].filter(x => x.startsWith('last|')).forEach(x => used.delete(x)); used.add(key(it)); tags(it).forEach(t => used.add(t));
      return it;
    }
    const fit = pool(mode).filter(x => ruleOf(x, mode) === rule);
    const fresh = fit.filter(([w, v]) => !used.has(w[1] + '|' + v[0]) && !used.has('last|' + w[1]) && !used.has('last|' + v[0]));
    const p = (fresh.length ? fresh : fit)[rnd((fresh.length ? fresh : fit).length)];
    [...used].filter(x => x.startsWith('last|')).forEach(x => used.delete(x));
    used.add(p[0][1] + '|' + p[1][0]).add('last|' + p[1][0]); if (p[0] !== WHOM) used.add('last|' + p[0][1]);
    return item(p, mode);
  }

  const BASE = {
    id: 'base', mode: 'pos', old: [], title: '기본 문장 세우기', goal: '누가 + 동사 + 나머지',
    rules: [
      ['상태는 누가 + am·are·is + 어떻다', 'I’m busy.'],
      ['행동은 누가 + 동사 + 무엇을', 'I drink coffee.'],
      ['나·너 말고 하나면 동사에 s', 'He drinks coffee.'],
    ],
    pages: [
      { h: '영어는 자리로 말해요', p: ['우리말은 ‘은·는·을·를’이 붙어서 순서를 바꿔도 뜻이 통해요. “커피를 저는 마셔요”도 말이 되죠.', '영어에는 그런 말이 없어요. 대신 자리가 정해져 있어요. 첫 자리는 ‘누가’, 바로 다음은 동사, 나머지는 전부 그 뒤예요.', '우리말은 동사가 맨 끝에 와요. 그래서 끝에 있는 동사를 두 번째로 당겨 오는 게 영어 문장 만들기의 시작이에요.'], ex: [['저는 / 커피를 / 마셔요.', '**I drink** coffee.'], ['제 친구는 / 이 근처에 / 살아요.', '**My friend lives** near here.']] },
      { h: '빠진 ‘누가’부터 찾아요', p: ['우리말은 ‘누가’를 자주 빼요. 영어는 첫 자리를 비울 수 없어요. 말하기 전에 “누가?”부터 물어보세요.', '날씨나 시간처럼 ‘누가’가 없을 때는 It 을 앉혀요. 뜻은 없고 자리만 지켜요.'], ex: [['바빠요. (내 얘기)', '**I** am busy.'], ['영어 잘하시네요. (상대 얘기)', '**You** speak English well.'], ['추워요. (날씨)', '**It** is cold.']] },
      { h: '규칙 1. 상태는 am·are·is', p: ['‘바쁘다, 피곤하다, 집에 있다’는 움직임이 아니라 상태예요. 영어의 busy, tired, at home 은 동사가 아니라서 혼자서는 문장이 안 돼요.', '그래서 동사 자리에 am·are·is 를 앉혀요. I 는 am, 너와 여럿은 are, 그 밖의 하나는 is 예요.'], ex: [['저는 바빠요.', 'I **am** busy. → I’m busy.'], ['제 동료들은 회의실에 있어요.', 'My co-workers **are** in the meeting room.'], ['이 프로젝트는 중요해요.', 'This project **is** important.']], bad: [['I busy.', '동사 자리가 비었어요']] },
      { h: '규칙 2. 행동은 동사를 바로', p: ['drink, work, need, like 는 그 자체가 동사예요. ‘누가’ 바로 뒤에 놓고, ‘무엇을’과 나머지를 뒤에 붙여요.', '좋아하다, 필요하다, 알다는 몸을 안 움직여도 동사예요. 동사 자리는 하나뿐이라 am·are·is 를 같이 쓰지 않아요.'], ex: [['저는 시간이 필요해요.', 'I **need** time.'], ['저희는 여기서 일해요.', 'We **work** here.']], bad: [['I’m need time.', '동사 자리에 둘이 앉았어요'], ['I time need.', '우리말 순서예요']] },
      { h: '규칙 3. 하나면 동사에 s', p: ['‘누가’가 나도 너도 아닌 한 사람, 한 가지면 동사 끝에 s 를 붙여요. he, she, it 으로 바꿔 말할 수 있으면 s 예요.', 'have 는 has, study 는 studies, watch 는 watches 가 돼요. 여럿이면 s 를 안 붙여요.'], ex: [['제 상사는 여기서 일해요.', 'My boss work**s** here.'], ['제 동료들은 여기서 일해요.', 'My co-workers work here.'], ['그녀는 차가 있어요.', 'She ha**s** a car.']], bad: [['He like coffee.', 's 가 빠졌어요']] },
      { h: '머릿속 순서는 이거예요', p: ['처음엔 하나씩 물어보세요. 여러 번 만들다 보면 묻지 않아도 나와요.'], ask: ['누가? 빠져 있으면 찾아서 맨 앞에.', '상태야, 행동이야? 상태면 am·are·is, 행동이면 동사.', '행동이면, 나·너 말고 하나야? 그럼 동사에 s.', '무엇을·어디서 같은 나머지는 그 뒤에.'] },
    ],
    own: ['내가 매일 하는 일', '가까운 사람 한 명에 대해 (s 를 잊지 말고)', '지금 내 상태나 있는 곳'],
    used: 'pos', unused: '이번에는 not 이나 묻는 말 없이, 그렇다고 말하는 문장으로 써 보세요.',
  };
  const NEG = {
    id: 'neg', mode: 'neg', old: ['pos'], title: '아니라고 말하기', goal: 'not · don’t · doesn’t',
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
    used: 'neg', unused: '아니라고 하는 말이 아직 없어요. not 이나 don’t, doesn’t 를 넣어 보세요.',
  };
  const QUE = {
    id: 'ask', mode: 'ask', old: ['neg', 'pos'], title: '물어보기', goal: 'Are you · Do you · Does he',
    rules: [
      ['상태는 am·are·is 를 맨 앞으로', 'Are you busy?'],
      ['행동은 맨 앞에 Do 를 불러와요', 'Do you work here?'],
      ['나·너 말고 하나면 Does, 동사의 s 는 사라져요', 'Does he work here?'],
    ],
    pages: [
      { h: '묻는 말은 맨 앞에서 정해져요', p: ['우리말은 끝만 올려도 질문이 돼요. “바빠.”와 “바빠?”처럼요.', '영어는 첫 단어로 알려 줘요. 듣는 사람은 Are 나 Do 가 들리는 순간 ‘아, 물어보는구나’ 하고 알아요.', '그럼 무엇을 앞에 세울까요? 1과에서 가른 상태와 행동을 그대로 써요.'], ex: [['바쁘세요? (상태)', '**Are** you busy?'], ['여기서 일하세요? (행동)', '**Do** you work here?']] },
      { h: '규칙 1. 상태는 자리만 바꿔요', p: ['am·are·is 는 혼자서도 힘이 있는 말이었죠. not 을 바로 붙였듯이, 물을 때도 스스로 맨 앞으로 가요.', '새로 넣는 말은 없어요. 두 말의 자리만 바꾸면 돼요.'], ex: [['당신은 준비됐어요. → 준비됐어요?', 'You **are** ready. → **Are** you ready?'], ['그는 집에 있어요. → 그는 집에 있어요?', 'He **is** at home. → **Is** he at home?']], bad: [['Do you ready?', '상태인데 do 를 불렀어요'], ['Do you are ready?', 'are 가 있는데 do 를 또 불렀어요']] },
      { h: '규칙 2. 행동은 Do 가 앞에 서요', p: ['drink, work 같은 동사는 스스로 앞으로 못 가요. 그래서 이번에도 do 를 불러와 맨 앞에 세워요.', '2과에서는 do 가 not 을 들어 줬고, 여기서는 맨 앞자리에 서 줘요. 뒤의 문장은 그대로 두면 돼요.'], ex: [['당신은 커피를 마셔요. → 커피 드세요?', 'You drink coffee. → **Do** you drink coffee?'], ['그 사람들은 이 근처에 살아요?', '**Do** they live near here?']], bad: [['Are you drink coffee?', 'are 는 상태를 물을 때만 와요'], ['Drink you coffee?', '동사는 스스로 앞으로 못 가요']] },
      { h: '규칙 3. 하나면 s 가 옮겨 가요', p: ['2과와 똑같아요. 나도 너도 아닌 하나면 동사에 s 가 있었죠. do 를 불러오면 그 s 를 do 가 가져가요.', '그래서 Do 는 Does 가 되고, 동사는 원래 모양으로 돌아와요.'], ex: [['그는 여기서 일해요. → 그는 여기서 일해요?', 'He work**s** here. → Do**es** he work here?'], ['이 프로젝트는 시간이 더 필요해요?', 'Do**es** this project need more time?']], bad: [['Does he works here?', 's 를 두 번 썼어요'], ['Do he work here?', 's 가 사라졌어요']] },
      { h: '짧은 대답도 같은 말로 해요', p: ['맨 앞에 온 말을 그대로 돌려주면 대답이 돼요.', 'Are 로 물으면 am·are·is 로, Do 로 물으면 do 로 답해요.'], ex: [['바쁘세요? 네. / 아니요.', '**Are** you busy? Yes, I **am**. / No, I’m not.'], ['여기서 일하세요? 네. / 아니요.', '**Do** you work here? Yes, I **do**. / No, I **don’t**.'], ['그는 여기서 일해요? 네. / 아니요.', '**Does** he work here? Yes, he **does**. / No, he **doesn’t**.']] },
      { h: '머릿속 순서는 이거예요', p: ['2과와 같은 순서예요. 마지막에 not 을 붙이는 대신 앞에 세우는 것만 달라요.'], ask: ['상태야, 행동이야? 상태면 am·are·is 를 맨 앞으로 보내고 끝.', '행동이면, 나·너 말고 하나야? 아니면 Do, 맞으면 Does.', '그 뒤에 누가, 그리고 동사는 원래 모양 그대로.'] },
    ],
    own: ['직장 동료에게 묻고 싶은 것', '다른 사람 한 명에 대해 묻기 (그 사람은 …해요?)', '지금 상대방의 상태나 있는 곳 묻기 (바빠요? 집이에요?…)'],
    used: 'ask', unused: '묻는 문장이 아직 없어요. Are, Is, Do, Does 로 시작해 보세요.',
  };
  const WHQ = {
    id: 'wh', mode: 'wh', old: ['ask', 'neg', 'pos'], title: '콕 집어 묻기', goal: 'what · where · when · why · who',
    rules: [
      ['상태는 묻는 말 + am·are·is + 누가', 'Where are you?'],
      ['행동은 묻는 말 + do·does + 누가 + 동사', 'What do you want?'],
      ['‘누가’를 물을 때는 do 없이 Who + 동사 s', 'Who works here?'],
    ],
    pages: [
      { h: '모르는 것을 맨 앞에 세워요', p: ['3과의 질문은 ‘네, 아니요’로 답해요. 이번에는 모르는 것 하나를 콕 집어 물어요.', '모르는 자리를 묻는 말로 바꿔서 맨 앞에 세워요. 사물은 what, 장소는 where, 때는 when, 이유는 why, 방법은 how, 사람은 who 예요.', '우리말은 “어디서 일하세요?”처럼 가운데에 두지만, 영어는 항상 맨 앞이에요.'], ex: [['여기서 일하세요?', 'Do you work here?'], ['어디서 일하세요?', '**Where** do you work?']] },
      { h: '규칙 1. 상태는 묻는 말 + am·are·is', p: ['뒤는 3과와 똑같아요. am·are·is 가 ‘누가’ 앞으로 오고, 그 앞에 묻는 말만 하나 더 붙어요.'], ex: [['화나셨어요? → 왜 화나셨어요?', 'Are you angry? → **Why** are you angry?'], ['그는 어디에 있어요?', '**Where** is he?'], ['이건 얼마예요?', '**How much** is this?']], bad: [['Where you are?', 'are 가 앞으로 안 왔어요']] },
      { h: '규칙 2. 행동은 묻는 말 + do·does', p: ['역시 3과의 질문을 그대로 두고 앞에 묻는 말만 붙여요. 무엇을 what 으로 물었으면, 원래 있던 ‘무엇을’ 자리는 비워 둬요.', '하나면 does, 동사는 원래 모양이에요.'], ex: [['커피 원하세요? → 무엇을 원하세요?', 'Do you want coffee? → **What** do you want?'], ['그는 언제 운동해요?', '**When** does he exercise?']], bad: [['What you want?', 'do 를 안 불렀어요'], ['Where does he works?', 's 를 두 번 썼어요']] },
      { h: '규칙 3. ‘누가’를 물을 때만 달라요', p: ['“누가 여기서 일해요?”에서 모르는 것은 첫 자리인 ‘누가’예요. who 가 그 자리에 바로 앉으면 이미 맨 앞이라 옮길 게 없어요. 그래서 do 를 안 불러요.', '누군지 모를 때 who 는 하나로 쳐서 동사에 s 를 붙여요.', '“누구를 믿어요?”는 달라요. ‘누가’인 you 가 따로 있으니 규칙 2로 가요.'], ex: [['제 친구가 여기서 일해요. → 누가 여기서 일해요?', 'My friend works here. → **Who** works here?'], ['누가 준비됐어요?', '**Who** is ready?'], ['누구를 믿으세요? (규칙 2)', 'Who **do you** trust?']], bad: [['Who does work here?', 'who 가 ‘누가’라서 does 가 필요 없어요']] },
      { h: '머릿속 순서는 이거예요', p: ['묻는 말만 앞에 세우면, 나머지는 이미 아는 규칙이에요.'], ask: ['뭘 모르지? what·where·when·why·how·who 를 맨 앞에.', '모르는 게 ‘누가’야? 그럼 Who 뒤에 바로 동사 s, 또는 is.', '아니면 3과처럼. 상태면 am·are·is, 행동이면 do·does.', '그 뒤에 누가, 그리고 나머지.'] },
    ],
    own: ['처음 만난 사람에게 묻고 싶은 것', '회의나 일정에 대해 (언제, 어디서)', '누가 하는지 묻기 (Who …?)'],
    used: 'wh', unused: '콕 집어 묻는 문장이 아직 없어요. What, Where, When, Why, How, Who 로 시작해 보세요.',
  };
  const LESSONS = [BASE, NEG, QUE, WHQ];
  const GROUPS = { 0: '뼈대', 6: '때', 9: '말투와 잇기', 12: '넓히기', 16: '깊게' };   // 몇 번째 과부터 새 묶음인지
  const BANK = {};   // 5과부터는 과마다 문장 묶음을 통째로 만들어 둔다: mode → [문제]
  const lessonOf = mode => LESSONS.find(l => l.mode === mode);
  const bank = mode => BANK[mode] || (BANK[mode] = lessonOf(mode).items().map(it => Object.assign(it, { mode })));
  function addLessons(list) { list.forEach(l => { l.old = LESSONS.slice(-5).map(x => x.mode).reverse(); LESSONS.push(l); }); }
  /* 묶음이 끝날 때마다 섞어 말하기. ORDER 는 화면에 나오는 순서 */
  const ORDER = [];
  function sealLessons() {
    const starts = Object.keys(GROUPS).map(Number);
    starts.forEach((a, k) => { const ls = LESSONS.slice(a, starts[k + 1] || LESSONS.length); ls.forEach(l => ORDER.push(l));
      ORDER.push({ id: 'mix' + k, mode: 'mix', mix: true, old: [], title: '섞어 말하기: ' + GROUPS[a], goal: (a + 1) + '~' + (a + ls.length) + '과를 한꺼번에', of: ls }); });
  }
  /* 과마다 정해 둔 흔한 실수. 확실한 것만 잡는다. */
  function slips(mode, text) {
    const l = lessonOf(mode); if (!l || !l.errs) return [];
    const ts = (l.pre ? l.pre(text) : text).split(/(?<=[.!?])\s+|\n+/).map(norm);
    return l.errs.filter(([re, , , not]) => ts.some(t => re.test(t) && !(not && not.test(t)))).map(([, rule, msg]) => ({ kind: mode, rule, msg }));
  }
  const usesRule = (l, text, r) => typeof l.used === 'string' ? !!r[l.used] : l.used.test(norm(l.pre ? l.pre(text) : text));
  const api = { LESSONS, ORDER, GROUPS, ALL, ASK, WH, item, grade, draw, norm, s3, cap, bank, addLessons, sealLessons, slips, usesRule };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WriteLesson = api;
})(typeof window !== 'undefined' ? window : globalThis);
