# Fase 4B · RC-06 · Compatibilidad de notebooks

Fecha: 13-dic-2026. Entorno estable de CI vigente: `requirements-notebooks.txt`, sin cambios y con `REQUIRE_NOTEBOOKS=1`.

## Matriz

| Escenario | Local | CI | Colab | Evidencia |
|---|---|---|---|---|
| Los cinco notebooks desde kernel limpio, con sus `assert` | **Verificado** | **Verificado** | Pendiente | Local: `REQUIRE_NOTEBOOKS=1 python -m unittest tests/test_notebooks.py tests/test_c04_notebook_data.py tests/test_c05_notebook_data.py tests/test_c05_reference_contract.py` → `Ran 13 tests in 192.432s · OK`, con Python 3.13.3, pandas 2.3.3, numpy 2.4.4, scikit-learn 1.8.0 y nbconvert 7.16.6. CI: ejecución 49120840595 de `main`, job «Notebooks de laboratorio» en verde |
| Resultados matemáticos C03–C05 frente a la referencia independiente | **Verificado** | **Verificado** | No aplica | `c05_reference.py --check` byte a byte en Windows y en Linux (CI 49120840595: «expected.json coincide byte a byte»); referencias C03 y C04 en el mismo job |
| Recursos sintéticos y datos embebidos | **Verificado** | **Verificado** | Pendiente | `test_c04_notebook_data.py` y `test_c05_notebook_data.py` comparan los datos del notebook con la fuente canónica |
| Sin APIs de pago, credenciales ni red | **Verificado** (inspección) | — | — | Búsqueda en las celdas de código de los 5 notebooks: sin `api_key`, `token`, `password`, `openai`, `requests` ni URL. Las clases 01 y 02 tienen comentada una celda opcional de Colab (`files.upload()`) para subir manualmente el CSV de la actividad; no monta Drive ni pide credenciales |
| Dependencias documentadas | **Verificado** | **Verificado** | — | `requirements-notebooks.txt` con versiones fijadas; `docs/compatibilidad.md` |
| Cadenas con el comportamiento de pandas 3 (`future.infer_string`) | **Verificado** (emulación) | — | — | `tests/test_notebooks.py` ejecuta cada notebook una segunda vez con la opción. **No equivale a pandas 3 real** |
| pandas 3.x real | Pendiente | — | — | Requiere un entorno aislado e instalar pandas 3, para lo que hace falta autorización. No se declara compatibilidad |
| Google Colab | — | — | **Pendiente** | Requiere ejecutar en Colab con una cuenta del docente; un agente no puede hacerlo legítimamente. No se declara verificado: solo se ejecutó Jupyter (nbconvert) |

## Interpretaciones

- Las cifras impresas por los notebooks C03–C05 las comprueban `assert` frente a la fuente canónica.
- Las explicaciones en Markdown no se reescribieron en esta fase.
- La revisión de coherencia (RC-08, `coherencia-academica.md`) no encontró contradicciones que afecten a los notebooks.

## Procedimiento pendiente para Colab (docente)

1. Abre cada notebook desde el enlace de `clases/<n>/recursos/` con «Abrir en Colab», o súbelo.
2. Elige «Entorno de ejecución → Reiniciar y ejecutar todo».
3. Comprueba que todas las celdas terminan y que ningún `assert` falla.
4. Anota la versión de pandas que muestra `pd.__version__`.
5. En las clases 01 y 02, descomenta la celda opcional y sube el CSV de Kaggle solo si quieres probar con datos reales.
