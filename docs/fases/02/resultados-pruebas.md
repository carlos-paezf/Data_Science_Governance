# Resultados de pruebas de avance

- Pruebas Node: comprobación estática, temporizadores con reloj controlado, progreso, cuestionario, catálogo, motor sintético, contrato de preguntas y comportamiento y foco de ampliaciones: aprobadas en Windows con Node.
- PDF: `python -m unittest tests/test_guide_pdf.py`, dos pruebas aprobadas en Windows; generan dos configuraciones temporales, comprueban metadatos y extracción de sangría. Una inspección parcial mostró el código legible. Falta inspección integral y prueba multiplataforma.
- Chrome aislado: 24 diapositivas, apertura de ampliaciones y contador; búsqueda, filtros, glosario, recarga y reinicio de progreso por clase, y navegación búsqueda → tema → concepto: aprobados antes de los últimos ajustes de contenido. Las evidencias se encuentran en `tmp/phase02-regression-*.txt`, fuera de Git.
- Chrome aislado después del ajuste móvil: 24 ampliaciones, cierre de modal, foco en límites y vista de tabla/código de diapositiva 20 aprobados; capturas `tmp/phase02-slide20-mobile2.png` y `tmp/phase02-slide20-desktop2.png`. La entrada de teclado se simuló con eventos, no pulsaciones físicas.
- Viewports exactos de 1280×720, 1366×768 y 1920×1080: geometría y captura inspeccionada de diapositiva 11; no cubren todos los estados. Estudio inicial inspeccionado en viewport efectivo de 390 px.

Estas son evidencias de avance, no una regresión final sobre un commit final. Quedan pendientes simulaciones y conservación de su estado, segunda clase real, casos de almacenamiento en navegador, enlaces completos, accesibilidad y capturas de todos los componentes exigidos.
