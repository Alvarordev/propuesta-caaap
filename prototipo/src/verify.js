/* Verificación de avances (MRV · «V»): el técnico registra en campo, Coordinación verifica u observa.
   Solo lo verificado suma al avance del proyecto. */
import { ME } from './data.js';
import { $, A, S, audit, av, esc, fdate, ic, link, mem, navigate, picon, render, toast } from './core.js';
import { pReal } from './calc.js';
import { AVANCES, photo } from './field.js';

const VST = {
  pendiente: { name: 'Por verificar', c: 'var(--orange)', icon: 'clock' },
  observado: { name: 'Observado', c: 'var(--red)', icon: 'message-circle-warning' },
  verificado: { name: 'Verificado', c: 'var(--green)', icon: 'badge-check' },
};
const pill = s => `<span class="pstate" style="--c:${VST[s].c}"><i></i>${VST[s].name}</span>`;
const P = id => S.projects.find(p => p.id === id);
const CHECKS = ['Las fotos corresponden a la actividad', 'Coordenadas dentro del territorio comunal', 'Lista de participantes adjunta', 'El avance es coherente con lo programado'];

/* cuánto subiría el proyecto si se verifica este avance */
function impact(v) {
  const p = P(v.pid);
  const was = v.act.p;
  v.act.p = v.to;
  const after = pReal(p);
  v.act.p = v.from;
  const before = pReal(p);
  v.act.p = was;
  return { before, after };
}

