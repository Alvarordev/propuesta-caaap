/* Proyectos: lista (grilla / lista / tabla) y página de proyecto. */
import { FUNDERS, PSTATES, TODAY } from './data.js';
import { A, S, av, avStack, esc, fdate, fshort, ic, link, mem, names, navigate, picon, prog, projByKey, pstatus, render, setQuery, toast } from './core.js';
import { ASTATE, HEALTH, actState, evCount, expected, health, indPct, indTone, leaves, pExpected, pIndex, pReal, real } from './calc.js';
import { ring } from './ideas.js';

const pct = v => Math.round(v * 100);
const healthChip = p => {
  const h = p.status === 'formulacion' || p.status === 'aprobado' ? 'none' : health(pIndex(p));
  return `<span class="hchip ${h}"><i></i>${p.status === 'formulacion' ? 'Borrador' : p.status === 'aprobado' && pExpected(p) < 0.02 ? 'Por iniciar' : HEALTH[h]}</span>`;
};
const progRow = p =>
  `<span class="pbar" title="Real ${pct(pReal(p))} % · programado ${pct(pExpected(p))} %">${prog(pReal(p), health(pIndex(p)) === 'low' ? 'red' : health(pIndex(p)) === 'mid' ? 'amber' : '')}<b style="left:${pct(pExpected(p))}%"></b></span><span class="num pv">${pct(pReal(p))}%</span>`;

/* ================= LISTA ================= */
function filtered() {
  const q = (S.ui.projQ || '').toLowerCase();
  const st = S.route.q.estado || '';
  return S.projects.filter(p => (!st || p.status === st) && (!q || [p.name, p.key, p.terr, p.pueblo].some(x => x.toLowerCase().includes(q))));
}
function pcard(p) {
  return `<a class="pcard" href="/proyectos/${p.key}" data-link>
    <div class="row">${picon(p)}<div class="grow" style="min-width:0"><b class="trunc pname">${esc(p.name)}</b><span class="mono faint" style="font-size:11px">${p.key}</span></div>${pstatus(p.status)}</div>
    <div class="desc">${esc(p.summary)}</div>
    <div class="row" style="gap:10px">${progRow(p)}</div>
    <div class="foot">${healthChip(p)}<span class="row" style="gap:4px">${ic('map-pin', 12)}<span class="trunc" style="max-width:110px">${esc(p.terr)}</span></span><span class="row nowrap" style="gap:4px">${ic('calendar', 12)}${fshort(p.end)}</span><span class="sp"></span>${avStack(p.team)}</div>
  </a>`;
}
export function pageProjects() {
  const v = S.route.q.vista || 'grilla';
  const ps = filtered();
  const active = S.projects.filter(p => ['ejecucion', 'cierre'].includes(p.status)).length;
  let body;
  if (!ps.length) body = `<div class="panel"><div class="empty-state"><div class="glyph">${ic('search-x', 20)}</div><h2 class="es-h">Sin resultados</h2><p>Ningún proyecto coincide con la búsqueda.</p></div></div>`;
  else if (v === 'grilla') body = `<div class="pgrid">${ps.map(pcard).join('')}</div>`;
  else if (v === 'lista')
    body = `<div class="panel plist">${ps
      .map(
        p => `<a class="mini" href="/proyectos/${p.key}" data-link>${picon(p)}<div class="grow" style="min-width:0"><div class="row" style="gap:8px"><b style="font-weight:500">${esc(p.name)}</b><span class="mono faint" style="font-size:11px">${p.key}</span></div><div class="trunc faint" style="font-size:12px">${esc(p.terr)} · ${esc(FUNDERS[p.funders[0]])}</div></div>
      ${pstatus(p.status)}<span class="row" style="width:170px;gap:8px">${progRow(p)}</span>${healthChip(p)}<span class="num muted" style="width:78px;font-size:12px">${fshort(p.end)}</span>${avStack(p.team)}</a>`,
      )
      .join('')}</div>`;
  else
    body = `<div class="panel" style="overflow-x:auto"><table class="perm-t ptable"><thead><tr><th>Proyecto</th><th>Estado</th><th>Responsable</th><th>Financiador</th><th style="width:15%">Avance real / programado</th><th>Cronograma</th><th>Indicadores</th><th>Inicio</th><th>Fin</th></tr></thead><tbody>
    ${ps
      .map(p => {
        const ok = p.inds.filter(i => indTone(indPct(i)) === 'ok').length;
        return `<tr data-a="go" data-href="/proyectos/${p.key}"><td><span class="row">${picon(p, '', 14)}<span style="font-weight:500">${esc(p.name)}</span></span></td><td>${pstatus(p.status)}</td><td><span class="row">${av(p.lead)}${esc(mem(p.lead).name)}</span></td><td class="muted">${esc(FUNDERS[p.funders[0]])}</td><td><span class="row">${progRow(p)}</span></td><td>${healthChip(p)}</td><td class="num">${p.inds.length ? `${ok}/${p.inds.length} en meta` : '—'}</td><td class="num muted">${fshort(p.start)}</td><td class="num muted">${fshort(p.end)}</td></tr>`;
      })
      .join('')}</tbody></table></div>`;
  const viewLink = (k, n, i) => link(`/proyectos?vista=${k}${S.route.q.estado ? '&estado=' + S.route.q.estado : ''}`, `${ic(i, 13)}${n}`, v === k ? 'on' : '', 'data-soft');
  return `<div class="page wide">
    <div class="ph"><div><h1>Proyectos</h1><p>${active} en ejecución · ${S.projects.filter(p => p.status === 'formulacion').length} en formulación · ${S.projects.filter(p => p.status === 'aprobado').length} por iniciar</p></div><div class="acts">${link('/timeline', `${ic('chart-gantt', 14)}Timeline`, 'btn btn-secondary')}${link('/ideas', `${ic('lightbulb', 14)}Desde una idea`, 'btn btn-primary')}</div></div>
    <div class="row" style="margin-bottom:16px;flex-wrap:wrap;gap:8px">
      <label class="inwrap search-sm">${ic('search', 14)}<input class="input" id="proj-q" placeholder="Buscar proyecto, territorio…" value="${esc(S.ui.projQ || '')}"></label>
      <label class="selwrap">${ic('circle-dot', 13)}<select id="proj-st" aria-label="Estado"><option value="">Todos los estados</option>${Object.entries(PSTATES)
        .map(([k, s]) => `<option value="${k}" ${S.route.q.estado === k ? 'selected' : ''}>${s.name}</option>`)
        .join('')}</select>${ic('chevron-down', 12)}</label>
      <span class="sp"></span>
      <div class="seg">${viewLink('grilla', 'Grilla', 'layout-grid')}${viewLink('lista', 'Lista', 'list')}${viewLink('tabla', 'Tabla', 'table-2')}</div>
    </div>
    <div class="pbody-l${S.fx.tab ? ' fx-tab' : ''}">${body}</div>
  </div>`;
}

