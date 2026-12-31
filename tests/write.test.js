const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { check } = require('../build/check.js');
const GOOD = `I don't drink coffee.|I'm not busy.|I am not a morning person.|She doesn't like coffee.|My boss doesn't send emails at night.|My co-workers don't work on Fridays.|Our company doesn't build cars.|My wife and I don't watch TV.|On Mondays, I don't work from home.|It isn't expensive.|They aren't ready.|He's not here.|The new employees don't know the rules.|The manager of our teams doesn't travel.|I don't usually eat breakfast.|He doesn't really understand.|This project doesn't need more people.|I'm not good at cooking.|We don't have a car because we live near the office.|I don't miss my old job.|She doesn't discuss work at home.|I can't swim.|My kids aren't at school.|I'm not working today.|James doesn't drive.|I like my job, but I don't like meetings.|My team doesn't work on weekends.|I hope not.|He works late, but he doesn't complain.|I'm not interested in golf.|I don't clean my room.|My business isn't big.|She has a car and she doesn't use it.|I'm not at work.|I live in Philadelphia and my family doesn't live here.`.split('|');
const BAD = [["He don't like coffee.", 3], ["She doesn't likes coffee.", 3], ["I not work here.", 2], ["I'm not work here.", 1], ["I don't busy.", 1], ["I'm don't like it.", 1], ["My boss don't know.", 3], ["We doesn't have time.", 3], ["I like not coffee.", 2], ["He not busy.", 1], ["They is not ready.", 1], ["My friends isn't here.", 1], ["I don't working today.", 2], ["I don't am tired.", 1], ["He like coffee.", 3], ["I am agree.", 2], ["We needs time.", 3], ["Im not understand.", 1], ["I don’t drink coffee, and he don’t drink tea.", 3], ["My company don't build cars.", 0]];
test('작문 검사: 맞는 문장은 건드리지 않는다', () => GOOD.forEach(s => assert.deepEqual(check(s).bad, [], s)));
test('작문 검사: 규칙을 어긴 곳을 찾는다', () => BAD.forEach(([s, r]) => { const b = check(s).bad; r ? assert.ok(b.some(x => x.rule === r), s + JSON.stringify(b)) : assert.equal(b.length, 0, s); }));
test('작문 검사: 저장 문장 1,882개를 틀렸다고 하지 않는다', () => {
  const box = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8'))(box);
  const hit = box.SEED.filter(s => check(s.en).bad.length).map(s => s.en + ' => ' + JSON.stringify(check(s.en).bad[0])); assert.deepEqual(hit, []);
});
const W = require('../build/lesson-last.js');
test('작문 1과: 모든 조합의 정답은 통과하고, 틀린 보기는 이유와 함께 걸린다', () => {
  let n = 0;
  [...W.ALL.flatMap(p => [[p, 'neg'], [p, 'pos']]), ...W.ASK.map(p => [p, 'ask']), ...W.WH.map(p => [p, 'wh'])].forEach(([p, mode]) => {
    const it = W.item(p, mode); n++;
    assert.deepEqual(check(it.en).bad, [], it.en);
    assert.equal(W.grade(it, it.en, check).k, 'ok', it.en);
    assert.equal(W.grade(it, it.en.replace(/[.?]$/, m => ' these days' + m), check).k, 'ok', it.en);
    assert.ok(it.wrong.length >= 2 && new Set(it.wrong.map(w => W.norm(w.en)).concat(W.norm(it.en))).size === it.wrong.length + 1, it.en);
    it.wrong.forEach(w => { const g = W.grade(it, w.en, check); assert.equal(g.k, 'rule', w.en); assert.equal(g.msg, w.msg, w.en); });
    if (mode !== 'wh') ['neg', 'pos', 'ask'].filter(m => m !== mode).forEach(m => assert.equal(W.grade(it, W.item(p, m).en, check).k, 'rule', it.en + ' / ' + m));
    assert.ok(it.wrong.filter(w => !w.soft).length >= 2, it.en);
  });
  assert.ok(n > 600);
});
test('작문 1과: 모양이 제대로 바뀐다', () => {
  const f = (w, v, neg) => W.item(W.ALL.find(p => p[0][1] === w && p[1][1] === v), neg ? 'neg' : 'pos').en;
  assert.equal(f('he', 'have a car', false), 'He has a car.'); assert.equal(f('she', 'study English', false), 'She studies English.');
  assert.equal(f('he', 'watch TV', false), 'He watches TV.'); assert.equal(f('I', 'busy', true), 'I’m not busy.'); assert.equal(f('they', 'at home', true), 'They aren’t at home.');
});
const QGOOD = `Are you busy?|Do you like coffee?|Does he work here?|Is your boss at home?|Do your co-workers drink coffee?|Does this project need more time?|Where do you live?|What does he want?|Are you ready to go?|Is it like this?|Are you working today?|Do you usually cook?|Does your wife work?|Do your calls take long?|You're busy, right?|How are you?|Who lives here?|Is he a teacher?|Are the stores open?|So do you have time?|Can you help me?|Do you have a car because you live far away?|Is there a problem?|How much does it cost?|What time does the meeting start?|Does the new manager know the rules?|Are you interested in golf?|Do you think he is busy?|What are you like at work?|Is she your boss?|Are they married?|Does it matter?`.split('|');
const QBAD = [['Do you busy?', 1], ['Are you like coffee?', 2], ['Does he works here?', 3], ['Do he work here?', 3], ['Does you like it?', 3], ['Do you are busy?', 1], ['Is you ready?', 1], ['Drink you coffee?', 2], ['Where you live?', 2], ['Are you work here?', 2], ['Do my boss know?', 3], ['Does the meeting starts at nine?', 3], ['You are busy?', 1], ['What does he wants?', 2], ['Is he know the answer?', 2], ['Do your boss like golf?', 3], ['Is your co-workers busy?', 1]];
test('작문 2과: 맞는 질문은 건드리지 않고, 어긴 곳은 찾는다', () => {
  QGOOD.forEach(s => { const r = check(s); assert.deepEqual(r.bad, [], s); assert.equal(r.ask + r.wh, 1, s); });
  QBAD.forEach(([s, r]) => assert.ok(check(s).bad.some(b => (b.kind === 'ask' || b.kind === 'wh') && b.rule === r), s + JSON.stringify(check(s))));
  assert.equal(check('I don’t like coffee.').ask, 0);
});
test('작문 2과: 질문 모양', () => {
  const f = (w, v) => W.item(W.ASK.find(p => p[0][1] === w && p[1][1] === v), 'ask').en;
  assert.equal(f('you', 'busy'), 'Are you busy?'); assert.equal(f('he', 'have a car'), 'Does he have a car?'); assert.equal(f('the stores', 'open early'), 'Do the stores open early?');
  assert.ok(!W.ASK.some(p => p[0][1] === 'I' || p[0][1] === 'we'));
});
test('작문: 20과 목차, 과마다 필요한 것이 다 있다', () => {
  assert.equal(W.LESSONS.length, 20); assert.equal(W.ORDER.filter(l => l.mix).length, 5); assert.equal(W.ORDER.length, 25);
  W.LESSONS.forEach(l => { assert.equal(l.rules.length, 3); assert.equal(l.own.length, 3); assert.ok(l.pages.length >= 5 && l.used && l.unused);
    [1, 2, 3].forEach(r => { for (let i = 0; i < 40; i++) assert.equal(W.draw(r, l.mode, new Set()).rule, r); });
    l.old.forEach(m => assert.ok(W.LESSONS.findIndex(x => x.mode === m) < W.LESSONS.indexOf(l)));
    // 규칙 설명의 맞는 예문은 검사에 안 걸리고, 틀린 예문은 걸린다
    l.rules.forEach(r => assert.deepEqual(check(r[1]).bad, [], r[1]));
    l.pages.forEach(p => (p.ex || []).forEach(e => e[1].replace(/\*\*/g, '').split('→').forEach(x => assert.deepEqual(check(x.trim()).bad, [], x)))); });
});
test('작문 4과: 질문 모양과 자유 문장 검사', () => {
  const f = (w, v) => W.item(W.WH.find(p => p[0][1] === w && p[1][0] === v), 'wh').en;
  assert.equal(f('you', '무엇을 원하다'), 'What do you want?'); assert.equal(f('he', '어디에 있다'), 'Where is he?'); assert.equal(f('this', '얼마다'), 'How much is this?');
  assert.equal(f('who', '차가 있다 (가지고 있다)'), 'Who has a car?'); assert.equal(f('your boss', '언제 집에 가다'), 'When does your boss go home?');
  [['Who work here?', 3], ['Who does work here?', 3], ['Where he works?', 2], ['Why you are busy?', 1], ['What do he want?', 2]].forEach(([s, r]) => assert.ok(check(s).bad.some(b => b.kind === 'wh' && b.rule === r), s + JSON.stringify(check(s))));
  ['Who works here?', 'Who is ready?', 'Who do you trust?', 'How many people work here?', 'What time do you get up?', 'Who are they?', 'Why don’t you come?'].forEach(s => { const r = check(s); assert.deepEqual(r.bad, [], s); assert.equal(r.wh, 1, s); });
  assert.equal(check('I drink coffee.').pos, 1); assert.equal(check('I don’t drink coffee.').pos, 0);
});
W.LESSONS.filter(l => l.items).forEach((l, i) => test(`작문 ${i + 5}과 ${l.title}: 만들어지는 모든 문장`, () => {
  const all = W.bank(l.mode); assert.ok(all.length >= 70);
  [1, 2, 3].forEach(r => assert.ok(all.filter(it => it.rule === r).length >= 14, l.id + r));
  all.forEach(it => {
    [it.en, ...it.alts].forEach(en => { assert.equal(W.grade(it, en, check).k, 'ok', en); assert.deepEqual(check(en).bad, [], en); assert.deepEqual(W.slips(l.mode, en), [], en); });
    assert.ok(it.wrong.filter(w => !w.soft).length >= 2, it.en); assert.ok(it.rows.length && it.hint && it.why, it.en);
    it.wrong.forEach(w => { const g = W.grade(it, w.en, check); assert.equal(g.k, 'rule', w.en); assert.equal(g.msg, w.msg, w.en); });
  });
  l.pages.forEach(p => (p.ex || []).forEach(e => e[1].replace(/\*\*/g, '').split('→').forEach(x => assert.deepEqual(W.slips(l.mode, x.trim()), [], x))));
}));
const FREE = {
  there: ['There is a big park near my house.|There are a lot of people here.|Is there a gym in your building?', 'There has a park.|There is many people here|Does there a gym?'],
  add: ['I work every day.|I get up at six.|Please come in on Monday.|I go to the gym with my wife in the evening.', 'I work at Monday.|I exercise in every day.|I was born at May.'],
  ing: ['I’m cooking dinner.|What are you doing?|Is he working today?|Are my kids sleeping?|I’m not watching this.', 'I working now.|Do you working?|I am knowing him.'],
  past: ['I went to the store yesterday.|If I were you, I would go. I was tired.|I didn’t need it.|Did you call him?', 'I didn’t went there.|We was busy.|I was go home.|He goed home.'],
  fut: ['I’m going to call you.|Are you going to come?|Will you bring it?|I’ll be late.|I’m not going to training.', 'I will to go.|I going to eat.|He will goes.|I will late.|Do you will come?'],
  can: ['Can you sing?|I can’t find my key.|Could you bring some water?|I’d like to order coffee.', 'I can to swim.|He cans swim.|I don’t can go.|I’d like pay now.'],
  must: ['Does he have to wait?|I had to work.|You should bring it.|It might rain.|She will have to go.', 'You should to go.|He have to go.|He doesn’t has to go.|He might goes home.'],
  join: ['I’m late because of the rain.|I don’t know if he will come.|Call me when you get home.|I stayed home because I was sick.', 'I can’t go because busy.|I was late because the rain.|I’ll go if I will have time.'],
  art: ['I bought a car.|I like dogs.|I need some advice.|I have an idea.', 'I need a umbrella.|I need an information.|I have two dog.|This is a my car.'],
  cmp: ['My house is bigger than yours.|It is more expensive.|This is the best.|He is as tall as me.', 'This is more cheap.|It is more better than that.|It is the most big.|It is cheaper that this.'],
  two: ['I want to learn Spanish.|I enjoy reading.|Thank you for coming.|I want to discuss it.', 'I enjoy to read.|I want learn Spanish.|I’m good at cook.|I want going home.'],
  give: ['Let me know.|I gave him a book.|I want my son to study.|She helps me study.', 'Let me to go.|I want he goes.|I want him go.|I gave to him the book.'],
  have: ['I’ve lived here since May.|He’s worked here for a year.|Have you ever been to Japan?|I have never eaten this.|Could he have done it?', 'I have went there.|I have seen it yesterday.|She have been sick.|Do you have seen it?'],
  pas: ['My phone was made in Korea.|I was told to wait.|The flight was canceled.|Was it stolen?', 'The meeting was cancel.|The meeting will canceled.|I born in Korea.|Did the meeting canceled?'],
  rel: ['The book I bought is good.|The man who lives next door is nice.|I need a phone that works.', 'The book I bought it is good.|The man works here is nice.|The man who live here is nice.'],
  nest: ['I think it is good.|I don’t know what he wants.|I’m not sure if she is home.|Do you know where the bank is?', 'I don’t know where is he.|I don’t know if is he busy.|I don’t know is he busy.|I think he busy.'],
};
test('작문 5~20과: 내 말로 쓴 문장', () => Object.entries(FREE).forEach(([id, [ok, no]]) => {
  const l = W.LESSONS.find(x => x.id === id);
  ok.split('|').forEach(s => { assert.deepEqual([...W.slips(id, s), ...check(s).bad], [], s); assert.ok(W.usesRule(l, s, check(s)), id + ' 규칙 씀: ' + s); });
  no.split('|').forEach(s => assert.ok(W.slips(id, s).length || check(s).bad.length, id + ' 못 찾음: ' + s));
}));
test('작문 5~20과: 실수 규칙이 저장 문장을 잘못 지적하지 않는다', () => {
  const box = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8'))(box);
  W.LESSONS.filter(l => l.errs).forEach(l => assert.deepEqual(box.SEED.filter(s => W.slips(l.mode, s.en).length).map(s => l.id + ': ' + s.en), []));
});
