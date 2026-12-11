/*
 * Kit común de las páginas de muestra de 2.0. Todo es local y simulado:
 * nada se envía ni se guarda. Expone `window.Demo` para el script de cada página.
 */
(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Imágenes del sitio (../images/<nombre>-{400,800,1600}.webp) */
  $$('img[data-img]').forEach((img) => {
    const n = img.dataset.img;
    const base = '../images/' + n;
    if (!img.sizes) img.sizes = img.dataset.sizes || '(min-width: 900px) 50vw, 100vw';
    img.srcset = `${base}-400.webp 400w, ${base}-800.webp 800w, ${base}-1600.webp 1600w`;
    img.src = `${base}-800.webp`;
    if (!img.hasAttribute('loading')) img.loading = 'lazy';
    img.decoding = 'async';
  });

  /* Aparición al hacer scroll */
  const io =
    'IntersectionObserver' in window && !reduce
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add('is-in');
                io.unobserve(e.target);
              }
            }),
          { rootMargin: '0px 0px -8% 0px' },
        )
      : null;
  const reveal = (root = document) =>
    $$('[data-reveal]', root).forEach((el) => (io ? io.observe(el) : el.classList.add('is-in')));
  reveal();
  $$('[data-stagger]').forEach((g) =>
    [...g.children].forEach((c, i) => c.style.setProperty('--i', i)),
  );

  /* Titulares palabra por palabra: envuelve cada palabra conservando <em>, <span>, <br> */
  const split = (h) => {
    let n = 0;
    const walk = (node) =>
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 1) return c.tagName !== 'BR' && walk(c);
        if (c.nodeType !== 3 || !c.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const w = document.createElement('span');
          w.className = 'w';
          w.innerHTML = '<span></span>';
          w.firstChild.textContent = part;
          w.style.setProperty('--w', n++);
          frag.append(w);
        });
        c.replaceWith(frag);
      });
    walk(h);
    h.classList.add('is-split');
    h.removeAttribute('data-reveal');
  };
  const heads = $$('main h1, main h2').filter((h) => !h.closest('dialog, [data-nosplit]'));
  heads.forEach(split);
  const headIo =
    'IntersectionObserver' in window && !reduce
      ? new IntersectionObserver(
          (es) =>
            es.forEach((e) => {
              if (!e.isIntersecting) return;
              e.target.classList.add('is-words');
              headIo.unobserve(e.target);
            }),
          { rootMargin: '0px 0px -6% 0px' },
        )
      : null;
  const intro = !!document.body.dataset.intro && !reduce;
  setTimeout(
    () => heads.forEach((h) => (headIo ? headIo.observe(h) : h.classList.add('is-words'))),
    intro ? 850 : 0,
  );

  /* Intro con la marca: <body data-intro="Marca"> */
  if (intro) {
    const c = document.createElement('div');
    c.className = 'intro-curtain';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<span></span>';
    c.firstChild.textContent = document.body.dataset.intro;
    document.body.append(c);
    setTimeout(() => c.remove(), 2000);
  }

  /* Barra de progreso, parallax ([data-parallax="0.2"]) */
  const bar = document.createElement('div');
  bar.className = 'read-bar';
  document.body.append(bar);
  const px = reduce ? [] : $$('[data-parallax]');
  px.forEach((el) => (el.style.transition = 'none'));
  let ticking = false;
  const onFrame = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    px.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const y = (r.top + r.height / 2 - innerHeight / 2) * -(+el.dataset.parallax || 0.15);
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${el.dataset.scale || 1.15})`;
    });
  };
  addEventListener('scroll', () => ticking || ((ticking = true), requestAnimationFrame(onFrame)), { passive: true });
  addEventListener('resize', onFrame);
  onFrame();

  /* Inclinación 3D en tarjetas [data-tilt] (solo mouse) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    document.addEventListener('pointermove', (e) => {
      const t = e.target.closest?.('[data-tilt]');
      $$('[data-tilt].is-tilting').forEach((x) => x !== t && x.classList.remove('is-tilting'));
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 8 + 'deg');
      t.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -8 + 'deg');
      t.classList.add('is-tilting');
    });
  }

  /* Cabecera compacta al bajar */
  const top = $('.top');
  if (top) {
    const onScroll = () => top.classList.toggle('is-scrolled', scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Diálogos */
  const openDialog = (id) => {
    const d = document.getElementById(id);
    if (d && !d.open) d.showModal();
    return d;
  };
  const closeDialog = (el) => el?.closest('dialog')?.close();
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) {
      e.preventDefault();
      openDialog(o.dataset.open);
    }
    const c = e.target.closest('[data-close]');
    if (c) closeDialog(c);
    if (e.target.tagName === 'DIALOG') e.target.close();
  });

  /* Pestañas: [data-tabs] > [role=tab][aria-controls] */
  $$('[data-tabs]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const select = (t) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        const pane = document.getElementById(x.getAttribute('aria-controls'));
        if (pane) {
          pane.hidden = !on;
          if (on) reveal(pane);
        }
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!k) return;
        const n = tabs[(i + k + tabs.length) % tabs.length];
        n.focus();
        select(n);
      });
    });
    select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });

  /* Aviso flotante */
  let toastEl, toastT;
  const toast = (msg) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.append(toastEl);
    }
    toastEl.textContent = msg;
    requestAnimationFrame(() => toastEl.classList.add('is-on'));
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
  };

  /* Dinero en pesos colombianos */
  const money = (n) => '$' + Math.round(n).toLocaleString('es-CO');

  /* Días próximos: genera botones y llama onPick(fecha) */
  const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const days = (box, { n = 10, skip = [], onPick } = {}) => {
    box.innerHTML = '';
    const today = new Date();
    let first;
    for (let i = 0, made = 0; made < n && i < 40; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      if (skip.includes(d.getDay())) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'day';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<span>${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DOW[d.getDay()]}</span><b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span>`;
      b.addEventListener('click', () => {
        $$('.day', box).forEach((x) => x.setAttribute('aria-pressed', x === b));
        onPick?.(d, b);
      });
      box.append(b);
      first ||= b;
      made++;
    }
    return first;
  };
  const dateLabel = (d) => `${DOW[d.getDay()]} ${d.getDate()} de ${MON[d.getMonth()]}`;

  /* Abierto ahora: horario [abre, cierra] por día (0 = domingo) */
  const status = (el, hours) => {
    if (!el) return;
    const now = new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    const today = hours[now.getDay()];
    const fmt = (x) => {
      const hh = Math.floor(x);
      const mm = Math.round((x - hh) * 60);
      const ap = hh >= 12 ? 'p. m.' : 'a. m.';
      if (hh === 12 && !mm) return '12 m.';
      return `${((hh + 11) % 12) + 1}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${ap}`;
    };
    if (today && h >= today[0] && h < today[1]) {
      el.classList.add('is-open');
      el.textContent = `Abierto ahora · cierra a las ${fmt(today[1])}`;
    } else {
      let i = 1;
      while (i < 8 && !hours[(now.getDay() + i) % 7]) i++;
      const next = today && h < today[0] ? today : hours[(now.getDay() + i) % 7];
      el.textContent = `Cerrado · abre ${today && h < today[0] ? 'hoy' : i === 1 ? 'mañana' : DOW[(now.getDay() + i) % 7]} a las ${fmt(next[0])}`;
    }
  };

  /* Galería ampliable */
  let lb;
  document.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-lightbox] img, [data-lightbox] button');
    const img = hit?.tagName === 'IMG' ? hit : hit?.querySelector('img');
    if (!img) return;
    if (!lb) {
      lb = document.createElement('dialog');
      lb.className = 'lightbox';
      lb.innerHTML =
        '<button class="dialog__close" data-close aria-label="Cerrar">✕</button><img alt="">';
      document.body.append(lb);
    }
    const big = lb.querySelector('img');
    big.src = img.currentSrc.replace(/-(400|800)\.webp$/, '-1600.webp');
    big.alt = img.alt;
    lb.showModal();
  });

  /* Comparador antes/después */
  $$('[data-compare]').forEach((c) => {
    const r = $('input', c);
    const set = () => c.style.setProperty('--pos', r.value + '%');
    r.addEventListener('input', set);
    set();
  });

  /* Contadores animados */
  const counters = $$('[data-count]');
  const countIo =
    'IntersectionObserver' in window
      ? new IntersectionObserver((es) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            countIo.unobserve(e.target);
            const el = e.target;
            const to = +el.dataset.count;
            const dec = +(el.dataset.dec || 0);
            if (reduce) return (el.textContent = to.toLocaleString('es-CO'));
            const t0 = performance.now();
            const step = (t) => {
              const k = Math.min(1, (t - t0) / 1400);
              el.textContent = (to * (1 - Math.pow(1 - k, 3))).toLocaleString('es-CO', {
                minimumFractionDigits: dec,
                maximumFractionDigits: dec,
              });
              if (k < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }),
        )
      : null;
  counters.forEach((c) => (countIo ? countIo.observe(c) : (c.textContent = c.dataset.count)));

  /* Vista previa de mensaje de WhatsApp (simulado) */
  let waD;
  const wa = (text, { to = 'el negocio', note } = {}) => {
    if (!waD) {
      waD = document.createElement('dialog');
      waD.innerHTML = `<button class="dialog__close" data-close aria-label="Cerrar">✕</button>
        <div class="dialog__body"><p class="eyebrow">Simulación</p><h3 style="margin-bottom:14px">Así llegaría tu mensaje</h3>
        <div class="wa"><div class="wa__head"><i>✆</i><span data-wa-to></span></div><div class="wa__bubble"><span data-wa-text></span><small>${new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })} ✓✓</small></div></div>
        <p class="small muted" style="margin-top:14px" data-wa-note></p>
        <button class="btn btn--block" style="margin-top:16px" data-close>Entendido</button></div>`;
      document.body.append(waD);
    }
    $('[data-wa-to]', waD).textContent = to;
    $('[data-wa-text]', waD).textContent = text;
    $('[data-wa-note]', waD).textContent =
      note ||
      'En la web real este botón abriría WhatsApp con el mensaje listo. En esta muestra no se envía nada.';
    waD.showModal();
  };

  window.Demo = { $, $$, toast, money, days, dateLabel, status, wa, openDialog, closeDialog, reveal };
})();
