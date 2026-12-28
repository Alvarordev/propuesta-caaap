/* Datos de campo (FICTICIOS): comunidades georreferenciadas, avances por verificar y fotos de evidencia.
   Las coordenadas son aproximadas a los distritos reales; las comunidades y personas son inventadas. */
import { S } from './core.js';
import { leaves } from './calc.js';

/* ---------- comunidades por proyecto ---------- */
// [nombre, lat, lon, mujeres, hombres, niñez, fotos]
export const SITES = {
  p1: [['CN Nueva Alianza', -11.02, -69.55, 48, 52, 61, 14], ['CN Bello Horizonte', -10.86, -69.71, 22, 25, 30, 6], ['Anexo Pacahuara', -11.12, -69.42, 11, 14, 9, 4]],
  p2: [['CN San Francisco', -10.2, -75.18, 31, 44, 0, 5], ['CN Loma Linda', -10.05, -75.26, 18, 29, 0, 3], ['CN Shiringamazú', -10.33, -75.07, 14, 21, 0, 2], ['CN Alto Iscozacín', -10.12, -75.02, 9, 16, 0, 1]],
  p3: [['CN Bena Jema', -8.25, -74.62, 64, 58, 83, 11], ['CN Nuevo Saposoa', -8.08, -74.71, 41, 39, 52, 6], ['CN Puerto Bello', -8.45, -74.4, 27, 25, 31, 4]],
  p4: [['CN Huampami', -4.47, -78.17, 12, 9, 214, 7], ['CN Mamayaque', -4.3, -78.08, 8, 7, 131, 4], ['CN Wawas', -4.6, -78.27, 6, 5, 96, 3]],
  p5: [['CN Unini', -10.65, -73.9, 0, 0, 0, 0], ['CN Shahuaya', -10.8, -73.69, 0, 0, 0, 0]],
  p6: [['CN Mantaro Chico', -12.52, -73.83, 0, 0, 0, 0]],
  p7: [['CN Wawaim', -4.38, -78.33, 0, 0, 0, 0]],
};
export const REGION_C = { Amazonas: [-5.2, -78.0], Cusco: [-12.4, -72.8], Junín: [-11.3, -74.5], Loreto: [-3.9, -73.4], 'Madre de Dios': [-12.0, -70.6], Pasco: [-10.5, -75.4], 'San Martín': [-6.6, -76.5], Ucayali: [-9.2, -73.9], Huánuco: [-9.6, -76.1] };

/* ---------- fotos de evidencia (ilustración SVG generada; en el sistema real serían las fotos subidas) ---------- */
const PAL = [
  ['#cfe3ee', '#9cc9a9', '#5e9c6e', '#2f6b47'],
  ['#f1dcc0', '#b9cf8d', '#7aa45a', '#3f6e3a'],
  ['#d8e6f3', '#a9c7b8', '#6c9b86', '#355f52'],
  ['#efe3cf', '#c8b98a', '#8f9a5c', '#4f6a3c'],
];
export function photo(seed, cls = '') {
  let x = seed * 9301 + 49297;
  const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const [sky, h1, h2, h3] = PAL[seed % PAL.length];
  const hill = (y, amp, c) => {
    const p = Array.from({ length: 6 }, (_, i) => `${i * 64},${y + (r() - 0.5) * amp}`).join(' L');
    return `<path d="M0,${y} L${p} L320,${y} L320,200 L0,200Z" fill="${c}"/>`;
  };
  const trees = Array.from({ length: 5 + (seed % 5) }, () => {
    const tx = r() * 320, ty = 120 + r() * 50, s = 8 + r() * 12;
    return `<path d="M${tx},${ty - s * 2} L${tx + s * 0.7},${ty} L${tx - s * 0.7},${ty}Z" fill="${h3}" opacity=".85"/>`;
  }).join('');
  return `<svg class="photo ${cls}" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="320" height="200" fill="url(#sk${seed})"/><circle cx="${60 + r() * 200}" cy="${30 + r() * 20}" r="14" fill="#fff" opacity=".7"/>${hill(95, 40, h1)}${hill(125, 36, h2)}${trees}${hill(165, 20, h3)}</svg>`;
}

