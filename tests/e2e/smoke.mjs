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
await browser.close();
console.log(process.exitCode ? 'smoke test FAILED' : 'smoke test passed');
