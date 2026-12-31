/* '작문' 챕터 화면. 규칙 → 확인 → 만들기 → 바로 말하기 → 내 말, 그리고 며칠 뒤 복습.
   기록은 meta 'write' 에 단원마다: { neg: { open 열린 단계, page, mine:[{en,d}], step 복습 단계, due } } */
(function (root) {
  'use strict';
  const { LESSONS, NEXT, GROUPS, draw, grade } = root.WriteLesson, check = root.WriteCheck;
  let L = LESSONS[0];   // 지금 하는 단원
  const STAGE = ['규칙', '확인', '만들기', '바로 말하기', '내 말'];
  const GAP = [1, 3, 7, 14, 30], NEED = 3, MAKE = 10, TALK = 10, SEC = 6;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mark = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let el = null, db = {}, speak = () => {}, wire = () => {}, cur = null, timer = 0;
  const $ = q => el.querySelector(q);
  const rec = () => db[L.id] || (db[L.id] = { open: 0, page: 0, mine: [], step: 0, due: '' });
  const save = () => root.Store.setMeta('write', db);
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const stop = () => { clearTimeout(timer); timer = 0; };
  const on = (q, f) => { const b = $(q); if (b) b.onclick = f; };
  const btn = (id, t, main) => `<button class="btn ${main ? 'primary ' : ''}big" id="${id}">${t}</button>`;
  const why = (t, h) => `<div class="why"><b>${h || '왜?'}</b>${esc(t)}</div>`;
  const sayRow = en => `<div class="actions"><div class="en grow">${esc(en)}</div><button class="btn" id="wSpk" aria-label="듣기">🔊</button></div>`;
  const HOW = { neg: '아니라고', pos: '그렇다고', ask: '물어보기', wh: '콕 집어 묻기' };
  const card = it => `<div class="wcard"><span class="who"><i>누가</i><b>${esc(it.who)}</b></span><span class="do"><i>내용</i><b>${esc(it.what)}</b></span><span class="${it.mode}"><i>어떻게</i><b>${HOW[it.mode]}</b></span></div>`;
  // 앞 단원 규칙을 어겼으면 '2과 규칙 2' 처럼 부른다
  const label = (rule, mode) => (mode !== L.mode ? LESSONS.findIndex(l => l.mode === mode) + 1 + '과 ' : '') + '규칙 ' + rule;
  const words = it => cur.words ? `<div class="bp bsub">${esc(it.whoEn)} · ${esc(it.whatEn)}</div>` : '<button class="link" id="wWords">영어 낱말 보기</button>';
  const rulesBox = l => `<div class="wrules">${(l || L).rules.map((r, i) => `<div><b>${i + 1}</b><span>${esc(r[0])}<i>${esc(r[1])}</i></span></div>`).join('')}</div>`;

  const group = i => GROUPS[i] ? `<div class="ugroup">${GROUPS[i]}</div>` : '';
  const due = l => { const r = db[l.id]; return !!(r && r.due && r.due <= day()); };
  function home() {
    stop(); cur = null;
    const st = l => { const r = db[l.id]; return !r ? '시작' : r.open > 4 ? (due(l) ? '오늘 복습' : '끝냄') : STAGE[r.open] + ' 단계'; };
    el.innerHTML = `<div class="bdhead"><h2>작문</h2><p>규칙을 익혀서 아는 단어로 바로 문장 만들기</p></div>
      ${LESSONS.map((l, i) => due(l) ? `<div class="card bcard"><div class="bp"><b>${esc(l.title)}</b> 규칙이 아직 바로 나오는지 볼 때예요.</div><button class="btn primary big" data-rev="${i}">복습하기</button></div>` : '').join('')}
      <div class="units">${LESSONS.map((l, i) => `${group(i)}<button class="unit" data-l="${i}"><span class="no">${i + 1}</span><span class="ut"><b>${esc(l.title)}</b><i>${esc(l.goal)}</i></span><span class="us">${st(l)}</span></button>`).join('')}
      ${NEXT.map(([t, g], i) => `${group(LESSONS.length + i)}<button class="unit" disabled><span class="no">${LESSONS.length + i + 1}</span><span class="ut"><b>${esc(t)}</b><i>${esc(g)}</i></span><span class="us">준비 중</span></button>`).join('')}</div>
      ${LESSONS.some(l => db[l.id] && db[l.id].mine.length) ? btn('wNote', '내 규칙 노트') : ''}`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { L = LESSONS[+b.dataset.l]; enter(Math.min(rec().open, 4)); });
    el.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => { L = LESSONS[+b.dataset.rev]; enter(3); cur.review = true; cur.goal = 6; render(); });
    on('#wNote', note);
  }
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
  function enter(stage) {
    stop();
    cur = { stage, used: new Set(), hist: [], n: 0, run: [0, 0, 0], miss: 0, again: [], st: {}, goal: stage === 2 ? MAKE : TALK, page: stage === 0 && rec().open === 0 ? rec().page || 0 : 0 };
    if (stage > 0 && stage < 4) pickNext();
    render(); root.scrollTo(0, 0);
  }
  function unlock(n) { const r = rec(); if (r.open < n) r.open = n; save(); }
  function pickNext() {
    cur.st = {}; cur.words = false;
    if (cur.stage === 1) { const left = [1, 2, 3].filter(r => cur.run[r - 1] < NEED); cur.it = draw(left[Math.floor(Math.random() * left.length)] || 1, L.mode, cur.used); cur.opts = shuffle([cur.it.en, ...shuffle(cur.it.wrong.filter(w => !w.soft)).slice(0, 2).map(w => w.en)]); return; }
    // 막혔던 문장은 두 문장 뒤에 다시. 세 번에 한 번은 앞에서 배운 말(그렇다고·아니라고)이 섞여서 진짜로 골라야 한다.
    if (cur.again.length && (cur.again[0].at <= cur.hist.length || cur.n + cur.again.length >= cur.goal)) { cur.it = cur.again.shift().it; return; }
    const i = cur.hist.length; cur.it = draw(shuffle([1, 2, 3, 3])[0], i % 3 !== 2 || !L.old.length ? L.mode : shuffle(L.old)[0], cur.used);
  }
  function done(ok, it) {
    cur.hist.unshift([ok, it.en]);
    if (ok) cur.n++; else { cur.miss++; cur.again.push({ it, at: cur.hist.length + 2 }); }
  }

  function render() {
    stop();
    const r = rec(), s = cur.stage, body = cur.showRules ? `<div class="stat">규칙 다시 보기</div>${rulesBox()}${btn('wBackR', '돌아가기', 1)}` : VIEW[s]();
    el.innerHTML = `<div class="bdtop"><button class="link" id="wQuit">‹ 작문</button><span>${cur.review ? '복습' : esc(L.title)}</span>${s && !cur.showRules ? '<button class="link" id="wRules">규칙 보기</button>' : '<span></span>'}</div>
      ${cur.review ? '' : `<div class="wsteps">${STAGE.map((t, i) => `<button data-s="${i}" class="${i === s ? 'on' : ''}" ${i > r.open ? 'disabled' : ''}>${t}</button>`).join('')}</div>`}
      <div class="card bcard">${body}</div>
      ${cur.hist.length && !cur.showRules ? `<div class="whist"><div class="stat">지금까지 만든 문장</div>${cur.hist.slice(0, 12).map(([ok, en]) => `<div class="${ok ? '' : 'x'}">${esc(en)}${ok ? '' : '<i>막혔던 문장</i>'}</div>`).join('')}</div>` : ''}`;
    on('#wQuit', home); on('#wRules', () => { cur.showRules = true; render(); }); on('#wBackR', () => { cur.showRules = false; render(); });
    on('#wWords', () => { const t = $('#wIn'); if (t) cur.st.text = t.value; cur.words = true; render(); });
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => enter(+b.dataset.s));
    if ($('#wSpk')) wire($('#wSpk'), cur.it.en);
    if (!cur.showRules) BIND[s]();
  }
  const finish = (t, p, id, label) => `<h3 class="bh">${t}</h3><p class="bp">${p}</p>${btn(id, label, 1)}`;

  const VIEW = [
    () => { const p = L.pages[cur.page], last = cur.page === L.pages.length - 1;
      return `<div class="stat">${cur.page + 1} / ${L.pages.length}</div><h3 class="bh">${esc(p.h)}</h3>${p.p.map(x => `<p class="bp">${esc(x)}</p>`).join('')}
        ${(p.ex || []).map(([k, e]) => `<div class="bex"><div class="bko">${esc(k)}</div><div class="wex">${mark(e)}</div></div>`).join('')}
        ${(p.bad || []).map(([e, w]) => `<div class="wbad"><b>✕ ${esc(e)}</b><span>${esc(w)}</span></div>`).join('')}
        ${p.ask ? `<ol class="wask">${p.ask.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
        <div class="actions">${cur.page ? btn('wPrev', '이전') : ''}${btn('wNext', last ? '규칙 확인하기' : '다음', 1)}</div>`; },
    () => { if (!cur.st.sel && cur.run.every(x => x >= NEED)) return finish('세 규칙을 다 알고 있어요', '이제 고르지 않고 직접 써 볼 차례예요.', 'wGo', '문장 만들기');
      const it = cur.it, sel = cur.st.sel;
      return `<div class="wbars">${cur.run.map((x, i) => `<span><i>규칙 ${i + 1}</i>${'●'.repeat(Math.min(x, NEED))}${'○'.repeat(NEED - Math.min(x, NEED))}</span>`).join('')}</div>
        ${card(it)}<div class="opts2">${cur.opts.map(o => `<button class="btn big opt${sel ? o === it.en ? ' good' : o === sel ? ' wrong' : '' : ''}" data-o="${esc(o)}" ${sel ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
        ${sel ? (sel === it.en ? why(it.why) : why(it.wrong.find(w => w.en === sel).msg, label(it.wrong.find(w => w.en === sel).rule, it.mode))) + btn('wNext', '다음', 1) : '<div class="bp bsub">규칙마다 세 번 이어서 맞히면 다음 단계로 가요.</div>'}`; },
    () => { if (cur.n >= cur.goal) return finish(`${cur.goal}문장을 직접 만들었어요`, '이번에는 쓰지 말고, 보자마자 입으로 말해 봐요.', 'wGo', '바로 말하기');
      const it = cur.it, g = cur.st.g, end = g && (g.k !== 'rule' || cur.st.open);
      return `<div class="stat">${cur.n} / ${cur.goal} 문장</div>${card(it)}${end ? '' : words(it)}
        <textarea id="wIn" rows="2" lang="en" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="영어로 만들어 보세요" ${end ? 'readonly' : ''}>${esc(cur.st.text || '')}</textarea>
        ${g && g.k === 'rule' ? why(g.msg, label(g.rule, it.mode)) : ''}
        ${!g ? btn('wChk', '확인', 1) : g.k === 'rule' && !end ? `<div class="actions">${btn('wOpenA', '답 보기')}${btn('wChk', '고쳐서 다시 확인', 1)}</div>`
          : (g.k === 'ok' ? `<div class="wok">맞아요.${g.more ? ' 뒤에 말을 더 붙인 것도 좋아요.' : ''}</div>` : g.k === 'word' ? '<div class="bp bsub">규칙에 어긋난 곳은 못 찾았어요. 낱말만 견줘 보세요.</div>' : '') + sayRow(it.en) + (g.k === 'rule' ? '' : why(it.why)) + (g.k === 'word' ? `<div class="actions">${btn('wNo', '달라요')}${btn('wNext', '뜻이 같아요', 1)}</div>` : btn('wNext', '다음', 1))}`; },
    () => { if (cur.n >= cur.goal) return cur.review ? finish('규칙이 아직 살아 있어요', '이 규칙으로 새 문장을 하나만 더 만들고 끝내요.', 'wGo', '내 문장 만들기') : finish('이제 바로 나와요', `막힌 건 ${cur.miss}번이었어요. 마지막으로 진짜 내 얘기를 해 봐요.`, 'wGo', '내 말 만들기');
      const it = cur.it;
      if (!cur.ready) return `<h3 class="bh">보자마자 소리 내어 말하세요</h3><p class="bp">카드가 나오면 ${SEC}초 안에 영어로 말해요. 단어 조합은 매번 달라져요. 막힌 문장은 잠시 뒤에 다시 나와요.</p>${btn('wReady', '시작', 1)}`;
      return `<div class="stat">${cur.n} / ${cur.goal} 문장</div>${card(it)}
        ${cur.st.open ? sayRow(it.en) + why(it.why) + `<div class="actions">${btn('wNo', '막혔어요')}${btn('wYes', '바로 나왔어요', 1)}</div>` : `<div class="wtime"><i style="animation-duration:${SEC}s"></i></div>${btn('wOpenA', '말했어요, 답 보기', 1)}`}`; },
    () => { const m = cur.new || (cur.new = []), need = cur.review ? 1 : 3;
      if (m.length >= need) return finish(cur.review ? '복습을 마쳤어요' : '이 규칙은 이제 내 거예요', `${rec().due ? '다음 복습은 ' + rec().due.slice(5).replace('-', '월 ') + '일이에요. ' : ''}만든 문장은 내 규칙 노트에 넣어 두었어요.`, 'wEnd', '끝내기');
      const g = cur.st.g;
      return `<div class="stat">${m.length + 1} / ${need} 문장</div><h3 class="bh">${cur.review ? '이 규칙으로 하고 싶은 말을 하나 하세요' : esc(L.own[m.length])}</h3>
        <p class="bp bsub">정해진 답은 없어요. 머릿속으로 먼저 말해 보고 쓰세요. 아는 단어만 써도 돼요.</p>
        <textarea id="wIn" rows="3" lang="en" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="영어로 내 얘기">${esc(cur.st.text || '')}</textarea>
        ${g ? g.map(b => why(b.msg + (cur.st.open && b.fix ? ' → ' + b.fix : ''), b.rule ? label(b.rule, b.kind) : '잠깐')).join('') : ''}
        <div class="actions">${g && g.some(b => b.fix) && !cur.st.open ? btn('wOpenA', '고친 모양 보기') : ''}${btn('wChk', g ? '다시 확인' : '확인하고 넣기', 1)}</div>`; },
  ];
  const typed = () => { cur.st.text = $('#wIn').value.trim(); return cur.st.text; };
  const BIND = [
    () => { const go = n => { cur.page = n; rec().page = n; save(); render(); root.scrollTo(0, 0); };
      on('#wPrev', () => go(cur.page - 1)); on('#wNext', () => { if (cur.page < L.pages.length - 1) go(cur.page + 1); else { unlock(1); enter(1); } }); },
    () => { on('#wGo', () => enter(2)); on('#wNext', () => { pickNext(); render(); });
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const it = cur.it, ok = b.dataset.o === it.en; cur.st.sel = b.dataset.o; cur.run[it.rule - 1] = ok ? cur.run[it.rule - 1] + 1 : 0; cur.hist.unshift([ok, it.en]); if (cur.run.every(x => x >= NEED)) unlock(2); render(); if (ok) speak(it.en); }); },
    () => { on('#wGo', () => enter(3));
      on('#wChk', () => { if (!typed()) return; const g = grade(cur.it, cur.st.text, check); if (g.k === 'rule') cur.st.slip = true; cur.st.g = g; render(); if (g.k === 'ok') speak(cur.it.en); });
      on('#wOpenA', () => { typed(); cur.st.open = true; render(); speak(cur.it.en); });
      const nx = ok => { done(ok, cur.it); if (cur.n >= cur.goal) unlock(3); else pickNext(); render(); };
      on('#wNo', () => nx(false)); on('#wNext', () => nx(!cur.st.slip)); },
    () => { on('#wReady', () => { cur.ready = true; render(); });
      const open = () => { cur.st.open = true; render(); speak(cur.it.en); };
      on('#wOpenA', open); if (cur.ready && !cur.st.open && cur.n < cur.goal) timer = setTimeout(open, SEC * 1000);
      const nx = ok => { done(ok, cur.it); if (cur.n >= cur.goal) { if (!cur.review) unlock(4); } else pickNext(); render(); };
      on('#wNo', () => nx(false)); on('#wYes', () => nx(true));
      on('#wGo', () => { const rv = cur.review, ms = cur.miss; enter(4); cur.review = rv; cur.miss = ms; render(); }); },
    () => { on('#wEnd', home); on('#wOpenA', () => { typed(); cur.st.open = true; render(); });
      on('#wChk', () => {
        const t = typed(); if (!t) return;
        const c = check(t); let g = c.bad;
        if (!g.length && !c.n) g = [{ msg: '영어로 써 주세요.' }];
        if (!g.length && !c[L.used]) g = [{ msg: L.unused }];
        if (g.length) { cur.st.g = g; cur.st.open = false; return render(); }
        const r = rec(); r.mine.push({ en: t, d: day() }); cur.new.push(t); cur.st = {};
        if (cur.new.length >= (cur.review ? 1 : 3)) {
          r.open = 5;
          if (cur.review) { r.step = cur.miss > 2 ? 0 : Math.min((r.step || 0) + 1, GAP.length - 1); r.due = day(GAP[r.step]); }
          else if (!r.due) { r.step = 0; r.due = day(GAP[0]); }
        }
        save(); render();
      }); },
  ];

  root.WriteApp = {
    async init() { db = await root.Store.getMeta('write', null) || {}; cur = null; },
    show(t) { el = document.getElementById('build'); speak = t.speak; wire = t.wireSpeaker; if (!el.hidden && el.innerHTML) return; el.hidden = false; cur ? render() : home(); },
    hide() { stop(); const x = document.getElementById('build'); if (x) x.hidden = true; },
    data: () => db,
  };
})(window);
