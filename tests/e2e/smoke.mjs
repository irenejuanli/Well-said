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
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => vs, speak(u) { window.__spoken = u.text; window.__spokenVoice = u.voice?.name; u.onend?.(); }, cancel() {}, onvoiceschanged: null } });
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

const moreOptions = page.locator('.more-options');
if (await moreOptions.getAttribute('open') !== null) fail('More options is open by default');
await moreOptions.locator('summary').click();
await page.getByRole('button', { name: 'Paste feedback' }).click();
await page.fill('dialog textarea', '1. PRO check: x\n2. Coach notes: y\n3. Three fixes: z\n4. Rewrite: I recommend waiting two months. The gaps would hurt our first customers.\n5. Practice next: lead.');
await page.getByRole('button', { name: 'Save', exact: true }).click();
await page.getByRole('button', { name: /rewrite as model answer/ }).click();
await page.getByRole('button', { name: 'Save', exact: true }).click();
await page.getByRole('button', { name: 'Edit pauses' }).first().click();
await page.fill('dialog textarea >> nth=0', 'I recommend / waiting two months. // The gaps / would hurt our first customers.');
await page.getByRole('button', { name: 'Save', exact: true }).click();
if ((await page.locator('.sep').count()) < 3) fail('pause marks not rendered');

