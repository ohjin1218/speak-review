/* '작문' 챕터 화면. 규칙 → 확인 → 만들기 → 바로 말하기 → 내 말, 그리고 며칠 뒤 복습.
   기록은 meta 'write' 에 과마다, 하던 문장들은 meta 'writeNow' 에 둔다. 단계는 잠그지 않는다. */
(function (root) {
  'use strict';
  const { LESSONS, ORDER, GROUPS, draw, grade, slips, usesRule } = root.WriteLesson, check = root.WriteCheck;
  let L = LESSONS[0];   // 지금 하는 과
  const STAGE = ['규칙', '확인', '만들기', '바로 말하기', '내 말'];
  const GAP = [1, 3, 7, 14, 30], NEED = 3, MAKE = 10, TALK = 10, SEC = 6;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mark = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let el = null, db = {}, live = {}, speak = () => {}, wire = () => {}, cur = null, timer = 0;
  const $ = q => el.querySelector(q);
  const stages = l => l.mix ? [2, 3] : [0, 1, 2, 3, 4];
  /* 과 기록: dn 끝낸 단계, page 읽던 쪽, at 마지막에 있던 단계, mine 내 문장, step·due 복습 */
  const rec = l => { l = l || L; const r = db[l.id] || (db[l.id] = { page: 0, mine: [], step: 0, due: '' }); if (!r.dn) r.dn = STAGE.map((_, i) => i < (r.open || 0)); return r; };
  const save = () => root.Store.setMeta('write', db);
  const finished = l => !!db[l.id] && stages(l).every(i => rec(l).dn[i]);
  const mark1 = i => { rec().dn[i] = true; save(); };
  /* 하던 문장들은 따로 저장해서, 다른 단계나 과를 보고 와도(앱을 껐다 켜도) 그대로 이어진다. 최근 4과까지만. */
  function keepLive() {
    if (!cur || cur.review) return;
    const o = live[L.id] || (live[L.id] = { s: {} }); o.t = Date.now(); o.s[cur.stage] = cur;
    Object.keys(live).sort((a, b) => live[b].t - live[a].t).slice(4).forEach(k => delete live[k]);
    root.Store.setMeta('writeNow', JSON.parse(JSON.stringify(live, (k, v) => v instanceof Set ? [...v] : v)));
  }
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const stop = () => { clearTimeout(timer); timer = 0; };
  const on = (q, f) => { const b = $(q); if (b) b.onclick = f; };
  const btn = (id, t, main) => `<button class="btn ${main ? 'primary ' : ''}big" id="${id}">${t}</button>`;
  const why = (t, h) => `<div class="why"><b>${h || '왜?'}</b>${esc(t)}</div>`;
  const sayRow = en => `<div class="actions"><div class="en grow">${esc(en)}</div><button class="btn" id="wSpk" aria-label="듣기">🔊</button></div>`;
  const HOW = { neg: '아니라고', pos: '그렇다고', ask: '물어보기', wh: '콕 집어 묻기' };
  const rows = it => it.rows || [['누가', it.who, 'who'], ['내용', it.what, 'do'], ['어떻게', HOW[it.mode], it.mode]];
  const card = it => `<div class="wcard">${rows(it).map(([k, v, c]) => `<span class="${c}"><i>${esc(k)}</i><b>${esc(v)}</b></span>`).join('')}</div>`;
  const noOf = l => LESSONS.indexOf(l) + 1;
  // 다른 과 규칙을 어겼으면 '2과 규칙 2' 처럼 부른다
  const label = (rule, mode) => (mode && mode !== L.mode ? LESSONS.findIndex(l => l.mode === mode) + 1 + '과 ' : '') + '규칙 ' + rule;
  const words = x => x.st.words ? `<div class="bp bsub">${esc(x.it.hint || x.it.whoEn + ' · ' + x.it.whatEn)}</div>` : '<button class="link" id="wWords">영어 낱말 보기</button>';
  const rulesBox = l => l.mix ? l.of.map(x => `<div class="stat">${noOf(x)}과 ${esc(x.title)}</div>${rulesBox(x)}`).join('') : `<div class="wrules">${l.rules.map((r, i) => `<div><b>${i + 1}</b><span>${esc(r[0])}<i>${esc(r[1])}</i></span></div>`).join('')}</div>`;

  const due = l => { const r = db[l.id]; return !!(r && r.due && r.due <= day()); };
  const state = l => { const r = db[l.id]; if (!r) return '시작'; if (finished(l)) return due(l) ? '오늘 복습' : '끝냄'; const k = stages(l).filter(i => rec(l).dn[i]).length; return k ? `${k}/${stages(l).length}` : r.page || live[l.id] && Object.values(live[l.id].s).some(c => c.c) ? '하는 중' : '시작'; };
  const open = l => { L = l; const r = rec(), first = stages(l)[0]; enter(finished(l) ? first : r.at != null ? r.at : stages(l).find(i => !r.dn[i])); };
  function home(ask) {
    stop(); cur = null;
    const any = ORDER.some(l => state(l) !== '시작'), head = l => GROUPS[noOf(l) - 1] && !l.mix ? `<div class="ugroup">${GROUPS[noOf(l) - 1]}</div>` : '';
    el.innerHTML = ask === true ? `<div class="card bcard"><h3 class="bh">작문을 전부 처음부터 할까요?</h3><p class="bp">모든 과의 진행 표시와 복습 날짜가 지워져요. 내 규칙 노트에 넣은 문장은 그대로 남아요.</p><div class="actions">${btn('wCancel', '그만두기')}${btn('wAll', '전부 초기화', 1)}</div></div>`
      : `<div class="bdhead"><h2>작문</h2><p>규칙을 익혀서 아는 단어로 바로 문장 만들기</p></div>
      ${LESSONS.map((l, i) => due(l) ? `<div class="card bcard"><div class="bp"><b>${esc(l.title)}</b> 규칙이 아직 바로 나오는지 볼 때예요.</div><button class="btn primary big" data-rev="${i}">복습하기</button></div>` : '').join('')}
      <div class="units">${ORDER.map((l, i) => `${head(l)}<button class="unit${l.mix ? ' mix' : ''}" data-l="${i}"><span class="no">${l.mix ? '+' : noOf(l)}</span><span class="ut"><b>${esc(l.title)}</b><i>${esc(l.goal)}</i></span><span class="us">${state(l)}</span></button>`).join('')}</div>
      ${LESSONS.some(l => db[l.id] && db[l.id].mine.length) ? btn('wNote', '내 규칙 노트') : ''}
      <button class="restart wreset" id="wResetAll" ${any ? '' : 'disabled'}>작문 전체 초기화</button>`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => open(ORDER[+b.dataset.l]));
    el.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => { L = LESSONS[+b.dataset.rev]; enter(3, { review: true, goal: 6 }); });
    on('#wNote', note); on('#wCancel', home); on('#wResetAll', () => { home(true); root.scrollTo(0, 0); });
    on('#wAll', () => { ORDER.forEach(wipe); live = {}; root.Store.setMeta('writeNow', live); save(); home(); root.scrollTo(0, 0); });
  }
  // 진행만 지우고 내가 쓴 문장은 남긴다
  function wipe(l) { const m = db[l.id] && db[l.id].mine; delete live[l.id]; if (m && m.length) db[l.id] = { page: 0, dn: [], mine: m, step: 0, due: '' }; else delete db[l.id]; }
  function note() {
    const list = LESSONS.filter(l => db[l.id] && db[l.id].mine.length);
    if (!list.length) return home();
    el.innerHTML = `<div class="bdtop"><button class="link" id="wQuit">‹ 작문</button><span>내 규칙 노트</span><span></span></div>
      ${list.map(l => `<div class="card bcard"><h3 class="bh">${esc(l.title)}</h3>${rulesBox(l)}<div class="stat">이 규칙으로 내가 만든 문장</div>
      ${db[l.id].mine.map((x, i) => `<div class="wmine"><span class="en">${esc(x.en)}</span><button class="link" data-del="${l.id}|${i}">지우기</button></div>`).join('')}</div>`).join('')}
      ${btn('wCopy', '모두 복사', 1)}<div class="bp bsub">앱은 규칙만 확인해요. 더 자연스러운 말로 고치고 싶으면 복사해서 Claude 에게 보내세요.</div>`;
    on('#wQuit', home);
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const [id, i] = b.dataset.del.split('|'); db[id].mine.splice(+i, 1); save(); note(); });
    on('#wCopy', async () => {
      const t = '문법 규칙을 배우면서 제가 직접 만든 영어 문장이에요. 뜻이 통하는지 먼저 보고, 어색한 곳을 쉬운 우리말로 설명하며 고쳐 주세요.\n\n' + list.map(l => `[${l.title}]\n` + db[l.id].mine.map(x => x.en).join('\n')).join('\n\n');
      try { await navigator.clipboard.writeText(t); $('#wCopy').textContent = '복사했어요'; } catch (e) { $('#wCopy').textContent = '복사하지 못했어요'; }
    });
  }

  /* 단계 들어가기. 하던 게 있으면 이어서, more 를 주면 새로 */
  function enter(stage, more) {
    stop();
    const r = rec(), old = !more && live[L.id] && live[L.id].s[stage];
    cur = old || Object.assign({ stage, used: new Set(), trail: [], at: -1, n: 0, c: 0, run: [0, 0, 0], miss: 0, again: [], fin: false, goal: stage === 2 ? MAKE : L.mix ? 15 : TALK, page: r.dn[0] ? 0 : r.page || 0, own: [], q: 0, st: {} }, more);
    cur.ready = false; cur.showRules = cur.showReset = false;
    if (stage > 0 && stage < 4 && !cur.trail.length) pickNext();
    if (!cur.review) { r.at = stage; save(); }
    render(); root.scrollTo(0, 0);
  }
  const now = () => cur.trail[cur.at];
  const reached = () => cur.stage === 1 ? cur.run.every(x => x >= NEED) : cur.n >= cur.goal;
  function pickNext() {
    let it, opts;
    if (cur.stage === 1) { const left = [1, 2, 3].filter(r => cur.run[r - 1] < NEED); it = draw(left[Math.floor(Math.random() * left.length)] || 1, L.mode, cur.used); opts = shuffle([it.en, ...shuffle(it.wrong.filter(w => !w.soft)).slice(0, 2).map(w => w.en)]); }
    // 막혔던 문장은 두 문장 뒤에 다시. 세 번에 한 번은 앞에서 배운 과가 섞여서 진짜로 골라야 한다.
    else if (cur.again.length && (cur.again[0].at <= cur.c || cur.n + cur.again.length >= cur.goal)) it = cur.again.shift().it;
    else if (L.mix) it = draw(1 + Math.floor(Math.random() * 3), shuffle(L.of.filter(l => l.of || l.mode !== cur.lastMode))[0].mode, cur.used);
    else it = draw(shuffle([1, 2, 3, 3])[0], cur.c % 3 !== 2 || !L.old.length ? L.mode : shuffle(L.old)[0], cur.used);
    cur.lastMode = it.mode; cur.trail.push({ it, opts, st: {} });
    if (cur.trail.length > 40) cur.trail.shift();
    cur.at = cur.trail.length - 1;
  }
  /* 문장 하나를 마치거나(ok) 이미 마친 문장에서 다음으로 */
  function next(ok) {
    const x = now(); let fresh = x.fresh; x.fresh = false;
    if (!x.counted) { fresh = x.counted = true; x.ok = ok; cur.c++; if (ok) cur.n++; else { cur.miss++; cur.again.push({ it: x.it, at: cur.c + 2 }); } }
    if (reached() && (fresh || cur.at === cur.trail.length - 1)) { cur.fin = true; cur.at = cur.trail.length - 1; if (!cur.review) mark1(cur.stage); }
    else if (cur.at < cur.trail.length - 1) cur.at++; else pickNext();
    render();
  }
  const move = d => { if (cur.fin) cur.fin = false; else if (d < 0) cur.at--; else if (now().counted) return next(); else if (cur.at < cur.trail.length - 1) cur.at++; else pickNext(); render(); };

  function render() {
    stop();
    const r = rec(), s = cur.stage, sent = s > 0 && s < 4, x = sent ? now() : null, side = cur.showRules || cur.showReset;
    const body = cur.showRules ? `<div class="stat">규칙 다시 보기</div>${rulesBox(L)}${btn('wBackR', '돌아가기', 1)}`
      : cur.showReset ? `<h3 class="bh">어디를 처음부터 할까요?</h3><p class="bp bsub">내 규칙 노트에 넣은 문장은 지워지지 않아요.</p>${btn('wR1', `‘${STAGE[s]}’ 단계만`)}${btn('wR2', '이 과 전체')}${btn('wBackR', '그만두기', 1)}` : VIEW[s](x);
    const i = ORDER.indexOf(L), P = ORDER[i - 1], N = ORDER[i + 1], nm = l => (l.mix ? '' : noOf(l) + '과 ') + l.title;
    const nav = side ? '' : sent && (s !== 3 || cur.ready || cur.fin) ? `<div class="wnav"><button class="link" id="wBack" ${cur.fin || cur.at > 0 ? '' : 'disabled'}>‹ 이전 문장</button><button class="link" id="wFwd" ${cur.fin ? 'disabled' : ''}>${x.counted || cur.at < cur.trail.length - 1 ? '다음 문장' : '건너뛰기'} ›</button></div>`
      : s === 4 && !cur.review && cur.own.filter(Boolean).length < 3 ? `<div class="wnav"><button class="link" id="wQb" ${cur.q ? '' : 'disabled'}>‹ 이전 질문</button><button class="link" id="wQf" ${cur.q < 2 ? '' : 'disabled'}>다음 질문 ›</button></div>` : '';
    const past = sent ? cur.trail.map((e, k) => [e, k]).filter(([e]) => e.counted).reverse() : [];
    el.innerHTML = `<div class="bdtop"><button class="link" id="wQuit">‹ 작문</button><span>${cur.review ? '복습' : esc(L.title)}</span>${s && !side ? '<button class="link" id="wRules">규칙 보기</button>' : '<span></span>'}</div>
      ${cur.review ? '' : `<div class="wsteps">${stages(L).map(k => `<button data-s="${k}" class="${k === s ? 'on' : ''}${r.dn[k] ? ' did' : ''}">${STAGE[k]}</button>`).join('')}</div>`}
      <div class="card bcard">${body}</div>${nav}
      ${past.length && !side ? `<div class="whist"><div class="stat">지금까지 만든 문장 (누르면 다시 볼 수 있어요)</div>${past.slice(0, 12).map(([e, k]) => `<button data-j="${k}" class="${e.ok ? '' : 'x'}">${esc(e.it.en)}${e.ok ? '' : '<i>막혔던 문장</i>'}</button>`).join('')}</div>` : ''}
      ${cur.review ? '' : `<div class="wless"><button id="wPL" ${P ? '' : 'disabled'}>${P ? '‹ ' + esc(nm(P)) : ''}</button><button id="wNL" ${N ? '' : 'disabled'}>${N ? esc(nm(N)) + ' ›' : ''}</button></div>
      <button class="restart wreset" id="wReset">초기화</button>`}`;
    const again = f => () => { f(); render(); };
    on('#wQuit', () => home()); on('#wRules', again(() => { cur.showRules = true; })); on('#wBackR', again(() => { cur.showRules = cur.showReset = false; }));
    on('#wReset', () => { cur.showReset = true; cur.showRules = false; render(); root.scrollTo(0, 0); });
    on('#wR1', () => { if (live[L.id]) delete live[L.id].s[s]; r.dn[s] = false; if (!s) r.page = 0; enter(s, {}); });
    on('#wR2', () => { wipe(L); enter(stages(L)[0], {}); });
    on('#wPL', () => open(P)); on('#wNL', () => open(N));
    on('#wBack', () => move(-1)); on('#wFwd', () => move(1));
    on('#wQb', again(() => { cur.q--; cur.st = {}; })); on('#wQf', again(() => { cur.q++; cur.st = {}; }));
    on('#wAgain', () => enter(s, {}));
    on('#wWords', again(() => { x.st.words = true; }));
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => enter(+b.dataset.s));
    el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { cur.fin = false; cur.ready = true; cur.at = +b.dataset.j; render(); root.scrollTo(0, 0); });
    if ($('#wSpk')) wire($('#wSpk'), x.it.en);
    if ($('#wIn')) $('#wIn').oninput = e => { (x ? x.st : cur.st).text = e.target.value; };
    if (!side) BIND[s](x);
    keepLive();
  }
  const finish = (t, p, id, label) => `<h3 class="bh">${t}</h3><p class="bp">${p}</p><div class="actions">${cur.review ? '' : btn('wAgain', '한 번 더')}${btn(id, label, 1)}</div>`;

  const VIEW = [
    () => { const p = L.pages[cur.page], last = cur.page === L.pages.length - 1;
      return `<div class="stat">${cur.page + 1} / ${L.pages.length}</div><h3 class="bh">${esc(p.h)}</h3>${p.p.map(x => `<p class="bp">${esc(x)}</p>`).join('')}
        ${(p.ex || []).map(([k, e]) => `<div class="bex"><div class="bko">${esc(k)}</div><div class="wex">${mark(e)}</div></div>`).join('')}
        ${(p.bad || []).map(([e, w]) => `<div class="wbad"><b>✕ ${esc(e)}</b><span>${esc(w)}</span></div>`).join('')}
        ${p.ask ? `<ol class="wask">${p.ask.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
        <div class="actions">${cur.page ? btn('wPrev', '이전') : ''}${btn('wNext', last ? '규칙 확인하기' : '다음', 1)}</div>`; },
    x => { if (cur.fin) return finish('세 규칙을 다 알고 있어요', '이제 고르지 않고 직접 써 볼 차례예요.', 'wGo', '문장 만들기');
      const it = x.it, sel = x.st.sel;
      return `<div class="wbars">${cur.run.map((x, i) => `<span><i>규칙 ${i + 1}</i>${'●'.repeat(Math.min(x, NEED))}${'○'.repeat(NEED - Math.min(x, NEED))}</span>`).join('')}</div>
        ${card(it)}<div class="opts2">${x.opts.map(o => `<button class="btn big opt${sel ? o === it.en ? ' good' : o === sel ? ' wrong' : '' : ''}" data-o="${esc(o)}" ${sel ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
        ${sel ? (sel === it.en ? why(it.why) : why(it.wrong.find(w => w.en === sel).msg, label(it.wrong.find(w => w.en === sel).rule, it.mode))) + btn('wNext', '다음', 1) : '<div class="bp bsub">규칙마다 세 번 이어서 맞히면 이 단계가 끝나요.</div>'}`; },
    x => { if (cur.fin) return finish(`${cur.goal}문장을 직접 만들었어요`, '이번에는 쓰지 말고, 보자마자 입으로 말해 봐요.', 'wGo', '바로 말하기');
      const it = x.it, st = x.st, g = st.g, end = x.counted || g && (g.k !== 'rule' || st.open);
      return `<div class="stat">${cur.n} / ${cur.goal} 문장</div>${card(it)}${end ? '' : words(x)}
        <textarea id="wIn" rows="2" lang="en" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="영어로 만들어 보세요" ${end ? 'readonly' : ''}>${esc(st.text || '')}</textarea>
        ${g && g.k === 'rule' ? why(g.msg, label(g.rule, g.mode || it.mode)) : ''}
        ${!end ? !g ? btn('wChk', '확인', 1) : `<div class="actions">${btn('wOpenA', '답 보기')}${btn('wChk', '고쳐서 다시 확인', 1)}</div>`
          : (g && g.k === 'ok' ? `<div class="wok">맞아요.${g.more ? ' 뒤에 말을 더 붙인 것도 좋아요.' : ''}</div>` : g && g.k === 'word' && !x.counted ? '<div class="bp bsub">규칙에 어긋난 곳은 못 찾았어요. 낱말만 견줘 보세요.</div>' : '') + sayRow(it.en) + (g && g.k === 'rule' ? '' : why(it.why)) + (g && g.k === 'word' && !x.counted ? `<div class="actions">${btn('wNo', '달라요')}${btn('wNext', '뜻이 같아요', 1)}</div>` : btn('wNext', '다음', 1))}`; },
    x => { if (cur.fin) return cur.review ? finish('규칙이 아직 살아 있어요', '이 규칙으로 새 문장을 하나만 더 만들고 끝내요.', 'wGo', '내 문장 만들기') : L.mix ? finish('섞여 나와도 바로 나와요', `막힌 건 ${cur.miss}번이었어요. 막혔던 문장의 과는 규칙을 다시 한번 읽어 보세요.`, 'wEnd', '끝내기') : finish('이제 바로 나와요', `막힌 건 ${cur.miss}번이었어요. 마지막으로 진짜 내 얘기를 해 봐요.`, 'wGo', '내 말 만들기');
      const it = x.it;
      if (!cur.ready) return `<h3 class="bh">보자마자 소리 내어 말하세요</h3><p class="bp">카드가 나오면 ${SEC}초 안에 영어로 말해요. 단어 조합은 매번 달라져요. 막힌 문장은 잠시 뒤에 다시 나와요.</p>${btn('wReady', cur.c ? '이어서 하기' : '시작', 1)}`;
      return `<div class="stat">${cur.n} / ${cur.goal} 문장</div>${card(it)}
        ${x.st.open ? sayRow(it.en) + why(it.why) + (x.counted ? btn('wNext', '다음', 1) : `<div class="actions">${btn('wNo', '막혔어요')}${btn('wYes', '바로 나왔어요', 1)}</div>`) : `<div class="wtime"><i style="animation-duration:${SEC}s"></i></div>${btn('wOpenA', '말했어요, 답 보기', 1)}`}`; },
    () => { const need = cur.review ? 1 : 3, m = cur.own.filter(Boolean);
      if (m.length >= need) return finish(cur.review ? '복습을 마쳤어요' : '이 규칙은 이제 내 거예요', `${rec().due ? '다음 복습은 ' + rec().due.slice(5).replace('-', '월 ') + '일이에요. ' : ''}만든 문장은 내 규칙 노트에 넣어 두었어요.`, 'wEnd', '끝내기');
      const g = cur.st.g, had = cur.own[cur.q];
      return `<div class="stat">${cur.q + 1} / ${need} 문장</div><h3 class="bh">${cur.review ? '이 규칙으로 하고 싶은 말을 하나 하세요' : esc(L.own[cur.q])}</h3>
        ${had ? `<div class="wok">노트에 넣은 문장</div><div class="en">${esc(had)}</div>` : `<p class="bp bsub">정해진 답은 없어요. 머릿속으로 먼저 말해 보고 쓰세요. 아는 단어만 써도 돼요.</p>
        <textarea id="wIn" rows="3" lang="en" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="영어로 내 얘기">${esc(cur.st.text || '')}</textarea>
        ${g ? g.map(b => why(b.msg + (cur.st.open && b.fix ? ' → ' + b.fix : ''), b.rule ? label(b.rule, b.kind) : '잠깐')).join('') : ''}
        <div class="actions">${g && g.some(b => b.fix) && !cur.st.open ? btn('wOpenA', '고친 모양 보기') : ''}${btn('wChk', g ? '다시 확인' : '확인하고 넣기', 1)}</div>`}`; },
  ];
  const BIND = [
    () => { const go = n => { cur.page = n; rec().page = n; save(); render(); root.scrollTo(0, 0); };
      on('#wPrev', () => go(cur.page - 1)); on('#wNext', () => { if (cur.page < L.pages.length - 1) go(cur.page + 1); else { mark1(0); enter(1); } }); },
    x => { on('#wGo', () => enter(2)); on('#wNext', () => next());
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const it = x.it, ok = b.dataset.o === it.en; x.st.sel = b.dataset.o; x.counted = x.fresh = true; x.ok = ok; cur.c++; cur.run[it.rule - 1] = ok ? cur.run[it.rule - 1] + 1 : 0; render(); if (ok) speak(it.en); }); },
    x => { on('#wGo', () => enter(3));
      on('#wChk', () => { const t = $('#wIn').value.trim(); if (!t) return; x.st.text = t; const g = grade(x.it, t, check); if (g.k === 'rule') x.st.slip = true; x.st.g = g; render(); if (g.k === 'ok') speak(x.it.en); });
      on('#wOpenA', () => { x.st.open = true; render(); speak(x.it.en); });
      on('#wNo', () => next(false)); on('#wNext', () => next(!x.st.slip)); },
    x => { on('#wReady', () => { cur.ready = true; render(); }); on('#wEnd', () => home());
      const show = () => { x.st.open = true; render(); speak(x.it.en); };
      on('#wOpenA', show); if (cur.ready && !cur.fin && !x.st.open) timer = setTimeout(show, SEC * 1000);
      on('#wNo', () => next(false)); on('#wYes', () => next(true)); on('#wNext', () => next());
      on('#wGo', () => enter(4, cur.review ? { review: true, miss: cur.miss } : null)); },
    () => { on('#wEnd', () => home()); on('#wOpenA', () => { cur.st.open = true; render(); });
      on('#wChk', () => {
        const t = $('#wIn').value.trim(); if (!t) return; cur.st.text = t;
        const c = check(t); let g = slips(L.mode, t); if (!g.length) g = c.bad;
        if (!g.length && !c.n) g = [{ msg: '영어로 써 주세요.' }];
        if (!g.length && !usesRule(L, t, c)) g = [{ msg: L.unused }];
        if (g.length) { cur.st.g = g; cur.st.open = false; return render(); }
        const r = rec(); r.mine.push({ en: t, d: day() }); cur.own[cur.q] = t; cur.st = {};
        const left = [0, 1, 2].find(i => !cur.own[i]);
        if (cur.review) { r.step = cur.miss > 2 ? 0 : Math.min((r.step || 0) + 1, GAP.length - 1); r.due = day(GAP[r.step]); }
        else if (left == null) { r.dn[4] = true; if (!r.due) { r.step = 0; r.due = day(GAP[0]); } }
        else cur.q = left;
        save(); render();
      }); },
  ];

  root.WriteApp = {
    async init() {
      db = await root.Store.getMeta('write', null) || {}; live = await root.Store.getMeta('writeNow', null) || {}; cur = null;
      Object.values(live).forEach(o => Object.values(o.s).forEach(c => { c.used = new Set(c.used); }));
    },
    show(t) { el = document.getElementById('build'); speak = t.speak; wire = t.wireSpeaker; if (!el.hidden && el.innerHTML) return; el.hidden = false; cur ? render() : home(); },
    hide() { stop(); const x = document.getElementById('build'); if (x) x.hidden = true; },
    data: () => db,
  };
})(window);
