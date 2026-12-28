/* Auditoría: registro de solo-anexado. Une el historial de ideas, proyectos, avances, IA y actores
   en una sola línea de tiempo; cada evento encadena el hash del anterior. */
import { MEMBERS, STATES } from './data.js';
import { A, AUD, S, av, esc, fdate, ic, link, navigate, render, toast } from './core.js';
import { AVANCES } from './field.js';

const KIND = {
  idea: ['Idea', 'lightbulb', 'var(--orange)'],
  proyecto: ['Proyecto', 'folder-kanban', 'var(--accent)'],
  avance: ['Avance', 'shield-check', 'var(--green)'],
  ia: ['Asistente IA', 'sparkles', 'var(--violet)'],
  actor: ['Actor', 'handshake', 'var(--teal)'],
};
const stName = id => STATES.find(s => s.id === id)?.name || id;
const stC = id => STATES.find(s => s.id === id)?.c || 'var(--text-4)';
const hsh = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
};
const fakeTm = s => {
  const h = parseInt(hsh(s).slice(0, 4), 16);
  return `${String(8 + (h % 10)).padStart(2, '0')}:${String(h % 60).padStart(2, '0')}`;
};

/* eventos históricos de la IA y de exportación (ejemplo) */
const SEED = [
  { at: '2026-12-21', tm: '10:14', by: 'Luis Huamán', role: 'Técnico', kind: 'ia', key: 'IA', href: '/asistente?rol=tecnico', verb: 'consulta denegada', t: '«¿Cuánto se ha gastado en el proyecto de rondas?»', deny: true, diff: [['recurso', 'presupuesto', '—'], ['resultado', '—', 'Denegado por rol']], note: 'El asistente no ejecutó ninguna consulta a la base' },
  { at: '2026-12-19', tm: '16:02', by: 'Fondo Verde Andino', role: 'Financiador', kind: 'ia', key: 'IA', href: '/asistente?rol=financiador', verb: 'consultó al asistente', t: '«¿Cómo va el proyecto de reforestación?»', diff: [['herramientas', '—', 'consultar_proyecto, buscar_documentos']], note: 'Ámbito: proyectos que financia' },
  { at: '2026-12-15', tm: '09:40', by: 'Jefe de la CN Nueva Alianza', role: 'Comunidad', kind: 'ia', key: 'IA', href: '/asistente?rol=comunidad', verb: 'consulta denegada', t: '«¿Qué actividades están retrasadas en otros proyectos?»', deny: true, diff: [['recurso', 'actividades de toda la cartera', '—']] },
  { at: '2026-12-20', tm: '18:22', by: 'm1', kind: 'proyecto', key: 'PRY-2026-014', href: '/reportes?vista=narrativo&proyecto=PRY-2026-014', verb: 'exportó', t: 'el informe narrativo T3 a PDF', diff: [['destino', '—', 'Fondo Verde Andino']] },
];

