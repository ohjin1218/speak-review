/* 작문 5~12과. 문장은 단어 조합으로 만든다. (13~20과는 lesson-last.js)
   mk(규칙, 카드 줄, 낱말, 정답, 이유, 틀린 문장들, 다른 정답들) */
(function (root) {
  'use strict';
  const W = typeof module !== 'undefined' && module.exports ? require('./lesson.js') : root.WriteLesson;
  const { s3, cap, norm } = W;
  // [우리말, 영어, i/p/s]
  const I = ['저', 'I', 'i'], WE = ['저희', 'we', 'p'], YOU = ['상대방 (당신)', 'you', 'p'], THEY = ['그 사람들', 'they', 'p'], HE = ['그 (남자)', 'he', 's'], SHE = ['그 (여자)', 'she', 's'];
  const BOSS = ['제 상사', 'my boss', 's'], FRIEND = ['제 친구', 'my friend', 's'], TEAM = ['제 동료들', 'my co-workers', 'p'];
  const SAY = [I, WE, THEY, HE, SHE, BOSS, FRIEND, TEAM], ASK = [YOU, YOU, THEY, HE, SHE, BOSS, TEAM];
  const one = w => w[2] === 's', be = w => ({ i: 'am', p: 'are', s: 'is' })[w[2]], was = w => w[2] === 'p' ? 'were' : 'was', have = w => one(w) ? 'has' : 'have', dos = w => one(w) ? 'does' : 'do';
  const PRON = /^(I|you|we|they|he|she|it)$/;
  const isC = w => w[1] + (PRON.test(w[1]) ? { am: '’m', are: '’re', is: '’s' }[be(w)] : ' ' + be(w));              // I’m / my boss is
  const isN = w => w[2] === 'i' ? 'I’m not' : w[1] + (one(w) ? ' isn’t' : ' aren’t');
  const v3 = (w, v) => one(w) ? s3(v) : v;
  const row = (l, t, c) => [l, t, c];

  function mk(rule, rows, hint, en, why, wrong, alts) {
    const end = /[.?!]$/.exec(en)[0], fix = s => cap(s.replace(/\s+/g, ' ').trim()).replace(/[.?!]?$/, end);
    const it = { rule, rows, hint, en: fix(en), why, alts: (alts || []).map(fix), wrong: [] };
    const seen = new Set([it.en, ...it.alts].map(norm));
    wrong.forEach(([t, msg, r, soft]) => { const n = norm(t); if (seen.has(n)) return; seen.add(n); it.wrong.push({ en: fix(t), rule: r || rule, msg, soft: !!soft }); });
    return it;
  }
  const X = (...lists) => lists.reduce((a, l) => a.flatMap(x => l.map(y => x.concat([y]))), [[]]);   // 모든 짝

  // [우리말, 원래, 지난, -ing]
  const ACT = [['커피를 마시다', 'drink coffee', 'drank coffee', 'drinking coffee'], ['집에서 일하다', 'work from home', 'worked from home', 'working from home'], ['집에서 요리하다', 'cook at home', 'cooked at home', 'cooking at home'], ['TV를 보다', 'watch TV', 'watched TV', 'watching TV'], ['영어를 공부하다', 'study English', 'studied English', 'studying English'], ['집에 가다', 'go home', 'went home', 'going home'], ['고객을 만나다', 'meet a client', 'met a client', 'meeting a client'], ['이메일을 보내다', 'send an email', 'sent an email', 'sending an email'], ['점심을 먹다', 'eat lunch', 'ate lunch', 'eating lunch'], ['보고서를 쓰다', 'write a report', 'wrote a report', 'writing a report'], ['차를 사다', 'buy a car', 'bought a car', 'buying a car'], ['친구를 돕다', 'help a friend', 'helped a friend', 'helping a friend'], ['운동하다', 'exercise', 'exercised', 'exercising']];
  const FEEL = [['바쁘다', 'busy'], ['피곤하다', 'tired'], ['아프다', 'sick'], ['집에 있다', 'at home'], ['회의실에 있다', 'in the meeting room'], ['늦다', 'late'], ['행복하다', 'happy'], ['화나다', 'angry']];
  const REG = { drank: 'drinked', went: 'goed', met: 'meeted', sent: 'sended', ate: 'eated', wrote: 'writed', bought: 'buyed' };
  const pastWords = 'went|drank|met|sent|ate|wrote|bought|had|got|saw|took|made|came|did|said|told|gave|found|left|worked|watched|studied|cooked|helped|called|finished|liked|wanted|needed|started|played|knew|thought';

  const L = [];
  /* ───── 5 있다 · 없다 ───── */
  L.push({
    id: 'there', mode: 'there', title: '있다 · 없다', goal: 'there is · there are',
    rules: [['하나거나 셀 수 없으면 There is', 'There is a café nearby.'], ['둘 이상이면 There are + 여럿', 'There are two cafés nearby.'], ['없다는 not, 물을 땐 is·are 를 앞으로', 'Is there a café nearby?']],
    pages: [
      { h: '‘있다’는 두 가지예요', p: ['“저 차 있어요”는 가지고 있다는 뜻이라 have 를 써요. 1과에서 했죠.', '“근처에 카페가 있어요”는 아무도 가지고 있지 않아요. 그냥 거기 있다는 뜻이에요. 이럴 때 There is 로 시작해요.', '상대가 아직 모르는 것을 처음 꺼낼 때 쓰는 말이에요. 여기서 there 는 ‘거기’라는 뜻이 아니라 자리만 지켜요.'], ex: [['저 차 있어요. (가지고 있다)', 'I **have** a car.'], ['근처에 카페가 있어요. (거기 있다)', '**There is** a café nearby.']] },
      { h: '규칙 1. 하나면 There is', p: ['There is 다음에 무엇이 있는지, 그 뒤에 어디인지를 말해요. 줄여서 There’s 라고 많이 해요.', '커피, 시간, 물처럼 셀 수 없는 것도 하나로 쳐요.'], ex: [['회의실에 프린터가 있어요.', '**There is** a printer in the meeting room.'], ['오늘 회의가 있어요.', '**There’s** a meeting today.']], bad: [['There has a printer.', '‘가지고 있다’가 아니에요']] },
      { h: '규칙 2. 여럿이면 There are', p: ['둘 이상이면 is 가 are 로 바뀌고, 뒤의 말에도 여럿을 나타내는 s 가 붙어요.'], ex: [['근처에 카페가 두 개 있어요.', '**There are** two cafés nearby.']], bad: [['There are two café.', 's 가 빠졌어요']] },
      { h: '규칙 3. 없다 · 있어요?', p: ['is 와 are 가 있으니 2과와 3과의 상태 규칙 그대로예요. 뒤에 not 을 붙이거나, 맨 앞으로 옮기면 돼요. do 는 필요 없어요.'], ex: [['근처에 은행이 없어요.', 'There **isn’t** a bank nearby.'], ['근처에 은행이 있어요?', '**Is there** a bank nearby?']], bad: [['There doesn’t a bank.', 'is 가 있는데 do 를 불렀어요']] },
      { h: '머릿속 순서는 이거예요', p: ['‘있다’가 나오면 이것부터 물어보세요.'], ask: ['누가 가지고 있어? 그럼 have.', '그냥 거기 있어? 그럼 There.', '하나야, 여럿이야? is 아니면 are.', '무엇이, 그리고 어디에.'] },
    ],
    own: ['우리 집이나 사무실 근처에 있는 것', '우리 동네나 회사에 없는 것', '여행지에서 있는지 물어볼 것'],
    used: /\b(there (is|are|was|were)|(is|are|was|were) there)\b/, unused: 'There is 나 There are, 또는 Is there 로 시작하는 문장을 써 보세요.',
    errs: [[/\bthere (has|have) (a|an|two|three|many|some|no)\b/, 1, '‘가지고 있다’가 아니라 ‘거기 있다’예요. There is·are 를 써요.'], [/\bthere (do|does) not\b/, 3, 'is·are 뒤에 not 만 붙이면 돼요. do 는 필요 없어요.'], [/\bthere is (two|three|four|five|many)\b/, 2, '여럿이니까 There are 예요.'], [/\bthere are an? /, 1, '하나니까 There is 예요.', /\bthere are a (lot|few|couple|number)\b/], [/\b(do|does) there\b/, 3, 'is·are 를 맨 앞으로 옮기세요. do 는 필요 없어요.']],
    items() {
      const T = [['카페', 'a café', 'cafés'], ['은행', 'a bank', 'banks'], ['식당', 'a restaurant', 'restaurants'], ['주차장', 'a parking lot', 'parking lots']].flatMap(t => [['근처에', 'nearby'], ['이 건물 뒤에', 'behind this building']].map(p => [t, p]))
        .concat([['프린터', 'a printer', 'printers'], ['의자', 'a chair', 'chairs'], ['창문', 'a window', 'windows'], ['컴퓨터', 'a computer', 'computers']].flatMap(t => [['회의실에', 'in the meeting room'], ['사무실에', 'in the office']].map(p => [t, p])))
        .concat([[['회의', 'a meeting', 'meetings'], ['오늘', 'today']], [['회의', 'a meeting', 'meetings'], ['내일', 'tomorrow']], [['문제', 'a problem', 'problems'], ['이 파일에', 'in this file']], [['오류', 'an error', 'errors'], ['이 보고서에', 'in this report']]]);
      return T.flatMap(([[k, a, pl], [pk, p]]) => {
        const R = h => [row('무엇', k, 'who'), row('어디·언제', pk, 'do'), row('어떻게', h, 'wh')], hint = a + ' · ' + p, bare = a.replace(/^an? /, '');
        return [
          mk(1, R('하나 있다'), hint, `There is ${a} ${p}.`, '하나니까 There is 예요.', [[`There are ${a} ${p}`, '하나니까 is 예요.'], [`There has ${a} ${p}`, '누가 가지고 있는 게 아니라 거기 있는 거예요. has 가 아니라 is 예요.'], [`There ${a} ${p}`, 'There 뒤에 is 가 꼭 있어야 해요.']]),
          mk(2, R('두 개 있다'), hint, `There are two ${pl} ${p}.`, '둘이니까 are, 그리고 뒤에 s 가 붙어요.', [[`There is two ${pl} ${p}`, '둘이니까 are 예요.'], [`There are two ${bare} ${p}`, '둘 이상이면 뒤의 말에 s 를 붙여요.'], [`There have two ${pl} ${p}`, '누가 가지고 있는 게 아니라 거기 있는 거예요. are 예요.']]),
          mk(3, R('없다'), hint, `There isn’t ${a} ${p}.`, 'is 뒤에 not 만 붙이면 돼요.', [[`There doesn’t ${a} ${p}`, 'is 가 있으니 do 를 부르지 않아요.'], [`There don’t have ${a} ${p}`, '‘가지고 있다’가 아니에요. There isn’t 예요.'], [`There not ${a} ${p}`, 'is 가 빠졌어요.']], [`There is no ${bare} ${p}`, `There aren’t any ${pl} ${p}`]),
          mk(3, R('있는지 묻기'), hint, `Is there ${a} ${p}?`, 'is 를 맨 앞으로 옮기면 돼요.', [[`Does there ${a} ${p}`, 'is 를 앞으로 옮기면 돼요. do 는 필요 없어요.'], [`Are there ${a} ${p}`, '하나니까 is 예요.'], [`Do there have ${a} ${p}`, '‘가지고 있다’가 아니에요. Is there 예요.'], [`There is ${a} ${p}`, '묻는 말이니까 is 를 맨 앞으로 옮겨 보세요.', 3, true]], [`Are there any ${pl} ${p}`]),
        ];
      });
    },
  });

  /* ───── 6 어디서 · 누구랑 · 언제 ───── */
  const PLACE = [['집에서', 'at home', ['in home', 'on home'], []], ['사무실에서', 'at the office', ['on the office', 'to the office'], ['in the office']], ['회의실에서', 'in the meeting room', ['on the meeting room', 'to the meeting room'], []], ['서울에서', 'in Seoul', ['at Seoul', 'on Seoul'], []], ['3층에서', 'on the third floor', ['in the third floor', 'at the third floor'], []]];
  const TIME = [['아홉 시에', 'at nine', ['on nine', 'in nine']], ['월요일에', 'on Monday', ['at Monday', 'in Monday'], ['on Mondays']], ['아침에', 'in the morning', ['at the morning', 'on the morning'], ['in the mornings']], ['밤에', 'at night', ['in night', 'on night'], ['in the night']], ['5월에', 'in May', ['at May', 'on May']], ['매일', 'every day', ['at every day', 'on every day']]];
  const DOING = [['일하다', 'work'], ['영어를 공부하다', 'study English'], ['점심을 먹다', 'eat lunch'], ['고객을 만나다', 'meet clients']];
  L.push({
    id: 'add', mode: 'add', title: '어디서 · 누구랑 · 언제', goal: 'at · in · on · with',
    rules: [['장소: 지점 at, 안 in, 표면·층 on', 'I work at home.'], ['시간: 몇 시 at, 하루 on, 넓은 때 in', 'I work on Monday.'], ['뒤에 어디서 → 누구랑 → 언제 순서로', 'I eat lunch at home with my boss every day.']],
    pages: [
      { h: '짧은 문장 뒤에 하나씩 붙여요', p: ['우리말은 언제, 어디서, 누구랑을 다 말하고 나서 동사가 나와요. 영어는 누가 + 동사를 먼저 던지고, 나머지를 뒤에 붙여요.', '그래서 길게 말하려고 미리 다 정할 필요가 없어요. 말하면서 하나씩 붙이면 돼요.', '붙일 때는 이름말 앞에 연결하는 말이 필요해요. 우리말의 ‘에서, 랑, 에’가 영어에서는 앞에 온다고 생각하면 돼요.'], ex: [['저는 점심을 먹어요.', 'I eat lunch.'], ['저는 집에서 점심을 먹어요.', 'I eat lunch **at** home.'], ['저는 매일 집에서 친구랑 점심을 먹어요.', 'I eat lunch **at** home **with** a friend every day.']] },
      { h: '규칙 1. 장소는 at · in · on', p: ['at 은 지도에 점을 찍는 느낌이에요. 집, 사무실, 역처럼 ‘그 지점’이에요.', 'in 은 안에 들어가 있는 느낌이에요. 방, 건물, 도시, 나라처럼 둘러싸여 있어요.', 'on 은 붙어 있는 느낌이에요. 책상 위, 벽, 층, 길에 써요.'], ex: [['사무실에서', '**at** the office'], ['회의실에서 / 서울에서', '**in** the meeting room / **in** Seoul'], ['3층에서', '**on** the third floor']] },
      { h: '규칙 2. 시간도 at · in · on', p: ['같은 세 개를 시간에도 써요. 콕 찍는 시각은 at, 하루는 on, 그보다 넓은 달과 해는 in 이에요.', '아침·오후·저녁은 in the morning 처럼 in, 밤만 at night 예요.', 'every day, today, tomorrow, last week 앞에는 아무것도 안 붙여요.'], ex: [['아홉 시에', '**at** nine'], ['월요일에', '**on** Monday'], ['5월에', '**in** May'], ['매일', 'every day']], bad: [['at every day', 'every 앞에는 붙이지 않아요']] },
      { h: '규칙 3. 붙이는 순서', p: ['동사와 ‘무엇을’은 떨어뜨리지 말고 붙여 말해요. 그 뒤에 어디서, 누구랑, 언제가 와요.', '‘누구랑’은 with 하나면 돼요. 어디서와 누구랑은 자리를 바꿔도 괜찮고, 언제를 강조하고 싶으면 맨 앞에 둬도 돼요.'], ex: [['저희는 아홉 시에 회의실에서 고객을 만나요.', 'We meet clients in the meeting room at nine.']], bad: [['I eat lunch my friend.', 'with 가 빠졌어요'], ['I at home eat lunch.', '동사가 먼저예요']] },
      { h: '머릿속 순서는 이거예요', p: ['앞은 그대로 두고 뒤에만 붙이세요.'], ask: ['누가 + 동사 + 무엇을. 먼저 말해요.', '어디서? 점이면 at, 안이면 in, 붙어 있으면 on.', '누구랑? with.', '언제? 몇 시는 at, 하루는 on, 달과 해는 in.'] },
    ],
    own: ['내가 매일 하는 일을 어디서·언제까지 붙여서', '누구랑 같이 하는 일', '회사에서 정해진 요일이나 시간에 하는 일'],
    used: /\b(at|in|on|with|by|near|every)\b/, unused: 'at, in, on, with 중 하나를 써서 뒤에 한 조각을 붙여 보세요.',
    errs: [[/\b(at|on|in) (every|last|next) (day|night|morning|week|month|year)\b/, 2, 'every, last, next 앞에는 아무것도 붙이지 않아요.', /\b(come|came|coming|am|are|is|be|was|were|turn|log) (in|on)\b/], [/\b(at|in) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/, 2, '요일은 하루니까 on 이에요.'], [/\b(at|on) (january|february|april|may|june|july|august|september|october|november|december)\b/, 2, '달은 넓은 때니까 in 이에요.'], [/\bin (one|two|three|four|five|six|seven|eight|nine|ten) (o|every|on)\b/, 2, '몇 시는 at 이에요.'], [/\b(at|on) (seoul|korea|philadelphia|america|the meeting room)\b/, 1, '안에 있는 곳이니까 in 이에요.'], [/\bin home\b/, 1, '집은 at home 이에요.']],
    items() {
      const S = [I, WE, HE, SHE, TEAM], out = [];
      X(S, DOING, PLACE).forEach(([w, d, p]) => { if (d[1] === 'eat lunch' && p[1] === 'in Seoul') return; const V = `${w[1]} ${v3(w, d[1])}`;
        out.push(mk(1, [row('누가', w[0], 'who'), row('내용', d[0], 'do'), row('어디서', p[0], 'wh')], `${w[1]} · ${d[1]} · ${p[1].replace(/^(at|in|on) /, '')}`, `${V} ${p[1]}.`, p[1].startsWith('at') ? '그 지점을 말하니까 at 이에요.' : p[1].startsWith('in') ? '안에 들어가 있으니까 in 이에요.' : '층에는 붙어 있는 느낌의 on 을 써요.', [...p[2].map(x => [`${V} ${x}`, `${p[0]}는 ${p[1]} 예요.`]), [`${w[1]} ${p[1]} ${v3(w, d[1])}`, '동사가 먼저예요. 장소는 뒤에 붙여요.', 3]], p[3].map(x => `${V} ${x}`))); });
      X(S, DOING, TIME).forEach(([w, d, t]) => { if (d[1] === 'eat lunch' && /nine|morning|night/.test(t[1])) return; const V = `${w[1]} ${v3(w, d[1])}`;
        out.push(mk(2, [row('누가', w[0], 'who'), row('내용', d[0], 'do'), row('언제', t[0], 'wh')], `${w[1]} · ${d[1]} · ${t[1].replace(/^(at|in|on) (the )?/, '')}`, `${V} ${t[1]}.`, t[1].startsWith('every') ? 'every 앞에는 아무것도 안 붙여요.' : t[1] === 'at night' ? '밤은 at night 로 굳어진 말이에요.' : t[1].startsWith('at') ? '콕 찍는 시각이니까 at 이에요.' : t[1].startsWith('on') ? '하루니까 on 이에요.' : '넓은 때니까 in 이에요.', [...t[2].map(x => [`${V} ${x}`, `${t[0]}는 ${t[1]} 예요.`]), [`${w[1]} ${t[1]} ${v3(w, d[1])}`, '동사가 먼저예요. 시간은 뒤에 붙여요.', 3]], (t[3] || []).map(x => `${V} ${x}`).concat(`${t[1]} ${V}`))); });
      X([I, WE, HE, SHE], [['점심을 먹다', 'eat lunch'], ['영어를 공부하다', 'study English'], ['일하다', 'work']], PLACE.slice(0, 3), [['친구랑', 'a friend'], ['제 동료들이랑', 'my co-workers'], ['제 상사랑', 'my boss']], [TIME[0], TIME[1], TIME[5]]).forEach(([w, d, p, m, t]) => { if (d[1] === 'eat lunch' && t[1] === 'at nine') return; const a = w[1], v = v3(w, d[1]);
        out.push(mk(3, [row('누가', w[0], 'who'), row('내용', d[0], 'do'), row('어디서', p[0], 'wh'), row('누구랑', m[0], 'wh'), row('언제', t[0], 'wh')], `${a} · ${d[1]} · ${m[1]}`, `${a} ${v} ${p[1]} with ${m[1]} ${t[1]}.`, '뼈대를 먼저 말하고 어디서 → 누구랑 → 언제를 붙여요.',
          [[`${a} ${v} ${p[1]} ${m[1]} ${t[1]}`, '‘누구랑’ 앞에는 with 가 있어야 해요.'], [`${a} ${t[1]} ${p[1]} with ${m[1]} ${v}`, '우리말 순서예요. 동사를 ‘누가’ 바로 뒤로 당겨 오세요.'], [`${a} ${p[1]} ${v} with ${m[1]} ${t[1]}`, '동사가 먼저예요. 장소는 뒤에 붙여요.']],
          [`${a} ${v} with ${m[1]} ${p[1]} ${t[1]}`, `${t[1]} ${a} ${v} ${p[1]} with ${m[1]}`, `${t[1]} ${a} ${v} with ${m[1]} ${p[1]}`, ...p[3].map(x => `${a} ${v} ${x} with ${m[1]} ${t[1]}`)])); });
      return out;
    },
  });

  /* ───── 7 지금 하는 중 ───── */
  L.push({
    id: 'ing', mode: 'ing', title: '지금 하는 중', goal: 'am · are · is + -ing',
    rules: [['하는 중이면 am·are·is + -ing', 'I’m working from home.'], ['아니라고·물어보기는 am·are·is 로', 'Are you working from home?'], ['잡혀 있는 약속도 -ing 로', 'I’m meeting a client tomorrow.']],
    pages: [
      { h: '평소와 지금은 달라요', p: ['우리말은 “저 일해요”로 평소 얘기도 하고 지금 얘기도 해요. 영어는 둘을 나눠요.', 'I work 는 평소에 늘 하는 일이에요. I’m working 은 지금 하고 있는 일이에요.'], ex: [['저는 집에서 일해요. (평소)', 'I **work** from home.'], ['저 지금 집에서 일하고 있어요.', 'I**’m working** from home.']] },
      { h: '규칙 1. am·are·is + -ing', p: ['동사에 -ing 를 붙이면 ‘하는 중인’이라는 상태가 돼요. 상태니까 1과처럼 am·are·is 가 필요해요.', '둘 중 하나라도 빠지면 안 돼요.'], ex: [['그는 점심을 먹고 있어요.', 'He**’s eating** lunch.'], ['제 동료들은 보고서를 쓰고 있어요.', 'My co-workers **are writing** a report.']], bad: [['I working now.', 'am 이 빠졌어요'], ['I’m work now.', '-ing 가 빠졌어요']] },
      { h: '규칙 2. 아니라고 · 물어보기', p: ['상태 문장이 됐으니 규칙은 2과, 3과의 상태와 같아요. not 을 붙이거나 앞으로 옮겨요. do 는 안 불러요.'], ex: [['저 지금 TV 안 보고 있어요.', 'I**’m not** watching TV.'], ['지금 일하고 계세요?', '**Are you** working?']], bad: [['Do you working?', 'do 는 동사의 원래 모양하고만 다녀요']] },
      { h: '규칙 3. 잡힌 약속도 -ing', p: ['내일 고객을 만나기로 정해져 있으면, 영어는 이미 진행 중인 일처럼 말해요. 뒤에 tomorrow 처럼 때를 붙여요.', '지금 하는 중인지, 앞으로의 약속인지는 때를 보면 알 수 있어요.'], ex: [['저 내일 고객 만나요.', 'I**’m meeting** a client **tomorrow**.']] },
      { h: '조심할 말', p: ['know, like, want, need 처럼 마음이나 상태를 나타내는 동사는 보통 -ing 로 안 써요. “알고 있어요”도 I know 예요.'], ex: [['저 그거 알고 있어요.', 'I **know** it.']], bad: [['I’m knowing it.', 'know 는 -ing 로 안 써요']], ask: ['평소야, 지금이야? 평소면 1과 규칙.', '지금 하는 중이거나 잡힌 약속이면 am·are·is + -ing.', '아니라고, 물어보기는 am·are·is 만 움직여요.'] },
    ],
    own: ['지금 내가 하고 있는 일', '내일이나 이번 주에 잡혀 있는 일', '상대방이 지금 뭘 하고 있는지 묻기'],
    used: /\b(am|are|is) (not )?(\w+ ){0,3}?(?<!\b(a|an|the|this|in|my|our|your) )(?!morning|evening|something|anything|nothing|everything|building|interesting|boring)\w+ing\b/, unused: 'am·are·is 와 -ing 를 같이 쓴 문장을 써 보세요.',
    errs: [[/\b(i|you|we|they|he|she) (?!am|are|is|was|were)(working|going|eating|watching|studying|meeting|writing|doing|making|coming|leaving|waiting|cooking)\b/, 1, 'am·are·is 가 빠졌어요.', /\b(am|are|is|was|were|been) (not )?(i|you|we|they|he|she) (not )?\w+ing\b/], [/\b(do|does) (not |i |you |we |they |he |she )+(?!bring|sing|ring|something|anything|nothing|everything|spring|swing)\w+ing\b/, 2, '하는 중을 말할 때는 do 를 부르지 않아요. am·are·is 를 움직여요.'], [/\b(am|are|is) (not )?(knowing|liking|wanting|needing)\b/, 1, 'know, like, want, need 는 보통 -ing 로 쓰지 않아요.']],
    items() {
      const R = (w, a, h) => [row('누가', w[0], 'who'), row('내용', a[0], 'do'), row('어떻게', h, 'wh')], H = (w, a) => `${w[1]} · ${a[1]}`;
      return X(SAY, ACT).flatMap(([w, a]) => [
        mk(1, R(w, a, '지금 하는 중'), H(w, a), `${isC(w)} ${a[3]}.`, '하는 중인 상태니까 ' + be(w) + ' + -ing 예요.', [[`${w[1]} ${a[3]}`, be(w) + ' 가 빠졌어요. -ing 만으로는 문장이 안 돼요.'], [`${w[1]} ${be(w)} ${a[1]}`, '하는 중이면 동사에 -ing 를 붙여요.'], [`${w[1]} ${v3(w, a[1])}`, '이건 평소 얘기예요. 지금 하는 중이면 ' + be(w) + ' + -ing 예요.']]),
        mk(2, R(w, a, '지금 안 하고 있다'), H(w, a), `${isN(w)} ${a[3]}.`, be(w) + ' 뒤에 not 만 붙이면 돼요.', [[`${w[1]} ${dos(w)} not ${a[3]}`, 'do 를 부르지 않아요. ' + be(w) + ' 뒤에 not 이에요.'], [`${w[1]} ${be(w)} not ${a[1]}`, '하는 중이면 동사에 -ing 를 붙여요.'], [`${w[1]} not ${a[3]}`, be(w) + ' 가 빠졌어요.']]),
        mk(3, R(w, a, '내일 하기로 잡혀 있다'), H(w, a), `${isC(w)} ${a[3]} tomorrow.`, '이미 잡힌 약속이라 하는 중처럼 말해요.', [[`${w[1]} ${a[3]} tomorrow`, be(w) + ' 가 빠졌어요.'], [`${w[1]} ${be(w)} ${a[1]} tomorrow`, '동사에 -ing 를 붙여요.'], [`${w[1]} will ${a[3]} tomorrow`, 'will 뒤에는 -ing 가 못 와요. 잡힌 약속은 ' + be(w) + ' + -ing 예요.']], [`${w[1]} ${be(w)} going to ${a[1]} tomorrow`]),
      ]).concat(X(ASK, ACT).map(([w, a]) => mk(2, R(w, a, '지금 하는 중인지 묻기'), H(w, a), `${be(w)} ${w[1]} ${a[3]}?`, be(w) + ' 를 맨 앞으로 옮겨요.', [[`${dos(w)} ${w[1]} ${a[3]}`, 'do 를 부르지 않아요. ' + be(w) + ' 를 앞으로 옮겨요.'], [`${be(w)} ${w[1]} ${a[1]}`, '하는 중이면 동사에 -ing 를 붙여요.'], [`${w[1]} ${a[3]}`, be(w) + ' 를 맨 앞에 세워야 해요.']])));
    },
  });

  /* ───── 8 지난 일 ───── */
  L.push({
    id: 'past', mode: 'past', title: '지난 일', goal: 'was · 했다 · did',
    rules: [['상태는 was·were', 'I was busy yesterday.'], ['행동은 지난 모양, 누가든 똑같이', 'He went home yesterday.'], ['안 했다·했어?는 did, 동사는 원래 모양', 'I didn’t go home yesterday.']],
    pages: [
      { h: '지난 일은 동사가 바뀌어요', p: ['우리말의 ‘-했다’처럼 영어도 동사 모양을 바꿔서 지난 일이라고 알려 줘요.', '좋은 소식이 있어요. 지난 일에는 하나일 때 붙이던 s 가 없어요. I went, he went 모두 같아요.'], ex: [['저는 매일 집에 가요.', 'I **go** home every day.'], ['저는 어제 집에 갔어요.', 'I **went** home yesterday.']] },
      { h: '규칙 1. 상태는 was · were', p: ['am 과 is 는 was, are 는 were 가 돼요. 아니라고 할 때 not 을 붙이고, 물을 때 앞으로 가는 것도 그대로예요.'], ex: [['저 어제 바빴어요.', 'I **was** busy yesterday.'], ['어제 집에 계셨어요?', '**Were** you at home yesterday?']], bad: [['I did busy.', '상태에는 did 가 아니라 was 예요']] },
      { h: '규칙 2. 행동은 지난 모양', p: ['대부분은 끝에 ed 를 붙여요. work → worked, watch → watched.', '자주 쓰는 동사일수록 모양이 따로 있어요. 이건 나올 때마다 익혀야 해요.'], ex: [['가다 · 먹다 · 만나다', 'go → **went** · eat → **ate** · meet → **met**'], ['사다 · 보내다 · 쓰다', 'buy → **bought** · send → **sent** · write → **wrote**']], bad: [['I was go home.', '행동에는 was 가 필요 없어요']] },
      { h: '규칙 3. did 가 지난 표시를 가져가요', p: ['2과에서 does 가 s 를 가져갔죠. 이번에도 똑같아요. do 를 불러오면 지난 표시를 do 가 가져가서 did 가 되고, 동사는 원래 모양으로 돌아와요.', 'did 는 누가든 모양이 같아요.'], ex: [['저는 집에 안 갔어요.', 'I **didn’t go** home.'], ['집에 갔어요?', '**Did** you **go** home?'], ['그는 언제 집에 갔어요?', 'When **did** he **go** home?']], bad: [['I didn’t went.', '지난 표시를 두 번 했어요']] },
      { h: '머릿속 순서는 이거예요', p: ['지금 얘기와 갈림길이 같아요.'], ask: ['상태야, 행동이야? 상태면 was·were 로 끝.', '행동이고 ‘했다’면 지난 모양.', '‘안 했다’, ‘했어?’면 did 를 부르고 동사는 원래 모양.'] },
    ],
    own: ['어제 한 일', '어제 안 했거나 못 한 일', '상대방의 주말이나 어제에 대해 묻기'],
    used: new RegExp('\\b(was|were|did|\\w{2,}ed|' + pastWords + ')\\b'), unused: '지난 일이 아직 없어요. was, did 나 went 같은 지난 모양을 써 보세요.',
    errs: [[new RegExp('\\bdid (not |i |you |we |they |he |she |it )+(' + pastWords.replace('|did', '') + ')\\b'), 3, 'did 가 지난 표시를 가져갔어요. 동사는 원래 모양이어야 해요.'], [/\b(i|you|we|they|he|she) (was|were) (not )?(go|eat|work|drink|meet|send|buy|write|watch|study|cook|have|know|want|need)\b/, 2, '행동에는 was·were 를 쓰지 않아요. 동사를 지난 모양으로 바꿔요.'], [/\b(you|we|they) was\b/, 1, 'you, we, they 의 짝은 were 예요.'], [/\b(i|he|she|it) were\b/, 1, 'I, he, she, it 의 짝은 was 예요.', /\b(if|wish)\b/], [/\b(goed|eated|buyed|meeted|sended|writed|drinked|taked|maked|comed|haved)\b/, 2, '이 동사는 ed 를 안 붙이고 모양이 따로 있어요.'], [/\bdid (not )?(busy|tired|sick|late|happy|angry)\b/, 1, '상태는 did 가 아니라 was·were 예요.']],
    items() {
      const R = (w, a, h) => [row('누가', w[0], 'who'), row('내용', a[0], 'do'), row('언제', '어제', 'wh'), row('어떻게', h, 'wh')], H = (w, a) => `${w[1]} · ${a[1]}`, Y = 'yesterday';
      return X(SAY, FEEL).flatMap(([w, a]) => { const x = was(w) === 'was' ? 'were' : 'was'; return [
        mk(1, R(w, a, '그랬다'), H(w, a), `${w[1]} ${was(w)} ${a[1]} ${Y}.`, '상태니까 ' + was(w) + ' 예요.', [[`${w[1]} ${x} ${a[1]} ${Y}`, w[1] + ' 와 짝이 되는 말은 ' + was(w) + ' 예요.'], [`${w[1]} did ${a[1]} ${Y}`, '상태는 did 가 아니라 ' + was(w) + ' 예요.'], [`${w[1]} ${be(w)} ${a[1]} ${Y}`, '어제 일이니까 ' + be(w) + ' 가 ' + was(w) + ' 로 바뀌어요.']]),
        mk(1, R(w, a, '안 그랬다'), H(w, a), `${w[1]} ${was(w)}n’t ${a[1]} ${Y}.`, was(w) + ' 뒤에 not 만 붙이면 돼요.', [[`${w[1]} didn’t ${a[1]} ${Y}`, '상태는 did 를 부르지 않아요. ' + was(w) + ' 뒤에 not 이에요.'], [`${w[1]} ${x}n’t ${a[1]} ${Y}`, w[1] + ' 와 짝이 되는 말은 ' + was(w) + ' 예요.'], [`${w[1]} didn’t be ${a[1]} ${Y}`, was(w) + ' 뒤에 not 만 붙이면 돼요.']]),
      ]; }).concat(X(SAY, ACT).flatMap(([w, a]) => { const h = a[2].split(' ')[0], reg = REG[h] ? a[2].replace(h, REG[h]) : null; return [
        mk(2, R(w, a, '했다'), H(w, a), `${w[1]} ${a[2]} ${Y}.`, '지난 일이니까 동사가 지난 모양이 돼요. 누가든 모양이 같아요.', [[`${w[1]} ${v3(w, a[1])} ${Y}`, '어제 일이니까 동사를 지난 모양으로 바꿔요.'], [`${w[1]} ${was(w)} ${a[1]} ${Y}`, '행동에는 ' + was(w) + ' 를 쓰지 않아요. 동사 모양만 바꿔요.'], ...(reg ? [[`${w[1]} ${reg} ${Y}`, '이 동사는 ed 를 안 붙이고 모양이 따로 있어요. ' + a[1].split(' ')[0] + ' → ' + h]] : []), [`${w[1]} did ${a[1]} ${Y}`, 'did 는 ‘안 했다’나 물어볼 때 불러와요.', 2, true]]),
        mk(3, R(w, a, '안 했다'), H(w, a), `${w[1]} didn’t ${a[1]} ${Y}.`, 'did 가 지난 표시를 가져가서 동사는 원래 모양이에요.', [[`${w[1]} didn’t ${a[2]} ${Y}`, '지난 표시를 두 번 했어요. didn’t 뒤에는 원래 모양이에요.'], [`${w[1]} ${was(w)}n’t ${a[1]} ${Y}`, '행동이니까 ' + was(w) + ' 가 아니라 did 를 불러와요.'], [`${w[1]} ${dos(w)}n’t ${a[1]} ${Y}`, '어제 일이니까 ' + dos(w) + ' 가 did 로 바뀌어요.']]),
      ]; })).concat(X(ASK, FEEL).map(([w, a]) => mk(1, R(w, a, '그랬는지 묻기'), H(w, a), `${was(w)} ${w[1]} ${a[1]} ${Y}?`, was(w) + ' 를 맨 앞으로 옮겨요.', [[`did ${w[1]} ${a[1]} ${Y}`, '상태는 did 를 부르지 않아요. ' + was(w) + ' 를 앞으로 옮겨요.'], [`${was(w) === 'was' ? 'were' : 'was'} ${w[1]} ${a[1]} ${Y}`, w[1] + ' 와 짝이 되는 말은 ' + was(w) + ' 예요.'], [`did ${w[1]} be ${a[1]} ${Y}`, was(w) + ' 만 앞으로 옮기면 돼요.']])))
        .concat(X(ASK, ACT).map(([w, a]) => mk(3, R(w, a, '했는지 묻기'), H(w, a), `did ${w[1]} ${a[1]} ${Y}?`, 'did 를 앞에 세우고 동사는 원래 모양이에요.', [[`did ${w[1]} ${a[2]} ${Y}`, '지난 표시를 두 번 했어요. Did 가 있으면 동사는 원래 모양이에요.'], [`${dos(w)} ${w[1]} ${a[1]} ${Y}`, '어제 일이니까 Did 예요.'], [`${was(w)} ${w[1]} ${a[1]} ${Y}`, '행동이니까 did 를 불러와요.']])));
    },
  });

  /* ───── 9 앞으로 할 일 ───── */
  L.push({
    id: 'fut', mode: 'fut', title: '앞으로 할 일', goal: 'going to · will',
    rules: [['마음먹은 계획은 be going to + 원래 모양', 'I’m going to buy a car.'], ['지금 정했거나 예상하면 will + 원래 모양', 'I’ll help a friend.'], ['아니라고는 not, 물을 땐 앞으로', 'Will you buy a car?']],
    pages: [
      { h: '앞으로의 일은 두 갈래예요', p: ['이미 마음먹은 계획이면 going to, 말하는 순간 정한 일이면 will 을 써요.', '둘을 바꿔 써도 뜻은 거의 통해요. 그러니 겁내지 말고, 먼저 떠오르는 쪽으로 말하세요.'], ex: [['저 차 살 거예요. (전부터 계획)', 'I**’m going to** buy a car.'], ['제가 도와드릴게요. (방금 정함)', 'I**’ll** help you.']] },
      { h: '규칙 1. be going to', p: ['직역하면 ‘~하러 가고 있는 중’이에요. 그래서 7과처럼 am·are·is 가 꼭 필요해요.', 'to 뒤의 동사는 항상 원래 모양이에요. 말할 때는 “거너(gonna)”처럼 들려요.'], ex: [['그는 고객을 만날 거예요.', 'He**’s going to** meet a client.']], bad: [['I going to meet him.', 'am 이 빠졌어요'], ['He’s going to meets him.', 'to 뒤에는 원래 모양이에요']] },
      { h: '규칙 2. will', p: ['will 은 누가든 모양이 안 바뀌고, 뒤에는 동사의 원래 모양이 와요. s 도 to 도 -ing 도 안 붙어요.', '상태를 말할 때는 am·are·is 의 원래 모양인 be 를 써요.'], ex: [['그가 전화할 거예요.', 'He **will** call you.'], ['저 늦을 거예요.', 'I**’ll be** late.']], bad: [['He will calls you.', 's 를 안 붙여요'], ['I will late.', 'be 가 빠졌어요']] },
      { h: '규칙 3. 아니라고 · 물어보기', p: ['will 은 am·are·is 처럼 스스로 힘이 있어요. not 도 직접 받고 앞으로도 직접 가요. will not 은 won’t 로 줄여요.', 'going to 는 am·are·is 가 움직여요. 둘 다 do 를 안 불러요.'], ex: [['저 안 갈 거예요.', 'I **won’t** go. → I’m **not** going to go.'], ['오실 거예요?', '**Will** you come? → **Are** you going to come?']], bad: [['Do you will come?', 'will 이 있으면 do 를 안 불러요']] },
      { h: '머릿속 순서는 이거예요', p: ['잡힌 약속은 7과의 -ing 로도 말할 수 있어요.'], ask: ['전부터 마음먹었어? am·are·is + going to.', '지금 정했거나 그럴 것 같아? will.', '뒤에는 언제나 동사의 원래 모양. 상태면 be.'] },
    ],
    own: ['올해나 이번 달에 하기로 마음먹은 일', '방금 부탁받았다고 생각하고 “제가 할게요”', '상대방의 계획 묻기'],
    used: /\b(will|going to)\b/, unused: 'will 이나 going to 를 써서 앞으로의 일을 말해 보세요.',
    errs: [[/\bwill (not )?to \b/, 2, 'will 뒤에는 to 없이 동사의 원래 모양이 바로 와요.'], [/\bwill (not )?(?!bring|sing|ring|something|anything|nothing|everything|spring|swing)\w+ing\b/, 2, 'will 뒤에는 -ing 가 아니라 원래 모양이 와요.'], [/\bwill (not )?(goes|comes|calls|meets|helps|works|buys|has|is|am|are)\b/, 2, 'will 뒤에는 동사의 원래 모양이에요. am·are·is 는 be 로 바뀌어요.'], [/\b(i|you|we|they|he|she) going to\b/, 1, 'going to 앞에 am·are·is 가 빠졌어요.', /\b(am|are|is|was|were) (i|you|we|they|he|she) going to\b/], [/\b(do|does) (you|he|she|they|we|i) (will|going to)\b/, 3, 'do 를 부르지 않아요. will 이나 am·are·is 를 앞으로 옮겨요.'], [/\bwill (late|busy|tired|ready|happy|there|here|at home)\b/, 2, '상태니까 will 뒤에 be 가 있어야 해요.'], [/\bgoing to (?!bring|sing|ring|training|parking|shopping|beijing|something|everything|anything|nothing|spring)\w+ing\b/, 1, 'going to 뒤에는 동사의 원래 모양이 와요.']],
    items() {
      const R = (w, a, h) => [row('누가', w[0], 'who'), row('내용', a[0], 'do'), row('어떻게', h, 'wh')], H = (w, a) => `${w[1]} · ${a[1]}`;
      const wl = w => w[1] + (PRON.test(w[1]) ? '’ll' : ' will');
      return X(SAY, ACT).flatMap(([w, a]) => [
        mk(1, R(w, a, '하려고 마음먹었다'), H(w, a), `${isC(w)} going to ${a[1]}.`, '마음먹은 계획이니까 ' + be(w) + ' going to 예요.', [[`${w[1]} going to ${a[1]}`, be(w) + ' 가 빠졌어요.'], [`${w[1]} ${be(w)} going to ${a[3]}`, 'to 뒤에는 동사의 원래 모양이 와요.'], [`${w[1]} ${be(w)} going ${a[1]}`, 'going 뒤에 to 가 있어야 해요.'], ...(one(w) ? [[`${w[1]} is going to ${s3(a[1])}`, 'to 뒤에는 s 없이 원래 모양이에요.']] : [])], [`${w[1]} will ${a[1]}`]),
        mk(2, R(w, a, '그럴 거라고 예상한다'), H(w, a), `${wl(w)} ${a[1]}.`, 'will 뒤에는 누가든 동사의 원래 모양이에요.', [[`${w[1]} will ${a[3]}`, 'will 뒤에는 -ing 가 아니라 원래 모양이에요.'], [`${w[1]} ${be(w)} will ${a[1]}`, 'will 이 있으면 ' + be(w) + ' 는 필요 없어요.'], [`${w[1]} will to ${a[1]}`, 'will 뒤에는 to 없이 바로 동사예요.'], ...(one(w) ? [[`${w[1]} will ${s3(a[1])}`, 'will 뒤에는 s 를 붙이지 않아요.']] : [])], [`${w[1]} ${be(w)} going to ${a[1]}`]),
        mk(3, R(w, a, '안 할 거다'), H(w, a), `${w[1]} won’t ${a[1]}.`, 'will 뒤에 not 을 바로 붙여요. 줄이면 won’t 예요.', [[`${w[1]} ${dos(w)}n’t will ${a[1]}`, 'will 은 스스로 not 을 받아요. do 를 부르지 않아요.'], [`${w[1]} won’t to ${a[1]}`, 'won’t 뒤에는 to 없이 바로 동사예요.'], [`${w[1]} won’t ${a[3]}`, 'won’t 뒤에는 원래 모양이에요.']], [`${w[1]} ${be(w)} not going to ${a[1]}`]),
      ]).concat(X(ASK, ACT).map(([w, a]) => mk(3, R(w, a, '할 건지 묻기'), H(w, a), `will ${w[1]} ${a[1]}?`, 'will 을 맨 앞으로 옮겨요.', [[`${dos(w)} ${w[1]} will ${a[1]}`, 'do 를 부르지 않아요. will 이 스스로 앞으로 가요.'], [`will ${w[1]} to ${a[1]}`, 'to 없이 바로 동사예요.'], [`will ${w[1]} ${a[3]}`, '동사는 원래 모양이에요.'], [`${dos(w)} ${w[1]} going to ${a[1]}`, 'going to 로 물을 때는 ' + be(w) + ' 를 앞으로 옮겨요.']], [`${be(w)} ${w[1]} going to ${a[1]}`])));
    },
  });

  /* ───── 10 할 수 있다 · 해 줄래요 ───── */
  const ABLE = [['운전하다', 'drive'], ['영어를 하다', 'speak English'], ['수영하다', 'swim'], ['이것을 고치다', 'fix this'], ['내일 오다', 'come tomorrow'], ['일찍 퇴근하다', 'leave early'], ['답을 찾다', 'find the answer'], ['혼자 하다', 'do it alone']];
  L.push({
    id: 'can', mode: 'can', title: '할 수 있다 · 해 줄래요', goal: 'can · could · I’d like to',
    rules: [['할 수 있다·없다는 can·can’t + 원래 모양', 'He can drive.'], ['부탁은 Could you + 원래 모양', 'Could you help me?'], ['허락은 Can I, 원하는 건 I’d like to', 'Can I sit here?']],
    pages: [
      { h: 'can 은 will 과 똑같이 움직여요', p: ['9과의 will 을 떠올리세요. 누가든 모양이 안 바뀌고, 뒤에는 동사의 원래 모양이 와요. not 을 직접 받고, 물을 때 스스로 앞으로 가요.', '이런 말이 can, could, will, would, should, might 예요. 규칙 하나로 전부 쓸 수 있어요.'], ex: [['저 운전할 수 있어요.', 'I **can** drive.'], ['그는 운전할 수 있어요.', 'He **can** drive.']] },
      { h: '규칙 1. 할 수 있다 · 없다', p: ['“못 해요, 안 돼요”는 대부분 can’t 하나로 돼요.'], ex: [['저 내일 못 가요.', 'I **can’t** come tomorrow.'], ['그는 수영할 수 있어요.', 'He **can** swim.']], bad: [['He cans swim.', 'can 에는 s 를 안 붙여요'], ['I can to swim.', 'to 가 필요 없어요'], ['I don’t can swim.', 'can 이 있으면 do 를 안 불러요']] },
      { h: '규칙 2. 부탁은 Could you', p: ['Can you 도 되지만 Could you 가 한결 부드러워요. 지난 일이 아니라 한 발 물러서서 묻는 느낌이에요.', '앞이나 뒤에 please 를 붙이면 더 공손해요.'], ex: [['다시 말해 주시겠어요?', '**Could you** say that again?'], ['이거 확인해 줄 수 있어요?', '**Can you** check this?']] },
      { h: '규칙 3. Can I · I’d like to', p: ['내가 해도 되는지 물을 때는 Can I, 더 공손하면 Could I 예요.', '식당이나 가게에서 “~하고 싶어요”는 I want to 보다 I’d like to 가 좋아요. I’d 는 I would 예요.'], ex: [['여기 앉아도 돼요?', '**Can I** sit here?'], ['예약하고 싶은데요.', '**I’d like to** make a reservation.']], bad: [['I’d like make a reservation.', 'to 가 빠졌어요']] },
      { h: '머릿속 순서는 이거예요', p: ['무슨 말투인지만 고르면 나머지는 같아요.'], ask: ['할 수 있다, 없다? can, can’t.', '상대가 해 주길 바라? Could you.', '내가 해도 되는지 물어? Can I.', '뒤에는 언제나 동사의 원래 모양.'] },
    ],
    own: ['내가 할 수 있거나 못 하는 것', '회사에서 동료에게 부탁할 것', '식당이나 공항에서 허락을 구하거나 원하는 것 말하기'],
    used: /\b(can|could|would)\b/, unused: 'can, could, would 중 하나를 써 보세요.',
    errs: [[/\b(can|could) (not )?to\b/, 1, 'can, could 뒤에는 to 없이 동사가 바로 와요.'], [/\bcans\b/, 1, 'can 에는 s 를 붙이지 않아요.'], [/\b(do|does) (not |you |he |she |they |i )+can\b/, 1, 'can 이 있으면 do 를 부르지 않아요.'], [/\b(can|could) (not |i |you |he |she |they |we )*((?!bring|sing|ring|something|anything|nothing|everything|spring|swing)\w+ing|goes|comes|speaks|has|is|does|drives|helps)\b/, 1, 'can, could 뒤에는 동사의 원래 모양이 와요.'], [/\bwould like (go|make|pay|order|see|ask|have|get|try|buy|know)\b/, 3, 'I’d like 뒤에 동사가 오면 to 가 있어야 해요.']],
    items() {
      const R = (w, a, h) => [row('누가', w[0], 'who'), row('내용', a[0], 'do'), row('어떻게', h, 'wh')], out = [];
      X(SAY, ABLE).forEach(([w, a]) => { const h = `${w[1]} · ${a[1]}`;
        out.push(mk(1, R(w, a, '할 수 있다'), h, `${w[1]} can ${a[1]}.`, 'can 은 누가든 모양이 같고 뒤에 원래 모양이 와요.', [[`${w[1]} can to ${a[1]}`, 'can 뒤에는 to 없이 바로 동사예요.'], [`${w[1]} ${be(w)} can ${a[1]}`, 'can 이 있으면 ' + be(w) + ' 는 필요 없어요.'], ...(one(w) ? [[`${w[1]} cans ${a[1]}`, 'can 에는 s 를 붙이지 않아요.'], [`${w[1]} can ${s3(a[1])}`, 'can 뒤에는 s 없이 원래 모양이에요.']] : [])]),
          mk(1, R(w, a, '못 한다'), h, `${w[1]} can’t ${a[1]}.`, 'can 은 not 을 직접 받아요.', [[`${w[1]} ${dos(w)}n’t can ${a[1]}`, 'can 이 있으면 do 를 부르지 않아요.'], [`${w[1]} can’t to ${a[1]}`, 'can’t 뒤에는 to 없이 바로 동사예요.'], [`${w[1]} not can ${a[1]}`, 'not 은 can 뒤에 와요.']])); });
      [['저를 도와주다', 'help me'], ['문을 열다', 'open the door'], ['다시 말하다', 'say that again'], ['이것을 확인하다', 'check this'], ['파일을 저에게 보내다', 'send me the file'], ['천천히 말하다', 'speak slowly'], ['조금 기다리다', 'wait a minute'], ['이것을 설명하다', 'explain this'], ['사진을 찍어 주다', 'take a photo'], ['나중에 전화하다', 'call me later'], ['창문을 닫다', 'close the window'], ['이름을 적다', 'write your name'], ['불을 켜다', 'turn on the light'], ['메뉴를 가져다주다', 'bring the menu']].forEach(a => out.push(mk(2, R(YOU, a, '해 달라고 부탁'), a[1], `Could you ${a[1]}?`, '부탁은 Could you, 뒤에는 원래 모양이에요.', [[`Could you to ${a[1]}`, 'to 없이 바로 동사예요.'], [`Do you could ${a[1]}`, 'could 가 스스로 앞으로 가요. do 를 부르지 않아요.'], [`Do you ${a[1]}`, '이건 평소에 하는지 묻는 말이에요. 부탁은 Could you 예요.']], ['Can', 'Would', 'Will'].map(c => `${c} you ${a[1]}`).concat(`Could you please ${a[1]}`, `Can you please ${a[1]}`))));
      [['여기 앉다', 'sit here'], ['이것을 쓰다', 'use this'], ['질문을 하나 하다', 'ask a question'], ['일찍 퇴근하다', 'leave early'], ['카드로 내다', 'pay by card'], ['들어가다', 'come in'], ['이것을 입어 보다', 'try this on']].forEach(a => out.push(mk(3, R(I, a, '해도 되는지 묻기'), a[1], `Can I ${a[1]}?`, '허락은 Can I 예요. can 이 앞으로 가고 뒤에는 원래 모양이에요.', [[`Do I can ${a[1]}`, 'can 이 스스로 앞으로 가요. do 를 부르지 않아요.'], [`Can I to ${a[1]}`, 'to 없이 바로 동사예요.'], [`Am I ${a[1]}`, '허락을 구할 때는 Can I 예요.']], ['Could', 'May'].map(c => `${c} I ${a[1]}`))));
      [['예약하다', 'make a reservation'], ['주문하다', 'order'], ['메뉴를 보다', 'see the menu'], ['이것을 사다', 'buy this'], ['지금 내다 (계산하다)', 'pay now'], ['예약을 취소하다', 'cancel my reservation'], ['상사분과 이야기하다', 'talk to your boss']].forEach(a => out.push(mk(3, R(I, a, '공손하게, 하고 싶다'), a[1], `I’d like to ${a[1]}.`, 'I’d like 뒤에 동사가 오면 to 를 넣어요.', [[`I’d like ${a[1]}`, '동사 앞에 to 가 있어야 해요.'], [`I like to ${a[1]}`, '이건 평소에 좋아한다는 뜻이에요. 지금 하고 싶으면 I’d like to 예요.'], [`I’d like to ${a[1].replace(/^\w+/, x => x === 'make' ? 'making' : x + 'ing')}`, 'to 뒤에는 원래 모양이에요.']], [`I want to ${a[1]}`])));
      return out;
    },
  });

  /* ───── 11 해야 한다 · 하는 게 좋다 ───── */
  const DUTY = [['일찍 가다', 'leave early'], ['보고서를 끝내다', 'finish the report'], ['상사와 이야기하다', 'talk to the boss'], ['조금 쉬다', 'get some rest'], ['다시 확인하다', 'check again'], ['기다리다', 'wait'], ['병원에 가다', 'see a doctor'], ['이메일에 답하다', 'answer the email'], ['오늘 일하다', 'work today']];
  L.push({
    id: 'must', mode: 'must', title: '해야 한다 · 하는 게 좋다', goal: 'have to · should · might',
    rules: [['해야 한다는 have to, 하나면 has to', 'He has to wait.'], ['안 해도 된다·해야 해?는 do 를 불러와요', 'You don’t have to wait.'], ['하는 게 좋다 should, 그럴지도 might', 'You should get some rest.']],
    pages: [
      { h: '세기가 다른 세 가지', p: ['상황 때문에 꼭 해야 하면 have to, 하는 게 좋겠다고 권하면 should, 그럴지도 모르면 might 예요.', 'must 도 ‘해야 한다’지만 규칙이나 안내문처럼 딱딱해서, 말할 때는 have to 를 훨씬 많이 써요.'], ex: [['저 가야 돼요.', 'I **have to** go.'], ['좀 쉬는 게 좋겠어요.', 'You **should** get some rest.'], ['비가 올지도 몰라요.', 'It **might** rain.']] },
      { h: '규칙 1. have to + 원래 모양', p: ['have 는 보통 동사예요. 그래서 하나면 has to 가 되고, 지난 일이면 had to 가 돼요.', 'to 뒤에는 언제나 원래 모양이에요.'], ex: [['그는 기다려야 해요.', 'He **has to** wait.'], ['어제 일해야 했어요.', 'I **had to** work yesterday.']], bad: [['He have to wait.', '하나니까 has 예요'], ['I have wait.', 'to 가 빠졌어요']] },
      { h: '규칙 2. 안 해도 된다 · 해야 해?', p: ['have 가 보통 동사라서 2과, 3과처럼 do 를 불러와요.', 'don’t have to 는 “하면 안 된다”가 아니라 “안 해도 된다”예요. 하면 안 된다는 shouldn’t 나 can’t 를 쓰면 돼요.'], ex: [['안 기다리셔도 돼요.', 'You **don’t have to** wait.'], ['저 기다려야 돼요?', '**Do** I **have to** wait?']], bad: [['He doesn’t has to wait.', 's 를 두 번 썼어요']] },
      { h: '규칙 3. should · might', p: ['둘 다 10과의 can 과 똑같이 움직여요. 모양이 안 바뀌고, 뒤에 바로 원래 모양이 와요. to 가 없어요.'], ex: [['그는 병원에 가 보는 게 좋겠어요.', 'He **should** see a doctor.'], ['저 늦을지도 몰라요.', 'I **might** be late.']], bad: [['You should to wait.', 'should 뒤에는 to 가 없어요']] },
      { h: '머릿속 순서는 이거예요', p: ['have to 만 to 가 있고 do 를 부른다는 것만 기억하세요.'], ask: ['꼭 해야 해? have to. 하나면 has to.', '안 해도 돼? don’t have to.', '하는 게 좋아? should. 안 하는 게 좋아? shouldn’t.', '그럴지도 몰라? might.'] },
    ],
    own: ['이번 주에 꼭 해야 하는 일', '안 해도 되는 일', '친구나 동료에게 권하고 싶은 것'],
    used: /\b(have to|has to|had to|should|might|must)\b/, unused: 'have to, should, might 중 하나를 써 보세요.',
    errs: [[/\b(should|might|must) (not )?to\b/, 3, 'should, might, must 뒤에는 to 없이 동사가 바로 와요.'], [/\b(he|she|it) have to\b/, 1, '하나니까 has to 예요.', /\b(does|did|will|would|may|might|should) (not )?(he|she|it) have to\b/], [/\b(do|does|did) not (has|had) to\b/, 2, 'do 를 불러오면 have 는 원래 모양이에요.'], [/\bdoes (he|she|it) has to\b/, 2, 'Does 가 s 를 가져갔어요. have to 예요.'], [/\b(should|might|has to|have to|had to) (not )?(goes|comes|sees|works|waits|gets|has|is|(?!bring|sing|ring|something|anything|nothing|everything|spring|swing)\w+ing)\b/, 3, '뒤에는 동사의 원래 모양이 와요.'], [/\b(do|does) not should\b/, 3, 'should 는 not 을 직접 받아요. shouldn’t 예요.']],
    items() {
      const R = (w, a, h) => [row('누가', w[0], 'who'), row('내용', a[0], 'do'), row('어떻게', h, 'wh')], S = [I, YOU, WE, HE, SHE, FRIEND, TEAM];
      return X(S, DUTY).flatMap(([w, a]) => { const h = `${w[1]} · ${a[1]}`, x = one(w) ? 'have' : 'has'; return [
        mk(1, R(w, a, '꼭 해야 한다'), h, `${w[1]} ${have(w)} to ${a[1]}.`, '해야 하니까 ' + have(w) + ' to, 뒤에는 원래 모양이에요.', [[`${w[1]} ${x} to ${a[1]}`, one(w) ? '하나니까 has to 예요.' : w[1] + ' 에는 have to 예요.'], [`${w[1]} ${have(w)} ${a[1]}`, have(w) + ' 뒤에 to 가 있어야 해요.'], [`${w[1]} ${be(w)} have to ${a[1]}`, 'have 가 이미 동사예요. ' + be(w) + ' 는 필요 없어요.']], [`${w[1]} must ${a[1]}`, `${w[1]} ${one(w) ? 'needs' : 'need'} to ${a[1]}`]),
        mk(2, R(w, a, '안 해도 된다'), h, `${w[1]} ${dos(w)}n’t have to ${a[1]}.`, 'have 는 보통 동사라서 ' + dos(w) + ' 를 불러와 not 을 붙여요.', [[`${w[1]} ${have(w)} not to ${a[1]}`, 'have 는 not 을 직접 못 받아요. do 를 불러와요.'], [`${w[1]} ${dos(w)}n’t have ${a[1]}`, 'have 뒤에 to 가 있어야 해요.'], ...(one(w) ? [[`${w[1]} doesn’t has to ${a[1]}`, 'does 가 s 를 가져갔어요. have to 예요.']] : [[`${w[1]} doesn’t have to ${a[1]}`, w[1] + ' 에는 don’t 예요.']])], [`${w[1]} ${dos(w)}n’t need to ${a[1]}`]),
        mk(3, R(w, a, '하는 게 좋다'), h, `${w[1]} should ${a[1]}.`, 'should 는 can 처럼 뒤에 바로 원래 모양이 와요.', [[`${w[1]} should to ${a[1]}`, 'should 뒤에는 to 가 없어요.'], [`${w[1]} ${be(w)} should ${a[1]}`, 'should 가 있으면 ' + be(w) + ' 는 필요 없어요.'], ...(one(w) ? [[`${w[1]} should ${s3(a[1])}`, 'should 뒤에는 s 없이 원래 모양이에요.']] : [])]),
        mk(3, R(w, a, '그럴지도 모른다'), h, `${w[1]} might ${a[1]}.`, 'might 도 뒤에 바로 원래 모양이 와요.', [[`${w[1]} might to ${a[1]}`, 'might 뒤에는 to 가 없어요.'], [`${w[1]} ${be(w)} might ${a[1]}`, 'might 가 있으면 ' + be(w) + ' 는 필요 없어요.'], ...(one(w) ? [[`${w[1]} might ${s3(a[1])}`, 'might 뒤에는 s 없이 원래 모양이에요.']] : [])], [`${w[1]} may ${a[1]}`]),
      ]; }).concat(X([I, WE, HE, SHE, TEAM], DUTY).map(([w, a]) => mk(2, R(w, a, '해야 하는지 묻기'), `${w[1]} · ${a[1]}`, `${dos(w)} ${w[1]} have to ${a[1]}?`, 'have 는 보통 동사라서 ' + dos(w) + ' 를 앞에 세워요.', [[`${have(w)} ${w[1]} to ${a[1]}`, 'have 는 스스로 앞으로 못 가요. do 를 불러와요.'], [`${dos(w)} ${w[1]} have ${a[1]}`, 'have 뒤에 to 가 있어야 해요.'], ...(one(w) ? [[`does ${w[1]} has to ${a[1]}`, 'Does 가 s 를 가져갔어요. have to 예요.']] : [[`does ${w[1]} have to ${a[1]}`, w[1] + ' 에는 Do 예요.']])])));
    },
  });

  /* ───── 12 이유 · 조건 ───── */
  L.push({
    id: 'join', mode: 'join', title: '이유 · 조건', goal: 'because · so · when · if',
    rules: [['이유는 because + 누가 + 동사', 'I can’t go because I’m sick.'], ['~하면은 if·when, 그 안은 지금 모양', 'I’ll call you if I have time.'], ['이름말 앞에서는 because of', 'I was late because of the rain.']],
    pages: [
      { h: '두 문장을 잇는 말', p: ['지금까지 만든 문장 두 개를 이으면 하고 싶은 말이 갑자기 많아져요.', '우리말은 “아파서”처럼 동사 끝에 붙지만, 영어는 because 가 문장 앞에 붙어요. 그래서 because 를 던지고 새 문장을 하나 더 시작한다고 생각하면 돼요.'], ex: [['아파서 / 못 가요.', 'I can’t go **because** I’m sick.']] },
      { h: '규칙 1. because + 문장', p: ['중요한 말을 먼저 하고, because 뒤에 이유를 말해요. 이유도 문장이라서 ‘누가’와 동사가 꼭 있어야 해요. 우리말에서 빠진 ‘누가’를 조심하세요.', '원인을 먼저 말하고 싶으면 so 를 쓰면 돼요.'], ex: [['바빠서 못 가요.', 'I can’t go **because I’m** busy.'], ['바빠요, 그래서 못 가요.', 'I’m busy, **so** I can’t go.']], bad: [['I can’t go because busy.', '누가와 am 이 빠졌어요']] },
      { h: '규칙 2. if · when 안은 지금 모양', p: ['~하면은 if, ~할 때나 ~하고 나면은 when 이에요. if 는 그럴지 안 그럴지 모를 때, when 은 분명히 일어날 때 써요.', '앞으로의 일이라도 if 와 when 이 붙은 쪽에는 will 을 안 써요. will 은 다른 쪽에만 한 번 써요.'], ex: [['시간 있으면 전화할게요.', 'I’ll call you **if I have** time.'], ['집에 가면 전화할게요.', 'I’ll call you **when I get** home.']], bad: [['if I will have time', 'if 쪽에는 will 을 안 써요']] },
      { h: '규칙 3. because of + 이름말', p: ['뒤에 문장이 아니라 ‘비, 교통 체증, 회의’ 같은 이름말만 오면 because of 예요.'], ex: [['비 때문에 늦었어요.', 'I was late **because of** the rain.'], ['비가 와서 늦었어요.', 'I was late **because** it rained.']], bad: [['because the rain', 'of 가 빠졌어요']] },
      { h: '머릿속 순서는 이거예요', p: ['우리말과 순서가 반대라서, 하고 싶은 말부터 먼저 던지면 편해요.'], ask: ['결론부터 한 문장.', '이유면 because, 조건이면 if, 때면 when.', '거기서 ‘누가’부터 새로 시작.', '이름말뿐이면 because of.'] },
    ],
    own: ['내가 어떤 걸 좋아하거나 싫어하는 이유', '시간이 있으면 할 일', '무엇 때문에 늦었거나 힘들었던 일'],
    used: /\b(because|so|if|when)\b/, unused: 'because, so, if, when 중 하나로 두 문장을 이어 보세요.',
    errs: [[/\bbecause (busy|tired|sick|late|raining|hungry|angry|happy|cold|hot|expensive)\b/, 1, 'because 뒤에는 ‘누가’와 동사가 있어야 해요.'], [/\bbecause (the|my|this|bad|heavy) \w+$/, 3, '이름말만 있으면 because of 예요.'], [/\b(if|when) (i|you|we|they|he|she|it) (will|am going to|is going to)\b/, 2, 'if·when 쪽에는 will 을 쓰지 않고 지금 모양으로 말해요.', /\b(know|sure|ask|wonder|remember|tell me|see|on) (if|when)\b/], [/\bbecause of (i|he|she|we|they) \w+/, 3, '뒤에 문장이 오니까 of 없이 because 예요.']],
    items() {
      const out = [];
      X([['아파서', 'I’m sick', 'sick'], ['피곤해서', 'I’m tired', 'tired'], ['바빠서', 'I’m busy', 'busy'], ['비가 와서', 'it’s raining', 'raining'], ['시간이 없어서', 'I don’t have time', 'don’t have time'], ['차가 없어서', 'I don’t have a car', 'don’t have a car']],
        [['못 가요', 'I can’t go'], ['집에 있어요', 'I’m at home'], ['오늘은 운동 안 해요', 'I’m not exercising today'], ['도움이 필요해요', 'I need help'], ['내일 갈 거예요', 'I’m going to go tomorrow']]).forEach(([b, a]) => out.push(mk(1, [row('이유', b[0], 'who'), row('하고 싶은 말', a[0], 'do')], `${b[1]} · ${a[1]}`, `${a[1]} because ${b[1]}.`, '하고 싶은 말을 먼저 하고, because 뒤에 ‘누가’부터 새로 시작해요.',
        [[`${a[1]} because ${b[2]}`, 'because 뒤에는 ‘누가’부터 온전한 문장이 와요.'], [`${a[1]} because of ${b[1]}`, '뒤에 문장이 오니까 of 없이 because 예요.'], [`${b[1]} because ${a[1]}`, '이유와 결과가 뒤바뀌었어요. because 는 이유 앞에 붙어요.'], [`${a[1]} so ${b[1]}`, 'so 뒤에는 결과가 와요. 이유 앞에는 because 예요.']], [`Because ${b[1]} ${a[1]}`, `${b[1]} so ${a[1]}`])));
      X([['시간이 있으면', 'if', 'I have time', 'I will have time', 'have time'], ['일찍 끝나면 (내가)', 'if', 'I finish early', 'I will finish early', 'finish early'], ['비가 오면', 'if', 'it rains', 'it will rain', 'rains'], ['그가 오면', 'if', 'he comes', 'he will come', 'comes'], ['집에 도착하면', 'when', 'I get home', 'I will get home', 'get home'], ['문제가 있으면', 'if', 'there is a problem', 'there will be a problem', 'a problem']],
        [['전화할게요', 'I’ll call you'], ['알려 줄게요', 'I’ll let you know'], ['집에 있을 거예요', 'I’ll stay home'], ['도와드릴게요', 'I’ll help you']]).filter(([c, a]) => !(c[2] === 'I get home' && /stay home/.test(a[1]))).forEach(([c, a]) => out.push(mk(2, [row('조건·때', c[0], 'who'), row('하고 싶은 말', a[0], 'do')], `${c[1]} · ${a[1]}`, `${a[1]} ${c[1]} ${c[2]}.`, c[1] + ' 쪽은 앞으로의 일이라도 지금 모양으로 말해요.',
        [[`${a[1]} ${c[1]} ${c[3]}`, c[1] + ' 쪽에는 will 을 쓰지 않아요.'], [`${a[1]} ${c[1]} ${c[4]}`, c[1] + ' 뒤에도 ‘누가’부터 온전한 문장이 와요.'], [`${a[1]} because ${c[2]}`, '이유가 아니라 ‘~하면’이에요. ' + c[1] + ' 를 써요.']], [`${c[1]} ${c[2]} ${a[1]}`, `${a[1]} ${c[1] === 'if' ? 'when' : 'if'} ${c[2]}`])));
      X([['비', 'the rain'], ['날씨', 'the weather'], ['교통 체증', 'the traffic'], ['그 회의', 'the meeting'], ['제 아이들', 'my kids'], ['일', 'work']], [['늦었어요', 'I was late'], ['집에 있었어요', 'I stayed home'], ['취소했어요 (저희가 그것을)', 'we canceled it'], ['피곤해요', 'I’m tired']]).forEach(([n, a]) => out.push(mk(3, [row('무엇 때문에', n[0], 'who'), row('하고 싶은 말', a[0], 'do')], `${n[1]} · ${a[1]}`, `${a[1]} because of ${n[1]}.`, '뒤에 이름말만 오니까 because of 예요.',
        [[`${a[1]} because ${n[1]}`, '이름말만 오면 of 가 있어야 해요.'], [`${n[1]} because ${a[1]}`, '우리말 순서예요. because of 를 앞에, 이유를 뒤에 놓아요.'], [`${a[1]} so ${n[1]}`, 'so 뒤에는 결과가 와요. 이유니까 because of 예요.']], [`Because of ${n[1]} ${a[1]}`])));
      return out;
    },
  });

  W.addLessons(L);
  W.kit = { I, WE, YOU, THEY, HE, SHE, BOSS, FRIEND, TEAM, SAY, ASK, one, be, was, have, dos, isC, isN, v3, row, mk, X, ACT, PRON };
  if (typeof module !== 'undefined' && module.exports) module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
