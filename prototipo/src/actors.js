/* Actores aliados: financiadores, organizaciones indígenas, Estado, academia y organizaciones comunales.
   Nombres genéricos o FICTICIOS. Se vinculan a proyectos (relación activa) y a ideas (alianza potencial). */
import { FUNDERS, ME } from './data.js';
import { A, S, audit, av, esc, fdate, ic, link, mem, navigate, picon, render, toast } from './core.js';

export const ATYPES = {
  financiador: { name: 'Financiador', c: '#2f6fe4', icon: 'landmark' },
  indigena: { name: 'Organización indígena', c: '#ea7a26', icon: 'users' },
  estado: { name: 'Estado', c: '#7a5af0', icon: 'building-2' },
  academia: { name: 'Academia', c: '#1f9d8a', icon: 'graduation-cap' },
  comunal: { name: 'Organización comunal', c: '#c27c0e', icon: 'house' },
};
// [id, nombre, tipo, ámbito, estado, desde, cargo de contacto, [[proyecto, rol, aporte]], descripción]
const RAW = [
  ['ACT-01', FUNDERS.f1, 'financiador', 'Internacional', 'activo', '2025-11-10', 'Oficial de programa', [['p1', 'Financiador principal', 'S/ 260 000']], 'Fondo de cooperación para restauración de bosques y medios de vida en la Amazonía andina.'],
  ['ACT-02', FUNDERS.f2, 'financiador', 'Internacional', 'activo', '2025-08-02', 'Coordinadora regional', [['p2', 'Financiador principal', 'S/ 110 000']], 'Cooperación orientada a gobernanza territorial y defensa de bosques comunales.'],
  ['ACT-03', FUNDERS.f3, 'financiador', 'Nacional', 'activo', '2025-12-01', 'Responsable de proyectos', [['p3', 'Financiador principal', 'S/ 150 000']], 'Fundación dedicada a agua y saneamiento rural.'],
  ['ACT-04', FUNDERS.f4, 'financiador', 'Internacional', 'activo', '2025-10-15', 'Gerente de programa', [['p4', 'Financiador principal', 'S/ 98 000']], 'Programa de apoyo a la educación intercultural bilingüe.'],
  ['ACT-05', FUNDERS.f5, 'financiador', 'Internacional', 'activo', '2026-09-20', 'Oficial de género', [['p5', 'Financiador principal', 'S/ 120 000']], 'Iniciativa de liderazgo y participación política de mujeres.'],
  ['ACT-06', 'Federación indígena regional', 'indigena', 'Ucayali · Pasco', 'activo', '2019-03-01', 'Presidencia', [['p2', 'Socio estratégico', 'Convocatoria y aval comunal'], ['p5', 'Socio estratégico', 'Selección de participantes']], 'Federación que agrupa a comunidades nativas de la región. Aval político de las intervenciones.'],
  ['ACT-07', 'Red de monitores comunales', 'comunal', 'Madre de Dios · Pasco', 'activo', '2024-05-12', 'Coordinador de la red', [['p1', 'Monitoreo en campo', 'En especie: patrullajes'], ['p2', 'Vigilancia', 'En especie: patrullajes']], 'Monitores indígenas que registran alertas y verifican avances en campo.'],
  ['ACT-08', 'Municipalidad distrital', 'estado', 'Callería, Ucayali', 'activo', '2026-01-20', 'Subgerencia de desarrollo social', [['p3', 'Contraparte', 'S/ 30 000 en materiales']], 'Contraparte pública para los sistemas de captación de agua.'],
  ['ACT-09', 'Centro de salud local', 'estado', 'Callería, Ucayali', 'activo', '2026-02-16', 'Jefatura del establecimiento', [['p3', 'Socio técnico', 'Análisis de agua y vigilancia de EDA']], 'Establecimiento de salud que mide los casos de enfermedad diarreica aguda.'],
  ['ACT-10', 'Universidad amazónica', 'academia', 'Regional', 'activo', '2025-06-01', 'Facultad de ciencias forestales', [['p1', 'Socio técnico', 'Tesistas y laboratorio de semillas']], 'Universidad (ficticia) que apoya con investigación y prácticas.'],
  ['ACT-11', 'Comité forestal Nueva Alianza', 'comunal', 'CN Nueva Alianza', 'activo', '2026-06-10', 'Presidencia del comité', [['p1', 'Contraparte comunal', 'En especie: faenas y terreno']], 'Comité creado por el proyecto que asumirá el manejo del bosque.'],
  ['ACT-12', 'JASS Bena Jema', 'comunal', 'CN Bena Jema', 'activo', '2026-08-03', 'Presidencia de la JASS', [['p3', 'Operación del sistema', 'Cuota familiar de mantenimiento']], 'Junta administradora de servicios de saneamiento de la comunidad.'],
  ['ACT-13', 'Gobierno regional', 'estado', 'Regional', 'potencial', '2026-11-05', 'Gerencia de recursos naturales', [], 'Posible cofinanciador de piscigranjas y de la georreferenciación de linderos.'],
];
// alianzas potenciales anotadas en las ideas de ejemplo
const IDEA_ALLIES = { 'IDEA-001': ['Gobierno regional', 'Fondo Verde Andino'], 'IDEA-002': ['Federación indígena regional', 'Gobierno regional'], 'IDEA-003': ['Federación indígena regional'], 'IDEA-004': ['Centro de salud local'], 'IDEA-008': ['Universidad amazónica'], 'IDEA-005': ['Red de monitores comunales', 'Cooperación Nórdica para los Bosques'] };
S.ideas.forEach(i => (i.allies ??= IDEA_ALLIES[i.key] || []));

