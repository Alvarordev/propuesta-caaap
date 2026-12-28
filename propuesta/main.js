/* Propuesta MRV · interacción y movimiento */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Río: se dibuja con el scroll y lleva la idea por las estaciones ---------- */
const svg = $('#river'),
  bed = $('#riverBed'),
  flow = $('#riverFlow'),
  rider = $('#rider');
const stations = $$('.st-num');
let L = 0,
  table = [],
  yStart = 0,
  yEnd = 0;

function buildRiver() {
  if (getComputedStyle(svg).display === 'none') return;
  const gutter = $('.chap-head').getBoundingClientRect().left - 24;
  const rx = Math.max(36, gutter * 0.5 + 6);
  document.documentElement.style.setProperty('--rx', rx + 'px');
  const H = document.documentElement.scrollHeight;
  svg.setAttribute('height', H);
  svg.setAttribute('width', gutter + 40);
  svg.style.height = H + 'px';
  const top = el => el.getBoundingClientRect().top + scrollY;
  yStart = top($('#recorrido')) + 40;
  const pts = [yStart, ...stations.map(s => top(s) + 22)];
  yEnd = top($('#c-mapa')) + $('#c-mapa').offsetHeight - 40;
  pts.push(yEnd);
  const amp = Math.min(gutter * 0.32, 46);
  let d = `M${rx},${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const y0 = pts[i - 1],
      y1 = pts[i],
      h = y1 - y0,
      s = i % 2 ? 1 : -1;
    // dos curvas por tramo: el río serpentea entre estaciones y vuelve al eje en cada una
    d += ` C${rx + s * amp},${y0 + h * 0.18} ${rx + s * amp},${y0 + h * 0.32} ${rx},${y0 + h * 0.5}`;
    d += ` S${rx - s * amp},${y0 + h * 0.82} ${rx},${y1}`;
  }
  bed.setAttribute('d', d);
  flow.setAttribute('d', d);
  L = flow.getTotalLength();
  flow.style.strokeDasharray = L;
  table = [];
  for (let l = 0; l <= L; l += 12) table.push([l, flow.getPointAtLength(l).y]);
  table.push([L, flow.getPointAtLength(L).y]);
  onScroll();
}
function lenAtY(y) {
  if (!table.length) return 0;
  if (y <= table[0][1]) return 0;
  for (let i = 1; i < table.length; i++) if (table[i][1] >= y) return table[i][0];
  return L;
}

/* ---------- scroll ---------- */
const heroWin = $('.hero-win');
const nav = $('.topnav');
const darkEls = [$('.hero'), $('#ia')].filter(Boolean);
const navLinks = $$('.tn-links a');
function onScroll() {
  const vh = innerHeight;
  // ventana del hero: se endereza al bajar
  if (!reduce && heroWin) {
    const p = Math.min(1, scrollY / (vh * 0.6));
    heroWin.style.setProperty('--tilt', `${22 * (1 - p)}deg`);
    heroWin.style.setProperty('--sc', 0.92 + 0.08 * p);
  }
  // barra sobre fondo oscuro
  const onDark = darkEls.some(el => {
    const r = el.getBoundingClientRect();
    return r.top < 40 && r.bottom > 40;
  });
  nav.classList.toggle('on-dark', onDark);
  navLinks.forEach(a => {
    const t = $(a.getAttribute('href'));
    const r = t.getBoundingClientRect();
    a.classList.toggle('on', r.top < vh * 0.4 && r.bottom > vh * 0.4);
  });
  // río
  if (L) {
    const y = scrollY + vh * 0.55;
    const l = lenAtY(y);
    flow.style.strokeDashoffset = reduce ? 0 : L - l;
    const pt = flow.getPointAtLength(l);
    const inRange = y > yStart && y < yEnd + vh * 0.2;
    rider.classList.toggle('show', inRange);
    rider.classList.toggle('done', l >= L - 2);
    rider.style.transform = `translate(${pt.x - 12}px, ${pt.y - scrollY - 13}px)`;
    stations.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top + scrollY + 22 <= y));
  }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => requestAnimationFrame(buildRiver));
new ResizeObserver(() => requestAnimationFrame(buildRiver)).observe(document.body);
document.fonts?.ready.then(buildRiver);
addEventListener('load', buildRiver);

/* ---------- scrollytelling del banco de ideas ---------- */
$$('[data-story]').forEach(story => {
  const steps = $$('.step', story);
  const imgs = $$('.shots img', story);
  const url = $('[data-url]', story);
  const set = i => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    url.textContent = imgs[i].dataset.url;
  };
  set(0);
  const io = new IntersectionObserver(
    es => es.forEach(e => e.isIntersecting && set(+e.target.dataset.shot)),
    { rootMargin: '-45% 0px -45% 0px' },
  );
  steps.forEach(s => io.observe(s));
});

/* ---------- entradas únicas: capturas y diagramas ---------- */
const once = new IntersectionObserver(
  es =>
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      once.unobserve(e.target);
      if (e.target.id === 'tree') countUp($('[data-count]', e.target));
    }),
  { threshold: 0.3 },
);
$$('.reveal, #tree, #flow3, #arch, #gantt').forEach(el => once.observe(el));
function countUp(el) {
  const to = +el.dataset.count;
  if (reduce) return (el.textContent = to + '%');
  const t0 = performance.now();
  const tick = t => {
    const p = Math.min(1, (t - t0) / 1400);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + '%';
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- videos: se reproducen solo a la vista ---------- */
const vio = new IntersectionObserver(
  es =>
    es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (v.preload === 'none') v.preload = 'auto';
        if (!reduce) v.play().catch(() => {});
      } else v.pause();
    }),
  { threshold: 0.45 },
);
$$('video[data-auto]').forEach(v => {
  // los videos se grabaron con la carga de la página al inicio: arrancan y vuelven desde data-start
  const st = +v.dataset.start || 0;
  v.addEventListener('loadedmetadata', () => (v.currentTime = st));
  v.addEventListener('ended', () => {
    v.currentTime = st;
    v.play().catch(() => {});
  });
  vio.observe(v);
  if (reduce) v.controls = true;
});

/* ---------- pestañas de reportes ---------- */
$$('[data-tabs]').forEach(box => {
  const btns = $$('[role="tab"]', box),
    imgs = $$('.shots img', box),
    url = $('[data-url]', box),
    note = $('[data-note]', box);
  const set = i => {
    btns.forEach((b, k) => b.setAttribute('aria-selected', k === i));
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    url.textContent = imgs[i].dataset.url;
    note.textContent = imgs[i].dataset.note;
  };
  btns.forEach((b, i) => b.addEventListener('click', () => set(i)));
  set(0);
});

/* ---------- cadena de auditoría: simular una alteración ---------- */
const chain = $('#chain');
$('[data-chain]')?.addEventListener('click', e => {
  const broken = chain.classList.toggle('broken');
  const blk = $$('.blk', chain)[1];
  blk.classList.toggle('bad', broken);
  $('b', blk).textContent = broken ? 'Alguien editó PRY-2026-014' : 'Ana aprobó PRY-2026-014';
  $('code', blk).textContent = broken ? 'huella no coincide' : 'huella 5c01d9e4';
  e.target.textContent = broken ? 'Restaurar la cadena' : 'Simular una alteración';
});

/* ---------- visor: clic en una captura la amplía; el visor es un carrusel de todas ---------- */
// en tablet y móvil la columna fija del capítulo 1 se oculta: cada paso muestra su captura en línea
$$('[data-story]').forEach(story => {
  const imgs = $$('.shots img', story);
  $$('.step', story).forEach(step => {
    const src = imgs[+step.dataset.shot];
    const fig = document.createElement('figure');
    fig.className = 'win step-shot';
    fig.innerHTML = `<div class="win-bar"><span class="url">${src.dataset.url}</span></div>`;
    const im = src.cloneNode();
    im.classList.remove('on');
    fig.append(im);
    step.append(fig);
  });
});

const zoomables = () => $$('.win img');
// lista única (por archivo), en el orden en que aparecen en la página
function gallery() {
  const seen = new Map();
  zoomables().forEach(im => {
    const key = im.getAttribute('src');
    if (seen.has(key)) return;
    const fig = im.closest('.win');
    seen.set(key, { src: key, alt: im.alt, url: im.dataset.url || $('.url', fig)?.textContent || '' });
  });
  return [...seen.values()];
}
zoomables().forEach(im => {
  if (im.closest('.shots')) return (im.tabIndex = -1);
  im.tabIndex = 0;
  im.setAttribute('role', 'button');
  im.setAttribute('aria-label', `Ampliar: ${im.alt}`);
});
// en las pilas de capturas, el foco va a la pila y abre la que está visible
$$('.shots').forEach(sh => {
  sh.tabIndex = 0;
  sh.setAttribute('role', 'button');
  sh.setAttribute('aria-label', 'Ampliar la captura visible');
});

const lb = document.createElement('div');
lb.className = 'lbx';
lb.setAttribute('role', 'dialog');
lb.setAttribute('aria-modal', 'true');
lb.setAttribute('aria-label', 'Capturas del prototipo');
lb.hidden = true;
lb.innerHTML = `
  <div class="lbx-top"><span class="lbx-count" aria-live="polite"></span><span class="lbx-url"></span><button class="lbx-btn lbx-close" aria-label="Cerrar">${svgI('x')}</button></div>
  <div class="lbx-stage"><button class="lbx-btn lbx-nav prev" aria-label="Anterior">${svgI('l')}</button><div class="lbx-view"><img alt="" draggable="false" /></div><button class="lbx-btn lbx-nav next" aria-label="Siguiente">${svgI('r')}</button></div>
  <div class="lbx-foot"><p class="lbx-cap"></p><span class="lbx-hint"></span></div>
  <div class="lbx-thumbs" role="tablist" aria-label="Todas las capturas"></div>`;
document.body.append(lb);
function svgI(k) {
  const d = { x: 'M6 6l12 12M18 6L6 18', l: 'M15 5l-7 7 7 7', r: 'M9 5l7 7-7 7' }[k];
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
}
const view = $('.lbx-view', lb),
  big = $('img', view),
  thumbs = $('.lbx-thumbs', lb);
const touch = matchMedia('(hover: none)').matches;
let items = [],
  idx = 0,
  zoomed = false,
  lastFocus = null;

function show(i, dir = 0) {
  idx = (i + items.length) % items.length;
  const it = items[idx];
  setZoom(false);
  big.classList.remove('in', 'from-l', 'from-r');
  void big.offsetWidth;
  big.src = it.src;
  big.alt = it.alt;
  big.classList.add('in', dir < 0 ? 'from-l' : dir > 0 ? 'from-r' : 'fade');
  $('.lbx-count', lb).textContent = `${idx + 1} de ${items.length}`;
  $('.lbx-url', lb).textContent = it.url;
  $('.lbx-cap', lb).textContent = it.alt;
  $$('button', thumbs).forEach((b, k) => {
    b.setAttribute('aria-selected', k === idx);
    if (k === idx) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });
  // precarga las vecinas
  [idx - 1, idx + 1].forEach(k => (new Image().src = items[(k + items.length) % items.length].src));
}
function openLb(src) {
  items = gallery();
  thumbs.innerHTML = items.map((it, k) => `<button role="tab" aria-label="${it.alt}" data-k="${k}"><img src="${it.src}" alt="" loading="lazy" /></button>`).join('');
  lastFocus = document.activeElement;
  lb.hidden = false;
  document.documentElement.classList.add('lbx-open');
  requestAnimationFrame(() => lb.classList.add('on'));
  show(Math.max(0, items.findIndex(it => it.src === src)));
  $('.lbx-close', lb).focus();
}
function closeLb() {
  lb.classList.remove('on');
  document.documentElement.classList.remove('lbx-open');
  setTimeout(() => (lb.hidden = true), reduce ? 0 : 250);
  lastFocus?.focus?.();
}
function setZoom(on, ev) {
  zoomed = on;
  lb.classList.toggle('zoomed', on);
  $('.lbx-hint', lb).textContent = on ? (touch ? 'Desliza para recorrer · toca para alejar' : 'Mueve el cursor para recorrer · clic para alejar') : touch ? 'Toca la imagen para acercar · desliza para cambiar' : 'Clic en la imagen para acercar · ← → para cambiar';
  if (on && ev) {
    // centra el zoom donde se hizo clic
    const r = big.getBoundingClientRect();
    const fx = (ev.clientX - r.left) / r.width,
      fy = (ev.clientY - r.top) / r.height;
    requestAnimationFrame(() => {
      view.scrollLeft = fx * view.scrollWidth - view.clientWidth / 2;
      view.scrollTop = fy * view.scrollHeight - view.clientHeight / 2;
    });
  } else view.scrollTo(0, 0);
}

document.addEventListener('click', e => {
  if (lb.contains(e.target)) return;
  const sh = e.target.closest('.shots');
  const target = sh ? $('img.on', sh) : e.target.closest('.win img');
  if (target) openLb(target.getAttribute('src'));
});
document.addEventListener('keydown', e => {
  if (lb.hidden) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.win img, .shots')) {
      e.preventDefault();
      const t = e.target.matches('.shots') ? $('img.on', e.target) : e.target;
      openLb(t.getAttribute('src'));
    }
    return;
  }
  if (e.key === 'Escape') zoomed ? setZoom(false) : closeLb();
  else if (e.key === 'ArrowRight') show(idx + 1, 1);
  else if (e.key === 'ArrowLeft') show(idx - 1, -1);
  else if (e.key === 'Tab') {
    // foco atrapado dentro del visor
    const f = $$('button', lb).filter(b => b.offsetParent);
    if (e.shiftKey && document.activeElement === f[0]) (e.preventDefault(), f.at(-1).focus());
    else if (!e.shiftKey && document.activeElement === f.at(-1)) (e.preventDefault(), f[0].focus());
  }
});
$('.lbx-close', lb).addEventListener('click', closeLb);
$('.prev', lb).addEventListener('click', () => show(idx - 1, -1));
$('.next', lb).addEventListener('click', () => show(idx + 1, 1));
thumbs.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) show(+b.dataset.k, +b.dataset.k > idx ? 1 : -1);
});
// clic en el fondo cierra; clic en la imagen acerca o aleja
$('.lbx-stage', lb).addEventListener('click', e => {
  if (e.target === big) {
    if (!moved) setZoom(!zoomed, e);
  } else if (e.target.closest('.lbx-view') || e.target.classList.contains('lbx-stage')) closeLb();
});
// en escritorio, con zoom, la imagen sigue al cursor
view.addEventListener('mousemove', e => {
  if (!zoomed || touch) return;
  const r = view.getBoundingClientRect();
  view.scrollLeft = ((e.clientX - r.left) / r.width) * (view.scrollWidth - view.clientWidth);
  view.scrollTop = ((e.clientY - r.top) / r.height) * (view.scrollHeight - view.clientHeight);
});
// deslizar para cambiar (solo sin zoom; con zoom el dedo recorre la imagen)
let x0 = null,
  y0 = 0,
  moved = false;
view.addEventListener('touchstart', e => {
  moved = false;
  if (zoomed || e.touches.length > 1) return (x0 = null);
  x0 = e.touches[0].clientX;
  y0 = e.touches[0].clientY;
}, { passive: true });
view.addEventListener('touchmove', e => {
  if (x0 == null) return;
  const dx = e.touches[0].clientX - x0;
  if (Math.abs(dx) > 8) moved = true;
  big.style.transform = `translateX(${dx}px)`;
}, { passive: true });
view.addEventListener('touchend', e => {
  if (x0 == null) return;
  const dx = e.changedTouches[0].clientX - x0,
    dy = e.changedTouches[0].clientY - y0;
  big.style.transform = '';
  x0 = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) closeLb();
  setTimeout(() => (moved = false), 50);
});
