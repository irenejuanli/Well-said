// Smoke test for dist/index.html: modes, pause countdown, typed answer, filler counts,
// pasted feedback -> model answer, pause marks, voice filtering. No mic or network needed.
// Run: cd tests/e2e && npm install && npx playwright install chromium && npm test
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const page_url = 'file://' + path.resolve(here, '../../dist/index.html');
const shots = path.join(here, 'screenshots'); fs.mkdirSync(shots, { recursive: true });
const fail = (m) => { console.error('FAIL', m); process.exitCode = 1; };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
// fake voices so the voice filter can be checked
await page.addInitScript(() => {
  const vs = ['Albert', 'Bad News', 'Samantha', 'Google US English', 'Ava (Premium)', 'Fred', 'Daniel'].map((n) => ({ name: n, lang: n === 'Daniel' ? 'en-GB' : 'en-US' }));
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => vs, speak() {}, cancel() {}, onvoiceschanged: null } });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
});
await page.goto(page_url);

for (const name of ['STAR', 'Present–Past–Future', 'ACQ · Answer first', 'PRO · Take a position', 'SCQA', 'What · So what · Now what', 'Free answer']) {
  await page.getByRole('button', { name, exact: true }).click();
}
await page.getByRole('button', { name: 'PRO · Take a position', exact: true }).click();
await page.getByRole('button', { name: 'Start', exact: true }).click();
await page.waitForTimeout(3600);
const typeInstead = page.getByRole('button', { name: 'Type instead' });
if (await typeInstead.count()) await typeInstead.click();
await page.fill('#typed', 'Well, I think maybe it depends. Probably we should wait. That makes sense to me.');
await page.getByRole('button', { name: 'Done' }).click();
const box = await page.locator('.box').first().innerText();
if (!/I think ×1/.test(box) || !/probably ×1/.test(box)) fail('filler/softener counts: ' + box);

await page.getByRole('button', { name: 'Paste feedback' }).click();
await page.fill('dialog textarea', '1. PRO check: x\n2. Coach notes: y\n3. Three fixes: z\n4. Rewrite: I recommend waiting two months. The gaps would hurt our first customers.\n5. Practice next: lead.');
await page.getByRole('button', { name: 'Save', exact: true }).click();
await page.getByRole('button', { name: /rewrite as model answer/ }).click();
await page.getByRole('button', { name: 'Save', exact: true }).click();
await page.getByRole('button', { name: 'Edit pauses' }).first().click();
await page.fill('dialog textarea >> nth=0', 'I recommend / waiting two months. // The gaps / would hurt our first customers.');
await page.getByRole('button', { name: 'Save', exact: true }).click();
if ((await page.locator('.sep').count()) < 3) fail('pause marks not rendered');

const voices = await page.$$eval('select[aria-label=Voice] option', (o) => o.map((x) => x.textContent));
if (voices.some((v) => /Albert|Bad News|Fred/.test(v))) fail('novelty voices not filtered: ' + voices);
if (!/Ava \(Premium\)/.test(voices[0] || '')) fail('best voice not first: ' + voices[0]);

await page.screenshot({ path: path.join(shots, 'after-run.png'), fullPage: true });
if (errors.length) fail('page errors: ' + errors.join(' | '));

// Dictation preserves recognizer words and punctuation but adds no punctuation itself.
const p2 = await browser.newPage({ viewport: { width: 390, height: 844 } });
p2.setDefaultTimeout(5000);
const errors2 = [];
p2.on('pageerror', (e) => errors2.push(e.message));
await p2.addInitScript(() => {
  localStorage.setItem('answerFirst.v1', JSON.stringify({ settings: { pause: false } }));
  const realNow = Date.now.bind(Date); window.__offset = 0; Date.now = () => realNow() + window.__offset;
  window.SpeechRecognition = class { start() { window.__rec = this; window.__starts = (window.__starts || 0) + 1; } stop() {} };
});
await p2.goto(page_url);
await p2.screenshot({ path: path.join(shots, 'mobile-home.png') });
if (!(await p2.getByRole('button', { name: 'Start', exact: true }).isVisible())) fail('Start not visible');
const startBox = await p2.getByRole('button', { name: 'Start', exact: true }).boundingBox();
if (!startBox || startBox.y + startBox.height > 844) fail('Start is below the first screen on a phone: ' + JSON.stringify(startBox));
const result = (text, isFinal) => p2.evaluate(([t, fin]) => {
  const results = []; results[0] = Object.assign([{ transcript: t }], { isFinal: fin });
  if (window.__rec.onresult) window.__rec.onresult({ resultIndex: 0, results });
}, [text, isFinal]);
const interim = (t) => result(t, false);
const finalChunk = (t) => result(t, true);
const results = (parts, resultIndex = 0) => p2.evaluate(([list, index]) => {
  const eventResults = list.map(([text, isFinal]) => Object.assign([{ transcript: text }], { isFinal }));
  if (window.__rec.onresult) window.__rec.onresult({ resultIndex: index, results: eventResults });
}, [parts, resultIndex]);
const advance = (ms) => p2.evaluate((n) => { window.__offset += n; }, ms);
const begin = () => p2.getByRole('button', { name: 'Start', exact: true }).click();
const finish = async () => { await p2.getByRole('button', { name: 'Done' }).click(); return p2.inputValue('#typed'); };
const again = () => p2.getByRole('button', { name: 'Try again', exact: true }).click();
const sameWords = (heard, chunks) => heard.toLowerCase().match(/[a-z0-9]+/g).join(' ') === chunks.join(' ').toLowerCase().match(/[a-z0-9]+/g).join(' ');

