// Genera propuesta-caaap.pdf a partir de propuesta.html.
// Sirve la raíz del repo por HTTP (para que carguen Mermaid y las capturas de ../propuesta),
// espera a que Mermaid dibuje todos los diagramas y exporta A4 con Chromium.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { homedir } from 'node:os';
import { existsSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = resolve(import.meta.dirname, 'propuesta-caaap.pdf');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const file = join(ROOT, p);
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const port = server.address().port;

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = join(homedir(), '.cache/ms-playwright');
  const dir = existsSync(base) && readdirSync(base).filter(d => d.startsWith('chromium-')).sort().at(-1);
  return dir ? join(base, dir, 'chrome-linux64/chrome') : undefined;
}

const browser = await chromium.launch({ executablePath: chromePath() });
const page = await browser.newPage();
page.on('console', m => m.type() === 'error' && console.error('[página]', m.text()));
await page.goto(`http://localhost:${port}/documento/propuesta.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const err = await page.evaluate(() => window.__error);
if (err) console.error('Mermaid:', err);
const n = await page.evaluate(() => document.querySelectorAll('.mermaid svg').length);
console.log(`diagramas dibujados: ${n}`);
await page.pdf({
  path: OUT,
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: `<div style="width:100%;font-family:sans-serif;font-size:7.5pt;color:#6a768b;padding:0 17mm;display:flex;justify-content:space-between"><span>Propuesta técnica · Sistema de gestión y MRV de proyectos</span><span class="pageNumber"></span></div>`,
});
await browser.close();
server.close();
console.log('PDF:', OUT);
