// Test for the single-page preview build. Usage: node tools/preview-test.js <url of dist/preview/_local-test.html> [screenshotPrefix]
const { chromium, devices } = require('playwright');
const url = process.argv[2], shot = process.argv[3];
const problems = []; const note = m => { problems.push(m); console.log('PROBLEM', m); };
(async () => {
  const browser = await chromium.launch();
  for (const mode of ['phone', 'desktop']) {
    const ctx = await browser.newContext(mode === 'phone' ? { ...devices['iPhone 13'], colorScheme: 'dark' } : { viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
    const page = await ctx.newPage(); const errs = [];
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push('pageerror ' + e.message));
    page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    const over = async tag => { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) note(mode + ' ' + tag + ': sideways scroll ' + o + 'px'); };
    await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(200);
    if ((await page.locator('h1').innerText()) !== 'Shop Talk') note(mode + ': home did not render');
    if (!(await page.locator('.home-hero-art svg').count())) note(mode + ': cover missing');
    await over('home'); if (shot) await page.screenshot({ path: shot + '-' + mode + '-home.png' });
    await page.locator('#continueBtn').click(); await page.waitForTimeout(150);
    if (!/how a film gets made/i.test(await page.locator('h1').innerText())) note(mode + ': continue button did not open day 1');
    if ((await page.locator('#play .pg').evaluate(el => el.children.length)) < 2) note(mode + ': day 1 playground did not mount');
    await page.locator('#q-0-2').click(); if (!(await page.locator('#why-0').count())) note(mode + ': quiz did not respond on day 1');
    // go to day 3 through the contents list
    if (mode === 'phone') { await page.locator('#menuBtn').click(); await page.waitForTimeout(300); }
    await page.locator('.rail-day[href="#day-03"]').click(); await page.waitForTimeout(200);
    if (!/Worlds and production design/.test(await page.locator('h1').innerText())) note(mode + ': contents link did not open day 3');
    if ((await page.evaluate(() => window.scrollY)) > 5) note(mode + ': did not scroll to the top on a view change');
    if (await page.locator('#why-0').count()) note(mode + ': day 1 quiz state leaked into day 3');
    const pg = page.locator('#play .pg');
    for (let i = 0; i < 8; i++) { const b = pg.locator('button:not([disabled]):visible'); const n = await b.count(); if (!n) break; await b.nth(i % Math.min(n, 3)).click(); }
    if (/undefined|NaN/.test(await pg.innerText())) note(mode + ': day 3 playground shows undefined or NaN');
    await over('day 3 after playing'); if (shot) { await pg.scrollIntoViewIfNeeded(); await page.screenshot({ path: shot + '-' + mode + '-day3.png' }); }
    // in-page anchor must not change the view
    await page.locator('.chips a[data-part="quiz"]').click(); await page.waitForTimeout(400);
    if (!/Worlds and production design/.test(await page.locator('h1').innerText())) note(mode + ': an in-page link changed the view');
    await page.locator('#doneBtn').click(); await page.locator('#doneBtn').click(); await page.waitForTimeout(200);
    if (!/cameras, lenses and the frame/.test(await page.locator('h1').innerText())) note(mode + ': next-day button did not open day 4');
    if ((await page.locator('#topProgress').innerText()).indexOf('1 /') !== 0) note(mode + ': progress not updated');
    for (const r of ['glossary', 'playgrounds', 'notes', 'about', 'home']) {
      await page.evaluate(h => { location.hash = h; }, r); await page.waitForTimeout(150);
      const k = await page.evaluate(() => document.body.getAttribute('data-page')); if (k !== r) note(mode + ': route ' + r + ' shows ' + k);
      await over(r);
    }
    await page.evaluate(() => { location.hash = 'playgrounds'; }); await page.waitForTimeout(150);
    await page.locator('details.play-item summary').nth(2).click(); await page.waitForTimeout(150);
    if ((await page.locator('details.play-item .pg').nth(2).evaluate(el => el.children.length)) < 2) note(mode + ': playground list item did not mount');
    await page.evaluate(() => { location.hash = 'notes'; }); await page.waitForTimeout(150);
    await page.locator('#notesCopy').click(); await page.waitForTimeout(200);
    if (!(await page.locator('#notesSaid').innerText())) note(mode + ': copy button gave no feedback');
    // reload keeps the view
    await page.evaluate(() => { location.hash = 'day-05'; }); await page.waitForTimeout(150); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(200);
    if (!/Cinematography II: light/.test(await page.locator('h1').innerText())) note(mode + ': reload lost the view');
    if (errs.length) note(mode + ': ' + errs.slice(0, 4).join(' | '));
    await ctx.close();
  }
  await browser.close(); console.log(JSON.stringify({ problems: problems.length })); process.exit(problems.length ? 1 : 0);
})();
