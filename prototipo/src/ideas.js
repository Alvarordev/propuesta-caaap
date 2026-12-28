/* Banco de ideas: tablero por etapas con reglas de paso (Requerimientos 2). */
import { CRITERIA, FORMULATION, ME, MIN_EVALS, ORDER, STATES, THRESHOLD, TODAY, TYPES } from './data.js';
import { $, A, S, av, esc, fdate, ic, ideaByKey, link, mem, navigate, prog, projByKey, render, setQuery, toast, nowTm } from './core.js';

const st = id => STATES.find(s => s.id === id);
const view = () => (S.route.q.vista === 'cerradas' ? 'closed' : 'open');
const ideaUrl = (key = '') => `/ideas${key ? '/' + key : ''}${view() === 'closed' ? '?vista=cerradas' : ''}`;

/* ---------- puntaje (Requerimientos 2.4) ---------- */
export function score1(e) {
  return Math.round(CRITERIA.reduce((a, c) => a + (c.w * e.s[c.id]) / 5, 0));
}
export function score(i) {
  if (!i.evals.length) return null;
  return Math.round(i.evals.reduce((a, e) => a + score1(e), 0) / i.evals.length);
}
const critAvg = (i, cid) => (i.evals.length ? i.evals.reduce((a, e) => a + e.s[cid], 0) / i.evals.length : 0);
const tone = v => (v == null ? 'none' : v >= THRESHOLD ? 'ok' : v >= THRESHOLD - 10 ? 'mid' : 'low');

/* historial inicial (auditoría) generado a partir del estado de ejemplo */
export function seedLogs() {
  S.ideas.forEach(i => {
    const after = (d, n) => {
      const x = new Date(d);
      x.setDate(x.getDate() + n);
      return x.toISOString().slice(0, 10);
    };
    const L = [{ by: i.by, t: 'registró la idea', at: i.date }];
    const idx = ORDER.indexOf(i.state);
    if (idx >= 1 || ['archivada', 'rechazada'].includes(i.state)) L.push({ by: 'm2', t: 'pasó la idea a En evaluación', at: after(i.date, 3), from: 'registrada', to: 'evaluacion' });
    i.evals.forEach((e, k) => L.push({ by: e.by, t: `calificó la idea (${score1(e)} pts)`, at: after(i.date, 5 + k * 2) }));
    if (idx >= 2) L.push({ by: 'm1', t: `priorizó la idea con ${score(i)} pts (umbral ${THRESHOLD})`, at: after(i.date, 14), from: 'evaluacion', to: 'priorizada', note: `Puntaje ${score(i)} ≥ umbral ${THRESHOLD} con ${i.evals.length} evaluaciones` });
    if (idx >= 3) L.push({ by: 'm1', t: `inició la formulación · borrador ${i.draft || 'PRY-B'}`, at: after(i.date, 18), from: 'priorizada', to: 'formulacion' });
    if (idx >= 4) L.push({ by: 'm1', t: `aprobó el proyecto ${i.project}`, at: after(i.date, 40), from: 'formulacion', to: 'convertida', note: 'Checklist de formulación 6/6' });
    if (i.state === 'archivada') L.push({ by: 'm1', t: 'archivó la idea', note: i.reason, at: after(i.date, 20), from: 'evaluacion', to: 'archivada' });
    if (i.state === 'rechazada') L.push({ by: 'm2', t: 'rechazó la idea', note: i.reason, at: after(i.date, 20), from: 'evaluacion', to: 'rechazada' });
    i.log = L.reverse();
  });
}

