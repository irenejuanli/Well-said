import { textFromParts } from './reply.js';

const english = {
  frameworkCheck: 'Answer: “I recommend…” — yes; it gives the conclusion first.\nContext: “because the deadline is close” — partly; add one concrete fact.\nQuestion: missing; optional here.',
  coachNotes: 'Fillers: um 0. Hedges: maybe 1. Self-corrections: 0. The hedge matters most because it weakens your recommendation.',
  fixes: 'maybe we should → I recommend we → clearer position\nit could be good → it would reduce risk → more specific\nwe did → I led → shows your contribution',
  rewrite: 'I recommend we keep the current plan because the deadline is close and the proposed change adds risk. I would test the change after launch, then share the result with the team. I am open to a different view if there is evidence that the risk is lower than it appears.',
  nextPractice: 'State your recommendation in your first sentence, then give one concrete reason.'
};
const chinese = {
  frameworkCheck: 'Answer：“I recommend…” — 是；第一句就给出了结论。\nContext：“because the deadline is close” — 部分做到；补充一个具体事实。\nQuestion：缺失；在这里可选。',
  coachNotes: '填充词：um 0。模糊词：maybe 1。自我修正：0。最需要处理的是模糊词，因为它削弱了建议。',
  fixes: 'maybe we should → I recommend we → 立场更清楚\nit could be good → it would reduce risk → 更具体\nwe did → I led → 突出你的贡献',
  rewrite: 'I recommend we keep the current plan because the deadline is close and the proposed change adds risk. I would test the change after launch, then share the result with the team. I am open to a different view if there is evidence that the risk is lower than it appears.',
  nextPractice: '第一句先说建议，再给出一个具体理由。'
};

export async function mockReply(input, config) {
  if (config.mockFailure === 'timeout') throw Object.assign(new Error('The feedback service timed out.'), { code: 'TIMEOUT' });
  if (config.mockFailure === 'upstream') throw Object.assign(new Error('The feedback service is unavailable.'), { code: 'UPSTREAM' });
  if (config.mockFailure === 'malformed') return { text: 'Helpful feedback, but not in the five-part format.', usage: { input_tokens: 0, output_tokens: 0 } };
  const parts = input.lang === 'zh' ? chinese : english;
  return { text: textFromParts(parts, input.mode), usage: { input_tokens: 0, output_tokens: 0 }, reached: false };
}

export async function mockPunctuation(input, config) {
  if (config.mockFailure === 'timeout') throw Object.assign(new Error('The punctuation service timed out.'), { code: 'TIMEOUT' });
  if (config.mockFailure === 'upstream') throw Object.assign(new Error('The punctuation service is unavailable.'), { code: 'UPSTREAM' });
  const text = input.transcript.trim();
  return { text: text ? text.charAt(0).toUpperCase() + text.slice(1).replace(/\s+([.!?])/g, '$1') + (/[.!?]$/.test(text) ? '' : '.') : text, usage: { input_tokens: 0, output_tokens: 0 }, reached: false };
}
