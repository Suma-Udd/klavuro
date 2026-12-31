/* nudge a video towards a time without a visible jump */
function follow(v, t) {
  if (v.readyState < 3 || v.seeking) return;
  const len = v.duration;
  let off = t - v.currentTime;
  off -= Math.round(off / len) * len;
  if (Math.abs(off) > .3) { v.currentTime = t % len; v.playbackRate = 1; }
  else v.playbackRate = Math.abs(off) > .04 ? 1 + Math.sign(off) * .06 : 1;
}

{
const $ = s => document.querySelector(s), root = document.documentElement;
const MADE = 'v8'; // folder of the current renders, a new name so nobody sees old ones from their cache
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = root.classList.contains('touch');
const tall = matchMedia('(max-width: 640px)'), upright = matchMedia('(orientation: portrait)');
const shapeNow = () => tall.matches ? 'tall' : touch && upright.matches ? 'mid' : 'wide';
const tune = $('#tune'), stage = $('#stage'), sound = $('#sound');
let look = 'moonlit', main = null, topSeen = true, topNear = true, stale = false;

/* ---- the top video ---- */
const make = src => {
  const v = document.createElement('video');
  v.muted = v.playsInline = v.loop = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.preload = 'auto';
  v.src = src;
  return v;
};
const file = (id, shape) => `video/${MADE}/${id}-${shape}.mp4`;
const moving = () => !calm || !tune.paused;
const start = v => { if (moving()) { v.dataset.run = ''; v.play().catch(() => {}); } };
const stop = v => { delete v.dataset.run; v.pause(); };

/* the new look fades in at the same beat, then the old one goes */
function show(given) {
  const old = main, shape = shapeNow(), v = given || make(file(look, shape));
  if (!given) v.poster = `img/${MADE}/first-${look}-${shape}.jpg`;
  main = v;
  stage.append(v);
  const now = () => !tune.paused ? tune.currentTime : ten.now() ?? (old ? old.currentTime : 0);
  if (given) start(v);
  else v.addEventListener('loadedmetadata', () => { if (now()) v.currentTime = now(); if (topSeen) start(v); }, { once: true });
  const ready = () => {
    if (main !== v) return v.remove();
    v.classList.add('on');
    for (const o of [...stage.children]) if (o !== v) setTimeout(() => o.remove(), 700);
  };
  if (old && v.readyState < 3) v.addEventListener('canplay', ready, { once: true }); else ready();
}
tall.addEventListener('change', () => show());
if (touch) upright.addEventListener('change', () => { if (!tall.matches) show(); });
/* phones that save power only let videos start after a touch */
if (touch && !calm) addEventListener('touchend', () => { for (const v of document.querySelectorAll('video[data-run]')) if (v.paused) v.play().catch(() => {}); }, { passive: true });

/* ---- looks: looks.js or deck.js shows the ten of them and says which one was picked ---- */
const ten = (touch ? deck : tenLooks)({
  made: MADE, look, calm, tall, file, make, start, stop, tune,
  time: hidden => !tune.paused ? tune.currentTime : hidden || !main || main.readyState < 3 || main.paused ? null : main.currentTime,
  covered(yes, t) {
    if (yes) return main.pause();
    if (main.readyState && Math.abs(main.currentTime - t) > .06) main.currentTime = t;
    start(main);
  },
  pick(id, video) {
    look = id;
    root.dataset.look = look;
    $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (touch && !topNear) stale = true; else show(video);
    if (scanVideo && (seen || !touch)) loadScan(); else scanVideo = null;
  },
});

/* ---- sound: one piano track, the picture follows it ---- */
const label = on => {
  sound.setAttribute('aria-pressed', on);
  sound.lastElementChild.textContent = on ? 'Turn sound off' : 'Play with sound';
};
sound.addEventListener('click', async () => {
  if (!tune.paused) { tune.pause(); if (calm) main.pause(); return label(false); }
  try {
    tune.currentTime = 0;
    await tune.play();
    main.currentTime = tune.currentTime;
    start(main);
    label(true);
  } catch { label(false); }
});
setInterval(() => { if (!tune.paused && main && !main.paused) follow(main, tune.currentTime); }, 400);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (!tune.paused) { tune.pause(); label(false); } }
  else if (main && topSeen && !ten.hides()) start(main);
});

