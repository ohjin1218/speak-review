// 모든 기본 문장을 서로 대조해 잘못 정답(또는 통했어요) 처리되는 쌍이 없는지 확인
// 사용: node tools/check_collisions.js
const path = require('path'), fs = require('fs'), vm = require('vm');
const root = path.join(__dirname, '..');
const G = require(path.join(root, 'grade.js'));
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), ctx);
const d = ctx.window.SEED;
const W = s => new Set(s.toLowerCase().match(/[a-z']+/g) || []);
let self = 0; const bad = [];
for (const a of d) if (!G.grade(a.en, a.en, a.alts).correct) self++;
for (const a of d) for (const b of d) {
  if (a === b || a.en === b.en || (b.alts || []).includes(a.en)) continue;
  const x = W(a.en), y = W(b.en); let i = 0; for (const w of x) if (y.has(w)) i++;
  if (i / (x.size + y.size - i) < 0.4) continue;
  const r = G.grade(a.en, b.en);
  if (r.correct || r.kind === 'minor') bad.push(`${a.en}  =>  ${b.en}`);
}
console.log(`문장 ${d.length}개 · 자기 자신 오답 ${self} · 잘못 인정 ${bad.length}`);
if (bad.length) console.log(bad.slice(0, 30).join('\n'));
process.exitCode = self || bad.length ? 1 : 0;
