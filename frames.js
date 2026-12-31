/* 틀 바꾸기 — 지금 보고 있는 문장에서 '누가 + 동작'을 뽑아 앞 틀만 바꾼 문장을 만든다.
   인터넷·AI 없이 규칙으로만 만든다. 자신 없는 문장(부정문, 이유 묻기, 여러 문장 등)은 만들지 않고 빈 목록을 준다. */
(function (root) {
  'use strict';
  // 원형 과거 과거분사
  const IRR = `be was been|have had had|do did done|get got gotten|take took taken|make made made|come came come|go went gone|give gave given|run ran run|
    break broke broken|put put put|let let let|bring brought brought|see saw seen|hear heard heard|say said said|tell told told|think thought thought|know knew known|
    find found found|feel felt felt|leave left left|meet met met|keep kept kept|send sent sent|spend spent spent|buy bought bought|build built built|pay paid paid|
    sell sold sold|hold held held|stand stood stood|sit sat sat|write wrote written|read read read|speak spoke spoken|begin began begun|drive drove driven|eat ate eaten|
    drink drank drunk|sleep slept slept|wake woke woken|wear wore worn|win won won|lose lost lost|cut cut cut|hit hit hit|set set set|shut shut shut|hurt hurt hurt|
    grow grew grown|throw threw thrown|draw drew drawn|fly flew flown|show showed shown|catch caught caught|teach taught taught|fall fell fallen|choose chose chosen|
    ride rode ridden|sing sang sung|swim swam swum|lend lent lent|mean meant meant|understand understood understood|forget forgot forgotten|hang hung hung|stick stuck stuck|
    lead led led|cost cost cost|quit quit quit|rise rose risen|deal dealt dealt|fight fought fought|light lit lit|shake shook shaken|steal stole stolen|tear tore torn`
    .split('|').map(s => s.trim().split(/\s+/));
  const REG = `accept add adjust agree allow answer apologize apply appreciate approve arrange arrive ask assign attend avoid book borrow brush call cancel change charge chat check clean clear
    click close collect commute compare complete confirm connect consider contact continue cook cover create dance decide delay deliver describe discuss drop email end enjoy enter exercise expect
    explain explore extend feed fill finish fix flag focus follow forward gather grab greet handle happen hate help hire hope improve include increase inform install interrupt introduce invite iron
    join jump kick laugh launch learn like listen live loan lock look lower love manage mention miss move mute need negotiate notice offer open order organize pack park pass pick ping plan play point
    postpone practice prefer prepare present print promise propose provide pull push quote raise reach receive recommend record recover reduce refer relax remember remind remove rent repair repeat
    replace reply report request reschedule resolve respond rest return review save schedule search seem share ship sign skip slow smoke solve sound squeeze start stay step stop stretch study submit
    suggest summarize support switch sync table talk test text thank tie touch train transfer travel treat try turn update upgrade upload use visit volunteer wait walk want wash watch water wish work worry wrap
    zoom struggle target track proceed loop reconnect double circle crash date apply aim gain lift own rely belong depend matter hesitate wonder guess bother assume argue estimate experience fail`
    .split(/\s+/).filter(Boolean);
  const DBL = /^(stop|plan|drop|ship|skip|grab|wrap|chat|pin|step|jog|refer|prefer|submit|flag|tap|hug)$/;
  const ed = v => DBL.test(v) ? v + v.slice(-1) + 'ed' : /e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : v + 'ed';
  const DBL_ING = /^(get|run|put|let|cut|hit|set|shut|sit|swim|win|begin|forget|quit)$/;
  const ing = v => v === 'be' ? 'being' : v === 'lie' ? 'lying' : v === 'tie' ? 'tying' : DBL.test(v) || DBL_ING.test(v) ? v + v.slice(-1) + 'ing' : /[^e]e$/.test(v) ? v.slice(0, -1) + 'ing' : v + 'ing';
  const s3 = v => v === 'have' ? 'has' : v === 'be' ? 'is' : /(s|sh|ch|x|z|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
  const PP = {}, BASE = new Set(), FROM = { past: {}, pp: {}, ing: {}, s: {} };
  IRR.concat(REG.map(v => [v, ed(v), ed(v)])).forEach(([b, p, q]) => { BASE.add(b); PP[b] = q; FROM.past[p] = b; FROM.pp[q] = b; FROM.ing[ing(b)] = b; FROM.s[s3(b)] = b; });
  FROM.pp.got = 'have';   // I've got ~ = I have ~

  const PRO = { i: ['I', "I'm", 'have'], you: ['you', "you're", 'have'], we: ['we', "we're", 'have'], they: ['they', "they're", 'have'], he: ['he', "he's", 'has'], she: ['she', "she's", 'has'] };
  const STATE = /^(have|like|love|need|want|know|seem|sound|prefer|mean|hate|belong|own|cost|hope|feel|hear|wish|believe|remember|guess|wonder|happen|matter|understand|depend|live|expect|appreciate|enjoy)$/;
  // 틀에 넣으면 어색한 동작 (좋아하다·알다·~처럼 보이다 …)
  const BAD = /^((say|hear|hope|wish|understand|know|wonder|guess|mean|love|like|want|prefer|enjoy|seem|sound|believe|remember|agree)\b|think (?!about|of)|look (?!(for|into|over|at|up)\b)|see (where|what|how|that)|take after|get over (this view|how)|tell \w+ to|make .* out to be|have .*experience|be (that|to |such|so |here|about|convinced|concerned|an angel|the best|a lifesaver|made up|in sight)|be .*\b(than|now)\b)|\bat all\b|countless| or /i;
  // have 라도 내가 하는 일 (회의하다·시켜서 하게 하다), 반대로 내가 고르는 일이 아닌 것
  const DOING = /^have (a (quick|virtual|company|team) |someone|him|her|\w+ takeout|[A-Z]\w+ |my \w+ (reach|call|look|get)|the \w+ (signed|sent|edited|finished|prepared))/;
  const FATE = /^(come up|take to|take on a (new look|scary look|worried tone)|hold)\b/i;
  const NOT_YET = /\b(tomorrow|next|later|sometime|soon|these days|(when|if|until|before|after|every time) (you|we|i|he|she|they|construction)|once (the|you|we|construction)|if you|what (he|she)'s)\b/i;
  // 바라지 않는 일: 도난당하다·지연되다 …  / 저절로 되는 좋은 일: 잘되다·낫다 …
  const UGLY = /^(run (late|into|out|over|(a|two|three) .*behind|behind|a couple)|get (in trouble|behind (on|others|my)|a bit sidetracked|stolen|broken|fired|me down|off with)|break (my|down( in tears)?$|up( a bit| today)?$)|hurt|tear|pull something|come down with|lose|struggle|experience|be (at risk|taken in|let down|completely ruined|slow)|let down|keep \w+ing|cut in|spend too|come out (too|slightly)|take up (a lot|too)|make (off\b(?! of)|away|up an? |out that)|have (issues|a (severe|mild|sore|really))|feel (under|out|fatigued|feverish|nauseous)|fall)\b/i;
  const LUCKY = /^(take off$|come across|come out|make me|get (over .*\b(cold|flu|bug)|fixed|hired|promoted|accepted|off without)|feel (better|strong|like myself)|grow)\b/i;
  const ADV = /^(already|just|normally|usually|finally|really|still|also|suddenly|probably|always|often|sometimes|slowly|currently|recently|actually|definitely|barely|please|perhaps|maybe|kindly|quickly|now|then)$/i;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /** 문장 → { s: 주어, vp: 원형 동작, pp: 과거분사 동작, from: 원래 틀, state } | null */
  function parse(en) {
    let t = String(en).replace(/[’‘]/g, "'").trim();
    if (/[.!?]\s+\S/.test(t) || /["“:;]/.test(t)) return null;                      // 여러 문장
    if (/n't\b|\b(not|never|any|anything|anyone|no|nothing|cannot|neither|yet|nobody|but|until|unless|ever|whether)\b/i.test(t.replace(/^why don't /i, 'why-do ').replace(/\b(can't|couldn't|didn't) (quite )?/i, ''))) return null;
    if (/\bdidn't use to\b|n't .*\bmuch\b/i.test(t)) return null;
    if (/\b(can't|couldn't|didn't)\b/i.test(t)) t = t.replace(/\bcan't (quite )?/i, 'can ').replace(/\bcouldn't (quite )?/i, 'could ').replace(/\bdidn't (quite )?/i, 'will ');   // 부정은 틀이 바뀌면 사라진다
    const q = /\?$/.test(t);
    t = t.replace(/[.!?]+$/, '');
    t = t.replace(/^(as soon as|if|when|before|after|once|while|since)\b[^,]*,\s*/i, '');
    t = t.replace(/^(so|and|sorry|okay|ok|unfortunately|well|thanks|hey|first|next|finally|today|perhaps|maybe|overall|in short|by the way|in this presentation|lastly|then|also|hopefully|to be honest|honestly),?\s+/i, '');
    if (/,/.test(t)) return null;
    t = t.replace(/^i (think|hope|heard|guess|believe) (that )?(?=(i|you|we|they|he|she|the|my|our|your)\b)/i, '');
    let m, S = null, rest = null, from = '', form = 'base';
    const set = (s, r, f, k) => { S = s; rest = r; from = f; form = k || 'base'; };
    if (q) {
      if ((m = t.match(/^why-?\s?don't (i|you|we) (.+)$/i))) set(m[1], m[2], 'why');
      else if ((m = t.match(/^what if (i|you|we) (.+)$/i))) set(m[1], m[2], 'why', 'fin');
      else if ((m = t.match(/^(?:can|could|will|would) (i|you|we|they|he|she) (?:be able to )?(.+)$/i)) && !/^(mind|like|rather|say|it be)\b/i.test(m[2])) set(m[1], m[2], 'can');
      else if ((m = t.match(/^(?:do|did|does) (i|you|we|they|he|she) (.+)$/i))) set(m[1], m[2], 'q');
      else if ((m = t.match(/^have (you|we|they) (.+)$/i))) set(m[1], m[2], 'q', 'pp');
      else if ((m = t.match(/^are (you|we|they) (.+)$/i))) set(m[1], m[2], 'q', 'be');
      else return null;
    } else if ((m = t.match(/^let's (.+)$/i))) set('we', m[1], 'lets');
    else if ((m = t.match(/^let me (.+)$/i))) set('i', m[1], 'will');
    else if ((m = t.match(/^(?:please |just |feel free to |make sure to )+(.+)$/i))) set('you', m[1], 'imp');
    else {
      if (/^(it|there|this|that|what|how|who|here|which|these|those|one|all|everything|everyone|thank|congratulations|in|on|at|for|with|as|to|nice|good|great|long)\b/i.test(t) || /^\w+ing\b/i.test(t)) return null;
      const w = t.split(/\s+/);
      const first = w[0].toLowerCase();
      if (BASE.has(first) && !PRO[first]) set('you', t, 'imp');
      else {
        let i = 0;
        const pm = first.match(/^(i|you|we|they|he|she)(?:'(\w+))?$/);
        if (pm) {
          S = pm[1]; i = 1;
          if (pm[2]) { w.splice(1, 0, { m: 'am', re: 'are', ll: 'will', ve: 'have-aux', d: 'would', s: /^(been|got|gotten)$/.test(ADV.test(w[1] || '') ? w[2] : w[1]) ? 'have-aux' : 'is' }[pm[2]] || '?'); }
        } else {
          if (!/^(the|my|our|your|his|her|their|a|an|[A-Z]\w*)$/.test(w[0])) return null;
          for (i = 1; i < Math.min(w.length, 6); i++) {
            const x = w[i].toLowerCase();
            const MODAL = /^(is|are|was|were|has|have|will|can|could|should|might|must)$/i;
            if (!MODAL.test(x) && MODAL.test(w[i + 1] || '')) continue;                  // The new hires will …
            if (/^(who|that|which|of|for|in|on|at|with|to|from|about)$/.test(x)) return null;
            if (/^(is|are|was|were|has|will|can|could|should|might|must)$/.test(x) || FROM.past[x] || FROM.s[x] && (i > 1 || !/^(the|my|our|your|his|her|their|a|an)$/i.test(w[0])) || (BASE.has(x) && /s$|^(parents|children|people|kids)$/i.test(w[i - 1]) )) break;
          }
          if (i >= Math.min(w.length, 6)) return null;
          S = w.slice(0, ADV.test(w[i - 1]) && i > 1 ? i - 1 : i).join(' ');
        }
        rest = w.slice(i).join(' '); form = 'fin';
      }
    }
    // 조동사·준조동사 벗기기
    let past = false, dur = false;
    for (let k = 0; k < 8; k++) {
      const w = rest.split(' '), a = w[0].toLowerCase(), r1 = w.slice(1).join(' ');
      if (!r1 && !BASE.has(a) && form !== 'fin') break;
      if (ADV.test(a) && w.length > 1) { rest = r1; continue; }
      if (form === 'fin') {
        if (/^(will|can|could|should|might|must|would|may)$/.test(a)) {
          if (a === 'would' && !/^(like to|love to)\b/.test(r1)) return null;
          from = from || (/^(should|must)$/.test(a) ? 'must' : a === 'will' ? 'will' : a === 'can' || a === 'could' ? 'can' : ''); rest = r1.replace(/^(like to|love to) /, ''); form = 'base'; continue;
        }
        if (/^(have|has|had|need|needs|gotta)$/.test(a) && (/^to /.test(r1) || a === 'gotta')) { from = 'must'; rest = r1.replace(/^to /, ''); form = 'base'; continue; }
        if (/^(want|wants|wanted|decided|plan|plans|tried|hope|prefer|love|like|managed|forgot|wanna)$/.test(a) && /^to /.test(r1)) { rest = r1.slice(3); form = 'base'; continue; }
        if (/^used to /.test(rest) || a === '?') return null;
        if (/^(am|is|are|was|were)$/.test(a)) { past = /^w/.test(a); form = 'be'; rest = r1; continue; }
        if (a === 'have-aux' || (/^(have|has)$/.test(a) && (FROM.pp[w[1]] || (ADV.test(w[1] || '') && FROM.pp[w[2]])))) { form = 'pp'; past = true; rest = r1; continue; }
        const b = FROM.past[a] && !(BASE.has(a) && FROM.past[a] === a) ? (past = true, FROM.past[a]) : FROM.s[a] || (BASE.has(a) ? a : null);
        if (!b) return null;
        rest = [b].concat(w.slice(1)).join(' '); form = 'base'; break;
      }
      if (form === 'be') {
        if (/^going to /.test(rest) && BASE.has(w[2])) { from = 'going'; rest = w.slice(2).join(' '); form = 'base'; continue; }
        if (FROM.ing[a]) { rest = [FROM.ing[a]].concat(w.slice(1)).join(' '); form = 'base'; break; }
        if (/^\w+ing$/.test(a) && !/^(interesting|exciting|amazing|morning|evening)$/.test(a)) return null;
        rest = 'be ' + rest; form = 'base'; break;
      }
      if (form === 'pp') {
        if (a === 'been' && /^to (?!\w+ing)/.test(r1)) { rest = 'go ' + r1; form = 'base'; break; }
        if (a === 'been') { form = 'be'; dur = true; rest = r1; continue; }
        if (!FROM.pp[a]) return null;
        rest = [FROM.pp[a]].concat(w.slice(1)).join(' '); form = 'base'; break;
      }
      if (/^(need|want|hope|have|aim) to /.test(rest)) { from = from || (a === 'need' || a === 'have' ? 'must' : ''); rest = w.slice(2).join(' '); continue; }
      if (/^be able to /.test(rest)) { rest = w.slice(3).join(' '); continue; }
      break;
    }
    if (form !== 'base') return null;
    let v = rest.split(' ')[0].toLowerCase();
    if (!BASE.has(v)) return null;
    if (/^be \w+ing\b/i.test(rest)) { const b = FROM.ing[rest.split(' ')[1]]; if (b) { rest = b + rest.slice(('be ' + rest.split(' ')[1]).length); v = b; } }
    if (/\b(that|so|too|such)\b.*\b(was|were|is|are)\b/.test(rest)) return null;
    if (dur) rest = rest.replace(/ (for|since) (?!(the|a|my|our|your|his|her)\b(?! (week|month|year|day|while|long))).*$/, '').replace(/ (these days|lately|recently|all (week|day|morning))$/, '');
    // 과거 문장은 때를 나타내는 꼬리를 뗀다 (어제 + 할 거예요 처럼 어긋나지 않게)
    if (past) rest = rest.replace(/ (because|when|after|before|so|while)\b.*$/, '').replace(/ and (i|you|we|they|he|she|it)\b.*$/i, '').replace(/ (yesterday( \w+)?|last (night|week|month|year|\w+day)|this morning|(about |almost |over |nearly )?(a few|a couple of|\w+) (days?|weeks?|months?|years?) ago|recently|lately|before|once|twice)$/, '');
    if (/ (when|after|because|and|so)\b.*\b(was|were|had|\w+ed)\b/.test(rest)) return null;
    if (rest.split(' ').length > 11 || rest === 'be' || (rest.split(' ').length === 1 && past === false && from !== 'must' && STATE.test(v))) return null;
    if (BAD.test(rest) || (from === 'imp' && (STATE.test(v) && v !== 'have' || / is /.test(rest)))) return null;
    const tail = rest.slice(v.length);
    return { s: S, vp: v + tail, pp: PP[v] + tail, from, v, kind: FATE.test(rest) ? 'state' : DOING.test(rest) ? 'act' : UGLY.test(rest) ? 'ugly' : LUCKY.test(rest) ? 'lucky' : v === 'be' || STATE.test(v) ? 'state' : 'act' };
  }

  const PLURAL = /(\b(people|children|parents|police|kids)|[^s]s)$| and /i;
  const TELL = {
    must: "have to ~ = ~해야 한다. 편하게 말할 때는 gotta",
    think: 'I think + 할 거다 = ~할 것 같다. 말할 때는 gonna',
    cant: "I don't think ~ can = ~ 못 할 것 같다 (not은 think 쪽에)",
    should: "should've + 과거분사 = ~했어야 했다 (안 했다)",
    hope: 'I hope ~ can = ~할 수 있으면 좋겠다',
    might: 'might = ~할 수도 있다 (확실하지 않을 때)',
    thinkNot: "I don't think + 할 거다 = ~지 않을 것 같다 (not은 think 쪽에)",
    hopeDo: 'I hope + 문장 = ~하면 좋겠다',
    hopeNot: "I hope ~ don't = ~ 안 하면 좋겠다",
  };
  /** 지금 문장을 바꾼 목록: [{ cue, en, tell, who }] */
  function make(en) {
    const p = parse(en); if (!p) return [];
    const low = String(p.s).toLowerCase(), pro = PRO[low];
    const S = pro ? pro[0] : /^((The|My|Our|Your|His|Her|Their|A|An) |(Business|Sales|Coffee|Work)$)/.test(p.s) ? p.s.charAt(0).toLowerCase() + p.s.slice(1) : p.s;
    const pl = !pro && PLURAL.test(p.s) && !/(news|starbucks)$/i.test(p.s);
    const be = pro ? pro[1] : S + (pl ? ' are' : ' is'), have = pro ? pro[2] : pl ? 'have' : 'has';
    const any = x => x.replace(/\bsome\b/, 'any');
    const F = {
      must: ['~해야 해요', `${cap(S)} ${have} to ${p.vp}.`],
      think: ['~할 것 같아요', `I think ${be} going to ${p.vp}.`],
      cant: ['~ 못 할 것 같아요', `I don't think ${S} can ${p.vp}.`],
      should: ['~했어야 했어요', `${cap(S)} should've ${p.pp}.`],
      hope: ['~할 수 있으면 좋겠어요', `I hope ${S} can ${p.vp}.`],
      might: ['~할 수도 있어요', `${cap(S)} might ${p.vp}.`],
      thinkNot: ['~지 않을 것 같아요', `I don't think ${be} going to ${any(p.vp)}.`],
      hopeDo: ['~하면 좋겠어요', `I hope ${S} ${have === 'has' ? s3(p.v) + p.vp.slice(p.v.length) : p.vp}.`],
      hopeNot: ['~ 안 하면 좋겠어요', p.v === 'be' ? `I hope ${low === 'i' ? "I'm not" : S + (have === 'has' ? " isn't" : " aren't")}${any(p.vp.slice(2))}.`
        : `I hope ${S} ${have === 'has' ? "doesn't" : "don't"} ${any(p.vp)}.`],
    };
    let keys = { ugly: ['think', 'might', 'hopeNot'], lucky: ['think', 'might', 'hopeDo'], state: ['think', 'might', 'thinkNot'], act: ['must', 'think', 'cant', 'should', 'hope'] }[p.kind];
    if (NOT_YET.test(p.vp)) keys = keys.filter(k => k !== 'should');
    if (p.from === 'must') keys = keys.filter(k => k !== 'must');
    if (/\b(some|too)\b/.test(p.vp)) keys = keys.filter(k => k !== 'cant');
    // 부탁·권유·명령은 원래 문장에 주어가 안 보이므로 알려 준다
    const who = /^(imp|lets|why|can|q|will)$/.test(p.from) && pro ? cap(pro[0]) : '';
    const same = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
    keys = keys.filter(k => same(F[k][1]) !== same(en));
    return keys.slice(0, 4).map(k => ({ cue: p.v === 'be' ? F[k][0].replace('~할', '~일').replace('~지 않을', '~이 아닐').replace('~ 안 하면', '~이 아니면') : F[k][0], en: F[k][1], tell: TELL[k], who }));
  }
  const API = { parse, make };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Frames = API;
})(typeof window !== 'undefined' ? window : globalThis);
