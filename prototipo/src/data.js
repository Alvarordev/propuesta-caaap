/* Datos de ejemplo del prototipo. Personas, comunidades e ideas son FICTICIAS.
   Los distritos y regiones son reales solo como referencia geográfica. */

export const MEMBERS = {
  m1: { name: 'Ana Quispe', role: 'Coordinación', c: '#4b5bd6' },
  m2: { name: 'Carlos Mendoza', role: 'Coordinación', c: '#1e8580' },
  m3: { name: 'Rosa Shuña', role: 'Técnica', c: '#bc4270' },
  m4: { name: 'Luis Huamán', role: 'Técnico', c: '#c0612b' },
  m5: { name: 'Edith Cumapa', role: 'Técnica', c: '#7652c2' },
  m6: { name: 'Jorge Saavedra', role: 'Técnico', c: '#25754b' },
};
export const ME = 'm1';

/* Estados del banco de ideas (Nota Conceptual, 5.1). `open` = vista "En curso"; el resto vive en "Cerradas". */
export const STATES = [
  { id: 'registrada', name: 'Registrada', c: 'var(--st-backlog)', open: true, hint: 'Ideas recién propuestas' },
  { id: 'evaluacion', name: 'En evaluación', c: 'var(--amber)', open: true, hint: 'Se califican con los criterios' },
  { id: 'priorizada', name: 'Priorizada', c: 'var(--orange)', open: true, hint: 'Superaron el umbral' },
  { id: 'formulacion', name: 'En formulación', c: 'var(--blue)', open: true, hint: 'Borrador de proyecto en curso' },
  { id: 'convertida', name: 'Convertida en proyecto', c: 'var(--green)', open: true, hint: 'Ya son proyectos' },
  { id: 'archivada', name: 'Archivada', c: 'var(--gray)', open: false, hint: 'En pausa, se pueden reactivar' },
  { id: 'rechazada', name: 'Rechazada', c: 'var(--red)', open: false, hint: 'Con motivo registrado' },
];
export const ORDER = ['registrada', 'evaluacion', 'priorizada', 'formulacion', 'convertida'];

/* Criterios de priorización: pesos editables por Coordinación (propuesta, 2.4). */
export const CRITERIA = [
  { id: 'alin', name: 'Alineación estratégica CAAAP', w: 25 },
  { id: 'urg', name: 'Urgencia del problema', w: 20 },
  { id: 'pob', name: 'Población beneficiaria', w: 15 },
  { id: 'via', name: 'Viabilidad técnica y territorial', w: 15 },
  { id: 'com', name: 'Respaldo comunitario', w: 15 },
  { id: 'fin', name: 'Probabilidad de financiamiento', w: 10 },
];
export const THRESHOLD = 70;
export const MIN_EVALS = 2;

export const FORMULATION = ['Marco lógico', 'Indicadores con línea base y meta', 'Cronograma de actividades', 'Responsables asignados', 'Territorios y comunidades', 'Financiador o "por financiar"'];

export const TYPES = {
  alim: { name: 'Seguridad alimentaria', c: '#25754b' },
  gob: { name: 'Gobernanza territorial', c: '#7652c2' },
  edu: { name: 'Educación intercultural', c: '#3570c4' },
  sal: { name: 'Salud comunitaria', c: '#bc4270' },
  bos: { name: 'Bosques y clima', c: '#1e8580' },
  eco: { name: 'Economía indígena', c: '#c0612b' },
  agua: { name: 'Agua y saneamiento', c: '#2f8fc4' },
  der: { name: 'Derechos y mujeres', c: '#8f5e0e' },
};

/* e(): evaluación rápida — 6 notas de 1 a 5 en el orden de CRITERIA */
const e = (by, ...n) => ({ by, s: Object.fromEntries(CRITERIA.map((c, i) => [c.id, n[i]])) });