/* ---- dots and picture ---- */
const scan = $('#scan'), line = $('#line');
let scanVideo = null, seen = false, touched = calm;
function loadScan() {
  const v = make(file(look, 'tall'));
  v.poster = `img/${MADE}/first-${look}-tall.jpg`;
  $('.scan-pic').replaceChildren(v);
  scanVideo = v;
  if (seen && !calm) start(v);
}
line.addEventListener('input', () => { touched = true; scan.style.setProperty('--y', line.value + '%'); });
/* a tap anywhere puts the line there, a range input alone only reads sideways */
const drag = e => {
  const r = scan.getBoundingClientRect();
  touched = true;
  line.value = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
  scan.style.setProperty('--y', line.value + '%');
};
line.addEventListener('pointerdown', e => {
  const near = Math.abs(e.clientY - $('.scan-line').getBoundingClientRect().top) < 40;
  if (e.pointerType === 'touch' && !near) return;
  e.preventDefault(); line.focus({ preventScroll: true }); line.setPointerCapture(e.pointerId); drag(e);
});
line.addEventListener('pointermove', e => { if (line.hasPointerCapture(e.pointerId)) drag(e); });
line.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientY - $('.scan-line').getBoundingClientRect().top) < 60) e.preventDefault(); }, { passive: false });
const drift = t => {
  if (!seen || touched) return;
  const y = 48 + 26 * Math.sin(t / 2600);
  line.value = y;
  scan.style.setProperty('--y', y + '%');
  requestAnimationFrame(drift);
};
new IntersectionObserver(([e]) => {
  seen = e.isIntersecting;
  if (seen && !scanVideo) loadScan();
  if (!scanVideo) return;
  if (seen && !calm) { start(scanVideo); requestAnimationFrame(drift); }
  else stop(scanVideo);
}, { rootMargin: touch ? '60px' : '200px' }).observe(scan);

/* no point playing the top video while it's out of sight, unless you hear it */
new IntersectionObserver(([e]) => {
  topSeen = touch ? e.intersectionRatio > .2 : e.isIntersecting;
  if (!main) return;
  if (topSeen) { if (!ten.hides()) start(main); } else if (touch || tune.paused) stop(main);
}, { threshold: touch ? [0, .2, .21] : 0 }).observe(stage);
/* a look picked further down only loads up here once you come back */
if (touch) new IntersectionObserver(([e]) => { topNear = e.isIntersecting; if (topNear && stale) { stale = false; stage.replaceChildren(); main = null; show(); } }, { rootMargin: '300px 0px 0px' }).observe(stage);

show();
ten.start();
/* the ten looks load once the top video has enough to keep going */
if (calm) addEventListener('load', ten.load, { once: true });
else main.addEventListener('canplaythrough', ten.load, { once: true });

/* ---- shapes: the frame turns into the next shape, the song goes on at the same second ---- */
{
  const box = $('.morph'), frame = $('.frame'), tabs = $('.tabs'), all = [...tabs.children], films = {};
  const size = { wide: [16, 9], phone: [9, 16], square: [1, 1] };
  let at = -1, near = false;
  const film = i => { const s = all[i].dataset.shape; return films[s] ??= Object.assign(make(`video/${MADE}/shape-${s}.mp4`), { poster: `img/${MADE}/shape-${s}.jpg` }); };
  const fit = () => {
    const [w, h] = size[all[at].dataset.shape], k = Math.min(box.clientWidth / w, box.clientHeight / h);
    frame.style.width = w * k + 'px'; frame.style.height = h * k + 'px';
  };
  const go = i => {
    if (i === at) return;
    const old = at < 0 ? null : film(at), v = film(i);
    all[at]?.classList.remove('now'); all[at]?.setAttribute('aria-pressed', false);
    at = i;
    all[i].classList.add('now'); all[i].setAttribute('aria-pressed', true);
    fit();
    frame.append(v);
    const sync = () => { if (old && v.readyState) v.currentTime = old.currentTime; if (near) start(v); };
    if (v.readyState) sync(); else v.addEventListener('loadedmetadata', sync, { once: true });
    const ready = () => { if (at !== i) return; v.classList.add('on'); if (old) { old.classList.remove('on'); stop(old); } };
    if (!old || v.readyState > 2) ready(); else v.addEventListener('canplay', ready, { once: true });
  };
  all.forEach((b, i) => b.addEventListener('click', () => go(i)));
  if (!calm) tabs.addEventListener('animationend', () => go((at + 1) % 3));
  new ResizeObserver(() => { if (at >= 0) { frame.style.transition = 'none'; fit(); frame.offsetWidth; frame.style.transition = ''; } }).observe(box);
  new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near && at < 0) go(0);
    if (at < 0) return;
    if (near) start(film(at)); else stop(film(at));
    tabs.classList.toggle('go', near && !calm);
  }, { rootMargin: '-10% 0px' }).observe(box);
}

