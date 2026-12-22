# episodes.json 형식 (채팅 → 오픽 에피소드 앱)

채팅에서 에피소드를 만들거나 고치면 이 형식의 JSON 하나로 넘긴다.
앱은 받은 내용을 저장 문장 목록과 대조해 검증하고, "이전 / 변경안"을 보여준 뒤 승인받아 저장한다.

## 전체 모양

```json
{
  "format": "speak-episodes/1",
  "episodes": [
    {
      "id": "ep-rp-news",
      "topic": "동료에게 소식 전하기",
      "kind": "roleplay",
      "question": { "en": "Your manager asked you to pass along some news to a coworker. Call your coworker and give them the message.", "ko": "매니저가 동료에게 소식을 전해 달라고 했습니다. 동료에게 전화해서 메시지를 전하세요." },
      "note": "Sally, John 문장 넣고 연결 문장 2개 뺌",
      "lines": [
        { "en": "Hi Mike, it's Jinwoo.", "ko": "안녕하세요 Mike, 진우예요.", "type": "연결" },
        { "en": "Kelly told me to tell you to come in early tomorrow.", "ko": "Kelly가 저한테 내일 일찍 출근하시라고 전해달래요.", "type": "원문", "src": "Kelly told me to tell you to come in early tomorrow." },
        { "en": "Have you heard Tom is getting promoted?", "ko": "Tom이 승진한다는 소식 들으셨어요?", "type": "교체", "src": "Have you heard Audrey is getting promoted?" }
      ]
    }
  ]
}
```

## 필드

| 필드 | 내용 |
|---|---|
| `id` | **기존 에피소드를 고칠 때는 반드시 같은 id.** 새 에피소드는 비워 두거나 `ep-` 로 시작하는 새 이름 |
| `topic` | 주제 이름. 앱의 주제 목록 이름 그대로 (예: 자기소개, 날씨와 계절, 병원 예약) |
| `kind` | `opic` 오픽 질문 · `roleplay` 롤플레이 · `life` 일상생활 대화 · `set` 문장 모음 |
| `question` | 오픽 질문 영어·한국어. `life` 는 없음 |
| `situation` | `life` 만: 상황 설명 (한국어) |
| `note` | 무엇을 바꿨는지 한 줄 (고친 기록에 남음) |
| `lines` | 문장 목록. 한 줄에 한 문장 |

**lines 한 줄**

| 필드 | 내용 |
|---|---|
| `en` | 영어 문장 하나 |
| `ko` | 그 문장의 한국어 해석 (문장마다 따로) |
| `type` | `원문` · `교체` · `연결` |
| `src` | 원문·교체일 때 **출처 저장 문장의 영어 원문을 CSV 그대로**. 연결은 빈칸 |
| `speaker` | `life` 의 상대방 대사만 `"other"`. 내 대사는 생략 |
| `tag` | `set` 에서만: 쓰는 자리 (시작, 마무리 등) |

## 앱이 검사하는 규칙 (어기면 승인 버튼이 막힘)

1. **원문**: `en` 이 `src` 와 글자 그대로 같다 (대소문자·문장부호 차이는 괜찮음)
2. **교체**: `src` 에서 단어 **3개 이하**만 바뀜. 원래 문장 단어의 절반 이상은 그대로. 덧붙인 단어도 바뀐 단어로 센다
   - 예: Kelly → Bob, tomorrow → on Monday = 3개 (통과)
   - 예: 앞에 "To be honest," + 뒤에 "these days" = 5개 (실패 → 연결이 됨)
   - 시제·주어 1~2단어만 바꿔 품은 문장(5단어 이상)도 인정. 예: After the meeting, my boss gave it the thumbs up.
   - 저장 문장(4단어 이상)을 **통째로 품은** 긴 문장도 교체로 인정 (앞뒤 덧붙임 12단어까지). 예: My trainer said, "You shouldn't push yourself so hard."
