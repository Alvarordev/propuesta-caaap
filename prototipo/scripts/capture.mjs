// Capturas (2x) y videos del prototipo para la landing de la propuesta.
// Uso: con el prototipo corriendo →  node scripts/capture.mjs [http://localhost:5174]
import { chromium } from 'playwright-core';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5174';
const OUT = new URL('../../propuesta/assets/', import.meta.url).pathname;
const CHROME = join(homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
mkdirSync(OUT + 'shots', { recursive: true });
mkdirSync(OUT + 'video', { recursive: true });
const W = 1440,
  H = 900;
const wait = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: CHROME });

/* ---------- capturas ---------- */
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const shot = async (name, url, prep, ms = 1300) => {
  if (url) await page.goto(BASE + url, { waitUntil: 'networkidle' });
  await wait(ms);
  if (prep) await prep();
  await page.screenshot({ path: `${OUT}shots/${name}.jpg`, type: 'jpeg', quality: 88 });
  console.log('✓', name);
};
const dnd = (key, col, drop = true) =>
  page.evaluate(
    async ([key, col, drop]) => {
      const card = [...document.querySelectorAll('[data-card]')].find(c => c.querySelector('.key').textContent === key);
      const dt = new DataTransfer();
      card.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
      await new Promise(r => setTimeout(r, 60));
      const c = document.querySelector(`.bcol[data-col="${col}"]`);
      c.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
      if (drop) c.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    },
    [key, col, drop],
  );

await shot('ideas-board', '/ideas');
await shot('ideas-drag', '/ideas', () => dnd('IDEA-008', 'priorizada', false), 1200);
await shot('ideas-drawer', '/ideas/IDEA-001');
await shot('ideas-new', '/ideas', async () => {
  await page.click('button.btn-primary[data-a="compose"]');
  await page.fill('#ni-name', 'Botiquín veterinario comunal');
  await page.fill('[data-ni="com"]', 'CN Nueva Esperanza');
  await page.selectOption('#ni-reg', 'Junín');
  await page.click('[data-a="niAlly"]');
  await page.click('[data-a="niPrio"][data-v="alta"]');
  await wait(500);
});
await shot('projects-grid', '/proyectos');
await shot('projects-table', '/proyectos?vista=tabla');
await shot('project-top', '/proyectos/PRY-2026-014');
await shot('project-acts', '/proyectos/PRY-2026-014', () => page.evaluate(() => document.querySelectorAll('.dsec2')[1].scrollIntoView({ block: 'start' })).then(() => wait(900)));
await shot('timeline', '/timeline');
await shot('calendar', '/calendario?mes=2027-01');
await shot('verify', '/verificacion');
await shot('reports-dash', '/reportes', null, 1800);
await shot('reports-itt', '/reportes?vista=matriz');
await shot('reports-narr', '/reportes?vista=narrativo&proyecto=PRY-2026-014', async () => {
  await page.click('[data-a="aiDraftAll"]');
  await wait(5000);
});
await shot('map', '/mapa?ideas=1', null, 3500);
await shot('map-site', '/mapa?sitio=p3-0', null, 4000);
await shot('ai-hello', '/asistente?rol=coordinacion');
const askAI = async q => {
  await page.fill('#ai-q', q);
  await page.press('#ai-q', 'Enter');
  await wait(4200);
};
await shot('ai-chat', '/asistente?rol=tecnico', async () => {
  await askAI('¿Qué actividades están retrasadas?');
  await askAI('¿Cuánto presupuesto tiene cada proyecto?');
});
await shot('actors', '/actores');
await shot('actors-rel', '/actores?vista=relaciones');
await shot('actor-drawer', '/actores/ACT-06');
await shot('audit', '/ideas', async () => {
  await dnd('IDEA-008', 'priorizada');
  await wait(400);
  await page.evaluate(() => {
    history.pushState({}, '', '/auditoria');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await wait(600);
  const href = await page.getAttribute('.audev-row', 'href');
  await page.evaluate(h => {
    history.pushState({}, '', h);
    dispatchEvent(new PopStateEvent('popstate'));
  }, href);
  await wait(600);
  await page.click('[data-a="audCheck"]');
  await wait(400);
});
await ctx.close();

/* ---------- videos (webm, 1x) ---------- */
const VID = OUT + 'video/';
const rec = async (name, fn) => {
  const c = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: VID + 'tmp', size: { width: W, height: H } } });
  const p = await c.newPage();
  await fn(p);
  await c.close();
  const f = readdirSync(VID + 'tmp')[0];
  renameSync(VID + 'tmp/' + f, VID + name + '.webm');
  rmSync(VID + 'tmp', { recursive: true });
  console.log('▶', name);
};
await rec('ai', async p => {
  await p.goto(BASE + '/asistente?rol=tecnico', { waitUntil: 'networkidle' });
  await wait(1200);
  for (const q of ['¿Qué actividades están retrasadas?', '¿Cuánto presupuesto tiene cada proyecto?']) {
    await p.click('#ai-q');
    await p.keyboard.type(q, { delay: 35 });
    await p.keyboard.press('Enter');
    await wait(5000);
  }
  await p.click('[data-a="aiRequest"]');
  await wait(2200);
});
await rec('verify', async p => {
  await p.goto(BASE + '/verificacion', { waitUntil: 'networkidle' });
  await wait(1500);
  await p.mouse.wheel(0, 500);
  await wait(900);
  for (const i of [2, 3]) {
    await p.click(`label.vck:has([data-vck="${i}"])`);
    await wait(500);
  }
  await wait(400);
  await p.click('[data-a="vOk"]');
  await wait(2500);
});
await rec('map', async p => {
  await p.goto(BASE + '/mapa', { waitUntil: 'networkidle' });
  await wait(2500);
  for (const s of ['p3-0', 'p1-0', 'p4-0']) {
    await p.evaluate(s => {
      history.pushState({}, '', '/mapa?sitio=' + s);
      dispatchEvent(new PopStateEvent('popstate'));
    }, s);
    await wait(2600);
  }
  await p.click('.mph');
  await wait(1500);
});
await rec('ideas', async p => {
  await p.goto(BASE + '/ideas', { waitUntil: 'networkidle' });
  await wait(1500);
  await p.click('button.btn-primary[data-a="compose"]');
  await wait(400);
  await p.keyboard.type('Botiquín veterinario comunal', { delay: 40 });
  await p.fill('[data-ni="com"]', 'CN Nueva Esperanza');
  await p.click('[data-a="niPrio"][data-v="alta"]');
  await wait(500);
  await p.click('#ni-create');
  await wait(1800);
  await p.evaluate(() => {
    const card = [...document.querySelectorAll('[data-card]')].find(c => c.querySelector('.key').textContent === 'IDEA-008');
    window.__dt = new DataTransfer();
    card.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: window.__dt }));
    document.querySelector('.bcol[data-col="priorizada"]').dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: window.__dt }));
  });
  await wait(1600);
  await p.evaluate(() => document.querySelector('.bcol[data-col="priorizada"]').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: window.__dt })));
  await wait(2200);
});
await browser.close();
