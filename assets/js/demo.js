/* Лише для демоверсії: відповідає на запити сторінок замість сервера, нічого нікуди не надсилає. */
(() => {
  const DATA = {"uk":[{"id":1,"name":"Реагент для оксидазного тесту","sku":"DEMO-001","url":"/product/reahent-dlia-oksydaznoho-testu","form":"Флакон","image":"","color":"#0b6a9c","price":"Ціна за запитом"},{"id":2,"name":"Реактив Ковача для індольної проби","sku":"DEMO-002","url":"/product/reaktyv-kovacha-dlia-indolnoi-proby","form":"Флакон","image":"","color":"#0b6a9c","price":"Ціна за запитом"},{"id":3,"name":"Смужки для оксидазного тесту","sku":"DEMO-003","url":"/product/smuzhky-dlia-oksydaznoho-testu","form":"Тест-смужка","image":"","color":"#0b6a9c","price":"Ціна за запитом"},{"id":4,"name":"Кров’яний агар","sku":"DEMO-004","url":"/product/krovianyi-ahar","form":"Чашка Петрі","image":"","color":"#0a357f","price":"Ціна за запитом"},{"id":5,"name":"Середовище Ендо","sku":"DEMO-005","url":"/product/seredovyshche-endo","form":"Чашка Петрі","image":"","color":"#0a357f","price":"100 ₴"},{"id":6,"name":"Агар Сабуро","sku":"DEMO-006","url":"/product/ahar-saburo","form":"Чашка Петрі","image":"","color":"#0a357f","price":"Ціна за запитом"},{"id":7,"name":"Агар Мюллера — Хінтона","sku":"DEMO-007","url":"/product/ahar-miullera-khintona","form":"Чашка Петрі","image":"","color":"#0a357f","price":"Ціна за запитом"},{"id":8,"name":"Біоіндикатор парової стерилізації","sku":"DEMO-008","url":"/product/bioindykator-parovoi-sterylizatsii","form":"Ампула","image":"","color":"#1257c4","price":"Ціна за запитом"},{"id":9,"name":"Біоіндикатор повітряної стерилізації","sku":"DEMO-009","url":"/product/bioindykator-povitrianoi-sterylizatsii","form":"Тест-смужка","image":"","color":"#1257c4","price":"Ціна за запитом"},{"id":10,"name":"Пептонна вода","sku":"DEMO-010","url":"/product/peptonna-voda","form":"Флакон","image":"","color":"#0c2244","price":"Ціна за запитом"},{"id":11,"name":"Фізіологічний розчин для розведень","sku":"DEMO-011","url":"/product/fiziolohichnyi-rozchyn-dlia-rozveden","form":"Флакон","image":"","color":"#0c2244","price":"Ціна за запитом"}],"en":[{"id":1,"name":"Oxidase test reagent","sku":"DEMO-001","url":"/en/product/reahent-dlia-oksydaznoho-testu","form":"Vial","image":"","color":"#0b6a9c","price":"Price on request"},{"id":2,"name":"Kovacs reagent for the indole test","sku":"DEMO-002","url":"/en/product/reaktyv-kovacha-dlia-indolnoi-proby","form":"Vial","image":"","color":"#0b6a9c","price":"Price on request"},{"id":3,"name":"Oxidase test strips","sku":"DEMO-003","url":"/en/product/smuzhky-dlia-oksydaznoho-testu","form":"Test strip","image":"","color":"#0b6a9c","price":"Price on request"},{"id":4,"name":"Blood agar","sku":"DEMO-004","url":"/en/product/krovianyi-ahar","form":"Petri dish","image":"","color":"#0a357f","price":"Price on request"},{"id":5,"name":"Endo agar","sku":"DEMO-005","url":"/en/product/seredovyshche-endo","form":"Petri dish","image":"","color":"#0a357f","price":"Price on request"},{"id":6,"name":"Sabouraud agar","sku":"DEMO-006","url":"/en/product/ahar-saburo","form":"Petri dish","image":"","color":"#0a357f","price":"Price on request"},{"id":7,"name":"Mueller-Hinton agar","sku":"DEMO-007","url":"/en/product/ahar-miullera-khintona","form":"Petri dish","image":"","color":"#0a357f","price":"Price on request"},{"id":8,"name":"Steam sterilisation biological indicator","sku":"DEMO-008","url":"/en/product/bioindykator-parovoi-sterylizatsii","form":"Ampoule","image":"","color":"#1257c4","price":"Price on request"},{"id":9,"name":"Dry heat biological indicator","sku":"DEMO-009","url":"/en/product/bioindykator-povitrianoi-sterylizatsii","form":"Test strip","image":"","color":"#1257c4","price":"Price on request"},{"id":10,"name":"Peptone water","sku":"DEMO-010","url":"/en/product/peptonna-voda","form":"Vial","image":"","color":"#0c2244","price":"Price on request"},{"id":11,"name":"Saline for dilutions","sku":"DEMO-011","url":"/en/product/fiziolohichnyi-rozchyn-dlia-rozveden","form":"Vial","image":"","color":"#0c2244","price":"Price on request"}]}, FILES = true, to = (u) => '/agarion' + u;
  const EN = document.documentElement.lang === 'en', list = DATA[EN ? 'en' : 'uk'], pre = EN ? '/en' : '';
  const NOTE = EN ? 'Demo version: the data was not sent anywhere.' : 'Це демоверсія: дані нікуди не надіслано.';
  const el = (tag, p) => Object.assign(document.createElement(tag), p);
  const keep = { get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* без сховища */ } } };

  /* ---------- Відповіді сервера ---------- */
  const real = window.fetch.bind(window), json = (d) => Promise.resolve(new Response(JSON.stringify(d)));
  window.fetch = (u, o) => {
    if (typeof u !== 'string' || !u.startsWith('/api/')) return real(u, o);
    const url = new URL(u, 'https://x'), show = (ids) => ids.map((i) => list.find((p) => p.id === Number(i))).filter(Boolean).map((p) => ({ ...p, url: to(p.url) }));
    if (url.pathname === '/api/search') {
      const q = url.searchParams.get('q').toLowerCase(), hit = [...new Set(Object.values(DATA).flatMap((a) => a.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(q)).map((p) => p.id)))];
      return json({ total: hit.length, items: show(hit.slice(0, 6)) });
    }
    if (url.pathname === '/api/products') return json({ items: show(url.searchParams.get('ids').split(',')) });
    if (url.pathname === '/api/order') { const b = JSON.parse(o.body); keep.set('demo-order', { email: b.email, items: b.items }); return json({ ok: true, url: to(`${pre}/thanks`) }); }
    return json({ ok: true });
  };
  const sent = EN ? 'Request sent. A manager will reply by email.' : 'Запит надіслано. Менеджер зв’яжеться з вами.';
  document.querySelectorAll('.js-form:not([data-kind=order])').forEach((f) => { f.dataset.ok = `${f.dataset.ok || sent} ${NOTE}`; });

  /* ---------- Сторінка подяки ---------- */
  if (document.querySelector('.thanks')) {
    const o = keep.get('demo-order'), ul = document.querySelector('.thanks .lines'), li = ul.querySelector('li');
    if (!o?.items) { location.replace(to(`${pre}/cart`)); return; }
    document.querySelector('.js-to').textContent = o.email;
    ul.replaceChildren(...o.items.map((i) => [list.find((p) => p.id === i.id), i.qty]).filter(([p]) => p).map(([p, n]) => {
      const x = li.cloneNode(true), [a, b] = x.children;
      a.replaceChildren(el('b', { textContent: p.name }), el('br'), `${EN ? 'SKU' : 'Артикул'} ${p.sku}`, el('br'), p.price); b.textContent = `${n} ${EN ? 'pcs' : 'шт.'}`; return x;
    }));
    document.querySelector('.thanks .lead').after(el('p', { className: 'opt', textContent: `${NOTE} ${EN ? 'On the live site the manager and the customer both get an email.' : 'На робочому сайті лист отримають менеджер і клієнт.'}` }));
  }

  /* ---------- Фільтр і пошук у каталозі ---------- */
  const cards = [...document.querySelectorAll('.cards .card')], form = document.querySelector('.js-filters');
  const apply = () => {
    const on = {}; form.querySelectorAll('input:checked').forEach((i) => (on[i.name] ??= []).push(i.value));
    const q = form.q.value.trim().toLowerCase(); let n = 0;
    cards.forEach((c) => { const t = c.dataset.t.split(' '), ok = Object.values(on).every((v) => v.some((x) => t.includes(x))) && c.textContent.toLowerCase().includes(q); c.hidden = !ok; n += ok; });
    const p = document.querySelector('.count'); p.textContent = p.textContent.replace(/\d+/, n);
  };
  if (form && cards.length) {
    const url = new URLSearchParams(location.search), pass = [...url.getAll('direction'), ...(keep.get('demo-dir') || [])];
    form.q.value = url.get('q') || keep.get('demo-q') || form.q.value; keep.set('demo-dir', []); keep.set('demo-q', '');
    form.querySelectorAll('[name=direction]').forEach((i) => { if (pass.includes(i.value)) i.checked = true; });
    form.addEventListener('change', apply); form.q.addEventListener('input', apply); apply();
  }
  document.addEventListener('submit', (e) => {
    const f = e.target; if (f.closest('.js-form')) return;
    e.preventDefault(); e.stopPropagation();
    if (f === form) apply(); else if (f.q) { keep.set('demo-q', f.q.value); location.href = to(`${pre}/catalog`); }
  }, true);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a) return;
    if (!FILES && /\.(pdf|xlsx)$/.test(a.getAttribute('href'))) { e.preventDefault(); const t = document.querySelector('.toast'); t.textContent = EN ? 'The file downloads on the full site.' : 'Файл завантажиться на повній версії сайту.'; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2600); return; }
    const d = a.href.match(/direction=([^&#]+)/)?.[1]; if (d && !FILES && !e.defaultPrevented) keep.set('demo-dir', [d]);
  });
})();
