/* Vistas globales de planificación: Timeline (Gantt de proyectos) y Calendario. */
import { EVENTS, TODAY } from './data.js';
import { A, DIA, MES, MESL, S, addD, av, diffD, esc, fdate, ic, iso, link, parse, picon, prog, projByKey, pstatus, render } from './core.js';
import { ASTATE, actState, expected, health, leaves, pIndex, pReal, real } from './calc.js';

const pct = v => Math.round(v * 100);

/* ================= TIMELINE ================= */
export function pageTimeline() {
  const zoom = S.route.q.zoom === 'trimestre' ? 'trimestre' : 'mes';
  const dw = zoom === 'mes' ? 4 : 1.6;
  const rs = '2026-01-01',
    re = '2028-03-31';
  const nDays = diffD(re, rs) + 1;
  const X = d => diffD(d, rs) * dw;
  const W = nDays * dw;
  const ps = S.projects.slice().sort((a, b) => a.start.localeCompare(b.start));
  const rows = [];
  ps.forEach(p => {
    rows.push({ type: 'p', p });
    const open = S.ui.open['tl' + p.id] ?? ['ejecucion', 'cierre'].includes(p.status);
    if (open) p.acts.forEach(a => rows.push({ type: 'a', a, p }));
  });
  const RH = 36;
  const H = rows.length * RH;
  // cabecera: años y meses
  const months = [];
  for (let d = parse(rs); d <= parse(re); d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    months.push({ d, w: (diffD(iso(end), iso(d)) + 1) * dw });
  }
  const years = [];
  months.forEach(m => {
    const y = m.d.getFullYear();
    if (!years.length || years.at(-1).y !== y) years.push({ y, w: 0 });
    years.at(-1).w += m.w;
  });
  const glines = months.map(m => `<div class="tl-gl" style="left:${X(iso(m.d))}px"></div>`).join('');
  const bars = rows
    .map((r, i) => {
      const y = i * RH;
      if (r.type === 'p') {
        const p = r.p;
        const x = X(p.start),
          w = X(p.end) - x + dw;
        const h = health(pIndex(p));
        return `<div class="tl-rowbg g" style="top:${y}px"></div>
        <a href="/proyectos/${p.key}" data-link class="bar pbar-tl ${p.status === 'formulacion' ? 'draft' : ''}" style="--c:${p.c};left:${x}px;top:${y + 6}px;width:${w}px" title="${esc(p.name)} · ${fdate(p.start)} → ${fdate(p.end)}"><span class="pf" style="width:${pct(pReal(p))}%"></span>${w > 150 ? `<span class="trunc">${esc(p.name)}</span><span class="sp"></span><span class="num bp">${pct(pReal(p))}%</span>` : ''}${h === 'low' ? `<span class="bwarn" title="En riesgo">${ic('triangle-alert', 12)}</span>` : ''}</a>
        ${w > 150 ? '' : `<div class="bar-lbl" style="left:${x + w + 8}px;top:${y + 10}px">${esc(p.name)}</div>`}`;
      }
      const a = r.a;
      const x = X(a.start),
        w = X(a.end) - x + dw;
      const st = actState(a);
      return `<div class="tl-rowbg" style="top:${y}px"></div><div class="bar abar ${st}" style="--c:${r.p.c};left:${x}px;top:${y + 9}px;width:${w}px" title="${esc(a.name)} · ${pct(real(a))}% (programado ${pct(expected(a))}%)"><span class="pf" style="width:${pct(real(a))}%"></span></div>
      <div class="bar-lbl" style="left:${x + w + 8}px;top:${y + 10}px">${pct(real(a))}%${st === 'late' ? ' · retrasada' : ''}</div>`;
    })
    .join('');
  const left = rows
    .map(r => {
      if (r.type === 'p') {
        const p = r.p;
        const open = S.ui.open['tl' + p.id] ?? ['ejecucion', 'cierre'].includes(p.status);
        return `<div class="tl-row g pr"><button class="ibtn ibtn-xs" data-a="tlToggle" data-id="${p.id}" aria-label="Mostrar actividades">${ic('chevron-right', 13, open ? 'rot' : '')}</button>${picon(p, '', 12)}${link('/proyectos/' + p.key, esc(p.name), 'trunc grow')}<span class="faint num" style="font-weight:500">${pct(pReal(p))}%</span></div>`;
      }
      const st = actState(r.a);
      return `<div class="tl-row sub"><span class="sdot" style="background:${ASTATE[st].c}" title="${ASTATE[st].name}"></span><span class="trunc grow">${esc(r.a.name)}</span>${av(r.a.resp)}</div>`;
    })
    .join('');
  const todayX = X(TODAY);
  return `<div class="page flush">
    <div class="ph"><div><h1>Timeline</h1><p>Cronograma de todos los proyectos con su avance real. La línea azul marca hoy.</p></div>
      <div class="acts"><div class="seg">${link('/timeline', 'Meses', zoom === 'mes' ? 'on' : '', 'data-soft')}${link('/timeline?zoom=trimestre', 'Trimestres', zoom === 'trimestre' ? 'on' : '', 'data-soft')}</div><button class="btn btn-secondary btn-sm" data-a="tlToday">${ic('crosshair', 14)}Hoy</button></div></div>
    <div class="tl-legend"><span><i class="lg-p"></i>Proyecto (relleno = avance real)</span><span><i class="lg-a"></i>Componente</span><span><i class="lg-l"></i>Retrasada</span><span>${ic('triangle-alert', 12)}En riesgo</span></div>
    <div class="tl" id="tl" data-today="${todayX}">
      <div class="tl-left"><div class="tl-head">Proyecto · componentes</div><div class="tl-rows" id="tl-rows">${left}<div style="height:40px"></div></div></div>
      <div class="tl-right" id="tl-right">
        <div class="tl-head" style="width:${W}px"><div class="tl-months">${years.map(y => `<div style="width:${y.w}px"><span>${y.y}</span></div>`).join('')}</div><div class="tl-days">${months.map(m => `<div style="width:${m.w}px">${zoom === 'mes' ? MES[m.d.getMonth()] : m.d.getMonth() % 3 === 0 ? 'T' + (m.d.getMonth() / 3 + 1) : ''}</div>`).join('')}</div></div>
        <div class="tl-grid" style="width:${W}px;height:${H + 40}px">${glines}<div class="tl-today" style="left:${todayX}px"><span>Hoy</span></div>${bars}</div>
      </div>
    </div>
  </div>`;
}
export function afterTimeline(first) {
  const r = document.getElementById('tl-right'),
    l = document.getElementById('tl-rows');
  if (!r) return;
  r.onscroll = () => (l.scrollTop = r.scrollTop);
  if (first || S.ui.tlScroll == null) r.scrollLeft = Math.max(0, +document.getElementById('tl').dataset.today - 260);
  else r.scrollLeft = S.ui.tlScroll;
  r.addEventListener('scroll', () => (S.ui.tlScroll = r.scrollLeft));
}
Object.assign(A, {
  tlToggle: el => {
    const p = S.projects.find(x => x.id === el.dataset.id);
    const k = 'tl' + p.id;
    S.ui.open[k] = !(S.ui.open[k] ?? ['ejecucion', 'cierre'].includes(p.status));
    render();
  },
  tlToday: () => {
    const r = document.getElementById('tl-right');
    r.scrollTo({ left: Math.max(0, +document.getElementById('tl').dataset.today - 260), behavior: 'smooth' });
  },
});

