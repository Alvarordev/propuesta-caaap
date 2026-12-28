/* Modal «Nueva idea»: campos de la Nota Conceptual 5.1. Solo el nombre es obligatorio en este mockup. */
import { ME, TODAY, TYPES } from './data.js';
import { $, A, S, esc, ic, navigate, render, toast } from './core.js';
import { PRIO } from './ideas.js';

const REGIONS = ['Amazonas', 'Cusco', 'Huánuco', 'Junín', 'Loreto', 'Madre de Dios', 'Pasco', 'San Martín', 'Ucayali'];
const UNITS = ['familias', 'personas', 'comunidades', 'escuelas', 'productores', 'hectáreas'];
/* aliados de ejemplo (FICTICIOS) */
const ALLIES = ['Federación indígena regional', 'Municipalidad distrital', 'Gobierno regional', 'Centro de salud local', 'Universidad amazónica', 'Fondo Verde Andino', 'Fundación Agua Viva', 'Red de monitores comunales'];
/* campos que la idea necesita para pasar a «En evaluación» */
const NEEDED = [
  ['com', 'Comunidad u organización'],
  ['reg', 'Territorio'],
  ['problem', 'Problema o necesidad'],
  ['popN', 'Población beneficiaria'],
];

/* prioridad de las ideas de ejemplo */
const SEED_PRIO = { 'IDEA-001': 'alta', 'IDEA-002': 'alta', 'IDEA-004': 'alta', 'IDEA-008': 'media', 'IDEA-006': 'media', 'IDEA-003': 'media', 'IDEA-007': 'alta' };
S.ideas.forEach(i => (i.prio ??= SEED_PRIO[i.key] || 'media'));

const blank = () => ({ title: '', com: '', reg: '', dist: '', pueblo: '', problem: '', popN: '', popU: 'familias', goals: '', type: '', allies: [], cost: '', prio: 'media' });
const missingOf = f => NEEDED.filter(([k]) => !String(f[k] || '').trim()).map(([, n]) => n);

function meter(f) {
  const miss = missingOf(f);
  const done = NEEDED.length - miss.length;
  return `<div class="ni-meter" id="ni-meter">
    <span class="sring ${done === NEEDED.length ? 'ok' : 'acc'}" style="width:22px;height:22px"><svg width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8.5" class="trk"/><circle cx="11" cy="11" r="8.5" class="val" stroke-dasharray="${((2 * Math.PI * 8.5 * done) / NEEDED.length).toFixed(1)} 60" transform="rotate(-90 11 11)"/></svg></span>
    <span>${done === NEEDED.length ? '<b>Lista para pasar a evaluación</b>' : `<b>${done}/${NEEDED.length}</b> campos para pasar a evaluación · faltan: ${miss.join(', ')}`}</span>
  </div>`;
}

