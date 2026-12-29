import { MODES } from './frameworks.js';
import { buildPrompt } from './prompt.js';
import { parseReply } from './reply.js';
import { mockReply } from './mock-model.js';
import { callAnthropic } from './model.js';
import { configFrom, ConfigError } from './config.js';
import { punctuationPrompt, keepsWords } from './punctuation.js';
import { mockPunctuation } from './mock-model.js';
export { FeedbackCounter } from './counter.js';

const MAX_BODY_BYTES = 30_000; // Allows 8,000 three-byte characters plus JSON/question overhead.
const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });
const error = (status, code, message, headers) => json(status, { ok: false, error: { code, message } }, headers);
const today = now => new Date(now).toISOString().slice(0, 10);
const secondsToTomorrow = now => Math.max(60, Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime()) / 1000));

export function validateInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'Send a JSON object.';
  const expected = ['mode', 'question', 'transcript', 'secs', 'lim', 'lang'];
  if (Object.keys(value).length !== expected.length || Object.keys(value).some(key => !expected.includes(key))) return 'The request contains an unsupported field.';
  if (!MODES.includes(value.mode)) return 'Choose a supported practice mode.';
  if (!['en', 'zh'].includes(value.lang)) return 'Choose English or Simplified Chinese feedback.';
  if (!Number.isInteger(value.secs) || value.secs < 1 || value.secs > value.lim) return 'Seconds must be a whole number within the selected time limit.';
  if (![60, 90, 120, 180].includes(value.lim)) return 'Choose a supported time limit.';
  if (typeof value.question !== 'string' || value.question.trim().length < 1 || value.question.length > 1000) return 'Question must be between 1 and 1,000 characters.';
  if (typeof value.transcript !== 'string' || value.transcript.trim().length < 1 || value.transcript.length > 8000) return 'Transcript must be between 1 and 8,000 characters.';
  return null;
}
export function validatePunctuationInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'Send a JSON object.';
  if (Object.keys(value).length !== 2 || !Object.hasOwn(value, 'transcript') || !Object.hasOwn(value, 'lang')) return 'The request contains an unsupported field.';
  if (!['en', 'zh'].includes(value.lang)) return 'Choose English or Simplified Chinese.';
  if (typeof value.transcript !== 'string' || value.transcript.trim().length < 1 || value.transcript.length > 8000) return 'Transcript must be between 1 and 8,000 characters.';
  return null;
}
async function readBody(request) {
  const reader = request.body?.getReader(); if (!reader) return '';
  const chunks = []; let bytes = 0;
  while (true) { const { done, value } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > MAX_BODY_BYTES) throw Object.assign(new Error('too large'), { code: 'TOO_LARGE' }); chunks.push(value); }
  const joined = new Uint8Array(bytes); let offset = 0;
  for (const chunk of chunks) { joined.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(joined);
}
async function hashClient(request, salt) {
  const client = request.headers.get('cf-connecting-ip') || 'unknown';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(client));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('').slice(0, 24);
}
function cors(request, config) { const origin = request.headers.get('origin'); return !origin || config.origins.includes(origin) ? { origin } : null; }
function corsHeaders(origin) { return origin ? { 'access-control-allow-origin': origin, vary: 'Origin', 'access-control-allow-methods': 'POST, GET, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } : {}; }
async function counter(env, body) {
  if (!env.COUNTER) throw Object.assign(new Error('Counter storage is unavailable.'), { code: 'STORE_UNAVAILABLE' });
  const id = env.COUNTER.idFromName('all-feedback'); const response = await env.COUNTER.get(id).fetch('https://counter.local/', { method: 'POST', body: JSON.stringify(body) });
  if (!response.ok) throw Object.assign(new Error('Counter storage is unavailable.'), { code: 'STORE_UNAVAILABLE' });
  return response.json();
}
function cost(usage, config) { return (Number(usage?.input_tokens) || 0) * config.inputPrice + (Number(usage?.output_tokens) || 0) * config.outputPrice; }
function usableUsage(usage) { return Number.isFinite(usage?.input_tokens) && Number.isFinite(usage?.output_tokens) && (usage.input_tokens > 0 || usage.output_tokens > 0); }
function sanitize(input) { return { ...input, question: input.question.replace(/\s+/g, ' '), transcript: input.transcript.replaceAll('\"\"\"', '“”“') }; }
function punctuationTokens(text) { return Math.max(64, Math.min(3000, Math.ceil((String(text).match(/\S+/g) || []).length * 3) + 64)); }

export function createWorker({ now = () => new Date(), fetchImpl = fetch, modelReply = null } = {}) {
  return { async fetch(request, env) {
    let config; try { config = configFrom(env); } catch (e) { return error(503, e instanceof ConfigError ? e.code : 'BAD_CONFIGURATION', 'Feedback is temporarily unavailable.'); }
    const access = cors(request, config); if (!access) return error(403, 'ORIGIN_NOT_ALLOWED', 'This website is not allowed to use feedback.');
    const headers = corsHeaders(access.origin), url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (url.pathname === '/health') return request.method === 'GET' ? json(200, { ok: true, mock: config.mock }, headers) : error(405, 'METHOD_NOT_ALLOWED', 'Use GET for this route.', headers);
    const punctuation = url.pathname === '/punctuate';
    if (url.pathname !== '/feedback' && !punctuation) return error(404, 'NOT_FOUND', 'That route does not exist.', headers);
    if (request.method !== 'POST') return error(405, 'METHOD_NOT_ALLOWED', 'Use POST for this route.', headers);
    if (config.kill) return error(503, 'FEEDBACK_DISABLED', 'Feedback is temporarily unavailable.', headers);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) return error(400, 'BAD_CONTENT_TYPE', 'Send application/json.', headers);
    if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) return error(413, 'REQUEST_TOO_LARGE', 'The request is too large.', headers);
    let bodyText; try { bodyText = await readBody(request); } catch (e) { return error(e.code === 'TOO_LARGE' ? 413 : 400, e.code === 'TOO_LARGE' ? 'REQUEST_TOO_LARGE' : 'BAD_JSON', e.code === 'TOO_LARGE' ? 'The request is too large.' : 'Send valid JSON.', headers); }
    let input; try { input = JSON.parse(bodyText); } catch (_) { return error(400, 'BAD_JSON', 'Send valid JSON.', headers); }
    const invalid = punctuation ? validatePunctuationInput(input) : validateInput(input); if (invalid) return error(400, 'BAD_INPUT', invalid, headers);
    if (!config.mock && !config.apiKey) return error(503, 'FEEDBACK_NOT_CONFIGURED', 'Feedback is not configured yet.', headers);
    let reservation;
    const reservationId = crypto.randomUUID();
    const maxTokens = punctuation ? punctuationTokens(input.transcript) : config.maxTokens;
    const reservationCost = punctuation ? (config.mock ? 0 : ((34000 * config.inputPrice) + (maxTokens * config.outputPrice))) : config.reservationCost;
    try { reservation = await counter(env, { action: 'reserve', id: reservationId, scope: punctuation ? 'punctuation' : 'feedback', client: (punctuation ? 'punctuation:' : 'feedback:') + await hashClient(request, config.hashSalt), day: today(now()), perClientDaily: punctuation ? config.punctuationPerClientDaily : config.perClientDaily, globalDaily: punctuation ? config.punctuationGlobalDaily : config.globalDaily, lifetimeSpend: config.lifetimeSpend, reservationCost }); } catch (e) { return error(503, e.code || 'STORE_UNAVAILABLE', 'Feedback is temporarily unavailable.', headers); }
    if (!reservation.ok) { const kind = punctuation ? 'punctuation' : 'feedback'; if (reservation.code === 'LIFETIME_BUDGET_EXHAUSTED') return error(503, reservation.code, 'The free ' + kind + ' budget is used up.', headers); const rate = reservation.code === 'RATE_LIMITED'; return error(rate ? 429 : 503, reservation.code, rate ? 'You have used today’s free ' + kind + ' limit. Please try again tomorrow.' : 'Today’s free ' + kind + ' is used up. Please try again later.', { ...headers, 'retry-after': String(secondsToTomorrow(now())) }); }
    let charged = 0;
    const finish = async response => { try { await counter(env, { action: 'settle', id: reservationId, amount: charged }); } catch (_) {} return response; };
    const prompt = punctuation ? punctuationPrompt(input.transcript.replaceAll('\"\"\"', '“”“'), input.lang) : buildPrompt(sanitize(input)); // Feedback is byte-identical for ordinary input; model.js adds a server-only system boundary.
    if (punctuation) {
      try {
        const model = modelReply ? await modelReply(input, config, prompt) : (config.mock ? await mockPunctuation(input, config) : await callAnthropic(prompt, { ...config, maxTokens }, fetchImpl, { disableThinking: true }));
        if (model.reached) charged += usableUsage(model.usage) ? cost(model.usage, config) : reservationCost;
        if (!keepsWords(input.transcript, model.text)) return finish(json(200, { ok: true, text: input.transcript, applied: false }, headers));
        return finish(json(200, { ok: true, text: model.text, applied: true }, headers));
      } catch (e) {
        if (e.reached) charged += usableUsage(e.usage) ? cost(e.usage, config) : reservationCost;
        if (e.code === 'INCOMPLETE') return finish(json(200, { ok: true, text: input.transcript, applied: false }, headers));
        if (e.code === 'NOT_CONFIGURED') return finish(error(503, 'FEEDBACK_NOT_CONFIGURED', 'Feedback is not configured yet.', headers));
        if (e.code === 'TIMEOUT') return finish(error(504, 'MODEL_TIMEOUT', 'Punctuation took too long. Please try again.', headers));
        return finish(error(502, 'UPSTREAM_FAILURE', 'Punctuation is temporarily unavailable. Please try again.', headers));
      }
    }
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const model = modelReply ? await modelReply(input, config, prompt) : (config.mock ? await mockReply(input, config) : await callAnthropic(prompt, config, fetchImpl));
        if (model.reached) charged += usableUsage(model.usage) ? cost(model.usage, config) : config.maxCallCost;
        const parts = parseReply(model.text, input.mode);
        if (parts) return finish(json(200, { ok: true, text: model.text, parts }, headers));
      } catch (e) {
        if (e.reached) charged += usableUsage(e.usage) ? cost(e.usage, config) : config.maxCallCost;
        if (e.code === 'NOT_CONFIGURED') return finish(error(503, 'FEEDBACK_NOT_CONFIGURED', 'Feedback is not configured yet.', headers));
        if (e.code === 'INCOMPLETE') continue;
        if (e.code === 'TIMEOUT') return finish(error(504, 'MODEL_TIMEOUT', 'Feedback took too long. Please try again.', headers));
        return finish(error(502, 'UPSTREAM_FAILURE', 'Feedback is temporarily unavailable. Please try again.', headers));
      }
    }
    return finish(error(502, 'INVALID_MODEL_REPLY', 'Feedback could not be formatted safely. Please try again.', headers));
  }};
}
export default createWorker();