/* ---------- reglas de paso ---------- */
function gate(i, to) {
  const from = i.state;
  if (from === to) return { ok: true, same: true };
  if (from === 'convertida') return { ok: false, why: 'Ya es un proyecto: se gestiona desde Proyectos' };
  const a = ORDER.indexOf(from),
    b = ORDER.indexOf(to);
  if (b < 0) return { ok: false, why: 'Usa Archivar o Rechazar desde la tarjeta' };
  if (b > a + 1) return { ok: false, why: 'Las ideas avanzan una etapa a la vez' };
  if (b < a) return { ok: true, back: true };
  if (to === 'evaluacion' && i.missing?.length) return { ok: false, why: `Faltan campos: ${i.missing.join(', ')}` };
  if (to === 'priorizada') {
    if (i.evals.length < MIN_EVALS) return { ok: false, why: `Necesita ${MIN_EVALS} evaluaciones (tiene ${i.evals.length})` };
    const s = score(i);
    if (s < THRESHOLD) return { ok: false, why: `Puntaje ${s} < umbral ${THRESHOLD}` };
  }
  if (to === 'convertida') {
    const n = (i.form || []).length;
    if (n < FORMULATION.length) return { ok: false, why: `Checklist de formulación ${n}/${FORMULATION.length}` };
  }
  return { ok: true };
}

/* ---------- piezas ---------- */
export function stateIcon(id, s = 14) {
  const c = st(id).c;
  const r = 5.4;
  const ring = `<circle cx="7" cy="7" r="${r}" fill="none" stroke="${c}" stroke-width="1.5"/>`;
  const pie = f => {
    const ang = f * 2 * Math.PI - Math.PI / 2;
    return `<path d="M7 7 L7 3.4 A3.6 3.6 0 ${f > 0.5 ? 1 : 0} 1 ${(7 + 3.6 * Math.cos(ang)).toFixed(2)} ${(7 + 3.6 * Math.sin(ang)).toFixed(2)} Z" fill="${c}"/>`;
  };
  let inner;
  if (id === 'registrada') inner = `<circle cx="7" cy="7" r="${r}" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="1.9 2.1"/>`;
  else if (id === 'evaluacion') inner = ring + pie(0.25);
  else if (id === 'priorizada') inner = ring + pie(0.5);
  else if (id === 'formulacion') inner = ring + pie(0.75);
  else if (id === 'convertida')
    inner = `<circle cx="7" cy="7" r="6.2" fill="${c}"/><path d="M4.4 7.2 6.2 9 9.7 5.3" fill="none" stroke="var(--surface)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  else if (id === 'archivada')
    inner = `<rect x="1.5" y="2.5" width="11" height="3" rx="1" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M2.6 5.6v5a1 1 0 0 0 1 1h6.8a1 1 0 0 0 1-1v-5M5.6 8h2.8" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`;
  else inner = `<circle cx="7" cy="7" r="6.2" fill="${c}"/><path d="M5 5l4 4M9 5l-4 4" stroke="var(--surface)" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg width="${s}" height="${s}" viewBox="0 0 14 14" aria-hidden="true" style="flex-shrink:0">${inner}</svg>`;
}
export function ring(v, size = 26, t = null, label = null) {
  t = t || tone(v);
  const R = size / 2 - 2.5,
    C = 2 * Math.PI * R;
  const frac = v == null ? 0 : Math.min(1, v / 100);
  return `<span class="sring ${t}" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${R}" class="trk"/><circle cx="${size / 2}" cy="${size / 2}" r="${R}" class="val" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>
    <b>${label ?? (v == null ? '–' : v)}</b></span>`;
}
export const PRIO = { alta: ['Alta', 'var(--orange)'], media: ['Media', 'var(--accent)'], baja: ['Baja', 'var(--text-4)'] };
export const prioPill = p => (p ? `<span class="prio" style="--c:${PRIO[p][1]}">${ic('flag', 12)}${PRIO[p][0]}</span>` : '<span class="faint">Sin definir</span>');
export const typeLbl = t => !TYPES[t] ? `<span class="lbl" style="--c:var(--text-4)"><i></i>Sin tipo</span>` : `<span class="lbl" style="--c:${TYPES[t].c}"><i></i>${TYPES[t].name}</span>`;