function collect() {
  const ev = [];
  S.ideas.forEach(i =>
    (i.log || []).forEach(l =>
      ev.push({ at: l.at, tm: l.tm || fakeTm(i.key + l.t), seq: l.seq, by: l.by, kind: 'idea', key: i.key, href: `/ideas/${i.key}`, t: l.t, from: l.from, to: l.to, note: l.note, diff: l.from || l.to ? [['estado', l.from ? stName(l.from) : '—', l.to ? stName(l.to) : '—']] : null }),
    ),
  );
  S.projects.forEach(p => (p.log || []).filter(([, t]) => !/^(verificó|observó) el avance AV-/.test(t)).forEach(([by, t, at]) => ev.push({ at, tm: fakeTm(p.key + t), by, kind: 'proyecto', key: p.key, href: `/proyectos/${p.key}`, t })));
  AVANCES.forEach(v =>
    ev.push({ at: v.date, tm: fakeTm(v.key), by: v.by, kind: 'avance', key: v.key, href: `/verificacion/${v.key}?estado=${v.status}`, t: `registró el avance de «${v.act.name}»`, diff: [['avance reportado', v.from + '%', v.to + '%'], ['evidencias', '—', `${v.photos} fotos con GPS`]], origin: 'App móvil · sincronizado' }),
  );
  [...SEED, ...AUD].forEach(e => ev.push({ ...e, t: e.verb ? `${e.verb} ${e.t}` : e.t }));
  // cadena de integridad: orden cronológico, cada hash incluye el anterior
  ev.sort((a, b) => (a.at + a.tm).localeCompare(b.at + b.tm) || (a.seq || 0) - (b.seq || 0));
  let prev = '00000000';
  ev.forEach((e, n) => {
    e.id = 'EV-' + String(n + 1).padStart(6, '0');
    e.prev = prev;
    e.hash = prev = hsh(prev + e.at + e.tm + e.by + e.key + e.t);
  });
  return ev.reverse();
}
const who = by => MEMBERS[by] ? { name: MEMBERS[by].name, role: MEMBERS[by].role, av: av(by) } : { name: by, role: '', av: `<span class="av sm ext">${ic('user', 11)}</span>` };
function qurl(patch) {
  const u = new URL(location.href);
  Object.entries(patch).forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
  return u.pathname + u.search;
}

