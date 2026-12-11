// Ejecuta todas las pruebas unitarias y de contratos (Node, sin dependencias).
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const dir = new URL('./unit/', import.meta.url);
const files = readdirSync(dir).filter(f => f.endsWith('.test.mjs')).sort();
let failed = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, [join(dir.pathname.replace(/^\/([A-Za-z]:)/, '$1'), file)], { encoding: 'utf8' });
  const ok = result.status === 0;
  if (!ok) failed++;
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'} ${file}\n${ok ? '' : result.stdout + result.stderr}`);
}
console.log(`\n${files.length - failed}/${files.length} archivos de pruebas unitarias aprobados`);
process.exit(failed ? 1 : 0);
