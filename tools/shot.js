// Screenshot helper. Usage: node tools/shot.js <url> <outPrefix> [selector ...]
const { chromium, devices } = require('playwright');
(async () => {
  const [url, out, ...sels] = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const mode of ['desktop', 'phone']) {
    const ctx = await browser.newContext(mode === 'phone' ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push('pageerror ' + e.message));
    await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(300);
    if (!sels.length) await page.screenshot({ path: out + '-' + mode + '.png' });
    for (let i = 0; i < sels.length; i++) { const el = page.locator(sels[i]).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: out + '-' + mode + '-' + i + '.png' }); }
    if (errs.length) console.log(mode, 'ERRORS', errs);
    await ctx.close();
  }
  await browser.close();
})();
