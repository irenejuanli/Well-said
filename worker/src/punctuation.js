export const punctuationPrompt = (transcript, lang) => `Add punctuation, capitalization, and sentence breaks to this ${lang === 'zh' ? 'Simplified Chinese' : 'English'} speech transcript. Return only the transcript. Do not add, remove, reorder, correct, or translate any word. Keep filler words, repetitions, false starts, grammar mistakes, and recognizer mistakes exactly as spoken.\n\nTranscript:\n"""\n${transcript}\n"""`;

// Word boundaries count ("a part" is not "apart"); each Chinese character is its own word, so sentence breaks may go between them.
export const wordSequence = text => (String(text || '').toLowerCase().replace(/\p{Script=Han}/gu, ' $& ').match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).join(' ');
const allowedPunctuation = /[\s.,!?;:'’"“”()\-–—…，。！？；：、】【、]+/gu;
const preserved = text => String(text || '').toLowerCase().replace(allowedPunctuation, '');
const quotes = text => (String(text || '').match(/['’"“”]/g) || []).join('');
const numbers = text => (String(text || '').match(/\p{N}+(?:[.,:]\p{N}+)*/gu) || []).join(' ');
export const keepsWords = (input, output) => {
  const text = String(output || '').trim();
  return !!text && quotes(input) === quotes(text) && preserved(input) === preserved(text) && wordSequence(input) === wordSequence(text) && numbers(input) === numbers(text);
};
