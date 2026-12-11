# Revisión adversarial de avance

La revisión de avance contrasta el código con la matriz; no sustituye la revisión independiente final del código publicado.

| Severidad | Hallazgo y evidencia | Causa | Estado |
|---|---|---|---|
| ALTO | La segunda clase inicialmente solo se probó con DOM simulado (`tests/engine-synthetic-test.mjs`). | El motor conserva dependencias de la presentación anfitriona. | Parcialmente atendido: fixture navegable y aislamiento probados en Chrome (`tests/browser-synthetic.html`); faltan ampliaciones y simulaciones en la fixture. |
| ALTO | Un tema guardado como `toString` podía bloquear la reanudación de Estudio. | La validación aceptaba propiedades heredadas del objeto de temas. | Corregido con `Object.hasOwn`; prueba de regresión de motor aprobada. |
| ALTO | Escape no cerraba el diálogo de temporizadores ni restauraba el foco. | El diálogo no participaba en el manejador de cierre. | Corregido y comprobado en Chrome aislado (`tmp/quality-smoke2.txt`), con evento de teclado sintético. |
| MEDIO | Un temporizador con JSON corrupto dejaba de persistir y un concepto desconocido no mostraba aviso. | Se confundía JSON inválido con almacenamiento inaccesible y no se gestionaba destino inválido. | Corregido; prueba de temporizador y navegador aislado aprobadas (`tmp/quality-navigation2.txt`). |
| ALTO | Biblioteca, introducciones de Estudio y ampliaciones mantienen contenido conceptual en estructuras distintas. | La extracción inicial separó configuración, pero no consolidó todas las definiciones. | Abierto |
| ALTO | Las 24 ampliaciones requieren revisión académica y visual integral tras los últimos cambios; las capturas existentes cubren ejemplos concretos. | La profundidad y legibilidad no se demuestran con las pruebas estructurales. | Abierto |
| ALTO | El PDF parametrizado no cuenta con inspección integral ni prueba en varios sistemas operativos. | La comprobación actual cubre dos configuraciones y páginas seleccionadas. | Abierto |
| ALTO | La versión inicial de PDF perdía sangría de código al generar párrafos. | El procesamiento de texto colapsaba espacios. | Corregido con `XPreformatted`; pruebas de extracción aprobadas. Falta inspección integral. |
| ALTO | La ampliación abría Estudio en el último tema visitado y no el de la diapositiva. | Se reutilizaba el control genérico de reanudación. | Corregido mediante apertura contextual; prueba de motor sintético aprobada. Falta regresión independiente en navegador tras el cambio. |
| MEDIO | El primer intento de captura móvil recortó contenido. | Chrome headless impuso un ancho de ventana superior al solicitado. | Repetido con viewport efectivo de 390 px; la vista inicial no desborda. Faltan otros estados. |
| ALTO | El modal de la diapositiva 20 se veía microscópico en móvil (`tmp/phase02-slide20-mobile.png`). | Heredaba la escala 16:9 de `#stage`. | Corregido trasladando el diálogo a `body`; smoke de 24 diapositivas y captura móvil de 390 px con tabla/código desplazables aprobados (`tmp/phase02-correction-smoke.txt`, `tmp/phase02-slide20-mobile2.png`). Falta revisión visual integral. |

Se requiere una revisión independiente final sobre el commit final, incluido contenido académico, privacidad, rutas, foco y resultados de las pruebas reales.