const INTER = [
  ['2026-12-20', 'm1', 'Envió el informe trimestral T3', 'ACT-01'],
  ['2026-12-12', 'm2', 'Reunión de seguimiento por videollamada', 'ACT-02'],
  ['2026-11-05', 'm1', 'Primera reunión: interés en piscigranjas', 'ACT-13'],
  ['2026-10-28', 'm6', 'Firma de adenda de contrapartida', 'ACT-08'],
  ['2026-09-15', 'm1', 'Asamblea de aval a la escuela de lideresas', 'ACT-06'],
  ['2026-08-03', 'm3', 'Conformación de la JASS', 'ACT-12'],
];
export const ACTORS = RAW.map(([id, name, type, ambito, status, since, contact, links, desc]) => ({ id, name, type, ambito, status, since, contact, links, desc }));
const P = id => S.projects.find(p => p.id === id);
const ideasOf = a => S.ideas.filter(i => i.allies?.includes(a.name) && !['archivada', 'rechazada'].includes(i.state));
const money = a => a.links.reduce((s, l) => s + (+(l[2].match(/S\/ ([\d ]+)/)?.[1] || '0').replace(/\s/g, '')), 0);
const nf = n => Number(n).toLocaleString('es-PE');
const tchip = t => `<span class="atype" style="--c:${ATYPES[t].c}">${ic(ATYPES[t].icon, 12)}${ATYPES[t].name}</span>`;
function qurl(patch) {
  const u = new URL(location.href);
  Object.entries(patch).forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
  return u.pathname + u.search;
}