/* ---------- avances registrados en campo ---------- */
const P = id => S.projects.find(p => p.id === id);
const act = (pid, name) => leaves(P(pid).acts).find(a => a.name === name);
// estado: pendiente (espera coordinación) · observado · verificado
const RAW = [
  ['AV-0148', 'p1', 'Plantación campaña 1 · 60 ha', 'm6', '2026-12-22', 75, 82, 'CN Nueva Alianza', [14, 16, 0], 'Se plantaron 4.2 ha adicionales en las parcelas P7 y P8 con 3 800 plantones de shihuahuaco, tornillo y castaña. Participaron 30 comuneros en dos faenas.', 4, 'pendiente', [-11.031, -69.548]],
  ['AV-0147', 'p3', 'Instalación en 80 viviendas', 'm6', '2026-12-20', 65, 72, 'CN Bena Jema', [6, 6, 9], 'Instalación de 6 sistemas de captación (tanque de 1 100 L, canaletas y filtro) en viviendas del sector Alto. Cada familia firmó el acta de entrega.', 3, 'pendiente', [-8.252, -74.618]],
  ['AV-0146', 'p2', 'Módulo 2 · Vigilancia y GPS', 'm5', '2026-12-19', 60, 75, 'CN Loma Linda', [3, 12, 0], 'Sesiones prácticas del módulo 2: uso de GPS, registro de alertas y patrullaje. Asistieron 15 participantes de 3 comunidades.', 2, 'pendiente', [-10.052, -75.261]],
  ['AV-0145', 'p4', 'Validación con sabios y sabias', 'm5', '2026-12-17', 85, 92, 'CN Huampami', [4, 3, 0], 'Sesión de validación de las cartillas 5 y 6 con sabios awajún. Se corrigieron 14 términos y 3 ilustraciones.', 2, 'pendiente', [-4.468, -78.171]],
  ['AV-0144', 'p1', 'Monitoreo de supervivencia', 'm2', '2026-12-15', 40, 48, 'CN Bello Horizonte', [2, 4, 0], 'Conteo de supervivencia en 3 parcelas testigo: 76 % de plantones vivos a 5 meses.', 2, 'observado', [-10.861, -69.712], 'Falta adjuntar la planilla de conteo por parcela.'],
  ['AV-0143', 'p3', 'Capacitación a juntas de agua', 'm3', '2026-12-14', 60, 70, 'CN Bena Jema', [5, 4, 0], 'Capacitación en cloración y mantenimiento a la JASS de Bena Jema.', 3, 'verificado', [-8.249, -74.623]],
  ['AV-0142', 'p1', 'Producción de plantones', 'm4', '2026-12-12', 62, 70, 'CN Nueva Alianza', [6, 5, 0], 'El vivero alcanzó 41 000 plantones en bolsa. Se registró la germinación de los lotes 9 a 12.', 4, 'verificado', [-11.018, -69.551]],
  ['AV-0141', 'p2', 'Adquisición de equipos', 'm4', '2026-12-09', 30, 50, 'CN San Francisco', [0, 8, 0], 'Entrega de radios VHF y paneles solares al puesto de control del río Palcazú.', 5, 'verificado', [-10.203, -75.179]],
];
export const AVANCES = RAW.map(([key, pid, aname, by, date, from, to, com, benef, note, photos, status, gps, obs]) => ({
  key, pid, act: act(pid, aname), by, date, from, to, com, benef, note, photos, status, gps, obs,
  period: 'T4 2026', seed: parseInt(key.slice(3), 10),
}));
/* los avances pendientes todavía no suman: la hoja muestra el último valor verificado */
AVANCES.forEach(v => {
  if (v.status !== 'verificado' && v.act) v.act.p = v.from;
});
export const pendingCount = () => AVANCES.filter(v => v.status === 'pendiente').length;