export const IDEAS = [
  {
    id: 'i1', key: 'IDEA-001', title: 'Piscigranjas comunitarias para seguridad alimentaria', type: 'alim', state: 'priorizada',
    com: 'CN Nueva Esperanza', dist: 'Río Tambo', reg: 'Junín', pueblo: 'Asháninka', pop: '85 familias', cost: 'S/ 180 000',
    by: 'm4', date: '2026-10-02', problem: 'Disminución de la pesca en el río por sedimentación; las familias reportan menos proteína en la dieta infantil.',
    evals: [e('m1', 5, 4, 4, 4, 5, 4), e('m2', 4, 5, 4, 3, 5, 3), e('m5', 4, 4, 4, 4, 4, 4)],
  },
  {
    id: 'i2', key: 'IDEA-002', title: 'Georreferenciación de linderos comunales', type: 'gob', state: 'formulacion',
    com: 'CN Alto Kusu', dist: 'Cenepa', reg: 'Amazonas', pueblo: 'Awajún', pop: '420 personas', cost: 'S/ 95 000',
    by: 'm6', date: '2026-08-14', problem: 'Conflictos de linderos con colonos; la comunidad no cuenta con planos actualizados para su defensa legal.',
    evals: [e('m1', 5, 5, 3, 4, 5, 4), e('m2', 5, 4, 3, 4, 5, 4)], form: [0, 1, 2, 4], draft: 'PRY-B-007',
  },
  {
    id: 'i3', key: 'IDEA-003', title: 'Escuela de liderazgo para mujeres indígenas', type: 'der', state: 'evaluacion',
    com: 'Federación de comunidades del Bajo Urubamba', dist: 'Raymondi', reg: 'Ucayali', pueblo: 'Asháninka · Yine', pop: '60 lideresas', cost: 'S/ 120 000',
    by: 'm3', date: '2026-11-05', problem: 'Baja participación de mujeres en juntas directivas y espacios de decisión comunal.',
    evals: [e('m1', 5, 4, 3, 4, 4, 3), e('m2', 4, 3, 3, 4, 4, 3)],
  },
  {
    id: 'i4', key: 'IDEA-004', title: 'Botiquines comunales y promotores de salud', type: 'sal', state: 'evaluacion',
    com: 'CN Puerto Bello', dist: 'Purús', reg: 'Ucayali', pueblo: 'Cashinahua', pop: '310 personas', cost: 'S/ 70 000',
    by: 'm5', date: '2026-11-12', problem: 'La posta más cercana está a dos días por río; no hay medicamentos básicos en la comunidad.',
    evals: [e('m2', 3, 5, 3, 2, 4, 2), e('m1', 3, 4, 3, 2, 3, 3)],
  },
  {
    id: 'i5', key: 'IDEA-005', title: 'Vigilancia comunitaria del bosque con drones', type: 'bos', state: 'registrada',
    com: 'CN Alto Shimaa', dist: 'Echarati', reg: 'Cusco', pueblo: 'Matsigenka', pop: '9 comunidades', cost: 'S/ 140 000',
    by: 'm6', date: '2026-12-10', problem: 'Ingreso de tala ilegal en zonas alejadas que los monitores no alcanzan a recorrer a pie.', evals: [],
  },
  {
    id: 'i6', key: 'IDEA-006', title: 'Cadena de valor de cacao nativo', type: 'eco', state: 'priorizada',
    com: 'CN Nuevo Progreso', dist: 'Awajún', reg: 'San Martín', pueblo: 'Awajún', pop: '48 productores', cost: 'S/ 210 000',
    by: 'm4', date: '2026-09-20', problem: 'El cacao se vende en baba a intermediarios a precios bajos; no hay fermentado ni secado comunal.',
    evals: [e('m1', 4, 4, 3, 4, 4, 5), e('m2', 4, 3, 4, 4, 4, 4)],
  },
  {
    id: 'i7', key: 'IDEA-007', title: 'Captación de agua de lluvia en viviendas', type: 'agua', state: 'registrada', missing: ['Población beneficiaria', 'Estimación de recursos'],
    com: 'CN Bena Jema', dist: 'Callería', reg: 'Ucayali', pueblo: 'Shipibo-Konibo', pop: '', cost: '',
    by: 'm3', date: '2026-12-18', problem: 'El agua del río está contaminada en época seca y las familias no tienen dónde almacenar agua limpia.', evals: [],
  },
  {
    id: 'i8', key: 'IDEA-008', title: 'Materiales educativos en lengua wampis', type: 'edu', state: 'evaluacion',
    com: 'CN Soledad', dist: 'Río Santiago', reg: 'Amazonas', pueblo: 'Wampis', pop: '14 escuelas', cost: 'S/ 85 000',
    by: 'm5', date: '2026-10-28', problem: 'Las escuelas bilingües no tienen textos en lengua originaria para los primeros grados.',
    evals: [e('m1', 5, 4, 4, 4, 5, 4), e('m2', 4, 4, 4, 4, 5, 4), e('m3', 5, 4, 4, 3, 4, 4)],
  },
  {
    id: 'i9', key: 'IDEA-009', title: 'Huertos escolares y alimentación saludable', type: 'alim', state: 'registrada',
    com: 'CN Santa Clara del Napo', dist: 'Napo', reg: 'Loreto', pueblo: 'Kichwa', pop: '6 escuelas', cost: 'S/ 60 000',
    by: 'm4', date: '2026-12-02', problem: 'Alta anemia infantil reportada por el centro de salud del distrito.', evals: [],
  },
  {
    id: 'i10', key: 'IDEA-010', title: 'Radio comunitaria intercultural', type: 'edu', state: 'formulacion',
    com: 'Organización indígena del VRAE', dist: 'Pichari', reg: 'Cusco', pueblo: 'Asháninka', pop: '22 comunidades', cost: 'S/ 150 000',
    by: 'm3', date: '2026-07-30', problem: 'Las comunidades no reciben información en su lengua sobre salud, derechos y alertas.',
    evals: [e('m1', 4, 4, 5, 4, 4, 4), e('m2', 4, 4, 5, 4, 4, 3)], form: [0, 1, 2, 3, 4, 5], draft: 'PRY-B-005',
  },
  {
    id: 'i11', key: 'IDEA-011', title: 'Reforestación con especies nativas', type: 'bos', state: 'convertida',
    com: 'CN Nueva Alianza', dist: 'Tahuamanu', reg: 'Madre de Dios', pueblo: 'Ese Eja', pop: '120 ha', cost: 'S/ 260 000',
    by: 'm6', date: '2026-03-11', problem: 'Áreas degradadas por minería y quema.', evals: [e('m1', 5, 4, 4, 4, 4, 5), e('m2', 5, 4, 4, 4, 4, 4)], project: 'PRY-2026-014',
  },
  {
    id: 'i12', key: 'IDEA-012', title: 'Fortalecimiento de rondas indígenas', type: 'gob', state: 'convertida',
    com: 'CN San Francisco', dist: 'Palcazú', reg: 'Pasco', pueblo: 'Yanesha', pop: '11 comunidades', cost: 'S/ 110 000',
    by: 'm4', date: '2026-02-04', problem: 'Aumento de invasiones y débil organización de la vigilancia comunal.', evals: [e('m1', 5, 5, 4, 4, 5, 3), e('m2', 4, 5, 4, 4, 5, 3)], project: 'PRY-2026-011',
  },
  {
    id: 'i13', key: 'IDEA-013', title: 'Turismo vivencial comunitario', type: 'eco', state: 'archivada', reason: 'Sin financiador en la convocatoria 2026. Retomar en 2027.',
    com: 'CN Chirikyacu', dist: 'Lamas', reg: 'San Martín', pueblo: 'Kichwa', pop: '30 familias', cost: 'S/ 90 000',
    by: 'm4', date: '2026-05-19', problem: 'Búsqueda de ingresos alternativos.', evals: [e('m1', 3, 3, 3, 4, 4, 2), e('m2', 3, 2, 3, 4, 4, 2)],
  },
  {
    id: 'i14', key: 'IDEA-014', title: 'Planta de procesamiento de aguaje', type: 'eco', state: 'rechazada', reason: 'Sin acuerdo de asamblea comunal; duplicaba una iniciativa del gobierno regional.',
    com: 'CN Nueva Vida', dist: 'Nauta', reg: 'Loreto', pueblo: 'Kukama', pop: '40 familias', cost: 'S/ 300 000',
    by: 'm5', date: '2026-06-02', problem: 'Pérdida del fruto por falta de transformación.', evals: [e('m1', 3, 2, 3, 2, 1, 3), e('m2', 2, 2, 3, 2, 1, 3)],
  },
  {
    id: 'i15', key: 'IDEA-015', title: 'Telemedicina con postas rurales', type: 'sal', state: 'rechazada', reason: 'Fuera del alcance institucional; se derivó a un aliado del sector salud.',
    com: 'CN Puerto Alegría', dist: 'Barranca', reg: 'Loreto', pueblo: 'Achuar', pop: '500 personas', cost: 'S/ 380 000',
    by: 'm3', date: '2026-04-21', problem: 'Diagnósticos tardíos por distancia a hospitales.', evals: [e('m1', 2, 5, 4, 1, 3, 2), e('m2', 2, 4, 4, 1, 3, 2)],
  },
  {
    id: 'i16', key: 'IDEA-016', title: 'Ferias de semillas nativas', type: 'alim', state: 'archivada', reason: 'Se integró como actividad dentro de PRY-2026-009.',
    com: 'CN Unión Alto Sanibeni', dist: 'Pangoa', reg: 'Junín', pueblo: 'Nomatsiguenga', pop: '15 comunidades', cost: 'S/ 40 000',
    by: 'm6', date: '2026-05-07', problem: 'Pérdida de variedades tradicionales de yuca y maíz.', evals: [],
  },
  {
    id: 'i17', key: 'IDEA-017', title: 'Censo comunal participativo', type: 'gob', state: 'registrada',
    com: 'CN Puerto Nuevo', dist: 'Iparía', reg: 'Ucayali', pueblo: 'Shipibo-Konibo', pop: '1 comunidad', cost: 'S/ 25 000',
    by: 'm5', date: '2026-12-21', problem: 'La comunidad no tiene un padrón actualizado para gestionar servicios y programas.', evals: [],
  },
  {
    id: 'i18', key: 'IDEA-018', title: 'Biohuertos con abonos orgánicos', type: 'alim', state: 'evaluacion',
    com: 'CN Marankiari', dist: 'Perené', reg: 'Junín', pueblo: 'Asháninka', pop: '55 familias', cost: 'S/ 48 000',
    by: 'm4', date: '2026-12-01', problem: 'Suelos empobrecidos y dependencia de productos comprados en la ciudad.',
    evals: [e('m3', 4, 3, 3, 5, 4, 3)],
  },
];

