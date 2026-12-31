const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const Grade = require('../grade.js'), Logic = require('../logic.js'), D = require('../drills.js'), P = require('../principles.js');
const list = D.build({}, Logic.newRecord);
global.window = {}; eval(fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8')); const SEED = window.SEED; delete global.window;

test('틀 바꾸기: 표현마다 5문장, 번호가 겹치지 않는다', () => {
  D.SETS.forEach(s => assert.equal(s.steps.length, 5, s.ex));
  assert.equal(new Set(list.map(r => r.id)).size, list.length);
  assert.ok(!list.some(r => SEED.some(s => s.id === r.id)));
});
test('틀 바꾸기: 정답과 다른 정답이 모두 인정된다', () => {
  list.forEach(r => [r.en, ...r.alts].forEach(a => assert.ok(Grade.grade(a, r.en, r.alts).correct, r.en + ' <- ' + a)));
});
test('틀 바꾸기: 같은 표현의 다른 문장은 정답이 되지 않는다', () => {
  list.forEach(a => list.forEach(b => {
    if (a === b) return;
    const g = Grade.grade(b.en, a.en, a.alts);
    assert.ok(!g.correct && g.kind !== 'minor', a.en + ' <- ' + b.en);
  }));
});
test('틀 바꾸기: 따로 저장한 기록이 이어진다', () => {
  const r = Logic.applyOutcome(list[0], 'right');
  const again = D.build({ [r.id]: D.slim(r) }, Logic.newRecord);
  assert.equal(again[0].right, 1); assert.equal(again[0].en, list[0].en); assert.equal(again[1].right, 0);
});
test('원리: off·out·over·up 구동사는 빠짐없이 나오고, 업무 회화에는 안 나온다', () => {
  const miss = SEED.filter(s => s.deck === '구동사' && /\b(off|out|over|up)\b/i.test(s.en) && !/made away/.test(s.en) && !P.of(s)).map(s => s.en);
  assert.deepEqual(miss, []);
  assert.equal(P.of({ deck: '업무 회화', en: 'I want to take a week off.' }), '');
});
