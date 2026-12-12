# Fase 3D · Evidencias visuales · Clase 05

Generadas con `node scripts/c05/evidencia-visual.mjs` (Chrome del sistema, sitio servido bajo `/Data_Science_Governance/`). Capturas en `evidencia/`.

| Vista | Alcance | Resultado automático | Inspección |
|---|---|---|---|
| 1280×720 | Las 25 diapositivas (simulaciones accionadas hasta su estado de más contenido), portal, repaso global, biblioteca de la Clase 05, recursos, ampliación de la cadena, Estudio de monitoreo y diapositiva 22 de la Clase 04 | 0 desbordes, 0 errores de consola | Revisadas las seis simulaciones, la ruta de la Actividad 2.1, el repaso de las cinco clases y la diapositiva 22 de la Clase 04 (grupos por forma: círculo, cuadrado, triángulo) |
| 1366×768 | Introducción, seis simulaciones, actividad y ruta | 0 desbordes | Revisada la cadena de hashes |
| 1920×1080 | Ídem | 0 desbordes | Revisado el laboratorio de calidad para ML |
| 390×844 (emulación móvil real: `isMobile`, táctil) | Presentación, Estudio y ampliación de las cinco clases; repaso global; laboratorio de calidad | `innerWidth` = `scrollWidth` = 390 en todas | Revisadas: sugerencia de modo Estudio (no modal, dos botones), Estudio, ampliación y repaso |

## Defectos encontrados por inspección y corregidos

- Primera ejecución inválida: el recorrido de diapositivas abría la Clase 04 (error del script, corregido); las cifras de esta página son de la ejecución corregida.
- Cadena de hashes a 1280×720: la calculadora SHA-256 quedaba recortada bajo el aviso del escenario. El detector automático no lo ve porque el recorte ocurre dentro de un panel con desbordamiento propio. Se compactó el panel y la nota NFC/NFD pasó al título; verificado en nueva captura.

## Límite del método

La detección automática solo marca elementos que salen de la diapositiva; los recortes internos de paneles desplazables se detectan por inspección o por el indicador de desplazamiento (`data-more`).