/* ---- the app: a film of the window, the three steps follow it ---- */
{
  const box = $('#film'), steps = [...document.querySelectorAll('#steps button')], small = matchMedia('(max-width: 699px)');
  const CUES = [0, 7.2, 15.2]; // where each step starts, in seconds
  let v = null, near = false, loop = 0;
  const load = () => {
    const name = small.matches ? 'window-tall' : 'window-wide';
    v = Object.assign(make(`video/${MADE}/${name}.mp4`), { poster: `img/${MADE}/${name}.jpg` });
    box.replaceChildren(v);
    if (near) start(v);
  };
  const tell = () => {
    const t = v.currentTime, len = v.duration || 22;
    steps.forEach((b, i) => {
      const f = Math.max(0, Math.min(1, (t - CUES[i]) / ((CUES[i + 1] ?? len) - CUES[i])));
      b.style.setProperty('--done', f.toFixed(3));
      b.classList.toggle('now', f > 0 && f < 1);
    });
    if (near && !calm) loop = requestAnimationFrame(tell);
  };
  steps.forEach((b, i) => b.addEventListener('click', () => { if (!v) load(); v.currentTime = CUES[i] + .05; if (calm) v.addEventListener('seeked', tell, { once: true }); }));
  small.addEventListener('change', () => { if (v) load(); });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !v) load(); }, { rootMargin: '500px' }).observe(box);
  new IntersectionObserver(([e]) => {
    near = e.isIntersecting; cancelAnimationFrame(loop);
    if (!v) load();
    if (near) { start(v); tell(); } else stop(v);
  }).observe(box);
}

/* ---- the right download ---- */
const get = $('#get'), ua = navigator.userAgent;
const phone = /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
if (phone) {
  get.textContent = 'Send to my computer';
  get.href = '#download';
  $('#fine').textContent = 'Klavuro is a free app for Windows, Mac and Linux.';
  /* the browser inside Instagram and TikTok often can't share or copy, so there's always the address to read */
  const say = text => { $('#fine').textContent = text; };
  get.addEventListener('click', async e => {
    e.preventDefault();
    const url = 'https://klavuro.online/';
    if (navigator.share) {
      try { return await navigator.share({ title: 'Klavuro', url }); } catch (err) { if (err.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); say('Link copied. Open it on your computer.'); }
    catch { say('Open klavuro.online on your computer.'); }
  });
} else if (/Windows/.test(ua)) { get.textContent = 'Download for Windows'; get.dataset.file = 'windows-x64-Setup.exe'; }
else if (/Macintosh/.test(ua)) { get.textContent = 'Download for Mac'; get.href = '#download'; }
else if (/Linux/.test(ua)) { get.textContent = 'Download for Linux'; get.dataset.file = 'linux-x64.tar.gz'; }

/* ---- counting visits and download clicks with GoatCounter: no cookies, nothing that follows anyone ---- */
{
  const COUNTER = 'https://klavuro.goatcounter.com/count';
  /* klavuro.online/#dontcount leaves your own browser out, #count brings it back */
  let mine = false;
  try {
    if (location.hash === '#dontcount') localStorage.setItem('dontcount', '1');
    if (location.hash === '#count') localStorage.removeItem('dontcount');
    mine = !!localStorage.getItem('dontcount');
  } catch {}
  /* the browsers inside these apps often don't say where the visitor came from */
  const inApp = /Instagram/.test(ua) ? 'Instagram' : /musical_ly|Bytedance|TikTok/i.test(ua) ? 'TikTok' : '';
  const count = (path, title, event) => {
    if (mine || location.hostname !== 'klavuro.online') return;
    const data = new URLSearchParams({ p: path, t: title, r: document.referrer || inApp, s: screen.width, b: navigator.webdriver ? 153 : 0, q: location.search, rnd: Math.random().toString(36).slice(2, 7) });
    if (event) data.set('e', 'true');
    try { navigator.sendBeacon(`${COUNTER}?${data}`); } catch {}
  };
  const visit = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', visit); count('/', 'Klavuro'); } };
  document.addEventListener('visibilitychange', visit);
  visit();
  const NAMES = { 'windows-x64-Setup.exe': 'Windows', 'mac-arm64.dmg': 'Mac (Apple chip)', 'mac-x64.dmg': 'Mac (Intel)', 'linux-x64.tar.gz': 'Linux' };
  const press = e => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const name = NAMES[e.target.closest('[data-file]')?.dataset.file];
    if (name) count(`download ${name}`, `Download for ${name}`, true);
    else if (phone && e.target.closest('#get')) count('send to my computer', 'Send to my computer', true);
  };
  addEventListener('click', press);
  addEventListener('auxclick', press);
}