export function pageAudit() {
  const q = S.route.q;
  const all = collect();
  const term = (S.ui.audQ || '').toLowerCase();
  const list = all.filter(e => (!q.entidad || e.kind === q.entidad) && (!q.usuario || who(e.by).name === q.usuario) && (!term || (e.t + e.key + who(e.by).name).toLowerCase().includes(term)));
  const users = [...new Set(all.map(e => who(e.by).name))].sort();
  const days = [];
  list.forEach(e => {
    if (!days.length || days.at(-1).at !== e.at) days.push({ at: e.at, items: [] });
    days.at(-1).items.push(e);
  });
  const ok = S.ui.audOk;
  return `<div class="page flush">
    <div class="ph"><div><h1>Auditoría</h1><p>Quién hizo qué, cuándo y con qué justificación: ideas, proyectos, avances, consultas a la IA y actores.</p></div>
      <div class="acts"><button class="btn btn-secondary btn-sm" data-a="audCheck">${ic(ok ? 'shield-check' : 'link-2', 14)}${ok ? 'Cadena íntegra' : 'Verificar integridad'}</button><button class="btn btn-secondary btn-sm" data-a="exp" data-f="CSV">${ic('download', 14)}Exportar CSV</button></div></div>
    <div class="aud-banner">${ic('lock', 15)}<span><b>Registro de solo-anexado.</b> Ningún rol puede editar ni borrar eventos. Cada evento guarda el hash del anterior: si alguien altera uno, la cadena se rompe.</span>${ok ? `<span class="aud-ok">${ic('check', 12)}${all.length} eventos verificados</span>` : ''}</div>
    <div class="aud-k">
      ${[['Eventos', all.length, 'activity'], ['Cambios de estado', all.filter(e => e.from || e.to).length, 'git-commit-horizontal'], ['Verificaciones', all.filter(e => /verificó|observó/.test(e.t)).length, 'shield-check'], ['Consultas IA denegadas', all.filter(e => e.deny).length, 'lock']].map(([l, n, i]) => `<div class="ak">${ic(i, 15)}<span>${l}</span><b>${n}</b></div>`).join('')}
    </div>
    <div class="toolbar">
      <label class="inwrap search-sm">${ic('search', 14)}<input class="input" id="aud-q" placeholder="Buscar en el registro…" value="${esc(S.ui.audQ || '')}"></label>
      <div class="achips">${link(qurl({ entidad: '' }), 'Todo', `achip ${!q.entidad ? 'on' : ''}`, 'data-soft')}${Object.entries(KIND).map(([k, [n, i]]) => link(qurl({ entidad: k }), `${ic(i, 12)}${n}`, `achip ${q.entidad === k ? 'on' : ''}`, 'data-soft')).join('')}</div>
      <span class="sp"></span>
      <label class="selwrap">${ic('user', 13)}<select data-audq="usuario"><option value="">Todas las personas</option>${users.map(u => `<option ${q.usuario === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>${ic('chevron-down', 12)}</label>
    </div>
    <div class="aud ${S.fx.tab || S.fx.route ? 'fx-in' : ''}">
      ${days.length ? days.map(d => `<div class="aud-day"><div class="aud-dh">${d.at === '2026-12-28' ? 'Hoy · ' : ''}${fdate(d.at)}<span>${d.items.length}</span></div>${d.items.map(row).join('')}</div>`).join('') : `<div class="empty-state" style="margin-top:40px"><p>Ningún evento con esos filtros.</p></div>`}
    </div>
  </div>`;
}
function row(e) {
  const w = who(e.by);
  const [kn, ki, kc] = KIND[e.kind];
  const open = S.route.q.ev === e.id;
  return `<div class="audev ${open ? 'open' : ''} ${e.deny ? 'deny' : ''}">
    ${link(qurl({ ev: open ? '' : e.id }), `<time>${e.tm}</time>${w.av}<span class="audev-t"><b>${esc(w.name)}</b>${w.role ? `<small>${esc(w.role)}</small>` : ''} <span>${esc(e.t)}</span></span>
      ${e.from || e.to ? `<span class="audev-st">${e.from ? `<i style="background:${stC(e.from)}"></i>${stName(e.from)}${ic('arrow-right', 11)}` : ''}<i style="background:${stC(e.to)}"></i>${stName(e.to)}</span>` : e.deny ? `<span class="audev-deny">${ic('lock', 11)}Denegado</span>` : ''}
      <span class="audev-k" style="--c:${kc}">${ic(ki, 12)}${esc(e.key)}</span>${ic('chevron-down', 14, 'audev-car')}`, 'audev-row', 'data-soft')}
    ${
      open
        ? `<div class="audev-d">
      ${e.diff ? `<table class="audev-diff"><thead><tr><th>Campo</th><th>Antes</th><th>Después</th></tr></thead><tbody>${e.diff.map(([f, a, b]) => `<tr><td>${esc(f)}</td><td><span class="old">${esc(a)}</span></td><td><span class="new">${esc(b)}</span></td></tr>`).join('')}</tbody></table>` : ''}
      ${e.note ? `<p class="audev-note">${ic('message-square-quote', 13)}<span><b>Justificación:</b> ${esc(e.note)}</span></p>` : ''}
      <div class="audev-meta"><span>${e.id}</span><span>${kn}</span><span>Origen: ${e.origin || 'Web'}</span><span class="mono">hash ${e.hash}</span><span class="mono faint">anterior ${e.prev}</span>${link(e.href, `Abrir ${kn.toLowerCase()} ${ic('arrow-up-right', 12)}`, 'audev-open')}</div>
    </div>`
        : ''
    }
  </div>`;
}

Object.assign(A, {
  audCheck: () => {
    const ev = collect().reverse();
    let prev = '00000000',
      good = true;
    ev.forEach(e => {
      if (e.prev !== prev) good = false;
      prev = e.hash;
    });
    S.ui.audOk = good;
    toast(good ? `Cadena verificada: ${ev.length} eventos, ningún hash alterado` : 'La cadena está rota', { err: !good });
    render();
  },
});
document.addEventListener('input', ev => {
  if (ev.target.id !== 'aud-q') return;
  S.ui.audQ = ev.target.value;
  const pos = ev.target.selectionStart;
  render();
  const el = document.getElementById('aud-q');
  el.focus();
  el.setSelectionRange(pos, pos);
});
document.addEventListener('change', ev => {
  const k = ev.target.dataset?.audq;
  if (!k) return;
  S.fx.tab = true;
  navigate(qurl({ [k]: ev.target.value, ev: '' }), { soft: true });
});
