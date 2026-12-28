# Feedback prompt

Built by `prompt(text)` in `src/app.js`. Sent to the Anthropic Messages API (`claude()`), or copied with **Copy prompt** for users without a key. The same five-part shape is used in every mode so `rewriteOf()` can pull part 4 (Rewrite) out of any reply.

## Inputs

- Framework (`FW[mode]`): name, steps, pitfalls. Free mode uses a conclusion-first check instead.
- Question, duration, word count, transcript.
- Settings: feedback language (English or Simplified Chinese; part titles stay English), optional "About you" profile.

## Output contract (five numbered parts)

1. Framework check, one line per step, quoting the transcript.
2. Coach notes: the framework's common mistakes, plus fillers, hedges and self-corrections with counts.
3. Three fixes: original phrase → better phrase → reason.
4. Rewrite: one plain paragraph in the framework's step order, at most 2.1 words per second of the time limit, keeping the user's facts.
5. Practice next: one sentence.

## Template source

```js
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
```

## Rendered example (STAR, 2 minutes, English feedback)

```text
You are an English speaking and executive-presence coach.
The speaker is a professional, possibly a non-native English speaker, practicing for interviews and workplace conversations.
They are practicing the STAR framework: Situation (One or two sentences: where, when, what was at stake.), then Task (Your responsibility or goal. Say “I”, not “we”.), then Action (Most of your time: two or three specific things you did, and why.), then Result (The outcome, with a number if you can, and what you learned.). They were told to pause, form a view, then speak, and not to think out loud.
Below are the question and a speech-to-text transcript of a spoken answer of up to 2 minutes. The transcript may contain recognition errors and missing punctuation: ignore obvious transcription glitches.

Question: Tell me about a time you disagreed with your manager.
Duration: 95 seconds, about 1 words.
Transcript:
"""
<TRANSCRIPT>
"""

Give feedback in English, as plain text with no Markdown symbols, in exactly these five numbered parts:
1. STAR check: one line per step (Situation, Task, Action, Result). For each, quote the words that do that step, or say it is missing, then say yes, partly or no, and why.
2. Coach notes: check for these common mistakes: a long Situation, “we” instead of “I”, vague actions, no measurable Result, no lesson. Also list filler words, hedges and self-corrections with counts. Say which matter most. If there are none, say so.
3. Three fixes: three items, each as the original English phrase, an arrow, a more natural English phrasing, then a short reason. Focus on word choice, grammar and unnatural phrasing, not accent.
4. Rewrite: an improved English version they could say in 2 minutes (at most 252 words), written as one plain paragraph with no labels, following Situation, then Task, then Action, then Result, keeping their facts and inventing nothing.
5. Practice next: one sentence.
Be direct and specific. No generic praise.
```