export function pageVerify() {
  const tab = ['pendiente', 'observado', 'verificado'].includes(S.route.q.estado) ? S.route.q.estado : 'pendiente';
  const list = AVANCES.filter(v => v.status === tab);
  const cur = AVANCES.find(v => v.key === S.route.id) || list[0];
  const n = s => AVANCES.filter(v => v.status === s).length;
  return `<div class="page flush vpage">
    <div class="ph"><div><h1>Verificación</h1><p>Avances registrados en campo. Solo lo verificado por Coordinación suma al avance del proyecto y a sus indicadores.</p></div>
      <div class="acts"><span class="vflow">${ic('user-pen', 13)}Técnico registra<span class="arr">${ic('arrow-right', 12)}</span>${ic('shield-check', 13)}Coordinación verifica<span class="arr">${ic('arrow-right', 12)}</span>${ic('chart-no-axes-column-increasing', 13)}Suma al MRV</span></div></div>
    <div class="vsplit">
      <aside class="vlist">
        <div class="vtabs">${['pendiente', 'observado', 'verificado'].map(s => link(`/verificacion?estado=${s}`, `${VST[s].name}<span class="cnt">${n(s)}</span>`, `vtab ${tab === s ? 'on' : ''}`, 'data-soft')).join('')}</div>
        <div class="vitems">${list.length ? list.map(v => vitem(v, cur)).join('') : `<div class="empty-state" style="padding:40px 16px"><div class="glyph">${ic('inbox', 18)}</div><p>No hay avances en esta bandeja.</p></div>`}</div>
      </aside>
      <section class="vdetail" id="vdetail">${cur ? detail(cur) : ''}</section>
    </div>
  </div>`;
}
function vitem(v, cur) {
  const p = P(v.pid);
  return link(`/verificacion/${v.key}?estado=${v.status}`, `<div class="vi-top"><span class="key">${v.key}</span>${picon(p, '', 11)}<span class="trunc faint">${esc(p.name)}</span><span class="sp"></span><time>${fdate(v.date).replace(/ \d{4}$/, '')}</time></div>
    <div class="vi-name">${esc(v.act.name)}</div>
    <div class="vi-meta">${av(v.by)}<span class="trunc">${esc(v.com)}</span><span class="sp"></span><span class="vi-jump">${v.from}%${ic('arrow-right', 11)}<b>${v.to}%</b></span></div>`, `vitem ${cur && cur.key === v.key ? 'on' : ''}`, 'data-soft');
}
function detail(v) {
  const p = P(v.pid);
  const by = mem(v.by);
  const { before, after } = impact(v);
  const tot = v.benef[0] + v.benef[1] + v.benef[2];
  const done = v.status === 'verificado';
  const checks = S.ui.vchecks?.[v.key] ?? (done ? CHECKS.map(() => true) : [true, true, false, false]);
  return `<div class="vd ${S.fx.tab ? 'fx-in' : ''}" data-key="${v.key}">
    <div class="vd-h"><span class="key">${v.key}</span>${pill(v.status)}<span class="sp"></span><button class="ibtn ibtn-sm" data-a="copyLink" title="Copiar enlace">${ic('link', 14)}</button></div>
    <h2 class="vd-t">${esc(v.act.name)}</h2>
    <div class="vd-sub">${link('/proyectos/' + p.key, `${picon(p, '', 11)}${esc(p.name)}`, 'olink')}<span class="faint">·</span><span class="faint">${v.period}</span></div>

    <div class="vstep">
      ${[['Registrado en campo', by.name, fdate(v.date), true], ['Revisión de evidencias', 'Coordinación', v.status === 'pendiente' ? 'en curso' : fdate(v.date), v.status !== 'pendiente'], [v.status === 'observado' ? 'Observado · espera corrección' : 'Verificado', v.status === 'verificado' ? 'Ana Quispe' : '—', v.status === 'verificado' ? fdate(v.date) : '', v.status === 'verificado']]
        .map(([t, w, d, ok], i) => `<div class="vs ${ok ? 'ok' : ''} ${i === 2 && v.status === 'observado' ? 'bad' : ''}"><span class="vs-dot">${ok ? ic('check', 11) : i + 1}</span><div><b>${t}</b><span>${w}${d ? ' · ' + d : ''}</span></div></div>`)
        .join('<span class="vs-line"></span>')}
    </div>

    ${v.status === 'observado' ? `<div class="alert danger">${ic('message-circle-warning', 15)}<span><b>Observación de Coordinación:</b> ${esc(v.obs)}</span></div>` : ''}

    <div class="vgrid">
      <div class="vcard">
        <div class="vc-h">Avance físico reportado</div>
        <div class="vjump"><span class="from">${v.from}%</span>${ic('arrow-right', 18)}<span class="to">${v.to}%</span><span class="delta">+${v.to - v.from} pp</span></div>
        <div class="vbar"><i class="b0" style="width:${v.from}%"></i><i class="b1" style="left:${v.from}%;width:${v.to - v.from}%"></i></div>
        <div class="vimp">${ic('folder-kanban', 13)}Al verificar, el proyecto pasa de <b>${Math.round(before * 100)}%</b> a <b>${Math.round(after * 100)}%</b> <span class="faint">(peso ponderado de la actividad)</span></div>
      </div>
      <div class="vcard">
        <div class="vc-h">Participantes / beneficiarios <span class="faint">${tot} personas</span></div>
        ${[['Mujeres', v.benef[0], 'var(--orange)'], ['Hombres', v.benef[1], 'var(--accent)'], ['Niñas y niños', v.benef[2], 'var(--teal)']]
          .map(([l, n, c]) => `<div class="bdrow"><span>${l}</span><span class="bdbar"><i style="width:${tot ? (n / tot) * 100 : 0}%;background:${c}"></i></span><b>${n}</b></div>`)
          .join('')}
        <div class="vc-f">${ic('file-text', 12)}Lista de asistencia firmada · ${esc(v.com)}</div>
      </div>
    </div>

    <div class="vsec"><h3>Descripción del técnico</h3><p>${esc(v.note)}</p>
      <div class="vprops"><span>${av(v.by)}${esc(by.name)} · ${by.role}</span><span>${ic('map-pin', 13)}${esc(v.com)}</span><span class="mono">${ic('locate-fixed', 13)}${v.gps[0].toFixed(3)}, ${v.gps[1].toFixed(3)}</span><span>${ic('wifi-off', 13)}Registrado sin conexión · sincronizado ${fdate(v.date)}</span></div>
    </div>

    <div class="vsec"><h3>Evidencias <span class="cnt">${v.photos} fotos · 1 acta</span></h3>
      <div class="vphotos">${Array.from({ length: v.photos }, (_, i) => `<figure class="vph">${photo(v.seed * 7 + i)}<figcaption><span class="geo">${ic('map-pin', 10)}GPS</span>${fdate(v.date).replace(/ \d{4}$/, '')}</figcaption></figure>`).join('')}
        <div class="vph doc">${ic('file-text', 20)}<span>Acta de entrega.pdf</span><small>420 KB</small></div></div>
    </div>

    <div class="vsec"><h3>Lista de verificación</h3>
      <div class="vchecks">${CHECKS.map((c, i) => `<label class="vck ${checks[i] ? 'on' : ''}"><input type="checkbox" ${checks[i] ? 'checked' : ''} ${done ? 'disabled' : ''} data-vck="${i}"><span class="box">${ic('check', 11)}</span>${c}</label>`).join('')}</div>
    </div>

    ${
      done
        ? `<div class="vfoot ok">${ic('badge-check', 16)}<span>Verificado por <b>Ana Quispe</b> · el avance ya suma al proyecto. Registrado en auditoría.</span></div>`
        : `<div class="vfoot">
      ${S.ui.vobs === v.key ? `<textarea class="textarea" id="vobs" rows="2" placeholder="¿Qué debe corregir o adjuntar el técnico? (obligatorio)"></textarea>` : ''}
      <div class="row" style="gap:8px">${S.ui.vobs === v.key ? `<button class="btn btn-ghost btn-sm" data-a="vObsCancel">Cancelar</button><span class="sp"></span><button class="btn btn-danger btn-sm" data-a="vObsSend">${ic('send', 13)}Enviar observación</button>` : `<span class="faint" style="font-size:12px">${checks.filter(Boolean).length}/${CHECKS.length} criterios revisados</span><span class="sp"></span><button class="btn btn-secondary btn-sm" data-a="vObs">${ic('message-circle-warning', 14)}Observar</button><button class="btn btn-primary btn-sm" data-a="vOk" ${checks.every(Boolean) ? '' : 'disabled title="Revisa todos los criterios"'}>${ic('badge-check', 14)}Verificar avance</button>`}</div>
    </div>`
    }
  </div>`;
}

