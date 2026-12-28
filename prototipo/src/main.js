/* Prototipo CAAAP · Gestión y MRV de proyectos.
   Estilos base adaptados de Gr8r Studio (MIT, ver LICENSE-gr8r-studio.txt). */
import './styles/index.css';
import './app.css';
import { ME } from './data.js';
import { $, A, S, av, esc, ic, link, mem, navigate, parseRoute, projByKey, setRenderer, toast } from './core.js';
import { bindIdeaDnd, ideaDrawer, ideaModal, pageIdeas, seedLogs } from './ideas.js';
import { pageProject, pageProjects } from './projects.js';
import { newIdeaModal } from './newidea.js';
import { pendingCount } from './field.js';
import { pageVerify } from './verify.js';
import { pageReports } from './reports.js';
import { afterMap, destroyMap, pageMap } from './map.js';
import { afterAI, pageAI } from './ai.js';
import { actorDrawer, pageActors } from './actors.js';
import { pageAudit } from './audit.js';
import { afterTimeline, pageCalendar, pageTimeline } from './plan.js';
import { health, pIndex } from './calc.js';

/* ---------- shell ---------- */
function sitem(href, label, icon, opt = {}) {
  const r = S.route.page;
  const on = opt.on ?? false;
  return link(href, `${ic(icon, 16)}<span class="trunc">${label}</span>${opt.ct ? `<span class="ct ${opt.alert ? 'alert' : ''}">${opt.ct}</span>` : ''}`, `sitem ${on ? 'on' : ''}`, `data-r="${r}" ${on ? 'aria-current="page"' : ''}`);
}
function soonItem(label, icon, ct) {
  return `<button class="sitem" data-a="soon" data-what="${esc(label)}">${ic(icon, 16)}<span class="trunc">${label}</span>${ct ? `<span class="ct">${ct}</span>` : ''}</button>`;
}
function sidebar() {
  const r = S.route;
  const me = mem(ME);
  const running = S.projects.filter(p => ['ejecucion', 'cierre'].includes(p.status));
  return `<nav class="side" aria-label="Principal">
    <div class="side-top"><button class="ws grow"><span class="ws-logo" style="--c:var(--accent)">C</span><span class="ws-name trunc">CAAAP · Proyectos</span><span class="faint">${ic('chevrons-up-down', 13)}</span></button></div>
    <div class="side-scroll">
      ${sitem('/ideas', 'Inicio', 'house')}
      <div class="sgroup"><div class="sgroup-h">Gestión</div>
        ${sitem('/ideas', 'Banco de ideas', 'lightbulb', { on: r.page === 'ideas', ct: S.ideas.filter(i => ['registrada', 'evaluacion', 'priorizada', 'formulacion'].includes(i.state)).length })}
        ${sitem('/proyectos', 'Proyectos', 'folder-kanban', { on: r.page === 'projects' || r.page === 'project', ct: S.projects.length })}
        ${sitem('/timeline', 'Timeline', 'chart-gantt', { on: r.page === 'timeline' })}
        ${sitem('/calendario', 'Calendario', 'calendar', { on: r.page === 'calendar' })}
        ${sitem('/verificacion', 'Verificación', 'shield-check', { on: r.page === 'verify', ct: pendingCount() || '', alert: pendingCount() > 0 })}
        ${sitem('/reportes', 'Reportes', 'chart-column', { on: r.page === 'reports' })}
        ${sitem('/mapa', 'Mapa', 'map', { on: r.page === 'map' })}
        ${sitem('/asistente', 'Asistente IA', 'sparkles', { on: r.page === 'ai' })}
      </div>
      <div class="sgroup"><div class="sgroup-h">Directorio</div>
        ${sitem('/actores', 'Actores aliados', 'handshake', { on: r.page === 'actors' })}
        ${soonItem('Territorios', 'mountain')}
        ${sitem('/auditoria', 'Auditoría', 'history', { on: r.page === 'audit' })}
      </div>
      <div class="sgroup"><div class="sgroup-h">En ejecución</div>
        ${running
          .map(p => {
            const h = health(pIndex(p));
            return link(`/proyectos/${p.key}`, `<span class="pdot" style="--c:${p.c}"></span><span class="trunc">${esc(p.name)}</span>${h === 'low' || h === 'mid' ? `<span class="hdot ${h}" title="${h === 'low' ? 'En riesgo' : 'Atención'}"></span>` : ''}`, `sitem ${r.page === 'project' && r.id === p.key ? 'on' : ''}`);
          })
          .join('')}
      </div>
    </div>
    <div class="side-bot">
      ${soonItem('Configuración', 'settings')}
      <button class="sitem" style="height:38px">${av(ME, 'md')}<span class="grow col" style="line-height:1.15;align-items:flex-start"><span style="color:var(--text);font-weight:500">${me.name}</span><span class="faint" style="font-size:11px">${me.role}</span></span>${ic('chevrons-up-down', 13)}</button>
    </div>
  </nav>`;
}
function crumbs() {
  const r = S.route;
  const c = (href, label, cur = false) => (cur ? `<span class="cur">${label}</span>` : link(href, label));
  const sep = '<span class="sep">/</span>';
  if (r.page === 'ideas') return [c('/ideas', 'Banco de ideas', !r.id), r.id ? c('', `<span class="mono">${esc(r.id)}</span>`, true) : ''].filter(Boolean).join(sep);
  if (r.page === 'projects') return c('', 'Proyectos', true);
  if (r.page === 'project') {
    const p = projByKey(r.id);
    return [c('/proyectos', 'Proyectos'), c('', p ? `<span class="pdot" style="--c:${p.c}"></span><span class="mono faint">${p.key}</span>&nbsp;${esc(p.name)}` : esc(r.id), true)].join(sep);
  }
  if (r.page === 'timeline') return c('', 'Timeline', true);
  if (r.page === 'calendar') return c('', 'Calendario', true);
  if (r.page === 'verify') return [c('/verificacion', 'Verificación', !r.id), r.id ? c('', `<span class="mono">${esc(r.id)}</span>`, true) : ''].filter(Boolean).join(sep);
  if (r.page === 'reports') return c('', 'Reportes', true);
  if (r.page === 'map') return c('', 'Mapa de intervención', true);
  if (r.page === 'ai') return c('', 'Asistente IA', true);
  if (r.page === 'actors') return [c('/actores', 'Actores aliados', !r.id), r.id ? c('', `<span class="mono">${esc(r.id)}</span>`, true) : ''].filter(Boolean).join(sep);
  if (r.page === 'audit') return c('', 'Auditoría', true);
  return c('', esc(r.name || ''), true);
}
function topbar() {
  const proj = S.route.page === 'project';
  return `<header class="topbar">
    <nav class="crumbs">${crumbs()}</nav>
    ${proj ? `<button class="ibtn ibtn-sm" data-a="soon" data-what="Favoritos" title="Favorito">${ic('star', 15)}</button><button class="ibtn ibtn-sm" data-a="soon" data-what="Más opciones">${ic('ellipsis', 15)}</button>` : ''}
    <span class="sp"></span>
    ${proj ? `<button class="btn btn-ghost btn-sm" data-a="copyLink">${ic('link', 13)}Compartir</button>${link('/asistente', `${ic('sparkles', 14)}Preguntar a la IA`, 'btn btn-ghost btn-sm ai')}` : `<div class="topsearch static" aria-hidden="true">${ic('search', 14)}<span class="lbltxt">Buscar o preguntar a la IA…</span><span class="kbd">Ctrl K</span></div>`}
    <button class="ibtn" data-a="soon" data-what="Notificaciones" style="position:relative">${ic('bell', 16)}<span class="bdot-top"></span></button>
  </header>`;
}
function page() {
  const r = S.route;
  if (r.page === 'ideas') return pageIdeas();
  if (r.page === 'projects') return pageProjects();
  if (r.page === 'project') return pageProject();
  if (r.page === 'timeline') return pageTimeline();
  if (r.page === 'calendar') return pageCalendar();
  if (r.page === 'verify') return pageVerify();
  if (r.page === 'reports') return pageReports();
  if (r.page === 'map') return pageMap();
  if (r.page === 'ai') return pageAI();
  if (r.page === 'actors') return pageActors();
  if (r.page === 'audit') return pageAudit();
  return `<div class="page"><div class="empty-state" style="margin-top:60px"><div class="glyph">${ic('hammer', 20)}</div><h2 class="es-h">Esta sección llega en un próximo mockup</h2><p>${esc(location.pathname)}</p>${link('/ideas', 'Ir al banco de ideas', 'btn btn-secondary btn-sm')}</div></div>`;
}
const TITLES = { ideas: 'Banco de ideas', projects: 'Proyectos', project: 'Proyecto', timeline: 'Timeline', calendar: 'Calendario', verify: 'Verificación', reports: 'Reportes', map: 'Mapa', ai: 'Asistente IA', actors: 'Actores aliados', audit: 'Auditoría' };

