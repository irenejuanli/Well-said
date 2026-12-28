// Regenerate content/*.md and content/frameworks.json from src/app.js.  Run: node scripts/export_content.js
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const s = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
const c = s.slice(s.indexOf('const QS = {'), s.indexOf('/* ---------- storage'));
const o = new Function(c + ';return {QS,GROUPS,FW,SOURCES,PRINCIPLES,FILLERS:FILLERS.map(x=>[x[0],String(x[1])]),HEDGES:HEDGES.map(x=>[x[0],String(x[1])]),LIMITS};')();
fs.writeFileSync(path.join(root, 'content/frameworks.json'), JSON.stringify(o, null, 2));
let md = '# Answer frameworks\n\nGenerated from `src/app.js` (the source of truth). Edit the code, then run `node scripts/export_content.js`.\n\n' + o.SOURCES + '\n';
for (const [g, ms] of o.GROUPS) { md += '\n## ' + g + '\n'; for (const m of ms) { const f = o.FW[m];
  md += '\n### ' + f.name + '\n\n*' + f.when + '* Default time: ' + f.lim + ' seconds.\n\n' + f.steps.map((x, i) => (i + 1) + '. **' + x[1] + '**: ' + x[2]).join('\n') +
    '\n\n> ' + f.rule + '\n\n**Coach tips**\n' + f.coach.map(x => '- ' + x).join('\n') + '\n\n**Example**\n' + f.ex.map(x => '> ' + x).join('\n>\n') +
    '\n\n**Useful phrases**: ' + f.phrases.join(' · ') + '\n\n**Common mistakes the feedback checks**: ' + f.pitfalls + '\n\n**First-sentence check label**: ' + f.first + '\n'; } }
md += '\n## Five principles\n\n' + o.PRINCIPLES.map((x, i) => (i + 1) + '. ' + x).join('\n') + '\n\n## Filler and softener detection\n\nFillers: ' + o.FILLERS.map(x => x[0]).join(', ') + '.\n\nSofteners (PRO mode only): ' + o.HEDGES.map(x => x[0]).join(', ') + '.\n';
fs.writeFileSync(path.join(root, 'content/frameworks.md'), md);
let q = '# Question banks\n\nGenerated from `src/app.js`. Users can add their own questions in the app (stored in their browser).\n\n## Free answer (general interview)\n\n' + o.QS.interview.map(x => '- ' + x).join('\n') + '\n';
for (const [, ms] of o.GROUPS) for (const m of ms) { if (m === 'acq') continue; q += '\n## ' + o.FW[m].name + '\n\n' + o.FW[m].pool.map(x => '- ' + x).join('\n') + '\n'; }
q += '\nACQ uses the general interview list above.\n';
fs.writeFileSync(path.join(root, 'content/question-banks.md'), q);
console.log('content regenerated');