/* ================= PÁGINA DE PROYECTO ================= */
const fileIc = { pdf: ['file-text', '#d0453a'], doc: ['file-text', '#2f6fe4'], img: ['image', '#1f9d8a'], map: ['map', '#ea7a26'], xls: ['file-spreadsheet', '#1f9d5c'] };

function actRows(list, depth = 0) {
  const W = list.reduce((s, a) => s + a.w, 0);
  return list
    .map(a => {
      const kids = a.kids?.length;
      const open = S.ui.open[a.id] ?? depth === 0;
      const r = real(a),
        e = expected(a);
      const st = actState(a);
      const share = Math.round((a.w / W) * 100);
      return `<div class="arow d${depth} ${kids ? 'parent' : ''}" style="--d:${depth}">
        <span class="acaret">${kids ? `<button class="ibtn ibtn-xs" data-a="toggleAct" data-id="${a.id}" aria-expanded="${open}" aria-label="${open ? 'Contraer' : 'Expandir'}">${ic('chevron-right', 13, open ? 'rot' : '')}</button>` : ''}</span>
        <span class="astate" style="--c:${ASTATE[st].c}" title="${ASTATE[st].name}">${ring(Math.round(r * 100), 18, st === 'done' ? 'ok' : st === 'late' ? 'low' : 'acc', '')}</span>
        <span class="aname trunc">${esc(a.name)}${st === 'late' ? `<span class="tagl late">Retrasada</span>` : ''}</span>
        <span class="aw" title="Peso frente a sus hermanas">${share}%</span>
        <span class="ap">${prog(r, st === 'done' ? 'green' : st === 'late' ? 'red' : '')}<b style="left:${pct(e)}%" title="Programado ${pct(e)} %"></b></span>
        <span class="apv num">${pct(r)}%</span>
        <span class="adate num">${fshort(a.start)} → ${fshort(a.end)}</span>
        <span class="aev">${a.ev ? `${ic('paperclip', 12)}${a.ev}` : kids ? '' : '<span class="faint">—</span>'}</span>
        <span class="aresp">${av(a.resp)}</span>
      </div>${kids && open ? `<div class="akids">${actRows(a.kids, depth + 1)}</div>` : ''}`;
    })
    .join('');
}