function card(i) {
  const fx = (S.fx.moved === i.id ? ' fx-moved' : '') + (S.fx.added === i.id ? ' fx-added' : '');
  let extra = '';
  if (i.state === 'registrada' && i.missing?.length) extra = `<div class="kwarn">${ic('circle-alert', 13)}<span>Faltan ${i.missing.length} campos</span></div>`;
  if (i.state === 'evaluacion')
    extra = `<div class="subp">${ic('list-checks', 12)}<span class="num">${i.evals.length}/3 evaluaciones</span>${prog(Math.min(1, i.evals.length / 3), i.evals.length >= MIN_EVALS ? 'green' : '')}</div>`;
  if (i.state === 'formulacion') {
    const n = (i.form || []).length;
    extra = `<div class="subp">${ic('file-pen-line', 12)}<span class="num">Formulación ${n}/${FORMULATION.length}</span>${prog(n / FORMULATION.length, n === FORMULATION.length ? 'green' : '')}</div>${link('/proyectos/' + i.draft, `${ic('folder-pen', 12)}<span class="mono">${i.draft}</span><span class="faint">borrador</span>`, 'klink')}`;
  }
  if (i.state === 'convertida') extra = link('/proyectos/' + i.project, `${ic('folder-check', 12)}<span class="mono">${i.project}</span><span>· Ver proyecto</span>${ic('arrow-up-right', 12)}`, 'klink ok');
  if (i.reason) extra = `<div class="kreason">${ic(i.state === 'rechazada' ? 'circle-x' : 'archive', 12)}<span>${esc(i.reason)}</span></div>`;
  const acts =
    i.state === 'archivada' || i.state === 'rechazada'
      ? `<button class="ibtn ibtn-xs" data-a="restore" data-id="${i.id}" title="Reactivar como Registrada">${ic('rotate-ccw', 13)}</button>`
      : i.state === 'convertida'
        ? ''
        : `<button class="ibtn ibtn-xs" data-a="openIdea" data-key="${i.key}" title="Evaluar">${ic('star', 13)}</button><button class="ibtn ibtn-xs" data-a="askClose" data-kind="archivada" data-id="${i.id}" title="Archivar">${ic('archive', 13)}</button><button class="ibtn ibtn-xs" data-a="askClose" data-kind="rechazada" data-id="${i.id}" title="Rechazar">${ic('ban', 13)}</button>`;
  return `<div class="kcard idea st-${i.state}${fx}" draggable="${i.state !== 'convertida'}" data-card="${i.id}" data-a="openIdea" data-key="${i.key}" role="button" tabindex="0" aria-label="${esc(i.title)}">
    <div class="ktop"><span class="key">${i.key}</span>${typeLbl(i.type)}</div>
    <div class="row" style="align-items:flex-start;gap:8px"><div class="title grow">${esc(i.title)}</div>${i.state !== 'registrada' ? ring(score(i)) : ''}</div>
    ${i.reg && i.reg !== '—' ? `<div class="kloc">${ic('map-pin', 12)}<span class="trunc">${[i.com !== 'Por definir' && i.com, [i.dist !== '—' && i.dist, i.reg].filter(Boolean).join(', ')].filter(Boolean).map(esc).join(' · ')}</span></div>` : `<div class="kloc faint">${ic('map-pin', 12)}<span>Territorio por definir</span></div>`}
    ${extra}
    <div class="meta">
      ${i.pop ? `<span class="m">${ic('users', 12)}${esc(i.pop)}</span>` : ''}
      <span class="m">${ic('calendar', 12)}${fdate(i.date)}</span>
      ${i.prio === 'alta' ? `<span class="m prio-ic" title="Prioridad alta">${ic('flag', 12)}</span>` : ''}
      <span class="av-wrap">${av(i.by)}</span>
    </div>
    ${acts ? `<div class="hacts">${acts}</div>` : ''}
  </div>`;
}

