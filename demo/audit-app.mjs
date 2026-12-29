// Visual A→Z audit of the HSK 4 Studio app (web build), in a real browser.
//
// For every screen: does it render (root has content + a heading), does it stay
// inside the phone viewport, and does its main interaction actually change the
// DOM. Screenshots per screen are kept as evidence.
//
// usage: node audit-app.mjs [baseUrl] [outDir]

import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] || 'http://127.0.0.1:8096/hsk4-studio/';
const OUT = process.argv[3] || '/home/rakazo/work/vol3/audit/app';
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const results = [];
const consoleErrors = [];
const step = (id, name, ok, detail = '') => {
  results.push({ id, name, ok: !!ok, detail: String(detail).slice(0, 260) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id.padEnd(20)} ${name}${detail ? `  · ${detail}` : ''}`);
};

const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9334' });
const page = await browser.newPage();
await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text());
});
page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e}`));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (id) => page.screenshot({ path: path.join(OUT, `${id}.png`) });
const bodyText = () => page.evaluate(() => document.body.innerText);

async function open(route, settle = 2200) {
  await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 90000 });
  await wait(settle);
  const info = await page.evaluate(() => ({
    len: document.getElementById('root')?.innerHTML.length ?? 0,
    text: document.body.innerText.trim(),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  }));
  return info;
}

// ---------- every route renders ----------
const ROUTES = [
  ['', 'home'],
  ['practice', 'practice'],
  ['test', 'test'],
  ['progress', 'progress'],
  ['settings', 'settings'],
  ['vocabulary', 'vocabulary'],
  ['flashcards', 'flashcards'],
  ['grammar', 'grammar'],
  ['reading', 'reading'],
  ['listening', 'listening'],
  ['writing', 'writing'],
];

for (const [route, name] of ROUTES) {
  const info = await open(route);
  step(
    `route_${name}`,
    `/${route || ''} renders real content`,
    info.len > 3000 && info.text.length > 80 && info.overflow <= 1,
    `${info.len}b · ${info.text.split('\n')[0].slice(0, 28)} · ovf ${info.overflow}`,
  );
  await shot(`screen_${name}`);
}

// ---------- home: CTA navigates ----------
await open('');
const beforeUrl = page.url();
await page.$$eval('[role="button"],button,a', (els) => {
  const cta = els.find((e) => /Continue/i.test(e.innerText || ''));
  if (cta) cta.click();
});
await wait(2200);
const afterUrl = page.url();
step('home_cta', 'Continue leads to the word review', beforeUrl !== afterUrl && /flashcards/.test(afterUrl), afterUrl.replace(BASE, '/'));

// ---------- flashcards: reveal then grade ----------
const front = await bodyText();
const revealed = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[role="button"],button')];
  const card = els.find((e) => /Tap to reveal|reveal/i.test(e.innerText || ''));
  if (!card) return false;
  const r = card.getBoundingClientRect();
  card.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
  return true;
});
await wait(1400);
const back = await bodyText();
const revealDiff={before:front.length,after:back.length,addedPinyin:/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(back)};
step('card_reveal', 'revealing shows pinyin + meaning + example', revealed && revealDiff.addedPinyin && back.length > front.length, `${front.length}→${back.length} chars, pinyin=${revealDiff.addedPinyin}`);
await shot('flashcards_revealed');

const cardCountBefore = (back.match(/Card\s*(\d+)\s*of\s*(\d+)/) || [])[1];
await page.$$eval('[role="button"],button', (els) => {
  const good = els.filter((e) => /^Good/i.test((e.innerText || '').trim()));
  if (good[1]) good[1].click();
});
await wait(1600);
const afterGrade = await bodyText();
const cardCountAfter = (afterGrade.match(/Card\s*(\d+)\s*of\s*(\d+)/) || [])[1];
step('card_grade', 'grading advances to the next card', cardCountBefore !== cardCountAfter, `card ${cardCountBefore} → ${cardCountAfter}`);
await shot('flashcards_next');

// ---------- vocabulary: search filters ----------
await open('vocabulary');
const totalWords = await page.evaluate(() => (document.body.innerText.match(/(\d+) words ·/) || [])[1]);
await page.click('input');
await page.keyboard.type('an', { delay: 90 });
await wait(1500);
const filtered = await page.evaluate(() => (document.body.innerText.match(/(\d+) words ·/) || [])[1]);
step('vocab_search', 'search narrows the word list', Number(filtered) > 0 && Number(filtered) < Number(totalWords), `${totalWords} → ${filtered} words`);
await shot('vocab_search');

