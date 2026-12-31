/* '같은 원리 다른 말'과 '비슷한 말 비교' 자료. 예문은 전부 새로 쓴 것이고 저장 문장이 아니다(기록·채점과 무관).
   FAMILY: 원리 낱말마다 저장 문장에 없는 표현을 만들어 보게 한다. [한국어, 써야 할 말, 영어, 풀이]
   PAIRS : 한 군데만 다르고 뜻이 갈리는 두 문장. re 에 맞는 문장 아래에 보인다. */
(function (root) {
  'use strict';
  const FAMILY = {
    off: [
      ['회의를 취소해야 할 것 같아요.', 'call + off', 'I think we have to call off the meeting.', 'off = 떨어짐 → 일정에서 떼어 버리다 = 취소하다'],
      ['저는 대출을 다 갚았어요.', 'pay + off', 'I paid off my loan.', 'off = 떨어짐 → 돈을 내고 빚에서 떨어지다 = 다 갚다'],
      ['불 좀 꺼 주실래요?', 'turn + off', 'Can you turn off the lights?', 'off = 떨어짐 → 전기를 끊어 놓다 = 끄다'],
    ],
    out: [
      ['저도 방금 알게 됐어요.', 'find + out', 'I just found out about it.', 'out = 밖으로 → 숨어 있던 게 밖으로 나오다 = 알게 되다'],
      ['제가 방법을 찾아볼게요.', 'figure + out', "I'll figure it out.", 'out = 밖으로 → 생각해서 답을 꺼내다 = 알아내다'],
      ['표가 다 팔렸어요.', 'sold + out', 'The tickets are sold out.', 'out = 밖으로 → 팔려서 다 나가다 = 매진되다'],
    ],
    over: [
      ['처음부터 다시 해요.', 'start + over', "Let's start over.", 'over = 넘어서 → 한 바퀴 넘겨 처음으로 = 다시 시작하다'],
      ['한번 생각해 볼게요.', 'think + over', 'Let me think it over.', 'over = 넘어서 → 이리저리 넘겨 보며 생각하다 = 곰곰이 생각하다'],
      ['저희 집에 놀러 오세요.', 'come + over', 'Come over to my place.', 'over = 넘어서 → 이쪽으로 넘어오다 = 들르다'],
    ],
    up: [
      ['저는 결국 집에 있었어요.', 'end + up', 'I ended up staying home.', 'up = 끝까지 → 이리저리하다 끝에 닿은 곳 = 결국 ~하게 되다. 뒤에 -ing'],
      ['좀 더 크게 말씀해 주시겠어요?', 'speak + up', 'Could you speak up?', 'up = 위로 → 소리를 올리다 = 크게 말하다'],
      ['포기하지 마세요.', 'give + up', "Don't give up.", 'up = 끝까지 → 끝내 손을 놓아 버리다 = 포기하다'],
    ],
    down: [
      ['일단 진정하세요.', 'calm + down', 'Just calm down.', 'down = 아래로 → 올라간 감정을 내리다 = 진정하다'],
      ['저는 그 제안을 거절했어요.', 'turn + down', 'I turned down the offer.', 'down = 아래로 → 내민 것을 눌러 내리다 = 거절하다'],
      ['조금만 천천히 말씀해 주시겠어요?', 'slow + down', 'Could you slow down a little?', 'down = 아래로 → 속도를 내리다 = 천천히 하다'],
    ],
    through: [
      ['저는 작년에 많은 일을 겪었어요.', 'go + through', 'I went through a lot last year.', 'through = 통과 → 힘든 일 속을 지나가다 = 겪다'],
      ['저는 보고서를 훑어봤어요.', 'look + through', 'I looked through the report.', 'through = 통과 → 처음부터 끝까지 눈으로 지나가다 = 훑어보다'],
      ['그 계약은 무산됐어요.', 'fall + through', 'The deal fell through.', 'through = 통과 → 잡지 못하고 틈으로 빠져 떨어지다 = 무산되다'],
    ],
    in: [
      ['저도 끼워 주세요.', 'count + in', 'Count me in.', 'in = 안으로 → 셀 때 나도 안에 넣다 = 끼워 주다'],
      ['저는 어제 서류를 제출했어요.', 'hand + in', 'I handed in the documents yesterday.', 'in = 안으로 → 손으로 안에 넣다 = 제출하다'],
      ['저는 새 팀에 잘 적응하고 있어요.', 'fit + in', "I'm fitting in well with my new team.", 'in = 안으로 → 안에 꼭 맞게 들어가다 = 어울리다'],
    ],
    into: [
      ['그가 저를 설득해서 하게 됐어요.', 'talk + into', 'He talked me into it.', 'into = 안으로 → 말로 그 안에 밀어 넣다 = 설득해서 하게 하다'],
      ['저는 요즘 달리기에 빠졌어요.', 'get + into', "I've gotten into running lately.", 'into = 안으로 → 그 세계 안으로 들어가다 = 빠져들다'],
    ],
    on: [
      ['잠깐만 기다려 주세요.', 'hold + on', 'Hold on a second.', 'on = 붙음 → 지금 상태를 붙잡고 있다 = 기다리다'],
      ['저는 재킷을 입었어요.', 'put + on', 'I put on my jacket.', 'on = 붙음 → 몸에 붙여 놓다 = 입다'],
      ['계속하세요.', 'go + on', 'Go on.', 'on = 계속 → 멈추지 않고 가다 = 계속하다'],
    ],
    away: [
      ['저는 오래된 파일을 버렸어요.', 'throw + away', 'I threw away the old files.', 'away = 멀리 → 멀리 던지다 = 버리다'],
      ['휴대폰은 치워 두세요.', 'put + away', 'Put your phone away.', 'away = 멀리 → 안 보이는 곳에 두다 = 치우다'],
      ['저는 타던 자전거를 그냥 줬어요.', 'give + away', 'I gave away my old bike.', 'away = 멀리 → 내 손에서 멀리 보내다 = 거저 주다'],
    ],
    by: [
      ['제가 사무실에 잠깐 들를게요.', 'stop + by', "I'll stop by your office.", 'by = 옆을 지나 → 지나다 멈추다 = 잠깐 들르다'],
      ['시간이 정말 빨리 가요.', 'go + by', 'Time goes by so fast.', 'by = 옆을 지나 → 내 옆을 지나가다 = (시간이) 흐르다'],
    ],
    behind: [
      ['저는 일이 밀리고 있어요.', 'fall + behind', "I'm falling behind at work.", 'behind = 뒤에 → 뒤로 처지다 = 밀리다'],
      ['저는 우산을 두고 왔어요.', 'leave + behind', 'I left my umbrella behind.', 'behind = 뒤에 → 뒤에 남겨 두다 = 두고 오다'],
    ],
    at: [
      ['저한테 소리 지르지 마세요.', 'yell + at', "Don't yell at me.", 'at = 콕 집은 점 → 그 사람을 겨냥해서 = ~에게 대고'],
      ['다들 저를 쳐다보고 있었어요.', 'stare + at', 'Everyone was staring at me.', 'at = 콕 집은 점 → 눈이 그 점에 꽂히다 = 빤히 보다'],
    ],
    along: [
      ['같이 가실래요?', 'come + along', 'Do you want to come along?', 'along = 나란히 → 옆에서 따라오다 = 같이 가다'],
      ['그냥 맞장구쳐 주세요.', 'play + along', 'Just play along.', 'along = 나란히 → 옆에서 장단을 맞추다 = 맞장구치다'],
    ],
    after: [
      ['저희 강아지 좀 돌봐 주실래요?', 'look + after', 'Can you look after my dog?', 'after = 뒤따라 → 뒤를 따라다니며 봐 주다 = 돌보다'],
      ['저는 할아버지 이름을 따서 지었어요.', 'name + after', 'I was named after my grandfather.', 'after = 뒤따라 → 앞사람 이름을 뒤따르다 = 이름을 따다'],
    ],
    across: [
      ['저는 요점을 잘 전달하지 못했어요.', 'get + across', "I couldn't get my point across.", 'across = 가로질러 → 내 말이 상대에게 건너가다 = 전달되다'],
    ],
    apart: [
      ['제 신발이 다 떨어져 가요.', 'fall + apart', 'My shoes are falling apart.', 'apart = 따로따로 → 조각조각 떨어지다 = 망가지다'],
      ['저는 그 둘을 구별 못 하겠어요.', 'tell + apart', "I can't tell them apart.", 'apart = 따로따로 → 보고 따로 나누어 말하다 = 구별하다'],
    ],
    back: [
      ['제가 다시 전화드릴게요.', 'call + back', "I'll call you back.", 'back = 되돌아 → 전화를 되돌려 주다 = 다시 전화하다'],
      ['내일 갚을게요.', 'pay + back', "I'll pay you back tomorrow.", 'back = 되돌아 → 돈을 되돌려 주다 = 갚다'],
    ],
  };

  const PAIRS = [
    { re: /\bmake an appointment\b|missing an appointment/i, a: ['저는 예약을 잡아야 해요.', 'I need to make an appointment.'], b: ['저는 3시에 예약이 있어요.', 'I have an appointment at 3.'], tell: 'make = 없던 예약을 만든다 · have = 이미 잡혀 있다' },
    { re: /\b(get|getting) over\b(?! (this view|how))|\bget through (this|today)\b/i, a: ['저는 그 충격을 이겨 냈어요. (이제 괜찮음)', 'I got over the shock.'], b: ['저는 힘든 한 주를 버텨 냈어요. (끝까지 지나옴)', 'I got through a tough week.'], tell: 'over = 넘어서서 이제 괜찮다 · through = 힘든 시간을 끝까지 통과하다' },
    { re: /\b(take|took) on (a|any|my|the|new|more)\b(?! (new look|scary|worried))|\b(take|took) over\b/i, a: ['저는 새 일을 하나 더 맡았어요.', 'I took on a new task.'], b: ['저는 그의 일을 넘겨받았어요.', 'I took over his work.'], tell: 'on = 내 몸에 하나 더 얹다 · over = 남이 하던 것이 내 쪽으로 넘어오다' },
    { re: /\blook into\b|\blook over\b|\bgo over\b/i, a: ['제가 원인을 알아볼게요.', "I'll look into the cause."], b: ['제가 보고서를 검토해 볼게요.', "I'll look over the report."], tell: 'into = 속까지 파고들어 조사 · over = 위에서 죽 훑어보며 검토' },
    { re: /\bcatch(ing)? up\b|\bcaught up\b/i, a: ['저는 이메일이 밀려서 봐야 해요.', 'I need to catch up on my emails.'], b: ['저는 옛 친구를 만나 밀린 얘기를 했어요.', 'I caught up with an old friend.'], tell: 'up on + 일 = 밀린 일을 하다 · up with + 사람 = 밀린 얘기를 나누다' },
    { re: /\bfill you in\b|\bin the loop\b|\bup to speed\b/i, a: ['어제 회의 내용을 알려 드릴게요. (빠진 부분)', "I'll fill you in on yesterday's meeting."], b: ['앞으로도 계속 알려 주세요.', 'Please keep me in the loop.'], tell: 'fill in = 이미 지나간 빈칸을 채워 주다 · keep in the loop = 앞으로 계속 소식을 받게 하다' },
    { re: /\bby (the end|sometime|\w+day|next|five|eleven)\b|\buntil\b/i, a: ['금요일까지 보내 드릴게요. (그 전에 한 번)', "I'll send it by Friday."], b: ['저는 금요일까지 여기 있어요. (쭉 계속)', "I'll be here until Friday."], tell: 'by = 그때까지 끝내면 됨 · until = 그때까지 계속됨. 우리말은 둘 다 ~까지' },
    { re: /\bused? to\b(?! (be|get) )/i, a: ['저는 예전에 일찍 일어났어요. (지금은 아님)', 'I used to wake up early.'], b: ['저는 일찍 일어나는 데 익숙해요.', "I'm used to waking up early."], tell: 'used to + 동사 = 예전에는 그랬다 · be used to + -ing = ~에 익숙하다' },
    { re: /\bused to be\b/i, a: ['저는 예전에 수줍음이 많았어요.', 'I used to be shy.'], b: ['저는 발표에 익숙해요.', "I'm used to giving presentations."], tell: 'used to + 동사 = 예전에는 그랬다 · be used to + -ing = ~에 익숙하다' },
    { re: /\b(break|broke) (it )?down\b|\b(break|broke|breaking) up\b/i, a: ['제 차가 고장 났어요.', 'My car broke down.'], b: ['저희는 헤어졌어요.', 'We broke up.'], tell: 'down = 주저앉다 → 고장 나다 · up = 둘 사이가 갈라지다 → 헤어지다' },
    { re: /\bmade up (an|a) |\bmake out (what|the)\b/i, a: ['그는 핑계를 지어냈어요.', 'He made up an excuse.'], b: ['저는 그가 하는 말을 못 알아듣겠어요.', "I can't make out what he's saying."], tell: 'up = 없던 것을 만들어 내다 · out = 흐릿한 데서 뜻을 꺼내다' },
    { re: /\b(run|ran) into\b|\b(come|came) across (?!as)/i, a: ['저는 옛 상사를 우연히 마주쳤어요.', 'I ran into my old boss.'], b: ['저는 좋은 기사를 우연히 발견했어요.', 'I came across a good article.'], tell: 'run into = 사람이나 문제와 쿵 마주치다 · come across = 지나가다 물건·글을 발견하다' },
    { re: /\bget behind\b|\bgot behind\b|\bgetting behind\b/i, a: ['저는 그 계획을 지지해요.', 'I can get behind that plan.'], b: ['저는 월세가 밀렸어요.', 'I got behind on my rent.'], tell: 'get behind + 대상 = 뒤에서 받쳐 주다 · get behind on + 할 일 = 뒤처지다' },
    { re: /\bhave (someone|him|her|my \w+|\w+) (write|look|reach|call|email|get)\b|\bhave the \w+ (signed|sent|edited|prepared|finished)\b/i, a: ['제 비서에게 연락드리라고 할게요.', "I'll have my assistant contact you."], b: ['오늘까지 서류를 준비해 둘게요. (서류가 준비되게)', "I'll have the documents prepared by today."], tell: 'have + 사람 + 동사 = ~에게 시키다 · have + 물건 + 과거분사 = ~되게 해 두다' },
    { re: /\b(for|since) (\w+ (years|months|weeks)|last|a year|a while)\b.*$/i, only: /\bbeen\b/i, a: ['저는 여기서 3년째 일하고 있어요.', "I've been working here for three years."], b: ['저는 작년부터 여기서 일하고 있어요.', "I've been working here since last year."], tell: 'for + 기간(3년) · since + 시작한 때(작년)' },
    { re: /\bbeen to\b/i, a: ['저는 파리에 가 본 적 있어요.', "I've been to Paris."], b: ['그는 파리에 갔어요. (지금 여기 없음)', "He's gone to Paris."], tell: 'been to = 갔다 왔다(경험) · gone to = 가고 지금 여기 없다' },
    { re: /\b(tell|told) (me|you|us|him|her|them|\w+) (to|that)\b|\b(tell|told) \w+ to\b/i, a: ['그가 저한테 기다리라고 했어요.', 'He told me to wait.'], b: ['그가 늦을 거라고 말했어요.', "He said he'd be late."], tell: 'tell + 사람(꼭 필요) · say + 말한 내용(사람 없이)' },
    { re: /\bi hope\b|\bi wish\b|\bhope you\b/i, a: ['내일 쉴 수 있으면 좋겠어요. (가능함)', 'I hope I can take tomorrow off.'], b: ['내일 쉴 수 있으면 좋을 텐데요. (안 될 것 같음)', 'I wish I could take tomorrow off.'], tell: 'hope + can = 될 수도 있는 바람 · wish + could = 안 될 것 같아 아쉬움' },
    { re: /\bpush .*\bback\b|\bpostpone\b|\breschedule\b/i, a: ['회의를 다음 주로 미룰 수 있을까요?', 'Can we push the meeting back to next week?'], b: ['회의를 월요일로 앞당길 수 있을까요?', 'Can we move the meeting up to Monday?'], tell: 'push back = 뒤로 밀다, 미루다 · move up = 위로 당기다, 앞당기다' },
    { re: /\b(run|running|ran) out of\b/i, a: ['저희는 우유가 다 떨어졌어요.', "We're out of milk."], b: ['저희는 우유가 거의 떨어져 가요.', "We're running low on milk."], tell: 'out of = 하나도 없다 · low on = 조금 남았다' },
    { re: /\bdrop(ped)? off\b|\bpick(ed|ing)? up (my|some|the students)\b/i, a: ['저는 아이들을 학교에 내려 줬어요.', 'I dropped my kids off at school.'], b: ['저는 아이들을 학교에서 데려왔어요.', 'I picked my kids up from school.'], tell: 'off at = 떼어 놓고 오다 · up from = 태워서 오다' },
    { re: /\bmind if\b/i, a: ['제가 앉아도 될까요?', 'Do you mind if I sit here?'], b: ['창문 좀 열어 주시겠어요?', 'Would you mind opening the window?'], tell: 'mind if I ~ = 내가 해도 되는지 · mind + -ing = 상대가 해 주는 것. 괜찮으면 답은 No, not at all' },
    { re: /\blook like\b|\bsound like\b|\byou (look|sound) (?!like)\w+/i, a: ['피곤해 보이세요.', 'You look tired.'], b: ['밤새우신 것 같아 보여요.', 'You look like you stayed up all night.'], tell: 'look + 형용사 · look like + 문장이나 명사. sound도 똑같이 써요' },
    { re: /\bprefer\b(?!\.)/i, a: ['저는 커피보다 차를 더 좋아해요. (평소 취향)', 'I prefer tea over coffee.'], b: ['저는 오늘은 차라리 집에 있을래요. (지금 선택)', "I'd rather stay home today."], tell: 'prefer A over B = 평소 취향 · I’d rather + 동사 = 지금은 차라리 이쪽' },
    { re: /\bget off work\b|\btake (a|next|the|a few) [\w ]*(day|week|days|monday|night) .*?off\b|\btake (the day|next monday|a week|a day|a few days) off\b|\bgot \w+( \w+)? off\b/i, a: ['저는 6시에 퇴근해요.', 'I get off work at 6.'], b: ['저는 금요일에 휴가 내요.', "I'm taking Friday off."], tell: 'get off work = 그날 일을 마치다 · take + 날 + off = 그날을 통째로 쉬다' },
    { re: /\bthinking (of|about)\b/i, a: ['저는 이사할까 생각 중이에요.', "I'm thinking of moving."], b: ['저는 이사하는 게 좋다고 생각해요.', 'I think moving is a good idea.'], tell: 'be thinking of + -ing = 할까 고민 중 · think + 문장 = 내 의견' },
    { re: /(?<!short )\bon time\b|\bon schedule\b/i, a: ['그는 제시간에 왔어요. (정각)', 'He came on time.'], b: ['저는 회의 시작 전에 맞춰 왔어요. (늦지 않게)', 'I got here in time for the meeting.'], tell: 'on time = 정해진 그 시각에 · in time = 늦지 않게 여유 있게' },
    { re: /\b(go|get) back to (new york|packing|planning|class|school)\b|\bget back to (you|me)\b/i, a: ['제가 내일 답변드릴게요.', "I'll get back to you tomorrow."], b: ['저는 다시 일하러 가야 해요.', 'I need to get back to work.'], tell: 'get back to + 사람 = 답을 주다 · get back to + 하던 일 = 다시 하다' },
  ];

  const T = s => String(s || '').replace(/[’‘]/g, "'");
  function family(core) { return (FAMILY[core] || []).map(([ko, use, en, tell]) => ({ ko, use, en, tell })); }
  function compare(en) {
    const t = T(en), p = PAIRS.find(x => x.re.test(t) && (!x.only || x.only.test(t)));
    return p ? [{ ko: p.a[0], en: p.a[1], tell: '' }, { ko: p.b[0], en: p.b[1], tell: p.tell, other: p.a }] : [];
  }
  const API = { FAMILY, PAIRS, family, compare };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.More = API;
})(typeof window !== 'undefined' ? window : globalThis);
