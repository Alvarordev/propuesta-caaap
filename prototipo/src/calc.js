/* Cálculos del MRV (Requerimientos 3.3 y 4.2): avance ponderado, avance programado, índice y semáforos. */
import { TODAY } from './data.js';
import { diffD } from './core.js';

const clamp = v => Math.max(0, Math.min(1, v));

/* avance real: hojas = % verificado; padres = promedio ponderado de sus hijas */
export function real(a) {
  if (!a.kids?.length) return (a.p ?? 0) / 100;
  const W = a.kids.reduce((s, k) => s + k.w, 0);
  return a.kids.reduce((s, k) => s + k.w * real(k), 0) / W;
}
/* avance programado: lineal entre inicio y fin, ponderado igual que el real */
export function expected(a) {
  if (!a.kids?.length) return clamp((diffD(TODAY, a.start) + 1) / (diffD(a.end, a.start) + 1));
  const W = a.kids.reduce((s, k) => s + k.w, 0);
  return a.kids.reduce((s, k) => s + k.w * expected(k), 0) / W;
}
const rootOf = p => ({ kids: p.acts });
export const pReal = p => (p.acts.length ? real(rootOf(p)) : 0);
export const pExpected = p => (p.acts.length ? expected(rootOf(p)) : 0);
/* índice de cumplimiento del cronograma = real / programado */
export function pIndex(p) {
  const e = pExpected(p);
  return e < 0.02 ? null : pReal(p) / e;
}
export const health = idx => (idx == null ? 'none' : idx >= 0.9 ? 'ok' : idx >= 0.7 ? 'mid' : 'low');
export const HEALTH = { ok: 'En plazo', mid: 'Atención', low: 'En riesgo', none: 'Sin iniciar' };

export function actState(a) {
  const r = real(a);
  if (r >= 0.999) return 'done';
  if (a.end < TODAY) return 'late';
  if (a.start <= TODAY) return 'run';
  return 'plan';
}
export const ASTATE = {
  done: { name: 'Completada', c: 'var(--green)' },
  late: { name: 'Retrasada', c: 'var(--red)' },
  run: { name: 'En ejecución', c: 'var(--accent)' },
  plan: { name: 'Programada', c: 'var(--text-4)' },
};
export function leaves(acts) {
  return acts.flatMap(a => (a.kids?.length ? leaves(a.kids) : [a]));
}
export const evCount = p => leaves(p.acts).reduce((s, a) => s + (a.ev || 0), 0);

/* % de cumplimiento de un indicador = (valor − línea base) / (meta − línea base) */
export const indPct = i => (i.meta === i.lb ? 0 : (i.val - i.lb) / (i.meta - i.lb));
export const indTone = v => (v >= 0.9 ? 'ok' : v >= 0.6 ? 'mid' : 'low');
