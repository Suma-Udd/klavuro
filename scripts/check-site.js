// Opens the website like a visitor would, on many screen sizes, and fails if something is broken.
// Run: node scripts/check-site.js site [older copy of site]
// BROWSER=webkit is what Safari and every browser on iPhones and iPads use, BROWSER=firefox is Firefox, Chrome is the default.
// With an older copy it also lists everything that looks different from it, so a side effect gets noticed.
const BROWSER = process.env.BROWSER || 'chromium';
const engine = require(process.env.PLAYWRIGHT || 'playwright-core')[BROWSER];
const http = require('http'), fs = require('fs'), path = require('path');

const [site = 'site', before] = process.argv.slice(2);
const SHOTS = process.env.SHOTS || 'shots';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const computer = (width, height) => ({ viewport: { width, height }, userAgent: WINDOWS });
/* Firefox can't pretend to be a phone, there the name of the device has to be enough */
const touch = (width, height) => ({ viewport: { width, height }, userAgent: IPHONE, hasTouch: true, ...(BROWSER !== 'firefox' && { isMobile: true }) });
const SIZES = {
  'big PC': computer(2552, 1295), 'laptop': computer(1366, 768), 'small window': computer(1000, 600),
  'tablet': touch(768, 1024), 'tablet sideways': touch(1180, 688), 'tablet split': touch(590, 688), 'phone sideways': touch(844, 330), 'phone': touch(390, 844), 'small phone': touch(320, 568),
};
const FILES = ['windows-x64-Setup.exe', 'mac-arm64.dmg', 'mac-x64.dmg', 'linux-x64.tar.gz'];

const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', mp4: 'video/mp4', mp3: 'audio/mpeg', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' };
const serve = dir => new Promise(done => {
  const root = path.resolve(dir);
  const server = http.createServer((ask, answer) => {
    let file = path.join(root, decodeURIComponent(ask.url.split('?')[0]));
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(root) || !fs.existsSync(file)) { answer.writeHead(404); return answer.end(); }
    const size = fs.statSync(file).size, part = /bytes=(\d+)-(\d*)/.exec(ask.headers.range || '');
    const from = part ? +part[1] : 0, to = part && part[2] ? +part[2] : size - 1;
    answer.writeHead(part ? 206 : 200, {
      'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': to - from + 1,
      ...(part && { 'content-range': `bytes ${from}-${to}/${size}` }),
    });
    fs.createReadStream(file, { start: from, end: to }).pipe(answer);
  }).listen(0, () => done({ address: `http://localhost:${server.address().port}/`, close: () => { server.closeAllConnections(); server.close(); } }));
});

async function visit(browser, address, size, problems) {
  const page = await (await browser.newContext(size)).newPage();
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('response', r => { if (r.url().startsWith(address) && r.status() >= 400) problems.push(`missing file: ${r.url().slice(address.length)}`); });
  /* nothing leaves this machine: the release list is made up and downloads go nowhere */
  await page.route(url => !url.href.startsWith(address), route => {
    const url = route.request().url();
    if (url.includes('api.github.com')) {
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { tag_name: 'v1.0.0', assets: FILES.map(f => ({ name: `Klavuro-1.0.0-${f}`, browser_download_url: `https://github.com/releases/download/v1.0.0/Klavuro-1.0.0-${f}` })) } });
    }
    return url.includes('/releases/download/') ? route.fulfill({ status: 204 }) : route.abort();
  });
  await page.goto(address);
  await page.waitForTimeout(1500);
  return page;
}

/* what each part of the page looks like, for comparing two versions */
const looks = page => page.evaluate(() => {
  const LOOK = ['display', 'position', 'visibility', 'overflow', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'whiteSpace', 'textAlign', 'color', 'backgroundColor', 'padding', 'margin'];
  const seen = {}, all = {};
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg') && el.tagName !== 'svg') continue;
    const words = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(' ').trim().slice(0, 40);
    let name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (words ? ` "${words}"` : ` in ${el.parentElement.tagName.toLowerCase()}`);
    seen[name] = (seen[name] || 0) + 1;
    if (seen[name] > 1) name += ` (${seen[name]})`;
    const style = getComputedStyle(el);
    all[name] = LOOK.map(k => style[k]);
  }
  return { LOOK, all };
});

