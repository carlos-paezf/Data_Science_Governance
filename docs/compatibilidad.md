# Compatibilidad del entorno de notebooks y guías

> Matriz actualizada en la Fase 4B (local / CI / Colab / pendiente): `docs/fases/04b/compatibilidad.md`.

Solo se declara compatible lo que se ha ejecutado. Las versiones exactas para CI están en `requirements-notebooks.txt`.

## Notebooks de laboratorio

| Entorno | Estado | Evidencia |
|---|---|---|
| Python 3.13.3 · pandas 2.3.3 · numpy 2.4.4 · nbconvert 7.16.6 · nbformat 5.10.4 · ipykernel 6.29.5 | **Verificado localmente** | `python -m unittest tests/test_notebooks.py`: cada notebook declarado por una clase publicada se ejecuta sin errores, incluidas sus celdas de verificación con `assert`. |
| El mismo entorno con `pd.set_option('future.infer_string', True)` (cadenas con el comportamiento de pandas 3) | **Verificado localmente** | La misma prueba ejecuta cada notebook una segunda vez con esa opción. En la Clase 02 cambian solo representaciones (`object` → `str` en `dtypes`, `None` → `NaN` al imprimir faltantes de texto) en 5 de 38 celdas; los resultados numéricos y los `assert` son idénticos. |
| GitHub Actions (`ubuntu-latest`, Python 3.13, `requirements-notebooks.txt`) | **Verificado en CI** (última en `main`: [ejecución 49120840595](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49120840595), commit `51228a1`; primera: [48854354244](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48854354244)) | Job «Notebooks de laboratorio» con `REQUIRE_NOTEBOOKS=1`: si faltan pandas, nbconvert, nbformat o ipykernel la prueba **falla**; no se omite. |
| scikit-learn 1.8.0 (con scipy 1.17.1, joblib 1.5.2, threadpoolctl 3.6.0) para los notebooks de las clases 04 y 05 | **Verificado localmente y en CI** (Fase 3C: job de notebooks en verde en la rama y en main, ejecución 48885712506) | Versiones ya instaladas en el entorno local (no se instaló nada nuevo); fijadas en `requirements-notebooks.txt` para que CI resuelva el mismo conjunto. El notebook usa `random_state` fijo y una partición entrenamiento/prueba declarada en los datos; el árbol de `DecisionTreeClassifier(max_depth=2)` y la inercia de `KMeans` con la inicialización explícita coinciden con la referencia independiente (`tests/support/c04_reference.py`). Estado en CI: instaladas desde el índice y ejecutadas por el job de notebooks. |
| SHA-256 de la Clase 05 en `file://` y en GitHub Pages | **Verificado localmente** (E2E y revisión independiente) | El motor `clases/05/gobernanza-motor.js` implementa SHA-256 síncrono (FIPS 180-4) sin depender de Web Crypto, que no está garantizado fuera de contextos seguros. Se contrasta con vectores NIST y `hashlib` (`tests/unit/c05-motor.test.mjs`, incluido el millón de «a») y con `crypto.subtle.digest` en el navegador (`tests/e2e/c05-simulaciones.spec.js`). |
| pandas 3.x real | **No verificado** | No se instaló (requiere autorización para nuevas dependencias). La emulación anterior cubre el cambio de tipo de las cadenas, no otros cambios de la versión 3. |
| Google Colab | No verificado automáticamente (tampoco el notebook de la Clase 05, que lo declara en su primera celda) | Los notebooks no usan cuentas, credenciales, archivos externos ni servicios de pago; la versión de pandas de Colab puede diferir de la verificada. |

Puntos sensibles del código de los notebooks:

- Faltantes de texto: usar `isna()`/`notna()` y comprobar también la cadena vacía (`str.strip() == ""`); no comparar con `None`.
- Conversión numérica: `pd.to_numeric(errors="coerce")` sobre texto; no depender de que la columna sea `object`.
- Al imprimir, `None` en una columna de texto aparece como `None` (pandas 2, `object`) o `NaN` (cadenas de pandas 3); las explicaciones no dependen de esa representación.

## Guías PDF

| Aspecto | Comportamiento |
|---|---|
| Fuentes | El generador elige Arial/Segoe (Windows), DejaVu o Liberation (Linux) y, para el código, Consolas, DejaVu Sans Mono o Liberation Mono, con Courier como último recurso. |
| PDF y mapa publicados | Se generan localmente (Windows). `test_versioned_page_map_matches_published_pdf` comprueba, sin regenerar, que cada entrada de `guia-paginas.js` está en esa página del PDF versionado y que el mapa contiene todos los encabezados de la fuente: no depende de las fuentes del entorno. |
| Regeneración en CI | Con otras fuentes la paginación puede variar; la prueba lo avisa y entonces no compara el texto con el PDF publicado. |
| Glifos de código | `test_code_block_characters_are_covered_by_code_font` exige que cada carácter de los bloques de código exista en la fuente monoespaciada elegida y aparezca en el PDF publicado. |