/* ======================= PROYECTOS ======================= */
export const TODAY = '2026-12-28';

/* Ciclo de vida del proyecto (Requerimientos 3.1) */
export const PSTATES = {
  formulacion: { name: 'En formulación', c: '#8592a8' },
  revision: { name: 'En revisión', c: '#d08a1c' },
  aprobado: { name: 'Aprobado', c: '#0f9bd7' },
  ejecucion: { name: 'En ejecución', c: '#2f6fe4' },
  cierre: { name: 'En cierre', c: '#ea7a26' },
  cerrado: { name: 'Cerrado', c: '#1f9d5c' },
};

/* Financiadores y aliados: nombres FICTICIOS */
export const FUNDERS = {
  f1: 'Fondo Verde Andino',
  f2: 'Cooperación Nórdica para los Bosques',
  f3: 'Fundación Agua Viva',
  f4: 'Programa Educa Amazonía',
  f5: 'Iniciativa Mujeres del Sur',
  f6: 'Por financiar',
};

/* a(): actividad. w = peso frente a sus hermanas; p = % avance verificado (solo hojas); ev = evidencias */
let _n = 0;
const a = (name, w, resp, start, end, p, ev, kids = []) => ({ id: 'a' + ++_n, name, w, resp, start, end, p, ev, kids });
const ind = (name, unit, lb, meta, val, lvl) => ({ name, unit, lb, meta, val, lvl });

