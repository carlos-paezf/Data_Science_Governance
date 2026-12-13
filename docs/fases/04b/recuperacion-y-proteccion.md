# Fase 4B · RC-11 · Integración continua, protección y recuperación

## Estado verificado (13-dic-2026, lectura por API, sin cambios remotos)

| Elemento | Estado |
|---|---|
| Protección de `main` | **No protegida.** `GET /repos/{owner}/{repo}/branches/main` devuelve `protected: false`; `GET .../branches/main/protection` responde 404 «Branch not protected». Rulesets: `[]` |
| GitHub Pages | Build *legacy* desde la rama `main` y la carpeta `/`, estado `built`. Cada push a `main` redespliega |
| CI | `.github/workflows/checks.yml`, cuatro jobs: «Contratos y pruebas unitarias», «Generador de guías (portabilidad Linux)», «Notebooks de laboratorio (ejecución real)» con `REQUIRE_NOTEBOOKS=1` y «Navegador (Playwright, subdirectorio de GitHub Pages)» con 4 workers. Se dispara en `pull_request`, en push a `main` y a mano |
| Referencia estable para recuperación | `51228a1`: CI de `main` 49120840595 con 4/4 jobs y Pages 49120838902 |

En la Fase 4B se mantienen los cuatro jobs y los 4 workers. No se desactivaron pruebas, no se debilitaron assertions y no hay reintentos (`retries` sigue en 0 en `playwright.config.js`).

## Propuesta de protección de `main` (requiere autorización expresa del administrador)

No se aplicó. Configuración propuesta, mediante ruleset o protección clásica:

1. Exigir pull request para fusionar en `main`. Con un solo mantenedor, sin aprobaciones obligatorias, o con una si hay un segundo revisor.
2. Checks requeridos, exactamente con estos nombres:
   - `Contratos y pruebas unitarias`
   - `Generador de guías (portabilidad Linux)`
   - `Notebooks de laboratorio (ejecución real)`
   - `Navegador (Playwright, subdirectorio de GitHub Pages)`
3. «Require branches to be up to date before merging».
4. Bloquear los pushes directos y los force-push a `main`, e impedir su borrado.

Motivo: el PR #6 se fusionó con la CI en rojo (ejecución 48904852484) y Pages publicó ese commit. Con esta protección, esa fusión no habría sido posible.

## Recuperación ante un despliegue defectuoso

Pages publica lo que hay en `main`. Para recuperar hay que cambiar `main`, mediante un PR revisado y nunca reescribiendo el historial.

1. **Detectar.** Ejecuta el smoke test contra producción, `node scripts/smoke/pages-smoke.mjs --browser`, y anota qué falla.
2. **Elegir la última versión buena.** Es `51228a1` o el tag `v1.0.0-rc.1` cuando exista.
3. **Revertir sin reescribir historial.** Ejecuta `git revert -m 1 <merge-defectuoso>` en una rama `fix/revert-…`, abre un PR y deja que la CI pase. Si es urgente y la protección lo permite, el administrador puede fusionar con la CI en curso, dejándolo anotado en la bitácora.
4. **Verificar.** Espera el redespliegue de Pages (unos 1–2 min) y repite el smoke test hasta que pase.
5. **Mientras tanto, en el aula.** Usa la copia local con el procedimiento offline de `ensayo-clase-01.md`: abre `index.html` como archivo o la carpeta descargada del commit bueno.

No se usan `git reset --hard` ni `push --force` sobre `main`. Una vez creados, los tags y Releases no se mueven: si `v1.0.0-rc.1` resultara defectuoso, se publica `rc.2`.