// Short and long pauses both produce plain space joins; Chrome chunk capitals are normalized only for ordinary words.
await begin(); await finalChunk('I decided to'); await advance(300); await finalChunk('Leave the project');
let heard = await finish();
if (heard !== 'I decided to leave the project') fail('ordinary chunk capital: ' + heard);
await again(); await begin(); await finalChunk('We should wait'); await advance(5000); await finalChunk('The cost is too high');
heard = await finish();
if (heard !== 'We should wait the cost is too high') fail('long pause added punctuation: ' + heard);
await again(); await begin(); await finalChunk('Last year I joined'); await finalChunk('Google as an analyst');
heard = await finish();
if (heard !== 'Last year I joined Google as an analyst') fail('name capital changed: ' + heard);
await again(); await begin(); await finalChunk('and then'); await finalChunk('I called the client');
heard = await finish();
if (heard !== 'and then I called the client') fail('I capital changed: ' + heard);
await again(); await begin(); await finalChunk('Is it ready?'); await finalChunk('Yes it is');
heard = await finish();
if (heard !== 'Is it ready? Yes it is') fail('recognizer punctuation changed: ' + heard);
await again(); await begin(); await finalChunk('after the launch,'); await finalChunk('We reviewed the numbers');
heard = await finish();
if (heard !== 'after the launch, we reviewed the numbers') fail('recognizer comma changed: ' + heard);
await again(); await begin(); await finalChunk('we work at'); await finalChunk('US headquarters');
heard = await finish();
if (heard !== 'we work at US headquarters') fail('all-capital word changed: ' + heard);
await again(); await begin(); await finalChunk('we use'); await finalChunk('MacBook daily');
heard = await finish();
if (heard !== 'we use MacBook daily') fail('mixed-case word changed: ' + heard);
await again(); await begin(); await finalChunk('I moved to'); await finalChunk('New York last year');
heard = await finish();
if (heard !== 'I moved to New York last year') fail('two-word name changed: ' + heard);
await again(); await begin(); await finalChunk('I think'); await finalChunk("It's too early");
heard = await finish();
if (heard !== "I think it's too early") fail('contraction capital changed: ' + heard);

// Every stop path flushes pending interim words exactly once, including several parts and resultIndex above zero.
await again(); await begin(); await finalChunk('we built it'); await results([['and then we', false], ['shipped the product', false]], 1);
heard = await finish();
if (heard !== 'we built it and then we shipped the product') fail('multi-part resultIndex lost words: ' + heard);
if (!await p2.evaluate(() => window.__rec.onresult === null)) fail('recognizer result handler remained after Done');
await again(); await begin(); await finalChunk('we built it'); await interim('um'); await results([]);
heard = await finish();
if (heard !== 'we built it') fail('withdrawn interim remained: ' + heard);
await again(); await begin(); await finalChunk('we built it'); await advance(300); await interim('and then we shipped'); await advance(91000); await p2.waitForTimeout(350);
heard = await p2.inputValue('#typed');
if (!sameWords(heard, ['we built it', 'and then we shipped'])) fail('time limit lost words: ' + heard);
await again(); await begin(); await finalChunk('we built it'); await advance(300); await interim('and then we shipped');
await p2.evaluate(() => window.__rec.onerror({ error: 'network' }));
heard = await p2.inputValue('#typed');
if (!sameWords(heard, ['we built it', 'and then we shipped'])) fail('error lost words: ' + heard);
await p2.getByRole('button', { name: 'Done' }).click(); await again();
await begin(); await finalChunk('we built it'); await advance(300); await interim('and then we shipped');
const starts = await p2.evaluate(() => window.__starts); await p2.evaluate(() => window.__rec.onend());
if ((await p2.evaluate(() => window.__starts)) !== starts + 1) fail('recognizer did not restart');
await advance(400); await interim('the client'); await advance(600); await finalChunk('the client was happy');
heard = await finish();
if (!sameWords(heard, ['we built it', 'and then we shipped', 'the client was happy'])) fail('restart lost words: ' + heard);
await again(); await begin(); await finalChunk('I decided to'); await advance(300); await interim('Leave the');
await p2.getByRole('button', { name: 'Type instead' }).click();
if (await p2.inputValue('#typed') !== 'I decided to leave the') fail('Type instead added punctuation');
await p2.fill('#typed', 'my typed text, with  exact   spacing'); heard = await finish();
if (heard !== 'my typed text, with  exact   spacing') fail('typed text changed: ' + heard);
await p2.screenshot({ path: path.join(shots, 'dictation-draft.png'), fullPage: true });
if (errors2.length) fail('page errors (dictation): ' + errors2.join(' | '));
await browser.close();
console.log(process.exitCode ? 'smoke test FAILED' : 'smoke test passed');