export function newIdeaModal() {
  const f = S.ui.newIdea;
  if (!f) return '';
  const fld = (label, inner, opt = {}) => `<div class="ni-f ${opt.wide ? 'wide' : ''}"><label class="label" ${opt.for ? `for="${opt.for}"` : ''}>${label}${opt.req ? ' <span class="req">*</span>' : opt.need ? ' <span class="need" title="Necesario para pasar a evaluación">●</span>' : ''}</label>${inner}${opt.hint ? `<span class="hint">${opt.hint}</span>` : ''}</div>`;
  const inp = (k, ph, type = 'text') => `<input class="input" id="ni-${k}" data-ni="${k}" type="${type}" placeholder="${ph}" value="${esc(f[k])}">`;
  return `<div class="scrim ${S.fx.modalIn ? 'enter' : ''}" data-a="closeNewIdea"></div><div class="modal-wrap"><div class="modal lg ni ${S.fx.modalIn ? 'enter' : ''}" role="dialog" aria-label="Nueva idea">
    <div class="modal-h"><span class="picon" style="--c:var(--orange)">${ic('lightbulb', 15)}</span><h2>Nueva idea</h2><span class="pstate" style="--c:var(--st-backlog)"><i></i>Entra como Registrada</span><span class="sp"></span><button class="ibtn ibtn-sm" data-a="closeNewIdea" aria-label="Cerrar">${ic('x', 16)}</button></div>
    <div class="modal-b ni-grid">
      ${fld('Nombre de la idea', `<input class="input input-lg" id="ni-name" data-ni="title" placeholder="Ej.: Piscigranjas comunitarias para seguridad alimentaria" value="${esc(f.title)}">`, { req: 1, wide: 1, for: 'ni-name' })}
      <div class="ni-sec wide">${ic('map-pin', 13)}Quién propone y dónde</div>
      ${fld('Comunidad u organización proponente', inp('com', 'Ej.: CN Nueva Esperanza'), { need: 1 })}
      ${fld('Pueblo indígena', inp('pueblo', 'Ej.: Asháninka'))}
      ${fld('Territorio', `<div class="row" style="gap:6px"><label class="selwrap grow"><select data-ni="reg" id="ni-reg"><option value="">Región…</option>${REGIONS.map(r => `<option ${f.reg === r ? 'selected' : ''}>${r}</option>`).join('')}</select>${ic('chevron-down', 12)}</label><input class="input grow" data-ni="dist" placeholder="Distrito" value="${esc(f.dist)}"></div>`, { need: 1 })}
      ${fld('Tipo de intervención', `<label class="selwrap" style="width:100%"><select data-ni="type" style="flex:1"><option value="">Seleccionar…</option>${Object.entries(TYPES)
        .map(([k, t]) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${t.name}</option>`)
        .join('')}</select>${ic('chevron-down', 12)}</label>`)}
      <div class="ni-sec wide">${ic('target', 13)}La necesidad</div>
      ${fld('Problema o necesidad', `<textarea class="textarea" data-ni="problem" rows="3" placeholder="¿Qué problema vive la comunidad? ¿Desde cuándo? ¿A quiénes afecta?">${esc(f.problem)}</textarea>`, { need: 1, wide: 1 })}
      ${fld('Población beneficiaria', `<div class="row" style="gap:6px"><input class="input" style="width:110px" data-ni="popN" type="number" min="0" placeholder="Cantidad" value="${esc(f.popN)}"><label class="selwrap grow"><select data-ni="popU">${UNITS.map(u => `<option ${f.popU === u ? 'selected' : ''}>${u}</option>`).join('')}</select>${ic('chevron-down', 12)}</label></div>`, { need: 1 })}
      ${fld('Estimación de recursos', `<div class="inwrap money"><span class="cur">S/</span><input class="input" data-ni="cost" type="number" min="0" placeholder="0" value="${esc(f.cost)}"></div>`, { hint: 'Monto referencial; el presupuesto detallado llega en la 2.ª etapa' })}
      ${fld('Objetivos preliminares', `<textarea class="textarea" data-ni="goals" rows="2" placeholder="Qué se espera lograr (no hace falta el marco lógico todavía)">${esc(f.goals)}</textarea>`, { wide: 1 })}
      <div class="ni-sec wide">${ic('handshake', 13)}Alianzas y prioridad</div>
      ${fld('Alianzas potenciales', `<div class="ni-chips">${ALLIES.map(a => `<button type="button" class="ni-chip ${f.allies.includes(a) ? 'on' : ''}" data-a="niAlly" data-v="${esc(a)}">${f.allies.includes(a) ? ic('check', 12) : ic('plus', 12)}${esc(a)}</button>`).join('')}</div>`, { wide: 1, hint: 'Del directorio de actores aliados' })}
      ${fld('Prioridad', `<div class="seg">${Object.entries(PRIO)
        .map(([k, [n, c]]) => `<button type="button" class="${f.prio === k ? 'on' : ''}" data-a="niPrio" data-v="${k}"><span style="color:${c};display:inline-flex">${ic('flag', 12)}</span>${n}</button>`)
        .join('')}</div>`, { hint: 'Prioridad propuesta; Coordinación la confirma al evaluar' })}
      ${fld('Estado', `<div class="ni-state">${ic('circle-dashed', 14)}Registrada<span class="faint">· avanza desde el tablero</span></div>`)}
    </div>
    <div class="modal-f">${meter(f)}<span class="sp"></span><button class="btn btn-ghost btn-sm" data-a="closeNewIdea">Cancelar</button><button class="btn btn-primary btn-sm" data-a="createIdea" id="ni-create" ${f.title.trim() ? '' : 'disabled'}>${ic('plus', 14)}Crear idea</button></div>
  </div></div>`;
}

Object.assign(A, {
  compose: () => {
    S.ui.newIdea = blank();
    S.fx.modalIn = true;
    S.fx.focusNew = true;
    render();
  },
  closeNewIdea: () => {
    S.ui.newIdea = null;
    render();
  },
  niAlly: el => {
    const f = S.ui.newIdea;
    const v = el.dataset.v;
    f.allies = f.allies.includes(v) ? f.allies.filter(x => x !== v) : [...f.allies, v];
    render();
  },
  niPrio: el => {
    S.ui.newIdea.prio = el.dataset.v;
    render();
  },
  createIdea: () => {
    const f = S.ui.newIdea;
    if (!f.title.trim()) {
      $('#ni-name').classList.add('is-error');
      $('#ni-name').focus();
      return;
    }
    const n = S.ideas.length + 1;
    const key = 'IDEA-' + String(n).padStart(3, '0');
    const miss = missingOf(f);
    const idea = {
      id: 'n' + n, key, title: f.title.trim(), type: f.type || null, state: 'registrada', missing: miss,
      com: f.com || 'Por definir', dist: f.dist || '—', reg: f.reg || '—', pueblo: f.pueblo || '—',
      pop: f.popN ? `${f.popN} ${f.popU}` : '', cost: f.cost ? `S/ ${Number(f.cost).toLocaleString('es-PE')}` : '',
      problem: f.problem || 'Por completar.', goals: f.goals, allies: f.allies, prio: f.prio,
      by: ME, date: TODAY, evals: [], log: [{ by: ME, t: 'registró la idea', at: TODAY, tm: new Date().toTimeString().slice(0, 5), to: 'registrada' }],
    };
    S.ideas.unshift(idea);
    S.ui.newIdea = null;
    S.fx.added = idea.id;
    if (S.route.page !== 'ideas' || S.route.q.vista) navigate('/ideas');
    else render();
    toast(`<b>${key}</b> creada en «Registrada»${miss.length ? ` · faltan ${miss.length} campos para evaluarla` : ' · lista para evaluación'}`);
  },
});

/* los campos de texto se guardan sin repintar el modal (no se pierde el foco) */
const sync = ev => {
  const k = ev.target.dataset?.ni;
  if (!k || !S.ui.newIdea) return;
  S.ui.newIdea[k] = ev.target.value;
  ev.target.classList.remove('is-error');
  $('#ni-meter').outerHTML = meter(S.ui.newIdea);
  $('#ni-create').disabled = !S.ui.newIdea.title.trim();
};
document.addEventListener('input', sync);
document.addEventListener('change', sync);
