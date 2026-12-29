import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { createWorker, validateInput, validatePunctuationInput, FeedbackCounter } from '../src/index.js';
import { FRAMEWORKS, MODES } from '../src/frameworks.js';
import { buildPrompt } from '../src/prompt.js';
import { parseReply, textFromParts } from '../src/reply.js';
import { callAnthropic } from '../src/model.js';
import { configFrom } from '../src/config.js';

class Storage { constructor() { this.data = new Map(); } async get(k) { return this.data.get(k); } async put(k, v) { this.data.set(k, structuredClone(v)); } }
class CounterBinding { constructor() { this.object = new FeedbackCounter({ storage: new Storage() }); } idFromName(name) { return name; } get() { return { fetch: (url, init) => this.object.fetch(new Request(url, init)) }; } }
const input = { mode: 'acq', question: 'What should we do?', transcript: 'I recommend we test it first because the deadline is close.', secs: 55, lim: 60, lang: 'en' };
const make = (body = input, options = {}) => new Request('http://worker.test/feedback', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://localhost:8787', 'cf-connecting-ip': options.ip || '203.0.113.5' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const punctInput = { transcript: 'well i think we should wait because the cost is high', lang: 'en' };
const makePunctuation = (body = punctInput, options = {}) => new Request('http://worker.test/punctuate', { method: 'POST', headers: { 'content-type': 'application/json', origin: options.origin || 'http://localhost:8787', 'cf-connecting-ip': options.ip || '203.0.113.5' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const env = (extra = {}) => ({ COUNTER: new CounterBinding(), MOCK_MODEL: '1', ALLOWED_ORIGINS: 'http://localhost:8787', ...extra });

test('validates all fields, types, and coupled duration', () => {
  assert.equal(validateInput(input), null);
  for (const bad of [null, [], { ...input, extra: 1 }, { ...input, mode: 'x' }, { ...input, lang: 'fr' }, { ...input, secs: 1.5 }, { ...input, secs: 61 }, { ...input, lim: 61 }, { ...input, question: '' }, { ...input, question: 'x'.repeat(1001) }, { ...input, transcript: '' }, { ...input, transcript: 'x'.repeat(8001) }, { ...input, secs: '5' }]) assert.ok(validateInput(bad));
});
test('validates punctuation input and returns a deterministic mock result', async () => {
  assert.equal(validatePunctuationInput(punctInput), null);
  for (const bad of [null, [], { ...punctInput, extra: 1 }, { transcript: '', lang: 'en' }, { transcript: 'x', lang: 'fr' }, { transcript: 'x'.repeat(8001), lang: 'en' }]) assert.ok(validatePunctuationInput(bad));
  const response = await createWorker().fetch(makePunctuation(), env()); const data = await response.json();
  assert.equal(response.status, 200); assert.equal(data.applied, true); assert.equal(data.text, 'Well i think we should wait because the cost is high.');
});
test('punctuation rejects changed words and returns the original transcript', async () => {
  for (const text of ['Well i think we should leave because the cost is high.', 'Well i think we should wait because the cost is high. 👍', 'Well i think we should wait because the cost is high. "', 'Well i think we should wait because the cost is high. """']) {
    const worker = createWorker({ modelReply: async () => ({ reached: false, text }) });
    const response = await worker.fetch(makePunctuation(), env()); const data = await response.json();
    assert.equal(response.status, 200); assert.equal(data.applied, false); assert.equal(data.text, punctInput.transcript);
  }
});
test('punctuation rejects joined words, altered numbers and moved apostrophes', async () => {
  for (const [transcript, text] of [['it is a part of it', 'It is apart of it.'], ['we grew 3.5 times', 'We grew 35 times.'], ['we grew 3.5 times', 'We grew 3,5 times.'], ['it cost 1,000', 'It cost 1000.'], ["we're were", "Were we're."], ['a cafe', 'A café.'], ['we grew 20%', 'We grew 20.']]) {
    const worker = createWorker({ modelReply: async () => ({ reached: false, text }) });
    const response = await worker.fetch(makePunctuation({ transcript, lang: 'en' }), env()); const data = await response.json();
    assert.equal(data.applied, false, text); assert.equal(data.text, transcript);
  }
  const chinese = createWorker({ modelReply: async () => ({ reached: false, text: '我们等一下。成本太高。' }) });
  assert.equal((await (await chinese.fetch(makePunctuation({ transcript: '我们等一下成本太高', lang: 'zh' }), env())).json()).applied, true);
});
test('punctuation preserves existing symbols while allowing ordinary punctuation', async () => {
  for (const [transcript, text] of [['we grew 20%', 'We grew 20%.' ], ['$5 million is enough', '$5 million is enough!'], ['r&d should lead', 'R&D should lead.'], ['a well-known plan costs 3.5 or 1,000', 'A well-known plan costs 3.5 or 1,000.'], ["i don't know", "I don't know."], ['is it true? yes it is!', 'Is it true? Yes it is!']]) {
    const worker = createWorker({ modelReply: async () => ({ reached: false, text }) });
    const response = await worker.fetch(makePunctuation({ transcript, lang: 'en' }), env()); const data = await response.json();
    assert.equal(response.status, 200); assert.equal(data.applied, true); assert.equal(data.text, text);
  }
});
test('punctuation has separate limits while sharing the spend ceiling, kill switch, and origin checks', async () => {
  const worker = createWorker(), limits = env({ PER_CLIENT_DAILY_LIMIT: '1', PUNCTUATION_PER_CLIENT_DAILY_LIMIT: '2' });
  assert.equal((await worker.fetch(make(input, { ip: 'same' }), limits)).status, 200);
  assert.equal((await worker.fetch(makePunctuation(punctInput, { ip: 'same' }), limits)).status, 200);
  assert.equal((await worker.fetch(makePunctuation(punctInput, { ip: 'same' }), limits)).status, 200);
  assert.equal((await worker.fetch(makePunctuation(punctInput, { ip: 'same' }), limits)).status, 429);
  assert.equal((await worker.fetch(makePunctuation(punctInput, { origin: 'https://bad.example' }), env())).status, 403);
  assert.equal((await worker.fetch(makePunctuation(), env({ FEEDBACK_KILL_SWITCH: '1' }))).status, 503);
  assert.equal((await worker.fetch(makePunctuation(), env({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', ANTHROPIC_MODEL: 'claude-sonnet-5-6', LIFETIME_SPEND_CEILING_USD: '0.01' }))).status, 503);
});
test('feedback and punctuation report their own limit messages', async () => {
  const worker = createWorker(), limits = env({ PER_CLIENT_DAILY_LIMIT: '1', PUNCTUATION_PER_CLIENT_DAILY_LIMIT: '1' });
  await worker.fetch(make(input, { ip: 'feedback' }), limits); const feedback = await worker.fetch(make(input, { ip: 'feedback' }), limits);
  await worker.fetch(makePunctuation(punctInput, { ip: 'punctuation' }), limits); const punctuation = await worker.fetch(makePunctuation(punctInput, { ip: 'punctuation' }), limits);
  assert.match((await feedback.json()).error.message, /feedback limit/); assert.match((await punctuation.json()).error.message, /punctuation limit/);
});
test('punctuation scales its cap and returns original text when the provider reaches it', async () => {
  let request; const long = { transcript: 'word '.repeat(1599).trim(), lang: 'en' };
  const worker = createWorker({ fetchImpl: async (_, init) => { request = JSON.parse(init.body); return new Response(JSON.stringify({ content: [], usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'max_tokens' })); } });
  const response = await worker.fetch(makePunctuation(long), env({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake' })); const data = await response.json();
  assert.equal(response.status, 200); assert.equal(data.applied, false); assert.equal(data.text, long.transcript); assert.equal(request.max_tokens, 3000); assert.deepEqual(request.thinking, { type: 'disabled' }); assert.equal(request.output_config, undefined);
});
test('framework and prompt wording remain byte-identical to front-end prompt()', async () => {
  const app = await readFile(new URL('../../src/app.js', import.meta.url), 'utf8');
  const start = app.indexOf('const QS ='), fwEnd = app.indexOf('const SOURCES =');
  const context = {}; vm.runInNewContext(app.slice(start, fwEnd).replace('const FW =', 'globalThis.FW ='), context);
  for (const mode of Object.keys(FRAMEWORKS)) assert.deepEqual(JSON.parse(JSON.stringify(FRAMEWORKS[mode])), JSON.parse(JSON.stringify({ name: context.FW[mode].name, steps: context.FW[mode].steps, pitfalls: context.FW[mode].pitfalls })));
  const promptSource = app.slice(app.indexOf('function prompt('), app.indexOf('\nconst rewriteOf'));
  const original = new Function('set', 'st', 'FW', 'limEn', 'words', `${promptSource}; return prompt(st.text);`);
  for (const mode of MODES) for (const lang of ['en', 'zh']) for (const lim of [60, 90, 120, 180]) {
    const st = { curMode: mode, cur: input.question, secs: input.secs, lim, text: input.transcript };
    const expected = original({ lang, profile: '' }, st, context.FW, s => s >= 120 ? `${s / 60} minutes` : `${s} seconds`, t => (t.trim().match(/\S+/g) || []).length);
    assert.equal(buildPrompt({ ...input, mode, lang, lim }), expected);
  }
});
test('reply parser covers Free English and Chinese, flexible prompt punctuation, and incomplete part 5', () => {
  for (const lang of ['en', 'zh']) { const text = textFromParts({ frameworkCheck: 'yes', coachNotes: 'clear', fixes: 'a → b → why', rewrite: 'A clear answer.', nextPractice: lang === 'zh' ? '再练一次。' : 'Practice again.' }, 'free'); assert.ok(parseReply(text, 'free')); }
  assert.ok(parseReply('Opening.\n1． ACQ check\nYes\n2． Coach notes：\nNone\n3． Three fixes\na → b → why\n4． Rewrite\nA clear answer.\n5． Practice next\nPractice again.', 'acq'));
  assert.ok(parseReply(textFromParts({ frameworkCheck: 'yes', coachNotes: 'clear', fixes: 'a → b → why', rewrite: 'A clear answer.', nextPractice: 'Cut off' }, 'free'), 'free'));
});
test('mock never fetches, includes Free samples, and rewriteOf-compatible text', async () => {
  let called = false; for (const lang of ['en', 'zh']) { const reply = await createWorker({ fetchImpl: () => { called = true; throw Error('network'); } }).fetch(make({ ...input, mode: 'free', lang }), env()); const data = await reply.json(); assert.equal(reply.status, 200); assert.ok(/4\. Rewrite:/.test(data.text)); assert.equal(data.parts.rewrite.includes('I recommend'), true); } assert.equal(called, false);
});
test('atomic Durable Object caps hold under 40 parallel requests with zero overshoot', async () => {
  const limits = env({ PER_CLIENT_DAILY_LIMIT: '1', GLOBAL_DAILY_LIMIT: '2' }), worker = createWorker();
  const responses = await Promise.all(Array.from({ length: 40 }, () => worker.fetch(make(input, { ip: '1' }), limits)));
  assert.equal(responses.filter(r => r.status === 200).length, 1); assert.equal(responses.filter(r => r.status === 429).length, 39);
});
test('global cap, rollover, kill switch, and bad configuration fail safely', async () => {
  const shared = env({ PER_CLIENT_DAILY_LIMIT: '9', GLOBAL_DAILY_LIMIT: '1' }), worker = createWorker({ now: () => new Date('2026-12-28T12:00:00Z') });
  assert.equal((await worker.fetch(make(input, { ip: '1' }), shared)).status, 200); const global = await worker.fetch(make(input, { ip: '2' }), shared); assert.equal(global.status, 503); assert.ok(global.headers.get('retry-after'));
  assert.equal((await createWorker().fetch(make(), env({ FEEDBACK_KILL_SWITCH: '1' }))).status, 503);
  assert.equal((await createWorker().fetch(make(), env({ GLOBAL_DAILY_LIMIT: '50/day' }))).status, 503);
  assert.throws(() => configFrom({ MOCK_MODEL: '0' }), /HASH_SALT/);
});
test('lifetime brake has its own code without Retry-After while daily limits keep it', async () => {
  const worker = createWorker();
  const lifetime = await worker.fetch(make(), env({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', LIFETIME_SPEND_CEILING_USD: '0.01' }));
  assert.equal(lifetime.status, 503); assert.equal((await lifetime.json()).error.code, 'LIFETIME_BUDGET_EXHAUSTED'); assert.equal(lifetime.headers.get('retry-after'), null);
  const dailyEnv = env({ GLOBAL_DAILY_LIMIT: '1' });
  assert.equal((await worker.fetch(make(input, { ip: 'first' }), dailyEnv)).status, 200);
  const daily = await worker.fetch(make(input, { ip: 'second' }), dailyEnv);
  assert.equal(daily.status, 503); assert.equal((await daily.json()).error.code, 'DAILY_BUDGET_EXHAUSTED'); assert.ok(daily.headers.get('retry-after'));
});
test('records every reached provider attempt, parser retry, and unknown timeout conservatively', async () => {
  const counter = new CounterBinding(), real = env({ COUNTER: counter, MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', LIFETIME_SPEND_CEILING_USD: '1' });
  let calls = 0; const worker = createWorker({ modelReply: async () => ({ reached: true, usage: { input_tokens: 10, output_tokens: 20 }, text: ++calls === 1 ? 'bad' : textFromParts({ frameworkCheck: 'yes', coachNotes: 'clear', fixes: 'a → b → why', rewrite: 'A clear answer.', nextPractice: 'Practice again.' }) }) });
  assert.equal((await worker.fetch(make(), real)).status, 200); const state = await counter.object.ctx.storage.get('state'); assert.equal(calls, 2); assert.equal(state.pending, 0); assert.equal(state.spent, 2 * ((10 * .0000001) + (20 * .0000005)));
  const timeout = createWorker({ modelReply: async () => { throw Object.assign(new Error('timeout'), { code: 'TIMEOUT', reached: true }); } }); assert.equal((await timeout.fetch(make(input, { ip: 'other' }), real)).status, 504); assert.ok((await counter.object.ctx.storage.get('state')).spent > state.spent);
});
test('an incomplete billed reply gets one format retry', async () => {
  const real = env({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', LIFETIME_SPEND_CEILING_USD: '1' }); let calls = 0;
  const worker = createWorker({ modelReply: async () => { if (++calls === 1) throw Object.assign(new Error('cut off'), { code: 'INCOMPLETE', reached: true, usage: { input_tokens: 1, output_tokens: 1 } }); return { reached: true, usage: { input_tokens: 1, output_tokens: 1 }, text: textFromParts({ frameworkCheck: 'yes', coachNotes: 'clear', fixes: 'a → b → why', rewrite: 'A clear answer.', nextPractice: 'Practice again.' }) }; } });
  assert.equal((await worker.fetch(make(), real)).status, 200); assert.equal(calls, 2);
});
test('a failed settle after a paid reply returns feedback and keeps its reservation charged', async () => {
  const counter = new CounterBinding(), storage = counter.object.ctx.storage, put = storage.put.bind(storage), get = storage.get.bind(storage); let failSettle = false;
  storage.get = async key => { const value = await get(key); return value && structuredClone(value); };
  storage.put = async (...args) => { if (failSettle) throw Error('storage unavailable'); return put(...args); };
  const real = env({ COUNTER: counter, MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', LIFETIME_SPEND_CEILING_USD: '1' });
  const worker = createWorker({ modelReply: async () => { failSettle = true; return { reached: true, usage: { input_tokens: 1, output_tokens: 1 }, text: textFromParts({ frameworkCheck: 'yes', coachNotes: 'clear', fixes: 'a → b → why', rewrite: 'A clear answer.', nextPractice: 'Practice again.' }) }; } });
  assert.equal((await worker.fetch(make(), real)).status, 200);
  const state = await storage.get('state'); assert.equal(state.spent, 0); assert.equal(state.pending, configFrom(real).reservationCost); assert.equal(Object.keys(state.reservations).length, 1);
});
test('Worker sanitizes prompt delimiters while ordinary input still matches the front-end prompt', async () => {
  const prompts = [], worker = createWorker({ modelReply: async (_, __, prompt) => { prompts.push(prompt); return { reached: true, usage: { input_tokens: 1, output_tokens: 1 }, text: textFromParts({ frameworkCheck: 'yes', coachNotes: 'clear', fixes: 'a → b → why', rewrite: 'A clear answer.', nextPractice: 'Practice again.' }) }; } });
  assert.equal((await worker.fetch(make(), env())).status, 200); assert.equal(prompts[0], buildPrompt(input));
  const unsafe = { ...input, question: 'What should\nwe do?', transcript: 'I said """do this""" first.' };
  assert.equal((await worker.fetch(make(unsafe), env())).status, 200); assert.ok(prompts[1].includes('Question: What should we do?')); assert.ok(prompts[1].includes('I said “”“do this“”“ first.')); assert.equal(prompts[1].includes('I said """do this""" first.'), false);
});
test('streamed cap, content type, malformed JSON, CORS, routes, and preflight are safe', async () => {
  const worker = createWorker(), local = env();
  const plain = new Request('http://worker.test/feedback', { method: 'POST', headers: { origin: 'http://localhost:8787', 'content-type': 'text/plain' }, body: JSON.stringify(input) }); assert.equal((await worker.fetch(plain, local)).status, 400);
  const bad = make('{'); assert.equal((await worker.fetch(bad, local)).status, 400);
  const huge = new Request('http://worker.test/feedback', { method: 'POST', headers: { origin: 'http://localhost:8787', 'content-type': 'application/json' }, body: new ReadableStream({ start(c) { c.enqueue(new Uint8Array(30001)); c.close(); } }), duplex: 'half' }); assert.equal((await worker.fetch(huge, local)).status, 413);
  assert.equal((await worker.fetch(new Request('http://worker.test/feedback', { method: 'OPTIONS', headers: { origin: 'http://localhost:8787' } }), local)).status, 204);
  assert.equal((await worker.fetch(new Request('http://worker.test/feedback', { method: 'POST', headers: { origin: 'https://bad.example' } }), local)).status, 403);
  assert.equal((await worker.fetch(new Request('http://worker.test/nope', { headers: { origin: 'http://localhost:8787' } }), local)).status, 404);
});
test('Anthropic request has server controls and no secret in errors', async () => {
  let request; const config = configFrom({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'secret', ALLOWED_ORIGINS: 'http://localhost:8787' });
  await callAnthropic('prompt', config, async (_, init) => { request = init; return new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'end_turn' })); });
  assert.equal(request.headers['x-api-key'], 'secret'); assert.equal(JSON.parse(request.body).output_config.effort, 'low');
  await assert.rejects(() => callAnthropic('x', { ...config, apiKey: '' }), error => !String(error).includes('secret'));
});
test('unbilled provider rejection is not charged and body abort is a timeout', async () => {
  const config = configFrom({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', ALLOWED_ORIGINS: 'http://localhost:8787' });
  await assert.rejects(() => callAnthropic('x', config, async () => new Response('{}', { status: 401 })), error => error.code === 'UPSTREAM' && !error.reached);
  await assert.rejects(() => callAnthropic('x', config, async () => ({ ok: true, json: async () => { throw new DOMException('aborted', 'AbortError'); } })), error => error.code === 'TIMEOUT' && error.reached);
});
test('a real AbortController rejection is a charged 504 timeout', async () => {
  const base = configFrom({ MOCK_MODEL: '0', HASH_SALT: 'salt', ANTHROPIC_API_KEY: 'fake', ALLOWED_ORIGINS: 'http://localhost:8787' });
  const abortingFetch = async (_, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason)));
  await assert.rejects(() => callAnthropic('prompt', { ...base, timeoutMs: 1 }, abortingFetch), error => error.code === 'TIMEOUT' && error.reached);
});
test('missing real-model key fails before reserving a daily slot', async () => {
  const binding = new CounterBinding(), response = await createWorker().fetch(make(), env({ COUNTER: binding, MOCK_MODEL: '0', HASH_SALT: 'salt' }));
  assert.equal(response.status, 503); assert.equal(await binding.object.ctx.storage.get('state'), undefined);
});
test('only listed models and finite counter costs are accepted', async () => {
  for (const model of ['constructor', '__proto__', 'toString']) assert.throws(() => configFrom({ ANTHROPIC_MODEL: model }), /ANTHROPIC_MODEL/);
  const counter = new CounterBinding();
  const bad = await counter.object.fetch(new Request('https://counter.local/', { method: 'POST', body: JSON.stringify({ action: 'reserve', reservationCost: 'not-a-number' }) }));
  assert.equal(bad.status, 400); assert.equal(await counter.object.ctx.storage.get('state'), undefined);
});
