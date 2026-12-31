/* '틀 바꾸기' 연습 — 표현 하나를 붙잡고 앞뒤 틀만 바꿔 5문장을 이어서 말한다. (시험판 10개)
   저장 문장(data.js)과 섞이지 않는다: 오늘·다시 볼 것에 안 나오고, 맞힘·틀림도 따로 저장한다.
   한 표현은 꼭 5문장 (한 바퀴 10·20·50개가 표현 중간에서 끊기지 않게).
   줄: [한국어, 영어, 틀 설명, 다른 정답들] */
(function (root) {
  'use strict';
  const SHOULD = "should've + 과거분사 = ~했어야 했는데 (안 했다)";
  const DONT = "I don't think I can ~ = ~ 못 할 것 같다 (not은 think 쪽에)";
  const GOING = '(be) going to ~ = ~할 거다. 말할 때는 gonna';
  const GOTTA = 'I gotta ~ = ~해야 해. 편한 말투라 메일·업무에는 have to';
  const SETS = [
    { ex: 'take a breather', mean: '한숨 돌리다', steps: [
      ['저 한숨 돌려야 해요.', 'I gotta take a breather.', GOTTA, ['I have to take a breather.', 'I need to take a breather.', "I've got to take a breather."]],
      ['저 한숨 돌릴 거예요.', "I'm going to take a breather.", GOING, ["I'm gonna take a breather."]],
      ['한숨 돌리는 게 어때요?', 'Why don\'t you take a breather?', "Why don't you ~? = ~하는 게 어때요? (이유를 묻는 게 아니라 권유)", ['How about taking a breather?']],
      ['저는 한숨 돌렸어야 했어요.', "I should've taken a breather.", SHOULD, ['I should have taken a breather.']],
      ['저는 회의 전에 한숨 돌릴 수 있으면 좋겠어요.', 'I hope I can take a breather before the meeting.', 'I hope I can ~ = ~할 수 있으면 좋겠다 + 언제?', []],
    ] },
    { ex: 'take a day off', mean: '하루 쉬다', steps: [
      ['저 다음 주에 하루 쉴 거예요.', "I'm going to take a day off next week.", GOING, ["I'm gonna take a day off next week."]],
      ['저 다음 주에 하루 쉴 것 같아요.', "I think I'm going to take a day off next week.", 'I think를 앞에 붙이면 → ~할 것 같다', ["I think I'm gonna take a day off next week.", "I think I'll take a day off next week."]],
      ['저 이번 주에는 하루도 못 쉴 것 같아요.', "I don't think I can take a day off this week.", DONT, []],
      ['하루 쉬셨어야 했어요.', "You should've taken a day off.", SHOULD, ['You should have taken a day off.']],
      ['저는 가족과 시간을 보내려고 하루 쉬었어요.', 'I took a day off to spend time with my family.', '문장 끝에 to ~ = 왜? ~하려고', []],
    ] },
    { ex: 'get off work', mean: '퇴근하다', steps: [
      ['몇 시에 퇴근하세요?', 'What time do you get off work?', 'What time do you ~? = 몇 시에 ~하세요?', ['When do you get off work?']],
      ['저 오늘은 일찍 퇴근할 거예요.', "I'm going to get off work early today.", GOING, ["I'm gonna get off work early today."]],
      ['저 오늘은 일찍 퇴근 못 할 것 같아요.', "I don't think I can get off work early today.", DONT, []],
      ['저는 어제 일찍 퇴근했어야 했어요.', "I should've gotten off work early yesterday.", SHOULD, ['I should have gotten off work early yesterday.', "I should've got off work early yesterday.", 'I should have got off work early yesterday.']],
      ['제가 퇴근하면 전화할게요.', "I'll call you when I get off work.", "when 뒤에는 will을 안 쓴다 (when I'll get off ✕)", ["I'll call you after I get off work.", "I'll give you a call when I get off work."]],
    ] },
    { ex: 'get back to you', mean: '(나중에) 답을 드리다', steps: [
      ['제가 내일 답변드릴게요.', "I'll get back to you tomorrow.", "I'll ~ = ~할게요 (그 자리에서 하는 약속)", []],
      ['그 건은 제가 나중에 답변드려도 될까요?', 'Can I get back to you on that?', 'Can I ~? = 제가 ~해도 될까요? / on that = 그 건은', ['Could I get back to you on that?', 'May I get back to you on that?', 'Can I get back to you on that later?', 'Can I get back to you later on that?']],
      ['제가 오늘은 답변 못 드릴 것 같아요.', "I don't think I can get back to you today.", DONT, []],
      ['제가 더 일찍 답변드렸어야 했어요.', "I should've gotten back to you sooner.", SHOULD, ['I should have gotten back to you sooner.', "I should've gotten back to you earlier.", 'I should have gotten back to you earlier.', "I should've got back to you sooner."]],
      ['제가 팀에 확인한 뒤에 답변드릴게요.', "I'll get back to you after I check with my team.", 'after + 사람 + 동작 = ~한 뒤에', ["I'll get back to you after checking with my team.", "I'll get back to you after I check with the team."]],
    ] },
    { ex: 'make up my mind', mean: '마음을 정하다', steps: [
      ['저는 오늘 마음을 정해야 해요.', 'I have to make up my mind today.', 'I have to ~ = ~해야 한다', ['I gotta make up my mind today.', 'I need to make up my mind today.', 'I have to make my mind up today.']],
      ['저는 아직 마음을 못 정했어요.', "I haven't made up my mind yet.", "I haven't + 과거분사 + yet = 아직 ~ 못 했다", ["I haven't made my mind up yet."]],
      ['마음 정하셨어요?', 'Have you made up your mind?', 'Have you + 과거분사? = (지금까지) ~했어요?', ['Did you make up your mind?', 'Have you made your mind up?']],
      ['저는 더 일찍 마음을 정했어야 했어요.', "I should've made up my mind sooner.", SHOULD, ['I should have made up my mind sooner.', "I should've made up my mind earlier.", 'I should have made up my mind earlier.']],
      ['마음을 정하시면 알려 주세요.', 'Let me know when you make up your mind.', 'Let me know when ~ = ~하면 알려 주세요', ['Let me know once you make up your mind.', "Let me know when you've made up your mind.", 'Please let me know when you make up your mind.']],
    ] },
    { ex: 'get rid of', mean: '버리다, 없애다', steps: [
      ['우리는 이 의자를 버려야 해요.', 'We need to get rid of this chair.', 'We need to ~ = 우리는 ~해야 한다', ['We have to get rid of this chair.', 'We gotta get rid of this chair.', 'We should get rid of this chair.']],
      ['우리 이 의자를 버리는 게 어때요?', "Why don't we get rid of this chair?", "Why don't we ~? = 우리 ~하는 게 어때요?", ['How about we get rid of this chair?', 'How about getting rid of this chair?']],
      ['저는 이 의자를 안 버릴 거예요.', "I'm not going to get rid of this chair.", "I'm not going to ~ = ~ 안 할 거다", ["I'm not gonna get rid of this chair."]],
      ['우리는 작년에 이 의자를 버렸어야 했어요.', "We should've gotten rid of this chair last year.", SHOULD, ['We should have gotten rid of this chair last year.', "We should've got rid of this chair last year."]],
      ['저는 자리를 만들려고 이 의자를 버렸어요.', 'I got rid of this chair to make room.', '문장 끝에 to ~ = 왜? ~하려고', ['I got rid of this chair to make some room.', 'I got rid of this chair to make space.']],
    ] },
    { ex: 'take over', mean: '이어받다', steps: [
      ['제가 그 프로젝트를 이어받을게요.', "I'll take over the project.", "I'll ~ = ~할게요 (그 자리에서 하는 약속)", []],
      ['저는 다음 달에 그 프로젝트를 이어받을 예정이에요.', "I'm going to take over the project next month.", 'be going to ~ = 이미 정해 둔 계획', ["I'm gonna take over the project next month.", "I'm taking over the project next month."]],
      ['그 프로젝트를 이어받아 주실 수 있나요?', 'Can you take over the project?', 'Can you ~? = ~해 주실 수 있나요?', ['Could you take over the project?']],
      ['누가 그 프로젝트를 이어받을지 저는 전혀 몰라요.', "I have no idea who's going to take over the project.", 'I have no idea + 누가/무엇/언제 ~ = ~인지 전혀 모른다', ['I have no idea who is going to take over the project.', "I have no idea who's gonna take over the project.", 'I have no idea who will take over the project.']],
      ['저는 그 프로젝트를 이어받은 뒤로 계속 바빴어요.', "I've been busy since I took over the project.", "I've been ~ since + 과거 = ~한 뒤로 지금까지 계속", ['I have been busy since I took over the project.', "I've been busy ever since I took over the project."]],
    ] },
    { ex: 'catch up on', mean: '밀린 것을 하다', steps: [
      ['저 밀린 이메일을 처리해야 해요.', 'I gotta catch up on my emails.', GOTTA, ['I have to catch up on my emails.', 'I need to catch up on my emails.', "I've got to catch up on my emails.", 'I gotta catch up on emails.']],
      ['저는 오늘 오후에 밀린 이메일을 처리할 거예요.', "I'm going to catch up on my emails this afternoon.", GOING, ["I'm gonna catch up on my emails this afternoon."]],
      ['저는 오늘 밀린 이메일을 처리 못 할 것 같아요.', "I don't think I can catch up on my emails today.", DONT, []],
      ['저는 주말에 밀린 잠을 잤어야 했어요.', "I should've caught up on sleep over the weekend.", SHOULD, ['I should have caught up on sleep over the weekend.', "I should've caught up on my sleep over the weekend.", "I should've caught up on sleep on the weekend."]],
      ['저는 밀린 이메일을 처리하려고 일찍 출근했어요.', 'I came in early to catch up on my emails.', '문장 끝에 to ~ = 왜? ~하려고', ['I came to work early to catch up on my emails.', 'I went to work early to catch up on my emails.']],
    ] },
    { ex: 'run into', mean: '우연히 마주치다', steps: [
      ['저는 어제 Tom을 우연히 마주쳤어요.', 'I ran into Tom yesterday.', '과거로 바꾸기: run → ran', []],
      ['우리 또 마주칠 것 같아요.', "I think we're going to run into each other again.", 'I think를 앞에 붙이면 → ~할 것 같다', ["I think we're gonna run into each other again.", "I think we'll run into each other again."]],
      ['저는 그를 안 마주치면 좋겠어요.', "I hope I don't run into him.", "I hope I don't ~ = ~ 안 하면 좋겠다", ["I hope I won't run into him."]],
      ['여기서 마주칠 줄은 몰랐어요.', "I didn't think I'd run into you here.", "I didn't think I'd ~ = ~할 줄 몰랐다", ["I didn't expect to run into you here.", "I didn't know I'd run into you here."]],
      ['저는 커피 사러 갔을 때 Tom을 우연히 마주쳤어요.', 'I ran into Tom when I went to get some coffee.', 'when ~ = 언제? + to ~ = 왜?', ['I ran into Tom when I went to get coffee.', 'I ran into Tom when I went to buy coffee.', 'I ran into Tom when I went to buy some coffee.']],
    ] },
    { ex: 'work on', mean: '~ 작업을 하다', steps: [
      ['저는 지금 보고서 작업을 하고 있어요.', "I'm working on the report right now.", '(be) ~ing = 지금 ~하고 있다', ["I'm working on the report now.", "I'm working on a report right now."]],
      ['저는 일주일째 보고서 작업을 하고 있어요.', "I've been working on the report for a week.", "I've been ~ing + for 기간 = ~째 하고 있다", ['I have been working on the report for a week.']],
      ['저는 오늘 오후에 보고서 작업을 할 거예요.', "I'm going to work on the report this afternoon.", GOING, ["I'm gonna work on the report this afternoon."]],
      ['저는 어제 보고서 작업을 했어야 했어요.', "I should've worked on the report yesterday.", SHOULD, ['I should have worked on the report yesterday.']],
      ['저는 보고서 작업을 하려고 일찍 일어났어요.', 'I got up early to work on the report.', '문장 끝에 to ~ = 왜? ~하려고', ['I woke up early to work on the report.']],
    ] },
  ];
  const SUB = '틀 바꾸기';
  /** 화면·채점에서 저장 문장과 똑같이 쓸 수 있는 모양으로 펼친다. saved: 따로 저장해 둔 기록 {id: {...}} */
  function build(saved, newRecord) {
    const out = [];
    SETS.forEach((s, i) => s.steps.forEach((t, j) => {
      const id = `d${i + 1}-${j + 1}`, old = (saved && saved[id]) || {};
      const alts = t[3].concat((old.alts || []).filter(a => !t[3].includes(a)));
      out.push(newRecord(Object.assign({}, old, { id, deck: '구동사', sub: SUB, en: t[1], ko: t[0], alts, review: false,
        drill: { ex: s.ex, mean: s.mean, step: j + 1, of: s.steps.length, frame: t[2] } }), i * 10 + j));
    }));
    return out;
  }
  /** 저장할 것만: 맞힘·틀림과 내가 더한 다른 정답 */
  const slim = r => ({ right: r.right, wrong: r.wrong, last: r.last, seen: r.seen, alts: r.alts, spell: r.spell });
  const API = { SETS, SUB, build, slim };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Drills = API;
})(typeof window !== 'undefined' ? window : globalThis);