export function pageProject() {
  const p = projByKey(S.route.id);
  if (!p) return `<div class="page"><div class="empty-state"><div class="glyph">${ic('folder-x', 20)}</div><h2 class="es-h">Proyecto no encontrado</h2><p>${esc(S.route.id)}</p>${link('/proyectos', 'Volver a proyectos', 'btn btn-secondary btn-sm')}</div></div>`;
  const r = pReal(p),
    e = pExpected(p),
    idx = pIndex(p);
  const h = health(idx);
  const lv = leaves(p.acts);
  const late = lv.filter(a => actState(a) === 'late').length;
  const indOk = p.inds.filter(i => indTone(indPct(i)) === 'ok').length;
  const draft = p.status === 'formulacion';
  return `<div class="pdoc">
    <div class="pdoc-rail">
      <button class="ibtn" data-a="soon" data-what="Comentarios" title="Comentarios">${ic('message-square', 16)}</button>
      <button class="ibtn" data-a="copyLink" title="Copiar enlace">${ic('link', 16)}</button>
      <button class="ibtn" data-a="soon" data-what="Mapa del proyecto" title="Ver en el mapa">${ic('map', 16)}</button>
      <button class="ibtn" data-a="soon" data-what="Reporte del proyecto" title="Generar reporte">${ic('file-chart-column', 16)}</button>
      <button class="ibtn acc" data-a="soon" data-what="Asistente IA" title="Preguntar a la IA">${ic('sparkles', 16)}</button>
    </div>
    <article class="doc">
      <span class="dtile" style="--c:${p.c}">${ic(p.icon, 20)}</span>
      <h1>${esc(p.name)}</h1>
      ${draft ? `<div class="alert info" style="margin:4px 0 14px">${ic('file-pen-line', 15)}<span>Borrador en formulación. Pasa a revisión cuando el checklist de formulación esté completo.</span></div>` : ''}
      <dl class="dmeta">
        <dt>Código</dt><dd><span class="mono">${p.key}</span></dd>
        ${p.idea ? `<dt>Origen</dt><dd>${link('/ideas/' + p.idea, `<span class="odot"></span><span class="mono faint">${p.idea}</span><span>${esc(S.ideas.find(i => i.key === p.idea)?.title || '')}</span>${ic('arrow-up-right', 12)}`, 'olink')}</dd>` : ''}
        <dt>Propiedades</dt><dd class="props">
          ${pstatus(p.status)}
          <span class="chipx">${ic('calendar', 13)}${fshort(p.start)} ${ic('arrow-right', 12)} ${fshort(p.end)}</span>
          <span class="chipx">${ic('map-pin', 13)}${esc(p.terr)}</span>
          <span class="chipx">${avStack(p.team)}${names(p.team)}</span>
        </dd>
        <dt>Financiador</dt><dd class="props"><span class="chipx">${ic('landmark', 13)}${esc(FUNDERS[p.funders[0]])}</span><span class="chipx">${ic('wallet', 13)}${esc(p.budget)}</span><span class="faint" style="font-size:11.5px">Ejecución presupuestal: 2.ª etapa</span></dd>
        <dt>Adjuntos</dt><dd class="props">${p.files
          .map(([n, t, s]) => `<span class="fchip" title="${esc(n)} · ${s}" style="--c:${fileIc[t][1]}">${ic(fileIc[t][0], 13)}<span class="trunc">${esc(n)}</span></span>`)
          .join('')}<button class="addf" data-a="soon" data-what="Adjuntar documento">${ic('plus', 13)}Documento o enlace</button></dd>
      </dl>

      ${
        draft
          ? ''
          : `<div class="kpis">
        <div class="kpi">${ring(pct(r), 46, h === 'none' ? 'acc' : h === 'low' ? 'low' : h === 'mid' ? 'mid' : 'acc')}<div><span class="kl">Avance físico</span><b class="num">${pct(r)}%</b><span class="ks">programado ${pct(e)}%</span></div></div>
        <div class="kpi"><div><span class="kl">Cronograma</span><b>${healthChip(p)}</b><span class="ks">índice ${idx == null ? '—' : idx.toFixed(2)} · ${late} retrasada${late === 1 ? '' : 's'}</span></div></div>
        <div class="kpi"><div><span class="kl">Indicadores en meta</span><b class="num">${p.inds.length ? `${indOk}/${p.inds.length}` : '—'}</b><span class="ks">semáforo ≥ 90 %</span></div></div>
        <div class="kpi"><div><span class="kl">Evidencias</span><b class="num">${evCount(p)}</b><span class="ks">${p.key === 'PRY-2026-014' ? '3 por verificar' : 'todas verificadas'}</span></div></div>
      </div>`
      }

      <section class="dsec2"><h2>Resumen</h2><p class="dtext">${esc(p.summary)}</p>
        <div class="codebox"><div class="cb-h">Marco lógico ${ic('chevron-down', 12)}<span class="sp"></span><span class="faint">${p.logic.length} niveles</span></div>
          ${p.logic.map(([k, t]) => `<div class="cb-r"><span class="cb-k">${k}</span><span>${esc(t)}</span></div>`).join('')}
        </div>
      </section>

      <section class="dsec2"><h2 class="tog">Actividades ${ic('chevron-down', 14)}<span class="cnt">${lv.length} tareas · ${p.acts.length} componentes</span><span class="sp"></span><span class="hint2">${ic('info', 12)}Avance = promedio ponderado por pesos · ▏= programado</span></h2>
        <div class="atable">
          <div class="arow head"><span></span><span></span><span>Actividad</span><span class="aw">Peso</span><span>Avance</span><span></span><span>Fechas</span><span>Evid.</span><span></span></div>
          ${actRows(p.acts)}
          <button class="addcard" data-a="soon" data-what="Nueva actividad" style="margin-top:4px">${ic('plus', 14)}Nueva actividad</button>
        </div>
      </section>

      ${
        p.inds.length
          ? `<section class="dsec2"><h2>Indicadores ${ic('chevron-down', 14)}<span class="cnt">% cumplimiento = (valor − línea base) / (meta − línea base)</span></h2>
        <div class="itable">${p.inds
          .map(i => {
            const v = indPct(i);
            const t = indTone(v);
            const f = n => n.toLocaleString('es-PE');
            return `<div class="irow"><span class="ilvl">${i.lvl}</span><span class="iname">${esc(i.name)}</span><span class="ivals num"><span class="faint">LB ${f(i.lb)}</span> ${ic('arrow-right', 11)} <b>${f(i.val)}</b> <span class="faint">/ ${f(i.meta)} ${esc(i.unit)}</span></span>${prog(v, t === 'ok' ? 'green' : t === 'mid' ? 'amber' : 'red')}<span class="ipct num ${t}">${Math.round(v * 100)}%</span></div>`;
          })
          .join('')}</div></section>`
          : ''
      }

      <section class="dsec2"><h2>Actividad ${ic('chevron-down', 14)}<span class="cnt">auditoría</span></h2>
        <div class="tl-log">${p.log.map(([by, t, at]) => `<div class="act-line">${av(by)}<span class="grow"><b>${mem(by).name}</b> ${esc(t)}</span><time class="faint">${fdate(at)}</time></div>`).join('')}</div>
      </section>
    </article>
  </div>`;
}

Object.assign(A, {
  toggleAct: el => {
    const id = el.dataset.id;
    const cur = S.ui.open[id];
    const depth0 = !!el.closest('.arow.d0');
    S.ui.open[id] = !(cur ?? depth0);
    render();
  },
  go: el => navigate(el.dataset.href),
});
