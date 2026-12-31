/* 내가 쓴 문장에서 '아니라고 말하기' 규칙(과 동사 s)을 어긴 곳을 찾는다.
   확실한 것만 잡는다. 못 찾았다고 완벽한 문장이라는 뜻은 아니다.
   결과: { neg: 아니라고 한 횟수, n: 문장 수, bad: [{ rule, at, msg, fix }] } */
(function (root) {
  'use strict';
  const set = s => new Set(s.split(' '));
  const VERB = set('start stop look agree answer arrive ask believe borrow bring build buy call care change check choose clean come cook cost cry dance decide depend drink drive eat enjoy exercise expect explain fall feel finish fix follow forget get give go happen hate have help hope introduce join keep know laugh learn leave lend like listen live lose love make manage matter mean meet miss need open pay play prefer prepare produce provide read receive remember rent reply run say see seem sell send share show sing sit sleep smoke speak spend stay study swim take talk teach tell think travel trust try understand use visit wait walk want wash watch wear work worry write');
  const ADJ = set('afraid alone angry available bad bored boring busy careful cheap clear cold comfortable confident correct dangerous difficult easy excited expensive famous fast fine free friendly full funny good happy hard healthy hot hungry important interested interesting late lazy lonely lucky married new nervous nice noisy old perfect popular quiet ready rich sad safe serious shy sick sleepy slow small smart sorry strong sure tall thirsty tired tough upset useful warm weak wrong young');
  const ADV = set('always usually often sometimes really actually just also still even normally generally currently probably ever never only necessarily particularly quite very too so much');
  const CUT = set('because but so when if that although while then which who where why what how since unless until before after than');
  const PREP = set('of in at on with for from to near by about');
  const PL = set('people children men women police parents kids they we you these those');
  const EITHER = set('staff team family company police group government data everyone who which that there what couple');
  const SG = set('he she it this everybody nobody somebody someone anyone something nothing everything');
  const KEEP_S = /(ss|us|is|as|os)$/;
  const pair = v => v === 'have' ? 'has' : /(s|sh|ch|x|z|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
  const S2V = new Map([...VERB].map(v => [pair(v), v])); S2V.set('has', 'have');
  const NOUNY = set('work call change check care cost cry dance drink drive exercise help hope laugh love need play rent reply run share show smoke stay study swim talk travel trust try use visit wait walk wash watch wear worry answer cook start clean open like');

  const words = s => s.toLowerCase().replace(/[‘’`´]/g, "'").replace(/\bcannot\b/g, 'can not')
    .replace(/\b(do|does|did|is|are|was|were|has|have|had|would|could|should|must)n'?t\b/g, '$1 not')
    .replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/\bain't\b/g, 'is not')
    .replace(/\bi'?m\b/g, 'i am').replace(/\b(you|we|they)'re\b/g, '$1 are').replace(/\b(\w+)'(ve|ll|d)\b/g, '$1 $2')
    .replace(/\b(he|she|it|that|there|who|what|where|here)'s\b/g, '$1 is~').replace(/,/g, ' , ').replace(/[^a-z' ,~-]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  /* 앞에서부터 잘라 온 말로 '누가'가 하나인지 여럿인지. 모르면 '' */
  function num(sub) {
    let a = sub.filter(w => w !== ',' && !ADV.has(w)); if (!a.length) return '';
    if (a.includes('and')) return 'pl';
    const last = a[a.length - 1];
    if (last === 'i') return 'i';
    if (['you', 'we', 'they'].includes(last)) return 'pl';
    if (['he', 'she', 'it'].includes(last)) return 'sg';
    const p = a.findIndex((w, k) => k > 0 && PREP.has(w)); if (p > 0) a = a.slice(0, p);
    const h = a[a.length - 1];
    if (EITHER.has(h)) return ''; if (SG.has(h)) return 'sg'; if (PL.has(h)) return 'pl';
    if (!/^(my|our|your|his|her|their|the|this|these|those|a|an|some|many|most|every|each)$/.test(a[0]) || a.length < 2) return '';
    if (/^(this|a|an|every|each)$/.test(a[0])) return 'sg'; if (/^(these|those|many|most|some)$/.test(a[0])) return 'pl';
    return /s$/.test(h) && !KEEP_S.test(h) ? 'pl' : 'sg';
  }
  const name = a => cap(a.filter(w => w !== ',' && !ADV.has(w)).join(' ')).replace(/\bi\b/g, 'I');

  function one(text) {
    const t = words(text), bad = []; let neg = 0, kind = 'neg';
    const put = (rule, at, msg, fix) => { if (!bad.some(b => b.rule === rule && b.at === at)) bad.push({ kind, rule, at, msg, fix }); };
    const quest = /\?\s*$/.test(text) || /^(do|does|did|is|are|am|can|will|would|could|should|have|has|don|let|please)$/.test(t[0]);
    const skip = k => { while (ADV.has(t[k])) k++; return k; };
    const start = i => { for (let k = i - 1; k >= 0; k--) { if (CUT.has(t[k])) return k + 1; if (t[k] === ',' && k < i - 1) return k + 1; if (t[k] === 'and' && t.slice(0, k).some(w => VERB.has(w) || S2V.has(w) || /^(am|are|is~?|not)$/.test(w))) return k + 1; } return 0; };
    for (let i = 0; i < t.length; i++) {
      const w = t[i];
      if (w !== 'not') continue;
      neg++;
      const h = (t[i - 1] || '').replace('~', ''), n = skip(i + 1), v = t[n] || '', sub = t.slice(start(i - 1), i - 1), who = name(sub);
      if (h === 'do' || h === 'does' || h === 'did') {
        const first = sub[sub.length - 1];
        if (/^(am|are|is~?)$/.test(first || '')) { put(1, first + ' ' + h + ' not', '상태를 말하는 am·are·is 와 don’t 를 같이 썼어요. 둘 중 하나만 써요.', '행동이면 am·are·is 를 빼고, 상태면 don’t 를 빼세요.'); continue; }
        const q = num(sub);
        if (!quest && h === 'do' && q === 'sg') put(3, who + ' don’t', '‘' + who + '’는 나·너가 아닌 하나예요. 이럴 때는 do 가 does 로 바뀌어요.', who + ' doesn’t …');
        if (!quest && h === 'does' && (q === 'pl' || q === 'i')) put(3, who + ' doesn’t', '‘' + who + '’에는 does 를 쓰지 않아요. does 는 나·너가 아닌 하나일 때만 써요.', who + ' don’t …');
        const S = h === 'does' ? 'doesn’t' : h === 'do' ? 'don’t' : 'didn’t';
        if (S2V.has(v)) put(3, S + ' ' + v, '도와주는 말이 왔으니 동사는 원래 모양이어야 해요. s 는 does 가 이미 가져갔어요.', S + ' ' + S2V.get(v));
        else if (/^(am|are|is)$/.test(v)) put(1, S + ' ' + v, 'am·are·is 는 도움이 필요 없어요. 뒤에 not 만 붙여요.', who + ' ' + v + ' not …');
        else if (/ing$/.test(v) && VERB.has(v.replace(/ing$/, '')) ) put(2, S + ' ' + v, S + ' 뒤에는 동사의 원래 모양이 와요.', S + ' ' + v.replace(/ing$/, ''));
        else if (/ed$/.test(v) && (VERB.has(v.slice(0, -2)) || VERB.has(v.slice(0, -1)))) put(2, S + ' ' + v, S + ' 뒤에는 동사의 원래 모양이 와요.', S + ' ' + (VERB.has(v.slice(0, -2)) ? v.slice(0, -2) : v.slice(0, -1)));
        else if (ADJ.has(v) && !VERB.has(v) && !/^(clean|open|free|warm|slow|hard|fast)$/.test(v)) put(1, S + ' ' + v, '‘' + v + '’는 행동이 아니라 상태예요. 상태는 am·are·is 로 말해요.', q === 'i' ? 'I’m not ' + v : who + (q === 'pl' ? ' are not ' : ' is not ') + v);
      } else if (h === 'am' || h === 'are' || h === 'is') {
        const q = num(sub), want = q === 'i' ? 'am' : q === 'pl' ? 'are' : q === 'sg' ? 'is' : '';
        if (!quest && want && want !== h) put(1, who + ' ' + h, '‘' + who + '’와 짝이 되는 말은 ' + want + ' 예요.', who + ' ' + want + ' not …');
        if (VERB.has(v) && !NOUNY.has(v) && !ADJ.has(v) || (NOUNY.has(v) && /^(work|need|like|help|care|try|use|play|drive|cook|study|smoke)$/.test(v) && !t[n - 1].match(/^(a|the|my)$/))) put(1, h + ' not ' + v, '‘' + v + '’는 행동을 말하는 동사예요. am·are·is 는 상태를 말할 때만 써요.', q === 'sg' ? who + ' doesn’t ' + v : (who || 'I') + ' don’t ' + v);
      } else if (/^(i|you|we|they|he|she|it)$/.test(h)) {
        if (VERB.has(v) || S2V.has(v)) put(2, h + ' not ' + v, 'not 은 동사 앞에 혼자 올 수 없어요. 도와주는 말 do 를 불러와요.', cap(h) + (/^(he|she|it)$/.test(h) ? ' doesn’t ' : ' don’t ') + (S2V.get(v) || v));
        else if (ADJ.has(v)) put(1, h + ' not ' + v, '상태를 말하는 문장인데 am·are·is 가 빠졌어요.', cap(h) + (h === 'i' ? '’m' : /^(he|she|it)$/.test(h) ? ' is' : ' are') + ' not ' + v);
      } else if (VERB.has(h) && /^(i|you|we|they|he|she|it)$/.test(t[i - 2] || '') && !/^(have|hope|think|say|know|try|prefer|decide|choose)$/.test(h)) {
        put(2, h + ' not', 'not 은 일반 동사 뒤에 붙지 않아요. 앞에 do 를 불러와요.', cap(t[i - 2]) + (/^(he|she|it)$/.test(t[i - 2]) ? ' doesn’t ' : ' don’t ') + h);
      }
    }
    /* 아니라고 하지 않은 부분: 누가 바로 뒤의 동사만 본다 */
    kind = 'pos';
    if (!quest) for (let i = 0; i < t.length; i++) {
      if (!/^(i|you|we|they|he|she|it)$/.test(t[i])) continue;
      const before = t[i - 1] || '';
      if (i && !CUT.has(before) && before !== ',' && before !== 'and') continue;
      if (before === 'and' && !t.slice(0, i - 1).some(w => VERB.has(w) || S2V.has(w) || /^(am|are|is~?|not)$/.test(w))) continue;
      if (/^(that|if|what|how|where|why|when|who|which|than)$/.test(before)) continue;
      const k = skip(i + 1), v = t[k] || '', one3 = /^(he|she|it)$/.test(t[i]);
      if (one3 && VERB.has(v)) put(3, cap(t[i]) + ' ' + v, '‘' + cap(t[i]) + '’는 하나라서 동사에 s 가 붙어요.', cap(t[i]) + ' ' + pair(v));
      if (!one3 && S2V.has(v)) put(3, cap(t[i]) + ' ' + v, '‘' + cap(t[i]) + '’ 뒤에서는 동사에 s 를 붙이지 않아요.', cap(t[i]) + ' ' + S2V.get(v));
      if (/^(am|are)$/.test(v)) { const x = t[skip(k + 1)] || ''; if (/^(agree|work|live|need|like|want|know|have|go|understand|think|study|eat|make|believe|enjoy)$/.test(x)) put(2, cap(t[i]) + ' ' + v + ' ' + x, '‘' + x + '’가 이미 동사예요. am·are·is 를 같이 쓰지 않아요.', cap(t[i]) + ' ' + x); }
      if (ADJ.has(v) && !VERB.has(v)) put(1, cap(t[i]) + ' ' + v, '상태를 말하는 문장인데 am·are·is 가 빠졌어요.', cap(t[i]) + (t[i] === 'i' ? '’m ' : one3 ? ' is ' : ' are ') + v);
    }
    return { neg, bad };
  }
  /* 묻는 문장: 맨 앞에 무엇이 섰는지 본다 */
  const DET = /^(my|our|your|his|her|their|the|this|these|those|that|a|an)$/, PRO = /^(i|you|we|they|he|she|it)$/, WH = /^(what|where|when|why|who|how)$/;
  function question(text) {
    let t = words(text).filter(w => w !== ','), bad = [], end = /\?\s*$/.test(text), tag = /,[^,]*\?\s*$/.test(text);
    const put = (rule, at, msg, fix) => bad.push({ rule, at, msg, fix });
    while (/^(so|and|but|hey|oh|well|sorry|hi|hello)$/.test(t[0])) t = t.slice(1);
    let wh = '';
    if (WH.test(t[0])) { wh = t[0]; let k = t.slice(1, 5).findIndex(w => /^(do|does|am|are|is~?)$/.test(w)); if (k >= 0 && !(wh === 'who' && VERB.has(t[k + 2])) && !t.slice(1, k + 1).some(w => PRO.test(w) || VERB.has(w))) t = t.slice(k + 1); else if (PRO.test(t[1] || '')) t = t.slice(1); else {
        // who 가 '누가' 자리에 앉은 질문
        if (wh === 'who' && end) { const v = t[1] || '', x = t[2] || '';
          if (/^(do|does)$/.test(v) && VERB.has(x)) put(3, 'who ' + v + ' ' + x, 'who 자체가 ‘누가’예요. 이럴 때는 do 를 부르지 않아요.', 'Who ' + pair(x) + ' …?');
          else if (VERB.has(v)) put(3, 'who ' + v, 'who 는 하나로 쳐요. 동사에 s 를 붙여요.', 'Who ' + pair(v) + ' …?'); }
        return { ask: end, wh: end, bad };
      } }
    const h = (t[0] || '').replace('~', ''), W = wh ? cap(wh) + ' ' : '', C = x => wh ? x : cap(x);
    if (/^(do|does)$/.test(h) && t[1] !== 'not') {
      let j = 1; if (PRO.test(t[1] || '')) j = 2; else { while (j < t.length && !(j > 2 && (VERB.has(t[j]) || S2V.has(t[j]))) && !/^(am|are|is~?)$/.test(t[j]) && j < 7) j++; if (j >= t.length || j >= 7) return { ask: true, bad }; }
      const sub = t.slice(1, j), q = num(sub), who = sub.join(' ').replace(/\bi\b/g, 'I'), v = t[(() => { let k = j; while (ADV.has(t[k])) k++; return k; })()] || '';
      if (!q) return { ask: true, bad };
      if (h === 'do' && q === 'sg') put(3, 'do ' + who, '‘' + who + '’는 나·너가 아닌 하나예요. Do 가 Does 로 바뀌어요.', W + C('does') + ' ' + who + ' …?');
      if (h === 'does' && q !== 'sg') put(3, 'does ' + who, 'Does 는 나·너가 아닌 하나일 때만 써요. 여기서는 Do 예요.', W + C('do') + ' ' + who + ' …?');
      const D = q === 'sg' ? 'does' : 'do', be = q === 'i' ? 'am' : q === 'sg' ? 'is' : 'are';
      if (S2V.has(v)) put(3, who + ' ' + v, 's 는 Does 가 가져가요. 동사는 원래 모양이어야 해요.', W + C(D) + ' ' + who + ' ' + S2V.get(v) + ' …?');
      else if (/^(am|are|is~?)$/.test(v)) put(1, h + ' … ' + v, 'am·are·is 는 스스로 앞으로 가요. do 를 또 부르지 않아요.', W + C(be) + ' ' + who + ' …?');
      else if (PRO.test(t[1]) && ADJ.has(v) && !VERB.has(v)) put(1, who + ' ' + v, '‘' + v + '’는 행동이 아니라 상태예요. do 대신 ' + be + ' 를 앞에 세워요.', W + C(be) + ' ' + who + ' ' + v + '?');
      return { ask: true, bad };
    }
    if (/^(am|are|is)$/.test(h)) {
      const p = PRO.test(t[1] || ''); let j = 2; if (!p) { if (!DET.test(t[1] || '')) return { ask: true, bad }; j = 3; if (/^(new|old|other|first|next|whole)$/.test(t[2])) j = 4; }
      const sub = t.slice(1, j), q = num(sub), want = q === 'i' ? 'am' : q === 'pl' ? 'are' : q === 'sg' ? 'is' : '', who = sub.join(' ').replace(/\bi\b/g, 'I'), v = t[j] || '';
      if (want && want !== h && (p || ADJ.has(v) || PREP.has(v) || /ing$/.test(v) || VERB.has(v) && !NOUNY.has(v))) put(1, h + ' ' + who, '‘' + who + '’와 짝이 되는 말은 ' + want + ' 예요.', W + C(want) + ' ' + who + ' …?');
      const act = VERB.has(v) && !NOUNY.has(v) && !ADJ.has(v) || (p && t[1] !== 'it' && /^(work|need|help|care|try|play|drive|cook|study|smoke|drink|exercise)$/.test(v)) || (v === 'like' && !wh && p && t[1] !== 'it' && t[j + 1] && !/^(me|you|him|her|us|them|this|that)$/.test(t[j + 1]));
      if (act && q) put(2, h + ' ' + who + ' ' + v, '‘' + v + '’는 행동을 말하는 동사예요. ' + h + ' 대신 do 를 앞에 세워요.', W + C(q === 'sg' ? 'does' : 'do') + ' ' + who + ' ' + v + ' …?');
      return { ask: true, bad };
    }
    if (!end) return { ask: false, bad };
    if (tag) return { ask: true, bad };
    if (PRO.test(h)) {
      let k = 1; while (ADV.has(t[k])) k++;
      const v = t[k] || '', one3 = /^(he|she|it)$/.test(h), who = h === 'i' ? 'I' : h;
      if (/^(am|are|is~?)$/.test(v)) put(1, who + ' ' + v.replace('~', ''), '묻는 말이니까 ' + v.replace('~', '') + ' 를 앞으로 옮겨 보세요.', W + C(v.replace('~', '')) + ' ' + who + ' …?');
      else if (VERB.has(v) || S2V.has(v)) put(one3 ? 3 : 2, who + ' ' + v, '묻는 말이니까 앞에 ' + (one3 ? 'Does' : 'Do') + ' 를 불러와 보세요.', W + C(one3 ? 'does' : 'do') + ' ' + who + ' ' + (S2V.get(v) || v) + ' …?');
    } else if (!wh && !/^ha(ve|s)$/.test(h) && (VERB.has(h) || S2V.has(h)) && /^(you|we|they|he|she|i)$/.test(t[1] || '')) {
      const one3 = /^(he|she)$/.test(t[1]); put(2, h + ' ' + t[1], '일반 동사는 스스로 앞으로 못 가요. do 를 불러와 앞에 세워요.', cap(one3 ? 'does' : 'do') + ' ' + t[1] + ' ' + (S2V.get(h) || h) + ' …?');
    }
    return { ask: true, bad };
  }
  function check(text) {
    const list = String(text || '').split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
    const r = { n: list.length, neg: 0, ask: 0, wh: 0, pos: 0, bad: [] };
    list.forEach(s => { const o = one(s); r.neg += o.neg; const q = question(s), wh = q.wh || q.ask && /^(so |and |but |hey |oh )?(what|where|when|why|who|how)\b/i.test(s);
      if (wh) r.wh++; else if (q.ask) r.ask++; if (!q.ask && !o.neg && words(s).length > 1) r.pos++;
      o.bad.forEach(b => r.bad.push(b)); q.bad.forEach(b => r.bad.push(Object.assign({ kind: wh ? 'wh' : 'ask' }, b, wh && b.rule === 3 && !/^who/.test(b.at) ? { rule: 2 } : {}))); });
    return r;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { check };
  else root.WriteCheck = check;
})(typeof window !== 'undefined' ? window : globalThis);