/* ---------- render ---------- */
let lastPage = null;
function render() {
  if (S.route.page === 'redirect') {
    history.replaceState({}, '', S.route.to);
    S.route = parseRoute();
  }
  const keep = $('#board')?.scrollLeft;
  const app = $('#app');
  if (!app.firstChild) app.innerHTML = `<div class="shell"><div id="side-slot"></div><main class="main" id="main"><div id="top-slot"></div><div class="content" id="content"></div></main></div>`;
  $('#side-slot').outerHTML = sidebar();
  app.querySelector('.side').id = 'side-slot';
  $('#top-slot').innerHTML = topbar();
  const content = $('#content');
  content.classList.toggle('fx-route', S.fx.route);
  content.innerHTML = page();
  if (keep != null && $('#board')) $('#board').scrollLeft = keep;
  const mScroll = $('.ni .modal-b')?.scrollTop;
  $('#layer').innerHTML = ideaDrawer() + ideaModal() + newIdeaModal() + actorDrawer();
  if (mScroll && $('.ni .modal-b')) $('.ni .modal-b').scrollTop = mScroll;
  if (S.route.page === 'timeline') afterTimeline(lastPage !== 'timeline');
  if (S.route.page === 'map') afterMap(lastPage !== 'map');
  else if (lastPage === 'map') destroyMap();
  if (S.route.page === 'ai') afterAI();
  document.title = `${TITLES[S.route.page] || 'Prototipo'} · MRV CAAAP`;
  lastPage = S.route.page;
  if (S.fx.focusNew) $('#ni-name')?.focus();
  S.fx = { route: false, tab: false, moved: null, added: null, drawer: false };
  $('#reason')?.focus();
}
setRenderer(render);