export function pageActors() {
  const q = S.route.q;
  const vista = q.vista === 'relaciones' ? 'relaciones' : 'directorio';
  const term = (S.ui.actQ || '').toLowerCase();
  const list = ACTORS.filter(a => (!q.tipo || a.type === q.tipo) && (!term || (a.name + a.ambito).toLowerCase().includes(term)));
  const total = ACTORS.filter(a => a.type === 'financiador').reduce((s, a) => s + money(a), 0);
  return `<div class="page flush">
    <div class="ph"><div><h1>Actores aliados</h1><p>${ACTORS.length} actores · ${ACTORS.filter(a => a.status === 'activo').length} con relación activa · S/ ${nf(total)} comprometidos por financiadores</p></div>
      <div class="acts"><div class="seg">${link(qurl({ vista: '' }), `${ic('list', 13)}Directorio`, vista === 'directorio' ? 'on' : '', 'data-soft')}${link(qurl({ vista: 'relaciones' }), `${ic('waypoints', 13)}Relaciones`, vista === 'relaciones' ? 'on' : '', 'data-soft')}</div><button class="btn btn-primary btn-sm" data-a="soon" data-what="Nuevo actor">${ic('plus', 14)}Nuevo actor</button></div></div>
    <div class="toolbar">
      <label class="inwrap search-sm">${ic('search', 14)}<input class="input" id="act-q" placeholder="Buscar actor o ámbito…" value="${esc(S.ui.actQ || '')}"></label>
      <div class="achips">${link(qurl({ tipo: '' }), `Todos <span>${ACTORS.length}</span>`, `achip ${!q.tipo ? 'on' : ''}`, 'data-soft')}${Object.entries(ATYPES).map(([k, t]) => link(qurl({ tipo: k }), `<i style="background:${t.c}"></i>${t.name} <span>${ACTORS.filter(a => a.type === k).length}</span>`, `achip ${q.tipo === k ? 'on' : ''}`, 'data-soft')).join('')}</div>
    </div>
    <div class="abody ${S.fx.tab || S.fx.route ? 'fx-in' : ''}">${vista === 'directorio' ? table(list) : graph(list)}</div>
  </div>`;
}
function table(list) {
  return `<div class="panel" style="overflow:auto"><table class="perm-t atbl"><thead><tr><th>Actor</th><th>Tipo</th><th>Ámbito</th><th>Proyectos</th><th>Ideas</th><th>Aporte</th><th>Desde</th><th>Estado</th></tr></thead><tbody>
    ${list
      .map(a => {
        const ids = ideasOf(a);
        return `<tr data-a="actOpen" data-id="${a.id}" class="${S.route.id === a.id ? 'on' : ''}">
        <td><span class="aname2"><span class="alogo" style="--c:${ATYPES[a.type].c}">${a.name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span><b>${esc(a.name)}</b></span></td>
        <td>${tchip(a.type)}</td><td class="faint">${esc(a.ambito)}</td>
        <td><span class="pstack">${a.links.map(l => picon(P(l[0]), '', 11)).join('') || '<span class="faint">—</span>'}</span></td>
        <td>${ids.length ? `<span class="ideacnt">${ic('lightbulb', 12)}${ids.length}</span>` : '<span class="faint">—</span>'}</td>
        <td class="num">${money(a) ? 'S/ ' + nf(money(a)) : `<span class="faint">${a.links[0] ? 'En especie' : '—'}</span>`}</td>
        <td class="faint">${fdate(a.since)}</td>
        <td><span class="astat ${a.status}">${a.status === 'activo' ? 'Activo' : 'Potencial'}</span></td></tr>`;
      })
      .join('')}
  </tbody></table></div>`;
}
/* grafo bipartito: actores ↔ proyectos (línea continua) e ideas (línea punteada = alianza potencial) */
function graph(list) {
  const projs = S.projects.filter(p => list.some(a => a.links.some(l => l[0] === p.id)));
  const ideas = S.ideas.filter(i => list.some(a => ideasOf(a).includes(i)));
  const rh = 34,
    W = 980,
    lx = 250,
    rx = 700;
  const right = [...projs.map(p => ({ k: 'p', o: p })), ...ideas.map(i => ({ k: 'i', o: i }))];
  const H = Math.max(list.length, right.length) * rh + 40;
  const spread = n => i => (n > 1 ? 20 + (i * (H - 40)) / (n - 1) : H / 2);
  const ly = spread(list.length),
    ry = spread(right.length);
  const pos = new Map(right.map((r, i) => [r.k + (r.o.id || r.o.key), ry(i)]));
  const links = list
    .flatMap((a, ai) => [
      ...a.links.map(l => ({ a, y1: ly(ai), y2: pos.get('p' + l[0]), c: ATYPES[a.type].c, dash: false, t: `${a.name} → ${P(l[0]).name}: ${l[1]} · ${l[2]}` })),
      ...ideasOf(a).map(i => ({ a, y1: ly(ai), y2: pos.get('i' + i.id), c: ATYPES[a.type].c, dash: true, t: `${a.name} → ${i.key}: alianza potencial` })),
    ])
    .filter(l => l.y2 != null);
  return `<div class="panel agraph"><div class="ag-h"><span><b>Actores</b></span><span class="lgd"><span><i class="ln"></i>Relación activa</span><span><i class="ln dash"></i>Alianza potencial (idea)</span></span><span><b>Proyectos e ideas</b></span></div>
  <svg viewBox="0 0 ${W} ${H}" class="agsvg" id="agsvg">
    ${links.map(l => `<path class="lk ${l.dash ? 'dash' : ''}" data-act="${l.a.id}" d="M${lx},${l.y1} C${(lx + rx) / 2},${l.y1} ${(lx + rx) / 2},${l.y2} ${rx},${l.y2}" stroke="${l.c}" data-tip="${esc(l.t)}"/>`).join('')}
    ${list.map((a, i) => `<g class="an" data-act="${a.id}" data-a="actOpen" data-id="${a.id}"><text x="${lx - 14}" y="${ly(i) + 4}" text-anchor="end">${esc(a.name)}</text><circle cx="${lx}" cy="${ly(i)}" r="6" fill="${ATYPES[a.type].c}"/></g>`).join('')}
    ${right
      .map((r, i) =>
        r.k === 'p'
          ? `<g class="pn" data-a="go" data-href="/proyectos/${r.o.key}"><rect x="${rx}" y="${ry(i) - 7}" width="14" height="14" rx="4" fill="${r.o.c}"/><text x="${rx + 22}" y="${ry(i) + 4}">${esc(r.o.name)}</text></g>`
          : `<g class="pn idea" data-a="go" data-href="/ideas/${r.o.key}"><circle cx="${rx + 7}" cy="${ry(i)}" r="6" class="ic-idea"/><text x="${rx + 22}" y="${ry(i) + 4}"><tspan class="k">${r.o.key}</tspan> ${esc(r.o.title)}</text></g>`,
      )
      .join('')}
  </svg></div>`;
}

export function actorDrawer() {
  if (S.route.page !== 'actors' || !S.route.id) return '';
  const a = ACTORS.find(x => x.id === S.route.id);
  if (!a) return '';
  const ids = ideasOf(a);
  const inter = INTER.filter(x => x[3] === a.id);
  return `<div class="scrim" data-a="actClose"></div><aside class="drawer ${S.fx.drawer ? 'enter' : ''}" aria-label="${esc(a.name)}">
    <div class="drawer-h"><span class="key">${a.id}</span>${tchip(a.type)}<span class="sp"></span><button class="ibtn ibtn-sm" data-a="copyLink">${ic('link', 14)}</button><button class="ibtn ibtn-sm" data-a="actClose">${ic('x', 16)}</button></div>
    <div class="drawer-b">
      <div class="ad-top"><span class="alogo lg" style="--c:${ATYPES[a.type].c}">${a.name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span><div><h2 class="dtitle" style="margin:0">${esc(a.name)}</h2><p class="faint" style="margin:2px 0 0;font-size:12.5px">${esc(a.ambito)} · desde ${fdate(a.since)}</p></div></div>
      <p class="dtext">${esc(a.desc)}</p>
      <dl class="dprops">
        <dt>${ic('circle-dot', 14)}Estado</dt><dd><span class="astat ${a.status}">${a.status === 'activo' ? 'Relación activa' : 'Potencial'}</span></dd>
        <dt>${ic('contact', 14)}Contacto</dt><dd>${esc(a.contact)} <span class="faint">· datos en ficha protegida</span></dd>
        <dt>${ic('wallet', 14)}Aporte total</dt><dd>${money(a) ? 'S/ ' + nf(money(a)) : a.links.length ? 'En especie' : '—'}</dd>
      </dl>
      <div class="dsec"><div class="dsec-h"><h3>Proyectos vinculados</h3><span class="faint">${a.links.length}</span></div>
        ${a.links.length ? a.links.map(([pid, rol, ap]) => { const p = P(pid); return link('/proyectos/' + p.key, `${picon(p, '', 12)}<span class="grow"><b class="trunc">${esc(p.name)}</b><small>${esc(rol)} · ${esc(ap)}</small></span>${ic('arrow-up-right', 13)}`, 'alink'); }).join('') : '<p class="faint" style="font-size:12.5px;margin:0">Sin proyectos todavía.</p>'}
      </div>
      <div class="dsec"><div class="dsec-h"><h3>Ideas donde figura como alianza potencial</h3><span class="faint">${ids.length}</span></div>
        ${ids.length ? ids.map(i => link('/ideas/' + i.key, `<span class="key">${i.key}</span><span class="trunc grow">${esc(i.title)}</span><span class="faint">${i.state}</span>`, 'alink idea')).join('') : '<p class="faint" style="font-size:12.5px;margin:0">Ninguna.</p>'}
      </div>
      <div class="dsec"><div class="dsec-h"><h3>Interacciones</h3><button class="btn btn-ghost btn-sm" data-a="actNote">${ic('plus', 13)}Registrar</button></div>
        <div class="tl-log">${[...(S.ui.actNotes?.[a.id] || []), ...inter].map(([d, by, t]) => `<div class="act-line">${av(by)}<span class="grow"><b>${esc(mem(by).name)}</b> ${esc(t)}</span><time class="faint">${fdate(d)}</time></div>`).join('') || '<p class="faint" style="font-size:12.5px;margin:0">Sin interacciones registradas.</p>'}</div>
      </div>
      <div class="dsec"><div class="dsec-h"><h3>Documentos</h3></div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${a.links.length ? `<span class="fchip" style="--c:var(--red)">${ic('file-text', 13)}Convenio ${esc(a.name.split(' ')[0])}.pdf</span>` : ''}<span class="fchip" style="--c:var(--accent)">${ic('file-text', 13)}Ficha del actor.pdf</span></div>
      </div>
    </div></aside>`;
}

Object.assign(A, {
  actOpen: el => {
    S.fx.drawer = true;
    navigate('/actores/' + el.dataset.id + location.search, { soft: true });
  },
  actClose: () => {
    const u = new URL(location.href);
    navigate('/actores' + u.search, { soft: true });
  },
  actNote: () => {
    const id = S.route.id;
    (S.ui.actNotes ??= {})[id] = [['2026-12-28', ME, 'Llamada de seguimiento'], ...(S.ui.actNotes[id] || [])];
    audit({ by: ME, kind: 'actor', key: id, href: `/actores/${id}`, verb: 'registró una interacción', t: `con ${ACTORS.find(a => a.id === id).name}`, diff: [['interacción', '—', 'Llamada de seguimiento']] });
    render();
    toast('Interacción registrada');
  },
});
document.addEventListener('input', ev => {
  if (ev.target.id !== 'act-q') return;
  S.ui.actQ = ev.target.value;
  const pos = ev.target.selectionStart;
  render();
  const el = document.getElementById('act-q');
  el.focus();
  el.setSelectionRange(pos, pos);
});
document.addEventListener('mouseover', ev => {
  const svg = document.getElementById('agsvg');
  if (!svg) return;
  const g = ev.target.closest?.('[data-act]');
  svg.querySelectorAll('.hl').forEach(x => x.classList.remove('hl'));
  svg.classList.toggle('focus', !!g);
  if (g) svg.querySelectorAll(`[data-act="${g.dataset.act}"]`).forEach(x => x.classList.add('hl'));
});