await page.getByRole('button', { name: 'Settings', exact: true }).click();
const voices = await page.$$eval('select[aria-label="Read-aloud voice"] option', (o) => o.map((x) => x.textContent));
if (voices.some((v) => /Albert|Bad News|Fred/.test(v))) fail('novelty voices not filtered: ' + voices);
if (!/Ava \(Premium\)/.test(voices[1] || '')) fail('best voice not first: ' + voices[1]);
await page.getByLabel('Read-aloud voice').selectOption('Google US English');
await page.getByRole('button', { name: 'Play sample', exact: true }).click();
await page.waitForFunction(() => window.__spoken?.includes('short sample'));
if ((await page.evaluate(() => window.__spokenVoice)) !== 'Google US English') fail('sample did not use the selected voice');
await page.getByRole('button', { name: 'Save', exact: true }).click();
if ((await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')).settings.voice)) !== 'Google US English') fail('Settings did not save the voice choice');

const backup = (extra = {}) => ({
  settings: { apiKey: 'do-not-import', model: 'claude-sonnet-5-5', lang: 'en', profile: '', voice: '', rate: 0.9, lim: 90, mode: 'acq', pause: true },
  qbank: [], answers: {}, history: [], ...extra
});
async function chooseImport(data, raw = false) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Import data', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(raw ? data : JSON.stringify(data)) });
}
const beforeMerge = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
const existingQuestion = Object.keys(beforeMerge.answers)[0];
const importedHistory = { ts: '2026-12-27T12:00:00.000Z', date: '2026-12-27', q: 'Imported question', mode: 'acq', secs: 12, text: 'An imported practice answer.', words: 4 };
const mergeBackup = backup({
  qbank: [{ q: 'Imported question' }, { q: 'Imported question' }],
  answers: { 'Imported question': { text: 'Imported model answer.', ts: '2026-12-27T12:00:00.000Z' }, [existingQuestion]: { text: 'Conflicting imported answer.', ts: '2026-12-27T12:00:00.000Z' } },
  history: [importedHistory, importedHistory, { ...beforeMerge.history[0], text: 'Older copy with the same timestamp.' }]
});
await chooseImport(mergeBackup);
await page.getByRole('button', { name: 'Merge', exact: true }).waitFor();
await page.screenshot({ path: path.join(shots, 'import-dialog.png'), fullPage: true });
await page.getByRole('button', { name: 'Merge', exact: true }).click();
await page.waitForLoadState('load');
const afterMerge = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
if (!afterMerge.answers[existingQuestion] || afterMerge.answers[existingQuestion].text !== beforeMerge.answers[existingQuestion].text) fail('merge did not keep existing model answer');
if (!afterMerge.answers['Imported question'] || !afterMerge.history.some((x) => x.q === 'Imported question')) fail('merge did not add imported practice');
if (!afterMerge.history.some((x) => x.q === beforeMerge.history[0].q)) fail('merge did not keep existing history');
if (afterMerge.qbank.filter((x) => x.q === 'Imported question').length !== 1 || afterMerge.history.filter((x) => x.q === 'Imported question').length !== 1) fail('merge kept duplicates from the backup');
if (afterMerge.history.find((x) => x.ts === beforeMerge.history[0].ts).text !== beforeMerge.history[0].text) fail('merge did not keep the stored same-timestamp entry');
if (afterMerge.settings.apiKey !== beforeMerge.settings.apiKey) fail('merge did not keep API key');

const replaceBackup = backup({ qbank: [{ q: 'Replacement question' }], answers: { 'Replacement question': { text: 'Replacement model answer.', ts: '2026-12-28T12:00:00.000Z' } } });
await chooseImport(replaceBackup);
await page.getByRole('button', { name: 'Replace', exact: true }).waitFor();
const [snapshot] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Replace', exact: true }).click()]);
if (!/^well-said-backup-/.test(snapshot.suggestedFilename())) fail('replace did not download a snapshot');
const snapshotPath = path.join(shots, 'replace-snapshot.json'); await snapshot.saveAs(snapshotPath);
const snapshotData = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
if (snapshotData.settings.apiKey || !snapshotData.answers[existingQuestion]) fail('replace snapshot did not contain pre-import data with an empty key');
await page.getByRole('button', { name: 'I saved the snapshot', exact: true }).click();
await page.waitForLoadState('load');
const afterReplace = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
if (!afterReplace.answers['Replacement question'] || afterReplace.answers[existingQuestion]) fail('replace did not overwrite data');
if (afterReplace.settings.apiKey !== beforeMerge.settings.apiKey) fail('replace did not keep API key');

for (const bad of ['{not json', JSON.stringify({ settings: {} }), JSON.stringify(backup({ settings: [] })), JSON.stringify(backup({ answers: [] })), JSON.stringify(backup({ history: {} }))]) {
  const beforeBadImport = await page.evaluate(() => localStorage.getItem('answerFirst.v1'));
  await page.locator('#toast').evaluate((el) => { el.textContent = ''; el.classList.remove('show'); });
  await chooseImport(bad, true);
  await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Nothing was changed'));
  if ((await page.evaluate(() => localStorage.getItem('answerFirst.v1'))) !== beforeBadImport) fail('malformed backup changed stored data');
  if (await page.getByRole('button', { name: 'Merge', exact: true }).count()) fail('malformed backup opened an import dialog');
  await page.locator('dialog').getByRole('button', { name: 'Cancel', exact: true }).click();
}

const capState = backup({ history: Array.from({ length: 200 }, (_, i) => ({ ts: new Date(Date.UTC(2026, 0, 1) + (1000 - i) * 60000).toISOString(), date: '2026-01-01', q: 'Stored ' + i, mode: 'acq', secs: 1, text: 'stored', words: 1 })) });
await page.evaluate((data) => { localStorage.setItem('answerFirst.v1', JSON.stringify(data)); location.reload(); }, capState);
await page.waitForLoadState('load');
const capBackup = backup({ history: Array.from({ length: 50 }, (_, i) => ({ ts: new Date(Date.UTC(2026, 0, 1) + (2000 + i) * 60000).toISOString(), date: '2026-01-02', q: 'New ' + i, mode: 'acq', secs: 1, text: 'new', words: 1 })) });
await chooseImport(capBackup); await page.getByRole('button', { name: 'Merge', exact: true }).waitFor();
const capText = await page.locator('#dlg').innerText();
if (!capText.includes('50 history entries') || !capText.includes('remove 50 older stored history entries')) fail('cap preview did not show real additions and removals: ' + capText);
const [mergeSnapshot] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Merge', exact: true }).click()]);
if (!mergeSnapshot) fail('capped merge did not snapshot first');
await page.getByRole('button', { name: 'I saved the snapshot', exact: true }).click(); await page.waitForLoadState('load');
const capped = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
if (capped.history.length !== 200 || capped.history.filter((x) => x.q.startsWith('New ')).length !== 50) fail('history cap did not keep the 200 newest entries');

await chooseImport(backup({ qbank: [{ q: 'Should not import' }] })); await page.getByRole('button', { name: 'Replace', exact: true }).waitFor();
await page.evaluate(() => { URL.createObjectURL = () => { throw new Error('blocked'); }; });
const beforeFailedSnapshot = await page.evaluate(() => localStorage.getItem('answerFirst.v1'));
await page.getByRole('button', { name: 'Replace', exact: true }).click();
await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Could not start'));
if ((await page.evaluate(() => localStorage.getItem('answerFirst.v1'))) !== beforeFailedSnapshot || !(await page.locator('#dlg').evaluate((d) => d.open))) fail('failed snapshot changed data or closed the dialog');
await page.getByRole('button', { name: 'Cancel', exact: true }).click();

const fresh = { settings: { apiKey: '', model: 'claude-sonnet-5-5', lang: 'en', profile: '', voice: '', rate: 0.9, lim: 90, mode: 'acq', pause: true }, qbank: [], answers: {}, history: [] };
const restoreSettings = { apiKey: 'do-not-import', model: 'restored-model', lang: 'zh', profile: 'restored profile', voice: 'Restored voice', rate: 1.2, lim: 180, mode: 'pro', pause: false };
const oldFormat = { settings: restoreSettings, qbank: [{ q: 'Old backup question' }], answers: { 'Old backup question': { text: 'Old backup answer.' } }, history: [{ date: '2026-12-26', q: 'Old backup question', mode: 'acq', secs: 20, text: 'Old practice answer.', words: 3 }] };
await page.evaluate((data) => { localStorage.setItem('answerFirst.v1', JSON.stringify(data)); location.reload(); }, fresh);
await page.waitForLoadState('load');
await chooseImport(oldFormat);
await page.waitForFunction(() => JSON.parse(localStorage.getItem('answerFirst.v1')).answers['Old backup question']);
const afterOldImport = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
if (!afterOldImport.answers['Old backup question'] || afterOldImport.settings.apiKey || afterOldImport.settings.model !== 'restored-model' || afterOldImport.settings.lang !== 'zh' || afterOldImport.settings.profile !== 'restored profile' || afterOldImport.settings.voice !== 'Restored voice' || afterOldImport.settings.rate !== 1.2 || afterOldImport.settings.lim !== 180 || afterOldImport.settings.mode !== 'pro' || afterOldImport.settings.pause !== false) fail('fresh-browser import did not restore untouched settings');

const changedSettings = { settings: { apiKey: 'keep-this-key', model: 'keep-model', lang: 'zh', profile: 'keep-profile', voice: 'keep-voice', rate: 1.1, lim: 90, mode: 'acq', pause: true }, qbank: [], answers: {}, history: [] };
const partialRestore = backup({ settings: { ...restoreSettings, lim: 120, mode: 'star', pause: false }, qbank: [{ q: 'Settings-only question' }] });
await page.evaluate((data) => { localStorage.setItem('answerFirst.v1', JSON.stringify(data)); location.reload(); }, changedSettings);
await page.waitForLoadState('load'); await chooseImport(partialRestore);
await page.waitForFunction(() => JSON.parse(localStorage.getItem('answerFirst.v1')).qbank.some((q) => q.q === 'Settings-only question'));
const afterSettingsOnly = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
if (afterSettingsOnly.settings.apiKey !== 'keep-this-key' || afterSettingsOnly.settings.model !== 'keep-model' || afterSettingsOnly.settings.lang !== 'zh' || afterSettingsOnly.settings.profile !== 'keep-profile' || afterSettingsOnly.settings.voice !== 'keep-voice' || afterSettingsOnly.settings.rate !== 1.1 || afterSettingsOnly.settings.lim !== 120 || afterSettingsOnly.settings.mode !== 'star' || afterSettingsOnly.settings.pause !== false) fail('settings-only import did not keep changed fields and restore untouched fields');

const minimalOld = { settings: { model: 'old-model' }, qbank: [{ q: 'Minimal old question' }], answers: { 'Minimal old question': { text: 'Minimal old answer.' } }, history: [{ date: '2026-12-25', q: 'Minimal old question', mode: 'acq', secs: 10, text: 'Old entry.', words: 2 }] };
await page.evaluate((data) => { localStorage.setItem('answerFirst.v1', JSON.stringify(data)); location.reload(); }, fresh);
await page.waitForLoadState('load'); await chooseImport(minimalOld);
await page.waitForFunction(() => JSON.parse(localStorage.getItem('answerFirst.v1')).answers['Minimal old question']);
const afterMinimalOld = await page.evaluate(() => JSON.parse(localStorage.getItem('answerFirst.v1')));
if (afterMinimalOld.settings.model !== 'old-model' || afterMinimalOld.history[0].ts) fail('minimal old-format backup did not import safely');

await page.screenshot({ path: path.join(shots, 'after-run.png'), fullPage: true });
if (errors.length) fail('page errors: ' + errors.join(' | '));

// Dictation preserves recognizer words and punctuation but adds no punctuation itself.
const p2 = await browser.newPage({ viewport: { width: 390, height: 844 } });
p2.setDefaultTimeout(5000);
const errors2 = [];
p2.on('pageerror', (e) => errors2.push(e.message));
await p2.addInitScript(() => {
  localStorage.setItem('answerFirst.v1', JSON.stringify({ settings: { pause: false, recognitionLang: 'en-AU', lang: 'zh' } }));
  window.WELL_SAID_FEEDBACK_SERVICE_URL = 'http://worker.test';
  const realNow = Date.now.bind(Date); window.__offset = 0; Date.now = () => realNow() + window.__offset;
  window.SpeechRecognition = class { start() { window.__rec = this; window.__starts = (window.__starts || 0) + 1; } stop() {} };
});
const punctuationLanguages = [];
await p2.route('http://worker.test/punctuate', async route => { const body = route.request().postDataJSON(); punctuationLanguages.push(body.lang); await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, applied: true, text: body.transcript.charAt(0).toUpperCase() + body.transcript.slice(1) + '.' }) }); });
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
await begin();
if ((await p2.evaluate(() => window.__rec.lang)) !== 'en-AU') fail('dictation did not use the saved accent');
await finalChunk('I decided to'); await advance(300); await finalChunk('Leave the project');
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
await p2.waitForFunction((n) => window.__starts === n + 1, starts);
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