function visible() {
  const q = S.ui.q.trim().toLowerCase();
  return S.ideas.filter(i => (!S.ui.region || i.reg === S.ui.region) && (!q || [i.title, i.com, i.dist, i.reg, i.pueblo, i.key].some(x => x.toLowerCase().includes(q))));
}
function column(s, ideas) {
  const list = ideas.filter(i => i.state === s.id);
  list.sort((a, b) => (s.id === 'evaluacion' || s.id === 'priorizada' ? (score(b) ?? 0) - (score(a) ?? 0) : b.date.localeCompare(a.date)));
  const head =
    s.id === 'priorizada'
      ? `<span class="gate-chip" title="Puntaje mínimo para priorizar">${ic('gauge', 12)}≥ ${THRESHOLD}</span>`
      : s.id === 'evaluacion'
        ? `<span class="gate-chip" title="Ordenadas por puntaje">${ic('arrow-down-wide-narrow', 12)}puntaje</span>`
        : '';
  return `<section class="bcol" data-col="${s.id}" style="--sc:${s.c}">
    <div class="bcol-h">${stateIcon(s.id)}<span>${s.name}</span><span class="cnt">${list.length}</span>${head}
      <span class="acts">${s.id === 'registrada' ? `<button class="ibtn ibtn-xs" data-a="compose" title="Nueva idea">${ic('plus', 14)}</button>` : ''}<button class="ibtn ibtn-xs" title="Opciones">${ic('ellipsis', 14)}</button></span></div>
    <div class="bcol-gate" aria-live="polite"></div>
    <div class="bcol-b">
      ${list.map(card).join('') || `<div class="bempty">${s.open ? 'Arrastra una idea aquí' : 'Sin ideas'}</div>`}
      ${s.id === 'registrada' ? `<button class="addcard" data-a="compose">${ic('plus', 14)}Nueva idea</button>` : ''}
    </div>
  </section>`;
}

export function pageIdeas() {
  const nOpen = S.ideas.filter(i => st(i.state).open).length;
  const nClosed = S.ideas.length - nOpen;
  const regions = [...new Set(S.ideas.map(i => i.reg))].sort();
  const cols = STATES.filter(s => s.open === (view() === 'open'));
  return `<div class="page flush">
    <div class="proj-h">
      <div class="t">
        <span class="picon lg" style="--c:var(--orange)">${ic('lightbulb', 18)}</span>
        <h1>Banco de ideas</h1>
        <span class="hsub">${S.ideas.length} ideas · ${S.ideas.filter(i => i.state === 'priorizada').length} priorizadas · umbral ${THRESHOLD} pts</span>
        <span class="sp"></span>
        <button class="btn btn-secondary btn-sm" data-a="soon" data-what="Configurar criterios y pesos">${ic('sliders-horizontal', 13)}Criterios</button>
        <button class="btn btn-primary btn-sm" data-a="compose">${ic('plus', 14)}Nueva idea</button>
      </div>
      <nav class="tabs">${[
        ['board', 'Tablero', 'square-kanban'],
        ['prio', 'Priorización', 'list-ordered'],
        ['list', 'Lista', 'list'],
        ['funnel', 'Embudo', 'filter'],
      ]
        .map(([k, n, i]) => `<button class="tab ${k === 'board' ? 'on' : ''}" ${k === 'board' ? '' : `data-a="soon" data-what="Vista ${n}"`}>${ic(i, 14)}${n}</button>`)
        .join('')}</nav>
    </div>
    <div class="toolbar">
      <label class="inwrap search-sm">${ic('search', 14)}<input class="input" id="q" placeholder="Buscar idea, comunidad, pueblo…" value="${esc(S.ui.q)}"></label>
      <label class="selwrap">${ic('map-pinned', 13)}<select id="region" aria-label="Región"><option value="">Todas las regiones</option>${regions.map(r => `<option ${S.ui.region === r ? 'selected' : ''}>${r}</option>`).join('')}</select>${ic('chevron-down', 12)}</label>
      <span class="sp"></span>
      <div class="seg viewseg" role="tablist" aria-label="Columnas visibles">
        ${link('/ideas', `${ic('kanban', 13)}En curso<span class="cnt">${nOpen}</span>`, view() === 'open' ? 'on' : '', 'data-soft')}
        ${link('/ideas?vista=cerradas', `${ic('archive', 13)}Archivadas y rechazadas<span class="cnt">${nClosed}</span>`, view() === 'closed' ? 'on' : '', 'data-soft')}
      </div>
    </div>
    <div class="pbody${S.fx.tab ? ' fx-tab' : ''}"><div class="board ${view() === 'closed' ? 'closed' : ''}" id="board">${cols.map(s => column(s, visible())).join('')}</div></div>
  </div>`;
}