3. **연결**: 내 문장 수의 **60% 이하**
4. **오픽·롤플레이 답변 길이**: 80~170단어 (목표 90~150)
5. `life`: 상황 설명이 있고 내 대사 4개 이상

앱은 유형을 스스로 다시 판정한다. 연결이라고 적었어도 저장 문장과 같으면 원문으로 바꾸고,
교체 단어가 너무 많으면 그 문장을 빨갛게 표시한 뒤 **"고쳐 달라는 글"** 을 만들어 준다. 그 글을 채팅에 붙여 넣으면 된다.

## 쓰는 요령

* **이야기가 먼저다.** 줄거리를 먼저 정하고 거기에 맞는 저장 문장을 넣는다. 저장 문장을 늘어놓고 순서만 맞추지 않는다.
  - 첫 문장은 질문에 바로 답한다. 그다음 문장은 모두 앞 문장의 이유·결과·예시·다음 일이어야 한다 (so, because, but, then 으로 이어 읽어 본다).
  - 남이 한 말은 누가 했는지 붙인다 (My boss said, "..."). 지난 일은 과거형으로 바꿔 쓴다.
  - 한 에피소드에는 사건 하나. 안 이어지는 저장 문장은 아까워도 뺀다.
  - 유형마다 틀을 정해 두고 첫 줄에 `tag` 로 칸 이름을 붙인다:
    - 묘사·습관: 한마디(두괄식, 느낌까지) → 설명/순서 → 마무리(처음 한 말로 돌아감)
    - 경험·문제 해결: 한마디(한 줄 요약) → 배경 → 사건 → 해결 → 마무리(결과·느낌·배운 점)
    - 과거·현재 비교: 한마디(지금 결론) → 예전 → 사건(바뀐 계기) → 지금 → 마무리
    - 롤플레이: 용건 → 배경 → 질문 또는 대안 2~3개 → 마무리
    - 만능: 한마디 → 묘사 → 습관 → 경험 → 지금

* 문장 **일부만** 저장 문장인 경우(예: "My boss **was not happy with** it")는 앱에서 연결로 잡힌다.
  저장 문장은 되도록 **문장 하나를 통째로** 쓰고, 앞뒤 말은 짧은 연결 문장으로 따로 뺀다.
* 보강할 때는 **에피소드 전체**를 다시 보낸다 (바뀐 줄만 보내지 않는다).
* 여러 에피소드를 한 번에 보내도 된다. 앱이 하나씩 승인받는다.
* 지금 앱에 있는 상태가 필요하면 앱의 가져오기 → "지금 에피소드 전체 복사" 결과를 채팅에 붙여 넣는다.

## 지금 있는 에피소드 id (2026-12-17)

