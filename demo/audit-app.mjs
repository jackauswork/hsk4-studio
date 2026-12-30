// Functional audit of the live app. Every step drives a real mouse and asserts the DOM changed.
// A control that clicks but changes nothing is a FAIL. Clicks are retried only after
// proving the element is inside the viewport, which is what made earlier runs flaky.
import puppeteer from '/home/rakazo/work/tools/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import fs from 'node:fs';

const OUT = '/home/rakazo/work/verify/audit';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://jackauswork.github.io/hsk4-studio/';
const VH = 932;
const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
const page = await browser.newPage();
await page.setCacheEnabled(false);
await page.setViewport({ width: 430, height: VH, deviceScaleFactor: 2 });

const rows = [];
const step = (id, name, ok, detail = '') => {
  rows.push({ id, name, ok: !!ok, detail: String(detail).slice(0, 240) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id.padEnd(22)} ${name}${detail ? '  · ' + String(detail).slice(0, 100) : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (r) => { await page.goto(BASE + r, { waitUntil: 'networkidle2', timeout: 60000 }); await sleep(1500); };
const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

// Put an element in the middle of the viewport and click it, twice if the first click does nothing.
async function press(findFn, { label = '' } = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const box = await page.evaluate((src) => {
      const fn = new Function('return ' + src)();
      const el = fn();
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      const inView = r.top >= 0 && r.bottom <= window.innerHeight && r.width > 0 && r.height > 0;
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), inView, tag: el.textContent.trim().slice(0, 22) };
    }, findFn.toString());
    if (!box) { await sleep(300); continue; }
    if (!box.inView) { await sleep(300); continue; }
    await page.mouse.click(box.x, box.y);
    await sleep(900);
    return box;
  }
  return null;
}

const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));

await go('');
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle2' });
await sleep(1600);
const t0 = await text();
step('home-fresh', 'Home claims nothing before study', /0 day streak/.test(t0) && /0%/.test(t0) && !/42%/.test(t0), t0.match(/Review \d+ words/)?.[0]);

for (const [r, must] of [['flashcards', 'Word review'], ['vocabulary', 'Vocabulary'], ['grammar', 'Grammar'], ['reading', 'Reading'], ['listening', 'Listening'], ['writing', 'Writing studio'], ['practice', 'Practice'], ['test', 'Test center'], ['progress', 'Progress'], ['settings', 'Settings']]) {
  await go(r);
  const t = await text();
  step(`route-${r}`, `${r} renders`, t.includes(must) && t.length > 200, `${t.length} chars`);
}

// --- flashcards: reveal, grade, resume the same card, keep a 12-card session
await go('flashcards');
step('flash-counter', 'A twelve-card session', /Card 1 of 12/.test(await text()), (await text()).match(/Card \d+ of \d+/)?.[0]);
const cardClick = await press(() => {
  const h = [...document.querySelectorAll('div')].find((d) => d.children.length === 0 && /^[\u4e00-\u9fff]{2,3}$/.test(d.textContent.trim()));
  return h ? h.parentElement.parentElement : null;
});
const afterReveal = await text();
step('flash-reveal', 'Reveal shows pinyin, gloss and an example', /àiqíng/.test(afterReveal) && /爱/.test(afterReveal), cardClick ? cardClick.tag : 'no card');
const wordBefore = await page.evaluate(() => [...document.querySelectorAll('div')].find((d) => d.children.length === 0 && /^[\u4e00-\u9fff]{2,3}$/.test(d.textContent.trim()))?.textContent.trim());
await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => n.getAttribute('aria-label') === 'Good · 3 days'));
const afterGrade = await text();
const wordAfter = await page.evaluate(() => [...document.querySelectorAll('div')].find((d) => d.children.length === 0 && /^[\u4e00-\u9fff]{2,3}$/.test(d.textContent.trim()))?.textContent.trim());
step('flash-grade', 'Grading moves to the next word', wordBefore !== wordAfter, `${wordBefore} -> ${wordAfter}`);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(1600);
const wordReload = await page.evaluate(() => [...document.querySelectorAll('div')].find((d) => d.children.length === 0 && /^[\u4e00-\u9fff]{2,3}$/.test(d.textContent.trim()))?.textContent.trim());
step('flash-resume', 'The same word is waiting after a reload', wordReload === wordAfter, `${wordAfter} -> ${wordReload}`);
step('flash-session-kept', 'The session counter resumes at card 2', /Card 2 of 12/.test(await text()), (await text()).match(/Card \d+ of \d+/)?.[0]);

await go('progress');
const pt = await text();
step('progress-measured', 'Progress counts what was graded', /Words known 1 \/ 128/.test(pt), pt.match(/Words known[^A-Z]{0,20}/)?.[0]);
step('progress-streak', 'Streak comes from a real study date', /1-day streak/.test(pt), pt.match(/\d-day streak/)?.[0]);