/* ---------- drawer de idea ---------- */
export function ideaDrawer() {
  const i = S.route.page === 'ideas' && S.route.id && ideaByKey(S.route.id);
  if (!i) return '';
  const s = score(i);
  const prop = (icon, k, v) => `<dt>${ic(icon, 14)}${k}</dt><dd>${v}</dd>`;
  const evaluated = i.evals.map(e => e.by);
  const canEval = st(i.state).open && i.state !== 'convertida' && !evaluated.includes(ME);
  const proj = i.project ? projByKey(i.project) : i.draft ? projByKey(i.draft) : null;
  return `<div class="drawer-scrim" data-a="closeDrawer"></div><aside class="drawer ${S.fx.drawer ? 'enter' : ''}" role="dialog" aria-label="${esc(i.title)}">
    <div class="drawer-h">
      <span class="pstate" style="--c:${st(i.state).c}">${stateIcon(i.state)}${st(i.state).name}</span>
      <span class="mono faint" style="font-size:11.5px;padding:0 6px">${i.key}</span>
      <span class="sp"></span>
      ${proj ? link('/proyectos/' + proj.key, `${ic('folder-open', 13)}${i.project ? 'Ver proyecto' : 'Ver borrador'}`, 'btn btn-sm btn-secondary') : ''}
      <button class="ibtn ibtn-sm" data-a="copyLink" title="Copiar enlace">${ic('link', 15)}</button>
      <button class="ibtn ibtn-sm" data-a="closeDrawer" title="Cerrar (Esc)">${ic('x', 16)}</button>
    </div>
    <div class="drawer-b">
      <h2 class="dtitle">${esc(i.title)}</h2>
      ${i.state === 'convertida' ? `<div class="alert ok">${ic('circle-check', 15)}<span>Convertida en <b>${i.project}</b>. La idea queda como registro de origen y su historial sigue siendo auditable.</span></div>` : ''}
      ${i.missing?.length ? `<div class="alert warn">${ic('circle-alert', 15)}<span>Para pasar a evaluación faltan: <b>${i.missing.join(', ')}</b>.</span></div>` : ''}
      ${i.reason ? `<div class="alert ${i.state === 'rechazada' ? 'danger' : ''}">${ic(i.state === 'rechazada' ? 'circle-x' : 'archive', 15)}<span><b>${st(i.state).name}:</b> ${esc(i.reason)}</span></div>` : ''}
      <dl class="dprops">
        ${prop('user', 'Propuesta por', `${av(i.by)}<span>${mem(i.by).name}</span>`)}
        ${prop('tag', 'Tipo', typeLbl(i.type))}
        ${prop('house', 'Comunidad', esc(i.com))}
        ${prop('map-pin', 'Territorio', `${esc(i.dist)}, ${esc(i.reg)}`)}
        ${prop('feather', 'Pueblo', esc(i.pueblo))}
        ${prop('users', 'Población', i.pop ? esc(i.pop) : '<span class="faint">Sin completar</span>')}
        ${prop('wallet', 'Recursos estimados', i.cost ? esc(i.cost) : '<span class="faint">Sin completar</span>')}
        ${prop('flag', 'Prioridad', prioPill(i.prio))}
        ${prop('calendar', 'Registrada', fdate(i.date))}
      </dl>
      <div class="dsec"><div class="dsec-h"><h3>Problema o necesidad</h3></div><p class="dtext">${esc(i.problem)}</p></div>
      ${i.goals ? `<div class="dsec"><div class="dsec-h"><h3>Objetivos preliminares</h3></div><p class="dtext">${esc(i.goals)}</p></div>` : ''}
      ${i.allies?.length ? `<div class="dsec"><div class="dsec-h"><h3>Alianzas potenciales</h3></div><div class="row" style="flex-wrap:wrap;gap:6px">${i.allies.map(x => `<span class="chipx">${ic('handshake', 13)}${esc(x)}</span>`).join('')}</div></div>` : ''}
      <div class="dsec">
        <div class="dsec-h"><h3>Priorización</h3><span class="cnt">${i.evals.length} evaluaciones</span><span class="sp"></span>${canEval ? `<button class="btn btn-sm btn-secondary" data-a="evalMe" data-id="${i.id}">${ic('star', 13)}Evaluar</button>` : ''}</div>
        <div class="scorebox">
          ${ring(s, 58)}
          <div class="grow">
            <div class="row" style="justify-content:space-between"><b>${s == null ? 'Sin evaluar' : s >= THRESHOLD ? 'Supera el umbral' : 'Debajo del umbral'}</b><span class="faint num">umbral ${THRESHOLD}</span></div>
            <div class="thbar"><i class="${tone(s)}" style="--p:${(s ?? 0) / 100}"></i><b style="left:${THRESHOLD}%"></b></div>
            <div class="row faint" style="font-size:11.5px;gap:6px">${evaluated.map(id => av(id)).join('')}<span>${evaluated.length ? 'Evaluadores' : `Se necesitan ${MIN_EVALS} evaluaciones`}</span></div>
          </div>
        </div>
        <div class="crit">${CRITERIA.map(c => {
          const v = critAvg(i, c.id);
          return `<div class="crow"><span class="trunc">${c.name}</span><span class="w num">${c.w}%</span>${prog(v / 5, v >= 4 ? 'green' : v >= 3 ? '' : v ? 'amber' : '')}<span class="v num">${v ? v.toFixed(1) : '–'}</span></div>`;
        }).join('')}</div>
      </div>
      ${
        i.state === 'formulacion' || i.state === 'convertida'
          ? `<div class="dsec"><div class="dsec-h"><h3>Formulación del proyecto</h3><span class="cnt">${i.state === 'convertida' ? FORMULATION.length : (i.form || []).length}/${FORMULATION.length}</span></div>
        ${FORMULATION.map((f, k) => {
          const ok = i.state === 'convertida' || (i.form || []).includes(k);
          return `<div class="subt ${ok ? 'done' : ''}">${ok ? ic('circle-check', 15, 'okc') : ic('circle', 15, 'faint')}<span class="s">${f}</span></div>`;
        }).join('')}</div>`
          : ''
      }
      <div class="dsec"><div class="dsec-h"><h3>Historial</h3><span class="cnt">auditoría</span></div>
        <div class="tl-log">${i.log
          .map(l => `<div class="act-line">${av(l.by)}<span class="grow"><b>${mem(l.by).name}</b> ${esc(l.t)}${l.note ? `<span class="tnote">“${esc(l.note)}”</span>` : ''}</span><time class="faint">${fdate(l.at)}</time></div>`)
          .join('')}</div>
      </div>
    </div>
  </aside>`;
}

