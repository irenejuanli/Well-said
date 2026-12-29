import { FRAMEWORKS } from './frameworks.js';

const minuteLabel = seconds => seconds >= 120 ? `${seconds / 60} minutes` : `${seconds} seconds`;
const wordCount = text => (text.trim().match(/\S+/g) || []).length;

// The profile intentionally does not appear here: this first Worker version is privacy-minimal.
export function buildPrompt({ mode, question, transcript, secs, lim, lang }) {
  const framework = FRAMEWORKS[mode];
  const language = lang === 'zh' ? 'Simplified Chinese' : 'English';
  const maxWords = Math.round(lim * 2.1);
  const frameworkLine = framework
    ? `They are practicing the ${framework.name} framework: ${framework.steps.map(step => `${step[1]} (${step[2]})`).join(', then ')}. They were told to pause, form a view, then speak, and not to think out loud.\n`
    : '';
  const firstTwo = framework
    ? `1. ${framework.name} check: one line per step (${framework.steps.map(step => step[1]).join(', ')}). For each, quote the words that do that step, or say it is missing, then say yes, partly or no, and why.\n2. Coach notes: check for these common mistakes: ${framework.pitfalls}. Also list filler words, hedges and self-corrections with counts. Say which matter most. If there are none, say so.\n`
    : '1. Conclusion first: did the first sentence state the conclusion? Yes, partly or no, then one sentence why.\n2. Structure: two or three sentences on the structure and what was missing or unnecessary.\n';
  const order = framework ? `, following ${framework.steps.map(step => step[1]).join(', then ')}${mode === 'pro' ? ', keeping their position unless they never took one, in which case take the position their reasons best support' : ''}` : ', conclusion first';
  return `You are an English speaking and executive-presence coach.\nThe speaker is a professional, possibly a non-native English speaker, practicing for interviews and workplace conversations.\n${frameworkLine}Below are the question and a speech-to-text transcript of a spoken answer of up to ${minuteLabel(lim)}. The transcript may contain recognition errors and missing punctuation: ignore obvious transcription glitches.\n\nQuestion: ${question}\nDuration: ${secs} seconds, about ${wordCount(transcript)} words.\nTranscript:\n\"\"\"\n${transcript}\n\"\"\"\n\nGive feedback in ${language}, as plain text with no Markdown symbols, in exactly these five numbered parts${lang === 'zh' ? ' (keep the part titles in English)' : ''}:\n${firstTwo}3. Three fixes: three items, each as the original English phrase, an arrow, a more natural English phrasing, then a short reason. Focus on word choice, grammar and unnatural phrasing, not accent.\n4. Rewrite: an improved English version they could say in ${minuteLabel(lim)} (at most ${maxWords} words), written as one plain paragraph with no labels${order}, keeping their facts and inventing nothing.\n5. Practice next: one sentence.\nBe direct and specific. No generic praise.`;
}
