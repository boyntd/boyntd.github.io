/* Yan Wang — personal site behaviour. No dependencies. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'ryan778170@gmail.com';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- language: English unless the visitor picked Chinese ---------- */
  let lang = store.get('lang') === 'zh' ? 'zh' : 'en';
  const i18n = $$('[data-zh]');
  i18n.forEach(el => { el.dataset.en = el.innerHTML; });
  const T = (en, zh) => (lang === 'zh' ? zh : en);
  function applyLang() {
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    i18n.forEach(el => { el.innerHTML = lang === 'zh' ? el.dataset.zh : el.dataset.en; });
    themeLabel();
    $$('.js-zoom').forEach(b => b.setAttribute('aria-label', lang === 'zh' ? b.dataset.zhLabel : 'Enlarge the method diagram'));
    $$('.js-more').forEach(b => { if (b.getAttribute('aria-expanded') === 'true') b.textContent = T('Fewer news', '收起'); });
  }
  function toggleLang() {
    // keep the reading position: remember the block at the top of the screen and put it back there
    const blocks = $$('header.hero, section, .feat, .item, .list li');
    let anchor = null, off = 0;
    for (const el of blocks) { const t = el.getBoundingClientRect().top; if (t <= 60) { anchor = el; off = t; } }
    lang = lang === 'zh' ? 'en' : 'zh'; store.set('lang', lang); applyLang();
    if (anchor && scrollY > 0) scrollBy({ top: anchor.getBoundingClientRect().top - off, behavior: 'instant' });
  }
  $$('.js-lang').forEach(b => b.addEventListener('click', toggleLang));

  /* ---------- theme: system on first visit, then the visitor's choice ---------- */
  function themeLabel() {
    const dark = root.classList.contains('dark');
    $$('.js-theme').forEach(b => b.setAttribute('aria-label', dark ? T('Switch to light theme', '切换到浅色') : T('Switch to dark theme', '切换到深色')));
  }
  function toggleTheme() {
    root.classList.toggle('dark');
    store.set('theme', root.classList.contains('dark') ? 'dark' : 'light');
    themeLabel();
  }
  $$('.js-theme').forEach(b => b.addEventListener('click', toggleTheme));
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
    if (!store.get('theme')) { root.classList.toggle('dark', e.matches); themeLabel(); }
  });

  /* ---------- toast + copy ---------- */
  const toastEl = $('#toast'); let tt;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 1700); }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch (e) { if (text === EMAIL) location.href = 'mailto:' + EMAIL; else toast(T('Copy failed', '复制失败')); }
  }
  const copyEmail = () => copy(EMAIL, T('Email copied: ' + EMAIL, '邮箱已复制：' + EMAIL));
  $$('.js-copy').forEach(b => b.addEventListener('click', copyEmail));
  $$('.js-bib').forEach(b => b.addEventListener('click', () => copy($('#' + b.dataset.bib).textContent.trim(), T('BibTeX copied', 'BibTeX 已复制'))));

  /* ---------- name: letters stretch toward the pointer, kept inside the name column ---------- */
  const name = $('.name'), left = $('.left');
  const letters = [];
  $$('.name .line').forEach(l => {
    const t = l.textContent; l.textContent = '';
    [...t].forEach(ch => { const s = document.createElement('span'); s.textContent = ch; l.appendChild(s); letters.push({ el: s, cur: 75, tgt: 75 }); });
  });
  const MAX = 125, REST = 75;
  let px = null, py = null, ticking = false, amp = 1;
  function aim() {
    letters.forEach(o => {
      if (px === null) { o.tgt = REST; return; }
      const r = o.el.getBoundingClientRect();
      const d = Math.hypot(px - (r.left + r.width / 2), (py - (r.top + r.height / 2)) * 1.4);
      const k = Math.max(0, 1 - d / (innerWidth * 0.3));
      o.tgt = REST + (MAX - REST) * k * k * amp;
    });
  }
  function tick() {
    let moving = false;
    letters.forEach(o => {
      o.cur += (o.tgt - o.cur) * 0.14;
      if (Math.abs(o.tgt - o.cur) > 0.2) moving = true;
      o.el.style.fontVariationSettings = `"wdth" ${o.cur.toFixed(1)}`;
    });
    // never wider than the column: damp the stretch if a line would overflow
    const avail = left.clientWidth;
    const widest = Math.max(...$$('.name .line').map(l => l.scrollWidth));
    if (widest > avail - 2) { amp = Math.max(0.2, amp * 0.85); aim(); moving = true; }
    else if (amp < 1) amp = Math.min(1, amp + 0.02);
    if (moving) requestAnimationFrame(tick); else ticking = false;
  }
  const kick = () => { aim(); if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  if (!reduce) {
    name.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; kick(); });
    name.addEventListener('pointerleave', () => { px = null; kick(); });
    name.addEventListener('touchmove', e => { const t = e.touches[0]; px = t.clientX; py = t.clientY; kick(); }, { passive: true });
    name.addEventListener('touchend', () => { px = null; kick(); });
  }

  /* ---------- expandable rows; #p-xxx links open their row ---------- */
  const setOpen = (btn, open) => btn.setAttribute('aria-expanded', String(open));
  $$('.acc-btn').forEach(b => b.addEventListener('click', () => setOpen(b, b.getAttribute('aria-expanded') !== 'true')));
  function openFromHash() {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    const b = el && el.querySelector('.acc-btn'); if (b) setOpen(b, true);
  }
  addEventListener('hashchange', openFromHash); openFromHash();

  /* ---------- news: first three, the rest on request ---------- */
  $$('.js-more').forEach(b => b.addEventListener('click', () => {
    const list = b.previousElementSibling, open = !list.classList.contains('all');
    list.classList.toggle('all', open); b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? T('Fewer news', '收起') : (lang === 'zh' ? b.dataset.zh : b.dataset.en);
  }));

  /* ---------- experience filter ---------- */
  const chips = $$('.chips button'), recs = $$('.rec li');
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    recs.forEach(r => r.classList.toggle('hide', c.dataset.f !== 'all' && r.dataset.t !== c.dataset.f));
  }));

  /* ---------- method diagram: tap to enlarge; focus returns to it on close ---------- */
  const zoom = $('#zoom');
  const closeZoom = () => { if (zoom.close) zoom.close(); else zoom.removeAttribute('open'); };
  $$('.js-zoom').forEach(b => b.addEventListener('click', () => {
    const body = zoom.querySelector('.zoom-body'); body.innerHTML = '';
    const svg = b.querySelector('svg').cloneNode(true); svg.removeAttribute('aria-labelledby');
    svg.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    body.appendChild(svg);
    if (zoom.showModal) zoom.showModal(); else zoom.setAttribute('open', '');
  }));
  zoom.querySelector('[data-close]').addEventListener('click', closeZoom);
  zoom.addEventListener('click', e => { if (e.target === zoom) closeZoom(); });

  /* ---------- shortcuts ---------- */
  const help = $('#help');
  const openHelp = () => { if (help.open) return; if (help.showModal) help.showModal(); else help.setAttribute('open', ''); };
  const closeHelp = () => { if (help.close) help.close(); else help.removeAttribute('open'); };
  $$('.js-help').forEach(b => b.addEventListener('click', openHelp));
  help.querySelector('[data-close]').addEventListener('click', closeHelp);
  help.addEventListener('click', e => { if (e.target === help) closeHelp(); });
  const go = id => document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (zoom.open || (help.open && e.key !== '?')) return;
    switch (e.key.toLowerCase()) {
      case 'r': go('research'); break;
      case 'n': go('news'); break;
      case 'c': go('experience'); break;
      case 't': scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); break;
      case 'e': copyEmail(); break;
      case 'i': toggleTheme(); break;
      case 'l': toggleLang(); break;
      case '?': help.open ? closeHelp() : openHelp(); break;
      default: return;
    }
    e.preventDefault();
  });

  applyLang();
})();
