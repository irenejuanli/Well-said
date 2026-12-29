export function textFromParts(parts, mode = 'acq') {
  const first = mode === 'free' ? 'Conclusion first' : 'Framework check';
  const second = mode === 'free' ? 'Structure' : 'Coach notes';
  return `1. ${first}:\n${parts.frameworkCheck}\n\n2. ${second}:\n${parts.coachNotes}\n\n3. Three fixes:\n${parts.fixes}\n\n4. Rewrite:\n${parts.rewrite}\n\n5. Practice next:\n${parts.nextPractice}`;
}
export function parseReply(text, mode = 'acq') {
  if (typeof text !== 'string' || text.length > 12000) return null;
  const first = mode === 'free' ? 'Conclusion first' : '[^\\n]+?check';
  const second = mode === 'free' ? 'Structure' : 'Coach notes';
  const numbered = new RegExp(`(?:^|\\n)\\s*1\\s*[.、．]\\s*${first}\\s*[:：]?\\s*([\\s\\S]*?)\\n\\s*2\\s*[.、．]\\s*${second}\\s*[:：]?\\s*([\\s\\S]*?)\\n\\s*3\\s*[.、．]\\s*Three fixes\\s*[:：]?\\s*([\\s\\S]*?)\\n\\s*4\\s*[.、．]\\s*Rewrite\\s*[:：]?\\s*([\\s\\S]*?)\\n\\s*5\\s*[.、．]\\s*Practice next\\s*[:：]?\\s*([\\s\\S]*?)\\s*$`, 'i');
  const match = text.match(numbered);
  if (!match || match.slice(1).some(part => !part.trim())) return null;
  return { frameworkCheck: match[1].trim(), coachNotes: match[2].trim(), fixes: match[3].trim(), rewrite: match[4].trim(), nextPractice: match[5].trim() };
}
export function validReply(text, mode) { return parseReply(text, mode) !== null; }
