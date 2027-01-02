/* The ten looks on phones and tablets: cards that drop in and that you swipe through.
   The browser scrolls them by itself, only the card in the middle plays, and the page turns into it. */
function deck({ made, look, calm, file, make, start, stop, tune, pick }) {
  const ALL = [
    ['default', 'Midnight', '#070911', '#48dea0', '600 21px "NF Display"'], ['paper', 'Paper', '#f0ebe0', '#342a26', '700 23px "NF Kalam"'],
    ['sunset', 'Sunset', '#140711', '#ff8c50', '600 21px "NF Display"'], ['watercolour', 'Watercolour', '#f6f1e8', '#3e383e', 'italic 400 25px "NF Serif"'],
    ['ocean', 'Ocean', '#020d18', '#46e4ff', '600 21px "NF Display"'], ['moonlit', 'Moonlit', '#161a30', '#f4ead2', 'italic 400 25px "NF Serif"'],
    ['riso', 'Riso print', '#f4eee1', '#224aa8', '600 22px "NF Fredoka"'], ['neon', 'Neon', '#090214', '#ff40c8', '600 21px "NF Display"'],
    ['washi', 'Journal', '#faf8f3', '#383234', '400 24px "NF Patrick"'], ['gold', 'Gold', '#0b0906', '#ffc85a', '600 21px "NF Display"'],
  ];
  const $ = s => document.querySelector(s), box = $('#deck'), second = $('#second');
  let at = ALL.findIndex(l => l[0] === look), on = -1, film = null, seen = false, wait = 0, tick = 0, byHand = false;

  box.append(second);
  second.lastElementChild.textContent = 'Swipe through them. This page turns into the one you stop on.';
  box.insertAdjacentHTML('beforeend', `<div class="cards" role="group" aria-label="The ten looks">${ALL.map(([id, name, paper, pen, font], i) =>
    `<button type="button" class="card" style="--paper:${paper};--pen:${pen};--d:${(.08 + Math.abs(i - at) * .1).toFixed(2)}s"><span><b style='font:${font},sans-serif'>${name}</b><img src="img/${made}/first-${id}-tall.jpg" width="720" height="1080" loading="lazy" decoding="async" alt=""></span></button>`).join('')}</div>
    <div class="dots" aria-hidden="true">${ALL.map(([, , paper, pen], i) => `<button type="button" tabindex="-1"><i style="--paper:${paper};--pen:${pen}"></i></button>`).join('')}</div>`);
  const row = $('.cards'), cards = [...row.children], dots = [...$('.dots').children];

  const pace = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const to = (i, smooth = true) => row.scrollTo({ left: i * pace(), behavior: smooth && !calm ? 'smooth' : 'instant' });
  function mark(i) {
    cards[at].classList.remove('now'); dots[at].classList.remove('now');
    at = i;
    cards[i].classList.add('now'); dots[i].classList.add('now');
    cards.forEach((c, k) => c.setAttribute('aria-pressed', k === i));
  }
  /* one video at a time: the old one gives its decoder back */
  function drop() {
    if (!film) return;
    const old = film; film = null;
    stop(old); old.remove(); old.removeAttribute('src'); old.load();
  }
  function settle() {
    if (on === at && film) return seen && start(film);
    const fresh = on !== at;
    on = at;
    drop();
    if (!calm && seen) {
      const v = film = make(file(ALL[at][0], 'tall'));
      v.addEventListener('loadedmetadata', () => { if (!tune.paused) v.currentTime = tune.currentTime; }, { once: true });
      v.addEventListener('playing', () => v.classList.add('on'), { once: true });
      cards[at].firstElementChild.append(v);
      start(v);
    }
    if (fresh && ALL[at][0] !== look) pick(look = ALL[at][0]);
  }
  const nearest = () => Math.max(0, Math.min(9, Math.round(row.scrollLeft / pace())));
  /* turning the device makes the browser scroll by itself, some time later too. That's no swipe: the same card stays */
  const rest = () => { if (byHand) settle(); else if (nearest() !== at) to(at, false); };
  const soon = () => { clearTimeout(wait); wait = setTimeout(rest, 130); };
  const turned = () => { byHand = false; to(at, false); soon(); };
  for (const how of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin']) row.addEventListener(how, () => { byHand = true; }, { passive: true });
  row.addEventListener('scroll', () => {
    soon();
    tick ||= requestAnimationFrame(() => {
      tick = 0;
      if (byHand && nearest() !== at) mark(nearest());
    });
  }, { passive: true });
  [cards, dots].forEach(set => set.forEach((b, i) => b.addEventListener('click', () => { byHand = true; to(i); })));

  return {
    now: () => null,
    hides: () => false,
    load() {},
    start() {
      mark(at);
      to(at, false);
      new ResizeObserver(turned).observe(row);
      new IntersectionObserver(([e], o) => { if (e.isIntersecting) { box.classList.add('in'); second.classList.add('in'); o.disconnect(); } }, { threshold: .15 }).observe(row);
      new IntersectionObserver(([e]) => {
        seen = e.intersectionRatio > .45;
        if (seen) settle(); else if (film) stop(film);
      }, { threshold: [0, .45, .46] }).observe(row);
      setInterval(() => { if (film && seen && !tune.paused) follow(film, tune.currentTime); }, 400);
    },
  };
}
