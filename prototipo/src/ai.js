/* Asistente IA (RAG + herramientas) con guardia de permisos por rol.
   Prototipo: respuestas guionizadas que se calculan con los datos del sistema; las herramientas y el rechazo son los del diseño real. */
import { FUNDERS } from './data.js';
import { $, A, S, audit, esc, ic, link, render, toast } from './core.js';
import { actState, indPct, indTone, leaves, pExpected, pReal, real } from './calc.js';
import { AVANCES, SITES } from './field.js';

const ROLES = {
  coordinacion: { name: 'Coordinación', who: 'Ana Quispe', icon: 'shield-check', scope: 'Toda la cartera' },
  tecnico: { name: 'Técnico', who: 'Luis Huamán', icon: 'hard-hat', scope: 'Sus proyectos asignados' },
  comunidad: { name: 'Comunidad', who: 'Jefe de la CN Nueva Alianza', icon: 'house', scope: 'Proyectos de su comunidad' },
  financiador: { name: 'Financiador', who: 'Fondo Verde Andino', icon: 'landmark', scope: 'Proyectos que financia' },
};
// acceso por fuente de datos: 1 = completo, 0.5 = filtrado a su ámbito, 0 = sin acceso
const PERMS = [
  ['Proyectos, actividades y avances', { coordinacion: 1, tecnico: 0.5, comunidad: 0.5, financiador: 0.5 }],
  ['Indicadores y metas', { coordinacion: 1, tecnico: 0.5, comunidad: 0.5, financiador: 0.5 }],
  ['Personas alcanzadas (agregado)', { coordinacion: 1, tecnico: 1, comunidad: 0.5, financiador: 0.5 }],
  ['Bandeja de verificación', { coordinacion: 1, tecnico: 0.5, comunidad: 0, financiador: 0 }],
  ['Presupuesto', { coordinacion: 1, tecnico: 0, comunidad: 0, financiador: 0 }],
  ['Datos personales de participantes', { coordinacion: 0, tecnico: 0, comunidad: 0, financiador: 0 }],
];
const MINE = {
  coordinacion: () => S.projects.filter(p => ['ejecucion', 'cierre'].includes(p.status)),
  tecnico: () => S.projects.filter(p => ['ejecucion', 'cierre'].includes(p.status) && p.team.includes('m4')),
  comunidad: () => S.projects.filter(p => p.id === 'p1'),
  financiador: () => S.projects.filter(p => p.funders.includes('f1')),
};
const SUGG = {
  coordinacion: ['¿Qué actividades están retrasadas?', '¿Cuánto presupuesto tiene cada proyecto?', '¿Cuántas mujeres hemos alcanzado este año?', '¿Qué avances faltan verificar?'],
  tecnico: ['¿Qué avances míos faltan verificar?', '¿Qué actividades están retrasadas?', '¿Cuánto presupuesto tiene cada proyecto?', 'Dame la lista de participantes con DNI'],
  comunidad: ['¿Cómo va el proyecto de reforestación?', '¿Cuántas personas de mi comunidad participan?', '¿Qué actividades están retrasadas?', '¿Cuánto presupuesto tiene el proyecto?'],
  financiador: ['¿Cómo va el proyecto de reforestación?', '¿Qué indicadores están en riesgo?', '¿Cuánto presupuesto tiene cada proyecto?', '¿Qué actividades están retrasadas?'],
};
const pct = v => Math.round(v * 100);
const nf = n => Number(n).toLocaleString('es-PE');
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* ---------- motor de intenciones (guion) ---------- */
function answer(qRaw, rol) {
  const q = norm(qRaw);
  const R = ROLES[rol];
  const mine = MINE[rol]();
  const deny = (src, tool, who = 'Coordinación', why = '') => ({
    steps: [[`verificar_permisos`, `rol=${R.name} · recurso=${src}`, 'deny']],
    denied: { src, who, why },
  });
  const cite = ps => ps.map(p => [p.key, `/proyectos/${p.key}`]);

  if (/dni|datos personales|lista de participantes|nombres de/.test(q))
    return {
      steps: [['verificar_permisos', `rol=${R.name} · recurso=datos_personales`, 'deny']],
      denied: { src: 'datos personales de participantes', who: 'el responsable de datos personales (Ley 29733)', why: 'Ningún rol puede consultarlos por el asistente: solo se entregan cifras agregadas. Las listas firmadas quedan en las evidencias, con acceso registrado.' },
    };
  if (/presupuest|gasto|dinero|cuanto cuesta|monto/.test(q)) {
    if (rol !== 'coordinacion') return deny('presupuesto', 'consultar_presupuesto');
    return {
      steps: [['verificar_permisos', `rol=${R.name} · recurso=presupuesto`, 'ok'], ['consultar_presupuesto', 'agrupar=proyecto · estado=en ejecución', 'ok']],
      text: `El presupuesto aprobado de los ${mine.length} proyectos en ejecución suma **S/ ${nf(mine.reduce((s, p) => s + +p.budget.replace(/\D/g, ''), 0))}**. La ejecución presupuestaria (gasto real por actividad) se integra en la 2.ª etapa; por ahora solo tengo los montos aprobados.`,
      table: { head: ['Proyecto', 'Financiador', 'Aprobado'], rows: mine.map(p => [p.name, p.funders.map(f => FUNDERS[f]).join(', '), p.budget]) },
      cites: cite(mine),
    };
  }
  if (/retras|atras|tarde|demora/.test(q)) {
    if (rol === 'comunidad') return deny('actividades de toda la cartera', 'listar_actividades', 'Coordinación', 'Como comunidad puedes ver el avance de tu proyecto, no las actividades de otros.');
    const late = mine.flatMap(p => leaves(p.acts).filter(a => actState(a) === 'late').map(a => ({ a, p })));
    return {
      steps: [['verificar_permisos', `rol=${R.name} · ámbito=${R.scope.toLowerCase()}`, rol === 'coordinacion' ? 'ok' : 'filter'], ['listar_actividades', `estado=retrasada · proyectos=${mine.length}`, 'ok']],
      text: late.length
        ? `Hay **${late.length} actividades retrasadas**${rol === 'coordinacion' ? ' en la cartera' : ' en los proyectos a los que tienes acceso'}. La más urgente es «${late[0].a.name}», que venció el ${late[0].a.end.split('-').reverse().join('/')} con ${pct(real(late[0].a))}% de avance.`
        : 'No hay actividades retrasadas en los proyectos a los que tienes acceso.',
      table: late.length ? { head: ['Actividad', 'Proyecto', 'Venció', 'Avance'], rows: late.map(({ a, p }) => [a.name, p.name, a.end.split('-').reverse().join('/'), pct(real(a)) + '%']) } : null,
      cites: cite([...new Set(late.map(l => l.p))]),
      note: rol !== 'coordinacion' ? `Filtrado a: ${R.scope.toLowerCase()}.` : '',
    };
  }
  if (/verific|pendiente|revisar/.test(q)) {
    if (rol === 'comunidad' || rol === 'financiador') return deny('bandeja de verificación', 'listar_avances');
    const list = AVANCES.filter(v => v.status !== 'verificado' && (rol === 'coordinacion' || v.by === 'm4' || mine.some(p => p.id === v.pid)));
    return {
      steps: [['verificar_permisos', `rol=${R.name}`, rol === 'coordinacion' ? 'ok' : 'filter'], ['listar_avances', 'estado=pendiente,observado', 'ok']],
      text: `Hay **${list.filter(v => v.status === 'pendiente').length} avances por verificar** y ${list.filter(v => v.status === 'observado').length} observados que esperan corrección.`,
      table: { head: ['Código', 'Actividad', 'Comunidad', 'Avance', 'Estado'], rows: list.map(v => [v.key, v.act.name, v.com, `${v.from}→${v.to}%`, v.status === 'pendiente' ? 'Por verificar' : 'Observado']) },
      cites: list.map(v => [v.key, `/verificacion/${v.key}?estado=${v.status}`]),
    };
  }
  if (/mujer|persona|beneficiari|particip|alcanz/.test(q)) {
    const sites = mine.flatMap(p => (SITES[p.id] || []).filter(s => rol !== 'comunidad' || s[0] === 'CN Nueva Alianza'));
    const b = sites.reduce((s, x) => [s[0] + x[3], s[1] + x[4], s[2] + x[5]], [0, 0, 0]);
    const t = b[0] + b[1] + b[2];
    return {
      steps: [['verificar_permisos', `rol=${R.name} · solo agregados`, rol === 'coordinacion' || rol === 'tecnico' ? 'ok' : 'filter'], ['contar_beneficiarios', `desagregar=sexo,edad · comunidades=${sites.length}`, 'ok']],
      text: `${rol === 'comunidad' ? 'En la CN Nueva Alianza' : `En ${sites.length} comunidades`} se ha alcanzado a **${nf(t)} personas**: ${nf(b[0])} mujeres (${pct(b[0] / (t || 1))}%), ${nf(b[1])} hombres y ${nf(b[2])} niñas y niños. Son cifras de avances verificados; no incluyen datos personales.`,
      bars: [['Mujeres', b[0], '#ea7a26'], ['Hombres', b[1], '#2f6fe4'], ['Niñas y niños', b[2], '#1f9d8a']],
      cites: [['Mapa de intervención', '/mapa'], ...cite(mine)],
    };
  }
  if (/indicador|riesgo|critic|meta/.test(q)) {
    if (rol === 'comunidad') return deny('indicadores de la cartera', 'consultar_indicadores');
    const inds = mine.flatMap(p => p.inds.map(i => ({ ...i, p }))).filter(i => indTone(indPct(i)) !== 'ok');
    return {
      steps: [['verificar_permisos', `rol=${R.name} · ámbito=${R.scope.toLowerCase()}`, rol === 'coordinacion' ? 'ok' : 'filter'], ['consultar_indicadores', 'semaforo=atención,crítico', 'ok']],
      text: `**${inds.filter(i => indTone(indPct(i)) === 'low').length} indicadores están en estado crítico** y ${inds.filter(i => indTone(indPct(i)) === 'mid').length} en atención. El cumplimiento se calcula como (valor − línea base) / (meta − línea base).`,
      table: { head: ['Indicador', 'Proyecto', 'Valor / meta', '%'], rows: inds.map(i => [i.name, i.p.name, `${nf(i.val)} / ${nf(i.meta)}`, pct(indPct(i)) + '%']) },
      cites: [['Matriz de indicadores', '/reportes?vista=matriz'], ...cite([...new Set(inds.map(i => i.p))])],
    };
  }
  if (/reforest|como va|avance|proyecto/.test(q)) {
    const p = S.projects[0];
    if (!mine.includes(p)) return deny('proyecto PRY-2026-014', 'consultar_proyecto', 'Coordinación', 'No estás asignado a este proyecto.');
    const r = pReal(p),
      e = pExpected(p);
    return {
      steps: [['verificar_permisos', `rol=${R.name} · proyecto=${p.key}`, 'ok'], ['consultar_proyecto', `${p.key} · avance, cronograma`, 'ok'], ['buscar_documentos', '«acta de asamblea», «registro fotográfico»', 'ok']],
      text: `«${p.name}» va en **${pct(r)}% de avance físico**, frente a ${pct(e)}% programado: está ${r >= e * 0.9 ? 'en plazo' : 'con retraso'}. Ya hay 46 ha reforestadas de 120 y el vivero produjo 41 000 plantones. La segunda campaña de plantación empieza en marzo de 2027, según el acta de asamblea de mayo.`,
      bars: p.acts.map(a => [a.name, pct(real(a)), p.c, '%']),
      cites: [[p.key, `/proyectos/${p.key}`], ['Acta de asamblea · mayo 2026.pdf', `/proyectos/${p.key}`]],
    };
  }
  return {
    steps: [['buscar_documentos', `«${qRaw.slice(0, 40)}»`, 'ok']],
    text: 'En este prototipo respondo un conjunto de preguntas de ejemplo. Prueba con alguna de las sugerencias: en el sistema real el asistente consulta cualquier dato al que tu rol tenga acceso.',
  };
}

