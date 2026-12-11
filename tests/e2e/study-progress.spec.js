// Autoevaluación, seguimiento local, reinicio y robustez del almacenamiento (puntos 24-29).
import { test, expect, openDeck, registry, storageJson, storageKeys } from './helpers.js';

const strip = s => String(s).replace(/\*\*|`/g, '');
const KEY = 'academic-progress:v1:01';
async function openStudy(page, topic = 'stream') {
  await openDeck(page, `?modo=estudio&tema=${topic}`);
  await expect(page.locator('.study-view')).toBeVisible();
}
const row = (page, topicName) => page.locator('#progreso-01 .topic-table tbody tr').filter({ has: page.locator('th', { hasText: topicName }) });

test.describe('Autoevaluación', () => {
  test('24a · respuesta incorrecta: retroalimentación por opción, respuesta correcta, justificación y enlace al concepto', async ({ page, request }) => {
    await openStudy(page);
    const data = await registry(page);
    const q = data.questions.filter(x => x.topic === 'stream')[0];
    const wrong = q.options.findIndex((_, i) => i !== q.answer);
    const card = page.locator('.quiz-card').first();
    await expect(card).toHaveAttribute('data-question-id', q.id);
    await expect(card.locator('.quiz-feedback')).toBeHidden();
    await expect(card.locator('.quiz-option')).toHaveCount(q.options.length);
    await card.locator('.quiz-option').nth(wrong).click();
    const fb = card.locator('.quiz-feedback');
    await expect(fb).toBeVisible();
    await expect(fb.locator('.quiz-ko')).toHaveText('Aún no.');
    await expect(fb).toContainText(strip(q.options[wrong].feedback).slice(0, 40));
    await expect(fb.locator('.quiz-justification')).toContainText(strip(q.justification).slice(0, 40));
    await expect(fb.locator('.quiz-correct-answer')).toContainText('Respuesta correcta:');
    await expect(card.locator('.quiz-option').nth(wrong)).toHaveClass(/incorrect/);
    await expect(card.locator('.quiz-option').nth(q.answer)).toHaveClass(/correct/);
    for (let i = 0; i < q.options.length; i++) await expect(card.locator('.quiz-option').nth(i)).toBeDisabled();
    const concept = data.concepts.find(c => c.id === q.concept);
    const link = fb.getByRole('link', { name: `Repasar el concepto: ${concept.name}` });
    await expect(link).toBeVisible();
    const href = await link.evaluate(a => a.href);
    expect(href).toContain(`biblioteca/index.html?concepto=${q.concept}`);
    expect((await request.get(href)).status()).toBe(200);
    await expect(card.getByRole('button', { name: 'Intentar de nuevo' })).toBeFocused();
  });

  test('24b · respuesta correcta: «Correcto.», sin bloque de respuesta correcta y se registra el intento', async ({ page }) => {
    await openStudy(page);
    const data = await registry(page);
    const q = data.questions.filter(x => x.topic === 'stream')[0];
    const card = page.locator('.quiz-card').first();
    await card.locator('.quiz-option').nth(q.answer).click();
    await expect(card.locator('.quiz-ok')).toHaveText('Correcto.');
    await expect(card.locator('.quiz-correct-answer')).toHaveCount(0);
    await expect(card.locator('.quiz-justification')).not.toBeEmpty();
    await expect(card.locator('.quiz-history')).toHaveText('Intentos registrados: 1 · aciertos: 1');
    await expect(card.locator('.quiz-option').nth(q.answer)).toHaveAttribute('aria-pressed', 'true');
    expect(await storageJson(page, KEY).then(s => s.attempts)).toEqual([{ questionId: q.id, correct: true }]);
  });

  test('24c · todas las preguntas del curso tienen retroalimentación por opción y concepto existente', async ({ page }) => {
    await openStudy(page);
    const data = await registry(page);
    const ids = new Set(data.concepts.map(c => c.id));
    const bad = data.questions.filter(q => q.options.length < 3 || q.options.some(o => !o.feedback) || !q.justification || !ids.has(q.concept)).map(q => q.id);
    expect(bad).toEqual([]);
  });

  test('25 · repetición de intentos: «Intentar de nuevo», historial acumulado y persistencia', async ({ page }) => {
    await openStudy(page);
    const data = await registry(page);
    const q = data.questions.filter(x => x.topic === 'stream')[0];
    const wrong = q.options.findIndex((_, i) => i !== q.answer);
    const card = page.locator('.quiz-card').first();
    const retry = card.getByRole('button', { name: 'Intentar de nuevo' });
    await expect(retry).toBeHidden();
    await card.locator('.quiz-option').nth(wrong).click();
    await expect(card.locator('.quiz-history')).toHaveText('Intentos registrados: 1 · aciertos: 0');
    await retry.click();
    await expect(card.locator('.quiz-feedback')).toBeHidden();
    await expect(retry).toBeHidden();
    await expect(card.locator('.quiz-option').first()).toBeEnabled();
    await expect(card.locator('.quiz-option').first()).toBeFocused();
    await expect(card.locator('.quiz-option.incorrect, .quiz-option.correct')).toHaveCount(0);
    await card.locator('.quiz-option').nth(q.answer).click();
    await expect(card.locator('.quiz-history')).toHaveText('Intentos registrados: 2 · aciertos: 1');
    await retry.click();
    await card.locator('.quiz-option').nth(wrong).click();
    await expect(card.locator('.quiz-history')).toHaveText('Intentos registrados: 3 · aciertos: 1');
    const state = await storageJson(page, KEY);
    expect(state.attempts.map(a => a.correct)).toEqual([false, true, false]);
    await page.reload();
    await expect(page.locator('.study-view')).toBeVisible();
    await expect(page.locator('.quiz-card').first().locator('.quiz-history')).toHaveText('Intentos registrados: 3 · aciertos: 1');
    await expect(page.locator('.study-summary')).toContainText('1 de');
  });
});

test.describe('Seguimiento local', () => {
  test('26a · visita ≠ estudio confirmado ≠ intento: portal y progreso.html reflejan el estado real', async ({ page }) => {
    // Estado inicial
    await page.goto('index.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progress-01')).toHaveText('Progreso local: 0 de 12 temas estudiados.');
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progreso-01 .state-pendiente')).toHaveCount(12);
    await expect(page.locator('#progreso-01 [role="progressbar"]')).toHaveAttribute('aria-valuenow', '0');
    await expect(page.locator('#progreso-01')).toContainText('0 de 12 temas marcados como estudiados · 0 visitados · 0 de');

    // Abrir la presentación y avanzar NO cuenta como visita; abrir una ampliación sí
    await openDeck(page, '?diapositiva=batch-streaming');
    expect((await storageJson(page, KEY))?.visited ?? []).toEqual([]);
    await page.keyboard.press('n');
    await page.keyboard.press('Escape');
    let state = await storageJson(page, KEY);
    expect(state.visited).toEqual(['stream']);
    expect(state.studied).toEqual([]);
    expect(state.lastTopic).toBe('stream');
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(row(page, 'Batch, streaming y capacidad').locator('.state')).toHaveText('visitado');
    await expect(page.locator('#progreso-01 [role="progressbar"]')).toHaveAttribute('aria-valuenow', '0');
    await expect(page.locator('#progreso-01')).toContainText('0 de 12 temas marcados como estudiados · 1 visitados');

    // Marcar como estudiado en modo Estudio
    await openStudy(page, 'stream');
    await page.getByRole('button', { name: 'Marcar tema como estudiado' }).first().click();
    await expect(page.getByRole('button', { name: '✓ Tema marcado como estudiado' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.study-nav button[data-topic="stream"] .topic-status')).toHaveText('estudiado');
    await expect(page.locator('.study-summary')).toContainText('1 de 12 temas marcados como estudiados');
    state = await storageJson(page, KEY);
    expect(state.studied).toEqual(['stream']);

    // Un intento no marca el tema como estudiado de otro tema
    await page.locator('.study-nav button[data-topic="fund"]').click();
    await expect(page.locator('.study-nav button[data-topic="fund"] .topic-status')).toHaveText('visitado');
    const data = await registry(page);
    const q = data.questions.filter(x => x.topic === 'fund')[0];
    await page.locator('.quiz-card').first().locator('.quiz-option').nth(q.answer).click();
    state = await storageJson(page, KEY);
    expect(state.studied).toEqual(['stream']);
    expect(state.attempts).toHaveLength(1);

    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(row(page, 'Batch, streaming y capacidad').locator('.state')).toHaveText('estudiado');
    await expect(row(page, 'Fundamentos del dato').locator('.state')).toHaveText('visitado');
    await expect(row(page, 'Fundamentos del dato')).toContainText('1/');
    await expect(page.locator('#progreso-01 [role="progressbar"]')).toHaveAttribute('aria-valuenow', '1');
    await expect(page.locator('#progreso-01')).toContainText('1 de 12 temas marcados como estudiados · 2 visitados · 1 de');
    // «Retomar» el último tema visitado (fund)
    await expect(page.getByRole('link', { name: 'Retomar «Fundamentos del dato»' })).toHaveAttribute('href', /tema=fund$/);

    await page.goto('index.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progress-01')).toHaveText('Progreso local: 1 de 12 temas estudiados.');
    const resume = page.getByRole('link', { name: /Modo Estudio · retomar «Fundamentos del dato»/ });
    await expect(resume).toHaveAttribute('href', /modo=estudio&tema=fund$/);
    await resume.click();
    await expect(page.locator('.study-view .study-content h2')).toHaveText('Fundamentos del dato');
  });

  test('26b · ?modo=estudio sin tema retoma el último tema visitado', async ({ page }) => {
    await openStudy(page, 'store');
    await page.goto('clases/01/presentacion.html?modo=estudio');
    await expect(page.locator('.study-view .study-content h2')).toHaveText('Almacenamiento y uso');
    await expect(page.locator('.study-warning')).toHaveCount(0);
  });

  test('26c · desmarcar un tema estudiado lo devuelve a «visitado»', async ({ page }) => {
    await openStudy(page, 'close');
    const mark = page.locator('.study-mark');
    await mark.click();
    await expect(page.locator('.study-nav button[data-topic="close"] .topic-status')).toHaveText('estudiado');
    await mark.click();
    await expect(mark).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.study-nav button[data-topic="close"] .topic-status')).toHaveText('visitado');
    expect((await storageJson(page, KEY)).studied).toEqual([]);
  });

  test('26d · el estado visto en el modo Estudio coincide en ampliación/estudio de otras pestañas del mismo origen', async ({ page, context }) => {
    await openStudy(page, 'profile');
    await page.locator('.study-mark').click();
    const other = await context.newPage();
    await other.goto('progreso.html');
    await other.locator('body[data-ready="true"]').waitFor();
    await expect(other.locator('#progreso-01 tbody tr').filter({ hasText: 'Data Profiling' }).locator('.state')).toHaveText('estudiado');
    await other.close();
  });
});

test.describe('Reinicio de progreso', () => {
  const seed = async page => {
    await page.addInitScript(() => {
      if (localStorage.getItem('__seeded')) return;
      localStorage.setItem('__seeded', '1');
      localStorage.setItem('academic-progress:v1:01', JSON.stringify({ visited: ['fund', 'stream'], studied: ['stream'], lastTopic: 'stream', attempts: [{ questionId: 'x', correct: true }] }));
      localStorage.setItem('academic-progress:v1:99', JSON.stringify({ visited: ['alfa'], studied: [], lastTopic: 'alfa', attempts: [] }));
    });
  };

  test('27a · reiniciar el progreso de la clase pide confirmación; cancelar no cambia nada; aceptar solo borra esa clase', async ({ page }) => {
    await seed(page);
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(row(page, 'Batch, streaming y capacidad').locator('.state')).toHaveText('estudiado');
    // Cancelar
    const messages = [];
    page.once('dialog', d => { messages.push(d.message()); d.dismiss(); });
    await page.getByRole('button', { name: 'Reiniciar progreso de la Clase 01' }).click();
    expect(messages[0]).toContain('Clase 01');
    await expect(row(page, 'Batch, streaming y capacidad').locator('.state')).toHaveText('estudiado');
    expect((await storageJson(page, KEY)).studied).toEqual(['stream']);
    // Aceptar
    page.once('dialog', d => d.accept());
    await page.getByRole('button', { name: 'Reiniciar progreso de la Clase 01' }).click();
    await expect(page.locator('#status')).toHaveText('Se reinició el progreso de la Clase 01.');
    await expect(page.locator('#progreso-01 .state-pendiente')).toHaveCount(12);
    expect(await storageJson(page, KEY)).toEqual({ visited: [], studied: [], lastTopic: null, attempts: [] });
    expect((await storageJson(page, 'academic-progress:v1:99')).visited).toEqual(['alfa']);
    await expect(page.getByRole('link', { name: /Retomar/ })).toHaveCount(0);
  });

  test('27b · reinicio global de las clases publicadas con confirmación', async ({ page }) => {
    await seed(page);
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    page.once('dialog', d => d.dismiss());
    await page.locator('#reset-all').click();
    expect((await storageJson(page, KEY)).studied).toEqual(['stream']);
    page.once('dialog', d => { expect(d.message()).toContain('todas las clases'); d.accept(); });
    await page.locator('#reset-all').click();
    await expect(page.locator('#status')).toHaveText('Se reinició el progreso de todas las clases.');
    expect(await storageJson(page, KEY)).toEqual({ visited: [], studied: [], lastTopic: null, attempts: [] });
    await expect(page.locator('#progreso-01 .state-pendiente')).toHaveCount(12);
    await page.goto('index.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progress-01')).toHaveText('Progreso local: 0 de 12 temas estudiados.');
  });
});

test.describe('Robustez del almacenamiento', () => {
  test('28a · progreso y contadores corruptos: no se rompe y se avisa de la recuperación', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('academic-progress:v1:01', '{no es json');
      localStorage.setItem('academic-timer:v1:01:presentacion', 'xx{');
      localStorage.setItem('academic-timer:v1:01:fund', JSON.stringify({ durationMs: 'mucho', remainingMs: -1, running: 'sí' }));
    });
    await openDeck(page);
    await expect(page.locator('#toast')).toBeVisible();
    await expect(page.locator('#toast')).toContainText('Se descartó un registro de progreso dañado');
    await expect(page.locator('.v3-timers button').nth(0)).toContainText('90:00');
    await expect(page.locator('.v3-timers button').nth(1)).toContainText('12:00');
    // Sigue funcionando: ampliación, estudio y progreso se guardan de nuevo
    await page.keyboard.press('n');
    await expect(page.locator('#notes')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('e');
    await expect(page.locator('.study-summary')).toContainText('0 de 12 temas marcados como estudiados');
    await page.keyboard.press('Escape');
  });

  test('28b · JSON válido con estructura inesperada se sanea sin error', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('academic-progress:v1:01', JSON.stringify({ visited: 'x', studied: [1, 'stream', null], lastTopic: 7, attempts: [{ questionId: 3 }, { questionId: 'a', correct: true }, null] }));
    });
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progreso-01')).toContainText('1 de 12 temas marcados como estudiados');
    await openDeck(page, '?modo=estudio');
    await expect(page.locator('.study-view .study-content h2')).toBeVisible();
  });

  test('28c · portal y progreso.html con datos corruptos cargan con progreso vacío', async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem('academic-progress:v1:01', '[[['); });
    await page.goto('index.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progress-01')).toHaveText('Progreso local: 0 de 12 temas estudiados.');
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progreso-01 .state-pendiente')).toHaveCount(12);
  });

  test('29a · almacenamiento no disponible (getItem/setItem lanzan): presentación y estudio funcionan y avisan', async ({ page }) => {
    await page.addInitScript(() => {
      const deny = () => { throw new DOMException('Acceso denegado', 'SecurityError'); };
      Storage.prototype.setItem = deny;
      Storage.prototype.getItem = deny;
    });
    await openDeck(page);
    await expect(page.locator('.v3-timers button').nth(0)).toContainText('90:00');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#count')).toHaveText('02 / 24');
    await page.keyboard.press('n');
    await expect(page.locator('#notes')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('e');
    await expect(page.locator('.study-summary')).toContainText('El almacenamiento local no está disponible');
    await page.locator('.study-mark').click();
    await expect(page.locator('.study-nav button[aria-current="true"] .topic-status')).toHaveText('estudiado');
    await page.keyboard.press('Escape');
    // Los contadores funcionan en memoria
    await page.keyboard.press('t');
    await page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions .primary').click();
    await expect(page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions .primary')).toHaveText('Pausar');
  });

  test('29b · acceder a window.localStorage lanza (cookies bloqueadas): portal y progreso avisan sin romperse', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Bloqueado', 'SecurityError'); } });
    });
    await page.goto('index.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#progress-01')).toContainText('El almacenamiento local no está disponible');
    await page.goto('progreso.html');
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#status')).toContainText('El almacenamiento local no está disponible');
    await expect(page.locator('#progreso-01 .topic-table tbody tr')).toHaveCount(12);
    await openDeck(page);
    await page.keyboard.press('n');
    await expect(page.locator('#notes')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('e');
    await expect(page.locator('.study-summary')).toContainText('El almacenamiento local no está disponible');
  });

  test('29c · cuota excedida al escribir (setItem lanza QuotaExceededError): la aplicación sigue funcionando', async ({ page }) => {
    await page.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k.startsWith('academic-')) throw new DOMException('Cuota', 'QuotaExceededError');
        return original.call(this, k, v);
      };
    });
    await openDeck(page, '?modo=estudio&tema=stream');
    await page.locator('.study-mark').click();
    await expect(page.locator('.study-nav button[data-topic="stream"] .topic-status')).toHaveText('estudiado');
    expect(await storageKeys(page, 'academic-progress')).toEqual([]);
  });
});
