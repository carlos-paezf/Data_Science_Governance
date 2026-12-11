// Servidor estático mínimo que replica GitHub Pages bajo un subdirectorio de repositorio.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(process.env.SITE_ROOT || fileURLToPath(new URL('../..', import.meta.url)));
const PREFIX = '/Data_Science_Governance';
const PORT = Number(process.env.PORT || 4173);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.pdf': 'application/pdf', '.ipynb': 'application/x-ipynb+json', '.md': 'text/markdown; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith(PREFIX + '/') && url.pathname !== PREFIX) { res.writeHead(404); res.end('Fuera del subdirectorio publicado'); return; }
  let path = decodeURIComponent(url.pathname.slice(PREFIX.length)) || '/';
  let file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('No encontrado'); }
}).listen(PORT, () => console.log(`Sirviendo ${ROOT} en http://localhost:${PORT}${PREFIX}/`));
