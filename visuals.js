/* Every chart, diagram and mini-interface on the site.
   Each entry of VIZ draws itself into the element with the same data-viz name. */
(function () {
  'use strict';
  const doc = document, ar = () => doc.documentElement.lang === 'ar', tr = (e, a) => ar() ? a : e;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width:900px)'), phone = matchMedia('(max-width:600px)');
  const touch = !matchMedia('(hover:hover)').matches;
  const z = (a, b) => phone.matches ? b : a; // desktop value, phone value
  const C = { bg: '#171A13', up: '#20241A', up2: '#2A2F22', rule: '#3C4130', fg: '#EFEBDD', dim: '#B2B2A0', acc: '#EBA46F', sup: '#94A376' };
  const S = (n, a = {}, t) => { const e = doc.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
  const svg = (w, h, a = {}) => S('svg', { viewBox: `0 0 ${w} ${h}`, ...a });
  const H = (tag, cls, txt) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (txt, on, cls) => { const b = H('button', cls, txt); b.type = 'button'; b.onclick = on; return b; };
  const V = window.VIZ = {};

  /* ── Data ───────────────────────────────────────────────────── */
  // Word contributions, exported from the trained Nabd AlNazeel model
  const NABD = [
    { en: 'Complaint', ar: 'شكوى', p: .1, w: [['الاستقبال', -.24], ['سيء', -1.81], ['والغرفة', -.32], ['غير', -1.49], ['نظيفة', -.12], ['لا', -1.62], ['أنصح', -.79], ['أبداً', -1.03]] },
    { en: 'Praise', ar: 'مديح', p: 99.6, w: [['كل', .55], ['كان', .42], ['رااائع', 1.67], ['الطاقم', .45], ['متعاون', .82], ['لذيذ', .47], ['له', -.13]] },
    { en: 'Mixed', ar: 'مختلطة', p: 93, w: [['الموقع', -.11], ['ممتاز', 1.17], ['وقريب', .35], ['لكن', .47], ['صغيرة', -.19], ['والنظافة', .24], ['اهتمام', -.27]] },
    { en: 'Price', ar: 'السعر', p: 14.5, w: [['السعر', .11], ['مرتفع', -.17], ['مقارنة', -.51], ['بالخدمة', -1.1], ['ضعيف', -.83]] },
  ];
  // Exam puzzle
  const EX = [['Statistics', 'الإحصاء', 90, 70], ['Databases', 'قواعد البيانات', 260, 45], ['Networks', 'الشبكات', 440, 80], ['AI', 'الذكاء الاصطناعي', 540, 210], ['Security', 'الأمن', 440, 350], ['Algorithms', 'الخوارزميات', 300, 215], ['Ethics', 'الأخلاقيات', 250, 385], ['Calculus', 'التفاضل', 70, 330], ['Web', 'الويب', 130, 200], ['Systems', 'النظم', 400, 225]];
  const ED = [[0, 1], [0, 8], [1, 8], [1, 2], [1, 5], [2, 9], [2, 3], [3, 9], [3, 4], [4, 9], [5, 9], [5, 6], [4, 6], [6, 7], [7, 8], [5, 8], [5, 7], [4, 5], [1, 9]];
  const START = [0, 0, 1, 1, 2, 2, 2, 3, 3, 1];

  /* ── Small builders ─────────────────────────────────────────── */
  function bars(el, rows, max = 100, cols = '7.5em 1fr 3.6em', unit = '%') {
    rows.forEach(([lab, v, hot]) => { const r = H('div', 'bar'); r.style.gridTemplateColumns = cols; const t = H('div', 'trk'), i = H('i', hot ? 'a' : ''); i.style.width = v / max * 100 + '%'; t.append(i); r.append(H('span', '', lab), t, H('b', '', v + unit)); el.append(r); });
  }
  function flow(el, steps) {
    const ol = H('ol', 'flow');
    steps.forEach(([en, arb, dEn, dAr, big, hot]) => { const li = H('li', hot ? 'hot' : ''); li.append(H('i')); if (big) { const e = H('em', '', big); e.dir = 'ltr'; if (ar()) e.style.textAlign = 'right'; li.append(e); } li.append(H('b', '', tr(en, arb)), H('span', '', tr(dEn, dAr))); ol.append(li); });
    el.append(ol);
  }
  const press = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));

  /* ── Project flows ──────────────────────────────────────────── */
  V['flow-nabd'] = el => flow(el, [
    ['Raw reviews', 'مراجعات خام', 'HARD dataset, from Booking.com', 'بيانات HARD من Booking.com', '105,698'],
    ['Leak audit', 'فحص التسرّب', 'reviews opened with a label tied to the rating', 'مراجعة تبدأ بكلمة مرتبطة بالتقييم', '43,685', 1],
    ['Clean text', 'نص نظيف', 'after removing labels and duplicates', 'بعد حذف الكلمات والمكرر', '102,484'],
    ['TF-IDF', 'TF-IDF', 'single words and word pairs', 'كلمات وأزواج كلمات', '60,000'],
    ['Logistic regression', 'الانحدار اللوجستي', 'chosen from 6 set-ups, C = 2', 'اختير من 6 إعدادات، C = 2', '87.6%'],
    ['Browser app', 'تطبيق المتصفح', 'servers needed', 'خادم مطلوب', '0'],
  ]);
  V['flow-exam'] = el => flow(el, [
    ['Courses and students', 'المقررات والطلاب', 'who takes what', 'من يدرس ماذا', '300+ / 40+'],
    ['Conflict network', 'شبكة التعارض', 'NetworkX links exams that share a student', 'تربط NetworkX الاختبارات المشتركة في طالب', null, 1],
    ['Time slots', 'الفترات', 'linked exams never share one', 'لا تجتمع الاختبارات المرتبطة في فترة'],
    ['Exam halls', 'القاعات', 'students are placed by capacity', 'يوزّع الطلاب عليها', '10'],
    ['Dashboard', 'لوحة التحكم', 'generate, check and export in Streamlit', 'توليد وتحقق وتصدير عبر Streamlit'],
  ]);
  V['flow-accred'] = el => flow(el, [
    ['Program space', 'مساحة البرنامج', 'every program is organized the same way', 'كل برنامج منظَّم بالطريقة نفسها'],
    ['Coordinator', 'منسق الكلية', 'adds evidence for each requirement', 'يضيف الشواهد لكل متطلب'],
    ['Document library', 'مكتبة المستندات', 'one current version, with permissions', 'نسخة واحدة حالية، بصلاحيات', null, 1],
    ['Deanship', 'العمادة', 'reviews in the same place', 'تراجع في المكان نفسه'],
    ['Approved or returned', 'اعتماد أو إعادة', 'and everyone can see which', 'والحالة واضحة للجميع'],
  ]);
  V['flow-grad'] = el => {
    const s = z(svg(640, 330), svg(340, 372)), box = (x, y, w, a, b, hot) => { const g = S('g'); g.append(S('rect', { x, y, width: w, height: 66, rx: 10, fill: C.bg, stroke: hot ? C.acc : C.rule, 'stroke-width': 1.5 }), S('text', { x: x + w / 2, y: y + 29, 'text-anchor': 'middle', 'font-size': 17, class: 'num' }, a), S('text', { x: x + w / 2, y: y + 50, 'text-anchor': 'middle', 'font-size': 13.5, style: 'fill:' + C.dim }, b)); return g; };
    const line = d => S('path', { d, fill: 'none', stroke: C.sup, 'stroke-width': 1.5 });
    if (phone.matches) {
      s.append(line('M170 66V100'), line('M140 166C140 186 83 180 83 200'), line('M200 166C200 186 257 180 257 200'), line('M257 266V300'));
      s.append(box(70, 1, 200, tr('Student', 'الطالب'), tr('Arabic or English', 'عربي أو إنجليزي')), box(70, 100, 200, 'PHP', tr('15+ pages', '+15 صفحة')), box(2, 200, 162, 'MySQL', tr('projects, reviews', 'المشاريع والتقييمات')), box(176, 200, 162, 'GradBot', 'Flask', 1), box(176, 300, 162, 'OpenAI API', tr('ideas and feedback', 'أفكار وملاحظات')));
      return el.append(s);
    }
    s.append(line('M180 163H230'), line('M400 145C430 145 420 63 460 63'), line('M400 180C430 180 420 263 460 263'), line('M545 230V204'));
    s.append(box(10, 130, 170, tr('Student', 'الطالب'), tr('Arabic or English', 'عربي أو إنجليزي')), box(230, 130, 170, 'PHP', tr('15+ pages', '+15 صفحة')), box(460, 30, 170, 'MySQL', tr('projects, reviews', 'المشاريع والتقييمات')), box(460, 230, 170, 'GradBot', 'Flask', 1), box(460, 138, 170, 'OpenAI API', tr('ideas and feedback', 'أفكار وملاحظات')));
    el.append(s);
  };

  /* ── Nabd AlNazeel ──────────────────────────────────────────── */
  V['nabd-lab'] = el => {
    const pk = H('div', 'picks'), out = H('div', 'words'), v = H('p', 'verdict'); out.lang = 'x'; v.setAttribute('aria-live', 'polite');
    const show = i => {
      press(pk, i); const r = NABD[i];
      out.replaceChildren(...r.w.map(([t, w]) => { const d = H('div'), l = H('span'), x = H('span', '', t), rr = H('span'); d.dir = 'ltr'; x.dir = 'rtl'; const b = H('s', w < 0 ? 'n' : 'p'); b.style.width = Math.abs(w) / 1.9 * 100 + '%'; (w < 0 ? l : rr).append(b); l.style.display = rr.style.display = 'grid'; d.append(l, x, rr); return d; }));
      const b = H('b', '', r.p >= 50 ? tr('Positive', 'إيجابية') : tr('Negative', 'سلبية')); b.style.color = r.p >= 50 ? C.sup : C.acc;
      v.replaceChildren(b, H('span', '', tr(`${r.p}% likely to be positive`, `احتمال الإيجابية ${r.p}%`)));
    };
    pk.append(...NABD.map((r, i) => btn(tr(r.en, r.ar), () => show(i)))); el.append(pk, out, v); show(0);
  };
  V['nabd-leak'] = el => {
    const s = svg(400, 330), D = [[94.3, tr('With leak', 'مع التسرّب')], [86.8, tr('Same model,', 'النموذج نفسه'), tr('clean text', 'على نص نظيف')], [87.6, tr('Retrained', 'بعد إعادة'), tr('on clean text', 'التدريب')]];
    const Y = v => 262 - (v - 50) / 50 * 225;
    [50, 75, 100].forEach(v => s.append(S('line', { x1: 40, x2: 396, y1: Y(v), y2: Y(v), stroke: C.rule }), S('text', { x: 32, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': z(13, 15), style: 'fill:' + C.dim }, v)));
    D.forEach(([v, a, b], i) => { const x = 62 + i * 116, w = 78; s.append(S('rect', { x, y: Y(v), width: w, height: Y(50) - Y(v), rx: 4, fill: i === 0 ? 'none' : i === 2 ? C.acc : C.sup, stroke: i ? 'none' : C.dim, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }), S('text', { x: x + w / 2, y: Y(v) - 9, 'text-anchor': 'middle', 'font-size': 20, class: 'num' }, v + '%'), S('text', { x: x + w / 2, y: 286, 'text-anchor': 'middle', 'font-size': z(14, 15.5) }, a)); if (b) s.append(S('text', { x: x + w / 2, y: z(305, 307), 'text-anchor': 'middle', 'font-size': z(14, 15.5) }, b)); });
    el.append(s);
  };
  V['nabd-matrix'] = el => {
    const m = H('div', 'matrix'), c = (t, k) => { const b = H('b', k, t); return b; };
    m.append(H('span'), H('span', '', tr('Said negative', 'توقّع سلبي')), H('span', '', tr('Said positive', 'توقّع إيجابي')), H('span', '', tr('Was negative', 'فعلًا سلبي')), c('9,022', 'g'), c('1,286'), H('span', '', tr('Was positive', 'فعلًا إيجابي')), c('1,264'), c('8,925', 'g')); el.append(m);
  };
  V['nabd-length'] = el => bars(el, [['2–5', 80.4, 1], ['6–10', 85.9], ['11–20', 87.9], ['21–40', 89.4], ['41+', 91.6]], 100, '3.4em 1fr 3.6em');
  V['nabd-aspects'] = el => bars(el, [[tr('Air conditioning', 'التكييف'), 69, 1], [tr('Room and bed', 'الغرفة والسرير'), 58.7], [tr('Price', 'السعر'), 56.6], [tr('Cleanliness', 'النظافة'), 52.2], [tr('Location', 'الموقع'), 47.3]], 100, '7.6em 1fr 3.6em');

  /* ── Exam scheduling ────────────────────────────────────────── */
  V['exam-lab'] = el => {
    let slot = START.slice(), timers = []; const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const wrap = H('div', 'exam'), g = svg(610, 440, { role: 'group', 'aria-label': tr('Exams that share students', 'اختبارات تشترك في طلاب') }), slots = H('div', 'slots'), foot = H('div', 'exam-foot'), out = H('output');
    const move = i => { stop(); slot[i] = (slot[i] + 1) % 4; draw(); };
    const edges = ED.map(([a, b]) => { const e = S('line', { x1: EX[a][2], y1: EX[a][3], x2: EX[b][2], y2: EX[b][3], class: 'edge' }); g.append(e); return e; });
    const nodes = EX.map((x, i) => { const n = S('g', { class: 'nd', tabindex: 0, role: 'button' }); n.append(S('circle', { cx: x[2], cy: x[3], r: 25 }), S('text', { x: x[2], y: x[3] + 7, class: 'num' }), S('text', { x: x[2], y: x[3] + 45, style: `paint-order:stroke;stroke:${C.up};stroke-width:6px` }, tr(x[0], x[1]))); n.onclick = () => move(i); n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); move(i); } }; g.append(n); return n; });
    function draw() {
      const bad = new Set; let c = 0;
      ED.forEach(([a, b], i) => { const x = slot[a] === slot[b]; edges[i].classList.toggle('bad', x); if (x) { c++; bad.add(a); bad.add(b); } });
      nodes.forEach((n, i) => { n.classList.toggle('bad', bad.has(i)); n.children[1].textContent = slot[i] + 1; n.setAttribute('aria-label', tr(`${EX[i][0]}, slot ${slot[i] + 1}`, `${EX[i][1]}، الفترة ${slot[i] + 1}`)); });
      slots.replaceChildren(...[0, 1, 2, 3].map(s => { const d = H('div'); d.append(H('h3', '', tr('Slot ', 'الفترة ') + (s + 1))); slot.forEach((v, i) => { if (v === s) d.append(btn(tr(EX[i][0], EX[i][1]), () => move(i), bad.has(i) ? 'bad' : '')); }); return d; }));
      out.textContent = c ? tr(`${c} clash${c > 1 ? 'es' : ''}. Select an exam to move it.`, `التعارضات: ${c}. اختر اختبارًا لتنقله.`) : tr('No clashes. Schedule ready.', 'لا تعارض. الجدول جاهز.');
    }
    function solve(sol, i) { if (i === EX.length) return true; for (let k = 0; k < 4; k++) { const c = (slot[i] + k) % 4; if (ED.every(([a, b]) => !(a === i && b < i && sol[b] === c || b === i && a < i && sol[a] === c))) { sol[i] = c; if (solve(sol, i + 1)) return true; } } return false; }
    out.setAttribute('aria-live', 'polite');
    foot.append(out, btn(tr('Solve it', 'حُلّها'), () => { stop(); const sol = []; solve(sol, 0); let d = 0; sol.forEach((c, i) => { if (c !== slot[i]) timers.push(setTimeout(() => { slot[i] = c; draw(); }, calm.matches ? 0 : 380 * d++)); }); }, 'btn'), btn(tr('Reset', 'إعادة'), () => { stop(); slot = START.slice(); draw(); }, 'btn line-b'));
    wrap.append(g, slots); el.append(wrap, foot); draw();
  };

  /* ── FlowSense: the prototype's own scoring rules and sample data ── */
  V['flow-lab'] = el => {
    const TEAM = [['Omar', 'عمر', 41, 47], ['Yusuf', 'يوسف', 35, 46], ['Priya', 'بريا', 74, 25], ['Fatima', 'فاطمة', 82, 24], ['Daniel', 'دانيال', 88, 22]], CAP = 40;
    const TASKS = [['API rate limiting', 'ضبط معدل الطلبات', 16, 0], ['Ledger reconciliation', 'مطابقة السجلات', 20, 0], ['Webhook retries', 'إعادة إرسال Webhook', 12, 0], ['Storybook refresh', 'تحديث Storybook', 12, 1], ['Icon mirroring', 'عكس الأيقونات', 8, 1], ['Refund tests', 'اختبارات الاسترداد', 8, 2], ['Design tokens', 'رموز التصميم', 14, 3], ['Query profiling', 'تحليل الاستعلامات', 8, 4]];
    let at = TASKS.map(t => t[3]), sel = -1; const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const state = (own) => TEAM.map((p, i) => { let d = 0; TASKS.forEach((t, k) => { if (own[k] === i && t[3] !== i) d += t[2]; if (own[k] !== i && t[3] === i) d -= t[2]; }); return { h: p[3] + d, s: Math.round(clamp(p[2] + (d < 0 ? clamp(-d / CAP * 60, 0, 40) : -clamp(d / CAP * 50, 0, 35)), 0, 100)) }; });
    const index = st => { const x = st.map(p => p.s), m = x.reduce((a, b) => a + b) / x.length; return Math.round(clamp(m - .5 * Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length), 0, 100)); };
    const base = index(state(at)), rows = H('div', 'team'), foot = H('div', 'exam-foot'), out = H('output'); out.setAttribute('aria-live', 'polite');
    const give = i => { if (sel < 0 || at[sel] === i) return; at[sel] = i; sel = -1; draw(); };
    function draw(focus) {
      const st = state(at), now = index(st);
      rows.replaceChildren(...TEAM.map((p, i) => {
        const r = H('div', 'pers' + (sel >= 0 && at[sel] !== i ? ' can' : '')), o = st[i].h > CAP, id = H('div', 'who1'), bar = H('div', 'cap1'), tk = H('div', 'tks');
        const s = H('b', '', st[i].s); s.style.color = st[i].s < 50 ? C.acc : C.sup; id.append(s, H('span', '', tr(p[0], p[1])));
        const t = H('div', 'trk'), f = H('i', o ? 'a' : ''); f.style.cssText = `width:${Math.min(100, st[i].h / 63 * 100)}%;animation:none;transition:width .45s`; const lim = H('u'); t.append(f, lim); bar.append(t, H('small', '', tr(`${st[i].h} of ${CAP} hours`, `${st[i].h} من ${CAP} ساعة`)));
        TASKS.forEach((x, k) => { if (at[k] !== i) return; const c = btn(tr(x[0], x[1]), () => { sel = sel === k ? -1 : k; draw(k); }, 'tk'); c.append(H('small', '', tr(x[2] + 'h', x[2] + ' س'))); c.setAttribute('aria-pressed', sel === k); c.draggable = true; c.ondragstart = e => { sel = k; e.dataTransfer.setData('text/plain', k); setTimeout(() => rows.querySelectorAll('.pers').forEach((q, z) => q.classList.toggle('can', z !== i)), 0); }; c.ondragend = () => { sel = -1; draw(); }; c.dataset.k = k; tk.append(c); });
        if (sel >= 0 && at[sel] !== i) tk.append(btn(tr('Give it to ', 'أعطها لـ') + tr(p[0], p[1]), () => give(i), 'mini go'));
        r.ondragover = e => { e.preventDefault(); r.classList.add('over'); }; r.ondragleave = () => r.classList.remove('over'); r.ondrop = e => { e.preventDefault(); give(i); };
        r.append(id, bar, tk); return r;
      }));
      out.textContent = sel >= 0 ? tr('Now choose who takes it.', 'اختر الآن من يأخذها.') : now === base ? tr(`Team balance ${now}. ${touch ? 'Tap a task to move it.' : 'Select or drag a task.'}`, `توازن الفريق ${now}. ${touch ? 'اضغط مهمة لتنقلها.' : 'اختر مهمة أو اسحبها.'}`) : tr(`Team balance ${base} → ${now}`, `توازن الفريق: من ${base} إلى ${now}`);
      if (focus != null) { const b = rows.querySelector(`[data-k="${focus}"]`); if (b) b.focus({ preventScroll: true }); }
    }
    foot.append(out, btn(tr('Reset', 'إعادة'), () => { at = TASKS.map(t => t[3]); sel = -1; draw(); }, 'btn line-b')); el.append(rows, foot); draw();
  };
  V['flow-flow'] = el => flow(el, [
    ['Sense', 'رصد', 'workload, deadlines, optional check-ins', 'ضغط العمل والمواعيد واستبيان اختياري'],
    ['Predict', 'توقع', 'who is heading for overload', 'من يقترب من الإرهاق'],
    ['Recommend', 'توصية', 'a ranked list of changes', 'قائمة مرتبة بالتغييرات'],
    ['Explain', 'تفسير', 'every score shows its reasons', 'كل درجة تعرض أسبابها', null, 1],
    ['Decide', 'قرار', 'the manager accepts, edits or rejects', 'المدير يقبل أو يعدّل أو يرفض'],
    ['Learn', 'تعلّم', 'every decision stays on record', 'كل قرار يبقى مسجلًا'],
  ]);

  /* ── STC TV: totals taken from the published dashboard ──────── */
  const TV = {"Animation":[[7436,12640,11881,12754,16647,14736,9408,8843,7261,6438,7989,6790,10358,16048],[11801,22384,21720,7757,8522,6728,7144,6396,22188,27876,26603,23779,30941,28662]],"Action":[[8122,11534,8425,4812,6893,7846,6983,8243,8666,8190,9528,8008,7509,7141],[4957,8860,7240,3086,4233,2628,2051,2268,3596,4507,6765,4863,3998,3203]],"Drama":[[2968,6279,4198,2831,3384,4517,3568,2841,2882,3105,2634,2422,6880,2800],[6943,9959,10565,4175,8065,6903,6257,8502,10962,8233,7980,7097,4611,3487]],"Comedy":[[3363,5202,4409,2110,3537,4823,6758,7830,7433,6531,6293,4526,3537,2672],[4439,6434,4270,3814,5289,4372,3935,4785,7427,6638,3876,4317,4289,3668]],"Horror":[[2371,3281,3003,3787,3805,3176,3023,3682,3217,3212,4171,1469,1069,995],[2149,3153,3283,2762,3223,2468,2212,2809,3799,3223,2011,1421,1360,1172]],"Thriller":[[2425,2844,2325,1945,3494,2471,1602,1273,1768,1402,1426,1296,691,842],[909,1055,1394,737,1283,880,1153,575,1763,1361,1025,803,503,356]]}, TVALL = [[28194, 44362, 37150, 29425, 40052, 39433, 32745, 34289, 33470, 31595, 37737, 29745, 35281, 34923], [32347, 53531, 50223, 25407, 33299, 27027, 25743, 28085, 51399, 52758, 49600, 43580, 46171, 41004]];
  const TVN = { Animation: 'الرسوم المتحركة', Action: 'الأكشن', Drama: 'الدراما', Comedy: 'الكوميديا', Horror: 'الرعب', Thriller: 'الإثارة' };
  const area = (d, X, Y, y0) => 'M' + X(0) + ' ' + y0 + d.map((v, i) => 'L' + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('') + 'L' + X(d.length - 1) + ' ' + y0 + 'Z', path = (d, X, Y) => d.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  V['stc-dash'] = el => {
    const pk = H('div', 'picks'), d = H('div', 'dash'), names = ['', ...Object.keys(TV)], chart = H('div', 'tile t8'), side = H('div', 'tile t4'), key = H('p', 'key'), M = tr(['Mar 2017', 'Jul', 'Nov', 'Apr 2018'], ['مارس 2017', 'يوليو', 'نوفمبر', 'أبريل 2018']);
    const K = [tr('Movies', 'أفلام'), tr('Series', 'مسلسلات')]; [[C.sup, K[0]], [C.acc, K[1]]].forEach(([c, t]) => { const i = H('i'); i.style.background = c; key.append(i, H('span', '', t)); });
    function draw(k) {
      press(pk, k); const D = k ? TV[names[k]] : TVALL, w = phone.matches ? 300 : narrow.matches ? 420 : 660, s = svg(w, 300), mx = Math.max(...D[0], ...D[1]) * 1.12, X = i => z(46, 34) + i / 13 * (w - z(58, 38)), Y = v => 262 - v / mx * 246;
      [0, .25, .5, .75, 1].forEach(q => { const val = mx * q; s.append(S('line', { x1: z(46, 34), x2: w - z(12, 4), y1: Y(val), y2: Y(val), stroke: C.up2 }), S('text', { x: z(38, 28), y: Y(val) + 4, 'text-anchor': 'end' }, val >= 1000 ? Math.round(val / 1000) + 'K' : Math.round(val))); });
      [[1, C.acc], [0, C.sup]].forEach(([j, c]) => s.append(S('path', { d: area(D[j], X, Y, 262), fill: c, opacity: .16 }), S('path', { d: path(D[j], X, Y), fill: 'none', stroke: c, 'stroke-width': 2.5, 'stroke-linejoin': 'round' })));
      [0, 4, 8, 13].forEach((m, i) => s.append(S('text', { x: X(m), y: 286, 'text-anchor': i === 3 ? 'end' : i ? 'middle' : 'start' }, M[i])));
      chart.replaceChildren(H('h3', '', tr('Viewing sessions per month', 'جلسات المشاهدة شهريًا')), key, s);
      const tot = D.map(a => a.reduce((x, y) => x + y)), all = tot[0] + tot[1], f = H('b', '', all.toLocaleString('en-US')); side.replaceChildren(H('h3', '', k ? tr(names[k], TVN[names[k]]) : tr('All genres', 'كل الأنواع')), f, H('h3', '', tr('sessions', 'جلسة')));
      const bx = H('div'); bx.style.marginTop = '18px'; bars(bx, [[K[1], +(tot[1] / all * 100).toFixed(1), 1], [K[0], +(tot[0] / all * 100).toFixed(1)]], 100, '5.2em 1fr 3.6em'); side.append(bx);
    }
    pk.append(...names.map((n, i) => btn(n ? tr(n, TVN[n]) : tr('All', 'الكل'), () => draw(i)))); d.append(chart, side); el.append(pk, d); draw(0);
  };
  V['stc-gap'] = el => {
    const w = H('div', 'gap'); [[tr('Sessions', 'الجلسات'), 488401, 560174, v => Math.round(v / 1000) + 'K'], [tr('Hours watched', 'ساعات المشاهدة'), 74823, 181901, v => (v / 1000).toFixed(0) + 'K'], [tr('Typical session', 'مدة الجلسة المعتادة'), 77, 1133, v => v < 100 ? tr('1.3 min', '1.3 د') : tr('18.9 min', '18.9 د')]].forEach(([t, a, b, f]) => { const g = H('div'), m = Math.max(a, b); g.append(H('h3', '', t)); [[a, tr('Movies', 'أفلام')], [b, tr('Series', 'مسلسلات'), 1]].forEach(([v, n, hot]) => { const r = H('div', 'bar'); r.style.gridTemplateColumns = '5.2em 1fr 4.6em'; const tk = H('div', 'trk'), i = H('i', hot ? 'a' : ''); i.style.width = v / m * 100 + '%'; tk.append(i); r.append(H('span', '', n), tk, H('b', '', f(v))); g.append(r); }); w.append(g); }); el.append(w);
  };
  V['stc-quality'] = el => {
    const w = H('div', 'dq'); [['90.8%', tr('of rows had titles missing the letter S', 'من الصفوف فقدت عناوينها حرف S'), 'pider-Man', 'Spider-Man', tr('Matched and repaired', 'طُوبقت وأُصلحت')], ['0.72%', tr('of sessions ran longer than 4 hours', 'من الجلسات تجاوزت 4 ساعات'), '406 h', tr('plays only', 'مشاهدة فقط'), tr('Counted, but left out of hours', 'حُسبت كمشاهدة واستُبعدت من الساعات')], ['11.3%', tr('of rows were exact repeats', 'من الصفوف مكررة تمامًا'), '', tr('7 replays, 7 counted', '7 إعادات، 7 محسوبة'), tr('Kept: they look like real replays', 'أُبقيت لأنها تبدو إعادة مشاهدة فعلية')]].forEach(([n, t, a, b, d]) => { const c = H('div'), f = H('p', 'fx'); f.dir = 'ltr'; if (a) f.append(H('s', '', a), H('span', '', '→')); f.append(H('b', '', b)); if (!a) f.dir = 'auto'; c.append(H('b', 'big', n), H('p', '', t), f, H('p', 'dim', d)); w.append(c); }); el.append(w);
  };

  /* ── Economy: GASTAT figures from the Power BI model, billion SAR ── */
  const ECO = { non: [1580.4, 1757.3, 1867.4, 2004.1, 2121.9, 2213.7, 2240.9, 2296.9, 2374.6, 2470.7, 2411.5, 2601.2, 2875.4, 3039.2, 3205, 3341.1], oil: [1054.3, 1184.6, 1245, 1225.3, 1247.8, 1312.4, 1362.9, 1323.7, 1361.4, 1308.7, 1218.9, 1235.5, 1420.5, 1293.7, 1238.2, 1308.5], gdp: [2768.7, 3094.2, 3272.5, 3368.9, 3504.5, 3667.6, 3730.1, 3774.2, 3896, 3960.4, 3809.7, 4058, 4545, 4569.7, 4690.7, 4906.3] };
  V['eco-lines'] = el => {
    const w = phone.matches ? 330 : narrow.matches ? 420 : 1000, s = svg(w, 360), X = i => 56 + i / 15 * (w - 74), Y = v => 318 - v / 3600 * 300, ln = S('line', { y1: 14, y2: 318, stroke: C.dim, 'stroke-dasharray': '3 4' }), pts = [], ctl = H('div', 'ctl'), read = H('div', 'read'), r = H('input'), lab = H('label', '', tr('Year', 'السنة'));
    [0, 1000, 2000, 3000].forEach(v => s.append(S('line', { x1: 56, x2: w - 18, y1: Y(v), y2: Y(v), stroke: C.up2 }), S('text', { x: 46, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': 14, style: 'fill:' + C.dim }, v ? v / 1000 + 'T' : 0)));
    [0, 5, 10, 15].forEach(i => s.append(S('text', { x: X(i), y: 344, 'text-anchor': i === 15 ? 'end' : 'middle', 'font-size': 14, style: 'fill:' + C.dim }, 2010 + i))); s.append(ln);
    [['oil', C.sup, tr('Oil', 'نفطي')], ['non', C.acc, tr('Non-oil', 'غير نفطي')]].forEach(([k, c, t]) => { s.append(S('path', { d: area(ECO[k], X, Y, 318), fill: c, opacity: .1 }), S('path', { d: path(ECO[k], X, Y), fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linejoin': 'round' }), S('text', { x: X(z(2, 5)), y: Y(ECO[k][z(2, 5)]) - 16, 'text-anchor': z('middle', 'end'), 'font-size': 16, class: 'num', style: 'fill:' + c }, t)); const p = S('circle', { r: 6, fill: c }); s.append(p); pts.push([p, k]); });
    Object.assign(r, { type: 'range', min: 0, max: 15, value: 15 }); const o = H('output'); lab.append(r, o);
    const draw = () => { const i = +r.value; ln.setAttribute('x1', X(i)); ln.setAttribute('x2', X(i)); pts.forEach(([p, k]) => { p.setAttribute('cx', X(i)); p.setAttribute('cy', Y(ECO[k][i])); }); o.textContent = 2010 + i; const share = (ECO.non[i] / ECO.gdp[i] * 100).toFixed(1); read.replaceChildren(...[[tr('Real GDP', 'الناتج الحقيقي'), (ECO.gdp[i] / 1000).toFixed(2) + 'T'], [tr('Non-oil', 'غير نفطي'), (ECO.non[i] / 1000).toFixed(2) + 'T'], [tr('Non-oil share', 'حصة غير النفطي'), share + '%']].map(([t, v]) => { const d = H('span'); const b = H('b', '', v); b.dir = 'ltr'; d.append(b, t); return d; })); };
    r.oninput = draw; s.onpointermove = e => { const b = s.getBoundingClientRect(), i = Math.round(((e.clientX - b.left) / b.width * w - 56) / (w - 74) * 15); r.value = Math.max(0, Math.min(15, i)); draw(); };
    ctl.append(read, lab); el.append(ctl, s); draw();
  };
  V['eco-yoy'] = el => {
    const s = svg(1000, z(256, 262)), nf = phone.matches ? 37 : 27, D = ECO.gdp.slice(1).map((v, i) => (v / ECO.gdp[i] - 1) * 100), Y = v => 150 - v * 10.5; s.append(S('line', { x1: 0, x2: 1000, y1: 150, y2: 150, stroke: C.rule }));
    D.forEach((v, i) => { const x = 12 + i * 66; s.append(S('rect', { x, y: Math.min(150, Y(v)), width: 44, height: Math.max(1.5, Math.abs(v) * 10.5), rx: 4, fill: v < 0 ? C.acc : C.sup }), S('text', { x: x + 22, y: v < 0 ? Y(v) + (phone.matches ? 38 : narrow.matches ? 29 : 21) : Y(v) - 8, 'text-anchor': 'middle', 'font-size': narrow.matches ? nf : 16 }, narrow.matches ? Math.round(v) : v.toFixed(1)), S('text', { x: x + 22, y: z(250, 256), 'text-anchor': 'middle', 'font-size': narrow.matches ? nf : 15, style: 'fill:' + C.dim }, narrow.matches && i % 2 ? '' : '’' + (11 + i))); });
    el.append(s);
  };

  /* ── Accreditation ──────────────────────────────────────────── */
  V['accred-ui'] = el => {
    const N = [tr('Program overview', 'وصف البرنامج'), tr('Learning outcomes', 'مخرجات التعلم'), tr('Course files', 'ملفات المقررات'), tr('Assessment results', 'نتائج التقويم'), tr('Improvement plan', 'خطة التحسين')], ST = [tr('Not started', 'لم يبدأ'), tr('Draft', 'مسودة'), tr('In review', 'قيد المراجعة'), tr('Approved', 'معتمد')];
    const P = [[3, 3, 2, 1, 0], [3, 2, 2, 1, 1], [1, 0, 0, 0, 0]]; let p = 0, role = 0;
    const ui = H('div', 'ui'), as = H('aside'), body = H('div', 'body'), ctl = H('div', 'ctl'), pk = H('div', 'picks');
    const pct = a => Math.round(a.filter(x => x === 3).length / a.length * 100);
    function draw() {
      press(pk, role);
      as.replaceChildren(H('p', '', tr('Programs', 'البرامج')), ...P.map((a, i) => { const b = btn(tr('Program ', 'برنامج ') + 'ABC'[i], () => { p = i; draw(); }); b.append(H('small', '', pct(a) + '%')); b.setAttribute('aria-pressed', i === p); return b; }));
      const a = P[p], v = pct(a), top = H('div', 'bar1'), rp = H('div', 'ring-p'), s = svg(60, 60); s.append(S('circle', { cx: 30, cy: 30, r: 25, fill: 'none', stroke: C.up2, 'stroke-width': 7 }), S('circle', { cx: 30, cy: 30, r: 25, fill: 'none', stroke: C.sup, 'stroke-width': 7, 'stroke-dasharray': `${v * 1.571} 200`, transform: 'rotate(-90 30 30)' })); const t = H('b', '', v + '%'); t.append(H('small', '', tr('evidence approved', 'شواهد معتمدة'))); rp.append(s, t);
      top.append(rp, H('span', 'dim', role ? tr(`${a.filter(x => x === 2).length} waiting for the Deanship`, `بانتظار العمادة: ${a.filter(x => x === 2).length}`) : tr(`${a.filter(x => x < 2).length} waiting for the college`, `بانتظار الكلية: ${a.filter(x => x < 2).length}`)));
      body.replaceChildren(top, ...N.map((n, i) => {
        const r = H('div', 'ev'), st = H('div', 'st'), dd = H('div', 'do'), set = x => () => { a[i] = x; draw(); const nx = body.querySelectorAll('.ev')[i].querySelector('button'); if (nx) nx.focus(); };
        [1, 2, 3].forEach(k => st.append(H('i', a[i] >= k ? (a[i] === k && k < 3 ? 'now' : 'on') : ''))); st.append(H('span', '', ST[a[i]]));
        if (!role && a[i] === 0) dd.append(btn(tr('Add file', 'أضف ملفًا'), set(1), 'mini go')); else if (!role && a[i] === 1) dd.append(btn(tr('Send to review', 'أرسل للمراجعة'), set(2), 'mini go')); else if (role && a[i] === 2) dd.append(btn(tr('Approve', 'اعتمد'), set(3), 'mini go'), btn(tr('Return', 'أعد'), set(1), 'mini')); else dd.append(H('em', '', a[i] === 3 ? '✓' : role ? tr('With the college', 'لدى الكلية') : tr('With the Deanship', 'لدى العمادة')));
        r.append(H('span', '', n), st, dd); return r;
      }));
    }
    pk.append(btn(tr('I’m the college coordinator', 'أنا منسق الكلية'), () => { role = 0; draw(); }), btn(tr('I’m the Deanship', 'أنا العمادة'), () => { role = 1; draw(); })); ctl.append(pk); ui.append(as, body); el.append(ctl, ui); draw();
  };

  /* Smart Quality Portal: its demo programs, judged by its own rules (43 of 70 met) */
  V['portal-map'] = el => {
    const M = [[1, 1, 2, 0, 0, 0, 2, 0, 2, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1, 1, 2, 1, 1, 2, 2, 1, 2, 2, 2, 2], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], [1, 0, 1, 1, 3, 2, 2, 1, 2, 1, 2, 0], [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0]];
    const N = [['Learning experience', 'تجربة التعلم'], ['Course quality', 'جودة المقررات'], ['Completion rate', 'معدل الإكمال'], ['First-year retention', 'بقاء طلاب السنة الأولى'], ['Professional exams', 'الاختبارات المهنية'], ['Employability', 'توظيف الخريجين'], ['Postgraduate study', 'الالتحاق بالدراسات العليا'], ['Employer rating', 'تقييم جهات التوظيف'], ['Students per teacher', 'نسبة الطلاب للأساتذة'], ['Faculty who publish', 'الأعضاء الناشرون'], ['Papers per member', 'الأبحاث لكل عضو'], ['Citations', 'الاقتباسات']], L = [tr('target met', 'محقق'), tr('below target', 'غير محقق'), tr('more than 15% off', 'فجوة تتجاوز 15%'), tr('no data', 'لا بيانات')];
    const g = H('div', 'heat'), o = H('p', 'proof1'); o.setAttribute('aria-live', 'polite'); const P = tr('ABCDEF', 'أبجدهو');
    M.forEach((r, i) => { g.append(H('span', '', tr('Program ', 'برنامج ') + P[i])); r.forEach((v, j) => { const t = `${tr('Program ', 'برنامج ') + P[i]}${tr(', ', '، ')}${tr(N[j][0], N[j][1])}${tr(': ', ': ')}${L[v]}`, b = btn('', () => { o.textContent = t; }, 'h' + v); b.setAttribute('aria-label', t); b.onpointerenter = b.onfocus = () => { o.textContent = t; }; g.append(b); }); });
    o.textContent = tr('43 of 70 targets met. ' + (touch ? 'Tap' : 'Point at') + ' a square.', 'تحقق 43 من 70 مستهدفًا. ' + (touch ? 'اضغط أي مربع.' : 'مرّر على أي مربع.')); el.append(g, o);
  };
  V['portal-finds'] = el => { const u = H('ul', 'finds'); [[tr('5:1 became a time', '5:1 تحولت إلى وقت'), '05:01:00'], [tr('A percentage above 100', 'نسبة أكبر من 100'), '> 100%'], [tr('New target below what was achieved', 'مستهدف جديد أقل من المحقق'), '96% → 80%']].forEach(([t, x]) => { const l = H('li'), c = H('b', '', x); c.dir = 'ltr'; l.append(c, H('span', '', t)); u.append(l); }); el.append(u); };

  /* ── Project thumbnails ─────────────────────────────────────── */
  const thumb = (el, w, h, f, fit, crop) => { const s = svg(w, h, { ...(crop && phone.matches ? { viewBox: crop } : {}), preserveAspectRatio: fit || narrow.matches ? 'xMidYMid meet' : 'xMidYMid slice' }); f(s); el.append(s); };
  const R = (x, y, w, h, fill, rx = 4, o = {}) => S('rect', { x, y, width: w, height: h, rx, fill, ...o });
  V['thumb-nabd'] = el => thumb(el, 760, 310, s => {
    [['رااائع', 1.67], ['ممتاز', 1.17], ['متعاون', .82], ['غير', -1.49], ['لا أنصح', -1.62], ['سيء', -1.81]].forEach(([t, w], i) => { const y = 42 + i * 40, l = Math.abs(w) * 84; s.append(S('text', { x: 250, y: y + 20, 'text-anchor': 'middle', 'font-size': z(23, 27), class: 'num' }, t), R(w > 0 ? 318 : 182 - l, y + 3, l, 19, w > 0 ? C.sup : C.acc, 4)); });
    s.append(S('text', { x: 545, y: 140, 'font-size': 66, class: 'num', 'letter-spacing': '-3' }, '87.6%'), S('text', { x: 549, y: z(170, 176), 'font-size': z(17, 25), style: 'fill:' + C.dim }, tr('honest accuracy', 'الدقة الصادقة')), S('text', { x: 549, y: z(213, 222), 'font-size': z(24, 29), class: 'num', style: 'fill:' + C.dim + ';text-decoration:line-through' }, '94.3%'), S('text', { x: z(632, 645), y: z(212, 221), 'font-size': z(15, 25), style: 'fill:' + C.dim }, tr('leaked', 'مسرَّبة')));
  }, 1);
  V['thumb-exam'] = el => thumb(el, 560, 310, s => {
    const P = [[80, 70], [200, 45], [250, 150], [120, 170], [60, 260], [220, 255]], e = [[0, 1], [1, 2], [0, 3], [2, 3], [3, 4], [4, 5], [2, 5], [3, 5]], c = [0, 1, 2, 1, 0, 3];
    e.forEach(([a, b]) => s.append(S('line', { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], stroke: C.rule, 'stroke-width': 2 })));
    P.forEach(([x, y], i) => s.append(S('circle', { cx: x, cy: y, r: 20, fill: i === 2 ? C.acc : C.up2, stroke: i === 2 ? C.acc : C.sup, 'stroke-width': 1.5 }), S('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 16, class: 'num', style: (i === 2 ? 'fill:' + C.bg : '') + z('', ';font-size:20px') }, c[i] + 1)));
    for (let i = 0; i < 4; i++) { s.append(R(322 + i * 54, 34, 48, 242, C.bg, 7)); }
    [[0, 48, 60], [0, 118, 38], [1, 48, 38], [1, 96, 74], [2, 48, 52, 1], [2, 110, 46], [3, 48, 88], [3, 146, 40], [0, 166, 70], [2, 166, 90]].forEach(([k, y, h, a]) => s.append(R(326 + k * 54, y, 40, h, a ? C.acc : C.up2, 5)));
  }, 1);
  V['thumb-flow'] = el => thumb(el, 560, 310, s => {
    [[tr('Omar', 'عمر'), 41, 1.17, 1], [tr('Yusuf', 'يوسف'), 35, 1.15, 1], [tr('Priya', 'بريا'), 74, .62], [tr('Daniel', 'دانيال'), 88, .55]].forEach(([n, f, w, h], i) => { const y = 38 + i * 62; s.append(S('circle', { cx: 58, cy: y + 21, r: 21, fill: 'none', stroke: C.up2, 'stroke-width': 5 }), S('circle', { cx: 58, cy: y + 21, r: 21, fill: 'none', stroke: h ? C.acc : C.sup, 'stroke-width': 5, 'stroke-dasharray': f * 1.32 + ' 200', transform: `rotate(-90 58 ${y + 21})` }), S('text', { x: 58, y: y + z(27, 28), 'text-anchor': 'middle', 'font-size': z(16, 20), class: 'num' }, f), S('text', { x: 96, y: y + 15, 'font-size': z(16, 21) }, n), R(96, y + 25, 330, 9, C.up2), R(96, y + 25, 275 * w, 9, h ? C.acc : C.sup), S('line', { x1: 371, x2: 371, y1: y + 18, y2: y + 41, stroke: C.fg, 'stroke-width': 1.5 })); });
    s.append(S('path', { d: 'M438 66C520 80 520 170 446 190', fill: 'none', stroke: C.fg, 'stroke-width': 1.8, 'stroke-dasharray': '5 5' }), S('path', { d: 'M458 180L445 190L460 198', fill: 'none', stroke: C.fg, 'stroke-width': 1.8 }), R(466, 108, 66, 34, C.fg, 17), S('text', { x: 499, y: z(131, 132), 'text-anchor': 'middle', 'font-size': z(16, 20), style: 'fill:' + C.bg }, tr('16h', '16 س')));
  }, 1);
  V['thumb-stc'] = el => thumb(el, 560, 310, s => {
    const X = i => i / 13 * 560, Y = v => 300 - v / 60000 * 205; [[1, C.acc], [0, C.sup]].forEach(([j, c]) => s.append(S('path', { d: area(TVALL[j], X, Y, 310), fill: c, opacity: .2 }), S('path', { d: path(TVALL[j], X, Y), fill: 'none', stroke: c, 'stroke-width': 3 })));
    s.append(S('text', { x: 28, y: 66, 'font-size': 44, class: 'num', 'letter-spacing': '-1.5' }, tr('1M+ sessions', '+1M')), S('text', { x: 30, y: z(92, 95), 'font-size': z(16, 20), style: 'fill:' + C.dim }, tr('movies and series, month by month', 'جلسة، أفلام ومسلسلات شهريًا')));
  }, 1);
  V['thumb-eco'] = el => thumb(el, 560, 310, s => {
    const X = i => 30 + i / 15 * 395, Y = v => 290 - v / 3500 * 225; [['non', C.acc, '+111%', tr('non-oil', 'غير نفطي')], ['oil', C.sup, '+24%', tr('oil', 'نفطي')]].forEach(([k, c, t, n]) => s.append(S('path', { d: path(ECO[k], X, Y), fill: 'none', stroke: c, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }), S('circle', { cx: X(15), cy: Y(ECO[k][15]), r: 6, fill: c }), S('text', { x: 442, y: Y(ECO[k][15]) + 8, 'font-size': 28, class: 'num', 'letter-spacing': '-1' }, t), S('text', { x: 443, y: Y(ECO[k][15]) + z(30, 33), 'font-size': z(15, 21), style: 'fill:' + C.dim }, n)));
    s.append(S('text', { x: 30, y: z(300, 302), 'font-size': z(14, 20), style: 'fill:' + C.dim }, '2010'), S('text', { x: 425, y: z(300, 302), 'text-anchor': 'end', 'font-size': z(14, 20), style: 'fill:' + C.dim }, '2025'));
  }, 1);
  V['thumb-accred'] = el => thumb(el, 760, 310, s => {
    s.append(R(40, 34, 680, 320, C.bg, 12), S('line', { x1: 210, x2: 210, y1: 34, y2: 310, stroke: C.rule }));
    [0, 1, 2].forEach(i => { if (!i) s.append(R(52, 54, 146, 38, C.up2, 8)); s.append(S('text', { x: 125, y: 79 + i * 44, 'text-anchor': 'middle', 'font-size': 16 }, tr('Program ', 'برنامج ') + 'ABC'[i])); });
    [3, 3, 2, 1].forEach((n, i) => { const y = 76 + i * 60; s.append(S('text', { x: 236, y: y + 6, 'font-size': z(17, 19) }, [tr('Program overview', 'وصف البرنامج'), tr('Learning outcomes', 'مخرجات التعلم'), tr('Course files', 'ملفات المقررات'), tr('Assessment results', 'نتائج التقويم')][i])); for (let k = 0; k < 3; k++) s.append(R(470 + k * 52, y - 3, 46, 7, k < n ? n < 3 && k === n - 1 ? C.acc : C.sup : C.up2)); s.append(S('circle', { cx: 672, cy: y, r: 13, fill: n === 3 ? C.sup : 'none', stroke: n === 3 ? C.sup : C.rule, 'stroke-width': 1.5 })); if (n === 3) s.append(S('path', { d: `M666 ${y}l4 5 8-9`, fill: 'none', stroke: C.bg, 'stroke-width': 2.4 })); });
  }, 0, '214 34 506 262');
  V['thumb-grad'] = el => { const i = H('img'); i.src = 'assets/img/gradbase-home.webp'; i.alt = ''; i.style.cssText = 'width:100%;height:100%;object-fit:cover'; el.append(i); };

  /* ── About ──────────────────────────────────────────────────── */
  V.loop = el => {
    const T = [['Ask', 'أسأل', 'Who needs this, and what will they decide with it?', 'من يحتاج هذا؟ وماذا سيقرر به؟'], ['Check', 'أتحقق', 'Is the data telling the truth, or giving the answer away?', 'هل البيانات صادقة أم تكشف الجواب؟'], ['Build', 'أبني', 'The smallest thing that works: a model, a dashboard, a workflow.', 'أصغر حل ينجح: نموذج أو لوحة أو سير عمل.'], ['Explain', 'أشرح', 'If I can’t explain the result, it isn’t finished.', 'إن لم أستطع شرح النتيجة فهي لم تكتمل.']];
    const s = svg(400, 330, { class: 'loop' }), p = H('p', 'dim'); p.style.cssText = 'min-height:3.2em;margin-top:12px'; p.setAttribute('aria-live', 'polite');
    s.append(S('circle', { cx: 200, cy: 162, r: 112, fill: 'none', stroke: C.rule, 'stroke-width': 1.5 }));
    [45, 135, 225, 315].forEach(a => { const r = a * Math.PI / 180, x = 200 + 112 * Math.cos(r), y = 162 + 112 * Math.sin(r); s.append(S('path', { d: 'M-5 -6L5 0L-5 6', fill: 'none', stroke: C.sup, 'stroke-width': 2, transform: `translate(${x} ${y}) rotate(${a + 90})` })); });
    const gs = T.map((t, i) => { const r = (i * 90 - 90) * Math.PI / 180, x = 200 + 112 * Math.cos(r), y = 162 + 112 * Math.sin(r), g = S('g', { tabindex: 0, role: 'button', 'aria-label': tr(t[0], t[1]) }); g.append(S('circle', { cx: x, cy: y, r: 45 }), S('text', { x, y: y + 6, 'text-anchor': 'middle', class: 'num' }, tr(t[0], t[1]))); const on = () => { gs.forEach(k => k.classList.toggle('on', k === g)); p.textContent = tr(t[2], t[3]); }; g.onclick = g.onfocus = g.onpointerenter = on; s.append(g); return g; });
    el.append(s, p); gs[0].onclick();
  };
  V.network = el => {
    const TL = [['Python', [0, 2, 4]], ['pandas', [0, 4]], ['scikit-learn', [0]], ['Power BI, DAX', [5]], ['SQL, MySQL', [6]], ['NetworkX, Streamlit', [4]], ['JavaScript', [0, 2, 3, 6]], ['React, TypeScript', [1]], ['PHP', [6]], ['Flask, OpenAI API', [6]], ['SharePoint, M365', [3]]];
    const PJ = [['Nabd AlNazeel', 'نبض النزيل', 'nabd-alnazeel'], ['FlowSense', 'FlowSense', 'flowsense'], ['STC TV', 'STC TV', 'stc-tv'], ['Accreditation', 'الاعتماد', 'accreditation-platform'], ['Exam Scheduling', 'جدولة الاختبارات', 'exam-scheduling'], ['Saudi economy', 'اقتصاد السعودية', 'saudi-economy'], ['GRADBASE', 'GRADBASE', 'gradbase']];
    const w = narrow.matches ? 430 : 620, s = svg(w, 370, { class: 'net' }), lx = narrow.matches ? 150 : 170, rx = w - (narrow.matches ? 132 : 150), yT = i => 18 + i * 33.5, yP = i => 26 + i * 53, links = [], tg = [], pg = [];
    TL.forEach(([, ps], i) => ps.forEach(p => { const g = S('g'); g.append(S('path', { d: `M${lx + 12} ${yT(i)}C${(lx + rx) / 2} ${yT(i)} ${(lx + rx) / 2} ${yP(p)} ${rx - 12} ${yP(p)}` })); s.append(g); links.push([g, i, p]); }));
    const hot = f => { const T = new Set, P = new Set; links.forEach(([g, t, p]) => { const o = f && f(t, p); g.classList.toggle('hot', !!o); g.classList.toggle('off', !!f && !o); if (o) { T.add(t); P.add(p); s.insertBefore(g, tg[0]); } }); tg.forEach((g, i) => { g.classList.toggle('on', !!f && T.has(i)); g.classList.toggle('off', !!f && !T.has(i)); }); pg.forEach((g, i) => { g.classList.toggle('on', !!f && P.has(i)); g.classList.toggle('off', !!f && !P.has(i)); }); };
    const wire = (g, f) => { g.onpointerenter = g.onfocus = () => hot(f); g.onpointerleave = g.onblur = () => hot(null); };
    TL.forEach(([t], i) => { const g = S('g', { tabindex: 0 }); g.append(S('circle', { cx: lx, cy: yT(i), r: 5 }), S('text', { x: lx - 15, y: yT(i) + 5, 'text-anchor': 'end' }, t)); wire(g, a => a === i); s.append(g); tg.push(g); });
    PJ.forEach(([e, a, u], i) => { const g = S('a', { href: '#/projects/' + u }); if (touch) g.append(S('rect', { x: rx - 16, y: yP(i) - 26, width: w - rx + 16, height: 52, fill: 'transparent' })); g.append(S('circle', { cx: rx, cy: yP(i), r: 8 }), S('text', { x: rx + 18, y: yP(i) + 6, 'text-anchor': 'start', class: 'num' }, tr(e, a))); if (ar()) g.lastChild.setAttribute('direction', 'ltr'); wire(g, (_, p) => p === i); s.append(g); pg.push(g); });
    el.append(s);
  };

  /* ── Certificates: a cloud made of the home page dots ───────── */
  V.cloud = el => {
    const s = svg(460, 300, { 'aria-hidden': 'true', class: 'cloud' }), blobs = [[140, 190, 74], [218, 130, 92], [318, 176, 88]];
    const inside = (x, y) => y < 262 && (blobs.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r) || (x > 138 && x < 322 && y > 180));
    const tick = (x, y) => { const d = (ax, ay, bx, by) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); }; return Math.min(d(178, 172, 214, 208), d(214, 208, 282, 128)) < 11; };
    for (let i = 0; i < 1500; i++) { const a = i * 2.39996, q = 6.1 * Math.sqrt(i), x = 230 + q * Math.cos(a), y = 160 + q * Math.sin(a); if (!inside(x, y)) continue; const t = tick(x, y); s.append(S('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: t ? 3.5 : 2.3, fill: t ? C.acc : C.sup, style: `animation-delay:${(q * 2.6 + (t ? 260 : 0)).toFixed(0)}ms` })); }
    el.append(s);
  };

  /* ── Experience timeline ────────────────────────────────────── */
  V.gantt = el => {
    const T0 = 0, T1 = 24; // months from January 2025
    const E = [
      [21, 24, 'Service Management Specialist', 'أخصائي إدارة خدمات', 'October 2026 to present', 'أكتوبر 2026 حتى الآن', 'Tamheer trainee at Najran University’s Deanship of Development and Quality.', 'متدربة ضمن برنامج تمهير في عمادة التطوير والجودة بجامعة نجران.', ['Academic accreditation platform', 'Smart Quality Portal'], ['منصة الاعتماد الأكاديمي', 'بوابة الجودة الذكية'], 'accreditation-platform'],
      [0, 18, 'BSc Information Systems, since 2022', 'بكالوريوس نظم المعلومات، منذ 2022', '2022 to June 2026', '2022 إلى يونيو 2026', 'Najran University. GPA 4.99 out of 5.00 with First-Class Honors.', 'جامعة نجران. المعدل 4.99 من 5.00 مع مرتبة الشرف الأولى.', [], [], null],
      [12, 17, 'Cybersecurity trainee', 'متدربة أمن سيبراني', 'January to May 2026', 'يناير إلى مايو 2026', 'Najran University, Deanship of Information Technology and Communications.', 'جامعة نجران، عمادة تقنية المعلومات والاتصالات.', ['Governance, risk and compliance', 'Security monitoring', 'Vulnerability assessment', 'Web application firewall', 'Forescout access control', 'Awareness campaigns'], ['الحوكمة والمخاطر والالتزام', 'المراقبة الأمنية', 'تقييم الثغرات', 'جدار حماية تطبيقات الويب', 'Forescout للتحكم في الوصول', 'حملات التوعية'], null],
      [0, 12, 'GRADBASE', 'GRADBASE', 'January to December 2025', 'يناير إلى ديسمبر 2025', 'Graduation project library with GradBot.', 'مكتبة لمشاريع التخرج مع GradBot.', ['PHP', 'MySQL', 'Flask', 'OpenAI API'], null, 'gradbase'],
      [6, 17, 'Smart Exam Scheduling', 'الجدولة الذكية للاختبارات', 'July 2025 to May 2026', 'يوليو 2025 إلى مايو 2026', 'Clash-free timetables for 300+ students.', 'جداول بلا تعارض لأكثر من 300 طالب.', ['Python', 'NetworkX', 'Streamlit'], null, 'exam-scheduling'],
[18, 19, 'FlowSense', 'FlowSense', 'July 2026', 'يوليو 2026', 'Interactive prototype built in the Kanz AI training hackathon.', 'نموذج أولي تفاعلي بُني في هاكاثون Kanz AI التدريبي.', ['React', 'TypeScript'], null, 'flowsense'],
      [23, 24, 'Nabd AlNazeel', 'نبض النزيل', 'December 2026', 'ديسمبر 2026', 'Final project of a machine learning workshop.', 'المشروع الختامي لورشة تعلّم الآلة.', ['Python', 'scikit-learn', 'JavaScript'], null, 'nabd-alnazeel'],
    ];
    const g = H('div', 'gantt'), ax = H('div', 'gx'), d = H('div', 'gd'), side = ar() ? 'right' : 'left', X = m => (m - T0) / (T1 - T0) * 100 + '%';
    [['Jan 2025', 'يناير 2025', 0], ['Jul', 'يوليو', 6], ['Jan 2026', 'يناير 2026', 12], ['Jul', 'يوليو', 18]].forEach(([e, a, m]) => { const s = H('span', '', tr(e, a)); s.style[side] = X(m); ax.append(s); }); g.append(ax);
    const bs = [];
    const show = i => { bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const e = E[i], l = H('div'), u = H('ul'); l.append(H('h2', '', tr(e[2], e[3])), H('p', '', tr(e[4], e[5])), H('p', '', tr(e[6], e[7]))); if (e[10]) { const a = H('a', '', tr('Open the project', 'افتح المشروع')); a.href = '#/projects/' + e[10]; l.append(a); } u.append(...(ar() && e[9] || e[8]).map(t => H('li', '', t))); d.replaceChildren(l, u); if (narrow.matches) bs[i].parentNode.after(d); };
    E.forEach((e, i) => { const r = H('div', 'gr'), b = btn('', () => show(i)), w = (e[1] - e[0]) / 24; if (narrow.matches) { r.append(H('em', '', tr(e[2], e[3]))); b.setAttribute('aria-label', tr(e[2], e[3])); r.onclick = () => show(i); } else b.append(H('span', '', tr(e[2], e[3]))); b.style[side] = X(e[0]); b.style.width = w * 100 + '%'; b.className = w < .2 ? 'outl' : ''; b.onpointerenter = () => { if (matchMedia('(hover:hover)').matches) show(i); }; r.append(b); g.append(r); bs.push(b); });
    d.setAttribute('aria-live', 'polite'); el.append(g); if (!narrow.matches) el.append(d); show(0);
  };
})();