/* everything a visitor has to be able to see and press */
const inspect = page => page.evaluate(async () => {
  const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
  const wide = document.documentElement.clientWidth;
  const name = el => `"${(el.textContent.trim() || el.getAttribute('aria-label') || el.tagName).replace(/\s+/g, ' ').slice(0, 50)}"`;
  if (document.documentElement.scrollWidth > wide + 1) bad.push(`the page scrolls sideways (${document.documentElement.scrollWidth} px on ${wide})`);

  const top = document.querySelector('.hero h1').parentElement;
  const middle = el => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return b.left + b.width / 2; };
  for (const el of top.children) if (Math.abs(middle(el) - wide / 2) > 12) bad.push(`${name(el)} isn't centered, it's ${Math.round(middle(el) - wide / 2)} px off`);
  const title = getComputedStyle(top.querySelector('h1')).fontFamily;
  for (const p of top.querySelectorAll('p')) if (getComputedStyle(p).fontFamily === title) bad.push(`${name(p)} is in the headline's font`);

  /* the big video at the top goes from edge to edge */
  for (const el of document.querySelectorAll('#stage, #stage video')) {
    const b = el.getBoundingClientRect();
    if (Math.abs(b.left) > 1 || Math.abs(b.right - wide) > 1) bad.push(`the top video doesn't fill the page (${Math.round(b.left)} to ${Math.round(b.right)} px on ${wide})`);
  }

  document.documentElement.style.scrollBehavior = 'auto';
  for (const el of document.querySelectorAll('nav a, nav a img, .hero h1, .hero h1 ~ p, .acts *, main h2, main .btn, main summary, main img, footer a')) {
    if (el.closest('svg') && el.tagName !== 'svg') continue;
    if (!el.checkVisibility()) continue; // not on this screen size at all
    const inside = el.closest('details');
    if (inside && !inside.open && el.tagName !== 'SUMMARY') continue;
    let why = '';
    /* parts may still be sliding in, so look again for a moment */
    for (let i = 0; i < 12; i++) {
      el.scrollIntoView({ block: 'center' });
      await wait(i ? 150 : 30);
      const b = el.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      why = !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) ? 'is there but nobody can see it'
        : b.left < -1 || b.right > wide + 1 ? 'sticks out of the screen'
        : !(hit && (hit === el || el.contains(hit) || hit.contains(el))) ? 'is covered by something'
        : el.tagName === 'IMG' && !el.naturalWidth ? 'is a picture that does not load' : '';
      if (!why) break;
    }
    if (why) bad.push(`${name(el)} ${why}`);
  }
  scrollTo(0, 0);
  return bad;
});

/* turning a phone or tablet: the video fills the page again, in the shape for it, and the look stays */
async function turn(page, size, problems) {
  const { width, height } = size.viewport, look = () => page.evaluate(() => `${document.documentElement.dataset.look} (${document.querySelector('.card.now b')?.textContent})`);
  const before = await look();
  await page.evaluate(() => document.querySelector('.cards').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(300);
  for (const [w, h] of [[height, width], [width, height]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(1500);
    const [left, right, wide] = await page.evaluate(() => { const b = document.querySelector('#stage').getBoundingClientRect(); return [b.left, b.right, document.documentElement.clientWidth]; });
    if (Math.abs(left) > 1 || Math.abs(right - wide) > 1) problems.push(`after turning it, the top video doesn't fill the page (${Math.round(left)} to ${Math.round(right)} px on ${wide})`);
    if (await look() !== before) problems.push(`turning it changed the look from ${before} to ${await look()}`);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
}

/* the note about the Windows warning */
async function note(page, problems) {
  await page.evaluate(() => document.querySelector('main [data-file^=windows]').click());
  try {
    await page.waitForSelector('#first[open]', { timeout: 4000 });
    for (const text of ['Click More info.', 'Then Run anyway.']) {
      await page.waitForFunction(t => [...document.querySelectorAll('#first [aria-hidden] .on')].some(s => s.textContent === t && s.checkVisibility({ checkVisibilityCSS: true })), text, { timeout: 9000 });
    }
    await page.locator('#first [data-shut]').click({ timeout: 3000 });
    await page.waitForSelector('#first', { state: 'hidden', timeout: 3000 });
  } catch (e) { problems.push(`the Windows note doesn't work: ${e.message.replace(/\x1b\[\d+m/g, '').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 14).join(' / ')}`); }
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await engine.launch(process.env.CHROME_CHANNEL && BROWSER === 'chromium' ? { channel: process.env.CHROME_CHANNEL } : {});
  const now = await serve(site), old = before && await serve(before);
  const out = [];
  let broken = 0;
  /* three at a time, more of them slow each other down until they look broken */
  const waiting = Object.entries(SIZES);
  const check = async ([label, size]) => {
    const problems = [], changes = new Map();
    const page = await visit(browser, now.address, size, problems);
    await page.screenshot({ path: path.join(SHOTS, `${label}.png`) });
    if (old) {
      const other = await visit(browser, old.address, size, []);
      const [a, b] = [await looks(other), await looks(page)];
      for (const key in b.all) if (a.all[key]) {
        const what = b.LOOK.filter((_, i) => a.all[key][i] !== b.all[key][i]);
        if (what.length) changes.set(key, what);
      }
      await other.context().close();
    }
    problems.push(...await inspect(page));
    if (size.hasTouch) await turn(page, size, problems);
    await note(page, problems);
    await page.context().close();
    broken += problems.length;
    out.push(`### ${problems.length ? '❌' : '✅'} ${label} (${size.viewport.width} × ${size.viewport.height})`, ...new Set(problems.map(p => `- ${p}`)));
    if (changes.size) out.push('', `Looks different than before (${changes.size}), fine if that was the plan:`, ...[...changes].slice(0, 30).map(([k, w]) => `- ${k}: ${w.join(', ')}`));
    out.push('');
  };
  await Promise.all([1, 2, 3].map(async () => { while (waiting.length) await check(waiting.shift()); }));
  await browser.close(); now.close(); old && old.close();
  const report = [broken ? '## The website is broken, it will not go online' : '## The website works', '', ...out].join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
  process.exitCode = broken ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
