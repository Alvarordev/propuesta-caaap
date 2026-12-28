/* Reportes: tablero de cartera, matriz de seguimiento de indicadores (ITT/IPTT) e informe narrativo.
   Todo se calcula de los datos del sistema (ficticios en el prototipo). */
import { FUNDERS, TODAY } from './data.js';
import { $, A, S, audit, esc, ic, link, picon, render, toast } from './core.js';
import { expected, indPct, indTone, leaves, pExpected, pReal, real } from './calc.js';
import { AVANCES, SITES } from './field.js';

const C3 = ['#ea7a26', '#2f6fe4', '#1f9d8a']; // mujeres · hombres · niñez (validado)
const pct = v => Math.round(v * 100);
const nf = n => Number(n).toLocaleString('es-PE');
const TONE = { ok: ['En meta', 'circle-check', 'var(--green)'], mid: ['Atención', 'circle-alert', 'var(--amber)'], low: ['Crítico', 'octagon-alert', 'var(--red)'] };
const toneChip = t => `<span class="tchip ${t}">${ic(TONE[t][1], 12)}${TONE[t][0]}</span>`;
const active = () => S.projects.filter(p => ['ejecucion', 'cierre'].includes(p.status));
const benefOf = p => (SITES[p.id] || []).reduce((s, x) => [s[0] + x[3], s[1] + x[4], s[2] + x[5]], [0, 0, 0]);

function scope() {
  const q = S.route.q;
  let ps = active();
  if (q.financiador) ps = ps.filter(p => p.funders.includes(q.financiador));
  if (q.proyecto) ps = ps.filter(p => p.key === q.proyecto);
  return ps;
}
function qurl(patch) {
  const u = new URL(location.href);
  Object.entries(patch).forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
  return u.pathname + u.search;
}

