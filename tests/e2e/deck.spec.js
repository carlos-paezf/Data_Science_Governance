// Presentación de la Clase 01: navegación, ampliaciones, modos, teclado, foco y simulaciones (puntos 2-11, 23).
import { test, expect, openDeck, registry, norm, slideLabel, TOTAL, P01, openNotes, installClock, freezeClock } from './helpers.js';

test.describe('Navegación de diapositivas', () => {
  test('02a · las 24 diapositivas se recorren con ArrowRight, End y Home', async ({ page }) => {
    await openDeck(page);
    const slides = (await registry(page)).slides;
    expect(slides).toHaveLength(TOTAL);
    await expect(page.locator('#count')).toHaveText(slideLabel(0));
    for (let i = 0; i < TOTAL; i++) {
      await expect(page.locator('#count'), `contador en la diapositiva ${i + 1}`).toHaveText(slideLabel(i));
      await expect(page.locator('.slide.active')).toHaveCount(1);
      const dataTitle = norm(await page.locator('.slide.active').getAttribute('data-title'));
      await expect(page, `título del documento ${i + 1}`).toHaveTitle(new RegExp(`^${i + 1} · ${dataTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
      expect(dataTitle).toBe(norm(slides[i].title));
      if (i < TOTAL - 1) await page.keyboard.press('ArrowRight');
    }
    await expect(page.locator('#next')).toBeDisabled();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#count')).toHaveText(slideLabel(TOTAL - 1));
    await page.keyboard.press('Home');
    await expect(page.locator('#count')).toHaveText(slideLabel(0));
    await expect(page.locator('#prev')).toBeDisabled();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#count')).toHaveText(slideLabel(0));
    await page.keyboard.press('End');
    await expect(page.locator('#count')).toHaveText(slideLabel(TOTAL - 1));
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#count')).toHaveText(slideLabel(TOTAL - 2));
    await page.keyboard.press('PageUp');
    await expect(page.locator('#count')).toHaveText(slideLabel(TOTAL - 3));
    await page.keyboard.press('PageDown');
    await expect(page.locator('#count')).toHaveText(slideLabel(TOTAL - 2));
  });

  test('02b · los botones anterior/siguiente navegan y actualizan contador, título y barra', async ({ page }) => {
    await openDeck(page);
    for (let i = 1; i < TOTAL; i++) {
      await page.locator('#next').click();
      await expect(page.locator('#count')).toHaveText(slideLabel(i));
    }
    await expect(page.locator('#next')).toBeDisabled();
    await expect(page.locator('#navProgress')).toHaveCSS('width', /^\d/);
    for (let i = TOTAL - 2; i >= 0; i--) {
      await page.locator('#prev').click();
      await expect(page.locator('#count')).toHaveText(slideLabel(i));
    }
    await expect(page.locator('#prev')).toBeDisabled();
  });

  test('02c · solo la diapositiva activa es accesible (aria-hidden/inert) y la URL refleja la diapositiva', async ({ page }) => {
    await openDeck(page);
    const slides = (await registry(page)).slides;
    await page.locator('#next').click();
    const state = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => ({ hidden: s.getAttribute('aria-hidden'), inert: s.inert })));
    state.forEach((s, i) => { expect(s.hidden).toBe(i === 1 ? 'false' : 'true'); expect(s.inert).toBe(i !== 1); });
    await expect.poll(() => new URL(page.url()).searchParams.get('diapositiva')).toBe(slides[1].id);
  });

  test('config · los title de config.js coinciden con data-title de cada .slide', async ({ page }) => {
    await openDeck(page);
    const { configured, dom } = await page.evaluate(() => ({
      configured: window.AcademicRegistry.get('01').slides.map(s => s.title),
      dom: [...document.querySelectorAll('.slide')].map(s => s.dataset.title)
    }));
    expect(dom).toHaveLength(configured.length);
    const mismatches = dom.map((t, i) => ({ i: i + 1, dom: norm(t), config: norm(configured[i]) })).filter(x => x.dom !== x.config);
    expect(mismatches).toEqual([]);
  });
});

test.describe('Ampliaciones', () => {
  test('03 · las 24 ampliaciones abren con título coherente, pestañas con contenido y sin desbordamiento horizontal', async ({ page }) => {
    await openDeck(page);
    const data = await registry(page);
    const problems = [];
    for (let i = 0; i < TOTAL; i++) {
      const slide = data.slides[i];
      const exp = data.expansions[slide.id];
      await page.locator('#noteBtn').click();
      const dialog = page.locator('#notes');
      await expect(dialog, `ampliación ${i + 1}`).toBeVisible();
      const slideTitle = norm(await page.locator('.slide.active').getAttribute('data-title'));
      const heading = norm(await dialog.locator('.expansion-head h2').innerText());
      if (heading !== slideTitle) problems.push(`#${i + 1}: título «${heading}» != «${slideTitle}»`);
      if (!exp) { problems.push(`#${i + 1}: sin ampliación publicada`); await page.keyboard.press('Escape'); await page.keyboard.press('ArrowRight'); continue; }
      const tabs = dialog.getByRole('tab');
      const labels = (await tabs.allInnerTexts()).map(t => t.trim());
      const expected = [['fundamentos', 'Fundamentos'], ['aplicacion', 'Aplicación'], ['repaso', 'Repaso']].filter(([k]) => (exp.sections[k] || []).length).map(([, l]) => l);
      if (JSON.stringify(labels) !== JSON.stringify(expected)) problems.push(`#${i + 1}: pestañas ${labels} != ${expected}`);
      if (exp.kind === 'academic' && labels.length !== 3) problems.push(`#${i + 1}: ampliación académica sin las tres pestañas (${labels})`);
      for (let t = 0; t < labels.length; t++) {
        await tabs.nth(t).click();
        await expect(tabs.nth(t)).toHaveAttribute('aria-selected', 'true');
        const body = dialog.locator('.expansion-body');
        const text = (await body.innerText()).trim();
        if (!text) problems.push(`#${i + 1} ${labels[t]}: contenido vacío`);
        const m = await body.evaluate(n => ({ s: n.scrollWidth, c: n.clientWidth }));
        if (m.s > m.c) problems.push(`#${i + 1} ${labels[t]}: desbordamiento horizontal ${m.s}>${m.c}`);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      if (i < TOTAL - 1) await page.keyboard.press('ArrowRight');
    }
    expect(problems).toEqual([]);
  });

  test('03b · la tecla n abre la ampliación y el botón #noteBtn también; contexto y conceptos presentes', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming');
    const dialog = await openNotes(page);
    await expect(dialog.locator('.expansion-context')).not.toBeEmpty();
    await expect(dialog.locator('.concept-chips a').first()).toBeVisible();
    await expect(dialog).toHaveAttribute('role', 'dialog');
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.locator('#noteBtn').click();
    await expect(dialog).toBeVisible();
  });

  test('04 · Escape y el botón Cerrar cierran la ampliación, restauran el foco a #noteBtn y conservan la diapositiva', async ({ page }) => {
    await openDeck(page, '?diapositiva=almacenamiento');
    const label = slideLabel(12);
    await expect(page.locator('#count')).toHaveText(label);
    // Con la tecla n
    await openNotes(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#notes')).toBeHidden();
    await expect(page.locator('#noteBtn')).toBeFocused();
    await expect(page.locator('#count')).toHaveText(label);
    // Con clic en el botón y cierre con el botón Cerrar
    await page.locator('#noteBtn').click();
    await expect(page.locator('#notes')).toBeVisible();
    await page.locator('#notes .expansion-close').click();
    await expect(page.locator('#notes')).toBeHidden();
    await expect(page.locator('#noteBtn')).toBeFocused();
    await expect(page.locator('#count')).toHaveText(label);
    // Cierre por clic en el fondo
    await page.locator('#noteBtn').click();
    await page.locator('#notes').click({ position: { x: 4, y: 4 } });
    await expect(page.locator('#notes')).toBeHidden();
    await expect(page.locator('#noteBtn')).toBeFocused();
    // La URL ya no contiene ampliacion
    await expect.poll(() => new URL(page.url()).searchParams.has('ampliacion')).toBe(false);
  });

  test('05a · las pestañas se navegan con flechas, Home y End (role=tab, aria-selected, foco itinerante)', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming');
    const dialog = await openNotes(page);
    const tabs = dialog.getByRole('tab');
    await expect(tabs).toHaveCount(3);
    await expect(dialog.getByRole('tablist')).toBeVisible();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await tabs.nth(0).focus();
    await expect(dialog.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'expansion-tab-fundamentos');
    const before = await dialog.getByRole('tabpanel').innerText();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'false');
    await expect(tabs.nth(0)).toHaveAttribute('tabindex', '-1');
    expect(await dialog.getByRole('tabpanel').innerText()).not.toBe(before);
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight'); // da la vuelta
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowLeft'); // vuelta hacia atrás
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(2)).toBeFocused();
  });

  test('05b · Ampliación anterior/siguiente cambia de diapositiva, título, contador y URL', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming');
    const data = await registry(page);
    const dialog = await openNotes(page);
    await dialog.getByRole('button', { name: 'Ampliación siguiente →' }).click();
    await expect(dialog.locator('.expansion-head h2')).toHaveText(norm(data.slides[11].title));
    await expect(page.locator('#count')).toHaveText(slideLabel(11));
    await expect.poll(() => new URL(page.url()).searchParams.get('diapositiva')).toBe(data.slides[11].id);
    await dialog.getByRole('button', { name: '← Ampliación anterior' }).click();
    await dialog.getByRole('button', { name: '← Ampliación anterior' }).click();
    await expect(dialog.locator('.expansion-head h2')).toHaveText(norm(data.slides[9].title));
    await expect(page.locator('#count')).toHaveText(slideLabel(9));
    // Límites
    await page.keyboard.press('Escape');
    await page.keyboard.press('Home');
    await openNotes(page);
    await expect(dialog.getByRole('button', { name: '← Ampliación anterior' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await page.keyboard.press('End');
    await openNotes(page);
    await expect(dialog.getByRole('button', { name: 'Ampliación siguiente →' })).toBeDisabled();
  });

  test('05c · tras pulsar Ampliación siguiente/anterior el foco permanece dentro del diálogo', async ({ page }) => {
    // Regresión del defecto D1: antes se enfocaban los botones del render anterior y el foco caía en <body>.
    await openDeck(page, '?diapositiva=batch-streaming');
    const dialog = await openNotes(page);
    await dialog.getByRole('button', { name: 'Ampliación siguiente →' }).click();
    await expect(dialog.locator('.expansion-head h2')).toHaveText(norm((await registry(page)).slides[11].title));
    const inside = await page.evaluate(() => document.getElementById('notes').contains(document.activeElement));
    expect(inside, 'el foco debe permanecer en el diálogo').toBe(true);
  });
});

test.describe('Modos', () => {
  test('06 · modo Presentación por defecto: sin estudio, barra, contadores y una diapositiva activa', async ({ page }) => {
    await openDeck(page);
    await expect(page.locator('.study-view')).toBeHidden();
    await expect(page.locator('body')).not.toHaveClass(/study-open/);
    await expect(page.locator('.slide.active')).toBeVisible();
    await expect(page.locator('nav.nav')).toBeVisible();
    for (const id of ['#prev', '#next', '#index', '#noteBtn', '#studyBtn', '#full']) await expect(page.locator(id)).toBeVisible();
    await expect(page.locator('.v3-timers button')).toHaveCount(2);
    await expect(page.locator('#notes')).toBeHidden();
    const params = new URL(page.url()).searchParams;
    expect(params.get('diapositiva')).toBe('introduccion');
    expect(params.has('modo')).toBe(false);
  });

  test('07a · modo Estudio ?modo=estudio&tema=stream: navegación de temas, secciones, conceptos y autoevaluación', async ({ page }) => {
    await openDeck(page, '?modo=estudio&tema=stream');
    const data = await registry(page);
    const view = page.locator('.study-view');
    await expect(view).toBeVisible();
    await expect(page.locator('body')).toHaveClass(/study-open/);
    await expect(view.locator('.study-nav button')).toHaveCount(data.topics.length);
    await expect(view.locator('.study-nav button[data-topic="stream"]')).toHaveAttribute('aria-current', 'true');
    await expect(view.locator('.study-content h2')).toHaveText('Batch, streaming y capacidad');
    const slidesOfTopic = data.slides.filter(s => s.topic === 'stream');
    await expect(view.locator('.study-slide')).toHaveCount(slidesOfTopic.length);
    for (const s of slidesOfTopic) {
      const section = view.locator(`#estudio-${s.id}`);
      await expect(section).toHaveCount(1);
      await expect(section.locator('.study-part-title').first()).toBeVisible();
    }
    await expect(view.locator('.study-toc a').first()).toBeVisible();
    const conceptsOfTopic = data.concepts.filter(c => c.topic === 'stream');
    await expect(view.locator('.study-concepts dt')).toHaveCount(conceptsOfTopic.length);
    await expect(view.locator('.study-concepts dt a').first()).toHaveAttribute('href', /biblioteca\/index\.html\?concepto=/);
    const questionsOfTopic = data.questions.filter(q => q.topic === 'stream');
    await expect(view.locator('.study-quiz h3')).toHaveText('Autoevaluación formativa');
    await expect(view.locator('.quiz-card')).toHaveCount(questionsOfTopic.length);
    await expect(view.locator('.study-intro')).not.toBeEmpty();
    await expect(view.locator('.study-objectives li').first()).toBeVisible();
    await expect.poll(() => { const p = new URL(page.url()).searchParams; return `${p.get('modo')}|${p.get('tema')}`; }).toBe('estudio|stream');
    // Cambiar de tema desde la navegación
    await view.locator('.study-nav button[data-topic="fund"]').click();
    await expect(view.locator('.study-content h2')).toHaveText('Fundamentos del dato');
    await expect(view.locator('.study-nav button[data-topic="fund"]')).toHaveAttribute('aria-current', 'true');
    // Volver a la presentación
    await view.getByRole('button', { name: 'Volver a la presentación' }).click();
    await expect(view).toBeHidden();
    await expect(page.locator('body')).not.toHaveClass(/study-open/);
    await expect.poll(() => new URL(page.url()).searchParams.get('modo')).toBe(null);
  });

  test('07b · «Estudiar este tema» desde la ampliación abre el tema de la diapositiva', async ({ page }) => {
    await openDeck(page, '?diapositiva=perfilamiento');
    const dialog = await openNotes(page);
    await dialog.getByRole('button', { name: 'Estudiar este tema' }).click();
    await expect(dialog).toBeHidden();
    const view = page.locator('.study-view');
    await expect(view).toBeVisible();
    await expect(view.locator('.study-content h2')).toHaveText('Data Profiling');
    await expect(view.locator('.study-nav button[data-topic="profile"]')).toHaveAttribute('aria-current', 'true');
    await expect.poll(() => new URL(page.url()).searchParams.get('tema')).toBe('profile');
    // La diapositiva «perfilamiento» es la primera del tema: su sección existe
    await expect(view.locator('#estudio-perfilamiento')).toHaveCount(1);
  });

  test('07c · «Estudiar este tema» en una diapositiva de otro tema abre ese tema y enfoca su sección', async ({ page }) => {
    await openDeck(page, '?diapositiva=simulacion-procesamiento');
    const dialog = await openNotes(page);
    await dialog.getByRole('button', { name: 'Estudiar este tema' }).click();
    const view = page.locator('.study-view');
    await expect(view.locator('.study-content h2')).toHaveText('Batch, streaming y capacidad');
    await expect(view.locator('#estudio-simulacion-procesamiento')).toBeInViewport();
  });

  test('07d · el botón Modo Estudio y la tecla e abren el tema activo; «Ver diapositiva» vuelve a la presentación', async ({ page }) => {
    await openDeck(page, '?diapositiva=calidad');
    await page.locator('#studyBtn').click();
    const view = page.locator('.study-view');
    await expect(view.locator('.study-content h2')).toHaveText('Calidad por diseño');
    await view.getByRole('button', { name: 'Ver diapositiva' }).first().click();
    await expect(view).toBeHidden();
    await expect(page.locator('#count')).toHaveText(slideLabel(9));
    await page.keyboard.press('Home');
    await page.keyboard.press('e');
    await expect(view.locator('.study-content h2')).toHaveText('Fundamentos del dato');
  });
});

test.describe('Teclado y diálogos', () => {
  test('08 · atajos globales (o, n, t, e, f) abren su panel y no rompen la navegación', async ({ page }) => {
    await openDeck(page);
    await page.keyboard.press('o');
    await expect(page.locator('#overview')).toBeVisible();
    await expect(page.locator('#overview .overview-grid button')).toHaveCount(TOTAL);
    // Con un diálogo abierto, las flechas no cambian de diapositiva
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#count')).toHaveText(slideLabel(0));
    await page.locator('#overview .overview-grid button').nth(7).click();
    await expect(page.locator('#overview')).toBeHidden();
    await expect(page.locator('#count')).toHaveText(slideLabel(7));
    await page.keyboard.press('n');
    await expect(page.locator('#notes')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('t');
    await expect(page.locator('#timerDialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#timerDialog')).toBeHidden();
    await page.keyboard.press('e');
    await expect(page.locator('.study-view')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.study-view')).toBeHidden();
    // Mayúsculas también funcionan (se normaliza la tecla)
    await page.keyboard.press('N');
    await expect(page.locator('#notes')).toBeVisible();
    await page.keyboard.press('Escape');
    // f: pantalla completa puede no estar disponible en pruebas; no debe romper la aplicación
    await page.keyboard.press('f');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#count')).toHaveText(slideLabel(8));
    // Los atajos con Ctrl no se interceptan
    await page.keyboard.press('Control+n');
    await expect(page.locator('#notes')).toBeHidden();
  });

  test('08b · con el modo Estudio abierto los atajos globales de la barra (o) no se disparan', async ({ page }) => {
    await openDeck(page, '?modo=estudio&tema=stream');
    // En Estudio hay botones; el índice no se abre por teclado dentro del diálogo de estudio
    await page.keyboard.press('o');
    await expect(page.locator('#overview')).toBeHidden();
  });

  test('09a · foco atrapado y restaurado en la ampliación (Tab y Shift+Tab ciclan dentro)', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming');
    await page.locator('#noteBtn').focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('#notes');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#notes .expansion-close')).toBeFocused();
    const inside = () => page.evaluate(() => document.getElementById('notes').contains(document.activeElement));
    for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); expect(await inside(), `Tab #${i + 1}`).toBe(true); }
    // Shift+Tab desde el primero va al último
    await page.locator('#notes .expansion-close').focus();
    await page.keyboard.press('Shift+Tab');
    const lastIsGuide = await page.evaluate(() => { const a = document.activeElement; return a.tagName === 'A' && a.closest('#notes') !== null && /guia-repaso\.pdf/.test(a.getAttribute('href')); });
    expect(lastIsGuide, 'Shift+Tab desde el primer elemento debe llegar al último (enlace a la guía)').toBe(true);
    await page.keyboard.press('Tab');
    await expect(page.locator('#notes .expansion-close')).toBeFocused();
    for (let i = 0; i < 40; i++) { await page.keyboard.press('Shift+Tab'); expect(await inside(), `Shift+Tab #${i + 1}`).toBe(true); }
    await page.keyboard.press('Escape');
    await expect(page.locator('#noteBtn')).toBeFocused();
  });

  test('09b · foco atrapado y restaurado en el índice, los contadores y el modo Estudio', async ({ page }) => {
    await openDeck(page);
    const cases = [['#index', '#overview', '#index'], ['.v3-timers button >> nth=0', '#timerDialog', '.v3-timers button >> nth=0'], ['#studyBtn', '.study-view', '#studyBtn']];
    for (const [opener, dialogSel, back] of cases) {
      await page.locator(opener).click();
      const dialog = page.locator(dialogSel);
      await expect(dialog, dialogSel).toBeVisible();
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(sel => document.querySelector(sel).contains(document.activeElement), dialogSel), `${dialogSel}: Tab #${i + 1}`).toBe(true);
      }
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Shift+Tab');
        expect(await page.evaluate(sel => document.querySelector(sel).contains(document.activeElement), dialogSel), `${dialogSel}: Shift+Tab #${i + 1}`).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(page.locator(back), `foco restaurado tras ${dialogSel}`).toBeFocused();
    }
  });

  test('09c · con la ampliación abierta los atajos globales (t) no abren otro diálogo y Escape la cierra', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming');
    await page.locator('#noteBtn').click();
    await expect(page.locator('#notes')).toBeVisible();
    // El HUD queda detrás del diálogo modal: se abre el contador por atajo
    await page.keyboard.press('t');
    // La tecla t no debe actuar con un diálogo abierto (el atajo global se ignora)
    await expect(page.locator('#timerDialog')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#notes')).toBeHidden();
  });
});

