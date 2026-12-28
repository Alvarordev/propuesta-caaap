/* Mapa de intervención: comunidades por proyecto, capa de ideas, indicadores por zona y galería georreferenciada. */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { A, S, esc, fdate, ic, link, navigate, picon, render } from './core.js';
import { AVANCES, REGION_C, SITES, photo } from './field.js';
import { indPct, indTone, pReal } from './calc.js';

const go = url => {
  S.fx.tab = true;
  navigate(url, { soft: true });
};

const nf = n => Number(n).toLocaleString('es-PE');
const P = id => S.projects.find(p => p.id === id);
const allSites = () =>
  Object.entries(SITES).flatMap(([pid, list]) => list.map(([name, lat, lon, m, h, n, ph], i) => ({ id: `${pid}-${i}`, pid, name, lat, lon, benef: [m, h, n], tot: m + h + n, photos: ph })));

function filtered() {
  const q = S.route.q;
  return allSites().filter(s => {
    const p = P(s.pid);
    if (q.proyecto && p.key !== q.proyecto) return false;
    if (q.estado === 'ejecucion' && !['ejecucion', 'cierre'].includes(p.status)) return false;
    return true;
  });
}
function qurl(patch) {
  const u = new URL(location.href);
  Object.entries(patch).forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
  return u.pathname + u.search;
}