export function ideaModal() {
  const m = S.ui.modal;
  if (!m) return '';
  const i = S.ideas.find(x => x.id === m.id);
  const rej = m.kind === 'rechazada';
  return `<div class="scrim enter" data-a="closeModal"></div><div class="modal-wrap"><div class="modal enter" role="dialog" aria-label="${rej ? 'Rechazar' : 'Archivar'} idea">
    <div class="modal-h"><h2>${rej ? 'Rechazar idea' : 'Archivar idea'}</h2><button class="ibtn ibtn-sm" data-a="closeModal">${ic('x', 16)}</button></div>
    <div class="modal-b">
      <p class="faint" style="margin:0 0 10px">${esc(i.key)} · ${esc(i.title)}</p>
      <label class="label" for="reason">Motivo <span class="faint">(obligatorio, queda en la auditoría)</span></label>
      <textarea class="textarea" id="reason" rows="3" placeholder="${rej ? 'Ej.: no cuenta con respaldo de asamblea comunal' : 'Ej.: sin financiador en esta convocatoria'}"></textarea>
    </div>
    <div class="modal-f"><span class="sp"></span><button class="btn btn-ghost btn-sm" data-a="closeModal">Cancelar</button><button class="btn btn-sm ${rej ? 'btn-danger' : 'btn-primary'}" data-a="confirmClose">${rej ? 'Rechazar' : 'Archivar'}</button></div>
  </div></div>`;
}