const curKey = () => $('.vd')?.dataset.key;
const cur = () => AVANCES.find(v => v.key === curKey());
function nextAfter(v) {
  const list = AVANCES.filter(x => x.status === 'pendiente');
  return list[0];
}
Object.assign(A, {
  vOk: () => {
    const v = cur();
    const p = P(v.pid);
    v.status = 'verificado';
    v.act.p = v.to;
    p.log.unshift([ME, `verificó el avance ${v.key} de «${v.act.name}» (${v.from}% → ${v.to}%)`, '2026-12-28']);
    audit({ by: ME, kind: 'avance', key: v.key, href: `/verificacion/${v.key}?estado=verificado`, verb: 'verificó', t: `el avance de «${v.act.name}»`, diff: [['estado', 'Por verificar', 'Verificado'], ['avance de la actividad', v.from + '%', v.to + '%']], note: 'Criterios revisados 4/4' });
    const nx = nextAfter(v);
    S.fx.tab = true;
    navigate(nx ? `/verificacion/${nx.key}?estado=pendiente` : '/verificacion?estado=verificado', { soft: true });
    toast(`<b>${v.key}</b> verificado · «${esc(p.name)}» ahora va en ${Math.round(pReal(p) * 100)}%`);
  },
  vObs: () => {
    S.ui.vobs = curKey();
    render();
    $('#vobs')?.focus();
  },
  vObsCancel: () => {
    S.ui.vobs = null;
    render();
  },
  vObsSend: () => {
    const t = $('#vobs').value.trim();
    if (!t) {
      $('#vobs').classList.add('err');
      $('#vobs').focus();
      return;
    }
    const v = cur();
    v.status = 'observado';
    v.obs = t;
    S.ui.vobs = null;
    P(v.pid).log.unshift([ME, `observó el avance ${v.key}: ${t}`, '2026-12-28']);
    audit({ by: ME, kind: 'avance', key: v.key, href: `/verificacion/${v.key}?estado=observado`, verb: 'observó', t: `el avance de «${v.act.name}»`, diff: [['estado', 'Por verificar', 'Observado']], note: t });
    const nx = nextAfter(v);
    S.fx.tab = true;
    navigate(nx ? `/verificacion/${nx.key}?estado=pendiente` : '/verificacion?estado=observado', { soft: true });
    toast(`<b>${v.key}</b> devuelto a ${esc(mem(v.by).name)} con la observación`);
  },
});
document.addEventListener('change', ev => {
  const i = ev.target.dataset?.vck;
  if (i == null) return;
  const k = curKey();
  S.ui.vchecks ??= {};
  const base = S.ui.vchecks[k] ?? [true, true, false, false];
  base[+i] = ev.target.checked;
  S.ui.vchecks[k] = base;
  render();
});