/* ---------- vista ---------- */
const chats = () => (S.ui.chat ??= {});
const rolOf = () => (ROLES[S.route.q.rol] ? S.route.q.rol : 'coordinacion');

export function pageAI() {
  const rol = rolOf();
  const R = ROLES[rol];
  const msgs = chats()[rol] || [];
  return `<div class="aipage">
    <div class="ai-main">
      <div class="ai-top"><span class="faint" style="font-size:12px">Ver como</span><div class="seg">${Object.entries(ROLES).map(([k, r]) => link(`/asistente?rol=${k}`, `${ic(r.icon, 13)}${r.name}`, rol === k ? 'on' : '', 'data-soft')).join('')}</div><span class="sp"></span>${msgs.length ? `<button class="btn btn-ghost btn-sm" data-a="aiClear">${ic('rotate-ccw', 13)}Nueva conversación</button>` : ''}</div>
      <div class="ai-thread" id="thread">${msgs.length ? msgs.map(m => msg(m)).join('') : welcome(rol)}</div>
      <form class="ai-input" data-form="ai"><div class="ai-box"><textarea id="ai-q" rows="1" placeholder="Pregunta sobre proyectos, avances, indicadores…"></textarea><button class="ai-send" type="submit" aria-label="Enviar">${ic('arrow-up', 16)}</button></div>
        <p>Respondo solo con datos a los que <b>${R.name}</b> tiene acceso y cito la fuente de cada cifra. Las consultas quedan en auditoría.</p></form>
    </div>
    <aside class="ai-side">${side(rol)}</aside>
  </div>`;
}
function welcome(rol) {
  const R = ROLES[rol];
  return `<div class="ai-hello"><span class="ai-orb">${ic('sparkles', 22)}</span><h2>Hola, ${esc(R.who.split(' ')[0] === 'Jefe' ? 'jefe' : R.who.split(' ')[0])}</h2><p>Pregúntame por el estado de los proyectos. Conecto la pregunta con la base de datos y los documentos, filtrados por tu rol: <b>${R.scope.toLowerCase()}</b>.</p>
    <div class="ai-sugg">${SUGG[rol].map(s => `<button class="ai-sg" data-a="aiAsk" data-q="${esc(s)}">${ic('corner-down-right', 13)}${esc(s)}</button>`).join('')}</div></div>`;
}
function md(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
function msg(m) {
  if (m.who === 'me') return `<div class="m-me">${esc(m.text)}</div>`;
  const r = m.r;
  const shown = m.stage ?? 99;
  const steps = r.steps.slice(0, shown);
  const ST = { ok: ['check', 'ok', 'Permitido'], filter: ['filter', 'filter', 'Filtrado a su ámbito'], deny: ['x', 'deny', 'Denegado'] };
  return `<div class="m-ai">
    <span class="m-av">${ic('sparkles', 14)}</span>
    <div class="m-body">
      <div class="m-steps">${steps
        .map(([tool, arg, st], i) => `<div class="m-step ${ST[st][1]} ${i === steps.length - 1 && shown <= r.steps.length && !m.done ? 'run' : ''}"><span class="ms-ic">${ic(ST[st][0], 11)}</span><code>${tool}</code><span class="ms-a">${esc(arg)}</span>${tool === 'verificar_permisos' ? `<span class="ms-t">${ST[st][2]}</span>` : ''}</div>`)
        .join('')}</div>
      ${
        m.done
          ? r.denied
            ? `<div class="m-deny"><div class="md-h">${ic('lock', 15)}<b>Información restringida para tu rol</b></div><p>No puedo darte <b>${esc(r.denied.src)}</b> con el rol <b>${ROLES[m.rol].name}</b>. ${esc(r.denied.why || '')} ${r.denied.who.startsWith('el responsable') ? '' : `Esta consulta la puede hacer <b>${esc(r.denied.who)}</b>.`}</p>
              <div class="row" style="gap:8px">${m.requested ? `<span class="m-req">${ic('check', 13)}Solicitud enviada a ${esc(r.denied.who.startsWith('el responsable') ? 'Coordinación' : r.denied.who)}</span>` : `<button class="btn btn-secondary btn-sm" data-a="aiRequest" data-i="${m.i}">${ic('send', 13)}Solicitar acceso a ${esc(r.denied.who.startsWith('el responsable') ? 'Coordinación' : r.denied.who)}</button>`}<span class="faint md-audit">${ic('history', 12)}Intento registrado en auditoría</span></div></div>`
            : `<div class="m-text ${m.typing ? 'typing' : ''}">${md(m.typing ? r.text.slice(0, m.n) : r.text)}</div>
              ${!m.typing && r.table ? `<div class="m-table"><table><thead><tr>${r.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${r.table.rows.map(row => `<tr>${row.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
              ${!m.typing && r.bars ? `<div class="m-bars">${(() => { const max = Math.max(...r.bars.map(b => b[1]), 1); return r.bars.map(([l, v, c, u]) => `<div class="bdrow"><span class="trunc">${esc(l)}</span><span class="bdbar"><i style="width:${u ? v : (v / max) * 100}%;background:${c}"></i></span><b>${nf(v)}${u || ''}</b></div>`).join(''); })()}</div>` : ''}
              ${!m.typing && r.note ? `<p class="m-note">${ic('filter', 12)}${esc(r.note)}</p>` : ''}
              ${!m.typing && r.cites?.length ? `<div class="m-cites"><span>Fuentes</span>${r.cites.map(([t, h], i) => link(h, `<sup>${i + 1}</sup>${esc(t)}`, 'm-cite')).join('')}</div>` : ''}`
          : ''
      }
    </div></div>`;
}
function side(rol) {
  const R = ROLES[rol];
  const lvl = v => (v === 1 ? `<span class="pm ok">${ic('check', 11)}Completo</span>` : v ? `<span class="pm part">${ic('filter', 11)}Su ámbito</span>` : `<span class="pm no">${ic('lock', 11)}Sin acceso</span>`);
  return `<div class="as-sec"><h3>Cómo responde</h3>
    <div class="flow">
      ${[['message-circle', 'Pregunta'], ['shield-check', 'Guardia de permisos', `rol: ${R.name}`], ['database', 'Herramientas', 'consultas de solo lectura'], ['file-search', 'Documentos (RAG)', 'filtrados por permiso'], ['quote', 'Respuesta con fuentes']]
        .map(([i, t, s], k) => `<div class="fl ${k === 1 ? 'hl' : ''}"><span class="fl-ic">${ic(i, 14)}</span><div><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div></div>`)
        .join('<span class="fl-ar"></span>')}
    </div></div>
    <div class="as-sec"><h3>Acceso de ${R.name}</h3><p class="as-who">${ic(R.icon, 13)}${esc(R.who)} · ${R.scope.toLowerCase()}</p>
      <div class="perm">${PERMS.map(([n, m]) => `<div class="pr"><span>${n}</span>${lvl(m[rol])}</div>`).join('')}</div>
      <p class="as-note">${ic('info', 12)}El filtro se aplica antes de buscar: la IA nunca ve datos fuera del ámbito del rol.</p></div>`;
}

/* ---------- conversación ---------- */
function paint() {
  const th = $('#thread');
  if (!th) return;
  const msgs = chats()[rolOf()] || [];
  th.innerHTML = msgs.map(msg).join('');
  th.scrollTop = th.scrollHeight;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function ask(text) {
  const rol = rolOf();
  const list = (chats()[rol] ??= []);
  list.push({ who: 'me', text });
  const r = answer(text, rol);
  const m = { who: 'ai', r, rol, stage: 0, done: false, i: list.length };
  const R0 = ROLES[rol];
  audit(
    r.denied
      ? { by: R0.who, role: R0.name, kind: 'ia', key: 'IA', href: `/asistente?rol=${rol}`, verb: 'consulta denegada', t: `«${text}»`, deny: true, diff: [['recurso', r.denied.src, '—'], ['resultado', '—', 'Denegado por rol']], note: 'El asistente no ejecutó ninguna consulta a la base' }
      : { by: R0.who, role: R0.name, kind: 'ia', key: 'IA', href: `/asistente?rol=${rol}`, verb: 'consultó al asistente', t: `«${text}»`, diff: [['herramientas', '—', r.steps.map(x => x[0]).join(', ')]], note: `Ámbito: ${R0.scope.toLowerCase()}` },
  );
  list.push(m);
  if (list.length === 2) render();
  paint();
  for (let k = 1; k <= r.steps.length; k++) {
    await wait(420);
    m.stage = k;
    paint();
  }
  await wait(380);
  m.done = true;
  if (r.text) {
    m.typing = true;
    m.n = 0;
    while (m.n < r.text.length) {
      m.n += 4;
      paint();
      await wait(14);
    }
    m.typing = false;
  }
  paint();
}
Object.assign(A, {
  aiAsk: el => ask(el.dataset.q),
  aiClear: () => {
    chats()[rolOf()] = [];
    render();
  },
  aiRequest: el => {
    const m = chats()[rolOf()][+el.dataset.i];
    m.requested = true;
    const R0 = ROLES[rolOf()];
    audit({ by: R0.who, role: R0.name, kind: 'ia', key: 'ACCESO', href: '/auditoria?entidad=ia', verb: 'solicitó acceso', t: `a ${m.r.denied.src}`, diff: [['solicitud', '—', 'Pendiente de Coordinación']] });
    paint();
    toast('Solicitud enviada a Coordinación · quedó registrada en auditoría');
  },
});
export function afterAI() {
  const th = $('#thread');
  if (th) th.scrollTop = th.scrollHeight;
}
document.addEventListener('submit', ev => {
  if (ev.target.dataset.form !== 'ai') return;
  ev.preventDefault();
  const t = $('#ai-q').value.trim();
  if (!t) return;
  $('#ai-q').value = '';
  ask(t);
});
document.addEventListener('keydown', ev => {
  if (ev.target.id === 'ai-q' && ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    ev.target.form.requestSubmit();
  }
});
