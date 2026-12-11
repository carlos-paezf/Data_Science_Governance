/* Clase sintética SOLO para pruebas del motor. No está en curso.js: no se publica ni se indexa. */
AcademicRegistry.define('99', {
  title: 'Clase sintética de verificación',
  shortTitle: 'Clase 99',
  presentationMinutes: 12,
  guide: { pdf: 'guia-sintetica.pdf', label: 'Guía sintética' },
  lab: { href: 'laboratorio.ipynb', label: 'Laboratorio sintético' },
  topics: [
    { id: 'alfa', name: 'Tema alfa', minutes: 5 },
    { id: 'beta', name: 'Tema beta', minutes: 7 }
  ],
  slides: [
    { id: 'inicio-sintetico', topic: 'alfa', title: 'Inicio sintético' },
    { id: 'contador-sintetico', topic: 'alfa', title: 'Contador sintético' },
    { id: 'cierre-sintetico', topic: 'beta', title: 'Cierre sintético' }
  ],
  topicStudy: {
    alfa: { intro: 'Introducción sintética del tema alfa.', objectives: ['Verificar que el motor lee objetivos de otra clase.'] },
    beta: { intro: 'Introducción sintética del tema beta.', objectives: [] }
  },
  concepts: [
    { id: 'sint-concepto-a', name: 'Concepto sintético A', english: 'Synthetic A', aliases: [], category: 'Fundamentos', topic: 'alfa', definition: 'Definición sintética A.', explanation: 'Explicación sintética A.', example: 'Ejemplo sintético A.', related: ['sint-concepto-b'], slides: ['inicio-sintetico'] },
    { id: 'sint-concepto-b', name: 'Concepto sintético B', english: 'Synthetic B', aliases: [], category: 'Fundamentos', topic: 'beta', definition: 'Definición sintética B.', explanation: 'Explicación sintética B.', example: 'Ejemplo sintético B.', related: ['sint-concepto-a'], slides: ['cierre-sintetico'] }
  ],
  expansions: {
    'inicio-sintetico': { kind: 'academic', context: 'Contexto sintético de inicio.', concepts: ['sint-concepto-a'], guide: { section: 'Sección sintética' }, sections: {
      fundamentos: [{ type: 'p', text: 'Fundamento **sintético** con `código`.' }, { type: 'flow', steps: ['Uno', 'Dos'] }],
      aplicacion: [{ type: 'table', headers: ['A', 'B'], rows: [['1', '2']] }],
      repaso: [{ type: 'question', prompt: '¿Pregunta sintética?', answer: 'Respuesta sintética.' }]
    } },
    'contador-sintetico': { kind: 'administrative', context: 'Diapositiva con estado interactivo.', sections: { fundamentos: [{ type: 'p', text: 'El contador conserva su valor al abrir y cerrar la ampliación.' }] } },
    'cierre-sintetico': { kind: 'academic', context: 'Contexto sintético de cierre.', concepts: ['sint-concepto-b'], sections: {
      fundamentos: [{ type: 'callout', tone: 'warning', text: 'Límite sintético.' }],
      repaso: [{ type: 'question', prompt: '¿Segunda pregunta sintética?', answer: 'Segunda respuesta.' }]
    } }
  },
  questions: [
    { id: 'alfa-01', topic: 'alfa', slide: 'inicio-sintetico', difficulty: 'basica', type: 'conceptual', prompt: 'Pregunta sintética alfa', options: [{ text: 'Opción correcta', feedback: 'Bien.' }, { text: 'Opción incorrecta 1', feedback: 'No.' }, { text: 'Opción incorrecta 2', feedback: 'No.' }], answer: 0, justification: 'Justificación sintética.', concept: 'sint-concepto-a' }
  ],
  resources: []
});
