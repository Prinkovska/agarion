(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = JSON.parse($('#dict').textContent), lang = document.documentElement.dataset.lang, KEY = 'agarion-cart';
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  /* ---------- Кошик ---------- */
  let mem = [];
  const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((i) => Number.isInteger(i.id) && i.qty > 0) : []; } catch { return mem; } };
  const write = (a) => { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* приватний режим */ } badge(); };
  const clamp = (v) => Math.min(99999, Math.max(1, Math.round(Number(v)) || 1));
  const badge = () => { const n = read().length, b = $('.cart-n'); b.textContent = n; b.hidden = !n; marks(); document.dispatchEvent(new Event('cart')); };
  // Кнопка товару, який уже в кошику, каже про це, а повторний клік відкриває кошик
  const mark = (b, on) => {
    b.dataset.label ||= b.textContent; b.dataset.aria ||= b.getAttribute('aria-label') || '';
    b.classList.toggle('in', on); b.textContent = on ? D.in_cart : b.dataset.label;
    const name = b.dataset.aria.split(': ').slice(1).join(': '), text = on ? `${D.in_cart}${name ? `: ${name}` : ''}. ${D.open_cart}` : b.dataset.aria;
    if (text) b.setAttribute('aria-label', text); else b.removeAttribute('aria-label');
  };
  const marks = () => { const a = read(); $$('.js-add').forEach((b) => mark(b, a.some((x) => x.id === Number(b.dataset.id)))); };
  let timer;
  const toast = (text) => { const t = $('.toast'); t.textContent = text; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2600); };
  badge();
  addEventListener('storage', (e) => { if (e.key === KEY) { badge(); if ($('.js-cart')) drawCart(); } });

  /* ---------- Кліки ---------- */
  const leadDlg = $('#lead-dlg'), searchDlg = $('#search-dlg'), nav = $('.nav'), burger = $('.burger');
  const menu = (on) => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
  document.addEventListener('click', (e) => {
    const at = (s) => e.target.closest(s);
    let b;
    if ((b = at('.js-add.in'))) location.href = $('.cart-link').href;
    else if ((b = at('.js-add'))) {
      const id = Number(b.dataset.id), qty = b.dataset.qty ? clamp($(b.dataset.qty).value) : 1, a = read(), i = a.find((x) => x.id === id);
      if (i) i.qty = clamp(i.qty + qty); else a.push({ id, qty });
      write(a); toast(D.added);
    } else if ((b = at('.js-lead'))) {
      const f = $('form', leadDlg); let h = f.elements.product_id;
      if (!h) f.append((h = el('input', { type: 'hidden', name: 'product_id' })));
      h.value = b.dataset.product || '';
      if (b.dataset.name && !f.elements.message.value) f.elements.message.value = `${b.dataset.name}: `;
      leadDlg.showModal();
    } else if (at('.js-search-open')) { searchDlg.showModal(); $('#q').focus(); }
    else if (at('.js-close') || e.target === leadDlg || e.target === searchDlg) (at('dialog') || e.target).close();
    else if (at('.burger')) menu(!nav.classList.contains('open'));
    else if ((b = at('.sub-toggle'))) b.setAttribute('aria-expanded', b.parentElement.classList.toggle('open'));
    else if ((b = at('.js-thumb'))) {
      $('.stage-pic img').src = b.dataset.src;
      $$('.js-thumb').forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true');
    } else if ((b = at('.js-copy'))) navigator.clipboard?.writeText($('.js-req').textContent.replace(/\u00a0/g, ' ')).then(() => toast(D.copied), () => {});
    else if ((b = at('.js-drop'))) write(read().filter((x) => x.id !== Number(b.dataset.id)));
    else if ((b = at('[data-step]'))) { const i = $('input', b.parentElement); i.value = clamp(Number(i.value) + Number(b.dataset.step)); i.dispatchEvent(new Event('change', { bubbles: true })); }
    if (!at('.has-sub')) { $('.has-sub.open')?.classList.remove('open'); $('.sub-toggle')?.setAttribute('aria-expanded', 'false'); }
  });
  // Змінили кількість на сторінці товару: кнопка знову додає
  document.addEventListener('change', (e) => { if (e.target.id === 'qty') $$('.js-add[data-qty]').forEach((b) => mark(b, false)); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (nav.classList.contains('open')) { menu(false); burger.focus(); } $('.has-sub.open')?.classList.remove('open'); } });

  /* ---------- Живий бланк: вибір спільний із кошиком ---------- */
  const blank = $('.js-blank');
  if (blank) {
    const rows = $$('.picks li', blank), picked = () => blank.elements.direction?.value || $('[name=direction]:checked', blank)?.value || '';
    const sync = () => { const a = read(); rows.forEach((li) => { const i = $('input', li); i.checked = a.some((x) => x.id === Number(i.value)); }); $('.js-n', blank).textContent = a.length; $('.bl-sum', blank).hidden = !a.length; const v = $('.js-dd-need', blank), one = a.length === 1 && rows.find((li) => $('input', li).checked); v.textContent = one ? one.textContent.trim() : a.length ? `${v.dataset.picked}: ${a.length}` : v.dataset.none; };
    const phone = matchMedia('(max-width:860px)');
    const list = () => { const lab = $('[name=direction]:checked', blank); if (lab) $('.js-dd-lab', blank).textContent = lab.parentElement.textContent.trim(); let i = 0; const d = picked(); rows.forEach((li) => { const ok = (!d || li.dataset.dirs.split(' ').includes(d)) && i < (phone.matches ? 12 : 4); li.hidden = !ok; li.classList.toggle('x4', ok && ++i === 4); }); };
    blank.addEventListener('change', (e) => {
      if (e.target.type === 'radio') { list(); document.dispatchEvent(new CustomEvent('direction', { detail: { slug: picked(), from: 'blank' } })); }
      if (e.target.type === 'checkbox') { const id = Number(e.target.value), a = read(); write(e.target.checked ? [...a, { id, qty: 1 }] : a.filter((x) => x.id !== id)); }
    });
    document.addEventListener('direction', (e) => { if (e.detail.from === 'blank' || !e.detail.slug) return; const r = $$('[name=direction]', blank).find((x) => x.value === e.detail.slug); if (r) { r.checked = true; list(); } });
    document.addEventListener('cart', sync); phone.addEventListener('change', list); list(); sync();
    // На телефоні обидва вибори згорнуто у випадні списки
    const open = (b) => $$('.js-dd', blank).forEach((x) => x.setAttribute('aria-expanded', String(x === b && x.getAttribute('aria-expanded') !== 'true')));
    document.addEventListener('click', (e) => { const b = e.target.closest('.js-dd'); if (b) open(b); else if (!e.target.closest('.picks')) open(null); });
    blank.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(null); });
  }
  const pickedBox = $('.js-picked');
  if (pickedBox) {
    const draw = async () => {
      const a = read(); $('.js-picked-none').hidden = a.length > 0;
      const go = $('button[type=submit]', pickedBox.closest('form')); go.dataset.text = a.length ? D.bl_btn : D.pick_btn; if (!go.disabled) go.textContent = go.dataset.text; // порожній перелік: просимо підібрати, повний: порахувати
      if (!a.length) return pickedBox.replaceChildren();
      try {
        const { items } = await (await fetch(`/api/products?lang=${lang}&ids=${a.map((i) => i.id).join(',')}`)).json();
        pickedBox.replaceChildren(...a.filter((x) => items.some((p) => p.id === x.id)).map((x) => {
          const p = items.find((y) => y.id === x.id), b = el('button', { type: 'button', className: 'js-drop', textContent: '×' }); b.dataset.id = x.id; b.setAttribute('aria-label', `${D.remove}: ${p.name}`);
          return el('li', {}, el('span', { textContent: p.name }), el('span', { textContent: x.qty }), b);
        }));
      } catch { /* список лишається в кошику */ }
      return undefined;
    };
    document.addEventListener('cart', draw); draw();
  }

  /* ---------- Шапка стає напівпрозорою, щойно сторінку зрушили ---------- */
  const top = $('.top'), glass = () => top.classList.toggle('scrolled', scrollY > 8);
  if (top) { addEventListener('scroll', glass, { passive: true }); glass(); }

  /* ---------- Нагору; на головній панель доповнює epic.js ---------- */
  const rail = $('.js-rail'), far = () => rail.classList.toggle('on', scrollY > innerHeight * 0.7);
  $('.js-up').addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  addEventListener('scroll', far, { passive: true }); far();

  /* ---------- Стрілки там, де ряд гортається вбік ---------- */
  $$('.cross ul, .goods ul, .latest .news-grid').forEach((row) => {
    const box = el('div', { className: `slide${row.classList.contains('jump') ? ' slide-wide' : ''}` }); row.before(box);
    const arrow = (dir) => { const b = el('button', { type: 'button', className: `slide-b ${dir > 0 ? 'next' : 'prev'}`, tabIndex: -1, hidden: true }); b.setAttribute('aria-hidden', 'true'); b.addEventListener('click', () => row.scrollBy({ left: dir * row.clientWidth * 0.7, behavior: 'smooth' })); return b; };
    const prev = arrow(-1), next = arrow(1); box.append(row, prev, next);
    const upd = () => { const max = row.scrollWidth - row.clientWidth; prev.hidden = next.hidden = max < 5; prev.classList.toggle('end', row.scrollLeft < 5); next.classList.toggle('end', row.scrollLeft > max - 5); };
    row.addEventListener('scroll', upd, { passive: true }); const ro = new ResizeObserver(upd); ro.observe(row); [...row.querySelectorAll('li')].forEach((x) => ro.observe(x)); upd();
  });

  /* ---------- Живий пошук ---------- */
  const q = $('#q'), found = $('#found');
  let wait, ctl;
  q.addEventListener('input', () => {
    clearTimeout(wait); ctl?.abort();
    const v = q.value.trim();
    if (v.length < 2) return found.replaceChildren();
    wait = setTimeout(async () => {
      ctl = new AbortController();
      try {
        const r = await (await fetch(`/api/search?lang=${lang}&q=${encodeURIComponent(v)}`, { signal: ctl.signal })).json();
        const rows = r.items.map((p) => {
          const pic = p.image ? el('img', { src: p.image, alt: '' }) : el('i'); if (!p.image) pic.style.background = p.color;
          return el('a', { href: p.url }, pic, el('span', {}, p.name, el('small', { textContent: `${D.sku} ${p.sku}` })));
        });
        if (r.total > r.items.length) rows.push(el('a', { href: `${q.form.action}?q=${encodeURIComponent(v)}`, textContent: `${D.search_all} (${r.total})` }));
        found.replaceChildren(...(rows.length ? rows : [el('p', { textContent: D.search_none })]));
      } catch (e) { if (e.name !== 'AbortError') found.replaceChildren(el('p', { textContent: D.e_net })); }
    }, 180);
  });

  /* ---------- Сторінка кошика ---------- */
  async function drawCart() {
    const box = $('.js-cart'), cart = read(), show = (on) => { box.hidden = !on; $('.js-cart-empty').hidden = on; };
    if (!cart.length) return show(false);
    let items;
    try { items = (await (await fetch(`/api/products?lang=${lang}&ids=${cart.map((i) => i.id).join(',')}`)).json()).items; } catch { return toast(D.e_net); }
    const live = cart.filter((c) => items.some((p) => p.id === c.id));
    if (live.length !== cart.length) write(live);
    show(live.length > 0);
    $('.js-lines').replaceChildren(...live.map((c) => {
      const p = items.find((x) => x.id === c.id);
      const input = el('input', { type: 'number', min: 1, max: 99999, value: c.qty, inputMode: 'numeric' }); input.setAttribute('aria-label', `${D.qty}: ${p.name}`);
      input.addEventListener('change', () => { input.value = clamp(input.value); write(read().map((x) => (x.id === c.id ? { ...x, qty: clamp(input.value) } : x))); });
      const step = (n, s) => { const b = el('button', { type: 'button', textContent: s }); b.dataset.step = n; b.setAttribute('aria-label', n > 0 ? '+1' : '−1'); return b; };
      const del = el('button', { type: 'button', className: 'link-btn', textContent: D.remove }); del.setAttribute('aria-label', `${D.remove}: ${p.name}`);
      del.addEventListener('click', () => { write(read().filter((x) => x.id !== c.id)); drawCart(); });
      return el('li', {}, el('span', {}, el('a', { href: p.url }, el('b', { textContent: p.name })), el('br'), `${D.sku} ${p.sku}${p.form ? `, ${p.form}` : ''}`, el('br'), p.price), el('div', { className: 'qty' }, step(-1, '−'), input, step(1, '+')), del);
    }));
    return undefined;
  }
  if ($('.js-cart')) drawCart();

  /* ---------- Маска телефону: +380 67 123 45 67; інший код країни вводиться вільно ---------- */
  $$('input[type=tel]:not([data-intl])').forEach((i) => i.addEventListener('input', () => {
    const end = i.selectionStart === i.value.length, raw = i.value;
    let d = raw.replace(/\D/g, '');
    if (!end) return;
    if (raw.trim().startsWith('+') && !'380'.startsWith(d.slice(0, 3))) { i.value = `+${d.slice(0, 15)}`; return; }
    if (!d) { i.value = raw.trim().startsWith('+') ? '+' : ''; return; }
    if (raw.trim().startsWith('+') && d.length <= 3) return;
    if (d.startsWith('0')) d = `38${d}`; else if (!'380'.startsWith(d.slice(0, 3))) d = `380${d}`;
    d = d.slice(0, 12);
    i.value = `+${[d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean).join(' ')}`;
  }));

  /* ---------- Надсилання форм ---------- */
  let cap;
  const captcha = () => (cap ??= new Promise((ok, no) => { const s = el('script', { src: `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(D.captcha)}`, onload: () => window.grecaptcha.ready(ok), onerror: no }); document.head.append(s); }));
  if (D.captcha) document.addEventListener('focusin', (e) => { if (e.target.closest('.js-form')) captcha().catch(() => {}); });
  const setErr = (input, text) => {
    const p = $('.err', input.closest('.field')); if (!p) return;
    p.id ||= `${input.id}-err`; p.textContent = text || ''; p.hidden = !text;
    if (text) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', p.id); } else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  };
  document.addEventListener('input', (e) => { if (e.target.matches('.js-form [aria-invalid]')) setErr(e.target, ''); });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest('.js-form'); if (!f) return;
    e.preventDefault();
    const out = $('.form-status', f), btn = $('button[type=submit]', f), label = btn.textContent, body = Object.fromEntries(new FormData(f));
    const say = (t, c) => { out.textContent = t; out.className = `form-status ${c}`; };
    const errs = {};
    $$('input[required]', f).forEach((i) => { if (!i.value.trim()) errs[i.name] = D.e_required; });
    if (!body.phone && body.reply_via && body.reply_via !== 'Email') errs.phone = D.e_via;
    if (body.phone && body.phone.replace(/\D/g, '').length < (lang === 'en' ? 7 : 10)) errs.phone = D.e_phone;
    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email)) errs.email = D.e_email;
    const mark = (x) => { $$('.field input', f).forEach((i) => setErr(i, x[i.name])); $('[aria-invalid]', f)?.focus(); };
    mark(errs);
    if (Object.keys(errs).length) return say(D.e_form, 'bad');
    if (f.dataset.kind === 'order') body.items = read();
    if (f.dataset.kind === 'quote') { body.quote = 1; body.items = read(); }
    btn.disabled = true; btn.textContent = D.sending; say('', '');
    try {
      if (D.captcha) { try { await captcha(); body.captcha = await window.grecaptcha.execute(D.captcha, { action: f.dataset.kind }); } catch { /* рішення ухвалить сервер */ } }
      const r = await fetch(f.getAttribute('action'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) { mark(d.fields || {}); return say(d.error || D.e_net, 'bad'); }
      if (d.url) { write([]); location.href = d.url; return undefined; }
      $$('input:not([type=hidden],[type=radio],[type=checkbox]),textarea', f).forEach((i) => { i.value = ''; }); if (f.dataset.kind === 'quote') write([]); say(f.dataset.ok || D.lead_ok, 'good');
    } catch { say(D.e_net, 'bad'); } finally { btn.disabled = false; btn.textContent = btn.dataset.text || label; }
    return undefined;
  });

  /* ---------- Дрібниці ---------- */
  const fl = $('.js-filters');
  if (fl) { fl.addEventListener('change', (e) => { if (e.target.type === 'checkbox') fl.requestSubmit(); }); if (matchMedia('(max-width:860px)').matches && !location.search) fl.closest('details').open = false; fl.dataset.ready = '1'; }
  const mb = $('.js-motion'), on = document.documentElement.classList.contains('motion');
  if (mb && document.body.classList.contains('is-epic')) {
    mb.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches; mb.textContent = on ? D.motion_off : D.motion_on;
    mb.addEventListener('click', () => { try { localStorage.setItem('motion', on ? 'off' : 'on'); } catch { /* */ } location.reload(); });
  }
})();
