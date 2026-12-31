const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { check } = require('../build/check.js');
const GOOD = `I don't drink coffee.|I'm not busy.|I am not a morning person.|She doesn't like coffee.|My boss doesn't send emails at night.|My co-workers don't work on Fridays.|Our company doesn't build cars.|My wife and I don't watch TV.|On Mondays, I don't work from home.|It isn't expensive.|They aren't ready.|He's not here.|The new employees don't know the rules.|The manager of our teams doesn't travel.|I don't usually eat breakfast.|He doesn't really understand.|This project doesn't need more people.|I'm not good at cooking.|We don't have a car because we live near the office.|I don't miss my old job.|She doesn't discuss work at home.|I can't swim.|My kids aren't at school.|I'm not working today.|James doesn't drive.|I like my job, but I don't like meetings.|My team doesn't work on weekends.|I hope not.|He works late, but he doesn't complain.|I'm not interested in golf.|I don't clean my room.|My business isn't big.|She has a car and she doesn't use it.|I'm not at work.|I live in Philadelphia and my family doesn't live here.`.split('|');
const BAD = [["He don't like coffee.", 3], ["She doesn't likes coffee.", 3], ["I not work here.", 2], ["I'm not work here.", 1], ["I don't busy.", 1], ["I'm don't like it.", 1], ["My boss don't know.", 3], ["We doesn't have time.", 3], ["I like not coffee.", 2], ["He not busy.", 1], ["They is not ready.", 1], ["My friends isn't here.", 1], ["I don't working today.", 2], ["I don't am tired.", 1], ["He like coffee.", 3], ["I am agree.", 1], ["We needs time.", 3], ["Im not understand.", 1], ["I don’t drink coffee, and he don’t drink tea.", 3], ["My company don't build cars.", 0]];
test('작문 검사: 맞는 문장은 건드리지 않는다', () => GOOD.forEach(s => assert.deepEqual(check(s).bad, [], s)));
test('작문 검사: 규칙을 어긴 곳을 찾는다', () => BAD.forEach(([s, r]) => { const b = check(s).bad; r ? assert.ok(b.some(x => x.rule === r), s + JSON.stringify(b)) : assert.equal(b.length, 0, s); }));
test('작문 검사: 저장 문장 1,882개를 틀렸다고 하지 않는다', () => {
  const box = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8'))(box);
  const hit = box.SEED.filter(s => check(s.en).bad.length).map(s => s.en + ' => ' + JSON.stringify(check(s.en).bad[0])); assert.deepEqual(hit, []);
});
const W = require('../build/lesson.js');
test('작문 1과: 모든 조합의 정답은 통과하고, 틀린 보기는 이유와 함께 걸린다', () => {
  let n = 0;
  W.ALL.forEach(p => [true, false].forEach(neg => {
    const it = W.item(p, neg); n++;
    assert.deepEqual(check(it.en).bad, [], it.en);
    assert.equal(W.grade(it, it.en, check).k, 'ok', it.en);
    assert.equal(W.grade(it, it.en.replace('.', ' these days'), check).k, 'ok', it.en);
    assert.ok(it.wrong.length >= 2 && new Set(it.wrong.map(w => W.norm(w.en)).concat(W.norm(it.en))).size === it.wrong.length + 1, it.en);
    it.wrong.forEach(w => { const g = W.grade(it, w.en, check); assert.equal(g.k, 'rule', w.en); assert.equal(g.msg, w.msg, w.en); });
    assert.equal(W.grade(it, W.item(p, !neg).en, check).k, 'rule', it.en);
  }));
  assert.ok(n > 400);
});
test('작문 1과: 모양이 제대로 바뀐다', () => {
  const f = (w, v, neg) => W.item(W.ALL.find(p => p[0][1] === w && p[1][1] === v), neg).en;
  assert.equal(f('he', 'have a car', false), 'He has a car.'); assert.equal(f('she', 'study English', false), 'She studies English.');
  assert.equal(f('he', 'watch TV', false), 'He watches TV.'); assert.equal(f('I', 'busy', true), 'I’m not busy.'); assert.equal(f('they', 'at home', true), 'They aren’t at home.');
});