// Dictated answers receive mocked punctuation; failures preserve the original, and an in-flight reply never overwrites an edit.
await again(); await begin(); await finalChunk('i think we should wait'); await p2.getByRole('button', { name: 'Done' }).click();
await p2.waitForFunction(() => document.querySelector('#typed')?.value === 'I think we should wait.');
if ((await p2.locator('.box').first().innerText()).includes('i think')) fail('punctuated first sentence was not recalculated');
if (punctuationLanguages.at(-1) !== 'en') fail('punctuation did not use the dictation language');
await again(); await p2.unroute('http://worker.test/punctuate'); await p2.route('http://worker.test/punctuate', async route => route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ ok: false, error: { code: 'RATE_LIMITED' } }) }));
await begin(); await finalChunk('we should wait'); await p2.getByRole('button', { name: 'Done' }).click(); await p2.waitForFunction(() => document.querySelector('.feedback-state')?.textContent.includes('Punctuation could not be added'));
if (await p2.inputValue('#typed') !== 'we should wait') fail('punctuation failure changed the transcript');
await again(); await p2.unroute('http://worker.test/punctuate'); let releasePunctuation;
await p2.route('http://worker.test/punctuate', async route => { await new Promise(resolve => { releasePunctuation = () => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, applied: true, text: 'We should wait.' }) }).then(resolve); }); });
await begin(); await finalChunk('we should wait'); await p2.getByRole('button', { name: 'Done' }).click(); await p2.waitForFunction(() => document.querySelector('.feedback-state')?.textContent.includes('Adding punctuation'));
await p2.fill('#typed', 'my edited answer'); await p2.evaluate(() => window.__release = true); await p2.evaluate(() => {}); await releasePunctuation(); await p2.waitForTimeout(50);
if (await p2.inputValue('#typed') !== 'my edited answer') fail('in-flight punctuation overwrote an edit');
if (await p2.locator('.feedback-state').count()) fail('Adding punctuation message stayed after an edit');

