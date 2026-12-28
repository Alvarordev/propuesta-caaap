/* Núcleo: utilidades, estado, router por URL, ayudas visuales y registro de acciones. */
import { ICONS } from 'virtual:icons';
import { IDEAS, MEMBERS, PROJECTS, PSTATES, TODAY } from './data.js';

export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const ic = (n, s = 16, cls = '') =>
  `<svg class="i ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || '<rect x="5" y="5" width="14" height="14" rx="3"/>'}</svg>`;

/* ---------- fechas ---------- */
export const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MESL = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const DIA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const parse = d => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd);
};
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addD = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const diffD = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
export const fdate = d => {
  const x = parse(d);
  return `${x.getDate()} ${MES[x.getMonth()]} ${x.getFullYear()}`;
};
export const fshort = d => {
  const x = parse(d);
  return `${x.getDate()} ${MES[x.getMonth()]}` + (x.getFullYear() !== parse(TODAY).getFullYear() ? ` ${String(x.getFullYear()).slice(2)}` : '');
};

/* ---------- estado ---------- */
export const S = {
  ideas: structuredClone(IDEAS),
  projects: structuredClone(PROJECTS),
  route: { page: 'ideas' },
  ui: { q: '', region: '', projQ: '', composing: false, modal: null, open: {}, tlZoom: 'month' },
  fx: { route: true, tab: false, moved: null, added: null, drawer: false },
  drag: null,
  seq: 19,
};
/* una actividad padre abarca las fechas de sus subactividades */
function spanDates(list) {
  list.forEach(a => {
    if (!a.kids?.length) return;
    spanDates(a.kids);
    a.start = a.kids.reduce((m, k) => (k.start < m ? k.start : m), a.kids[0].start);
    a.end = a.kids.reduce((m, k) => (k.end > m ? k.end : m), a.kids[0].end);
  });
}
S.projects.forEach(p => spanDates(p.acts));
export const mem = id => MEMBERS[id];
/* eventos de auditoría que no viven en una idea o proyecto (IA, actores, sesiones) — solo se agregan */
export const AUD = [];
const hhmm = () => new Date().toTimeString().slice(0, 5);
export const audit = e => AUD.unshift({ at: '2026-12-28', tm: hhmm(), seq: Date.now() + AUD.length, ...e });
export const nowTm = hhmm;
export const projByKey = k => S.projects.find(p => p.key === k);
export const ideaByKey = k => S.ideas.find(i => i.key === k);

/* ---------- router: la URL es la fuente de verdad de la vista ---------- */
export function parseRoute() {
  const u = new URL(location.href);
  const seg = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const q = Object.fromEntries(u.searchParams);
  if (seg[0] === 'ideas') return { page: 'ideas', id: seg[1] || null, q };
  if (seg[0] === 'proyectos' && seg[1]) return { page: 'project', id: seg[1], q };
  if (seg[0] === 'proyectos') return { page: 'projects', q };
  if (seg[0] === 'timeline') return { page: 'timeline', q };
  if (seg[0] === 'calendario') return { page: 'calendar', q };
  if (seg[0] === 'verificacion') return { page: 'verify', id: seg[1] || null, q };
  if (seg[0] === 'reportes') return { page: 'reports', id: seg[1] || null, q };
  if (seg[0] === 'mapa') return { page: 'map', q };
  if (seg[0] === 'asistente') return { page: 'ai', q };
  if (seg[0] === 'actores') return { page: 'actors', id: seg[1] || null, q };
  if (seg[0] === 'auditoria') return { page: 'audit', q };
  if (!seg.length) return { page: 'redirect', to: '/ideas' };
  return { page: 'soon', name: seg[0], q };
}
let _render = () => {};
export const setRenderer = fn => (_render = fn);
export function render() {
  _render();
}
/* navigate(url): cambia la URL y vuelve a pintar. `soft` = misma página, sin animación de ruta (filtros, drawer). */
export function navigate(url, { replace = false, soft = false } = {}) {
  if (url === location.pathname + location.search) return;
  history[replace ? 'replaceState' : 'pushState']({}, '', url);
  const prev = S.route.page;
  S.route = parseRoute();
  if (!soft && prev !== S.route.page) S.fx.route = true;
  render();
  if (!soft) $('#content')?.scrollTo?.(0, 0);
}
/* setQuery(): actualiza parámetros de la URL actual (vista, mes, filtros) */
export function setQuery(patch, opt = {}) {
  const u = new URL(location.href);
  Object.entries(patch).forEach(([k, v]) => (v == null || v === '' ? u.searchParams.delete(k) : u.searchParams.set(k, v)));
  navigate(u.pathname + u.search, { soft: true, ...opt });
}

/* ---------- acciones (data-a="nombre") ---------- */
export const A = {};

/* ---------- ayudas visuales ---------- */
export function av(id, cls = 'sm') {
  const m = mem(id);
  const ini = m.name
    .split(' ')
    .map(x => x[0])
    .join('')
    .slice(0, 2);
  return `<span class="av ${cls}" style="--c:${m.c}" title="${esc(m.name)} · ${m.role}">${ini}</span>`;
}
export const avStack = (ids, cls = 'sm') => `<span class="avs">${ids.map(i => av(i, cls)).join('')}</span>`;
export const names = ids => {
  const n = ids.map(i => mem(i).name.split(' ')[0]);
  return n.length > 2 ? `${n.slice(0, 2).join(', ')} +${n.length - 2}` : n.join(' y ');
};
export const prog = (v, cls = '') => `<span class="prog ${cls}"><i style="--p:${Math.max(0, Math.min(1, v))}"></i></span>`;
export const pstatus = s => `<span class="pstate" style="--c:${PSTATES[s].c}"><i></i>${PSTATES[s].name}</span>`;
export const picon = (p, cls = '', s = 15) => `<span class="picon ${cls}" style="--c:${p.c}">${ic(p.icon, s)}</span>`;
export const link = (href, inner, cls = '', extra = '') => `<a href="${href}" data-link class="${cls}" ${extra}>${inner}</a>`;

/* ---------- toasts ---------- */
export function toast(msg, opt = {}) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${opt.err ? ic('circle-alert', 15, 'bad') : ic('circle-check', 15, 'ok')}<span class="grow">${msg}</span>${opt.undo ? '<button class="ta">Deshacer</button>' : ''}`;
  const kill = () => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 160);
  };
  if (opt.undo)
    el.querySelector('.ta').onclick = () => {
      opt.undo();
      kill();
    };
  $('#toasts').appendChild(el);
  setTimeout(kill, opt.ms || 4200);
}