/* ---------- mover entre etapas ---------- */
function move(i, to) {
  const g = gate(i, to);
  if (g.same) return;
  if (!g.ok) {
    shake(i.id);
    toast(`No se puede mover a «${st(to).name}»: ${g.why}`, { err: true });
    return;
  }
  const prev = { state: i.state, log: i.log.slice(), draft: i.draft, form: i.form, project: i.project };
  const prevProjects = S.projects.slice();
  let t = `movió la idea a ${st(to).name}`;
  if (to === 'priorizada') t = `priorizó la idea con ${score(i)} pts (umbral ${THRESHOLD})`;
  if (to === 'formulacion' && !i.draft) {
    i.draft = 'PRY-B-0' + S.seq++;
    i.form = [];
    t = `inició la formulación · borrador ${i.draft}`;
    S.projects.push(projectFromIdea(i, i.draft, 'formulacion'));
  }
  if (to === 'convertida') {
    i.project = 'PRY-2027-0' + String(S.seq++).padStart(2, '0');
    t = `aprobó el proyecto ${i.project}`;
    const d = projByKey(i.draft);
    if (d) Object.assign(d, { key: i.project, status: 'aprobado' });
    else S.projects.push(projectFromIdea(i, i.project, 'aprobado'));
  }
  if (g.back) t = `devolvió la idea a ${st(to).name}`;
  i.state = to;
  i.log.unshift({ by: ME, t, at: TODAY, tm: nowTm(), seq: Date.now(), from: prev.state, to });
  S.fx.moved = i.id;
  render();
  const extra = to === 'formulacion' ? ` · se creó el borrador ${i.draft}` : to === 'convertida' ? ` · nuevo proyecto ${i.project}` : '';
  toast(`<b>${i.key}</b> → ${st(to).name}${extra}<span class="faint"> · registrado en auditoría</span>`, {
    undo: () => {
      const created = S.projects.find(p => p.key === i.project);
      Object.assign(i, prev);
      if (created && prev.draft) Object.assign(created, { key: prev.draft, status: 'formulacion' });
      S.projects = prevProjects;
      S.fx.moved = i.id;
      render();
    },
  });
}
function projectFromIdea(i, key, status) {
  return {
    id: 'p' + key, key, name: i.title, icon: 'folder', c: '#5b6ee8', idea: i.key, status,
    start: '2027-03-01', end: '2028-02-29', lead: i.by, team: [i.by], funders: ['f6'], budget: i.cost || 'Por definir',
    terr: `${i.dist}, ${i.reg}`, com: i.com, pueblo: i.pueblo, summary: i.problem,
    logic: [['OG', 'Por definir en la formulación.']], inds: [], acts: [], files: [],
    log: [[ME, `${status === 'aprobado' ? 'aprobó el proyecto' : 'inició la formulación'} desde ${i.key}`, TODAY]],
  };
}
function shake(id) {
  const el = document.querySelector(`[data-card="${id}"]`);
  if (!el) return;
  el.classList.remove('fx-shake');
  void el.offsetWidth;
  el.classList.add('fx-shake');
}