export function pageMap() {
  const q = S.route.q;
  const sites = filtered();
  const sel = allSites().find(s => s.id === q.sitio);
  return `<div class="mpage">
    <div class="mbar">
      <h1>Mapa de intervención</h1>
      <label class="selwrap">${ic('folder-kanban', 13)}<select data-mq="proyecto"><option value="">Todos los proyectos</option>${S.projects.filter(p => SITES[p.id]).map(p => `<option value="${p.key}" ${q.proyecto === p.key ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>${ic('chevron-down', 12)}</label>
      <div class="seg">${link(qurl({ estado: '' }), 'Todos', !q.estado ? 'on' : '', 'data-soft')}${link(qurl({ estado: 'ejecucion' }), 'En ejecución', q.estado === 'ejecucion' ? 'on' : '', 'data-soft')}</div>
      ${link(qurl({ ideas: q.ideas ? '' : '1' }), `${ic(q.ideas ? 'eye' : 'eye-off', 13)}Ideas en cartera`, `btn btn-sm ${q.ideas ? 'btn-secondary on-ideas' : 'btn-ghost'}`, 'data-soft')}
      <span class="sp"></span>
      <span class="faint mcount">${sites.length} comunidades · ${nf(sites.reduce((s, x) => s + x.tot, 0))} personas</span>
    </div>
    <div class="msplit">
      <div class="mwrap"><div id="map-slot"></div>
        <div class="mlegend"><b>Tamaño</b> = personas alcanzadas<br>${S.projects.filter(p => SITES[p.id] && (!q.proyecto || p.key === q.proyecto)).map(p => `<span><i style="background:${p.c}"></i><em class="trunc">${esc(p.name)}</em></span>`).join('')}${q.ideas ? `<span><i class="idea"></i>Idea en cartera</span>` : ''}</div>
      </div>
      <aside class="mpanel ${S.fx.tab ? 'fx-in' : ''}">${sel ? siteCard(sel) : overview(sites)}</aside>
    </div>
    ${lightbox()}
  </div>`;
}

function overview(sites) {
  const byP = {};
  sites.forEach(s => ((byP[s.pid] ??= []).push(s)));
  const top = sites.slice().sort((a, b) => b.tot - a.tot).slice(0, 6);
  const max = top[0]?.tot || 1;
  return `<div class="mp-h"><h2>Resumen territorial</h2><p>Haz clic en una comunidad del mapa para ver sus indicadores y evidencias.</p></div>
  <div class="mp-sec"><h3>Proyectos en el mapa</h3>${Object.entries(byP)
    .map(([pid, l]) => {
      const p = P(pid);
      return `<a class="mp-p" href="${qurl({ proyecto: p.key })}" data-link data-soft>${picon(p, '', 12)}<span class="grow"><b class="trunc">${esc(p.name)}</b><small>${esc(p.terr)} · ${l.length} comunidades</small></span><span class="mp-pv">${Math.round(pReal(p) * 100)}%</span></a>`;
    })
    .join('')}</div>
  <div class="mp-sec"><h3>Comunidades con más personas alcanzadas</h3>${top
    .map(s => `<a class="mp-r" href="${qurl({ sitio: s.id })}" data-link data-soft><span class="trunc">${esc(s.name)}</span><span class="mp-bar"><i style="width:${(s.tot / max) * 100}%;background:${P(s.pid).c}"></i></span><b>${nf(s.tot)}</b></a>`)
    .join('')}</div>`;
}

function siteCard(s) {
  const p = P(s.pid);
  const avs = AVANCES.filter(v => v.com === s.name);
  const t = s.tot || 1;
  return `<div class="mp-h">
    ${link(qurl({ sitio: '' }), `${ic('arrow-left', 13)}Resumen`, 'mp-back', 'data-soft')}
    <h2>${esc(s.name)}</h2>
    <p class="mp-loc">${ic('map-pin', 12)}${esc(p.terr)} · pueblo ${esc(p.pueblo)} <span class="mono">${s.lat.toFixed(2)}, ${s.lon.toFixed(2)}</span></p>
    ${link('/proyectos/' + p.key, `${picon(p, '', 11)}<span class="trunc">${esc(p.name)}</span>${ic('arrow-up-right', 12)}`, 'mp-proj')}
  </div>
  <div class="mp-sec"><h3>Personas alcanzadas <span>${nf(s.tot)}</span></h3>
    ${s.tot ? [['Mujeres', s.benef[0], '#ea7a26'], ['Hombres', s.benef[1], '#2f6fe4'], ['Niñas y niños', s.benef[2], '#1f9d8a']].map(([l, n, c]) => `<div class="bdrow"><span>${l}</span><span class="bdbar"><i style="width:${(n / t) * 100}%;background:${c}"></i></span><b>${n}</b></div>`).join('') : `<p class="faint" style="font-size:12px;margin:0">El proyecto aún no inicia en esta comunidad.</p>`}
  </div>
  <div class="mp-sec"><h3>Indicadores del proyecto</h3>${p.inds
    .map(i => {
      const v = indPct(i);
      return `<div class="mp-i"><span class="trunc">${esc(i.name)}</span><span class="prog ${indTone(v)}"><i style="--p:${Math.max(0, Math.min(1, v))}"></i></span><b>${Math.round(v * 100)}%</b></div>`;
    })
    .join('')}</div>
  ${avs.length ? `<div class="mp-sec"><h3>Avances registrados aquí</h3>${avs.map(v => link(`/verificacion/${v.key}?estado=${v.status}`, `<span class="key">${v.key}</span><span class="trunc grow">${esc(v.act.name)}</span><span class="faint">${v.from}→${v.to}%</span>`, 'mp-av')).join('')}</div>` : ''}
  <div class="mp-sec"><h3>Galería georreferenciada <span>${s.photos} ${s.photos === 1 ? 'foto' : 'fotos'}</span></h3>
    ${s.photos ? `<div class="mgal">${Array.from({ length: Math.min(s.photos, 9) }, (_, i) => `<button class="mph" data-a="lbOpen" data-s="${s.id}" data-i="${i}">${photo(hash(s.id) + i)}</button>`).join('')}</div>${s.photos > 9 ? `<p class="faint" style="font-size:11.5px;margin:6px 0 0">+${s.photos - 9} fotos más en el proyecto</p>` : ''}` : `<p class="faint" style="font-size:12px;margin:0">Sin fotos todavía.</p>`}
  </div>`;
}
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7);
const CAPS = ['Faena comunal de plantación', 'Asamblea de la comunidad', 'Entrega de materiales', 'Taller con lideresas', 'Monitoreo en parcela', 'Instalación del sistema', 'Jornada de capacitación', 'Recorrido de vigilancia', 'Sesión con sabios'];
function lightbox() {
  const lb = S.ui.lb;
  if (!lb) return '';
  const s = allSites().find(x => x.id === lb.s);
  const n = Math.min(s.photos, 9);
  return `<div class="lb" data-a="lbClose"><figure class="lb-f" onclick="event.stopPropagation()">${photo(hash(s.id) + lb.i, 'big')}
    <figcaption><b>${CAPS[(hash(s.id) + lb.i) % CAPS.length]}</b><span>${esc(s.name)} · ${s.lat.toFixed(3)}, ${s.lon.toFixed(3)} · ${fdate('2026-12-' + String(10 + lb.i).padStart(2, '0'))} · ${lb.i + 1}/${n}</span></figcaption>
    <button class="lb-x ibtn" data-a="lbClose">${ic('x', 18)}</button>
    <button class="lb-n prev ibtn" data-a="lbStep" data-d="-1">${ic('chevron-left', 20)}</button><button class="lb-n next ibtn" data-a="lbStep" data-d="1">${ic('chevron-right', 20)}</button></figure></div>`;
}

/* ---------- Leaflet: un único mapa que se reubica entre renders ---------- */
let map, mapEl, layer;
export function afterMap(first) {
  const slot = document.getElementById('map-slot');
  if (!slot) return;
  if (!map) {
    mapEl = document.createElement('div');
    mapEl.id = 'map';
    slot.replaceWith(mapEl);
    map = L.map(mapEl, { zoomControl: false, attributionControl: true, minZoom: 5, maxBounds: [[-21, -86], [2, -64]] });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Base: Esri, HERE, Garmin, © OpenStreetMap',
      maxZoom: 14,
    }).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 14, pane: 'shadowPane' }).addTo(map);
    map.fitBounds([[-18.3, -81.3], [-0.1, -68.7]]);
    layer = L.layerGroup().addTo(map);
  } else {
    slot.replaceWith(mapEl);
    map.invalidateSize();
  }
  draw(first);
}
export function destroyMap() {}
function draw(first) {
  layer.clearLayers();
  const q = S.route.q;
  const sites = filtered();
  if (q.ideas) {
    S.ideas
      .filter(i => ['registrada', 'evaluacion', 'priorizada', 'formulacion'].includes(i.state) && REGION_C[i.reg])
      .forEach((i, k) => {
        const [la, lo] = REGION_C[i.reg];
        const m = L.marker([la + Math.sin(k * 2.1) * 0.5, lo + Math.cos(k * 1.7) * 0.5], {
          icon: L.divIcon({ className: '', html: `<span class="mk-idea ${i.state === 'priorizada' ? 'hot' : ''}"></span>`, iconSize: [14, 14] }),
        });
        m.bindTooltip(`<b>${i.key}</b> · ${esc(i.title)}<br><span>${esc(i.reg)} · ${i.state}</span>`, { direction: 'top', className: 'mtip' });
        m.on('click', () => go(`/ideas/${i.key}`));
        m.addTo(layer);
      });
  }
  sites.forEach((s, k) => {
    const p = P(s.pid);
    const size = Math.round(14 + Math.sqrt(s.tot) * 1.6);
    const on = q.sitio === s.id;
    const m = L.marker([s.lat, s.lon], {
      icon: L.divIcon({ className: '', html: `<span class="mk ${on ? 'on' : ''} ${s.tot ? '' : 'zero'}" style="--c:${p.c};--s:${size}px;animation-delay:${k * 30}ms"></span>`, iconSize: [size, size] }),
      zIndexOffset: on ? 1000 : 0,
    });
    m.bindTooltip(`<b>${esc(s.name)}</b><br>${esc(p.name)}<br><span>${nf(s.tot)} personas · ${s.photos} fotos</span>`, { direction: 'top', offset: [0, -size / 2], className: 'mtip' });
    m.on('click', () => go(qurl({ sitio: s.id })));
    m.addTo(layer);
  });
  const sel = sites.find(s => s.id === q.sitio);
  if (sel) map.flyTo([sel.lat, sel.lon], Math.max(map.getZoom(), 9), { duration: 0.8 });
  else if (q.proyecto && sites.length) map.flyToBounds(L.latLngBounds(sites.map(s => [s.lat, s.lon])).pad(0.6), { maxZoom: 9, duration: 0.8 });
  else if (!first) map.flyToBounds([[-18.3, -81.3], [-0.1, -68.7]], { duration: 0.8 });
}

Object.assign(A, {
  lbOpen: el => {
    S.ui.lb = { s: el.dataset.s, i: +el.dataset.i };
    render();
  },
  lbClose: () => {
    S.ui.lb = null;
    render();
  },
  lbStep: el => {
    const s = allSites().find(x => x.id === S.ui.lb.s);
    const n = Math.min(s.photos, 9);
    S.ui.lb.i = (S.ui.lb.i + +el.dataset.d + n) % n;
    render();
  },
});
document.addEventListener('change', ev => {
  const k = ev.target.dataset?.mq;
  if (!k) return;
  S.fx.tab = true;
  go(qurl({ [k]: ev.target.value, sitio: '' }));
});