/* ---- support: a small button at the top, and a thank you card once a download really starts ---- */
const SUPPORT = 'https://ko-fi.com/sumayer'; // address of the donation page, nothing shows while it's empty
const thanks = $('#thanks');
let thank = () => {};
if (SUPPORT) {
  for (const a of document.querySelectorAll('[data-give]')) { a.href = SUPPORT; a.hidden = false; }
  let asked = false;
  thank = () => {
    if (asked) return;
    asked = true;
    thanks.hidden = false; thanks.offsetWidth; thanks.classList.add('on');
  };
  const away = () => { thanks.classList.remove('on'); setTimeout(() => { thanks.hidden = true; }, calm ? 0 : 400); };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-file]');
    /* only for the file itself, the release page is somewhere else */
    if (a && !a.dataset.file.startsWith('windows') && a.href.includes('/releases/download/')) setTimeout(thank, 900);
  });
  thanks.addEventListener('click', e => { if (e.target.closest('a,button')) away(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && asked) away(); });
}

/* ---- Windows: what to click when it doesn't know the app, shown as soon as the download starts ---- */
{
  const box = $('#first'), scene = box.querySelector('.scene'), lines = box.querySelectorAll('.steps span');
  /* one moment after the other: name, how long it stays, which line, where the mouse goes */
  const PLAY = [
    ['file', 1700, 0, 'img'], ['file tap', 260, 0, 'img'],
    ['ask', 2100, 1, 'u'], ['ask tap', 260, 1, 'u'],
    ['more', 1900, 2, '.run'], ['more tap', 300, 2, '.run'],
    ['done', 2600, 3, '.run'],
  ];
  let timer = 0, started = false;
  const line = n => lines.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('gone', i === (n + 3) % 4); });
  const at = k => {
    const [name, stay, n, spot] = PLAY[k];
    let el = scene.querySelector(spot), x = el.offsetWidth * .62, y = el.offsetHeight * .6;
    for (; el && el !== scene; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
    scene.style.setProperty('--x', x + 'px');
    scene.style.setProperty('--y', y + 'px');
    scene.dataset.at = name;
    line(n);
    timer = setTimeout(at, stay, (k + 1) % PLAY.length);
  };
  const open = loading => {
    if (box.open) return;
    started = loading;
    scene.dataset.at = 'in';
    lines.forEach(s => { s.className = ''; });
    box.classList.remove('bye');
    box.showModal();
    if (calm) { scene.dataset.at = 'more'; lines[1].classList.add('on'); lines[2].classList.add('on'); } else timer = setTimeout(at, 950, 0);
  };
  const shut = () => {
    if (!box.open || box.classList.contains('bye')) return;
    clearTimeout(timer);
    box.classList.add('bye');
    setTimeout(() => { box.close(); if (started) setTimeout(thank, 500); }, calm ? 0 : 380);
  };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-first]')) return open(false);
    const a = e.target.closest('[data-file^=windows]');
    if (a && a.href.includes('/releases/download/')) setTimeout(open, 500, true);
  });
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-shut]')) shut(); });
  box.addEventListener('cancel', e => { e.preventDefault(); shut(); });
}

/* ---- questions: one open at a time, and they slide ---- */
const asks = [...document.querySelectorAll('.ask details')];
const slide = (d, open) => {
  if (open === (d.open && !d.classList.contains('shut'))) return;
  const from = d.offsetHeight;
  d.getAnimations().forEach(a => a.cancel());
  d.classList.toggle('shut', !open);
  if (open) d.open = true;
  const to = open ? d.offsetHeight : d.firstElementChild.offsetHeight + 1;
  const done = () => { if (!open) { d.open = false; d.classList.remove('shut'); } };
  if (calm) return done();
  d.animate({ height: [from + 'px', to + 'px'], overflow: ['clip', 'clip'] }, { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }).onfinish = done;
};
for (const d of asks) d.firstElementChild.addEventListener('click', e => {
  e.preventDefault();
  const open = !d.open || d.classList.contains('shut');
  for (const o of asks) slide(o, o === d && open);
});

/* straight to the file when GitHub answers, otherwise the links open the release page */
fetch('https://api.github.com/repos/Suma-Udd/klavuro/releases/latest').then(r => r.ok ? r.json() : Promise.reject()).then(rel => {
  for (const a of document.querySelectorAll('[data-file]')) {
    const f = rel.assets.find(x => x.name.endsWith(a.dataset.file));
    if (f) a.href = f.browser_download_url;
  }
  $('#ver').append(` Newest version: ${rel.tag_name.replace(/^v/, '')}.`);
}).catch(() => {});
}
