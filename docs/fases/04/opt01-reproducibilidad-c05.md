# OPT-01 · Reproducibilidad de la referencia matemática de la Clase 05

## Defecto

`python tests/support/c05_reference.py --check` terminaba con «expected.json desactualizado» en Linux (CI: ejecuciones 48904548475 en la rama y 48904852484 en `main`, commit `61a37c8`), y pasaba en Windows.

## Reproducción

| Entorno | Python | libm | Resultado con el código de `61a37c8` |
|---|---|---|---|
| Windows 11 (local) | 3.13.3 (MSC v.1943) | UCRT | byte a byte igual al versionado |
| Linux, contenedor `python:3.13-slim` (WSL2) | 3.13.18 | glibc 2.41 | **difiere** |

La salida generada en Linux se comparó con la versionada con `diff`. Hay una sola diferencia de valor, repetida en dos rutas. No hay diferencias de estructura, orden de claves, tipos, conteos, identificadores, hashes ni decisiones, y no aparecen valores no finitos.

| Ruta | Versionado (Windows) | Linux | Abs. | Rel. | ULP |
|---|---|---|---|---|---|
| `monitoreo.ventanas.W1.sin_etiquetas.psi_probabilidad` | 0.025447604983502167 | 0.02544760498350217 | 3,47e-18 | 1,36e-16 | 1 |
| `monitoreo.ventanas.W4.sin_etiquetas.psi_probabilidad` | ídem | ídem | ídem | ídem | 1 |

## Causa raíz

`psi()` acumulaba `float(o − r) * math.log(float(o / r))`. Ni IEEE 754 ni Python exigen que `math.log` y `math.exp` redondeen correctamente, y la UCRT de Windows y glibc devuelven en algunos argumentos valores distintos en el último bit. Las operaciones básicas (+, −, ×, ÷) y `math.sqrt` sí están correctamente redondeadas en ambas plataformas, y las conversiones `Fraction → float` también. Había además una dependencia latente del mismo tipo: `sigmoide()` usa `math.exp` y alimenta `ml.verificaciones.*.recomputacion_max_dif`, que hoy coincidía por azar. La versión de Python no es la causa: Linux con Python 3.12 y con 3.13 dio el mismo resultado.

## Corrección

- `exp` y `ln` se calculan con `decimal`, a 50 dígitos, sin usar la libm. `decimal` es aritmética implementada en software y da el mismo resultado en todas las plataformas. Cada valor se convierte a float una sola vez. El PSI se acumula entero en `Decimal`, de modo que el resultado es más exacto y no se redondea antes de tiempo.
- La referencia sigue siendo independiente: no usa el motor JS ni scikit-learn para calcular.
- Contrato de `--check`:
  - Primero compara byte a byte.
  - Si hay diferencia, compara la estructura. Claves, longitudes, tipos, enteros, cadenas, booleanos, identificadores, hashes y decisiones deben coincidir exactamente; cualquier diferencia ahí es material.
  - Los float se comparan en ULP. El cálculo es determinista y byte a byte igual en Windows y Linux, así que el contrato exige **0 ULP**: cualquier diferencia es material (revisión adversarial B1: una tolerancia de 4 ULP era más permisiva de lo que el determinismo justifica). Solo para diagnóstico local puede fijarse `C05_MAX_ULP=<n>`, que muestra las diferencias de hasta n ULP como avisos con su diferencia absoluta, relativa y en ULP; la CI no lo fija.
  - Un valor no finito, o cualquier diferencia de un valor discreto o de estructura, es siempre material.
- `expected.json` se regeneró: cambian 8 valores de PSI en 1–2 ULP. Al regenerar la guía, las ampliaciones, la presentación y las preguntas de la Clase 05, todas salen idénticas (`git status` sin cambios), y el motor JS sigue coincidiendo con tolerancia 1e-6.
- Prueba nueva: `tests/test_c05_reference_contract.py`. Usa los valores del defecto original (1 ULP), comprueba que el PSI no llama a `math.log` y que el comparador clasifica bien las diferencias materiales y las menores. Se añadió al job de notebooks de la CI.

## Verificación

| Entorno | `c05_reference.py --check` | `c05_build_fixture.py --check` |
|---|---|---|
| Windows 11, Python 3.13.3 | OK byte a byte | OK |
| Linux `python:3.13-slim` (3.13.18, glibc 2.41) | OK byte a byte | OK |
| Linux `python:3.12-slim` | OK byte a byte | — |
| CI remota (ubuntu-latest) | pendiente de push autorizado | pendiente |

## Impacto académico

Ninguno. La diferencia (≈1e-16) no cambia ninguna lectura, umbral (0,10 / 0,25) ni cifra publicada.