export const PROJECTS = [
  {
    id: 'p1', key: 'PRY-2026-014', name: 'Reforestación con especies nativas', icon: 'trees', c: '#1f9d8a', idea: 'IDEA-011', status: 'ejecucion',
    start: '2026-05-04', end: '2027-10-29', lead: 'm6', team: ['m6', 'm4', 'm2'], funders: ['f1'], budget: 'S/ 260 000',
    terr: 'Tahuamanu, Madre de Dios', com: 'CN Nueva Alianza', pueblo: 'Ese Eja',
    summary: 'Restauración de 120 hectáreas degradadas por minería y quema mediante un vivero comunal, plantación de especies nativas y un comité forestal que asume el manejo a largo plazo. Se mide la supervivencia de plantones y la participación de las familias.',
    logic: [
      ['OG', 'Contribuir a la recuperación de los bosques del territorio Ese Eja.'],
      ['OE1', 'Restaurar 120 ha con especies nativas manejadas por la comunidad.'],
      ['R1', 'Vivero comunal produciendo 60 000 plantones nativos.'],
      ['R2', '120 ha plantadas con mantenimiento y monitoreo de supervivencia.'],
      ['R3', 'Comité forestal comunal con plan de manejo aprobado en asamblea.'],
    ],
    inds: [
      ind('Hectáreas reforestadas', 'ha', 0, 120, 46, 'R2'),
      ind('Plantones producidos en vivero', 'plantones', 0, 60000, 41000, 'R1'),
      ind('Supervivencia de plantones a 6 meses', '%', 0, 80, 74, 'R2'),
      ind('Familias que participan en el manejo', 'familias', 0, 40, 31, 'OE1'),
    ],
    acts: [
      a('Vivero comunal', 25, 'm4', '2026-05-04', '2026-11-30', null, 0, [
        a('Construcción del vivero', 40, 'm4', '2026-05-04', '2026-06-15', 100, 6),
        a('Recolección de semillas nativas', 30, 'm6', '2026-05-18', '2026-08-28', 100, 9),
        a('Producción de plantones', 30, 'm4', '2026-07-01', '2027-03-31', 70, 4),
      ]),
      a('Plantación en áreas degradadas', 45, 'm6', '2026-08-03', '2027-07-30', null, 0, [
        a('Delimitación de parcelas con GPS', 20, 'm6', '2026-08-03', '2026-09-11', 100, 3),
        a('Plantación campaña 1 · 60 ha', 40, 'm6', '2026-10-01', '2027-01-29', 75, 14),
        a('Plantación campaña 2 · 60 ha', 40, 'm4', '2027-03-01', '2027-07-30', 0, 0),
      ]),
      a('Mantenimiento y monitoreo', 15, 'm2', '2026-11-02', '2027-10-15', null, 0, [
        a('Monitoreo de supervivencia', 60, 'm2', '2026-11-02', '2027-10-15', 40, 2),
        a('Deshierbe y replante', 40, 'm4', '2026-12-01', '2027-09-30', 20, 1),
      ]),
      a('Gobernanza forestal', 15, 'm2', '2026-06-01', '2027-06-30', null, 0, [
        a('Talleres del comité de vigilancia', 50, 'm2', '2026-06-01', '2027-06-30', 60, 5),
        a('Plan de manejo forestal comunal', 50, 'm6', '2026-09-01', '2026-12-15', 70, 2),
      ]),
    ],
    files: [
      ['Convenio con la comunidad.pdf', 'pdf', '1.2 MB'],
      ['Plan de reforestación v2.docx', 'doc', '840 KB'],
      ['Parcelas campaña 1.kmz', 'map', '310 KB'],
      ['Registro fotográfico campaña 1', 'img', '24 fotos'],
      ['Acta de asamblea · mayo 2026.pdf', 'pdf', '620 KB'],
    ],
    log: [
      ['m6', 'registró avance en «Plantación campaña 1 · 60 ha» (75 %) con 4 fotos', '2026-12-22'],
      ['m1', 'verificó 3 avances de «Producción de plantones»', '2026-12-18'],
      ['m2', 'subió «Registro fotográfico campaña 1»', '2026-12-10'],
      ['m1', 'cerró el periodo de reporte Q3 2026', '2026-10-05'],
      ['m1', 'aprobó el proyecto a partir de IDEA-011', '2026-04-20'],
    ],
  },
  {
    id: 'p2', key: 'PRY-2026-011', name: 'Fortalecimiento de rondas indígenas', icon: 'shield', c: '#7a5af0', idea: 'IDEA-012', status: 'ejecucion',
    start: '2026-04-06', end: '2027-06-30', lead: 'm4', team: ['m4', 'm5'], funders: ['f2'], budget: 'S/ 110 000',
    terr: 'Palcazú, Pasco', com: '11 comunidades Yanesha', pueblo: 'Yanesha',
    summary: 'Escuela de ronderos, equipamiento de puestos de control y un protocolo de alertas tempranas coordinado con autoridades para frenar invasiones en territorio comunal.',
    logic: [
      ['OG', 'Proteger la integridad del territorio comunal Yanesha.'],
      ['OE1', 'Rondas indígenas organizadas, capacitadas y articuladas con autoridades.'],
      ['R1', '80 ronderos formados en derechos y vigilancia.'],
      ['R2', '4 puestos de control equipados y operativos.'],
    ],
    inds: [ind('Ronderos certificados', 'personas', 0, 80, 38, 'R1'), ind('Puestos de control operativos', 'puestos', 0, 4, 1, 'R2'), ind('Alertas atendidas por autoridades', '%', 10, 70, 35, 'OE1')],
    acts: [
      a('Diagnóstico de vigilancia comunal', 20, 'm4', '2026-04-06', '2026-06-30', 100, 7),
      a('Escuela de ronderos', 35, 'm5', '2026-07-01', '2027-03-31', null, 0, [
        a('Módulo 1 · Derechos territoriales', 34, 'm5', '2026-07-01', '2026-09-30', 100, 5),
        a('Módulo 2 · Vigilancia y GPS', 33, 'm5', '2026-10-01', '2026-12-18', 60, 3),
        a('Módulo 3 · Protocolos y denuncia', 33, 'm4', '2027-01-11', '2027-03-31', 0, 0),
      ]),
      a('Equipamiento de puestos de control', 25, 'm4', '2026-09-01', '2027-04-30', null, 0, [
        a('Adquisición de equipos', 50, 'm4', '2026-09-01', '2026-11-30', 50, 2),
        a('Instalación en 4 puestos', 50, 'm4', '2026-12-01', '2027-04-30', 0, 0),
      ]),
      a('Protocolo de alertas con autoridades', 20, 'm5', '2026-08-03', '2027-06-30', 25, 1),
    ],
    files: [['Diagnóstico de vigilancia.pdf', 'pdf', '2.1 MB'], ['Malla curricular escuela de ronderos.docx', 'doc', '410 KB']],
    log: [['m1', 'observó el avance de «Adquisición de equipos»: falta la factura', '2026-12-12'], ['m5', 'registró avance del Módulo 2 (60 %)', '2026-12-05'], ['m1', 'aprobó el proyecto a partir de IDEA-012', '2026-03-25']],
  },
  {
    id: 'p3', key: 'PRY-2026-009', name: 'Agua segura en el Bajo Ucayali', icon: 'droplets', c: '#1f8fd1', idea: null, status: 'ejecucion',
    start: '2026-02-16', end: '2027-02-26', lead: 'm3', team: ['m3', 'm6'], funders: ['f3'], budget: 'S/ 150 000',
    terr: 'Callería, Ucayali', com: '6 comunidades Shipibo-Konibo', pueblo: 'Shipibo-Konibo',
    summary: 'Sistemas familiares de captación de agua de lluvia, juntas de agua capacitadas y educación sanitaria para reducir enfermedades diarreicas.',
    logic: [['OG', 'Mejorar la salud de las familias Shipibo-Konibo del Bajo Ucayali.'], ['OE1', 'Familias con acceso a agua segura todo el año.'], ['R1', '80 viviendas con sistema de captación.'], ['R2', '6 juntas de agua (JASS) operando.']],
    inds: [ind('Viviendas con sistema instalado', 'viviendas', 0, 80, 52, 'R1'), ind('JASS operativas', 'juntas', 0, 6, 4, 'R2'), ind('Casos de EDA en menores de 5 años', 'casos/mes', 34, 15, 22, 'OG')],
    acts: [
      a('Diagnóstico de calidad de agua', 15, 'm3', '2026-02-16', '2026-04-10', 100, 6),
      a('Sistemas de captación', 50, 'm6', '2026-04-13', '2027-01-29', null, 0, [
        a('Diseño técnico', 20, 'm6', '2026-04-13', '2026-05-29', 100, 3),
        a('Instalación en 80 viviendas', 50, 'm6', '2026-06-01', '2027-01-29', 65, 18),
        a('Capacitación a juntas de agua', 30, 'm3', '2026-08-03', '2027-01-15', 70, 6),
      ]),
      a('Educación sanitaria', 35, 'm3', '2026-05-04', '2027-02-26', 72, 9),
    ],
    files: [['Análisis de laboratorio.pdf', 'pdf', '890 KB'], ['Planos sistema de captación.pdf', 'pdf', '3.4 MB'], ['Fotos instalación', 'img', '41 fotos']],
    log: [['m6', 'registró 6 viviendas instaladas', '2026-12-20'], ['m1', 'verificó la capacitación a la JASS de Bena Jema', '2026-12-14']],
  },
  {
    id: 'p4', key: 'PRY-2026-006', name: 'Educación intercultural bilingüe en el Cenepa', icon: 'book-open', c: '#ea7a26', idea: null, status: 'cierre',
    start: '2026-01-12', end: '2027-01-29', lead: 'm5', team: ['m5', 'm3'], funders: ['f4'], budget: 'S/ 98 000',
    terr: 'Cenepa, Amazonas', com: '14 escuelas Awajún', pueblo: 'Awajún',
    summary: 'Materiales educativos en lengua awajún para primeros grados, formación de docentes bilingües y validación con sabios y sabias de la comunidad.',
    logic: [['OG', 'Mejorar los aprendizajes de niñas y niños awajún.'], ['OE1', 'Escuelas EIB con materiales pertinentes y docentes formados.'], ['R1', '6 títulos de materiales en lengua awajún.'], ['R2', '28 docentes formados.']],
    inds: [ind('Títulos publicados', 'títulos', 0, 6, 6, 'R1'), ind('Docentes formados', 'docentes', 0, 28, 27, 'R2'), ind('Escuelas que usan los materiales', 'escuelas', 0, 14, 12, 'OE1')],
    acts: [a('Elaboración de materiales', 40, 'm5', '2026-01-12', '2026-08-28', 100, 12), a('Formación docente', 35, 'm3', '2026-03-02', '2026-12-18', 95, 10), a('Validación con sabios y sabias', 25, 'm5', '2026-06-01', '2027-01-15', 85, 4)],
    files: [['Cartilla 1 · Numeración.pdf', 'pdf', '5.8 MB'], ['Informe de validación.docx', 'doc', '1.1 MB']],
    log: [['m1', 'pasó el proyecto a En cierre', '2026-12-19']],
  },
  {
    id: 'p5', key: 'PRY-2026-016', name: 'Mujeres lideresas del Bajo Urubamba', icon: 'users', c: '#d0457a', idea: null, status: 'aprobado',
    start: '2027-02-01', end: '2028-01-31', lead: 'm3', team: ['m3', 'm5'], funders: ['f5'], budget: 'S/ 120 000',
    terr: 'Raymondi, Ucayali', com: 'Federación del Bajo Urubamba', pueblo: 'Asháninka · Yine',
    summary: 'Escuela de liderazgo para 60 mujeres indígenas con mentorías e incidencia en juntas directivas comunales.',
    logic: [['OG', 'Aumentar la participación de mujeres indígenas en la toma de decisiones.'], ['OE1', '60 lideresas formadas e integradas a espacios de decisión.']],
    inds: [ind('Lideresas formadas', 'mujeres', 0, 60, 0, 'OE1'), ind('Mujeres en juntas directivas', '%', 8, 30, 8, 'OG')],
    acts: [a('Convocatoria y selección', 20, 'm3', '2027-02-01', '2027-03-15', 0, 0), a('Escuela de liderazgo', 50, 'm5', '2027-03-16', '2027-11-30', 0, 0), a('Mentorías e incidencia', 30, 'm3', '2027-05-03', '2028-01-31', 0, 0)],
    files: [['Propuesta aprobada.pdf', 'pdf', '1.6 MB']],
    log: [['m1', 'aprobó el proyecto · inicio previsto el 1 feb 2027', '2026-12-16']],
  },
  {
    id: 'p6', key: 'PRY-B-005', name: 'Radio comunitaria intercultural', icon: 'radio', c: '#5b6ee8', idea: 'IDEA-010', status: 'formulacion',
    start: '2027-03-01', end: '2028-02-29', lead: 'm3', team: ['m3'], funders: ['f6'], budget: 'S/ 150 000',
    terr: 'Pichari, Cusco', com: '22 comunidades', pueblo: 'Asháninka',
    summary: 'Borrador en formulación: radio comunitaria con programación en lengua asháninka sobre salud, derechos y alertas.',
    logic: [['OG', 'Por definir en la formulación.']],
    inds: [],
    acts: [a('Estudio de factibilidad', 30, 'm3', '2027-03-01', '2027-05-28', 0, 0), a('Instalación de la radio', 40, 'm3', '2027-06-01', '2027-10-29', 0, 0), a('Formación de comunicadores', 30, 'm3', '2027-08-02', '2028-02-29', 0, 0)],
    files: [],
    log: [['m1', 'inició la formulación desde IDEA-010', '2026-08-17']],
  },
  {
    id: 'p7', key: 'PRY-B-007', name: 'Georreferenciación de linderos comunales', icon: 'map', c: '#7a8aa3', idea: 'IDEA-002', status: 'formulacion',
    start: '2027-04-01', end: '2027-12-17', lead: 'm6', team: ['m6'], funders: ['f6'], budget: 'S/ 95 000',
    terr: 'Cenepa, Amazonas', com: 'CN Alto Kusu', pueblo: 'Awajún',
    summary: 'Borrador en formulación: levantamiento de linderos con GPS y planos para la defensa legal del territorio.',
    logic: [['OG', 'Por definir en la formulación.']],
    inds: [],
    acts: [a('Levantamiento GPS de linderos', 60, 'm6', '2027-04-01', '2027-08-31', 0, 0), a('Planos y expediente legal', 40, 'm6', '2027-09-01', '2027-12-17', 0, 0)],
    files: [],
    log: [['m1', 'inició la formulación desde IDEA-002', '2026-09-01']],
  },
];

/* Eventos de calendario (talleres, asambleas, cierres de periodo) */
export const EVENTS = [
  { date: '2026-12-30', title: 'Cierre de periodo Q4', p: null },
  { date: '2027-01-08', title: 'Asamblea CN Nueva Alianza', p: 'p1' },
  { date: '2027-01-14', title: 'Taller JASS Bena Jema', p: 'p3' },
  { date: '2027-01-20', title: 'Entrega informe a financiador', p: 'p4' },
  { date: '2027-01-22', title: 'Visita de verificación', p: 'p2' },
  { date: '2026-12-17', title: 'Comité de priorización de ideas', p: null },
];
