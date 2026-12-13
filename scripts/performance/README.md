# Benchmark de rendimiento (Fase 4 · OPT-16)

Mide carga, interacción, actividad en reposo y evaluación de scripts con Chrome del sistema (`channel: 'chrome'`, headless) y CDP. Sin dependencias nuevas ni red externa. **No** forma parte de `npx playwright test`.

```powershell
node scripts/performance/run.mjs --root tmp/baseline-61a37c8 --label baseline-61a37c8
node scripts/performance/summarize.mjs --label baseline-61a37c8
```

- `--root <dir>`: raíz del sitio (el repo o un worktree). Se sirve con `tests/support/server.mjs` en `--port` (4199; el proxy de caché caliente usa puerto+1).
- `--label <nombre>`: salida en `tmp/perf/<nombre>/*.json` y `resumen.md` (`tmp/` está ignorado por git).
- `--only load,interaction,idle,scripts,tree`: secciones a ejecutar (todas por defecto); `--pages id1,id2` (solo esas páginas; para pruebas rápidas), `--reps` (carga, 5) y `--ireps` (interacción, 3).
- Antes de medir, no ejecutes otras cargas (pruebas, Docker): el ruido invalida la comparación.

Archivos: `lib.mjs` (utilidades, perfiles, páginas, criterios de disponibilidad), `run.mjs` (runner), `summarize.mjs` (JSON → Markdown). Metodología y resultados: `docs/fases/04/performance-baseline.md`.
