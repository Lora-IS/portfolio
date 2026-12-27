/* Routing, circular navigation, home visual, certificates, contact form.
   No dependencies and no build step. */
(function () {
  'use strict';
  const doc = document, root = doc.documentElement, $ = s => doc.querySelector(s), $$ = s => [...doc.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:900px)'), phone = matchMedia('(max-width:600px)');
  const ar = () => root.lang === 'ar', tr = (e, a) => ar() ? a : e;
  const views = new Map($$('.view').map(v => [v.dataset.view, v])), order = [...views.keys()];
  const orbit = $('#orbit'), items = $$('#orbit li'), ring = $('#ring'), core = $('#core'), fab = $('#fab'), scrim = $('#scrim');
  const SEC = items.map(li => li.firstElementChild.dataset.nav);
  let current = null, linked = false, origin = null, running = [];

  /* ── Routes: #/  #/about  #/projects  #/projects/stc-tv … ───── */
  const old = { hero: 'home', insights: 'about', skills: 'about', work: 'projects' };
  function parse() {
    const r = decodeURIComponent(location.hash.replace(/^#\/?/, '').replace(/\/$/, '')).replace(/^work\//, 'projects/');
    return !r ? 'home' : views.has(r) ? r : old[r] || (views.has(r.split('/')[0]) ? r.split('/')[0] : 'home');
  }
  const section = k => k.split('/')[0];

  /* ── Charts are drawn when their page opens ─────────────────── */
  function paint(view) {
    view.querySelectorAll('[data-viz]').forEach(el => { if (el.dataset.done !== root.lang) { el.dataset.done = root.lang; el.replaceChildren(); window.VIZ[el.dataset.viz](el); } });
  }

  function mark(key) {
    const s = section(key), v = views.get(key), i = SEC.indexOf(s);
    items.forEach(li => { const a = li.firstElementChild; a.dataset.nav === s ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    const me = tr('Lura Naser Al Mehthel', 'لورا ناصر آل مهذل');
    doc.title = key === 'home' ? me + ' | ' + tr('Data, BI and applied AI', 'البيانات وذكاء الأعمال والذكاء الاصطناعي') : v.dataset[ar() ? 'titleAr' : 'titleEn'] + ' | ' + me;
    $('#fabNo').textContent = '0' + (i + 1); $('#fabLab').textContent = items[i].querySelector(`[lang=${root.lang}]`).textContent;
    fab.setAttribute('aria-label', tr('Open navigation, now on ', 'افتح التنقل، أنت الآن في ') + $('#fabLab').textContent);
  }

  /* The page opens as a circle from the node you chose, and going back closes it into one */
  function go(key, back) {
    if (key === current) return;
    running.forEach(a => a.finish()); running = [];
    const from = views.get(current), to = views.get(key), was = current;
    from._y = from.scrollTop; current = key;
    to.hidden = false; to.scrollTop = back ? to._y || 0 : 0;
    const p = origin || centre(section(key === 'home' || back ? was : key)); origin = null;
    mark(key); paint(to); place(); settle(); if (key === 'home') dots.reset(); root.dataset.at = section(key); dots.wake();
    orbit.classList.add('moving'); clearTimeout(go.t); go.t = setTimeout(() => orbit.classList.remove('moving'), 620);
    const done = () => { views.forEach((v, k) => { if (k !== current) v.hidden = true; v.style.zIndex = ''; }); if (!back) to.querySelector('h1').focus({ preventScroll: true }); };
    if (calm.matches || !to.animate) return done();
    const R = Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y)), c = r => `circle(${r}px at ${p.x}px ${p.y}px)`, o = { duration: 560, easing: 'cubic-bezier(.5,.05,.15,1)', fill: 'both' };
    from.style.zIndex = back ? 2 : 1; to.style.zIndex = back ? 1 : 2;
    const main = back ? from.animate([{ clipPath: c(R) }, { clipPath: c(0) }], o) : to.animate([{ clipPath: c(0) }, { clipPath: c(R) }], o);
    const inner = to.firstElementChild.animate([{ opacity: 0, transform: `scale(${back ? 1.03 : .96})` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: back ? 0 : 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    const outer = from.firstElementChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: back ? 420 : 260, fill: 'forwards' });
    const pu = $('#pulse'); const px = r => ({ width: 2 * r + 'px', height: 2 * r + 'px', transform: `translate(${p.x - r}px,${p.y - r}px)` });
    const pulse = pu.animate(back ? [{ ...px(R), opacity: 0 }, { ...px(30), opacity: .9 }] : [{ ...px(26), opacity: .9 }, { ...px(R), opacity: 0 }], { ...o, fill: 'none' });
    running = [main, inner, outer, pulse];
    main.finished.then(() => { if (running[0] !== main) return; running = []; main.cancel(); outer.cancel(); done(); }, () => {});
    if (running[0] === main) main.onfinish = null;
  }
  /* On phones the control shrinks to one circle as soon as you start reading */
  const settle = () => root.classList.toggle('reading', views.get(current).scrollTop > 24);
  views.forEach(v => v.addEventListener('scroll', () => { if (v === views.get(current)) settle(); }, { passive: true }));
  const centre = s => { const li = items[Math.max(0, SEC.indexOf(s))], r = (small.matches ? fab : li.firstElementChild).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  doc.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href'), r = a.getBoundingClientRect();
    origin = e.detail ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    if (orbit.contains(a)) origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    /* On a phone the dots take the shape of the page you tapped, then it opens */
    if (open && current === 'home' && orbit.contains(a) && a.dataset.nav !== 'home' && !calm.matches) {
      const o = origin; e.preventDefault(); origin = null; pick(a); clearTimeout(pick.t);
      pick.t = setTimeout(() => { origin = o; linked = true; fan(false); location.hash = href; }, 720);
      return;
    }
    linked = true; fan(false);
    if ((location.hash || '#/') === href) { linked = false; origin = null; views.get(current).scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); }
  });
  addEventListener('hashchange', () => { const b = !linked; linked = false; if (b) origin = null; fan(false); const k = parse(); go(k, b && order.indexOf(k) <= order.indexOf(current)); });

  /* ── Where the circles sit ──────────────────────────────────── */
  let open = false, geo = { x: 0, y: 0, r: 0 };
  function place(now) {
    const W = innerWidth, Hh = innerHeight, f = ar() ? -1 : 1, home = current === 'home' && !small.matches;
    let cx, cy, r, at;
    if (small.matches) { cx = W / 2; cy = Hh - 92; r = open ? Math.min(W / 2 - 46, 190) : 0; at = i => (180 + i * 36) * Math.PI / 180; if (ar()) at = i => (-i * 36) * Math.PI / 180; }
    else if (home) { const b = core.getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2; r = Math.min(b.width / 2 - 84, b.height / 2 - 76, 350); at = i => (i * 60 - 90) * f * Math.PI / 180 + (f < 0 ? Math.PI : 0); }
    else { r = 900; const step = Math.min(5.3, (Hh - 150) / 5 / r * 57.3); cy = Hh / 2; cx = f > 0 ? 64 - r : W - 64 + r; at = i => { const a = (i - 2.5) * step * Math.PI / 180; return f > 0 ? a : Math.PI - a; }; }
    orbit.classList.toggle('instant', !!now); orbit.classList.toggle('dock', !home && !small.matches); orbit.classList.toggle('full', home);
    items.forEach((li, i) => { const a = at(i); li.style.transform = `translate(${(cx + r * Math.cos(a)).toFixed(1)}px,${(cy + r * Math.sin(a)).toFixed(1)}px)`; });
    Object.assign(ring.style, { width: 2 * r + 'px', height: 2 * r + 'px', transform: `translate(${cx - r}px,${cy - r}px)` });
    if (home) geo = { x: cx, y: cy, r };
    if (now) requestAnimationFrame(() => requestAnimationFrame(() => orbit.classList.remove('instant')));
  }
  function pick(a) { items.forEach(li => li.firstElementChild.classList.toggle('pick', li.firstElementChild === a)); dots.shape(a ? a.dataset.nav : 'home'); }
  /* Slide a finger across the circles to preview each shape, lift it to open that page */
  let held = null;
  orbit.addEventListener('pointerdown', e => { held = open && e.pointerType !== 'mouse' && e.target.closest('li a') || null; if (held && current === 'home') pick(held); });
  orbit.addEventListener('pointermove', e => { if (!held || current !== 'home') return; const t = doc.elementFromPoint(e.clientX, e.clientY), a = t && t.closest('#orbit li a'); if (a && !a.classList.contains('pick')) pick(a); });
  orbit.addEventListener('pointerup', e => { if (!held) return; const t = doc.elementFromPoint(e.clientX, e.clientY), a = t && t.closest('#orbit li a'), was = held; held = null; if (a && a !== was) a.click(); else if (!a && current === 'home') pick(null); });
  orbit.addEventListener('pointercancel', () => { held = null; if (open && current === 'home') pick(null); });
  function fan(v) { if (v === open) return; open = v; clearTimeout(pick.t); if (!v) pick(null);
    if (v) { const b = core.getBoundingClientRect(); scrim.style.setProperty('--hole', current === 'home' ? `circle ${Math.round(Math.min(b.width, b.height) / 2 + 10)}px at ${Math.round(b.left + b.width / 2)}px ${Math.round(b.top + b.height / 2)}px` : 'circle 0px at 0 0'); }
    orbit.classList.toggle('open', v); scrim.classList.toggle('on', v); fab.setAttribute('aria-expanded', v); $('#stage').inert = v; if (v) $('#fabLab').textContent = tr('Close', 'إغلاق'); else mark(current); if (small.matches) place(); if (v) setTimeout(() => orbit.querySelector('[aria-current]').focus({ preventScroll: true }), 60); }
  fab.addEventListener('click', () => fan(!open)); scrim.addEventListener('click', () => fan(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) { fan(false); fab.focus(); }
    const i = items.findIndex(li => li.firstElementChild === doc.activeElement);
    if (i >= 0 && /^Arrow/.test(e.key)) { e.preventDefault(); items[(i + (/Down|Right/.test(e.key) ? 1 : 5)) % 6].firstElementChild.focus(); }
  });
  items.forEach((li, i) => { const a = li.firstElementChild; const on = () => dots.shape(SEC[i]), off = () => dots.shape('home'); const mouse = f => e => { if (e.pointerType === 'mouse') f(); }; a.addEventListener('pointerenter', mouse(on)); a.addEventListener('pointerleave', mouse(off)); a.addEventListener('focus', () => { if (!small.matches) on(); }); a.addEventListener('blur', () => { if (!small.matches) off(); }); });

  /* ── Home: 1,057 dots, one for every 100 reviews ────────────── */
  const dots = (() => {
    const cv = $('#dots'), g = cv.getContext('2d'), N = 1057, LIT = 437, cap = $('#coreCap');
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const lit = new Set; while (lit.size < LIT) lit.add(Math.floor(rnd() * N));
    const P = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, k: .05 + rnd() * .05, c: lit.has(i) ? 1 : 0, l: lit.has(i) }));
    const fill = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n));
    const disk = (n, cx, cy, r) => fill(n, i => { const a = i * 2.39996, q = r * Math.sqrt((i + .5) / n); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
    const rect = (n, x, y, w, h) => { const c = Math.max(1, Math.round(Math.sqrt(n * w / h))), rw = Math.ceil(n / c); return fill(n, i => [x + (i % c + .5) / c * w, y + (Math.floor(i / c) + .5) / rw * h]); };
    const split = parts => { const tot = parts.reduce((a, p) => a + p[0], 0); let used = 0; return parts.flatMap(([w, f], i) => { const n = i === parts.length - 1 ? N - used : Math.round(N * w / tot); used += n; return f(n); }); };
    const along = (n, pts) => { const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), T = L.reduce((a, b) => a + b); return fill(n, (_, t) => { let d = t * T, i = 0; while (d > L[i] && i < L.length - 1) d -= L[i++]; const q = d / L[i], j = (rnd() - .5) * .035; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q + j, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q + (rnd() - .5) * .035]; }); };
    const F = {
      home: disk(N, 0, 0, 1),
      about: split([[1, n => disk(n, 0, -.45, .42)], [1, n => disk(n, -.5, .4, .42)], [1, n => disk(n, .5, .4, .42)]]),
      projects: split([.55, .9, .7, 1.25, 1.5].map((h, i) => [h, n => rect(n, -.8 + i * .33, .75 - h, .24, h)])),
      experience: split([[1.3, -.85, -.6], [.5, .05, -.33], [.9, -.85, -.06], [.85, -.3, .21], [.4, .15, .48]].map(([w, x, y]) => [w, n => rect(n, x, y, w, .16)])),
      certifications: split([[2.2, n => fill(n, (i, t) => { const a = t * Math.PI * 2 * 5, r = .4 + .035 * (i % 5); return [r * Math.cos(a), -.28 + r * Math.sin(a)]; })], [.8, n => along(n, [[-.2, -.28], [-.05, -.12], [.23, -.46]])], [.9, n => along(n, [[-.33, .16], [-.38, .82], [-.17, .66], [.02, .82], [-.05, .29]])], [.9, n => along(n, [[.33, .16], [.38, .82], [.17, .66], [-.02, .82], [.05, .29]])]]),
      contact: split([[3, n => along(n, [[-.78, -.52], [.78, -.52], [.78, .52], [-.78, .52], [-.78, -.52]])], [1.6, n => along(n, [[-.78, -.52], [0, .1], [.78, -.52]])]]),
    };
    let now = 'home', clean = false, raf = 0, w = 0, h = 0, cx = 0, cy = 0, R = 0, first = true, still = 0;
    function size() { const b = core.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; w = b.width; h = b.height; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); cx = w / 2; cy = h / 2; const ro = small.matches ? Math.min(w, h) / 2 - 4 : Math.min(w / 2 - 84, h / 2 - 76, 350) * .7; R = ro; if (first) { first = false; P.forEach(p => { const a = rnd() * 6.283, q = calm.matches ? 0 : 1.7 + rnd(); p.x = Math.cos(a) * q; p.y = Math.sin(a) * q; }); } }
    function draw() {
      raf = 0; if (current !== 'home' || !w) return;
      g.clearRect(0, 0, w, h); let e = 0; const T = F[now], rad = Math.max(1.7, R * .0108), hot = [], cold = [];
      for (let i = 0; i < N; i++) { const p = P[i], t = T[i]; if (calm.matches) { p.x = t[0]; p.y = t[1]; } else { p.vx = (p.vx + (t[0] - p.x) * p.k) * .74; p.vy = (p.vy + (t[1] - p.y) * p.k) * .74; p.x += p.vx; p.y += p.vy; } const c = p.l && !clean ? 1 : 0; p.c += (c - p.c) * (calm.matches ? 1 : .09); e += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(c - p.c); (p.c > .5 ? hot : cold).push(p); }
      [[cold, '#94A376'], [hot, '#EBA46F']].forEach(([L, col]) => { g.fillStyle = col; g.beginPath(); L.forEach(p => { const x = cx + p.x * R, y = cy + p.y * R, r = rad * (1 + .55 * Math.abs(p.c - Math.round(p.c)) * 2); g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.283); }); g.fill(); });
      still = e < .4 ? still + 1 : 0; if (still < 6) raf = requestAnimationFrame(draw);
    }
    const wake = () => { still = 0; if (!raf) raf = requestAnimationFrame(draw); };
    const btn = $('#leakBtn'), num = $('#leakNum'); let nr;
    function text() { btn.textContent = clean ? tr('Put it back', 'أعده') : tr('Remove the leak', 'أزل التسرّب'); btn.setAttribute('aria-pressed', clean); $('#leakLab').textContent = clean ? tr('honest accuracy', 'الدقة الصادقة') : tr('too good to be true', 'أفضل من أن تُصدَّق'); $('#leakNote').textContent = clean ? tr('Every review now has to be read for what it says.', 'صار على النموذج أن يقرأ كلام النزيل نفسه.') : tr('Each dot is 100 hotel reviews. The lit 41% gave the answer away.', 'كل نقطة تمثل 100 مراجعة فندقية. والمضيئة (41%) تكشف الجواب.'); }
    btn.addEventListener('click', () => { clean = !clean; text(); wake(); cancelAnimationFrame(nr); const a = parseFloat(num.textContent), b = clean ? 87.6 : 94.3, t0 = performance.now(); (function f(t) { const q = calm.matches ? 1 : Math.min(1, Math.max(0, (t - t0) / 700)); num.textContent = (a + (b - a) * (1 - (1 - q) ** 3)).toFixed(1) + '%'; if (q < 1) nr = requestAnimationFrame(f); })(t0); });
    new ResizeObserver(() => { size(); wake(); if (current === 'home') place(true); }).observe(core);
    return { wake, text, shape(k) { if (current !== 'home') return; now = k; wake(); } , reset() { now = 'home'; } };
  })();

  /* ── Certificates, from certifications.js ───────────────────── */
  function certs() {
    const k = root.lang, all = window.CERTIFICATES || [];
    const el = (t, cl, x) => { const e = doc.createElement(t); if (cl) e.className = cl; if (x != null) e.textContent = x; return e; };
    const check = (c, cl) => { const a = el('a', cl, tr('Verify', 'تحقق')); a.href = c.link; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', tr('Verify ', 'تحقق من ') + c.title[k]); return a; };
    $('#certTop').replaceChildren(...all.filter(c => c.featured).map(c => {
      const s = el('section', 'cert-top'), tx = el('div', 'tx'), art = el('div', 'art'), h = el('h2', '', c.title[k]);
      h.dir = 'auto'; tx.append(el('p', 'by', tr('Professional certification from ', 'شهادة احترافية من ') + c.issuer[k]), h);
      if (c.date) { const v = el('dl', 'valid'); [[tr('Earned', 'تاريخ الحصول'), c.date], [tr('Valid until', 'صالحة حتى'), c.expires]].forEach(([l, d]) => { if (d) { const x = el('div'); x.append(el('dt', '', l), el('dd', '', d[k])); v.append(x); } }); tx.append(v); }
      if (c.link) tx.append(check(c, 'btn'));
      window.VIZ.cloud(art); s.append(tx, art); return s;
    }));
    $('#certs').replaceChildren(...all.filter(c => !c.featured).map(c => {
      const li = el('li'), m = el('div', 'nm'), x = el('div', 'ex'), h = el('h3', '', c.title[k]);
      m.append(h, el('p', '', c.issuer[k]));
      if (c.id) { const d = el('code', '', c.id); d.dir = 'ltr'; x.append(d); }
      if (c.link) x.append(check(c));
      li.append(el('time', '', c.date ? c.date[k] : ''), m, el('span', 'hr', c.hours ? tr(c.hours + ' hours', c.hours + (c.hours > 10 ? ' ساعة' : ' ساعات')) : ''), x); return li;
    }));
  }

  /* ── Contact form (EmailJS, same service as before) ─────────── */
  const form = $('#contactForm'), note = $('#formNote');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const F = [...form.elements].filter(x => x.required), bad = F.filter(x => !x.validity.valid); F.forEach(x => bad.includes(x) ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid'));
    if (bad.length) { bad[0].focus(); note.textContent = bad[0].type === 'email' && bad[0].value ? tr('Check the email address so I can reply.', 'تأكد من البريد الإلكتروني لأتمكن من الرد.') : tr('Fill in all three fields.', 'املأ الحقول الثلاثة.'); return; }
    const b = form.querySelector('.btn'); b.disabled = true; note.textContent = tr('Sending…', 'جارٍ الإرسال…');
    try {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service_id: 'service_3j8l10l', template_id: 'template_owoleef', user_id: 'ICGuLcO30t3ek_kwS', template_params: Object.fromEntries(new FormData(form)) }) });
      if (!r.ok) throw 0; form.reset(); note.textContent = tr('Message sent. I’ll reply by email.', 'أُرسلت رسالتك، وسأرد عليك بالبريد.');
    } catch (x) { note.textContent = tr('It didn’t send. Try again, or write to lura.al@icloud.com.', 'لم تُرسل. حاول مرة أخرى أو راسلني على lura.al@icloud.com'); }
    b.disabled = false;
  });

  /* ── Language ───────────────────────────────────────────────── */
  $('#langBtn').addEventListener('click', () => { root.lang = ar() ? 'en' : 'ar'; root.dir = ar() ? 'rtl' : 'ltr'; try { localStorage.setItem('lura-lang', root.lang); } catch (e) { /* private mode */ } dress(); place(true); });
  function dress() { mark(current); dots.text(); certs(); paint(views.get(current)); $('#langBtn').setAttribute('aria-label', tr('Switch to Arabic', 'التبديل إلى الإنجليزية')); }

  let sm = small.matches + '' + phone.matches;
  addEventListener('resize', () => { const n = small.matches + '' + phone.matches; if (sm !== n) { sm = n; fan(false); $$('[data-done]').forEach(e => delete e.dataset.done); paint(views.get(current)); } place(true); });

  /* ── Start on whichever page the link points to ─────────────── */
  current = parse(); root.dataset.at = section(current); views.forEach((v, k) => { v.hidden = k !== current; });
  dress(); place(true); dots.wake(); root.classList.add('ready');
})();