/* ================= CALENDARIO ================= */
function itemsOn(ds) {
  const out = [];
  EVENTS.filter(e => e.date === ds).forEach(e => out.push({ kind: 'ev', e, p: e.p ? S.projects.find(p => p.id === e.p) : null }));
  S.projects.forEach(p => {
    if (p.start === ds) out.push({ kind: 'ms', p, t: 'Inicio' });
    if (p.end === ds) out.push({ kind: 'ms', p, t: 'Fin' });
    leaves(p.acts)
      .filter(a => a.end === ds)
      .forEach(a => out.push({ kind: 'act', a, p }));
  });
  return out;
}
function chip(it) {
  if (it.kind === 'ev')
    return `<span class="cev event" style="--c:${it.p ? it.p.c : 'var(--orange)'}" title="${esc(it.e.title)}">${ic('calendar-days', 11)}<span class="trunc">${esc(it.e.title)}</span></span>`;
  if (it.kind === 'ms')
    return `<a class="cev mst" href="/proyectos/${it.p.key}" data-link style="--c:${it.p.c}" title="${it.t} de ${esc(it.p.name)}">${ic(it.t === 'Inicio' ? 'flag' : 'flag-triangle-right', 11)}<span class="trunc">${it.t}: ${esc(it.p.name)}</span></a>`;
  const st = actState(it.a);
  return `<a class="cev ${st === 'done' ? 'done' : ''} ${st}" href="/proyectos/${it.p.key}" data-link style="--c:${it.p.c}" title="${esc(it.a.name)} · ${esc(it.p.name)} · ${ASTATE[st].name}"><span class="pdot" style="--c:${it.p.c}"></span><span class="trunc">${esc(it.a.name)}</span>${av(it.a.resp)}</a>`;
}
export function pageCalendar() {
  const m = /^\d{4}-\d{2}$/.test(S.route.q.mes || '') ? S.route.q.mes : TODAY.slice(0, 7);
  const cur = parse(m + '-01');
  const prev = iso(new Date(cur.getFullYear(), cur.getMonth() - 1, 1)).slice(0, 7);
  const next = iso(new Date(cur.getFullYear(), cur.getMonth() + 1, 1)).slice(0, 7);
  const start = addD(cur, -((cur.getDay() + 6) % 7)); // semana inicia lunes
  const cells = Array.from({ length: 42 }, (_, i) => addD(start, i));
  const shown = cells[35].getMonth() !== cur.getMonth() ? cells.slice(0, 35) : cells;
  const wd = [1, 2, 3, 4, 5, 6, 0].map(i => DIA[i]);
  const monthItems = shown.filter(d => d.getMonth() === cur.getMonth()).flatMap(d => itemsOn(iso(d)));
  const lateN = monthItems.filter(i => i.kind === 'act' && actState(i.a) === 'late').length;
  return `<div class="page flush">
    <div class="ph"><div><h1>Calendario</h1><p>Vencimientos de actividades, hitos de proyecto y eventos (asambleas, talleres, cierres de periodo).</p></div></div>
    <div class="cal">
      <div class="toolbar" style="gap:8px">
        ${link('/calendario', 'Hoy', 'btn btn-secondary btn-sm', 'data-soft')}
        <div class="row" style="gap:0">${link('/calendario?mes=' + prev, ic('chevron-left', 16), 'ibtn ibtn-sm', 'data-soft aria-label="Mes anterior"')}${link('/calendario?mes=' + next, ic('chevron-right', 16), 'ibtn ibtn-sm', 'data-soft aria-label="Mes siguiente"')}</div>
        <h2 class="calh">${MESL[cur.getMonth()]} ${cur.getFullYear()}</h2>
        <span class="faint" style="font-size:12px">${monthItems.length} elementos${lateN ? ` · <span style="color:var(--red)">${lateN} retrasados</span>` : ''}</span>
        <span class="sp"></span>
        <span class="cal-legend">${S.projects
          .filter(p => ['ejecucion', 'cierre'].includes(p.status))
          .map(p => `<span><span class="pdot" style="--c:${p.c}"></span>${esc(p.name.split(' ').slice(0, 3).join(' '))}</span>`)
          .join('')}</span>
      </div>
      <div class="cal-h">${wd.map(d => `<div>${d}</div>`).join('')}</div>
      <div class="cal-g" style="grid-template-rows:repeat(${shown.length / 7},minmax(112px,1fr))">${shown
        .map(d => {
          const ds = iso(d);
          const items = itemsOn(ds);
          return `<div class="cday ${d.getMonth() !== cur.getMonth() ? 'out' : ''} ${ds === TODAY ? 'today' : ''}"><span class="dn">${d.getDate()}</span>${items.slice(0, 3).map(chip).join('')}${items.length > 3 ? `<span class="cmore">+${items.length - 3} más</span>` : ''}</div>`;
        })
        .join('')}</div>
    </div>
  </div>`;
}
