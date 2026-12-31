/* 구동사 '원리 한 줄' — 정답을 본 뒤 아래에 작게 보여 준다. 
   외우기 쉽게 잡은 그림이지 어원 설명이 아니다. 위에서부터 먼저 맞는 규칙을 쓴다.
   뜻이 여러 개인 표현은 뜻마다 규칙을 따로 둔다. 새 문장이 안 맞으면 아무것도 안 보인다. */
(function (root) {
  'use strict';
  const RULES = [
    // ── off = 떨어짐(분리) ──
    [/\b(make|made) (money )?off of\b/i, 'off of = ~에서 떼어 냄 → ~로 돈을 벌다'],
    [/\bmade off\b/i, 'off = 떨어짐 → 자리에서 급히 떨어져 나가다 = 도망가다'],
    [/\bget off work\b/i, 'off = 떨어짐 → 일에서 떨어져 나오다 = 퇴근하다'],
    [/\bgot off (with|without)\b/i, 'off = 떨어짐 → 큰 벌에서 벗어나다 = 가볍게 넘어가다'],
    [/\b(get|got) .*\boff\b/i, 'off = 떨어짐 → 그 기간을 일에서 떼어 받다 = 휴가를 얻다'],
    [/\btake .*(boots|hat|scarf) off\b/i, 'off = 떨어짐 → 몸에서 떼어 내다 = 벗다'],
    [/\btake .*(week|days?|monday)\b.* ?off\b/i, 'off = 떨어짐 → 그 기간을 일에서 떼어 내다 = 쉬다'],
    [/\btakes off\b/i, 'off = 떨어짐 → 비행기가 땅에서 뜨듯 = 확 잘되다'],
    [/\btook off\b/i, 'off = 떨어짐 → 있던 곳에서 떨어져 나가다 = 자리를 뜨다'],
    // ── out = 밖으로 ──
    [/\bmade? .* out to be\b/i, 'make A out to be B = A를 B인 것처럼 그려 내다'],
    [/\bmade out that\b/i, 'make out that ~ = ~라고 꾸며 내보이다 = ~인 척하다'],
    [/\bmade out (on|in)\b/i, 'make out = 키스하다. 원리로 풀기보다 통째로 외우는 표현이에요'],
    [/\bmake out (what|the)\b/i, 'out = 밖으로 → 흐릿한 것에서 뜻을 꺼내다 = 알아듣다'],
    [/\btakeout\b/i, 'out = 밖으로 → 식당 밖으로 가져가는 음식 = 포장 음식'],
    [/\btook .*\bout for\b/i, 'out = 밖으로 → 사람을 밖으로 데리고 나가다. for 뒤에는 목적'],
    [/\btook .*\bout from\b/i, 'out = 밖으로 → 계좌·기계에서 꺼내다 = 돈을 뽑다'],
    [/\btake out the\b.*\bbox/i, 'out = 밖으로 → 집 밖으로 내놓다 = 갖다 버리다'],
    [/\btook out\b/i, 'out = 밖으로 → 판 밖으로 치워 버리다 = 해치우다'],
    [/\bworking out\b/i, 'out = 밖으로 → 답이 밖으로 나올 때까지 풀다 = 조율하다'],
    [/\bwork out\b/i, 'out = 밖으로 → 결과가 잘 나오다 = 잘 풀리다'],
    // ── over = 넘어서 ──
    [/\bget .*\bover with\b/i, 'over = 끝난 → 끝난 상태로 만들어 버리다 = 얼른 해치우다'],
    [/\bcan't get over (this|how)\b/i, 'over = 넘어서 → 놀라움을 못 넘어가다 = 믿기지 않는다'],
    [/\b(get|getting|gotten) over\b.*\b(cold|flu)\b/i, 'over = 넘어서 → 병을 넘어가다 = 낫다'],
    [/\b(get|getting|gotten) over\b/i, 'over = 넘어서 → 힘든 일을 넘어가다 = 극복하다'],
    [/\btake over\b/i, 'over = 넘어서 → 하던 일이 내 쪽으로 넘어오다 = 대신 맡다'],
    [/\btook over\b/i, 'over = 넘어서 → 주도권이 넘어오다 = 인수하다, 장악하다'],
    // ── up = 위로 · 끝까지 채움 ──
    [/\bma[dk]e it up to\b/i, 'up = 채움 → 미안한 만큼 채워 주다 = 만회하다'],
    [/\b(make|made) up (my|your) mind\b/i, 'up = 끝까지 → 마음을 끝까지 짓다 = 마음을 정하다'],
    [/\bmade up of\b/i, 'up = 채움 → ~로 채워져 있다 = ~로 이루어지다'],
    [/\bmakes up most\b/i, 'up = 채움 → 대부분을 채우다 = 대부분을 차지하다'],
    [/\bmade up (an excuse|a story)\b/i, 'make up = 없던 것을 만들어 내다 = 지어내다'],
    [/\bmade up (with|over|after)\b/i, 'up = 채움 → 벌어진 사이를 메우다 = 화해하다'],
    [/\b(make|made) up\b/i, 'up = 채움 → 모자란 만큼 채우다 = 메우다, 만회하다'],
    [/\btak(e|ing) it up with\b/i, 'up = 위로 → 문제를 들어 올려 상대에게 꺼내다 = 따지다'],
    [/\btakes up\b/i, 'up = 채움 → 시간·공간을 채워 버리다 = 차지하다, 잡아먹다'],
    [/\btook up\b/i, 'up = 위로 → 내민 것을 집어 들다 = 받아들이다'],
    [/\btake up\b/i, 'up = 위로 → 새로 집어 들다 = (취미를) 시작하다'],
    [/\bcoming up\b/i, 'up = 위로 → 눈앞으로 올라오다 = 다가오다'],
    [/\b(come|came) up\b/i, 'up = 위로 → 수면 위로 올라오다 = 언급되다, 생기다'],
    [/\bbreaking up\b/i, 'break up = 조각나다 → 소리가 조각조각 = 끊기다'],
    [/\b(break|broke) up the\b/i, 'break up = 조각나다 → 뭉친 것을 갈라놓다 = 해산시키다, 말리다'],
    [/\bbreak up\b/i, 'break up = 조각나다 → 사이가 갈라지다 = 헤어지다'],
    [/\bpicked\b.*\bup from\b.*\blibrary\b|\bpicked up the students\b/i, 'up = 위로 → 차에 올려 태우다 = 데려오다'],
    [/\bpicked up\b/i, 'up = 위로 → 집어 올리다 = 줍다'],
    // ── down = 아래로 · 바닥까지 ──
    [/\bget down to\b/i, 'down = 아래로 → 일 앞에 내려앉다 = 본격적으로 시작하다. to 뒤에는 명사나 -ing'],
    [/\b(get|getting) (you|me) down\b/i, 'down = 아래로 → 기분을 끌어내리다 = 우울하게 하다'],
    [/\b(get|got) .*\bdown\b|\btake down (everyone|the (address|email))/i, 'down = 아래로 → 말을 종이 위로 내려놓다 = 받아 적다'],
    [/\btook down\b/i, 'down = 아래로 → 서 있는 것을 끌어내리다 = 허물다'],
    [/\bbreak (it )?down\b/i, 'break down = 잘게 부수다 → 덩어리를 조각내다 = 나눠서 설명하다'],
    [/\b(car|laptop)\b.*\bbroke down\b/i, 'down = 아래로 → 기계가 주저앉다 = 고장 나다'],
    [/\bbroke down\b/i, 'down = 아래로 → 마음이 주저앉다 = 울음을 터뜨리다, 무너지다'],
    [/\blet down\b/i, 'down = 아래로 → 기대를 떨어뜨리다 = 실망시키다'],
    // ── through = 통과 ──
    [/\bget through to\b|\bcouldn't get through\b/i, 'through = 통과 → 전화가 저쪽까지 뚫고 가다 = 연결되다'],
    [/\b(get|got) through\b.*\b(list|emails)\b/i, 'through = 통과 → 쌓인 일을 끝까지 뚫고 나가다 = 다 처리하다'],
    [/\bget through\b/i, 'through = 통과 → 힘든 시간을 뚫고 나가다 = 버티다, 이겨 내다'],
    [/\b(take|took) .*\bthrough\b/i, 'through = 통과 → 처음부터 끝까지 데리고 지나가다 = 차근차근 설명하다'],
    // ── by · behind · at · along ──
    [/\bget by\b/i, 'by = 옆을 지나 → 걸리지 않고 지나가다 = 그럭저럭 해 나가다'],
    [/\bgetting behind\b/i, 'behind = 뒤에 → 남보다, 날짜보다 뒤에 있다 = 밀리다, 뒤처지다'],
    [/\b(get|got) behind\b/i, 'behind = 뒤에 → 뒤에 서서 받쳐 주다 = 지지하다'],
    [/\bgetting at\b/i, 'at = 콕 집은 점 → 그 점에 다가가다 = ~를 말하려는 것이다'],
    [/\bget along\b/i, 'along = 나란히 → 옆에서 같이 가다 = 사이좋게 지내다'],
    // ── in = 안으로 ──
    [/\btaken in\b/i, 'in = 안으로 → 꾐 안으로 끌려 들어가다 = 속다'],
    [/\btake in the sights\b/i, 'in = 안으로 → 풍경을 눈 안에 담다 = 구경하다'],
    [/\btake in\b/i, 'in = 안으로 → 머릿속에 들이다 = 이해하다, 받아들이다'],
    [/\btook me in\b/i, 'in = 안으로 → 사람을 집 안에 들이다 = 머물게 해 주다'],
    // ── away · after · across · apart · back · into ──
    [/\bmake away with\b/i, 'away = 멀리 → 멀리 치워 버리다 = 없애다, 처치하다. 흔히 쓰는 말은 get rid of'],
    [/\bmade away with\b/i, 'away = 멀리 → 손에 쥔 채(with) 멀리 가다 = 훔쳐 달아나다'],
    [/\bmade away\b/i, 'away = 멀리 → 멀리 가 버리다 = 도망가다. 흔히 쓰는 말은 got away'],
    [/\btakes? after\b/i, 'after = 뒤따라 → 앞사람의 모습을 뒤따라 가지다 = 닮다'],
    [/\b(come|comes|came) across as\b/i, 'across = 가로질러 → 내 모습이 상대에게 건너가다 = ~한 인상을 주다'],
    [/\b(come|came) across\b/i, 'across = 가로질러 → 지나가다 길이 겹치다 = 우연히 발견하다'],
    [/\b(take|took) .*\bapart\b.*\bmicrowave|\bmicrowave apart\b/i, 'apart = 따로따로 → 조각조각 떼어 놓다 = 분해하다'],
    [/\b(take|took) .*\bapart\b/i, 'apart = 따로따로 → 상대를 조각내 버리다 = 완전히 이기다'],
    [/\b(get|got) back to (packing|planning|class)\b/i, 'back = 되돌아 → 하던 것으로 돌아가다 = 다시 하다'],
    [/\bget back to\b/i, 'back = 되돌아 → 답을 들고 그 사람에게 돌아가다 = 나중에 답을 주다'],
    [/\bran into\b/i, 'into = 안으로 → 가다가 쿵 부딪히다 = 우연히 마주치다'],
    // ── on = 붙음 · to = 닿는 곳 ──
    [/\bworking on\b/i, 'on = 붙음 → 그 일에 달라붙어 있다 = ~를 하는 중이다, 나아지게 애쓰다'],
    [/\btook on (a|my) (new look|scary look|worried tone)\b/i, 'on = 붙음 → 새 모습이 겉에 붙다 = (모습·분위기를) 띠다'],
    [/\btook on (my brother|the teachers)\b/i, 'on = 붙음 → 상대에게 달라붙다 = 겨루다'],
    [/\btook on\b/i, 'on = 붙음 → 사람을 우리 쪽에 붙이다 = 채용하다'],
    [/\btake on\b/i, 'on = 붙음 → 짐을 내 몸에 얹다 = 떠맡다'],
    [/\btook to\b.*(\w+ing)\b/i, 'to = 닿는 곳 → 그쪽으로 마음과 몸이 가다 = ~하는 버릇이 들다'],
    [/\btook to\b/i, 'to = 닿는 곳 → 마음이 그 사람에게 가 닿다 = 좋아하게 되다'],
    // ── 한 덩어리로 외울 것 ──
    [/\bmake too much of\b/i, 'make A of B = B로 A를 만들다 → 별일 아닌 것으로 큰일을 만들다 = 너무 신경 쓰다'],
    [/\bmake of\b/i, 'make A of B = B로 A를 만들다 → 그걸 보고 어떤 생각을 만드나 = 어떻게 생각하다'],
    [/\bmake something of\b/i, 'make A of B = B로 A를 만들다 → 내 인생으로 뭔가를 만들다 = 성공하다'],
    [/\bget rid of\b/i, 'rid = 없어진 상태 → 없어진 상태로 만들다 = 버리다, 없애다'],
  ];
  // 업무 회화에 자주 나오는 덩어리 표현 (직접 추가한 문장에도 쓴다)
  const WORK = [
    [/\bcatch(ing)? up on\b|\bcaught up on\b/i, 'up = 끝까지 채움 → 밀린 만큼 따라잡다 = 밀린 것을 하다. on 뒤에 밀린 것'],
    [/\bcatch up\b/i, 'up = 끝까지 채움 → 못 본 사이를 따라잡다 = 밀린 얘기를 나누다'],
    [/\bup to speed\b/i, 'up to = ~까지 위로 → 남들 속도까지 끌어올리다 = 최신 상황을 알려 주다'],
    [/\bfollow(ed|ing)? up\b/i, 'up = 끝까지 → 끝까지 뒤따라가다 = 그 뒤 상황을 챙기다'],
    [/\bwrap(ping)? up\b/i, 'up = 끝까지 → 끝까지 싸서 덮다 = 마무리하다'],
    [/\bcom(e|ing) up with\b/i, 'up = 위로 → 머릿속에서 길어 올리다 = (생각을) 떠올리다'],
    [/\b(came|come) up\b/i, 'up = 위로 → 갑자기 수면 위로 올라오다 = 일이 생기다'],
    [/\bsync(ing)? up\b/i, 'up = 끝까지 → 서로 끝까지 맞추다 = 진행 상황을 맞춰 보다'],
    [/\b(write|wrote) up\b/i, 'up = 끝까지 → 끝까지 써서 완성하다 = 문서로 작성하다'],
    [/\bpick(ing)? up my\b|\bpick(ing)? up some\b/i, 'up = 위로 → 집어 들고 오다 = 찾아오다, 사 오다'],
    [/\bstay(ed|ing)? up\b/i, 'up = 위로 → 눕지 않고 서 있다 = 안 자고 깨어 있다'],
    [/\bclean up\b/i, 'up = 끝까지 → 끝까지 깨끗이 하다 = 싹 치우다'],
    [/\b(use|used|using) up\b/i, 'up = 끝까지 → 바닥날 때까지 쓰다 = 다 써 버리다'],
    [/\b(run|ran|running) into\b/i, 'into = 안으로 → 가다가 쿵 부딪히다 = 문제를 만나다'],
    [/\blook into\b/i, 'into = 안으로 → 속까지 들여다보다 = 자세히 알아보다'],
    [/\bbreak into\b/i, 'into = 안으로 → 벽을 깨고 안으로 들어가다 = 새 분야에 진출하다'],
    [/\bgot (you )?into\b/i, 'into = 안으로 → 그 세계 안으로 들어가다 = 시작하게 되다, 빠져들다'],
    [/\bmove in with\b/i, 'in = 안으로 → 짐을 안으로 들이다 = 들어가 같이 살다'],
    [/\bsqueeze .*\bin\b/i, 'in = 안으로 → 빈틈 안으로 짜서 넣다 = 겨우 시간을 내다'],
    [/\bfill .*\bin on\b/i, 'in = 안으로 → 빈칸을 채워 넣다 = 모르는 부분을 알려 주다'],
    [/\bpencil in\b/i, 'in = 안으로 → 연필로 적어 넣다 = 일단 잠정으로 잡아 두다'],
    [/\bjump(ed)? in\b/i, 'in = 안으로 → 대화 안으로 뛰어들다 = 끼어들다'],
    [/\bchecking in\b/i, 'in = 안으로 → 안을 한번 들여다보다 = 잘되는지 확인하다'],
    [/\bloop(ed)? .*\bin\b/i, 'in = 안으로 → 고리 안에 넣다 = 소식을 같이 받게 하다'],
    [/\bwalk .*\bthrough\b/i, 'through = 통과 → 처음부터 끝까지 같이 걸어가다 = 차근차근 설명하다'],
    [/\breach(ed)? out\b/i, 'out = 밖으로 → 손을 밖으로 뻗다 = 먼저 연락하다'],
    [/\bhelp(ed)? .*\bout\b/i, 'out = 밖으로 → 곤란한 데서 꺼내 주다 = 도와주다'],
    [/\b(run|running|ran) out of\b/i, 'out = 밖으로 → 다 빠져나가다 = 떨어지다, 바닥나다'],
    [/\biron out\b/i, 'out = 밖으로 → 다리미로 주름을 빼내다 = 의견 차이를 풀다'],
    [/\bblocked out\b/i, 'out = 밖으로 → 달력에서 따로 떼어 막아 두다 = 시간을 비워 두다'],
    [/\blaid off\b/i, 'off = 떨어짐 → 회사에서 떨어져 나오다 = 정리해고되다'],
    [/\boff (your|my|his|her) plate\b/i, 'off = 떨어짐 → 내 접시에서 덜어 내다 = 일을 덜어 주다'],
    [/\btake .*\boff\b|\btime off\b/i, 'off = 떨어짐 → 그 시간을 일에서 떼어 내다 = 쉬다'],
    [/\bdrop(ped)? off\b/i, 'off = 떨어짐 → 가는 길에 떼어 놓다 = 내려 주다, 맡기다'],
    [/\bjump off\b/i, 'off = 떨어짐 → 통화에서 떨어져 나오다 = 먼저 나가다'],
    [/\brun(ning)? over\b/i, 'over = 넘어서 → 정한 시간을 넘어가다 = 길어지다'],
    [/\bget(ting)? over\b/i, 'over = 넘어서 → 아픈 것을 넘어가다 = 낫다'],
    [/\b(go|look|went) over\b/i, 'over = 넘어서 → 위에서부터 죽 훑어 넘기다 = 검토하다'],
    [/\bhand over\b/i, 'over = 넘어서 → 손에서 저쪽으로 넘기다 = 인계하다'],
    [/\bpush .*\bback\b/i, 'back = 뒤로 → 날짜를 뒤로 밀다 = 미루다'],
    [/\b(get|got) back to (you|me|him|her)\b/i, 'back = 되돌아 → 답을 들고 그 사람에게 돌아가다 = 나중에 답을 주다'],
    [/\bcut down\b/i, 'down = 아래로 → 잘라서 낮추다 = 줄이다'],
    [/\bcom(e|ing) down with\b/i, 'down = 아래로 → 병을 안고 드러눕다 = (감기 등에) 걸리다'],
    [/\bmove on to\b/i, 'on = 계속 → 멈추지 않고 다음으로 가다 = 넘어가다'],
    [/(?<!your )\bt(ake|ook) on\b/i, 'on = 붙음 → 짐을 내 몸에 얹다 = 맡다'],
    [/\b(put|puts) .*\bon hold\b/i, 'on = 붙음 → 대기 상태에 붙여 두다 = 보류하다'],
    [/(?<!your )\bwork(ing)? on\b/i, 'on = 붙음 → 그 일에 달라붙어 있다 = ~를 하는 중이다'],
    [/\bswing by\b/i, 'by = 옆을 지나 → 지나는 길에 휙 가다 = 잠깐 들르다'],
    [/\bbehind schedule\b/i, 'behind = 뒤에 → 일정보다 뒤에 있다 = 늦어지다'],
  ];
  function of(rec) {
    if (!rec) return '';
    const en = String(rec.en).replace(/[’‘]/g, "'");
    const hit = (rec.deck === '구동사' ? RULES : WORK).find(r => r[0].test(en));
    return hit ? hit[1] : '';
  }
  // 원리의 중심 낱말 (off · out · up …). '같은 원리 다른 말'에서 쓴다
  function core(rec) {
    const m = of(rec).split(' = ')[0].match(/\b(off|out|over|up|down|through|by|behind|at|along|into|in|away|after|across|apart|back|on)\b/);
    return m ? m[1] : '';
  }
  const API = { RULES, WORK, of, core };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Principles = API;
})(typeof window !== 'undefined' ? window : globalThis);