| id | 주제 |
|---|---|
| ep-intro | 자기소개 |
| ep-home | 사는 곳 |
| ep-day | 직장과 하루 일과 |
| ep-problem | 프로젝트 경험 |
| ep-meeting | 회의 |
| ep-gym | 운동(헬스, 골프) |
| ep-trip | 여행(국내·해외) |
| ep-rp-gym | 질문 3~4개 하기 |
| ep-rp-dinner | 문제 설명하고 대안 제시 |
| ep-rp-coworker | 질문 3~4개 하기 |
| ep-rp-news | 동료에게 소식 전하기 |
| ep-anywhere | 어디에나 쓰는 문장 (`set`) |
| ep-presentation | 발표 경험 |
| ep-weather | 날씨와 계절 |
| ep-holiday | 명절과 휴일 |
| ep-commute | 교통과 출퇴근 |
| ep-tech | 인터넷과 기술 |
| ep-food | 음식점과 음식 |
| ep-health | 건강과 병원 |
| ep-rp-late | 경험 이야기하기 |
| ep-past-now | 과거와 현재 비교 |
| ep-kr-us | 한국과 미국 비교 |
| ep-life-smalltalk | 동료와 스몰토크 (`life`) |
| ep-life-meeting | 회의 시작과 마무리 (`life`) |
| ep-life-schedule | 일정 잡기와 미루기 (`life`) |
| ep-life-neighbor | 이웃과 인사 (`life`) |
| ep-strengths | 나의 강점과 약점 |
| ep-rp-interview | 질문 3~4개 하기 (면접 끝 질문) |
| ep-life-hr | 인사팀에 문의 (`life`) |
| ep-phone | 휴대폰 |
| ep-bank | 은행 |
| ep-recycle | 재활용 |
| ep-furniture | 가구와 가전 |
| ep-gathering | 약속과 모임 |
| ep-shopping | 쇼핑 |
| ep-neighbors | 이웃 |
| ep-festival | 지역 축제 |
| ep-fashion | 패션 |
| ep-hotel | 호텔 |
| ep-life-teacher | 아이 학교 선생님과 대화 (`life`) |
| ep-life-clinic | 병원 예약 (`life`) |
| ep-life-mechanic | 차량 정비소 (`life`) |
| ep-life-return | 마트와 반품 (`life`) |
| ep-life-repair | 관리 사무소에 수리 요청 (`life`) |
| ep-day-routine | 직장과 하루 일과 |
| ep-day-busy | 직장과 하루 일과 |
| ep-meeting-prep | 회의 |
| ep-meeting-online | 회의 |
| ep-project-success | 프로젝트 경험 |
| ep-project-conflict | 프로젝트 경험 |
| ep-gym-routine | 운동(헬스, 골프) |
| ep-trip-road | 여행(국내·해외) |
| ep-presentation-prep | 발표 경험 |
| ep-home-weekend | 사는 곳 |
| ep-intro-career | 자기소개 |
| ep-rp-office-news | 동료에게 소식 전하기 (`roleplay`) |
| ep-rp-hotel | 문제 설명하고 대안 제시 (`roleplay`) |
| ep-health-sick | 건강과 병원 |
| ep-health-injury | 건강과 병원 |
| ep-life-pharmacy | 약국 (`life`) |
| ep-life-dentist | 병원 예약 (`life`) |
| ep-life-sick-coworker | 아픈 동료 챙기기 (`life`) |
| ep-rp-sick-call | 문제 설명하고 대안 제시 (`roleplay`) |
| ep-car-choice | 교통과 출퇴근 |
| ep-home-choice | 사는 곳 |
| ep-cafe | 음식점과 음식 |
| ep-phone-new | 휴대폰 |
| ep-rp-advice | 친구에게 조언하기 (`roleplay`) |
| ep-movie | 영화 |
| ep-chores | 집안일 |
| ep-cooking | 요리 |
| ep-used-to | 과거와 현재 비교 |
| ep-trip-again | 여행(국내·해외) |
| ep-rp-flight | 문제 설명하고 대안 제시 (`roleplay`) |
| ep-life-errands | 심부름 부탁 (`life`) |
| ep-life-good-news | 반가운 소식 반응하기 (`life`) |
| ep-life-it | 회사 IT 지원 요청 (`life`) |
| ep-rp-catchup | 질문 3~4개 하기 (`roleplay`) |
| ep-u-intro | 자기소개 (만능) |
| ep-u-home | 사는 곳 (만능) |
| ep-u-meeting | 회의 (만능) |
| ep-u-project | 프로젝트 경험 (만능) |
| ep-u-gym | 운동(헬스, 골프) (만능) |
| ep-u-trip | 여행(국내·해외) (만능) |
| ep-u-presentation | 발표 경험 (만능) |
| ep-u-shopping | 쇼핑 (만능) |
| ep-u-food | 음식점과 음식 (만능) |


## 만능 에피소드 (`alsoAsk`)

한 주제의 어떤 질문에도 그대로 쓸 수 있는 이야기. `alsoAsk` 에 예상 질문 `{en, ko}` 를 4~5개 넣으면 에피소드 화면에 "이 질문에도 이 이야기로 답하세요" 칸이 보이고, 목록에 `만능` 표시가 붙는다. 이야기는 묘사 → 평소 습관 → 기억에 남는 경험(문제와 해결) → 예전과 지금 순서로 쓴다.