test.describe('Simulaciones', () => {
  test('10a · diapositiva 12 (batch): pasos, métricas y espera media 1,5 s con lote 4 tras 4 pasos', async ({ page }) => {
    await openDeck(page, '?diapositiva=simulacion-procesamiento');
    await expect(page.locator('#count')).toHaveText(slideLabel(11));
    await expect(page.locator('#batchSize')).toHaveValue('4');
    await expect(page.locator('#batchBack')).toBeDisabled();
    for (let i = 0; i < 4; i++) await page.locator('#batchStep').click();
    const metrics = page.locator('#batchMetrics');
    await expect(metrics).toContainText('Llegados 4');
    await expect(metrics).toContainText('Batch publicados 4');
    await expect(metrics).toContainText('Streaming publicados 4');
    await expect(metrics).toContainText('Espera media batch 1,5 s');
    await expect(page.locator('#batchClock')).toHaveText('t = 4 s');
    await expect(page.locator('#batchNarrative')).toContainText('Se completó un lote');
    // Retroceder y reiniciar
    await page.locator('#batchBack').click();
    await expect(metrics).toContainText('Llegados 3');
    await expect(metrics).toContainText('Batch publicados 0');
    await page.locator('#batchReset').click();
    await expect(page.locator('#batchClock')).toHaveText('t = 0 s');
    await expect(page.locator('#batchNarrative')).toHaveText('Aún no llegan eventos.');
    // Cambiar el tamaño de lote reinicia
    await page.locator('#batchStep').click();
    await page.locator('#batchSize').selectOption('2');
    await expect(page.locator('#batchClock')).toHaveText('t = 0 s');
    for (let i = 0; i < 2; i++) await page.locator('#batchStep').click();
    await expect(metrics).toContainText('Batch publicados 2');
    await expect(metrics).toContainText('Espera media batch 0,5 s');
    // Completar los 12 pasos
    for (let i = 0; i < 10; i++) await page.locator('#batchStep').click();
    await expect(page.locator('#batchStep')).toBeDisabled();
    await expect(page.locator('#batchNarrative')).toContainText('Final: ambas estrategias publicaron los mismos 12 eventos');
  });

  test('10b · reproducción automática del batch avanza con el reloj y se detiene al cambiar de diapositiva', async ({ page }) => {
    await installClock(page);
    await openDeck(page, '?diapositiva=simulacion-procesamiento');
    await freezeClock(page);
    await page.locator('#batchPlay').click();
    await expect(page.locator('#batchPlay')).toContainText('Pausar');
    await page.clock.runFor(1200 * 3);
    await expect(page.locator('#batchClock')).toHaveText('t = 3 s');
    await page.locator('#batchPlay').click();
    await expect(page.locator('#batchPlay')).toContainText('Reproducir');
    await page.clock.runFor(5000);
    await expect(page.locator('#batchClock')).toHaveText('t = 3 s');
    // Reproducir y salir de la diapositiva detiene la simulación
    await page.locator('#batchPlay').click();
    await page.keyboard.press('ArrowRight');
    await page.clock.runFor(5000);
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#batchClock')).toHaveText('t = 3 s');
    await expect(page.locator('#batchPlay')).toContainText('Reproducir');
  });

  test('10c · diapositiva 20 (perfilamiento): recorre los 9 pasos con código, resultado y contador', async ({ page }) => {
    await openDeck(page, '?diapositiva=laboratorio-perfilamiento');
    await expect(page.locator('#count')).toHaveText(slideLabel(19));
    await expect(page.locator('#profileCount')).toHaveText('1 / 9');
    await expect(page.locator('#profileBack')).toBeDisabled();
    await expect(page.locator('#profileResult')).toContainText('Dimensiones');
    await expect(page.locator('#profileResult')).toContainText('6 filas × 4 columnas');
    await expect(page.locator('#profileTable tbody tr')).toHaveCount(6);
    await page.locator('#profileNext').click();
    await expect(page.locator('#profileCount')).toHaveText('2 / 9');
    await expect(page.locator('#profileResult')).toContainText('Valores nulos');
    await expect(page.locator('#profileResult')).toContainText('1 nulo en tenure');
    await expect(page.locator('#profileTable td.bad')).toHaveCount(1);
    await expect(page.locator('#profileCode')).toContainText('df.isna().sum()');
    for (let i = 2; i <= 8; i++) await page.locator('#profileNext').click();
    await expect(page.locator('#profileCount')).toHaveText('9 / 9');
    await expect(page.locator('#profileNext')).toBeDisabled();
    await expect(page.locator('#profileResult')).toContainText('Distribución');
    await expect(page.locator('#profileBars span')).toHaveCount(2);
    await page.locator('#profileBack').click();
    await expect(page.locator('#profileCount')).toHaveText('8 / 9');
    await page.locator('#profileReset').click();
    await expect(page.locator('#profileCount')).toHaveText('1 / 9');
  });

  test('10d · diapositiva 24 (cola): 3 pasos con 10/6 dejan 12 pendientes y se conserva la identidad recibidos = procesados + pendientes', async ({ page }) => {
    await openDeck(page, '?diapositiva=capacidad-cola');
    await expect(page.locator('#count')).toHaveText(slideLabel(23));
    await expect(page.locator('#rateInText')).toHaveText('10');
    await expect(page.locator('#rateOutText')).toHaveText('6');
    for (let i = 0; i < 3; i++) await page.locator('#queueStep').click();
    await expect(page.locator('#queueIn')).toHaveText('30');
    await expect(page.locator('#queueOut')).toHaveText('18');
    await expect(page.locator('#queuePending')).toHaveText('12');
    await expect(page.locator('#queueNote')).toContainText('t = 3 s · 30 recibidos = 18 procesados + 12 pendientes');
    await expect(page.locator('#queueDots i')).toHaveCount(12);
    await page.locator('#queueReset').click();
    await expect(page.locator('#queuePending')).toHaveText('0');
    // Con capacidad mayor que la llegada, la cola se mantiene vacía
    await page.locator('#rateIn').fill('4');
    await page.locator('#rateOut').fill('9');
    await expect(page.locator('#rateInText')).toHaveText('4');
    await page.locator('#queueStep').click();
    await expect(page.locator('#queuePending')).toHaveText('0');
    await expect(page.locator('#queueOut')).toHaveText('4');
  });

  test('10e · diapositiva 5 (ciclo de vida) y 9 (mecanismos) cambian de detalle al elegir', async ({ page }) => {
    await openDeck(page, '?diapositiva=ciclo-vida');
    await expect(page.locator('#count')).toHaveText(slideLabel(4));
    const life = page.locator('#lifeButtons button');
    await expect(life).toHaveCount(6);
    await expect(life.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await life.nth(2).click();
    await expect(life.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(life.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#lifeDetail')).toContainText('Procesar');
    await expect(page.locator('#lifeDetail')).toContainText('Validar tipos');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#count')).toHaveText(slideLabel(8));
    const mech = page.locator('#mechanismButtons button');
    await expect(mech).toHaveCount(4);
    await mech.nth(2).click();
    await expect(mech.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#mechanismCode')).toContainText('GET /api/ventas');
    await expect(page.locator('#mechanismText')).toContainText('interfaz definida');
    await expect(page.locator('#mechanismFlow')).toContainText('Servicio');
    await mech.nth(1).click();
    await expect(page.locator('#mechanismCode')).toContainText('SELECT id, importe FROM ventas');
    await mech.nth(3).click();
    await expect(page.locator('#mechanismCode')).toContainText('venta_creada');
  });

  test('11a · el estado de una simulación se conserva al abrir/cerrar la ampliación y el modo Estudio', async ({ page }) => {
    await openDeck(page, '?diapositiva=simulacion-procesamiento');
    for (let i = 0; i < 4; i++) await page.locator('#batchStep').click();
    await expect(page.locator('#batchMetrics')).toContainText('Espera media batch 1,5 s');
    await openNotes(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#batchMetrics')).toContainText('Espera media batch 1,5 s');
    await expect(page.locator('#batchClock')).toHaveText('t = 4 s');
    // Ampliación → siguiente → anterior no pierde el estado de la simulación al volver
    const dialog = await openNotes(page);
    await dialog.getByRole('button', { name: 'Ampliación siguiente →' }).click();
    await dialog.getByRole('button', { name: '← Ampliación anterior' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#batchClock')).toHaveText('t = 4 s');
    // Modo Estudio
    await page.keyboard.press('e');
    await expect(page.locator('.study-view')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.study-view')).toBeHidden();
    await expect(page.locator('#batchClock')).toHaveText('t = 4 s');
    await expect(page.locator('#batchMetrics')).toContainText('Llegados 4');
    // Estudio abierto desde la URL y luego «Ver diapositiva» de otra diapositiva y vuelta
    await page.keyboard.press('e');
    await page.locator('.study-view').getByRole('button', { name: 'Ver diapositiva' }).first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('Home');
    await page.locator('#index').click();
    await page.locator('#overview .overview-grid button').nth(11).click();
    await expect(page.locator('#batchClock')).toHaveText('t = 4 s');
  });

  test('11b · la simulación de cola y el perfilamiento conservan su estado tras abrir/cerrar ampliación', async ({ page }) => {
    await openDeck(page, '?diapositiva=capacidad-cola');
    for (let i = 0; i < 3; i++) await page.locator('#queueStep').click();
    await openNotes(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#queuePending')).toHaveText('12');
    await page.keyboard.press('e');
    await page.keyboard.press('Escape');
    await expect(page.locator('#queuePending')).toHaveText('12');
    await page.keyboard.press('Home');
    await page.keyboard.press('End');
    await expect(page.locator('#queuePending')).toHaveText('12');
  });
});

test.describe('Navegación profunda de la presentación', () => {
  test('23a · ?diapositiva=batch-streaming&ampliacion=1 abre la ampliación de esa diapositiva', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming&ampliacion=1');
    await expect(page.locator('#count')).toHaveText(slideLabel(10));
    await expect(page.locator('#notes')).toBeVisible();
    await expect(page.locator('#notes .expansion-head h2')).toHaveText('Batch vs. Streaming');
    await expect(page.locator('#notes [role="tab"][aria-selected="true"]')).toHaveText('Fundamentos');
    await expect(page.locator('#notes .expansion-close')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#notes')).toBeHidden();
    await expect(page.locator('#count')).toHaveText(slideLabel(10));
  });

  test('23b · &seccion= selecciona la pestaña inicial', async ({ page }) => {
    await openDeck(page, '?diapositiva=batch-streaming&ampliacion=1&seccion=repaso');
    await expect(page.locator('#notes [role="tab"][aria-selected="true"]')).toHaveText('Repaso');
  });

  test('23c · ?modo=estudio&tema=xxx desconocido muestra aviso y un tema válido', async ({ page }) => {
    await openDeck(page, '?modo=estudio&tema=xxx');
    const view = page.locator('.study-view');
    await expect(view).toBeVisible();
    const warning = view.locator('.study-warning');
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('No se encontró el tema «xxx»');
    await expect(warning).toHaveAttribute('role', 'status');
    await expect(view.locator('.study-nav button[aria-current="true"]')).toHaveCount(1);
    await expect(view.locator('.study-content h2')).toHaveText('Fundamentos del dato');
  });

  test('23d · ?diapositiva=inexistente muestra toast y la primera diapositiva', async ({ page }) => {
    await openDeck(page, '?diapositiva=inexistente');
    await expect(page.locator('#toast')).toBeVisible();
    await expect(page.locator('#toast')).toContainText('No se encontró la diapositiva «inexistente»');
    await expect(page.locator('#count')).toHaveText(slideLabel(0));
    await expect.poll(() => new URL(page.url()).searchParams.get('diapositiva')).toBe('introduccion');
  });

  test('23e · ?diapositiva=inexistente&ampliacion=1 no abre ninguna ampliación', async ({ page }) => {
    await openDeck(page, '?diapositiva=inexistente&ampliacion=1');
    await expect(page.locator('#notes')).toBeHidden();
    await expect(page.locator('#count')).toHaveText(slideLabel(0));
  });

  test('23f · la URL cambia al abrir y cerrar ampliación y estudio (sincronización)', async ({ page }) => {
    await openDeck(page, '?diapositiva=almacenamiento');
    await page.keyboard.press('n');
    await expect.poll(() => new URL(page.url()).searchParams.get('ampliacion')).toBe('1');
    await page.keyboard.press('Escape');
    await expect.poll(() => new URL(page.url()).searchParams.get('ampliacion')).toBe(null);
    await page.keyboard.press('e');
    await expect.poll(() => new URL(page.url()).searchParams.get('modo')).toBe('estudio');
    await page.reload();
    await expect(page.locator('.study-view')).toBeVisible();
    await expect(page.locator('.study-content h2')).toHaveText('Almacenamiento y uso');
  });
});

test.describe('Clase sintética 99 (mismo motor)', () => {
  const synth = '?diapositiva=inicio-sintetico';
  test('99a · funciona con el mismo motor: 3 diapositivas, ampliación, estudio y quiz', async ({ page }) => {
    await openDeck(page, '', 'tests/fixtures/clase-99/presentacion.html');
    await expect(page.locator('#count')).toHaveText('01 / 3');
    await page.keyboard.press('End');
    await expect(page.locator('#count')).toHaveText('03 / 3');
    await expect(page).toHaveTitle(/^3 · Cierre sintético \| Clase 99/);
    await page.keyboard.press('Home');
    const dialog = await openNotes(page);
    await expect(dialog.locator('.expansion-head h2')).toHaveText('Inicio sintético');
    await expect(dialog.getByRole('tab')).toHaveCount(3);
    await expect(dialog.getByRole('tabpanel')).toContainText('Fundamento sintético con código');
    await dialog.getByRole('tab', { name: 'Repaso' }).click();
    await expect(dialog.getByRole('tabpanel')).toContainText('¿Pregunta sintética?');
    await expect(dialog.getByRole('link', { name: 'Guía · Sección sintética' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Estudiar este tema' }).click();
    const view = page.locator('.study-view');
    await expect(view.locator('.study-content h2')).toHaveText('Tema alfa');
    await expect(view.locator('.study-slide')).toHaveCount(2);
    await expect(view.locator('.study-intro')).toHaveText('Introducción sintética del tema alfa.');
    await expect(view.locator('.study-concepts dt')).toHaveCount(1);
    await expect(view.locator('.quiz-card')).toHaveCount(1);
    await view.locator('.quiz-option').nth(1).click();
    await expect(view.locator('.quiz-feedback')).toContainText('Aún no.');
    await expect(view.locator('.quiz-feedback')).toContainText('Justificación sintética.');
    await expect(view.getByRole('link', { name: /Repasar el concepto: Concepto sintético A/ })).toBeVisible();
    await view.getByRole('button', { name: 'Intentar de nuevo' }).click();
    await view.locator('.quiz-option').nth(0).click();
    await expect(view.locator('.quiz-feedback')).toContainText('Correcto.');
    await expect(view.locator('.quiz-history')).toContainText('Intentos registrados: 2 · aciertos: 1');
    await view.locator('.study-nav button[data-topic="beta"]').click();
    await expect(view.locator('.study-quiz')).toContainText('Este bloque no es evaluable');
    // URL de estudio de la clase sintética
    await page.goto(`${'tests/fixtures/clase-99/presentacion.html'}?modo=estudio&tema=beta`);
    await expect(page.locator('.study-view .study-content h2')).toHaveText('Tema beta');
  });

  test('99b · conserva el estado de su simulación (contador) al abrir y cerrar la ampliación', async ({ page }) => {
    await openDeck(page, '?diapositiva=contador-sintetico', 'tests/fixtures/clase-99/presentacion.html');
    const counter = page.locator('#synthCounter');
    await counter.click();
    await counter.click();
    await expect(counter).toHaveText('Pulsado 2');
    const dialog = await openNotes(page);
    await expect(dialog.getByRole('tab')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(counter).toHaveText('Pulsado 2');
    await page.keyboard.press('e');
    await page.keyboard.press('Escape');
    await expect(counter).toHaveText('Pulsado 2');
    void synth;
  });

  test('99c · el tema desconocido y la diapositiva desconocida también muestran aviso en la clase 99', async ({ page }) => {
    await openDeck(page, '?diapositiva=nada', 'tests/fixtures/clase-99/presentacion.html');
    await expect(page.locator('#toast')).toContainText('No se encontró la diapositiva «nada»');
    await page.goto('tests/fixtures/clase-99/presentacion.html?modo=estudio&tema=nada');
    await expect(page.locator('.study-warning')).toContainText('No se encontró el tema «nada»');
  });
});

test.describe('Visualización adaptable (punto 34)', () => {
  test('34a · móvil 390×844: sin desbordamiento horizontal; la ampliación ocupa toda la pantalla', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openDeck(page);
    const data = await registry(page);
    const overflow = [];
    for (let i = 0; i < TOTAL; i++) {
      const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
      if (m.s > m.c) overflow.push(`diapositiva ${i + 1}: documento ${m.s}>${m.c}`);
      await page.locator('#noteBtn').click();
      const panel = page.locator('#notes .modal');
      await expect(panel).toBeVisible();
      const box = await panel.boundingBox();
      if (Math.abs(box.width - 390) > 1 || Math.abs(box.height - 844) > 1) overflow.push(`ampliación ${i + 1}: panel ${box.width}×${box.height}`);
      const tabs = page.locator('#notes').getByRole('tab');
      const n = await tabs.count();
      for (let t = 0; t < n; t++) {
        await tabs.nth(t).click();
        const r = await page.locator('#notes .expansion-body').evaluate(b => ({ s: b.scrollWidth, c: b.clientWidth }));
        if (r.s > r.c) overflow.push(`ampliación ${i + 1} pestaña ${t + 1}: cuerpo ${r.s}>${r.c}`);
        const d = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
        if (d.s > d.c) overflow.push(`ampliación ${i + 1} pestaña ${t + 1}: documento ${d.s}>${d.c}`);
      }
      // El pie (navegación, Estudiar, Guía) debe ser alcanzable desplazando el panel y quedar dentro de la pantalla
      await page.locator('#notes .expansion-foot').scrollIntoViewIfNeeded();
      const foot = await page.locator('#notes .expansion-foot').boundingBox();
      if (foot.y + foot.height > 844 + 1 || foot.y < 0) overflow.push(`ampliación ${i + 1}: pie inalcanzable (y=${foot.y}, h=${foot.height})`);
      const panelOverflow = await panel.evaluate(n => n.scrollWidth > n.clientWidth);
      if (panelOverflow) overflow.push(`ampliación ${i + 1}: el panel desborda horizontalmente`);
      await page.keyboard.press('Escape');
      if (i < TOTAL - 1) await page.keyboard.press('ArrowRight');
    }
    expect(data.slides).toHaveLength(TOTAL);
    expect(overflow).toEqual([]);
  });

  test('34b · móvil 390×844: modo Estudio sin desbordamiento horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = [];
    const topics = ['fund', 'acq', 'src', 'quality', 'stream', 'store', 'pausa', 'case', 'profile', 'activity', 'close', 'resources'];
    for (const topic of topics) {
      await openDeck(page, `?modo=estudio&tema=${topic}`);
      await expect(page.locator('.study-view')).toBeVisible();
      const m = await page.evaluate(() => {
        const v = document.querySelector('.study-view');
        return { doc: [document.documentElement.scrollWidth, document.documentElement.clientWidth], view: [v.scrollWidth, v.clientWidth] };
      });
      if (m.doc[0] > m.doc[1]) overflow.push(`${topic}: documento ${m.doc}`);
      if (m.view[0] > m.view[1]) overflow.push(`${topic}: vista de estudio ${m.view}`);
    }
    expect(overflow).toEqual([]);
  });

  for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    test(`34c · ${w}×${h}: las 24 diapositivas caben sin desbordamiento horizontal ni vertical`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await openDeck(page);
      const problems = [];
      for (let i = 0; i < TOTAL; i++) {
        const m = await page.evaluate(() => {
          const slide = document.querySelector('.slide.active');
          const r = slide.getBoundingClientRect();
          const doc = document.documentElement;
          let inner = 0;
          // Contenido interno que sobresale de la diapositiva activa
          slide.querySelectorAll('*').forEach(n => {
            const b = n.getBoundingClientRect();
            if (b.width && b.height && (b.right > r.right + 2 || b.bottom > r.bottom + 2 || b.left < r.left - 2)) inner++;
          });
          return { docOverflow: doc.scrollWidth > doc.clientWidth || doc.scrollHeight > doc.clientHeight, right: r.right, bottom: r.bottom, left: r.left, top: r.top, inner, sw: slide.scrollWidth, cw: slide.clientWidth, sh: slide.scrollHeight, ch: slide.clientHeight };
        });
        if (m.docOverflow) problems.push(`#${i + 1}: el documento desborda`);
        if (m.right > w + 1 || m.bottom > h + 1 || m.left < -1 || m.top < -1) problems.push(`#${i + 1}: diapositiva fuera del viewport (${Math.round(m.left)},${Math.round(m.top)})-(${Math.round(m.right)},${Math.round(m.bottom)})`);
        if (m.sw > m.cw + 1 || m.sh > m.ch + 1) problems.push(`#${i + 1}: contenido desborda la diapositiva (${m.sw}×${m.sh} > ${m.cw}×${m.ch})`);
        if (m.inner) problems.push(`#${i + 1}: ${m.inner} elementos sobresalen de la diapositiva`);
        if (i < TOTAL - 1) await page.keyboard.press('ArrowRight');
      }
      expect(problems).toEqual([]);
    });
  }
});

test('35a · sin errores de consola ni pageerror al recorrer la presentación, ampliaciones y estudio', async ({ page, problems }) => {
  await openDeck(page);
  for (let i = 0; i < TOTAL; i++) {
    await page.keyboard.press('n');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowRight');
  }
  await page.keyboard.press('e');
  await page.keyboard.press('Escape');
  await page.goto(P01 + '?diapositiva=nope&ampliacion=1');
  await page.goto(P01 + '?modo=estudio&tema=nope');
  expect(problems).toEqual([]);
});