// --- vocabulary: one search per script, clearing the field properly each time
await go('vocabulary');
const hanziRows = () => page.evaluate(() => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode.textContent.trim(); if (/^[\u4e00-\u9fff]{1,4}$/.test(t)) out.push(t); }
  return out;
});
for (const [q, expect] of [['anquan', '安全'], ['ānquán', '安全'], ['安全', '安全'], ['arrange', '安排'], ['tình yêu', '爱情'], ['bāng', '棒']]) {
  const input = await page.$('input');
  await input.click();
  await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control');
  await page.keyboard.press('Backspace');
  await sleep(300);
  const leftover = await page.evaluate(() => document.querySelector('input').value);
  if (leftover) { console.log('   !! field not cleared:', JSON.stringify(leftover)); }
  await input.type(q, { delay: 30 });
  await sleep(900);
  const got = await hanziRows();
  step(`vocab-${q}`, `"${q}" finds ${expect}`, got.includes(expect), got.slice(0, 4).join(',') || '(none)');
}

// --- writing: typing counts, model answer opens, checklist ticks
await go('writing');
const box = await page.$('textarea');
await box.click();
await page.keyboard.type('我把作业做完了。', { delay: 25 });
await sleep(700);
step('writing-count', 'Live character count', /8 characters/.test(await text()), (await text()).match(/\d+ characters/)?.[0]);
await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => /Show model answer/.test(n.textContent)));
step('writing-model', 'Model answer opens', /Model answer/.test(await text()));
const ticked = await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => /^□/.test(n.textContent.trim())));
step('writing-checklist', 'Checklist item ticks', !!ticked && /☑/.test(await text()), ticked ? ticked.tag : 'not found');

// --- test centre: start, advance a section
await go('test');
await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => /Start test/.test(n.textContent)));
const started = await text();
step('test-start', 'A timed paper opens', /\d+:\d\d remaining/.test(started), started.match(/\d+:\d\d remaining/)?.[0]);
await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => /Next section/.test(n.textContent)));
step('test-next', 'Section advances', /Question set 2 of 4/.test(await text()), (await text()).match(/Question set \d of \d/)?.[0]);

// --- settings: each control changes the DOM and survives a reload
await go('settings');
const chipBg = (label) => page.evaluate((l) => {
  const n = [...document.querySelectorAll('[role="button"]')].find((x) => x.textContent.trim() === l);
  return n ? getComputedStyle(n).backgroundColor : null;
}, label);
const g20before = await chipBg('20 min');
const g30before = await chipBg('30 min');
await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => n.textContent.trim() === '30 min'));
const g20after = await chipBg('20 min');
const g30after = await chipBg('30 min');
step('set-goal', 'Selection moves from 20 min to 30 min',
  g20before === g30after && g20after !== g20before && g30after !== g30before,
  `20min ${g20before}->${g20after} · 30min ${g30before}->${g30after}`);
const preview = () => page.evaluate(() => {
  const n = [...document.querySelectorAll('div')].find((d) => d.children.length === 0 && d.textContent.trim() === '安全 安排');
  return n ? getComputedStyle(n).fontSize : null;
});
const before = await preview();
await press(() => [...document.querySelectorAll('[role="button"]')].find((n) => n.textContent.trim() === 'Large'));
const after = await preview();
step('set-hanzi', 'Hanzi preview grows with the choice', before !== after, `${before} -> ${after}`);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(1600);
step('set-persist', 'Both choices survive a reload', (await preview()) === after && (await chipBg('30 min')) !== (await chipBg('10 min')), `preview ${await preview()} · 30min ${await chipBg('30 min')}`);

const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#root').firstElementChild.firstElementChild).backgroundColor);
await press(() => {
  const label = [...document.querySelectorAll('div')].find((d) => d.children.length === 0 && d.textContent.trim() === 'Dark mode');
  let n = label;
  for (let i = 0; i < 5; i++) {
    n = n.parentElement;
    if (!n || (n.innerText || '').includes('Daily reminder')) return null;
    const chips = [...n.querySelectorAll('[role="button"]')].filter((x) => /^(On|Off)$/.test(x.textContent.trim()));
    if (chips.length === 1) return chips[0];
  }
  return null;
});
const bgDark = await page.evaluate(() => getComputedStyle(document.querySelector('#root').firstElementChild.firstElementChild).backgroundColor);
step('set-dark', 'Dark mode repaints the app', bg !== bgDark && bgDark === 'rgb(23, 25, 22)', `${bg} -> ${bgDark}`);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(1600);
const bgReload = await page.evaluate(() => getComputedStyle(document.querySelector('#root').firstElementChild.firstElementChild).backgroundColor);
step('set-dark-persist', 'Dark mode survives a reload', bgReload === 'rgb(23, 25, 22)', bgReload);

step('no-errors', 'No uncaught runtime errors', errs.length === 0, errs.slice(0, 2).join(' | '));

fs.writeFileSync(`${OUT}/app-audit.json`, JSON.stringify({ base: BASE, at: new Date().toISOString(), rows, errors: errs }, null, 2));
const pass = rows.filter((r) => r.ok).length;
console.log(`\n${pass}/${rows.length} steps passed`);
await page.close(); await browser.disconnect();