export function pageReports() {
  const vista = ['tablero', 'matriz', 'narrativo'].includes(S.route.q.vista) ? S.route.q.vista : 'tablero';
  const q = S.route.q;
  const tabs = [
    ['tablero', 'Tablero de cartera', 'layout-dashboard'],
    ['matriz', 'Matriz de indicadores', 'table-2'],
    ['narrativo', 'Informe narrativo', 'file-text'],
  ];
  return `<div class="page flush rpage">
    <div class="ph"><div><h1>Reportes</h1><p>Se generan solos a partir de lo verificado. Cada cifra enlaza a su proyecto, actividad o evidencia.</p></div>
      <div class="acts"><button class="btn btn-secondary btn-sm" data-a="exp" data-f="Excel">${ic('sheet', 14)}Excel</button><button class="btn btn-secondary btn-sm" data-a="exp" data-f="PDF">${ic('file-down', 14)}PDF</button><button class="btn btn-primary btn-sm" data-a="exp" data-f="enlace para el financiador">${ic('share-2', 14)}Compartir con financiador</button></div></div>
    <div class="tabs rtabs">${tabs.map(([k, n, i]) => link(qurl({ vista: k === 'tablero' ? '' : k }), `${ic(i, 15)}${n}`, `tab ${vista === k ? 'on' : ''}`, 'data-soft')).join('')}</div>
    <div class="toolbar rfilters">
      <label class="selwrap">${ic('folder-kanban', 13)}<select data-rq="proyecto"><option value="">${vista === 'narrativo' ? 'Elegir proyecto…' : 'Todos los proyectos'}</option>${active().map(p => `<option value="${p.key}" ${q.proyecto === p.key ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>${ic('chevron-down', 12)}</label>
      <label class="selwrap">${ic('landmark', 13)}<select data-rq="financiador"><option value="">Todos los financiadores</option>${Object.entries(FUNDERS).filter(([k]) => k !== 'f6').map(([k, n]) => `<option value="${k}" ${q.financiador === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>${ic('chevron-down', 12)}</label>
      <div class="seg">${['T3-2026', 'T4-2026'].map(t => link(qurl({ periodo: t === 'T4-2026' ? '' : t }), t.replace('-', ' '), (q.periodo || 'T4-2026') === t ? 'on' : '', 'data-soft')).join('')}</div>
      <span class="sp"></span><span class="faint rstamp">${ic('refresh-cw', 12)}Actualizado con lo verificado al ${TODAY.split('-').reverse().join('/')}</span>
    </div>
    <div class="rbody ${S.fx.tab || S.fx.route ? 'fx-in' : ''}">${vista === 'tablero' ? dashboard() : vista === 'matriz' ? matrix() : narrative()}</div>
  </div>`;
}

/* ================= TABLERO ================= */
function dashboard() {
  const ps = scope();
  if (!ps.length) return `<div class="empty-state" style="margin-top:40px"><p>Ningún proyecto en ejecución con ese filtro.</p></div>`;
  const W = ps.reduce((s, p) => s + 1, 0);
  const realC = ps.reduce((s, p) => s + pReal(p), 0) / W;
  const expC = ps.reduce((s, p) => s + pExpected(p), 0) / W;
  const inds = ps.flatMap(p => p.inds.map(i => ({ ...i, p })));
  const inMeta = inds.filter(i => indTone(indPct(i)) === 'ok').length;
  const ben = ps.map(benefOf).reduce((s, b) => [s[0] + b[0], s[1] + b[1], s[2] + b[2]], [0, 0, 0]);
  const tot = ben[0] + ben[1] + ben[2];
  const ev = ps.reduce((s, p) => s + leaves(p.acts).reduce((t, a) => t + (a.ev || 0), 0), 0);
  const pend = AVANCES.filter(v => v.status === 'pendiente' && ps.some(p => p.id === v.pid)).length;
  return `
  <div class="kgrid">
    ${tile('Avance físico de la cartera', `${pct(realC)}%`, `programado ${pct(expC)}% · ${realC >= expC ? '<span class="up">en plazo</span>' : `<span class="down">${pct(expC - realC)} pp de retraso</span>`}`, spark(realC, expC))}
    ${tile('Indicadores en meta', `${inMeta}<small>/${inds.length}</small>`, `${inds.filter(i => indTone(indPct(i)) === 'low').length} en estado crítico`)}
    ${tile('Personas alcanzadas', nf(tot), `<span class="dotk" style="--c:${C3[0]}"></span>${pct(ben[0] / (tot || 1))}% mujeres · ${pct(ben[2] / (tot || 1))}% niñez`)}
    ${tile('Evidencias verificadas', nf(ev), `${pend} avances por verificar · ${link('/verificacion', 'revisar')}`)}
  </div>
  <div class="cgrid">
    <section class="chart c-wide">${chartHead('Avance real vs programado', 'Por proyecto · la marca vertical es lo programado a la fecha')}${barsReal(ps)}</section>
    <section class="chart">${chartHead('Evolución de la cartera', 'Avance acumulado mensual · 2026')}${lineChart(ps)}</section>
    <section class="chart">${chartHead('Personas alcanzadas', 'Desagregado por sexo y edad')}${legend(['Mujeres', 'Hombres', 'Niñas y niños'])}${stacked(ps)}</section>
    <section class="chart c-wide">${chartHead('Semáforo de indicadores', '% de cumplimiento = (valor − línea base) / (meta − línea base)')}${indList(inds)}</section>
  </div>
  <p class="rnote">${ic('info', 12)}Datos de ejemplo del prototipo. En el sistema, cada cifra se recalcula al verificar un avance.</p>`;
}
const tile = (l, v, s, extra = '') => `<div class="ktile"><span class="kl">${l}</span><b class="kv">${v}</b><span class="ks">${s}</span>${extra}</div>`;
const chartHead = (t, s) => `<header class="ch"><h3>${t}</h3><p>${s}</p></header>`;
const legend = names => `<div class="lgd">${names.map((n, i) => `<span><i style="background:${C3[i]}"></i>${n}</span>`).join('')}</div>`;
function spark(r, e) {
  return `<div class="kspark"><span class="prog"><i style="--p:${r}"></i></span><b style="left:${e * 100}%"></b></div>`;
}
function barsReal(ps) {
  return `<div class="hbars">${ps
    .map(p => {
      const r = pReal(p),
        e = pExpected(p);
      const late = r < e * 0.9;
      return `<a class="hb" href="/proyectos/${p.key}" data-link data-tip="<b>${esc(p.name)}</b><br>Real ${pct(r)}% · Programado ${pct(e)}%">
      <span class="hb-l">${picon(p, '', 11)}<span class="trunc">${esc(p.name)}</span></span>
      <span class="hb-t"><i class="${late ? 'late' : ''}" style="width:${r * 100}%"></i><b style="left:${e * 100}%"></b></span>
      <span class="hb-v">${pct(r)}%<small>${late ? `−${pct(e - r)} pp` : 'en plazo'}</small></span></a>`;
    })
    .join('')}</div>`;
}
/* línea real vs programado: el programado se calcula con las fechas; el real mensual se reconstruye para el prototipo */
function lineChart(ps) {
  const months = Array.from({ length: 11 }, (_, i) => `2026-${String(i + 2).padStart(2, '0')}-28`);
  const expAt = d => {
    const vals = ps.map(p => expAtDate({ kids: p.acts }, d));
    return vals.reduce((s, v) => s + v, 0) / vals.length;
  };
  const E = months.map(expAt);
  const rNow = ps.reduce((s, p) => s + pReal(p), 0) / ps.length;
  const R = E.map((e, i) => Math.min(e, (e * rNow) / (E.at(-1) || 1)) * (0.94 + 0.06 * Math.sin(i)));
  R[R.length - 1] = rNow;
  const w = 460,
    h = 190,
    pl = 34,
    pb = 22,
    pt = 10;
  const X = i => pl + (i * (w - pl - 10)) / (months.length - 1);
  const Y = v => pt + (1 - v) * (h - pt - pb);
  const path = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `<div class="lchart">${`<div class="lgd"><span><i style="background:var(--accent)"></i>Real</span><span><i class="dash"></i>Programado</span></div>`}
  <svg viewBox="0 0 ${w} ${h}" class="lsvg">
    ${[0, 0.25, 0.5, 0.75, 1].map(v => `<line x1="${pl}" x2="${w - 10}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${pl - 6}" y="${Y(v) + 3}" class="ax" text-anchor="end">${v * 100}%</text>`).join('')}
    ${months.map((m, i) => (i % 2 ? '' : `<text x="${X(i)}" y="${h - 6}" class="ax" text-anchor="middle">${MES[+m.slice(5, 7) - 1]}</text>`)).join('')}
    <path d="${path(E)}" class="l-exp"/>
    <path d="${path(R)}" class="l-real"/>
    <circle cx="${X(R.length - 1)}" cy="${Y(rNow)}" r="4.5" class="l-end"/>
    <text x="${X(R.length - 1) - 8}" y="${Y(rNow) - 10}" class="l-lbl" text-anchor="end">${pct(rNow)}%</text>
    ${months.map((m, i) => `<rect x="${X(i) - 18}" y="${pt}" width="36" height="${h - pt - pb}" class="hit" data-tip="<b>${MES[+m.slice(5, 7) - 1]} 2026</b><br>Real ${pct(R[i])}% · Programado ${pct(E[i])}%"/>`).join('')}
  </svg></div>`;
}
function expAtDate(a, d) {
  if (!a.kids?.length) return Math.max(0, Math.min(1, (Date.parse(d) - Date.parse(a.start)) / (Date.parse(a.end) - Date.parse(a.start) || 1)));
  const W = a.kids.reduce((s, k) => s + k.w, 0);
  return a.kids.reduce((s, k) => s + k.w * expAtDate(k, d), 0) / W;
}
function stacked(ps) {
  const rows = ps.map(p => ({ p, b: benefOf(p) }));
  const max = Math.max(...rows.map(r => r.b[0] + r.b[1] + r.b[2]), 1);
  return `<div class="sbars">${rows
    .map(({ p, b }) => {
      const t = b[0] + b[1] + b[2];
      return `<div class="sb"><span class="sb-l trunc">${esc(p.name)}</span><span class="sb-t">${b
        .map((n, i) => (n ? `<i style="width:${(n / max) * 100}%;background:${C3[i]}" data-tip="<b>${esc(p.name)}</b><br>${['Mujeres', 'Hombres', 'Niñas y niños'][i]}: ${nf(n)} (${pct(n / t)}%)"></i>` : ''))
        .join('')}</span><span class="sb-v">${nf(t)}</span></div>`;
    })
    .join('')}</div>`;
}
function indList(inds) {
  const sorted = inds.slice().sort((a, b) => indPct(a) - indPct(b));
  return `<div class="ilist">${sorted
    .map(i => {
      const v = indPct(i),
        t = indTone(v);
      return `<a class="il" href="/proyectos/${i.p.key}" data-link><span class="ilvl">${i.lvl}</span><span class="il-n"><span class="trunc">${esc(i.name)}</span><small class="trunc">${esc(i.p.name)}</small></span><span class="il-v">${nf(i.val)} <span class="faint">/ ${nf(i.meta)} ${esc(i.unit)}</span></span><span class="il-b"><span class="prog ${t}"><i style="--p:${Math.max(0, Math.min(1, v))}"></i></span></span><span class="il-p">${pct(v)}%</span>${toneChip(t)}</a>`;
    })
    .join('')}</div>`;
}

/* ================= MATRIZ ITT ================= */
const QS = [
  ['T1', '2026-03-31'],
  ['T2', '2026-06-30'],
  ['T3', '2026-09-30'],
  ['T4', '2026-12-31'],
];
function matrix() {
  const ps = scope();
  return `<div class="itt-wrap">
    <div class="itt-note">${ic('info', 13)}Matriz de seguimiento de indicadores (formato ITT/IPTT). Cada celda: <b>valor alcanzado</b> / meta acumulada del trimestre. El semáforo compara con la meta final.</div>
    ${ps
      .map(p => {
        const span = Date.parse(p.end) - Date.parse(p.start);
        const frac = d => Math.max(0, Math.min(1, (Date.parse(d) - Date.parse(p.start)) / span));
        const fNow = frac(TODAY) || 1;
        return `<section class="itt">
        <header class="itt-h">${picon(p, '', 13)}<b>${esc(p.name)}</b><span class="mono faint">${p.key}</span><span class="sp"></span><span class="faint">${esc(p.funders.map(f => FUNDERS[f]).join(', '))}</span></header>
        <table class="ittt"><thead><tr><th>Nivel</th><th>Indicador</th><th>Unidad</th><th class="n">Línea base</th>${QS.map(([q]) => `<th class="n">${q} 2026</th>`).join('')}<th class="n">Meta final</th><th class="n">% cumpl.</th><th>Estado</th></tr></thead><tbody>
        ${p.inds
          .map(i => {
            const v = indPct(i),
              t = indTone(v);
            return `<tr><td><span class="ilvl">${i.lvl}</span></td><td class="iname">${esc(i.name)}</td><td class="faint">${esc(i.unit)}</td><td class="n">${nf(i.lb)}</td>
            ${QS.map(([, d]) => {
              const f = frac(d);
              if (!f) return `<td class="n faint">—</td>`;
              const metaQ = i.lb + (i.meta - i.lb) * f;
              const valQ = Math.round(i.lb + (i.val - i.lb) * Math.min(1, f / fNow));
              const ok = Math.abs(valQ - i.lb) >= Math.abs(metaQ - i.lb) * 0.9;
              return `<td class="n"><b class="${ok ? '' : 'under'}">${nf(valQ)}</b><span class="faint"> / ${nf(Math.round(metaQ))}</span></td>`;
            }).join('')}
            <td class="n"><b>${nf(i.meta)}</b></td><td class="n"><b>${pct(v)}%</b></td><td>${toneChip(t)}</td></tr>`;
          })
          .join('')}
        </tbody></table></section>`;
      })
      .join('')}
  </div>`;
}

/* ================= INFORME NARRATIVO ================= */
const TPL = { caaap: 'Plantilla CAAAP (estándar)', f1: 'Formato Fondo Verde Andino', f2: 'Formato Cooperación Nórdica' };
const DRAFT = {
  resumen: 'En el cuarto trimestre el proyecto avanzó de forma sostenida en sus tres resultados. La segunda faena de plantación permitió superar el 75 % de la primera campaña y el vivero comunal produjo 41 000 plantones nativos, dos tercios de la meta. El comité forestal sesionó cuatro veces y aprobó en asamblea el borrador del plan de manejo.',
  dificultades: 'Las lluvias adelantadas de noviembre retrasaron el traslado de plantones a las parcelas P9 y P10. Como medida, la comunidad acordó adelantar la segunda campaña a marzo y reforzar el deshierbe en las parcelas ya plantadas.',
  lecciones: 'La participación de las mujeres en el vivero (48 % de las jornadas) mejoró el cuidado de los plantones. El registro de avances con fotos georreferenciadas redujo a la mitad el tiempo de preparación del informe.',
};
function narrative() {
  const p = S.projects.find(x => x.key === S.route.q.proyecto) || S.projects[0];
  const tpl = S.ui.rtpl || 'caaap';
  const b = benefOf(p);
  const t = b[0] + b[1] + b[2];
  const filled = S.ui.rdraft?.[p.id] || {};
  const field = (k, ph) =>
    filled[k]
      ? `<p class="nar-ai ${S.ui.rtyping === k ? 'typing' : ''}" data-k="${k}">${esc(filled[k])}</p>`
      : `<div class="nar-empty">${ic('pen-line', 14)}<span>${ph}</span><button class="btn btn-ghost btn-sm" data-a="aiDraft" data-k="${k}">${ic('sparkles', 13)}Redactar con IA</button></div>`;
  return `<div class="nar-wrap">
    <aside class="nar-side">
      <div class="ns-h">Plantilla</div>
      ${Object.entries(TPL).map(([k, n]) => `<button class="ns-opt ${tpl === k ? 'on' : ''}" data-a="rTpl" data-k="${k}">${ic(tpl === k ? 'circle-dot' : 'circle', 14)}${n}</button>`).join('')}
      <div class="ns-h">Secciones</div>
      ${['Datos generales', 'Resumen ejecutivo', 'Avance por resultado', 'Indicadores', 'Población alcanzada', 'Dificultades y medidas', 'Lecciones aprendidas', 'Anexo de evidencias'].map((s, i) => `<span class="ns-sec">${ic(i === 1 || i === 5 || i === 6 ? (filled[['', 'resumen', '', '', '', 'dificultades', 'lecciones'][i]] ? 'circle-check' : 'circle-dashed') : 'database', 13)}${s}</span>`).join('')}
      <p class="ns-note">${ic('database', 12)}del sistema · ${ic('circle-dashed', 12)}por redactar</p>
      <button class="btn btn-primary btn-sm" style="width:100%" data-a="aiDraftAll">${ic('sparkles', 14)}Redactar todo con IA</button>
    </aside>
    <article class="nar">
      <div class="nar-paper">
        <div class="nar-top"><span>${tpl === 'caaap' ? 'CAAAP · Informe trimestral de avance' : TPL[tpl]}</span><span>${S.route.q.periodo === 'T3-2026' ? 'T3' : 'T4'} 2026</span></div>
        <h1>${esc(p.name)}</h1>
        <table class="nar-dg"><tr><td>Código</td><td>${p.key}</td><td>Financiador</td><td>${esc(p.funders.map(f => FUNDERS[f]).join(', '))}</td></tr><tr><td>Territorio</td><td>${esc(p.terr)}</td><td>Pueblo</td><td>${esc(p.pueblo)}</td></tr><tr><td>Periodo</td><td>01/10/2026 – 31/12/2026</td><td>Avance físico</td><td><b>${pct(pReal(p))}%</b> (programado ${pct(pExpected(p))}%)</td></tr></table>
        <h2>1. Resumen ejecutivo</h2>${field('resumen', 'Síntesis del periodo: qué se logró, qué cambió y qué viene.')}
        <h2>2. Avance por resultado <span class="src">${ic('database', 11)}del sistema</span></h2>
        <table class="nar-t"><thead><tr><th>Componente</th><th>Peso</th><th>Avance</th><th>Estado</th></tr></thead><tbody>${p.acts.map(a => `<tr><td>${esc(a.name)}</td><td>${a.w}%</td><td>${pct(real(a))}%</td><td>${real(a) >= expected(a) * 0.9 ? 'En plazo' : 'Con retraso'}</td></tr>`).join('')}</tbody></table>
        <h2>3. Indicadores <span class="src">${ic('database', 11)}del sistema</span></h2>
        <table class="nar-t"><thead><tr><th>Nivel</th><th>Indicador</th><th>LB</th><th>Meta</th><th>Logrado</th><th>%</th></tr></thead><tbody>${p.inds.map(i => `<tr><td>${i.lvl}</td><td>${esc(i.name)}</td><td>${nf(i.lb)}</td><td>${nf(i.meta)}</td><td>${nf(i.val)}</td><td><b>${pct(indPct(i))}%</b></td></tr>`).join('')}</tbody></table>
        <h2>4. Población alcanzada <span class="src">${ic('database', 11)}del sistema</span></h2>
        <p>En el periodo se alcanzó a <b>${nf(t)} personas</b>: ${nf(b[0])} mujeres (${pct(b[0] / (t || 1))}%), ${nf(b[1])} hombres y ${nf(b[2])} niñas y niños, de ${(SITES[p.id] || []).length} comunidades del pueblo ${esc(p.pueblo)}.</p>
        <h2>5. Dificultades y medidas adoptadas</h2>${field('dificultades', 'Problemas del periodo y cómo se respondió.')}
        <h2>6. Lecciones aprendidas</h2>${field('lecciones', 'Qué funcionó y qué se haría distinto.')}
        <h2>7. Anexo de evidencias <span class="src">${ic('database', 11)}del sistema</span></h2>
        <p class="faint">${leaves(p.acts).reduce((s, a) => s + (a.ev || 0), 0)} evidencias verificadas (fotos georreferenciadas, actas y listas de asistencia) se adjuntan con enlace a su registro.</p>
      </div>
    </article>
  </div>`;
}

/* ---------- acciones ---------- */
function typeIn(pid, keys) {
  const k = keys.shift();
  if (!k) {
    S.ui.rtyping = null;
    render();
    return;
  }
  S.ui.rdraft ??= {};
  S.ui.rdraft[pid] ??= {};
  S.ui.rdraft[pid][k] = DRAFT[k];
  S.ui.rtyping = k;
  render();
  const el = document.querySelector(`.nar-ai[data-k="${k}"]`);
  if (!el) return;
  const full = DRAFT[k];
  let n = 0;
  el.textContent = '';
  const step = () => {
    n += 3;
    el.textContent = full.slice(0, n);
    if (n < full.length) requestAnimationFrame(step);
    else setTimeout(() => typeIn(pid, keys), 150);
  };
  step();
}
Object.assign(A, {
  exp: el => (audit({ by: 'm1', kind: 'proyecto', key: S.route.q.proyecto || 'CARTERA', href: location.pathname + location.search, verb: 'exportó', t: `${location.pathname === '/auditoria' ? 'el registro de auditoría' : 'un reporte'} a ${el.dataset.f}`, diff: [['filtros', '—', location.search || 'ninguno']] }), toast(`Exportación a ${esc(el.dataset.f)} — en el sistema real descarga el reporte con los filtros aplicados`)),
  rTpl: el => {
    S.ui.rtpl = el.dataset.k;
    render();
  },
  aiDraft: el => {
    const p = S.projects.find(x => x.key === S.route.q.proyecto) || S.projects[0];
    typeIn(p.id, [el.dataset.k]);
  },
  aiDraftAll: () => {
    const p = S.projects.find(x => x.key === S.route.q.proyecto) || S.projects[0];
    typeIn(p.id, ['resumen', 'dificultades', 'lecciones'].filter(k => !S.ui.rdraft?.[p.id]?.[k]));
    toast('Borrador generado a partir de avances verificados, actas y el informe anterior · revísalo antes de enviar');
  },
});
document.addEventListener('change', ev => {
  const k = ev.target.dataset?.rq;
  if (!k) return;
  const u = new URL(location.href);
  ev.target.value ? u.searchParams.set(k, ev.target.value) : u.searchParams.delete(k);
  S.fx.tab = true;
  history.pushState({}, '', u.pathname + u.search);
  dispatchEvent(new PopStateEvent('popstate'));
});

/* ---------- tooltip compartido (data-tip) ---------- */
let tipEl;
document.addEventListener('mousemove', ev => {
  const t = ev.target.closest?.('[data-tip]');
  tipEl ??= Object.assign(document.body.appendChild(document.createElement('div')), { className: 'ctip' });
  if (!t) {
    tipEl.classList.remove('on');
    return;
  }
  tipEl.innerHTML = t.dataset.tip;
  tipEl.classList.add('on');
  const x = Math.min(ev.clientX + 14, innerWidth - tipEl.offsetWidth - 8);
  tipEl.style.transform = `translate(${x}px, ${ev.clientY + 14}px)`;
});
