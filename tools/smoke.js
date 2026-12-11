// Shop Talk smoke test. Usage: node tools/smoke.js <distDir> <baseUrl> [screenshotDir]
// Needs Playwright (not a project dependency). Must end with "problems":0.
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const dist = process.argv[2], base = process.argv[3], shots = process.argv[4];
const pages = fs.readdirSync(dist).filter(f => f.endsWith('.html'));
const days = pages.filter(f => /^day-\d\d-/.test(f)).sort();
const problems = [], stats = { loads: 0, links: 0, anchors: 0, quizClicks: 0, scenarioClicks: 0, playClicks: 0, figures: 0, playgrounds: 0 };
const note = m => { problems.push(m); console.log('PROBLEM', m); };
(async () => {
  const browser = await chromium.launch();
  const idsByFile = {};
  for (const mode of ['desktop', 'phone']) {
    const ctx = await browser.newContext(mode === 'phone' ? { ...devices['iPhone 13'], colorScheme: 'dark' } : { viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push('pageerror ' + e.message));
    page.on('requestfailed', r => errs.push('requestfailed ' + r.url()));
    page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    const overflow = async (f, tag) => {
      const info = await page.evaluate(() => {
        const wide = [];
        document.querySelectorAll('body *').forEach(n => { const r = n.getBoundingClientRect(); if (r.width > 0 && r.right > innerWidth + 1) { let p = n.parentElement, ok = false; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX)) { ok = true; break; } if (cs.position === 'fixed') { ok = true; break; } p = p.parentElement; } if (getComputedStyle(n).position === 'fixed') ok = true; if (!ok) wide.push(n.tagName + '.' + String(n.className.baseVal != null ? n.className.baseVal : n.className).slice(0, 40) + ' ' + Math.round(r.right)); } });
        return { over: document.documentElement.scrollWidth - innerWidth, wide: wide.slice(0, 4) };
      });
      if (info.over > 1) note(mode + ' ' + f + ' ' + tag + ': page scrolls sideways by ' + info.over + 'px ' + JSON.stringify(info.wide));
    };
    for (const f of pages) {
      errs.length = 0;
      await page.goto(base + f, { waitUntil: 'load' }); stats.loads++;
      await page.waitForTimeout(120);
      const info = await page.evaluate(() => ({
        title: document.title, h1: document.querySelectorAll('h1').length,
        ids: Array.from(document.querySelectorAll('[id]')).map(n => n.id),
        links: Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')),
        figs: document.querySelectorAll('figure.fig').length, pgs: document.querySelectorAll('.pg[data-play]').length,
        emptyPg: Array.from(document.querySelectorAll('.pg[data-play]:not([data-lazy])')).filter(n => n.children.length < 2).map(n => n.getAttribute('data-play')),
        text: document.body.innerText
      }));
      idsByFile[f] = info.ids; stats.figures += info.figs; stats.playgrounds += info.pgs;
      if (info.h1 !== 1) note(mode + ' ' + f + ': ' + info.h1 + ' h1 elements');
      if (!info.title) note(mode + ' ' + f + ': no title');
      if (info.emptyPg.length) note(mode + ' ' + f + ': playground did not mount: ' + info.emptyPg.join(','));
      if (/undefined|NaN|\[object Object\]/.test(info.text)) note(mode + ' ' + f + ': page text contains undefined, NaN or [object Object]');
      if (/HFSLOT|:::|=== /.test(info.text)) note(mode + ' ' + f + ': unrendered markup in page text');
      if (/—/.test(info.text)) note(mode + ' ' + f + ': contains an em dash');
      await overflow(f, 'on load');
      if (mode === 'desktop') for (const h of info.links) {
        if (/^(https?:|mailto:)/.test(h)) continue;
        const [file, hash] = h.split('#'); stats.links++;
        const target = file || f;
        if (!fs.existsSync(path.join(dist, target))) note(f + ': broken link ' + h);
        else if (hash) { stats.anchors++; if (!idsByFile[target]) { const html = fs.readFileSync(path.join(dist, target), 'utf8'); if (html.indexOf('id="' + hash + '"') < 0) note(f + ': missing anchor ' + h); } else if (idsByFile[target].indexOf(hash) < 0) note(f + ': missing anchor ' + h); }
      }
      if (/^day-/.test(f)) {
        // playground: press every enabled button a few times, move every slider, change selects and number inputs
        const pg = page.locator('#play .pg[data-play]');
        const id = await pg.getAttribute('data-play');
        for (let round = 0; round < 14; round++) {
          const btns = pg.locator('button:not([disabled]):visible');
          const n = await btns.count(); if (!n) break;
          const k = (round * 5 + 3) % n;
          await btns.nth(k).click({ timeout: 2000 }).catch(e => note(mode + ' ' + f + ' playground click failed: ' + e.message.split('\n')[0])); stats.playClicks++;
        }
        const players = pg.locator('svg [data-id]'); const pc = await players.count();
        for (let i = 0; i < Math.min(pc, 6); i++) { await players.nth((i * 3) % pc).click({ timeout: 2000 }).catch(e => note(mode + ' ' + f + ' player click failed: ' + e.message.split('\n')[0])); stats.playClicks++; }
        const sliders = pg.locator('input[type=range]'); const sc = await sliders.count();
        for (let i = 0; i < sc; i++) for (const frac of [0, 1, 0.37]) { await sliders.nth(i).evaluate((el, fr) => { el.value = String(+el.min + (+el.max - +el.min) * fr); el.dispatchEvent(new Event('input', { bubbles: true })); }, frac); }
        const nums = pg.locator('input[type=number]'); const nc = await nums.count();
        for (let i = 0; i < nc; i++) await nums.nth(i).fill(String(7 + i * 11));
        const checks = pg.locator('input[type=checkbox]'); const cc = await checks.count();
        for (let i = 0; i < cc; i++) await checks.nth(i).click();
        await page.waitForTimeout(80);
        const pgText = await pg.innerText();
        if (/undefined|NaN|Infinity|\[object/.test(pgText)) note(mode + ' ' + f + ': playground "' + id + '" shows undefined, NaN or Infinity after use');
        await overflow(f, 'after using the playground');
        if (shots) await pg.screenshot({ path: path.join(shots, 'pg-' + id + '-' + mode + '.png') }).catch(() => {});
        // lab tasks
        const labs = page.locator('.lab-tasks input'); const lc = await labs.count();
        for (let i = 0; i < lc; i++) await labs.nth(i).check();
        // scenario: choose the first option of each decision
        for (let s = 0; s < 2; s++) { const b = page.locator('#sc-' + s + '-' + (s === 0 ? 1 : 0)); if (await b.count()) { await b.click(); stats.scenarioClicks++; } else note(mode + ' ' + f + ': scenario decision ' + (s + 1) + ' has no button'); }
        if (await page.locator('.sc-fb').count() < 2) note(mode + ' ' + f + ': scenario feedback missing');
        // quiz
        for (let q = 0; q < 5; q++) { const b = page.locator('#q-' + q + '-' + (q % 3)); if (await b.count()) { await b.click(); stats.quizClicks++; } else note(mode + ' ' + f + ': quiz question ' + (q + 1) + ' has no button'); }
        if (await page.locator('#quizBody .why').count() !== 5) note(mode + ' ' + f + ': expected 5 quiz explanations');
        // field work
        await page.locator('#ws-0').fill('Smoke test note for ' + f);
        await page.waitForTimeout(550);
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(120);
        const done = await page.evaluate(() => Array.from(document.querySelectorAll('.chips a[data-part]')).map(a => a.getAttribute('data-part') + ':' + a.classList.contains('is-done')));
        if (done.some(d => /false/.test(d))) note(mode + ' ' + f + ': parts not ticked after doing them: ' + done.join(' '));
        await page.locator('#doneBtn').click();
        if (!(await page.locator('#doneState .done-tag').count())) note(mode + ' ' + f + ': day not marked complete');
        await overflow(f, 'after answering');
        // persistence
        await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(120);
        if ((await page.locator('#ws-0').inputValue()).indexOf('Smoke test note') < 0) note(mode + ' ' + f + ': field note did not persist');
        if (await page.locator('#quizBody .why').count() !== 5) note(mode + ' ' + f + ': quiz answers did not persist');
      }
      if (f === 'playgrounds.html') {
        const items = page.locator('details.play-item'); const n = await items.count();
        for (let i = 0; i < n; i++) { await items.nth(i).locator('summary').click(); await page.waitForTimeout(60); if ((await items.nth(i).locator('.pg').evaluate(el => el.children.length)) < 2) note(mode + ' playgrounds.html: item ' + (i + 1) + ' did not mount'); }
        await overflow(f, 'with all playgrounds open');
      }
      if (f === 'glossary.html') {
        await page.locator('#glossSearch').fill('gaffer'); const vis = await page.locator('#gloss>div:visible').count(); if (vis < 1 || vis > 6) note(mode + ' glossary filter shows ' + vis + ' rows for "gaffer"');
        await page.locator('#glossSearch').fill('zzzz'); if (!(await page.locator('#glossEmpty').isVisible())) note(mode + ' glossary: empty message not shown');
      }
      if (errs.length) note(mode + ' ' + f + ': ' + errs.slice(0, 3).join(' | '));
    }
    // after all days: progress, notes page, theme
    await page.goto(base + 'index.html', { waitUntil: 'load' });
    const prog = await page.locator('#topProgress').innerText();
    if (prog.indexOf(days.length + ' /') !== 0) note(mode + ' index: progress shows "' + prog + '", expected ' + days.length);
    await page.goto(base + 'notes.html', { waitUntil: 'load' });
    const notes = await page.locator('#notesBody').innerText();
    if ((notes.match(/Smoke test note/g) || []).length !== days.length) note(mode + ' notes page does not list every saved note');
    const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.locator('#themeBtn').click();
    const after = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (before === after) note(mode + ': theme button did not change the background');
    if (mode === 'phone') { await page.locator('#menuBtn').click(); await page.waitForTimeout(300); if (!(await page.locator('#rail.is-open').count())) note('phone: menu did not open'); }
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify({ pages: pages.length, days: days.length, stats, problems: problems.length }));
  process.exit(problems.length ? 1 : 0);
})();