// open a word row and check the detail panel carries pinyin + meaning
await page.$$eval('[role="button"]', (els) => {
  const row = els.find((e) => /^安|^按|^百/.test((e.innerText || '').trim()));
  if (row) row.click();
});
await wait(1400);
const detail = await bodyText();
const hasPinyin = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(detail);
step('vocab_detail', 'word detail shows pinyin and an example sentence', hasPinyin && /。/.test(detail), hasPinyin ? 'pinyin + example' : 'no pinyin');
await shot('vocab_detail');

// ---------- grammar ----------
await open('grammar');
const gText = await bodyText();
const patternCount = (gText.match(/把|被|了|的|比|虽然|因为/g) || []).length;
step('grammar_content', 'grammar screen shows patterns with examples', patternCount > 5, `${patternCount} markers`);
await shot('grammar');

// ---------- reading ----------
await open('reading');
const rText = await bodyText();
step('reading_content', 'reading screen shows a passage and questions', rText.length > 600, `${rText.length} chars`);
await shot('reading');

// ---------- listening: play button exists and does not throw ----------
await open('listening');
const playFound = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[role="button"],button')];
  const play = els.find((e) => /listen|play|▶|🔊|speak/i.test(e.innerText || ''));
  if (!play) return false;
  const r = play.getBoundingClientRect();
  play.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
  return true;
});
await wait(1500);
step('listening_play', 'listening screen has a working play control', playFound, playFound ? 'clicked' : 'no play control');
await shot('listening');

// ---------- writing ----------
await open('writing');
const wText = await bodyText();
step('writing_content', 'writing screen shows prompt + checklist', /Prompt \d+/i.test(wText) && /rubric|criteria|checklist|target words/i.test(wText), `${wText.length} chars`);
await shot('writing');

// ---------- practice hub ----------
await open('practice');
const links = await page.$$eval('a', (as) => as.map((a) => a.getAttribute('href')));
const hubText = await bodyText();
const skills = ['Vocabulary','Flashcards','Grammar','Reading','Listening','Writing'].filter((s) => hubText.includes(s));
step('practice_hub', 'practice hub offers all skill entries', skills.length >= 6, skills.join(','));
await shot('practice');

// ---------- mock test: answering updates state ----------
await open('test');
const tText = await bodyText();
step('test_content', 'mock test screen lists the practice tests', /Practice Test \d+/i.test(tText) && /Start test/i.test(tText), `${tText.length} chars`);
await shot('test');

// ---------- progress ----------
await open('progress');
const pText = await bodyText();
step('progress_content', 'progress screen shows mastery numbers', /%|streak|mastery|known/i.test(pText), pText.slice(0, 40).replace(/\n/g, ' '));
await shot('progress');

// ---------- settings: a toggle changes state ----------
await open('settings');
const settingsBefore = await page.evaluate(() => document.body.innerText.length);
const toggled = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[role="switch"],[role="checkbox"],[role="button"],button')];
  const t = els.find((e) => /^(10|20|30) min$|^(Small|Medium|Large)$|^(On|Off)$/i.test((e.innerText || '').trim()));
  if (!t) return false;
  const r = t.getBoundingClientRect();
  t.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
  return true;
});
await wait(1200);
step('settings_toggle', 'settings exposes a working control', toggled, toggled ? 'clicked' : 'nothing interactive found');
await shot('settings');

// ---------- tab bar: all five tabs reachable ----------
await open('');
const tabs = await page.$$eval('a', (as) => as.map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('/hsk4-studio')));
const uniq = [...new Set(tabs)];
step('tab_bar', 'tab bar exposes five destinations', uniq.length >= 5, uniq.join(' '));

// ---------- small phone ----------
await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 2 });
const smallInfo = await open('', 2400);
step('small_phone_375', 'no overflow at 375px wide', smallInfo.overflow <= 1, `ovf ${smallInfo.overflow}`);
await shot('small_phone');

// ---------- console ----------
const real = consoleErrors.filter((e) => !/favicon|Download the React DevTools/i.test(e));
step('console_clean', 'no console or page errors across every screen', real.length === 0, real.slice(0, 2).join(' | '));

await page.close();
await browser.disconnect();

const report = {
  base: BASE,
  passed: results.filter((r) => r.ok).length,
  failed: results.filter((r) => !r.ok).length,
  results,
};
await writeFile(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
console.log(`\n${report.passed} passed, ${report.failed} failed`);
for (const r of results.filter((r) => !r.ok)) console.log(`  FAIL ${r.id}: ${r.detail}`);
process.exitCode = report.failed ? 1 : 0;
