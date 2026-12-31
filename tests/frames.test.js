const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const F = require('../frames.js'), P = require('../principles.js');
global.window = {}; eval(fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8')); const SEED = window.SEED; delete global.window;
const ens = en => F.make(en).map(x => x.en);

test('틀 바꾸기: 동작 문장', () => {
  assert.deepEqual(ens('I normally get off work at 8.'), ['I have to get off work at 8.', "I think I'm going to get off work at 8.", "I don't think I can get off work at 8.", "I should've gotten off work at 8."]);
  assert.ok(ens("Why don't you take a breather?").includes("You should've taken a breather."));
  assert.equal(F.make("Why don't you take a breather?")[0].who, 'You');
  assert.ok(ens("Let's catch up over coffee.").includes('We have to catch up over coffee.'));
  assert.ok(ens("I can't take on a new project.").includes('I have to take on a new project.'));
});
test('틀 바꾸기: 바라지 않는 일·저절로 되는 일은 어울리는 틀만', () => {
  assert.deepEqual(ens('My keys got stolen.'), ['I think my keys are going to get stolen.', 'My keys might get stolen.', "I hope my keys don't get stolen."]);
  assert.ok(ens('She got promoted!').includes('I hope she gets promoted.'));
  assert.ok(ens('The project is at risk.').includes("I hope the project isn't at risk."));
});
test('틀 바꾸기: 자신 없는 문장은 만들지 않는다', () => {
  ["It's been a long day.", 'What are they getting at?', "Don't stress over it too much.", 'I prefer texting.', 'Dogs are better than cats.', '', 'How long have you been working here?'].forEach(e => assert.deepEqual(ens(e), [], e));
});
test('틀 바꾸기: 저장 문장 전체에서 깨진 영어가 없다', () => {
  let n = 0;
  SEED.forEach(s => {
    const m = F.make(s.en); if (m.length) n++;
    m.forEach(x => {
      assert.ok(!/undefined|n't be |be been|\bi (is|are)\b|I is|to to |  |'ve \w+ing\b/.test(x.en), x.en);
      assert.ok(/^[A-Z].*\.$/.test(x.en) && x.tell && x.cue, x.en);
      assert.notEqual(x.en, s.en);
    });
  });
  assert.ok(n > 900, String(n));
});
test('원리: 구동사는 빠짐없이 나온다', () => {
  assert.deepEqual(SEED.filter(s => s.deck === '구동사' && !P.of(s)).map(s => s.en), []);
  assert.match(P.of({ deck: '업무 회화', en: "I'll loop you in later." }), /^in = /);
  assert.equal(P.of({ deck: '업무 회화', en: "What's your take on it?" }), '');
});

test('늘리기: 앞 답에 말을 하나씩 붙인다', () => {
  const g = F.grow('I have to do the laundry.');
  assert.ok(g.length >= 4);
  g.forEach(x => assert.ok(x.en.length > x.prev.length && x.cue && x.tell));
  assert.ok(g.some(x => x.en === "I should've done the laundry, but I didn't."));
  assert.ok(F.grow('You should avoid alcohol.').every(x => !/time|busy/.test(x.en)));
});
test('즉석 말하기: 저장 문장 전체를 여러 번 내도 깨진 영어가 없고, 매번 달라진다', () => {
  const kinds = new Set();
  for (let k = 0; k < 6; k++) SEED.forEach(s => {
    const d = F.drill(s.en); if (!d) return;
    kinds.add(d.key);
    assert.ok(!/undefined|n't be |be been|\bi (is|are|has)\b|I is|to to |  |\.\,|\b(he|she) (have|don't|were)\b|\b(they|we) (has|was|doesn't)\b/i.test(d.en.replace(/^Does (he|she)/, '').replace(/\band I\b/, 'and')), d.en);
    assert.ok(/^[A-Z].*[.?]$/.test(d.en) && d.cue && d.tell, d.en);
  });
  assert.ok(kinds.size >= 12, [...kinds].join());
});
test('비슷한 말·같은 원리: 자료가 빠짐없고 원리 낱말마다 이어진다', () => {
  const M = require('../more.js');
  M.PAIRS.forEach(p => { assert.ok(SEED.some(s => p.re.test(s.en)), p.a[1]); [...p.a, ...p.b, p.tell].forEach(x => assert.ok(x)); });
  const cores = new Set(SEED.map(P.core).filter(Boolean));
  cores.forEach(c => assert.ok(M.family(c).length, c));
  const saved = new Set(SEED.map(s => s.en.toLowerCase()));
  Object.values(M.FAMILY).flat().forEach(f => assert.ok(!saved.has(f[2].toLowerCase()), f[2]));
});