/* ---------- acciones ---------- */
Object.assign(A, {
  openIdea: el => {
    S.fx.drawer = true;
    navigate(ideaUrl(el.dataset.key), { soft: true });
  },
  closeDrawer: () => {
    const d = $('.drawer');
    if (!d) return;
    d.classList.add('leave');
    setTimeout(() => navigate(ideaUrl(), { soft: true }), 170);
  },
  copyLink: () => {
    navigator.clipboard?.writeText(location.href);
    toast('Enlace copiado: la URL abre esta misma idea');
  },
  askClose: el => {
    S.ui.modal = { id: el.dataset.id, kind: el.dataset.kind };
    render();
  },
  closeModal: () => {
    S.ui.modal = null;
    render();
  },
  confirmClose: () => {
    const r = $('#reason').value.trim();
    if (!r) {
      $('#reason').classList.add('err');
      $('#reason').focus();
      return;
    }
    const i = S.ideas.find(x => x.id === S.ui.modal.id);
    const kind = S.ui.modal.kind;
    const prev = { state: i.state, reason: i.reason, log: i.log.slice() };
    i.state = kind;
    i.reason = r;
    i.log.unshift({ by: ME, t: kind === 'rechazada' ? 'rechazó la idea' : 'archivó la idea', note: r, at: TODAY, tm: nowTm(), seq: Date.now(), from: prev.state, to: kind });
    S.ui.modal = null;
    render();
    toast(`<b>${i.key}</b> ${kind === 'rechazada' ? 'rechazada' : 'archivada'} · la ves en «Archivadas y rechazadas»`, {
      undo: () => {
        Object.assign(i, prev);
        render();
      },
    });
  },
  restore: el => {
    const i = S.ideas.find(x => x.id === el.dataset.id);
    i.state = 'registrada';
    delete i.reason;
    i.log.unshift({ by: ME, t: 'reactivó la idea como Registrada', at: TODAY, tm: nowTm(), seq: Date.now(), to: 'registrada' });
    render();
    toast(`<b>${i.key}</b> reactivada en «Registrada»`);
  },
  evalMe: el => {
    const i = S.ideas.find(x => x.id === el.dataset.id);
    const e = { by: ME, s: { alin: 5, urg: 4, pob: 4, via: 4, com: 4, fin: 4 } };
    i.evals.push(e);
    i.log.unshift({ by: ME, t: `calificó la idea (${score1(e)} pts)`, at: TODAY, tm: nowTm(), seq: Date.now() });
    render();
    toast(`Evaluación registrada · nuevo puntaje <b>${score(i)}</b>`);
  },
});

/* ---------- arrastrar y soltar con reglas de paso ---------- */
export function bindIdeaDnd() {
  document.addEventListener('dragstart', ev => {
    const c = ev.target.closest?.('[data-card]');
    if (!c) return;
    const i = S.ideas.find(x => x.id === c.dataset.card);
    S.drag = i;
    ev.dataTransfer.effectAllowed = 'move';
    ev.dataTransfer.setData('text/plain', i.id);
    requestAnimationFrame(() => c.classList.add('dragging'));
    document.querySelectorAll('.bcol[data-col]').forEach(col => {
      const g = gate(i, col.dataset.col);
      col.classList.add(g.same ? 'src' : g.ok ? 'can' : 'cant');
      col.querySelector('.bcol-gate').innerHTML = g.same ? '' : g.ok ? `${ic('circle-check', 13)}<span>${g.back ? 'Devolver aquí' : 'Soltar para mover'}</span>` : `${ic('lock', 13)}<span>${esc(g.why || '')}</span>`;
    });
  });
  document.addEventListener('dragover', ev => {
    const col = ev.target.closest?.('.bcol[data-col]');
    if (!S.drag || !col) return;
    ev.preventDefault();
    ev.dataTransfer.dropEffect = col.classList.contains('cant') ? 'none' : 'move';
    document.querySelectorAll('.bcol.over').forEach(x => x !== col && x.classList.remove('over'));
    col.classList.add('over');
  });
  document.addEventListener('drop', ev => {
    const col = ev.target.closest?.('.bcol[data-col]');
    if (!S.drag || !col) return;
    ev.preventDefault();
    const i = S.drag;
    cleanupDrag();
    move(i, col.dataset.col);
  });
  document.addEventListener('dragend', cleanupDrag);
}
function cleanupDrag() {
  S.drag = null;
  document.querySelectorAll('.bcol').forEach(c => {
    c.classList.remove('over', 'can', 'cant', 'src');
    const g = c.querySelector('.bcol-gate');
    if (g) g.innerHTML = '';
  });
  document.querySelectorAll('.dragging').forEach(c => c.classList.remove('dragging'));
}
