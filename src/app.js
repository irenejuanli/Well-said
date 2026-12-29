/* Well Said — a calm, browser-only speaking coach.
   Everything (settings, API key, answers, history) is stored in localStorage. */
'use strict';

/* ---------- content ---------- */
const QS = {
  interview: [
    'Tell me about yourself.',
    'Why are you interested in this role?',
    'Why are you making this career move?',
    'Walk me through your resume.',
    'Why should we hire you?',
    'Tell me about a time you disagreed with your manager.',
    'Tell me about a time you failed, and what you learned.',
    'What is your greatest weakness?',
    'Tell me about a project you are proud of.',
    'Where do you see yourself in five years?',
    'Why our company?'
  ]
};
const GROUPS = [['Interviews', ['star', 'ppf', 'acq']], ['Views and updates', ['pro', 'scqa', 'wsn']]];
const FW = {
  star: {
    name: 'STAR', label: 'STAR', lim: 120,
    when: 'For behavioral questions: “Tell me about a time you…”.',
    steps: [['S', 'Situation', 'One or two sentences: where, when, what was at stake.'], ['T', 'Task', 'Your responsibility or goal. Say “I”, not “we”.'], ['A', 'Action', 'Most of your time: two or three specific things you did, and why.'], ['R', 'Result', 'The outcome, with a number if you can, and what you learned.']],
    ex: ['Q: Tell me about a time you disagreed with your manager.', 'S: Two weeks before we launched a client report, my manager wanted to add a new data source.', 'T: I owned the timeline and the accuracy of the numbers.', 'A: I tested the new source on one month of data, found a 5% mismatch, and proposed launching on time with the old source and adding the new one in the next release.', 'R: We launched on schedule with no errors, and the new source went in a month later. I learned to disagree with a plan, not with a person.'],
    rule: 'Spend most of your time on Action. End on a Result.',
    coach: ['Keep Situation and Task to about a fifth of your time; Action is the heart of the story.', 'Say “I”, not “we”: they are hiring you, not your team.', 'Quantify the result if you can: time saved, money, errors, people affected.', 'Choose a story with real tension or a choice, not just hard work.', 'Close with one line on what you learned or would do again.'],
    phrases: ['A good example is when…', 'My job was to…', 'What I did was three things.', 'As a result…', 'What I took from it is…'],
    pitfalls: 'a long Situation, “we” instead of “I”, vague actions, no measurable Result, no lesson',
    first: 'Your first sentence (should set the scene briefly)',
    pool: ['Tell me about a time you disagreed with your manager.', 'Tell me about a time you failed, and what you learned.', 'Tell me about a time you led without formal authority.', 'Tell me about a time you worked under a tight deadline.', 'Tell me about a decision you made with incomplete information.', 'Tell me about a time you changed someone’s mind.', 'Tell me about a mistake you made and how you fixed it.', 'Tell me about a time you worked with a difficult colleague.', 'Tell me about a time you went beyond your role.', 'Tell me about a time you received critical feedback.']
  },
  ppf: {
    name: 'Present–Past–Future', label: 'Present–Past–Future', lim: 90,
    when: 'For “Tell me about yourself” and “Walk me through your resume”.',
    steps: [['1', 'Present', 'What you do now, and the strength that defines you.'], ['2', 'Past', 'Two or three experiences that built that strength. Pick, don’t list.'], ['3', 'Future', 'What you want next, and why this role fits.']],
    ex: ['Q: Tell me about yourself.', 'Present: I’m a product analyst at a fintech company, where I turn customer data into product decisions.', 'Past: I started in consulting, where I learned to structure messy problems, then moved in-house to see decisions through.', 'Future: Now I want to lead a product area end to end, which is why this role on your payments team stands out to me.'],
    rule: 'Tell a story with a direction, not a list of jobs.',
    coach: ['Aim for 60 to 90 seconds.', 'Pick one thread that connects every step: a skill, or a question you keep chasing.', 'Choose two or three highlights; save the rest for follow-up questions.', 'End on why this role, so the conversation turns to the job.', 'Leave out personal details they did not ask for.'],
    phrases: ['Today I…', 'The thread through my career is…', 'Before that, I…', 'What brings me here is…', 'That’s why this role…'],
    pitfalls: 'reciting the resume in order, no connecting thread, too many details, no link to this role at the end',
    first: 'Your first sentence (should say who you are now)',
    pool: ['Tell me about yourself.', 'Walk me through your resume.', 'Why are you making this career move?', 'How would your colleagues describe you?', 'What should I know about you that is not on your resume?', 'Introduce yourself to a new team in one minute.']
  },
  acq: {
    name: 'ACQ', label: 'ACQ · Answer first', lim: 60,
    when: 'For direct questions: interviews, networking, “why” questions.',
    steps: [['A', 'Answer', 'Give your conclusion in the first sentence.'], ['C', 'Context', 'Add only the background that supports it.'], ['Q', 'Question', 'Optionally check whether they want more detail.']],
    ex: ['Q: Why did you leave your last job to pursue an MBA?', 'A: I wanted to move closer to decision-making.', 'C: My last role taught me how the business works, but I realized I missed owning the analysis and the call. The MBA is how I am making that shift.', 'Q: I’d be happy to share more about how I’m making that transition.'],
    rule: 'Give the answer first. Earn the right to elaborate.',
    coach: ['Say the answer in one sentence before any background.', 'Keep only the context that supports the answer; cut the rest.', 'In interviews you can skip Q, or use it as a short bridge.', 'If you need time, use a phrase below instead of thinking out loud.'],
    phrases: ['Let me take a moment to organize my thoughts.', 'The short answer is…', 'My initial take is…', 'There are two things I’d highlight.'],
    pitfalls: 'background before the answer, thinking out loud, context that does not support the answer',
    first: 'Your first sentence (should be your answer)',
    pool: QS.interview
  },
  pro: {
    name: 'PRO', label: 'PRO · Take a position', lim: 60,
    when: 'For sharing a view: decisions, disagreements, “what do you think?”.',
    steps: [['P', 'Position', 'State where you stand. Avoid “it depends”.'], ['R', 'Reason', 'One or two specific reasons: numbers, mechanisms, risks.'], ['O', 'Open', 'Invite challenge without backing away from your view.']],
    ex: ['Q: Should we do this deal?', 'P: I’d recommend passing on this deal for now.', 'R: The price doesn’t compensate us for the refinancing risk in year two.', 'O: I’d be interested to hear if anyone sees downside protection I may have missed.'],
    rule: 'You can be assertive and open-minded at the same time.',
    coach: ['Commit: “I recommend…” beats “I think maybe…”.', 'Use one or two strong reasons, not five weak ones.', 'Make reasons specific: a number, a mechanism or a risk.', 'Open the floor without taking your view back.', 'Watch the softeners: probably, might, it depends.'],
    phrases: ['My view is…', 'I’d recommend…', 'The main reason is…', 'I’d like to hear if anyone sees it differently.'],
    pitfalls: 'hedging or overly agreeable phrases (maybe, it depends, probably, that makes sense), generic reasons, retreating when inviting challenge',
    first: 'Your first sentence (should be your position)',
    pool: ['Should companies require employees to be in the office five days a week?', 'Will AI replace most entry-level analyst work in the next five years?', 'Should a startup prioritize growth or profitability right now?', 'Is an MBA still worth it today?', 'Your team can launch now with known gaps, or wait two months. What do you recommend?', 'A colleague’s proposal has a flaw your manager has not noticed. Do you raise it in the meeting?', 'A client asks for a 15% discount to sign this quarter. Do you agree?', 'Early in a career, is it better to join a large company or a startup?', 'Is remote work better or worse for productivity?', 'Should your company use AI to screen job applicants?']
  },
  scqa: {
    name: 'SCQA', label: 'SCQA', lim: 90,
    when: 'For analysis and recommendations: proposals, investment views, briefing leaders.',
    steps: [['S', 'Situation', 'The stable context your listener already accepts.'], ['C', 'Complication', 'What changed, or what is at risk.'], ['Q', 'Question', 'The question this raises.'], ['A', 'Answer', 'Your recommendation, then its main support.']],
    ex: ['Q: Should we keep our exposure to regional banks?', 'S: Regional banks have been a steady part of our credit portfolio for years.', 'C: Deposit costs have risen faster than loan yields, and office-loan losses are starting to show.', 'Q: So should we keep the full position?', 'A: I recommend cutting it by a third, starting with the banks most exposed to office loans, and keeping those with strong deposit franchises.'],
    rule: 'Set it up in a few sentences, then land on a clear answer.',
    coach: ['Keep Situation short: only what the listener already agrees with.', 'The Complication is the reason to listen; make it concrete.', 'You can say the Question out loud: “So the question is…”.', 'Your Answer should be a recommendation, not a summary.', 'For senior listeners, try Answer first, then Situation and Complication as support.'],
    phrases: ['As you know…', 'What has changed is…', 'So the question is…', 'My recommendation is…'],
    pitfalls: 'a long Situation, a vague Complication, an Answer that summarizes instead of recommending',
    first: 'Your first sentence (should set the shared context)',
    pool: ['Should we keep our exposure to regional banks?', 'Should our company move to a four-day work week?', 'Should we expand into a new market next year?', 'A key client is unhappy. What should we do?', 'Should we replace our reporting process with an AI tool?', 'Pitch an idea you believe in to a senior leader.', 'Our project is behind schedule. What do you recommend?']
  },
  wsn: {
    name: 'What · So what · Now what', label: 'What · So what · Now what', lim: 60,
    when: 'For updates and reacting to news: market events, project status, incidents.',
    steps: [['1', 'What', 'The fact, in one or two sentences.'], ['2', 'So what', 'Why it matters, for whom, and how much.'], ['3', 'Now what', 'What you recommend or will do next.']],
    ex: ['Q: The central bank just cut rates. What do you think?', 'What: The central bank cut rates by a quarter point, as expected, but signaled fewer cuts next year.', 'So what: Borrowing costs stay higher for longer, which hurts companies that must refinance in the next twelve months.', 'Now what: I would review the issuers in our portfolio with near-term maturities and trim the weakest.'],
    rule: 'Facts, then meaning, then action. Never stop at the facts.',
    coach: ['Keep “What” to the facts; save your opinion for the next step.', '“So what” is where your judgment shows: who is affected, and how much.', 'Always end with “Now what”: a recommendation, a next step or an owner.', 'If you are unsure, say what would change your view.'],
    phrases: ['Here’s what happened…', 'Why it matters is…', 'What I’d do next is…', 'What would change my view is…'],
    pitfalls: 'opinion mixed into the facts, no clear impact, ending without a next step',
    first: 'Your first sentence (should state the fact)',
    pool: ['The central bank just cut rates. What do you think?', 'A major client just announced layoffs. What does it mean for us?', 'Give me a one-minute update on your current project.', 'A competitor launched a cheaper product. How should we respond?', 'Oil prices jumped 10% this week. So what?', 'Our key metric dropped last month. Walk me through it.', 'A new regulation was announced in your industry. What should we do?']
  }
};
const SOURCES = 'ACQ and PRO: Vinh Giang. SCQA: Barbara Minto, The Pyramid Principle. What · So what · Now what: Rolfe, Freshwater and Jasper’s reflective model. STAR and Present–Past–Future: widely used interview structures.';
const PRINCIPLES = ['Pause before you speak.', 'Lead with your answer.', 'Share your judgment, not your entire thought process.', 'Have a point of view. Stay open to challenge.', 'Use your voice intentionally.'];
const FILLERS = [['well', /(^|[.!?,]\s*)well\b/gi], ['I think', /\bI think\b/gi], ['maybe', /\bmaybe\b/gi], ['I guess', /\bI guess\b/gi], ['it depends', /\bit (really )?depends\b/gi], ['kind of', /\bkind of\b/gi], ['sort of', /\bsort of\b/gi], ['you know', /\byou know\b/gi], ['basically', /\bbasically\b/gi], ['actually', /\bactually\b/gi], ['um / uh', /\b(um+|uh+|erm)\b/gi], ['I mean', /\bI mean\b/gi]];
const HEDGES = [['fine with either', /\bfine with (either|anything)\b/gi], ['open to anything', /\bopen to anything\b/gi], ['whatever works', /\bwhatever works\b/gi], ['that makes sense', /\bthat makes sense\b/gi], ['probably', /\bprobably\b/gi], ['might', /\bmight\b/gi], ['perhaps', /\bperhaps\b/gi], ['on the other hand', /\bon the other hand\b/gi]];
const LIMITS = [[60, '60 sec'], [90, '90 sec'], [120, '2 min'], [180, '3 min']];