/* ---------- acciones generales ---------- */
Object.assign(A, {
  soon: el => toast(`«${esc(el.dataset.what)}» se construye en un próximo mockup`),
  copyLink: () => {
    navigator.clipboard?.writeText(location.href);
    toast('Enlace copiado: la URL abre esta misma vista');
  },
});

/* ---------- eventos ---------- */
document.addEventListener('click', ev => {
  const a = ev.target.closest('a[data-link]');
  if (a && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && ev.button === 0) {
    ev.preventDefault();
    ev.stopPropagation();
    const soft = a.hasAttribute('data-soft');
    if (soft) S.fx.tab = true;
    const toIdea = a.getAttribute('href').startsWith('/ideas/');
    if (toIdea) S.fx.drawer = true;
    navigate(a.getAttribute('href'), { soft: soft || (toIdea && S.route.page === 'ideas') });
    return;
  }
  const el = ev.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (fn) {
    ev.preventDefault();
    fn(el);
  }
});
window.addEventListener('popstate', () => {
  const prev = S.route.page;
  S.route = parseRoute();
  if (prev !== S.route.page) S.fx.route = true;
  render();
});
document.addEventListener('input', ev => {
  const id = ev.target.id;
  if (id !== 'q' && id !== 'proj-q') return;
  if (id === 'q') S.ui.q = ev.target.value;
  else S.ui.projQ = ev.target.value;
  const pos = ev.target.selectionStart;
  render();
  const el = document.getElementById(id);
  el.focus();
  el.setSelectionRange(pos, pos);
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'region') {
    S.ui.region = ev.target.value;
    S.fx.tab = true;
    render();
  }
  if (ev.target.id === 'proj-st') {
    const u = new URL(location.href);
    ev.target.value ? u.searchParams.set('estado', ev.target.value) : u.searchParams.delete('estado');
    S.fx.tab = true;
    navigate(u.pathname + u.search, { soft: true });
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    if (S.ui.newIdea) A.closeNewIdea();
    else if (S.ui.modal) A.closeModal();
    else if ($('.drawer')) (S.route.page === 'actors' ? A.actClose : A.closeDrawer)();
  }
  if (ev.key === 'Enter' && ev.target.matches('[data-a][role="button"]')) A[ev.target.dataset.a]?.(ev.target);
});
bindIdeaDnd();

/* ---------- arranque ---------- */
seedLogs();
S.route = parseRoute();
render();
