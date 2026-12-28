/* Epic design: сцени головної сторінки.
   Техніки: шість рівнів паралаксу, закріплена сцена зі scrub-таймлайном, розліт супутників, повені кольору (iris),
   розбирання об'єкта на шари, текст рядками з-під маски, підсвічування слів, clip-path завіса, кругла діафрагма. */
(() => {
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lite = root.classList.contains('lite'), TAU = Math.PI * 2;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Малюнок у чашці ---------- */
  // Посів штрихом: чотири сектори, колонії рідшають до кінця штриха.
  const streak = (() => {
    const pts = [];
    for (let s = 0; s < 4; s++) {
      const a0 = s * 1.45 - 2.5;
      for (let k = 0; k < 9 - s; k++) for (let j = 0; j < 26; j++) {
        if (rnd() < s * 0.22) continue;
        const u = j / 25 - 0.5, r = 0.44 - k * 0.026, a = a0 + u * 1.15;
        pts.push({ x: 0.5 + Math.cos(a) * r + (rnd() - 0.5) * 0.008, y: 0.5 + Math.sin(a) * r + (rnd() - 0.5) * 0.008, r: 0.0045 + s * 0.0028 + rnd() * 0.004 * (s + 1), t: rnd() * 0.45 + s * 0.12 });
      }
    }
    return pts;
  })();
  const spots = [[0.5, 0.5], [0.5, 0.2], [0.76, 0.35], [0.76, 0.65], [0.5, 0.8], [0.24, 0.65], [0.24, 0.35]].map(([x, y], i) => ({ x, y, t: i * 0.09 }));
  const ease = (x) => { const v = Math.min(1, Math.max(0, x)); return 1 - (1 - v) ** 3; };
  const VIOLET = '#7a3fb5', hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const y = hex(b); return `rgb(${hex(a).map((v, i) => Math.round(v + (y[i] - v) * k)).join(' ')})`; };
  // Біоіндикатор: пробірка з кришкою, усередині середовище й паперова смужка зі спорами
  const tube = (c, S, x, y, k, fill) => {
    const h = S * k, w = h * 0.3, t = -h / 2, box = (...a) => { c.beginPath(); c.roundRect(...a); }, body = () => box(-w / 2, t + h * 0.14, w, h * 0.86, [0, 0, w / 2, w / 2]);
    const shade = (on) => { c.shadowColor = on ? 'rgba(30,15,60,.32)' : 'transparent'; c.shadowBlur = S * 0.025 * on; c.shadowOffsetX = c.shadowOffsetY = S * 0.014 * on; };
    c.save(); c.translate(x * S, y * S);
    shade(1); body(); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); box(-w * 0.6, t, w * 1.2, h * 0.17, w * 0.1); c.fillStyle = '#1257c4'; c.fill(); shade(0);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = -2; i < 3; i++) c.fillRect(i * w * 0.21 - w * 0.02, t + h * 0.03, w * 0.04, h * 0.11);
    c.save(); body(); c.clip(); c.fillStyle = fill; c.fillRect(-w, t + h * 0.4, w * 2, h);
    box(-w * 0.12, t + h * 0.5, w * 0.3, h * 0.36, w * 0.04); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-w * 0.36, t + h * 0.22, w * 0.1, h * 0.62); c.restore();
    body(); c.strokeStyle = 'rgba(70,60,120,.6)'; c.lineWidth = S * 0.005; c.stroke(); c.restore();
  };
  const PAINT = {
    growth(c, S, p, color) {
      for (const k of streak) {
        const r = k.r * S * ease((p - k.t) / 0.4); if (r <= 0) continue;
        c.fillStyle = 'rgba(20,5,25,.22)'; c.beginPath(); c.arc(k.x * S + r * 0.3, k.y * S + r * 0.4, r, 0, TAU); c.fill();
        c.fillStyle = color; c.beginPath(); c.arc(k.x * S, k.y * S, r, 0, TAU); c.fill();
        if (r > 4) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(k.x * S - r * 0.3, k.y * S - r * 0.35, r * 0.24, 0, TAU); c.fill(); }
      }
    },
    reaction(c, S, p, color) {
      for (const k of spots) {
        const e = ease((p - k.t) / 0.45), R = 0.115 * S;
        c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(k.x * S, k.y * S, R, 0, TAU); c.fill();
        if (!e) continue;
        const g = c.createRadialGradient(k.x * S, k.y * S, 0, k.x * S, k.y * S, R * e);
        g.addColorStop(0, `${color}88`); g.addColorStop(0.62, `${color}bb`); g.addColorStop(0.86, color); g.addColorStop(1, `${color}00`);
        c.fillStyle = g; c.beginPath(); c.arc(k.x * S, k.y * S, R, 0, TAU); c.fill();
      }
    },
    indicator(c, S, p, color) { // спори вижили лише в середній: вона жовтіє
      const e = ease((p - 0.3) / 0.6);
      tube(c, S, 0.28, 0.52, 0.6, VIOLET); tube(c, S, 0.72, 0.52, 0.6, VIOLET); tube(c, S, 0.5, 0.5, 0.7, mix(VIOLET, color, e));
    },
    layers() {},
  };
  const agar = $('.d-agar'), size = lite ? 520 : 900;
  const sheet = (cv, kind, color) => { // color може бути функцією, якщо він змінюється
    cv.width = cv.height = size; const c = cv.getContext('2d'); let last = '';
    return (p) => { const q = Math.round(p * 90), k = typeof color === 'function' ? color() : color; if (q + k === last) return; last = q + k; c.clearRect(0, 0, size, size); PAINT[kind](c, size, q / 90, k); };
  };
  /* ---------- Перехресний фільтр: напрям лабораторії × розділ каталогу ---------- */
  const stages = $$('.stage'), dirs = $$('.dirs a'), jumps = $$('.jump a'), count = stages.map((s) => JSON.parse(s.dataset.n));
  // Активний пункт завжди видно, навіть якщо ряд ширший за екран
  const peek = (a) => { const row = a.closest('ul'); row.scrollTo({ left: a.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); };
  const names = stages.map((s) => $('h2', s).textContent.trim());
  let dir = '', now = 0, go = (i) => stages[i].scrollIntoView({ block: 'center' });
  const room = () => (!root.classList.contains('motion') ? 4 : innerWidth <= 860 ? 12 : innerHeight < 700 ? 2 : innerHeight < 800 ? 3 : 4);
  const filter = () => {
    dirs.forEach((a) => (a.dataset.dir === dir ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const cur = dirs.find((a) => a.dataset.dir === dir); if (cur) peek(cur);
    const first = count.findIndex((c) => c[dir]);
    stages.forEach((s, i) => {
      let left = room();
      $$('.goods li', s).forEach((li) => { li.hidden = !((!dir || li.dataset.dirs.split(' ').includes(dir)) && left-- > 0); });
      const none = !count[i][dir], cta = $('.js-cat', s), u = new URL(cta.href);
      $('.goods ul', s).hidden = none; $('.none', s).hidden = !none; cta.hidden = none;
      if (dir) u.searchParams.set('direction', dir); else u.searchParams.delete('direction');
      cta.href = u.href;
      const n = $('b', jumps[i]); n.textContent = count[i][dir]; jumps[i].classList.toggle('off', none);
      if (none && first >= 0) { const b = document.createElement('button'); b.type = 'button'; b.textContent = names[first]; b.onclick = () => go(first); $('.none span', s).replaceChildren(b); }
    });
    return first;
  };
  dirs.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); dir = a.dataset.dir; const first = filter(); document.dispatchEvent(new CustomEvent('direction', { detail: { slug: dir, from: 'bar' } }));
    if (!count[now][dir] && first >= 0) go(first);
  }));
  jumps.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); }));
  filter();

  // Вибір напряму в бланку змінює агар і колонії в чашці
  const LOOK = [['#b3202f', '#fff6e8'], ['#6a329e', '#f5c518'], ['#1f7a6d', '#ffffff'], ['#f5c518', '#6a329e']];
  const slugs = $$('.js-blank [name=direction]').map((r) => r.value);
  let look = LOOK[0], regrow = () => heroPaint(1);
  const heroPaint = sheet($('.d-growth'), 'growth', () => look[1]);
  const dress = (slug) => { look = LOOK[Math.max(0, slugs.indexOf(slug)) % 4]; root.style.setProperty('--agar', look[0]); root.style.setProperty('--colony', look[1]); };
  document.addEventListener('direction', (e) => { if (e.detail.from === 'blank') { dir = e.detail.slug; filter(); } if (e.detail.slug) { dress(e.detail.slug); regrow(); } });
  if (!root.classList.contains('motion') || !window.gsap || !window.ScrollTrigger) { root.classList.remove('motion'); heroPaint(1); return; }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Головна сцена ---------- */
  const lab = $('.lab'), view = $('.lab-view'), cross = $('.cross'), mobile = matchMedia('(max-width:860px)').matches;
  const dish = $('.dish-3d'), lid = $('.d-lid'), glow = $('.depth-1', lab), gloss = $('.d-gloss');
  const AGAR = { growth: null, reaction: '#dce8e4', indicator: '#e6def2', layers: null };
  const parts = stages.map((s) => {
    const { scene, color, accent } = s.dataset;
    const flood = document.createElement('i'), tint = document.createElement('i'), cv = document.createElement('canvas');
    flood.className = 'flood'; flood.style.background = color; glow.append(flood);
    tint.style.background = AGAR[scene] || accent; tint.style.opacity = 0; cv.style.opacity = 0; gloss.before(tint, cv);
    if (scene === 'indicator') gsap.set(cv, { rotation: -84 }); // агар на цей час повернувся на 84°, а пробірки мають стояти рівно
    return { s, scene, flood, tint, cv, paint: sheet(cv, scene, scene === 'growth' ? '#fff6e8' : accent) };
  });
  let dishY = 0, dishX = 0, over = 0;
  const place = () => { // повінь виходить точно з-під чашки
    const d = $('.dish'), h = $('.hero');
    over = Math.max(0, h.offsetTop + h.offsetHeight - innerHeight); dishX = mobile ? 0 : innerWidth * 0.72 - d.offsetLeft - d.offsetWidth / 2;
    if (mobile) { // на телефоні чашка стоїть під текстом, а не за ним
      d.style.top = `${h.offsetTop + h.offsetHeight - d.offsetWidth * 0.3}px`; d.style.bottom = 'auto';
      if (!d.style.visibility) { d.style.visibility = 'visible'; d.animate({ opacity: [0, 1] }, 500); }
      const low = Math.max(...stages.map((s) => s.offsetTop + s.offsetHeight));
      dishY = Math.max(0, low - d.offsetWidth * 0.1) - d.offsetTop;
    }
    const x = d.offsetLeft + d.offsetWidth / 2 + dishX, y = d.offsetTop + d.offsetHeight / 2 + dishY;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, view.offsetHeight - y));
    parts.forEach((p) => { p.flood.style.left = `${x - 5}px`; p.flood.style.top = `${y - 5}px`; p.far = (far / 5) * 1.06; });
  };
  place();
  const grow = { p: 0 };
  regrow = () => gsap.fromTo(grow, { p: 0 }, { p: 1, duration: 1.8, ease: 'power1.inOut', overwrite: true, onUpdate: () => heroPaint(grow.p) });
  regrow();
  gsap.set(dish, { rotationX: 52, rotationZ: -4 });
  gsap.from(agar, { rotation: -80, duration: 1.8, ease: 'power3.out' });
  gsap.from(dish, { rotationX: 76, duration: 1.8, ease: 'power3.out', immediateRender: true, onComplete: build });
  gsap.from('.lab .orbit', { scale: 0.6, duration: 1.3, ease: 'back.out(1.6)', stagger: 0.1 });

  let all;
  function build() {
    const n = stages.length, STEP = 1.4, H = $('.dish').offsetWidth * 0.024;
    const POSE = { growth: { rotationX: 34, rotationZ: -7 }, reaction: { rotationX: 46, rotationZ: 7 }, indicator: { rotationX: 8, rotationZ: 0 }, layers: { rotationX: 66, rotationZ: -8 } };
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    // Сцена заввишки з найбільше вікно (100lvh): коли телефон ховає адресний рядок, знизу не лишається смуги
    const path = () => lab.offsetHeight - view.offsetHeight;
    const tr = { trigger: lab, start: 'top top', end: () => `+=${path()}`, scrub: lite ? 0.3 : 0.9, invalidateOnRefresh: true, onRefreshInit: place };
    const mark = (time) => { const i = Math.min(n - 1, Math.max(0, Math.floor((time - 0.55) / STEP))); if (i !== now || !mark.ok) { now = i; mark.ok = 1; jumps.forEach((a, k) => a.classList.toggle('here', k === i)); $$('.js-steps button').forEach((b, k) => b.classList.toggle('here', k === i)); peek(jumps[i]); } };
    tl.eventCallback('onUpdate', () => mark(tl.time()));
    go = (i) => { const st = all.scrollTrigger; scrollTo({ top: st.start + ((lead + i * STEP + 0.55 + 0.85) / all.duration()) * (st.end - st.start), behavior: 'smooth' }); };
    tl.fromTo(cross, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.2 }, 0.6);
    if (mobile) { // бланк і чашка їдуть угору разом, як звичайна сторінка: порожнього екрана між ними немає
      tl.to('.dish', { y: () => dishY, duration: 0.6 }, 0).to('.hero', { y: () => Math.min(dishY, -$('.hero').offsetHeight), duration: 0.6 }, 0).set('.hero', { autoAlpha: 0 }, 0.6);
    } else tl.to('.dish', { y: () => dishY, x: () => dishX, duration: 0.45 }, 0.4).to('.hero', { yPercent: -34, autoAlpha: 0, duration: 0.42 }, 0.12);
    tl
      .to('.hint', { autoAlpha: 0, duration: 0.1 }, 0.02)
      .to('.o1', { x: '24vw', y: '40vh', scale: 1.5, rotation: 40, duration: 0.6 }, 0.1)
      .to('.o2', { x: '-10vw', y: '-46vh', scale: 1.4, rotation: -50, duration: 0.6 }, 0.1)
      .to('.o3', { x: '14vw', y: '-30vh', scale: 1.4, rotation: 60, duration: 0.6 }, 0.1)
      .to('.spores', { yPercent: -16, duration: n * STEP + 0.8 }, 0).to('.drops', { yPercent: -130, duration: n * STEP + 0.8 }, 0)
      .to(lid, { x: 0, y: 0, z: H * 6.5, rotationY: 0, duration: 0.5 }, 0.1);
    parts.forEach((p, i) => {
      const t0 = i * STEP + 0.55, early = mobile && !i, show = t0 + (early ? 0.2 : 0.28), prog = { p: 0 }, kids = [...p.s.children].filter((k) => k.offsetParent !== null);
      gsap.set(kids, { opacity: 0 }); // інакше на мить видно те, що ще не почало з'являтися
      tl.fromTo(p.flood, { scale: 0 }, { scale: () => p.far, duration: 0.5, ease: early ? 'power1.in' : 'power2.in' }, t0 - (early ? 0.25 : 0))
        .to(dish, { ...POSE[p.scene], duration: 0.65, ease: 'sine.inOut' }, t0)
        .to(agar, { rotation: '+=28', duration: 1 }, t0)
        .to(p.tint, { opacity: 1, duration: 0.25 }, t0 + 0.05).to(p.cv, { opacity: 1, duration: 0.15 }, t0 + 0.1)
        .set(p.s, { visibility: 'visible' }, show)
        .fromTo(kids, { xPercent: (k) => (k % 2 ? 14 : -14), y: 50, opacity: 0 }, { xPercent: 0, y: 0, opacity: 1, duration: 0.24, stagger: 0.04, ease: 'power2.out' }, show)
        .to(prog, { p: 1, duration: 0.62, onUpdate: () => p.paint(prog.p) }, t0 + 0.28);
      if (!i) tl.to('.d-growth', { opacity: 0, duration: 0.2 }, t0);
      if (p.scene === 'layers') tl.to(lid, { x: 0, y: 0, z: H * 19, rotationY: 0, duration: 0.55 }, t0 + 0.15).to(agar, { z: H * 9, duration: 0.55 }, t0 + 0.15);
      else tl.to(lid, { x: () => innerWidth * (mobile ? 0.7 : 0.5), y: () => -innerHeight * 0.55, z: H * 26, rotationY: 40, duration: 0.5, ease: 'power1.in' }, t0 + 0.05);
      if (i < n - 1) {
        tl.to(kids, { y: -60, opacity: 0, duration: 0.14, stagger: 0.02 }, t0 + 1.34).set(p.s, { visibility: 'hidden' }, t0 + 1.52);
        if (p.scene === 'layers') tl.to(agar, { z: H * 1.6, duration: 0.3 }, t0 + 1.4);
      }
    });
    tl.to({}, { duration: 0.4 });
    // Якщо перший екран вищий за вікно (телефон), спершу догортуємо його, а потім запускаємо сцени
    const base = path(), lead = (over * tl.duration()) / base;
    lab.style.height = `${lab.offsetHeight + over}px`;
    all = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: tr });
    if (over) all.to(['.hero', '.dish'], { y: -over, duration: lead }, 0);
    all.add(tl, lead); mark(0);
    ScrollTrigger.refresh();
  }

  /* ---------- Бокова панель: де я і що далі ---------- */
  const rail = $('.js-rail');
  const dots = stages.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.title = names[i]; b.onclick = () => go(i); return b; });
  $('.js-steps').append(...dots);
  $('.js-down').addEventListener('click', () => (now < stages.length - 1 ? go(now + 1) : scrollTo({ top: lab.offsetTop + lab.offsetHeight - $('.top').offsetHeight, behavior: 'smooth' })));
  const side = () => {
    const past = scrollY + innerHeight - lab.offsetTop - lab.offsetHeight; // на скільки сцена вже від'їхала вгору
    rail.classList.toggle('steps', past < innerHeight * (mobile ? 0.02 : 0.25));
    rail.classList.toggle('off', mobile && past > 6 && past < cross.offsetHeight + 80); // на телефоні панель не накриває стрілки фільтра
    dots.forEach((b, i) => b.classList.toggle('here', i === now));
  };
  addEventListener('scroll', side, { passive: true }); side();

  /* ---------- Паралакс рівнів у решті сцен ---------- */
  const SPEED = [0.1, 0.25, 0.5, 0.8, 1, 1.2];
  if (!lite) $$('.maker .layer:not(.depth-0), .ask .layer').forEach((l) => {
    const k = 1 - SPEED[l.dataset.depth];
    gsap.fromTo(l, { yPercent: -16 * k }, { yPercent: 16 * k, ease: 'none', scrollTrigger: { trigger: l.closest('.scene'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- Текст ---------- */
  const words = $$('.speak .w');
  if (words.length) gsap.fromTo(words, { opacity: 0.62 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.speak', start: 'top 82%', end: 'bottom 52%', scrub: true } });
  $$('[data-anim=lines]').forEach((h) => gsap.fromTo(h, { clipPath: 'inset(0 0 100% 0)', y: 14 }, { clipPath: 'inset(-10% -5% -20% -5%)', y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'clipPath,transform', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
  $$('[data-anim=wipe]').forEach((g) => gsap.fromTo(g.children, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, stagger: 0.12, ease: 'power2.out', clearProps: 'clipPath', scrollTrigger: { trigger: g, start: 'top 80%', once: true } }));
  gsap.fromTo('.ask-iris', { clipPath: 'circle(8% at 24% 40%)' }, { clipPath: 'circle(125% at 24% 40%)', ease: 'none', scrollTrigger: { trigger: '.ask', start: 'top 92%', end: 'top 25%', scrub: true } });
})();