// Built-in Worker path: mocked fetch only, no network. Own key keeps the direct path.
const p3 = await browser.newPage(); let workerCalls = 0;
await p3.addInitScript(() => { window.WELL_SAID_FEEDBACK_SERVICE_URL = 'http://worker.test'; delete window.SpeechRecognition; delete window.webkitSpeechRecognition; if (!localStorage.getItem('answerFirst.v1')) localStorage.setItem('answerFirst.v1', JSON.stringify({ settings: { pause: false } })); });
await p3.route('http://worker.test/feedback', async route => { workerCalls++; await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, text: '1. Conclusion first: yes\n2. Structure: clear\n3. Three fixes: a → b → why\n4. Rewrite: I recommend a test.\n5. Practice next: Repeat it.' }) }); });
await p3.goto(page_url); await p3.getByRole('button', { name: 'Start', exact: true }).click(); await p3.fill('#typed', 'I recommend a test.'); await p3.getByRole('button', { name: 'Done' }).click(); await p3.getByRole('button', { name: 'Get feedback', exact: true }).click(); await p3.waitForFunction(() => document.querySelector('.fb')?.textContent.includes('Rewrite'));
if (workerCalls !== 1 || !(await p3.getByRole('button', { name: /rewrite as model answer/ }).count())) fail('built-in feedback did not render');
await p3.locator('.more-options summary').click();
await p3.getByRole('button', { name: 'Copy prompt', exact: true }).click();
// Copy prompt is async: wait for its outcome (copied toast, or the fallback dialog when the clipboard is refused) before closing.
await p3.waitForFunction(() => document.querySelector('#dlg').open || document.querySelector('#toast').textContent.startsWith('Copied.'));
await p3.locator('#dlg').evaluate(d => { if (d.open) d.close(); });
await p3.unroute('http://worker.test/feedback'); await p3.route('http://worker.test/feedback', async route => { workerCalls++; await route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ ok: false, error: { code: 'RATE_LIMITED' } }) }); });
await p3.getByRole('button', { name: 'Get feedback again', exact: true }).evaluate(b => b.click()); await p3.waitForFunction(() => document.querySelector('.feedback-state.error')?.textContent.includes('limit'));
const persistentError = await p3.locator('.feedback-state.error').innerText();
if (!persistentError.includes('Copy prompt')) fail('feedback error did not stay under the button: ' + persistentError);
await p3.locator('.more-options summary').click();
await p3.getByRole('button', { name: 'Paste feedback', exact: true }).click();
await p3.fill('dialog textarea', '1. Conclusion first: yes\n2. Structure: clear\n3. Three fixes: a → b → why\n4. Rewrite: I recommend a test.\n5. Practice next: Repeat it.');
await p3.getByRole('button', { name: 'Save', exact: true }).click();
if (await p3.locator('.feedback-state').count()) fail('feedback error stayed after pasted feedback');
await p3.evaluate(() => { const d = JSON.parse(localStorage.getItem('answerFirst.v1')); d.settings.apiKey = 'own-key'; localStorage.setItem('answerFirst.v1', JSON.stringify(d)); location.reload(); }); await p3.waitForLoadState('load');
let anthroCalls = 0; await p3.route('https://api.anthropic.com/v1/messages', async route => { anthroCalls++; await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ content: [{ type: 'text', text: '1. Conclusion first: yes\n2. Structure: clear\n3. Three fixes: a → b → why\n4. Rewrite: I recommend a test.\n5. Practice next: Repeat it.' }] }) }); });
await p3.getByRole('button', { name: 'Start', exact: true }).click(); await p3.fill('#typed', 'I recommend a test.'); await p3.getByRole('button', { name: 'Done' }).click(); await p3.getByRole('button', { name: 'Get feedback', exact: true }).click(); await p3.waitForTimeout(250);
if (workerCalls !== 2 || anthroCalls !== 1) fail('own key did not bypass Worker');
// Dictation help: missing recognition, WeChat wording, silent watchdog, restart limit, and ordinary restart.
const p4 = await browser.newPage({ viewport: { width: 390, height: 844 } });
await p4.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla MicroMessenger' }); localStorage.setItem('answerFirst.v1', JSON.stringify({ settings: { pause: false } })); });
await p4.goto(page_url); await p4.getByRole('button', { name: 'Start', exact: true }).click();
if (!(await p4.locator('.note').allInnerTexts()).join(' ').includes('open this page in Safari or Chrome')) fail('missing recognition did not show WeChat help');
await p4.screenshot({ path: path.join(shots, 'dictation-help-wechat.png'), fullPage: true }); await p4.close();
const p5 = await browser.newPage({ viewport: { width: 390, height: 844 } });
await p5.addInitScript(() => { localStorage.setItem('answerFirst.v1', JSON.stringify({ settings: { pause: false } })); window.SpeechRecognition = class { start() { window.__rec = this; window.__starts = (window.__starts || 0) + 1; } stop() {} }; });
await p5.goto(page_url); await p5.getByRole('button', { name: 'Start', exact: true }).click(); await p5.waitForTimeout(8100);
if (!(await p5.locator('.note').allInnerTexts()).join(' ').includes('Nothing heard yet')) fail('silent dictation watchdog did not explain typing fallback');
await p5.evaluate(() => window.__rec.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'we should wait' }], { isFinal: true })] }));
if ((await p5.locator('.note').allInnerTexts()).join(' ').includes('Nothing heard yet')) fail('silent message stayed after words arrived');
await p5.evaluate(() => window.__rec.onerror({ error: 'no-speech' }));
if ((await p5.locator('.note').allInnerTexts()).join(' ').includes('Nothing heard yet')) fail('ordinary pause claimed nothing was heard');
const initialStarts = await p5.evaluate(() => window.__starts); for (let i = 0; i < 5; i++) { await p5.evaluate(() => window.__rec.onend?.()); await p5.waitForTimeout(120); }
if ((await p5.evaluate(() => window.__starts)) > initialStarts + 3 || !(await p5.locator('.note').allInnerTexts()).join(' ').includes('keeps stopping')) fail('repeated ends looped silently');
if (await p5.inputValue('#typed') !== 'we should wait') fail('stopped dictation lost the words already heard');
await p5.screenshot({ path: path.join(shots, 'dictation-help-repeated.png'), fullPage: true }); await p5.close();
const csv = await browser.newPage(); await csv.addInitScript(() => localStorage.setItem('answerFirst.v1', JSON.stringify({ settings: { pause: false }, qbank: [], answers: {}, history: [{ ts: '2026-12-29T12:34:56.000Z', date: '2026-12-29', q: '=Question, 中文', mode: 'acq', secs: 12, text: '中文, "quote"\nnext line', words: 4, feedback: '=feedback' }] })));
await csv.goto(page_url); const [csvDownload] = await Promise.all([csv.waitForEvent('download'), csv.getByRole('button', { name: 'Export spreadsheet' }).click()]); const csvPath = path.join(shots, 'sample-practice.csv'); await csvDownload.saveAs(csvPath); const csvText = fs.readFileSync(csvPath, 'utf8'); if (!csvText.startsWith('\ufeff') || !csvText.includes('"\'=Question, 中文"') || !csvText.includes('"中文, ""quote""\nnext line"') || !csvText.includes('"\'=feedback"')) fail('CSV did not preserve UTF-8, escaping, and formula safety'); await csv.screenshot({ path: path.join(shots, 'export-buttons.png'), fullPage: true }); await csv.close();
await p3.close();
await browser.close();
console.log(process.exitCode ? 'smoke test FAILED' : 'smoke test passed');