/* ---------- storage ---------- */
const KEY = 'answerFirst.v1';
const FEEDBACK_SERVICE_URL = window.WELL_SAID_FEEDBACK_SERVICE_URL || 'https://well-said-feedback.well-said-feedback-worker.workers.dev';
const DEF = { settings: { apiKey: '', model: 'claude-sonnet-5-6', lang: 'en', profile: '', voice: '', recognitionLang: 'en-US', rate: 0.9, lim: 90, mode: 'acq', pause: true, punctuation: true }, qbank: [], answers: {}, history: [] };
let D = load();
function load() {
  try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && typeof x === 'object') { const s = { ...DEF.settings, ...(x.settings || {}) }; if (s.model === 'claude-sonnet-5-5') s.model = DEF.settings.model; return { ...DEF, ...x, settings: s }; } } catch (_) {}
  return JSON.parse(JSON.stringify(DEF));
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (_) { toast('Could not save: browser storage is full or blocked.'); return false; } }
const set = D.settings;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function h(t, a, ...kids) {
  const e = document.createElement(t);
  if (a) for (const [k, v] of Object.entries(a)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(4)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return e;
}
let toastT = 0;
function toast(m, ms = 3500) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
const words = t => (String(t || '').trim().match(/\S+/g) || []).length;
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const limEn = s => s >= 120 ? (s / 60) + ' minutes' : s + ' seconds';
const sents = t => (String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || []).map(s => s.trim()).filter(s => /[A-Za-z]/.test(s));
const count = (t, list) => list.map(([l, re]) => [l, (String(t || '').match(re) || []).length]).filter(x => x[1]);
const plain = t => (String(t || '').replace(/\/+/g, ' ').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).join(' ');
const ordinaryStart = new Set("a able about above across actually after again ago almost alone already also although always am among an and another any anyone anything are around as at away back bad be because been before behind being below best better between big both but by can cannot care case certain clearly come common could day different did do does done don't can't won't didn't doesn't isn't wasn't down during each early easy either else enough even ever every everyone everything example far few first follow for from full further get give go good great had has have he he's help her here high him his how however if important in including into is it it's its just keep kind know large last later leave left less let like likely little long look made make many me mean might more most much must my near need never new next no not now of off often old on once one only or other our out over own particular people perhaps place point possible problem provide public quite rather really right same say see seem she she's should since small so some someone something sometimes soon still such take than that that's the their them then there there's therefore these they they're thing think this those though through time to today together too try two under understand until up us use useful very want was way we we're well were what when where which while who whole why will with within without would year yes yet you you're your it’s that’s we’re they’re you’re he’s she’s there’s don’t can’t won’t didn’t doesn’t isn’t wasn’t".split(' '));
function continuedCase(part) {
  const m = String(part || '').match(/^[A-Za-z][A-Za-z'’]*/); if (!m) return part;
  const word = m[0], lower = word.toLowerCase();
  // Names and uncommon words can be missed; only known ordinary title-case words are lowered.
  const next = part.slice(word.length).match(/^\s+([A-Z][A-Za-z'’]*)/);
  if (!ordinaryStart.has(lower) || /^i(?:['’]|$)/i.test(word) || /[A-Z]/.test(word.slice(1)) || /^[A-Z]+$/.test(word) || next) return part;
  return lower + part.slice(word.length);
}
function dictationText() {
  const chunks = st.chunks || [], raw = chunks.map(x => x.text).join(' ').trim();
  let text = '';
  chunks.forEach((chunk, i) => {
    let part = String(chunk.text || '').trim(); if (!part) return;
    if (!text) { text = part; return; }
    const prev = chunks[i - 1];
    text += ' ' + (/[.!?…]$/.test(String(prev.text || '').trim()) ? part : continuedCase(part));
  });
  // The app adds no punctuation or words; this check is the fallback if formatting ever loses a word.
  return plain(text) === plain(raw) ? text : raw;
}
const pool = m => FW[m] ? FW[m].pool : QS.interview;
const myQs = () => D.qbank.map(x => x.q);
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- practice state ---------- */
const st = { state: 'idle', topic: pool(set.mode)[0], custom: '', cur: '', curMode: set.mode, text: '', partial: '', chunks: [], t0: 0, secs: 0, lim: set.lim, timer: 0, thinkEnd: 0, mic: '', micErr: '', heard: false, shortEnds: 0, fb: '', fbState: '', fbMessage: '', punctState: '', punctMessage: '', hid: false };
const topic = () => st.custom.trim() || st.topic;

/* speech recognition (Web Speech API) */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let recRestart = 0;
let micWatch = 0;
const inWechat = /MicroMessenger/i.test(navigator.userAgent);
function micMessage() {
  const tail = ' You can type your answer below.';
  if (inWechat) return 'Dictation does not work inside WeChat. Tap ··· at the top right and open this page in Safari or Chrome.' + tail;
  const m = { none: 'This browser cannot do dictation. Open this page in Chrome, Edge or Safari.', 'not-allowed': 'The microphone is blocked for this site. Allow it in your browser’s site settings, then press Start again.', 'audio-capture': 'No microphone was found. Plug one in or check your sound settings.', network: 'This browser could not reach its speech service. Try another browser or check your connection.', 'service-not-allowed': 'This browser refused dictation. On iPhone, turn on Dictation in Settings → General → Keyboard. Otherwise open the page in Chrome or Safari.', 'language-not-supported': 'This browser does not support the chosen dictation accent. Change it in Settings.', silent: 'Nothing heard yet. Check that your microphone is not muted or try another browser.', repeat: 'Dictation keeps stopping before it can listen. Try another browser.' };
  return (m[st.micErr] || m.silent) + tail;
}
function addChunk(text) {
  text = String(text || '').trim(); if (!text) return;
  st.chunks.push({ text });
}
function flushPartial() {
  if (!st.partial) return;
  addChunk(st.partial); st.partial = ''; st.text = dictationText();
}
function micStart() {
  if (!SR) { st.mic = 'none'; return; }
  try {
    const r = new SR(); rec = r; r.born = Date.now(); r.lang = set.recognitionLang || 'en-US'; r.continuous = true; r.interimResults = true;
    r.onresult = e => {
      if (st.state !== 'rec' || st.mic !== 'on') return;
      let pending = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i], text = r[0].transcript;
        if (r.isFinal) { if (i >= e.resultIndex) { addChunk(text); st.partial = ''; } }
        else if (String(text || '').trim()) pending += (pending ? ' ' : '') + text.trim();
      }
      const hadMessage = !!st.micErr;
      r.heard = st.heard = true; clearTimeout(micWatch); st.micErr = ''; st.partial = pending;
      st.text = dictationText();
      if (hadMessage) render(); else live();
    };
    r.onerror = e => { if (e.error === 'no-speech' || e.error === 'aborted') { if (!st.heard) { st.micErr = 'silent'; render(); } return; } st.micErr = e.error; flushPartial(); micStop(); st.mic = 'fail'; render(); };
    r.onend = () => {
      if (r !== rec || st.state !== 'rec' || st.mic !== 'on') return;
      // Browsers may end a continuous session after a pause. Keep its last interim words,
      // then create a fresh session; reusing the ended object is less reliable in Chrome.
      flushPartial(); rec = null; clearTimeout(recRestart);
      const quick = !r.heard && Date.now() - r.born < 1000;
      st.shortEnds = quick ? st.shortEnds + 1 : 0;
      if (st.shortEnds >= 3) { st.micErr = 'repeat'; st.mic = 'fail'; render(); return; }
      recRestart = setTimeout(() => { if (st.state === 'rec' && st.mic === 'on' && !rec) micStart(); }, 50);
    };
    r.start(); st.mic = 'on';
  } catch (_) { st.mic = 'fail'; st.micErr = 'network'; }
}
function micStop() { clearTimeout(recRestart); clearTimeout(micWatch); const r = rec; rec = null; if (r) { r.onresult = null; r.onerror = null; r.onend = null; try { r.stop(); } catch (_) {} } }
function live() {
  const e = $('#live'); if (!e) return;
  if (!st.text && !st.partial) { e.replaceChildren(h('i', { text: 'Start speaking. Your words will appear here…' })); return; }
  e.replaceChildren(st.text, st.partial ? h('i', { text: (st.text ? ' ' : '') + st.partial }) : '');
}

function start() {
  if (st.state === 'rec' || st.state === 'think') return;
  st.cur = topic(); st.curMode = set.mode;
  if (set.pause) {
    st.state = 'think'; st.thinkEnd = Date.now() + 3000; clearInterval(st.timer);
    st.timer = setInterval(() => { const left = Math.ceil((st.thinkEnd - Date.now()) / 1000); const e = $('#think'); if (e) e.textContent = String(Math.max(0, left)); if (left <= 0) { clearInterval(st.timer); go(); } }, 200);
    render(); return;
  }
  go();
}
function go() {
  Object.assign(st, { state: 'rec', text: '', partial: '', chunks: [], t0: Date.now(), secs: 0, lim: set.lim, fb: '', fbState: '', fbMessage: '', punctState: '', punctMessage: '', mic: '', micErr: SR ? '' : 'none', heard: false, shortEnds: 0 });
  micStart(); clearInterval(st.timer);
  micWatch = setTimeout(() => { if (st.state === 'rec' && !st.heard && st.mic === 'on') { st.micErr = 'silent'; render(); } }, 8000);
  st.timer = setInterval(() => { const left = Math.max(0, st.lim - Math.floor((Date.now() - st.t0) / 1000)); const e = $('#left'); if (e) e.textContent = clock(left); if (left <= 0) stop(); }, 250);
  render();
}
function stop() {
  if (st.state !== 'rec') return;
  const dictated = st.mic === 'on';
  clearInterval(st.timer); if (dictated) flushPartial(); micStop();
  const ta = $('#typed');
  if (ta) st.text = ta.value;
  else st.text = dictationText();
  st.secs = Math.max(1, Math.min(st.lim, Math.round((Date.now() - st.t0) / 1000)));
  st.state = 'done';
  if (st.text.trim()) { D.history.unshift({ ts: new Date().toISOString(), date: today(), q: st.cur, mode: st.curMode, secs: st.secs, text: st.text.trim(), words: words(st.text), typed: !dictated }); D.history = D.history.slice(0, 200); persist(); }
  render();
  if (dictated && set.punctuation && st.text.trim()) punctuate(st.text);
}
function syncHistory() { const x = D.history[0]; if (x && x.q === st.cur && x.ts && Date.now() - Date.parse(x.ts) < 6 * 3600e3) { x.text = st.text.trim(); x.words = words(x.text); if (st.fb) x.feedback = st.fb; persist(); } }

/* ---------- feedback prompt ---------- */
function prompt(text) {
  const zh = set.lang === 'zh', m = st.curMode, f = FW[m], max = Math.round(st.lim * 2.1);
  const who = set.profile.trim() ? 'About the speaker: ' + set.profile.trim() + '\n' : 'The speaker is a professional, possibly a non-native English speaker, practicing for interviews and workplace conversations.\n';
  const L = zh ? 'Simplified Chinese' : 'English';
  const fw = f ? 'They are practicing the ' + f.name + ' framework: ' + f.steps.map(x => x[1] + ' (' + x[2] + ')').join(', then ') + '. They were told to pause, form a view, then speak, and not to think out loud.\n' : '';
  const p1 = f ? '1. ' + f.name + ' check: one line per step (' + f.steps.map(x => x[1]).join(', ') + '). For each, quote the words that do that step, or say it is missing, then say yes, partly or no, and why.\n2. Coach notes: check for these common mistakes: ' + f.pitfalls + '. Also list filler words, hedges and self-corrections with counts. Say which matter most. If there are none, say so.\n'
    : '1. Conclusion first: did the first sentence state the conclusion? Yes, partly or no, then one sentence why.\n2. Structure: two or three sentences on the structure and what was missing or unnecessary.\n';
  const order = f ? ', following ' + f.steps.map(x => x[1]).join(', then ') + (m === 'pro' ? ', keeping their position unless they never took one, in which case take the position their reasons best support' : '') : ', conclusion first';
  return 'You are an English speaking and executive-presence coach.\n' + who + fw +
    'Below are the question and a speech-to-text transcript of a spoken answer of up to ' + limEn(st.lim) + '. The transcript may contain recognition errors and missing punctuation: ignore obvious transcription glitches.\n\n' +
    'Question: ' + st.cur + '\nDuration: ' + st.secs + ' seconds, about ' + words(text) + ' words.\nTranscript:\n"""\n' + text + '\n"""\n\n' +
    'Give feedback in ' + L + ', as plain text with no Markdown symbols, in exactly these five numbered parts' + (zh ? ' (keep the part titles in English)' : '') + ':\n' + p1 +
    '3. Three fixes: three items, each as the original English phrase, an arrow, a more natural English phrasing, then a short reason. Focus on word choice, grammar and unnatural phrasing, not accent.\n' +
    '4. Rewrite: an improved English version they could say in ' + limEn(st.lim) + ' (at most ' + max + ' words), written as one plain paragraph with no labels' + order + ', keeping their facts and inventing nothing.\n' +
    '5. Practice next: one sentence.\nBe direct and specific. No generic praise.';
}
const rewriteOf = fb => { const m = String(fb || '').match(/(?:^|\n)\s*4\s*[.、．]\s*(?:Rewrite|改写版?)\s*[:：]?\s*([\s\S]*?)(?:\n\s*5\s*[.、．]|$)/i); return m ? m[1].trim() : ''; };

async function claude(content, maxTokens) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': set.apiKey.trim(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: set.model.trim() || DEF.settings.model, max_tokens: maxTokens || 1500, messages: [{ role: 'user', content }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
  return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
}
async function serviceFeedback(text) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 130000);
  try {
    const r = await fetch(FEEDBACK_SERVICE_URL.replace(/\/$/, '') + '/feedback', { method: 'POST', signal: controller.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: st.curMode, question: st.cur, transcript: text, secs: st.secs, lim: st.lim, lang: set.lang }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok && typeof j.text === 'string') return j.text;
    const code = j.error && j.error.code;
    const messages = { RATE_LIMITED: 'Today’s free feedback limit is reached. Try again tomorrow. You can still use Copy prompt in More options.', DAILY_BUDGET_EXHAUSTED: 'Today’s free feedback is used up. Try again tomorrow. You can still use Copy prompt in More options.', LIFETIME_BUDGET_EXHAUSTED: 'The free feedback budget is used up. You can still use Copy prompt in More options.', FEEDBACK_DISABLED: 'The feedback service is unavailable.', FEEDBACK_NOT_CONFIGURED: 'The feedback service is not configured yet.', STORE_UNAVAILABLE: 'The feedback service is unavailable.', MODEL_TIMEOUT: 'Feedback took too long. Try again.', BAD_INPUT: 'Your answer could not be sent. Check its length and try again.', BAD_CONTENT_TYPE: 'Your answer could not be sent. Try again.', REQUEST_TOO_LARGE: 'Your answer is too long to send.', BAD_CONFIGURATION: 'The feedback service is unavailable.' };
    throw Object.assign(new Error(messages[code] || 'The feedback service is unavailable.'), { service: true });
  } catch (e) { if (e.name === 'AbortError') throw new Error('Feedback took too long. Try again.'); if (e.service) throw e; throw new Error('Could not reach the feedback service.'); }
  finally { clearTimeout(timer); }
}
function punctuationPrompt(text) { return 'Add punctuation, capitalization, and sentence breaks to this speech transcript. Return only the transcript. Do not add, remove, reorder, correct, or translate any word. Keep filler words, repetitions, false starts, grammar mistakes, and recognizer mistakes exactly as spoken.\n\nTranscript:\n"""\n' + text + '\n"""'; }
// Same rule as worker/src/punctuation.js: words, numbers, symbols and quotes must all survive.
function sameWords(a, b) {
  const all = (t, re) => (String(t || '').match(re) || []).join(' ');
  return plain(a) === plain(b) && all(a, /\p{N}+(?:[.,:]\p{N}+)*/gu) === all(b, /\p{N}+(?:[.,:]\p{N}+)*/gu) && all(a, /['’"“”]/g) === all(b, /['’"“”]/g)
    && all(a.toLowerCase(), /[^\s.,!?;:'’"“”()\-–—…]/gu) === all(b.toLowerCase(), /[^\s.,!?;:'’"“”()\-–—…]/gu);
}
async function servicePunctuation(text) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 30000);
  try {
    const r = await fetch(FEEDBACK_SERVICE_URL.replace(/\/$/, '') + '/punctuate', { method: 'POST', signal: controller.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ transcript: text, lang: 'en' }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok && j.applied && typeof j.text === 'string' && sameWords(text, j.text)) return j.text;
    throw new Error('Punctuation could not be added.');
  } catch (e) { if (e.name === 'AbortError') throw new Error('Punctuation could not be added.'); throw e; }
  finally { clearTimeout(timer); }
}
async function punctuate(text) {
  if (st.punctState === 'run') return;
  st.punctState = 'run'; st.punctMessage = 'Adding punctuation…'; render();
  try {
    const out = set.apiKey.trim() ? await claude(punctuationPrompt(text), Math.min(5000, words(text) * 3 + 2048)) : await servicePunctuation(text);
    if (st.state === 'done' && st.text === text && sameWords(text, out)) { st.text = out; syncHistory(); st.punctMessage = ''; }
    else if (st.state === 'done' && st.text === text) st.punctMessage = 'Punctuation could not be added.';
  } catch (_) { if (st.state === 'done' && st.text === text) st.punctMessage = 'Punctuation could not be added.'; }
  if (st.punctMessage === 'Adding punctuation…') st.punctMessage = '';
  st.punctState = ''; render();
}
async function feedback() {
  const text = st.text.trim(); if (!text) { toast('There is nothing to review yet.'); return; }
  if (st.fbState === 'run') return;
  if (!set.apiKey.trim() && !FEEDBACK_SERVICE_URL) { openSettings(); toast('Add your Anthropic API key in Settings, or use “Copy prompt”.', 5000); return; }
  st.fbState = 'run'; st.fb = ''; st.fbMessage = 'Reading your answer…'; render();
  try { st.fb = set.apiKey.trim() ? await claude(prompt(text), 1500) : await serviceFeedback(text); st.fbState = 'ok'; st.fbMessage = ''; syncHistory(); }
  catch (e) { st.fbState = 'err'; st.fbMessage = 'Feedback failed: ' + e.message; }
  render();
}
async function copyPrompt() {
  const text = st.text.trim(); if (!text) { toast('There is nothing to review yet.'); return; }
  try { await navigator.clipboard.writeText(prompt(text)); toast('Copied. Paste it into Claude or ChatGPT, then paste the reply back here if you want to keep it.', 6000); }
  catch (_) { openEditor('Copy this prompt', [['p', 'Select all and copy', 'big']], { p: prompt(text) }, null); }
}
function pasteFeedback() {
  openEditor('Paste the feedback you got', [['fb', 'Feedback', 'big']], { fb: st.fb }, v => { st.fb = v.fb.trim(); st.fbState = st.fb ? 'ok' : ''; st.fbMessage = ''; syncHistory(); render(); });
}
function feedbackView(text) {
  return h('div', { class: 'fb' }, String(text || '').split('\n').map(line => {
    const m = line.match(/^(\s*[1-5]\s*[.、．]\s*[^:\n]+:)(.*)$/);
    return m ? h('div', { class: 'fb-part' }, h('strong', { text: m[1] }), m[2]) : h('div', { text: line || ' ' });
  }));
}

/* ---------- model answers ---------- */
const ans = q => D.answers[q];
function editAnswer(q, text) {
  const a = ans(q);
  openEditor('Model answer · ' + q, [['text', 'Your model answer. Edit freely; this is what you will rehearse.', 'big']], { text: text != null ? text : (a && a.text) || '' }, v => {
    if (!v.text.trim()) { toast('The answer is empty, so it was not saved.'); return; }
    D.answers[q] = { ...(a || {}), text: v.text.trim(), ts: new Date().toISOString() }; if (a && a.chunked && plain(a.chunked) !== plain(v.text)) delete D.answers[q].chunked;
    persist(); toast(a ? 'Model answer updated.' : 'Saved as your model answer.'); render();
  }, a ? () => { delete D.answers[q]; persist(); render(); } : null);
}
function editChunks(q) {
  const a = ans(q); if (!a) return;
  openEditor('Pauses and key points', [['chunked', 'Mark pauses with / (short) and // (long). Only add marks; do not change words.', 'big'], ['keys', 'Key points, one per line', 'mid']], { chunked: a.chunked || a.text, keys: (a.keys || []).join('\n') }, v => {
    if (v.chunked.trim() && plain(v.chunked) !== plain(a.text)) { toast('The words changed. To change words, edit the model answer first.', 6000); return false; }
    a.chunked = v.chunked.trim() || undefined; a.keys = v.keys.split('\n').map(x => x.trim()).filter(Boolean); persist(); render();
  });
}
let chunkBusy = false;
async function autoChunk(q) {
  const a = ans(q); if (!a) return;
  if (!set.apiKey.trim()) { toast('Auto pauses need an API key. You can add marks by hand with “Edit pauses”.', 6000); return; }
  chunkBusy = true; render();
  const p = 'You are a public-speaking coach for a non-native English speaker who will memorize and say this answer aloud.\n1. Insert pause marks: put " / " between thought groups (usually 3 to 7 words, where a fluent American speaker would briefly pause) and " // " where a point ends or the idea shifts. Do not add, remove, reorder or change any word or punctuation. Avoid one-word chunks.\n2. List 3 to 6 key points in order, each a cue phrase of at most 8 words.\n\nAnswer:\n"""\n' + a.text + '\n"""\n\nReturn only a JSON object: {"chunked": "...", "keys": ["..."]}';
  try {
    const out = await claude(p, 2000); const j = JSON.parse((out.match(/\{[\s\S]*\}/) || ['{}'])[0]);
    if (typeof j.chunked !== 'string' || plain(j.chunked) !== plain(a.text)) toast('The result changed some words, so it was not saved. Try again.', 6000);
    else { a.chunked = j.chunked.trim(); a.keys = Array.isArray(j.keys) ? j.keys.filter(x => typeof x === 'string').slice(0, 8) : []; persist(); toast('Pauses and key points added.'); }
  } catch (e) { toast('Could not add pauses: ' + e.message, 6000); }
  chunkBusy = false; render();
}
function parseChunks(t) {
  const all = [];
  for (const s of sents(t)) {
    const out = []; let cur = '';
    for (const p of s.split(/(\/\/|\/)/)) {
      if (p === '/' || p === '//') {
        if (cur.trim()) out.push({ t: cur.trim(), b: p });
        else if (!out.length && all.length) { const prev = all[all.length - 1]; prev[prev.length - 1].b = p; }
        cur = '';
      } else cur += p;
    }
    if (cur.trim()) out.push({ t: cur.trim(), b: '' });
    if (out.length) all.push(out);
  }
  return all;
}

/* ---------- read aloud / shadowing (speechSynthesis) ---------- */
const TTS = window.speechSynthesis || null;
let voices = [];
const NOVELTY = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Kathy|Fred|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
function voiceScore(v) {
  const n = v.name, us = /en[-_]US/i.test(v.lang) ? 1 : 0;
  if (/\b(Natural|Neural|Premium|Enhanced|Online)\b/i.test(n)) return 30 + us;
  if (/\bGoogle\b/i.test(n)) return 20 + us;
  return (v.default ? 10 : 0) + us;
}
function loadVoices() {
  try { voices = TTS.getVoices().filter(v => /^en[-_]/i.test(v.lang) && !NOVELTY.test(v.name)).sort((a, b) => voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name)); }
  catch (_) { voices = []; }
}
const curVoice = () => voices.find(x => x.name === set.voice) || voices[0];
if (TTS) { try { loadVoices(); TTS.onvoiceschanged = () => { loadVoices(); render(); }; } catch (_) {} }
const sh = { on: false, tok: 0, cur: null, wait: null };
function say(text, voice = curVoice()) {
  return new Promise((res, rej) => {
    const u = new SpeechSynthesisUtterance(text); u.lang = curVoice()?.lang || 'en-US'; u.rate = set.rate;
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.onend = () => res(); u.onerror = e => rej(e); TTS.speak(u);
  });
}
function shStop() { sh.tok++; sh.on = false; sh.cur = null; if (sh.wait) { sh.wait(); sh.wait = null; } try { TTS && TTS.cancel(); } catch (_) {} mark(); render(); }
function mark() { document.querySelectorAll('.chunk').forEach(e => e.classList.toggle('on', !!sh.cur && +e.dataset.i === sh.cur[0] && (sh.cur[1] < 0 || +e.dataset.j === sh.cur[1]))); }
async function play(S2, mode, from) {
  if (!TTS || !S2.length) return; if (sh.on) shStop();
  const tok = ++sh.tok; sh.on = true; render();
  const alive = () => tok === sh.tok;
  const pause = t => new Promise(r => { sh.wait = r; setTimeout(r, Math.round((words(t) * 0.5 / set.rate + 1) * 1000)); });
  try {
    const end = mode === 'one' ? from + 1 : S2.length;
    for (let i = from; i < end && alive(); i++) {
      if (mode === 'chunk') { for (let j = 0; j < S2[i].length && alive(); j++) { sh.cur = [i, j]; mark(); await say(S2[i][j].t); if (alive()) await pause(S2[i][j].t); } }
      else { sh.cur = [i, -1]; mark(); const t = S2[i].map(c => c.t).join(' '); await say(t); if (mode === 'sent' && alive()) await pause(t); }
    }
  } catch (_) {}
  if (alive()) { sh.on = false; sh.cur = null; mark(); render(); }
}

/* ---------- dialogs ---------- */
function openEditor(title, fields, vals, onSave, onDelete) {
  const d = $('#dlg'); const inputs = {};
  const body = fields.map(([k, label, kind]) => { const el = kind === 'big' || kind === 'mid' ? h('textarea', { style: kind === 'big' ? 'min-height:260px' : 'min-height:110px' }) : h('input', { type: kind === 'password' ? 'password' : 'text', autocomplete: 'off' }); el.value = vals[k] || ''; inputs[k] = el; return h('label', { class: 'f' }, label, el); });
  d.replaceChildren(h('form', { method: 'dialog', onsubmit: e => { e.preventDefault(); if (!onSave) { d.close(); return; } const v = {}; for (const k in inputs) v[k] = inputs[k].value; if (onSave(v) !== false) d.close(); } },
    h('h2', { text: title }), body,
    h('div', { class: 'row' }, onSave ? h('button', { class: 'btn pri', type: 'submit', text: 'Save' }) : null, h('button', { class: 'btn', type: 'button', text: onSave ? 'Cancel' : 'Close', onclick: () => d.close() }),
      onDelete ? h('button', { class: 'btn danger', type: 'button', text: 'Delete', style: 'margin-left:auto', onclick: () => { if (confirm('Delete this?')) { onDelete(); d.close(); } } }) : null)));
  d.showModal();
}
function openSettings() {
  const d = $('#dlg');
  const key = h('input', { type: 'password', autocomplete: 'off', placeholder: 'sk-ant-…' }); key.value = set.apiKey;
  const model = h('input', { type: 'text', autocomplete: 'off' }); model.value = set.model;
  const lang = h('select', null, [['en', 'English'], ['zh', '简体中文']].map(([v, l]) => { const o = h('option', { value: v, text: l }); if (v === set.lang) o.selected = true; return o; }));
  const recogLang = h('select', { 'aria-label': 'Dictation accent' }, [['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['en-IN', 'English (India)'], ['en-SG', 'English (Singapore)'], ['en-AU', 'English (Australia)']].map(([v, l]) => { const o = h('option', { value: v, text: l }); if (v === (set.recognitionLang || 'en-US')) o.selected = true; return o; }));
  const punctuation = h('input', { type: 'checkbox' }); punctuation.checked = set.punctuation !== false;
  const voice = h('select', { 'aria-label': 'Read-aloud voice' }, [h('option', { value: '', text: 'Automatic (best available)' }), ...voices.map(v => h('option', { value: v.name, text: v.name + ' (' + v.lang.replace('_', '-') + ')' + (v.name === curVoice()?.name ? ' · recommended' : '') }))]);
  voice.value = voices.some(v => v.name === set.voice) ? set.voice : '';
  const voiceSetting = TTS ? h('div', { class: 'f' },
    h('label', { text: 'Read-aloud voice' }, voice),
    h('div', { class: 'row', style: 'margin-top:6px' },
      h('button', { class: 'btn sm', type: 'button', text: 'Play sample', onclick: () => { try { TTS.cancel(); say('This is a short sample of the selected voice.', voices.find(v => v.name === voice.value) || curVoice()).catch(() => {}); } catch (_) {} } }),
      h('span', { class: 'note', text: 'Edge has free natural voices. On a Mac, download a Premium voice in System Settings.' }))) : h('p', { class: 'note', text: 'This browser cannot read aloud.' });
  const prof = h('textarea', { style: 'min-height:90px', placeholder: 'e.g. MBA student, 6 years in credit, targeting credit research roles; native Mandarin speaker.' }); prof.value = set.profile;
  const file = h('input', { type: 'file', accept: 'application/json', style: 'display:none', onchange: e => importData(e.target.files[0]) });
  d.replaceChildren(h('form', { method: 'dialog', onsubmit: e => { e.preventDefault(); set.apiKey = key.value.trim(); set.model = model.value.trim() || DEF.settings.model; set.lang = lang.value; set.profile = prof.value; set.recognitionLang = recogLang.value; set.voice = voice.value; set.punctuation = punctuation.checked; persist(); d.close(); render(); toast('Settings saved.'); } },
    h('h2', { text: 'Settings' }),
    h('label', { class: 'f' }, 'Feedback language', lang),
    h('label', { class: 'f' }, 'Dictation accent', recogLang),
    h('label', { class: 'f' }, punctuation, ' Add punctuation automatically'),
    voiceSetting,
    h('details', { class: 'own-key' }, h('summary', { text: 'Use my own API key' }),
      h('label', { class: 'f' }, 'Feedback works without a key. Add your own Anthropic API key only if you want to use your own account. It is stored only in this browser and sent only to api.anthropic.com.', key),
      h('label', { class: 'f' }, 'Model', model),
      h('label', { class: 'f' }, 'About you (optional). Helps feedback from your own key; the built-in service does not send it.', prof)),
    h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', text: 'Export backup (for restoring)', onclick: exportData }), h('button', { class: 'btn sm', type: 'button', text: 'Export spreadsheet', onclick: exportCsv }), h('button', { class: 'btn sm', type: 'button', text: 'Import data', onclick: () => file.click() }), file,
      h('button', { class: 'btn sm danger', type: 'button', text: 'Delete all data', onclick: () => { if (confirm('Delete all answers, history and settings in this browser?')) { localStorage.removeItem(KEY); location.reload(); } } })),
    h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'submit', text: 'Save' }), h('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => d.close() }))));
  d.showModal();
}
function exportData() {
  try {
    const copy = { settings: { ...D.settings, apiKey: '' }, qbank: D.qbank, answers: D.answers, history: D.history };
    const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' })), download: 'well-said-backup-' + today() + '.json' });
    document.body.append(a); a.click(); a.remove(); return true;
  } catch (_) { toast('Could not start the backup download. Your data was not changed.'); return false; }
}
function csvCell(x) { x = String(x == null ? '' : x); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }
function exportCsv() {
  if (!D.history.length) { toast('There is nothing to export yet.'); return false; }
  try {
    const rows = [['Date and time', 'Question', 'Answer', 'Seconds', 'Words', 'Words per minute', 'Filler words', 'Feedback']];
    D.history.forEach(x => { const w = x.words == null ? words(x.text) : x.words, wpm = x.typed || !x.secs ? '' : Math.round(w / x.secs * 60), fillers = count(x.text, FILLERS).map(a => a[0] + ' ×' + a[1]).join('; '); rows.push([x.ts || x.date || '', x.q, x.text, x.secs, w, wpm, fillers, x.feedback || '']); });
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: 'well-said-practice-' + today() + '.csv' }); document.body.append(a); a.click(); a.remove(); return true;
  } catch (_) { toast('Could not start the spreadsheet download. Your data was not changed.'); return false; }
}
function isObject(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
function validBackup(x) {
  if (!isObject(x) || !isObject(x.settings) || !Array.isArray(x.qbank) || !isObject(x.answers) || !Array.isArray(x.history)) return false;
  const type = (k, t) => x.settings[k] == null || typeof x.settings[k] === t;
  if (!type('apiKey', 'string') || !type('model', 'string') || !type('lang', 'string') || !type('profile', 'string') || !type('voice', 'string') || !type('recognitionLang', 'string') || !type('rate', 'number') || !type('lim', 'number') || !type('mode', 'string') || !type('pause', 'boolean')) return false;
  if (!x.qbank.every(q => isObject(q) && typeof q.q === 'string')) return false;
  if (!Object.values(x.answers).every(a => isObject(a) && typeof a.text === 'string' && (a.chunked == null || typeof a.chunked === 'string') && (a.keys == null || (Array.isArray(a.keys) && a.keys.every(k => typeof k === 'string'))) && (a.ts == null || typeof a.ts === 'string'))) return false;
  return x.history.every(row => isObject(row) && (row.ts == null || typeof row.ts === 'string') && typeof row.date === 'string' && typeof row.q === 'string' && typeof row.mode === 'string' && typeof row.secs === 'number' && typeof row.text === 'string' && typeof row.words === 'number' && (row.feedback == null || typeof row.feedback === 'string'));
}
function sameData(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const ak = Object.keys(a).sort(), bk = Object.keys(b).sort();
  return ak.length === bk.length && ak.every((k, i) => k === bk[i] && sameData(a[k], b[k]));
}
function sameHistory(a, b) { return typeof a.ts === 'string' && typeof b.ts === 'string' ? a.ts === b.ts && a.q === b.q : sameData(a, b); }
function uniqueQuestions(qbank) { const seen = new Set(); return qbank.filter(q => !seen.has(q.q) && seen.add(q.q)); }
function uniqueHistory(rows, existing = []) {
  const out = [];
  rows.forEach(row => { if (!existing.some(old => sameHistory(old, row)) && !out.some(old => sameHistory(old, row))) out.push(row); });
  return out;
}
function newestHistory(rows) {
  return rows.map((row, i) => ({ row, i, time: typeof row.ts === 'string' && Number.isFinite(Date.parse(row.ts)) ? Date.parse(row.ts) : -Infinity }))
    .sort((a, b) => b.time - a.time || a.i - b.i).slice(0, 200).map(x => x.row);
}
function mergedHistory(current, incoming) {
  const additions = uniqueHistory(incoming, current), history = newestHistory(current.concat(additions));
  return { history, added: history.filter(row => additions.some(a => sameHistory(a, row))).length, removed: current.filter(row => !history.some(next => sameHistory(next, row))).length, duplicates: incoming.length - additions.length };
}
function importSummary(x) {
  const existingQs = new Set(D.qbank.map(q => q.q));
  const incomingQs = new Set(); let questions = 0;
  x.qbank.forEach(q => { if (!existingQs.has(q.q) && !incomingQs.has(q.q)) { incomingQs.add(q.q); questions++; } });
  let answers = 0, conflicts = 0;
  Object.entries(x.answers).forEach(([q, a]) => { if (!D.answers[q]) answers++; else if (!sameData(D.answers[q], a)) conflicts++; });
  const h = mergedHistory(D.history, x.history);
  return { questions, answers, history: h.added, removed: h.removed, conflicts, historyConflicts: h.duplicates };
}
function hasPracticeData() { return D.qbank.length || Object.keys(D.answers).length || D.history.length; }
function importSettings(x) { const settings = { ...DEF.settings }; Object.keys(DEF.settings).forEach(k => { if (k !== 'apiKey' && x.settings[k] != null) settings[k] = x.settings[k]; }); settings.apiKey = D.settings.apiKey; return settings; }
function restoreUntouchedSettings(x) { const settings = { ...D.settings }; Object.keys(DEF.settings).forEach(k => { if (k !== 'apiKey' && sameData(D.settings[k], DEF.settings[k]) && x.settings[k] != null) settings[k] = x.settings[k]; }); settings.apiKey = D.settings.apiKey; return settings; }
function applyImport(x, replace) {
  let next;
  if (replace) next = { settings: importSettings(x), qbank: uniqueQuestions(x.qbank), answers: x.answers, history: newestHistory(uniqueHistory(x.history)) };
  else {
    const qbank = D.qbank.slice(); const questions = new Set(qbank.map(q => q.q));
    x.qbank.forEach(q => { if (!questions.has(q.q)) { questions.add(q.q); qbank.push(q); } });
    const answers = { ...D.answers };
    Object.entries(x.answers).forEach(([q, a]) => { if (!answers[q]) answers[q] = a; });
    next = { ...D, qbank, answers, history: mergedHistory(D.history, x.history).history, settings: hasPracticeData() ? { ...D.settings, apiKey: D.settings.apiKey } : restoreUntouchedSettings(x) };
  }
  const before = D; D = next;
  if (!persist()) { D = before; return false; }
  location.reload(); return true;
}
function showImportDialog(content, focus) { const d = $('#dlg'); d.replaceChildren(content); if (!d.open) d.showModal(); if (focus) focus.focus(); }
function snapshotThenApply(x, replace, s) {
  if (!exportData()) return;
  const d = $('#dlg'); const action = replace ? 'Replace' : 'Merge';
  const confirm = h('button', { class: 'btn pri', type: 'button', text: 'I saved the snapshot', onclick: () => { d.close(); applyImport(x, replace); } });
  showImportDialog(h('form', { method: 'dialog' }, h('h2', { text: 'Save your backup first' }), h('p', { text: 'Your backup download has started. Confirm that the file was saved before ' + action + ' changes your data.' }), h('div', { class: 'row' }, confirm, h('button', { class: 'btn', type: 'button', text: 'Go back', onclick: () => showImportChoice(x, s) }))), confirm);
}
function showImportChoice(x, s = importSummary(x)) {
  const d = $('#dlg'); const merge = h('button', { class: 'btn pri', type: 'button', text: 'Merge', onclick: () => s.removed ? snapshotThenApply(x, false, s) : (d.close(), applyImport(x, false)) });
  const replace = h('button', { class: 'btn danger', type: 'button', text: 'Replace', onclick: () => snapshotThenApply(x, true, s) });
  showImportDialog(h('form', { method: 'dialog' },
    h('h2', { text: 'Import data' }),
    h('p', { text: 'This backup would add ' + s.questions + ' question' + (s.questions === 1 ? '' : 's') + ', ' + s.answers + ' model answer' + (s.answers === 1 ? '' : 's') + ', and ' + s.history + ' history entr' + (s.history === 1 ? 'y' : 'ies') + '.' }),
    h('p', { class: 'note', text: s.conflicts + ' model answer conflict' + (s.conflicts === 1 ? '' : 's') + ' and ' + s.historyConflicts + ' duplicate history entr' + (s.historyConflicts === 1 ? 'y' : 'ies') + ' were found.' }),
    s.removed ? h('p', { class: 'note', text: 'Merge would remove ' + s.removed + ' older stored history entr' + (s.removed === 1 ? 'y' : 'ies') + ' to keep the newest 200, so it will also require a saved snapshot.' }) : null,
    h('p', { class: 'note', text: 'Merge keeps your current settings and model answers when they conflict; identical questions and history entries are not duplicated. Replace downloads a backup first, then replaces questions, model answers, history, and settings: model, feedback language, profile, voice, speed, time limit and mode. Your API key is always kept in this browser.' }),
    h('div', { class: 'row' }, merge, replace, h('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => d.close() }))), merge);
}
function importData(f) {
  if (!f) return; const r = new FileReader();
  r.onload = () => { let x; try { x = JSON.parse(r.result); if (!validBackup(x)) throw 0; } catch (_) { toast('That file is not a valid Well Said backup. Nothing was changed.'); return; } if (hasPracticeData()) showImportChoice(x); else applyImport(x, false); };
  r.readAsText(f);
}

/* ---------- views ---------- */
function setMode(m) {
  set.mode = m; st.custom = '';
  if (!myQs().includes(st.topic) && !pool(m).includes(st.topic)) st.topic = pool(m)[0];
  if (FW[m]) set.lim = FW[m].lim;
  persist(); render();
}
function fwBox(m, compact) {
  const f = FW[m]; if (!f) return null;
  if (compact) return h('p', { class: 'note', text: f.name + ': ' + f.steps.map(x => x[1]).join(' → ') + ' · ' + f.rule });
  return h('div', { class: 'box' }, h('strong', { text: f.name + ' · ' + f.when }),
    h('ol', null, f.steps.map(([k, en, d]) => h('li', null, h('b', { text: en }), ': ' + d))),
    h('p', { class: 'note', style: 'margin:6px 0 0', text: f.rule }),
    h('details', { open: true }, h('summary', { text: 'Coach tips' }), h('ul', null, f.coach.map(x => h('li', { text: x })))),
    h('details', null, h('summary', { text: 'See an example' }), h('div', { class: 'sub', text: f.ex.join('\n') })),
    h('details', null, h('summary', { text: 'Useful phrases' }), h('ul', null, f.phrases.map(x => h('li', { text: x })))),
    h('details', null, h('summary', { text: 'Five principles' }), h('ol', null, PRINCIPLES.map(x => h('li', { text: x })))));
}
function checkBox() {
  const f = FW[st.curMode], fl = count(st.text, FILLERS), hg = st.curMode === 'pro' ? count(st.text, HEDGES) : [];
  const first = (sents(st.text)[0] || '').split(/\s+/).slice(0, 30).join(' ');
  return h('div', { class: 'box' },
    f && first ? [h('strong', { text: f.first }), h('p', { style: 'margin:2px 0 8px', text: first })] : null,
    h('div', null, h('strong', { text: 'Fillers: ' }), fl.length ? fl.map(([l, n]) => l + ' ×' + n).join(' · ') : 'none of the common ones'),
    st.curMode === 'pro' ? h('div', null, h('strong', { text: 'Softeners: ' }), hg.length ? hg.map(([l, n]) => l + ' ×' + n).join(' · ') : 'none found') : null);
}
function modePicker() {
  const b = (v, l) => h('button', { class: 'btn sm' + (set.mode === v ? ' on' : ''), type: 'button', 'aria-pressed': String(set.mode === v), text: l, onclick: () => setMode(v) });
  return h('div', { class: 'modes', role: 'group', 'aria-label': 'Framework' },
    h('div', { class: 'row' }, h('span', { class: 'glabel', text: 'Open practice' }), b('free', 'Free answer'),
      h('label', { class: 'row', style: 'gap:6px;margin-left:6px;font-size:14px' }, h('input', { type: 'checkbox', checked: set.pause || null, onchange: e => { set.pause = e.target.checked; persist(); } }), 'Pause 3 seconds before speaking')),
    GROUPS.map(([g, ms]) => h('div', { class: 'row' }, h('span', { class: 'glabel', text: g }), ms.map(m => b(m, FW[m].label)))));
}
function answerBox(q) {
  const a = ans(q);
  if (!a) return h('div', { class: 'row' }, h('span', { class: 'note', text: 'No model answer for this question yet. Write one, or save a rewrite after you practice.' }), h('button', { class: 'btn sm', type: 'button', text: 'Write a model answer', onclick: () => editAnswer(q, '') }));
  const marked = !!a.chunked && plain(a.chunked) === plain(a.text);
  const S2 = marked ? parseChunks(a.chunked) : sents(a.text).map(s => [{ t: s, b: '' }]);
  const rateSel = h('select', { class: 'inl', 'aria-label': 'Speed', onchange: e => { set.rate = +e.target.value; persist(); } }, [[0.85, 'Slow'], [0.9, 'Natural'], [1, 'Normal']].map(([v, l]) => { const o = h('option', { value: String(v), text: l }); if (v === set.rate) o.selected = true; return o; }));
  return h('div', { class: 'box', style: 'background:transparent;border:1px solid var(--line)' },
    h('div', { class: 'hd' }, h('strong', { text: 'My model answer' }), h('div', { class: 'row' },
      h('button', { class: 'btn sm', type: 'button', text: st.hid ? 'Show all' : 'Hide to memorize', onclick: () => { st.hid = !st.hid; render(); } }),
      h('button', { class: 'btn sm', type: 'button', disabled: chunkBusy || null, text: chunkBusy ? 'Adding pauses…' : 'Auto pauses', onclick: () => autoChunk(q) }),
      h('button', { class: 'btn sm', type: 'button', text: 'Edit pauses', onclick: () => editChunks(q) }),
      h('button', { class: 'btn sm', type: 'button', text: 'Edit answer', onclick: () => editAnswer(q) }))),
    marked && a.keys && a.keys.length ? h('div', null, h('strong', { text: 'Key points' }), h('ol', null, a.keys.map(k => h('li', { text: k })))) : null,
    TTS ? h('div', { class: 'row', style: 'margin:8px 0' }, rateSel, sh.on ? h('button', { class: 'btn sm pri', type: 'button', text: 'Stop', onclick: shStop }) : [
      marked ? h('button', { class: 'btn sm pri', type: 'button', text: 'Shadow by phrase', onclick: () => play(S2, 'chunk', 0) }) : null,
      h('button', { class: 'btn sm' + (marked ? '' : ' pri'), type: 'button', text: 'Shadow by sentence', onclick: () => play(S2, 'sent', 0) }),
      h('button', { class: 'btn sm', type: 'button', text: 'Listen', onclick: () => play(S2, 'all', 0) })]) : h('p', { class: 'note', text: 'This browser cannot read aloud. Read it out yourself.' }),
    TTS && voices.length && voiceScore(voices[0]) < 20 ? h('p', { class: 'note', text: 'For a more natural voice, choose one in Settings. Edge has free natural voices; on a Mac, download an English Premium voice in System Settings.' }) : null,
    h('p', { class: 'note', text: marked ? '/ is a short pause, // a longer one. Shadow: after each phrase there is a gap for you to repeat it. Click any sentence to hear it again.' : 'Use “Auto pauses” or “Edit pauses” to mark where to breathe and to list key points.' }),
    h('ol', { class: 'chunks' }, S2.map((cs, i) => h('li', { onclick: () => play(S2, 'one', i) }, cs.map((c, j) => [h('span', { class: 'chunk', 'data-i': String(i), 'data-j': String(j), text: st.hid ? c.t.split(' ')[0] + ' …' : c.t }), marked && c.b ? h('span', { class: 'sep', text: c.b === '//' ? ' // ' : ' / ' }) : ' '])))));
}
function practice() {
  const think = st.state === 'think', recg = st.state === 'rec', done = st.state === 'done', idle = !think && !recg && !done;
  const out = [];
  out.push(h('div', { class: 'hd' }, h('h2', { text: 'Practice' }), h('span', { class: 'note', text: D.history.length + (D.history.length === 1 ? ' answer' : ' answers') + ' recorded' })));
  if (idle) out.push(h('div', { class: 'now', text: FW[set.mode] ? FW[set.mode].label : 'Free answer' }));
  out.push(h('div', { class: 'q' }, idle ? topic() : st.cur));
  if (idle) {
    const mine = myQs(), opt = x => { const o = h('option', { value: x, text: x }); if (x === st.topic) o.selected = true; return o; };
    out.push(h('div', { class: 'row' },
      h('select', { class: 'inl', 'aria-label': 'Time limit', onchange: e => { set.lim = +e.target.value; persist(); render(); } }, LIMITS.map(([v, l]) => { const o = h('option', { value: String(v), text: l }); if (v === set.lim) o.selected = true; return o; })),
      h('button', { class: 'btn pri', type: 'button', text: 'Start', onclick: start }),
      h('button', { class: 'btn', type: 'button', text: 'Random question', onclick: () => { const all = [...myQs(), ...pool(set.mode)]; st.custom = ''; st.topic = all[Math.floor(Math.random() * all.length)]; render(); } })));
    out.push(h('p', { class: 'note', text: SR ? 'Chrome and Edge usually work best for dictation. Press Start and speak; your words are transcribed live.' : micMessage() }));
    out.push(modePicker());
    out.push(h('div', { class: 'two' },
      h('label', { class: 'f' }, 'Pick a question', h('select', { onchange: e => { st.topic = e.target.value; st.custom = ''; render(); } }, mine.length ? h('optgroup', { label: 'My questions' }, mine.map(opt)) : null, h('optgroup', { label: FW[set.mode] ? FW[set.mode].name + ' questions' : 'Interview questions' }, pool(set.mode).map(opt)))),
      h('label', { class: 'f' }, 'Or write your own', h('input', { type: 'text', id: 'custom', value: st.custom, autocomplete: 'off', placeholder: 'Type any question', oninput: e => { st.custom = e.target.value; const q = document.querySelector('.q'); if (q) q.textContent = topic(); } }))));
    out.push(h('div', { class: 'row' },
      h('button', { class: 'btn sm', type: 'button', text: 'Add my question', onclick: () => { const q = st.custom.trim(); if (!q) { toast('Write a question first.'); return; } if (myQs().includes(q) || QS.interview.includes(q) || Object.values(FW).some(f => f.pool.includes(q))) { toast('That question is already in the list.'); return; } D.qbank.push({ q }); st.topic = q; st.custom = ''; persist(); render(); } }),
      mine.includes(st.topic) && !st.custom.trim() ? h('button', { class: 'btn sm danger', type: 'button', text: 'Remove this question', onclick: () => { D.qbank = D.qbank.filter(x => x.q !== st.topic); st.topic = pool(set.mode)[0]; persist(); render(); } }) : null));
    out.push(fwBox(set.mode), answerBox(topic()));
  }
  if (think) out.push(h('div', { class: 'clock' }, h('span', { id: 'think', text: String(Math.max(0, Math.ceil((st.thinkEnd - Date.now()) / 1000))) }), h('small', { text: 'Don’t speak yet. Decide your first sentence.' })),
    fwBox(st.curMode, true), h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', text: 'Ready, start', onclick: () => { st.thinkEnd = Date.now(); } }), h('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => { clearInterval(st.timer); st.state = 'idle'; render(); } })));
  if (recg) out.push(fwBox(st.curMode, true), h('div', { class: 'clock' }, h('span', { id: 'left', text: clock(Math.max(0, st.lim - Math.floor((Date.now() - st.t0) / 1000))) }), h('small', { text: limEn(st.lim) })),
    st.mic === 'on' ? h('div', { class: 'live', id: 'live', 'aria-live': 'off' }) : h('textarea', { id: 'typed', placeholder: 'Type or dictate your answer here', oninput: e => { st.text = e.target.value; } }, st.text),
    st.micErr || st.mic === 'none' || st.mic === 'fail' ? h('p', { class: 'note', role: 'status', text: micMessage() }) : null,
    st.mic === 'on' ? h('p', { class: 'note', text: set.punctuation ? 'Punctuation will be added after you finish; you can still edit the transcript.' : 'Dictation has no punctuation yet; edit the transcript if needed.' }) : null,
    h('div', { class: 'row' }, h('button', { class: 'btn pri', type: 'button', text: 'Done', onclick: stop }), st.mic === 'on' ? h('button', { class: 'btn', type: 'button', text: 'Type instead', onclick: () => { flushPartial(); micStop(); st.text = dictationText(); st.mic = 'typed'; st.micErr = ''; render(); } }) : null));
  if (done) {
    const w = words(st.text), wpm = st.secs ? Math.round(w / st.secs * 60) : 0, rw = rewriteOf(st.fb);
    out.push(h('p', { class: 'note', text: st.secs + (st.secs === 1 ? ' second · ' : ' seconds · ') + w + ' words · ' + wpm + ' words per minute (natural pace is about 130–160). Fix any transcription errors below.' }), st.punctMessage ? h('p', { class: 'feedback-state', role: 'status', text: st.punctMessage }) : null, checkBox(),
      h('textarea', { id: 'typed', oninput: e => { st.text = e.target.value; } }, st.text),
      h('div', { class: 'feedback-actions' }, h('div', { class: 'row' },
        h('button', { class: 'btn pri', type: 'button', disabled: st.fbState === 'run' || null, text: st.fbState === 'run' ? 'Reviewing…' : st.fb ? 'Get feedback again' : 'Get feedback', onclick: feedback }),
        h('button', { class: 'btn', type: 'button', text: 'Try again', onclick: () => { if (sh.on) shStop(); syncHistory(); st.state = 'idle'; render(); } })),
        !set.apiKey.trim() ? h('p', { class: 'note', text: 'With Add punctuation automatically on, dictated transcript text is sent when you finish speaking; turn it off in Settings. Get feedback sends your question and answer to the Well Said service and Anthropic.' }) : null,
        st.fbMessage ? h('p', { class: 'feedback-state' + (st.fbState === 'err' ? ' error' : ''), role: 'status', text: st.fbMessage }) : null),
      h('details', { class: 'more-options' }, h('summary', { text: 'More options' }),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', text: 'Copy prompt', title: 'Copy a ready-made prompt to paste into Claude or ChatGPT', onclick: copyPrompt }), h('button', { class: 'btn', type: 'button', text: 'Paste feedback', onclick: pasteFeedback }), h('button', { class: 'btn', type: 'button', text: 'Save my answer as model answer', onclick: () => editAnswer(st.cur, st.text.trim()) }))),
      st.fb ? feedbackView(st.fb) : null,
      rw ? h('div', { class: 'row' }, h('button', { class: 'btn sm pri', type: 'button', text: ans(st.cur) ? 'Replace model answer with the rewrite' : 'Save the rewrite as model answer', onclick: () => editAnswer(st.cur, rw) }), h('button', { class: 'btn sm', type: 'button', text: 'Try again', onclick: () => { if (sh.on) shStop(); syncHistory(); st.state = 'idle'; render(); } })) : null,
      answerBox(st.cur));
  }
  return h('section', { class: 'card' }, out);
}
function answersList() {
  const qs = Object.keys(D.answers).sort((a, b) => String(D.answers[b].ts || '').localeCompare(String(D.answers[a].ts || '')));
  if (!qs.length) return null;
  return h('section', { class: 'card' }, h('div', { class: 'hd' }, h('h2', { text: 'My model answers' }), h('span', { class: 'note', text: qs.length + (qs.length === 1 ? ' question' : ' questions') })),
    h('div', null, qs.map(q => h('details', { class: 'item' }, h('summary', null, h('strong', { text: q })), h('div', { class: 'sub', text: D.answers[q].text }),
      h('div', { class: 'row' }, h('button', { class: 'btn sm pri', type: 'button', text: 'Practice this', onclick: () => { if (st.state === 'rec') return; st.state = 'idle'; st.custom = q; window.scrollTo({ top: 0, behavior: 'smooth' }); render(); } }), h('button', { class: 'btn sm', type: 'button', text: 'Edit', onclick: () => editAnswer(q) }))))));
}
function historyList() {
  const rows = D.history.slice(0, 30).map((x, i) => h('details', { class: 'item' },
    h('summary', null, h('strong', { text: String(x.date || '').slice(5) }), (FW[x.mode] ? ' · [' + FW[x.mode].name + ']' : '') + ' · ' + x.q + ' · ' + x.words + ' words'),
    h('div', { class: 'sub', text: x.text }), x.feedback ? h('div', { class: 'fb', text: x.feedback }) : null,
    h('div', { class: 'row', style: 'margin-top:6px' }, x.feedback && rewriteOf(x.feedback) ? h('button', { class: 'btn sm', type: 'button', text: 'Save rewrite as model answer', onclick: () => editAnswer(x.q, rewriteOf(x.feedback)) }) : null,
      h('button', { class: 'btn sm danger', type: 'button', text: 'Delete', onclick: () => { D.history.splice(i, 1); persist(); render(); } }))));
  return h('section', { class: 'card' }, h('h2', { text: 'History' }), h('div', { class: 'box row', style: 'justify-content:space-between' }, h('span', { text: 'Your practice is saved in this browser only. Export a backup to restore it later, or a spreadsheet to review it.' }), h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', text: 'Export backup (for restoring)', onclick: exportData }), h('button', { class: 'btn sm', type: 'button', text: 'Export spreadsheet', onclick: exportCsv }))), rows.length ? h('div', null, rows) : h('p', { class: 'note', text: 'Nothing yet. Each answer you record is saved here.' }));
}
function render() {
  const f = document.activeElement && ['custom', 'typed'].includes(document.activeElement.id) ? document.activeElement.id : '', pos = f ? document.activeElement.selectionStart : 0;
  $('#main').replaceChildren(...[practice(), answersList(), historyList()].filter(Boolean));
  live(); mark();
  if (f) { const e = document.getElementById(f); if (e) { e.focus(); try { e.setSelectionRange(pos, pos); } catch (_) {} } }
}
$('#open-settings').onclick = openSettings;
render();
