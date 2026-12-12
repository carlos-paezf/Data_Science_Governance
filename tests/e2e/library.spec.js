// Biblioteca, glosario y buscador (puntos 18-22, y 23 para ?concepto).
import { test, expect, registry, storageKeys, publishedConceptCount } from './helpers.js';

const LIB = 'biblioteca/index.html';
const GLOS = 'biblioteca/glosario.html';
async function openLib(page, query = '') {
  await page.goto(`${LIB}${query}`);
  await page.locator('body[data-ready="true"]').waitFor();
}
async function openGlos(page, query = '') {
  await page.goto(`${GLOS}${query}`);
  await page.locator('body[data-ready="true"]').waitFor();
}
const resultTitles = page => page.locator('#results article h3').allInnerTexts();

test.describe('Biblioteca', () => {
  test('18a · exploración sin consulta: agrupada por clase y tema, sin la clase 99 ni clases planificadas', async ({ page }) => {
    await openLib(page);
    const data = await registry(page);
    await expect(page.locator('#status')).toContainText('elementos publicados');
    const headings = await page.evaluate(() => window.AcademicCourse.classes.filter(c => c.status === 'published').map(c => `Clase ${c.id} · ${c.title}`));
    expect(headings.length).toBeGreaterThanOrEqual(3);
    await expect(page.locator('#results .group > h2')).toHaveText(headings);
    const subgroups = page.locator('#results .subgroup > h3');
    expect(await subgroups.count()).toBeGreaterThan(5);
    await expect(page.locator('#results .subgroup h3 a').first()).toHaveAttribute('href', /presentacion\.html\?modo=estudio&tema=/);
    await expect(page.locator('#clase option')).toHaveText(['Todas', ...headings]);
    await expect(page.locator('#results')).not.toContainText('Clase 99');
    await expect(page.locator('#results')).not.toContainText(/Concepto sintético|Clase 99/);
    expect(data.concepts.length).toBeGreaterThan(40);
  });

  test('18b · explorar por clase y tema: el filtro de tema solo muestra elementos de ese tema', async ({ page }) => {
    await openLib(page, '?clase=01&tema=stream');
    const data = await registry(page);
    await expect(page.locator('#clase')).toHaveValue('01');
    await expect(page.locator('#tema')).toHaveValue('stream');
    const concepts = data.concepts.filter(c => c.topic === 'stream');
    await page.locator('#tipo').selectOption('concept');
    await expect(page.locator('#results article')).toHaveCount(concepts.length);
    const names = await resultTitles(page);
    for (const c of concepts) expect(names.join('|')).toContain(c.name);
    await expect(page.locator('#results .subgroup')).toHaveCount(1);
  });

  test('18c · ficha de concepto ?concepto=: contenido, relacionados navegables y enlaces de contexto existentes', async ({ page, request }) => {
    await openLib(page, '?concepto=backpressure');
    const data = await registry(page);
    const concept = data.concepts.find(c => c.id === 'backpressure');
    const detail = page.locator('#detail');
    await expect(detail).toBeVisible();
    await expect(detail.locator('h2')).toHaveText(concept.name);
    await expect(detail.locator('h2')).toBeFocused();
    await expect(detail).toContainText(`En inglés: ${concept.english}`);
    await expect(detail.locator('.concept-fields dd').first()).not.toBeEmpty();
    const related = detail.locator('.related li a');
    await expect(related).toHaveCount(concept.related.length);
    // Enlaces de contexto: estudio, ampliaciones, guía, glosario
    const hrefs = await detail.locator('.context a').evaluateAll(as => as.map(a => a.href));
    expect(hrefs.length).toBeGreaterThanOrEqual(3);
    expect(hrefs.some(h => /modo=estudio&tema=/.test(h))).toBe(true);
    expect(hrefs.some(h => /guia-repaso\.pdf/.test(h))).toBe(true);
    expect(hrefs.some(h => /glosario\.html\?termino=backpressure/.test(h))).toBe(true);
    for (const h of hrefs) {
      const res = await request.get(h.split('#')[0]);
      expect(res.status(), h).toBe(200);
    }
    // Relacionado navegable: abre otra ficha y actualiza la URL
    const firstRelated = concept.related[0];
    const expectedName = data.concepts.find(c => c.id === firstRelated).name;
    await related.first().click();
    await expect(detail.locator('h2')).toHaveText(expectedName);
    await expect.poll(() => new URL(page.url()).searchParams.get('concepto')).toBe(firstRelated);
    // Cerrar la ficha
    await detail.getByRole('button', { name: 'Cerrar ficha' }).click();
    await expect(detail).toBeHidden();
    await expect(page.locator('#q')).toBeFocused();
    await expect.poll(() => new URL(page.url()).searchParams.has('concepto')).toBe(false);
  });

  test('18d · todas las fichas de concepto se abren y sus enlaces internos de contexto responden 200', async ({ page, request }) => {
    await openLib(page);
    const data = await registry(page);
    const bad = [];
    const seen = new Set();
    for (const c of data.concepts) {
      await page.goto(`${LIB}?concepto=${c.id}`);
      await page.locator('body[data-ready="true"]').waitFor();
      const h2 = await page.locator('#detail h2').innerText();
      if (h2 !== c.name) bad.push(`${c.id}: ficha «${h2}»`);
      const hrefs = await page.locator('#detail .context a, #detail .related a').evaluateAll(as => as.map(a => a.href));
      for (const h of hrefs) {
        const url = h.split('#')[0];
        if (!url.includes('/Data_Science_Governance/') || seen.has(url)) continue;
        seen.add(url);
        const res = await request.get(url);
        if (res.status() !== 200) bad.push(`${c.id}: ${h} → ${res.status()}`);
      }
      // Referencias de la ficha con href válido
      const slides = c.slides || [];
      for (const sid of slides) if (!data.slides.some(s => s.id === sid)) bad.push(`${c.id}: diapositiva ${sid} inexistente`);
    }
    expect(bad).toEqual([]);
  });

  test('23g · ?concepto=inexistente muestra un aviso y no rompe la biblioteca', async ({ page }) => {
    await openLib(page, '?concepto=inexistente');
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page.locator('#detail h2')).toHaveText('Concepto no encontrado');
    await expect(page.locator('#detail')).toContainText('«inexistente»');
    await expect(page.locator('#results article').first()).toBeVisible();
  });

  test('23h · filtros desconocidos en la URL se ignoran con aviso', async ({ page }) => {
    await openLib(page, '?clase=77&tema=nada&tipo=raro');
    await expect(page.locator('#status')).toContainText('Se ignoraron filtros desconocidos');
    await expect(page.locator('#clase')).toHaveValue('');
    await expect(page.locator('#results article').first()).toBeVisible();
  });
});

test.describe('Glosario', () => {
  test('19a · lista todos los conceptos publicados, con letras de índice y sin la clase 99', async ({ page }) => {
    await openGlos(page);
    const total = await publishedConceptCount(page);
    await expect(page.locator('#glossary dt')).toHaveCount(total);
    await expect(page.locator('#status')).toHaveText(`${total} términos.`);
    expect(await page.locator('#letters a').count()).toBeGreaterThan(5);
    await expect(page.locator('#glossary')).not.toContainText(/Concepto sintético|Clase 99/);
  });

  test('19b · el filtro funciona en español e inglés', async ({ page }) => {
    await openGlos(page);
    await page.locator('#term').fill('latencia');
    await expect(page.locator('#glossary dt .term-name').first()).toHaveText('Latencia');
    await page.locator('#term').fill('backpressure');
    await expect(page.locator('#glossary dt .term-name')).toHaveText(['Contrapresión']);
    await expect(page.locator('#glossary dt .english')).toContainText('Backpressure');
    await page.locator('#term').fill('contrapresión');
    await expect(page.locator('#glossary dt .term-name')).toHaveText(['Contrapresión']);
    await page.locator('#term').fill('CONTRAPRESION');
    await expect(page.locator('#glossary dt .term-name')).toHaveText(['Contrapresión']);
    await page.locator('#term').fill('zzzzqq');
    await expect(page.locator('#status')).toContainText('Ningún término coincide');
    await expect(page.locator('#glossary dt')).toHaveCount(0);
    await page.getByRole('button', { name: 'Limpiar' }).click();
    await expect(page.locator('#glossary dt')).toHaveCount(await publishedConceptCount(page));
  });

  test('19c · ?termino= resalta y enfoca el término; los relacionados navegan; enlaces de ficha y clase', async ({ page, request }) => {
    await openGlos(page, '?termino=backpressure');
    const data = await registry(page);
    const concept = data.concepts.find(c => c.id === 'backpressure');
    const dt = page.locator('#termino-backpressure');
    await expect(dt).toHaveClass(/highlight/);
    await expect(dt).toBeFocused();
    await expect(dt).toBeInViewport();
    const related = dt.locator('xpath=following-sibling::dd[1]').locator('.related-line a');
    await expect(related).toHaveCount(concept.related.length);
    const relatedId = concept.related[0];
    await related.first().click();
    await expect(page.locator(`#termino-${relatedId}`)).toHaveClass(/highlight/);
    await expect(page.locator('#glossary .highlight')).toHaveCount(2);
    await expect.poll(() => new URL(page.url()).searchParams.get('termino')).toBe(relatedId);
    for (const a of await page.locator('#glossary .context-line a').evaluateAll(as => as.slice(0, 6).map(x => x.href))) {
      expect((await request.get(a.split('#')[0])).status(), a).toBe(200);
    }
    await expect(page.locator('#glossary .context-line a').first()).toHaveAttribute('href', /index\.html\?concepto=/);
  });

  test('19d · término desconocido muestra aviso sin romper', async ({ page }) => {
    await openGlos(page, '?termino=no-existe');
    await expect(page.locator('#status')).toContainText('No existe el término «no-existe»');
    await expect(page.locator('#glossary dt').first()).toBeVisible();
  });

  test('19e · filtro de clase y estado en la URL (?q=&clase=)', async ({ page }) => {
    await openGlos(page, '?q=latencia&clase=01');
    await expect(page.locator('#term')).toHaveValue('latencia');
    await expect(page.locator('#clase')).toHaveValue('01');
    await expect(page.locator('#glossary dt .term-name').first()).toHaveText('Latencia');
    await page.locator('#term').fill('lag');
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('lag');
  });
});

test.describe('Buscador', () => {
  test('20a · ignora mayúsculas y tildes: «LATÉNCIA», «latencia», «Latencia»', async ({ page }) => {
    await openLib(page);
    const sets = [];
    for (const q of ['LATÉNCIA', 'latencia', 'Latencia', 'lAtEnCiA']) {
      await page.locator('#q').fill(q);
      await expect(page.locator('#status')).toContainText(`para «${q}»`);
      const titles = await resultTitles(page);
      expect(titles.length, q).toBeGreaterThan(0);
      expect(titles[0], q).toContain('Latencia');
      sets.push(titles.join('|'));
    }
    expect(new Set(sets).size).toBe(1);
  });

  test('20b · equivalencia inglés: «backpressure» devuelve Contrapresión como primer resultado', async ({ page }) => {
    await openLib(page);
    await page.locator('#q').fill('backpressure');
    await expect(page.locator('#status')).toContainText('para «backpressure»');
    const first = page.locator('#results article').first();
    await expect(first.locator('h3 a')).toHaveText('Contrapresión');
    await expect(first.locator('.english')).toContainText('Backpressure');
    await expect(first.locator('.badge')).toHaveText('Concepto');
  });

  test('20c · alias: cada alias de un concepto lo encuentra', async ({ page }) => {
    await openLib(page);
    const data = await registry(page);
    const cases = [['control de flujo', 'backpressure'], ['microlote', null], ['almacén de datos', null]];
    // «control de flujo» es alias declarado de backpressure
    const concept = data.concepts.find(c => c.id === 'backpressure');
    expect(concept.aliases).toContain('control de flujo');
    await page.locator('#q').fill('control de flujo');
    await expect(page.locator('#status')).toContainText('para «control de flujo»');
    expect(await resultTitles(page)).toContain('Contrapresión · Backpressure');
    // Alias genérico: para varios conceptos, su primer alias lo devuelve entre los resultados
    const sample = data.concepts.filter(c => (c.aliases || []).length).slice(0, 8);
    const missing = [];
    for (const c of sample) {
      await page.locator('#q').fill(c.aliases[0]);
      await expect(page.locator('#status')).toContainText(`para «${c.aliases[0]}»`);
      const titles = await resultTitles(page);
      if (!titles.some(t => t.startsWith(c.name))) missing.push(`${c.id} (${c.aliases[0]})`);
    }
    expect(missing).toEqual([]);
    void cases;
  });

  test('20d · busca también temas, ampliaciones y recursos con etiqueta de tipo', async ({ page }) => {
    await openLib(page);
    await page.locator('#q').fill('perfilamiento');
    await expect(page.locator('#status')).toContainText('para «perfilamiento»');
    const badges = await page.locator('#results .badge').evaluateAll(n => n.map(x => x.textContent));
    expect(badges).toEqual(expect.arrayContaining(['Ampliación']));
    await page.locator('#q').fill('notebook');
    await expect(page.locator('#status')).toContainText('para «notebook»');
    expect(await page.locator('#results .badge').evaluateAll(n => n.map(x => x.textContent))).toContain('Recurso');
  });

  test('20e · el estado de la búsqueda se refleja en la URL y se restaura tras recargar', async ({ page }) => {
    await openLib(page);
    await page.locator('#q').fill('latencia');
    await expect(page.locator('#status')).toContainText('para «latencia»');
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('latencia');
    await page.reload();
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#q')).toHaveValue('latencia');
    expect((await resultTitles(page))[0]).toContain('Latencia');
  });
});

test.describe('Filtros combinados', () => {
  test('21 · clase + tema + categoría + tipo se combinan, la URL refleja el estado y se restaura tras recargar', async ({ page }) => {
    await openLib(page);
    const data = await registry(page);
    // Categoría con al menos un concepto en el tema «stream»
    const streamConcepts = data.concepts.filter(c => c.topic === 'stream');
    const category = streamConcepts[0].category;
    const expected = streamConcepts.filter(c => c.category === category);
    await page.locator('#clase').selectOption('01');
    await page.locator('#tema').selectOption('stream');
    await page.locator('#categoria').selectOption(category);
    await page.locator('#tipo').selectOption('concept');
    await expect(page.locator('#results article')).toHaveCount(expected.length);
    const names = await resultTitles(page);
    for (const c of expected) expect(names.join('|')).toContain(c.name);
    const params = () => { const p = new URL(page.url()).searchParams; return [p.get('clase'), p.get('tema'), p.get('categoria'), p.get('tipo')]; };
    await expect.poll(params).toEqual(['01', 'stream', category, 'concept']);
    await page.reload();
    await page.locator('body[data-ready="true"]').waitFor();
    await expect(page.locator('#clase')).toHaveValue('01');
    await expect(page.locator('#tema')).toHaveValue('stream');
    await expect(page.locator('#categoria')).toHaveValue(category);
    await expect(page.locator('#tipo')).toHaveValue('concept');
    await expect(page.locator('#results article')).toHaveCount(expected.length);
    // Añadir texto restringe más
    await page.locator('#q').fill(expected[0].name);
    await expect(page.locator('#status')).toContainText(`para «${expected[0].name}»`);
    expect((await resultTitles(page))[0]).toContain(expected[0].name);
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe(expected[0].name);
  });

  test('21b · una combinación sin coincidencias es vacía; el filtro de tipo restringe a su etiqueta', async ({ page }) => {
    await openLib(page, '?tipo=resource');
    const badges = await page.locator('#results .badge').evaluateAll(n => n.map(x => x.textContent));
    expect(badges.length).toBeGreaterThan(0);
    expect(new Set(badges)).toEqual(new Set(['Recurso']));
    await page.locator('#tema').selectOption('stream');
    await expect(page.locator('#status')).toContainText('No hay resultados');
  });
});

test.describe('Resultados vacíos', () => {
  test('22 · sin resultados: mensaje y sugerencias; limpiar restaura todo', async ({ page }) => {
    await openLib(page);
    const total = await page.locator('#results article').count();
    await page.locator('#q').fill('zzzxqjw');
    await expect(page.locator('#status')).toContainText('No hay resultados para esta búsqueda y estos filtros');
    await expect(page.locator('#results .empty')).toContainText('Sugerencias');
    await expect(page.locator('#results article')).toHaveCount(0);
    await page.getByRole('button', { name: 'Limpiar búsqueda y filtros' }).click();
    await expect(page.locator('#q')).toHaveValue('');
    await expect(page.locator('#status')).toContainText('elementos publicados');
    await expect(page.locator('#results article')).toHaveCount(total);
    await expect.poll(() => new URL(page.url()).searchParams.has('q')).toBe(false);
    await expect(page.locator('#q')).toBeFocused();
  });

  test('22b · el botón Limpiar del formulario restablece filtros y cierra la ficha', async ({ page }) => {
    await openLib(page, '?clase=01&tema=stream&tipo=concept&concepto=latencia');
    await expect(page.locator('#detail')).toBeVisible();
    await page.locator('#clear').click();
    await expect(page.locator('#clase')).toHaveValue('');
    await expect(page.locator('#tema')).toHaveValue('');
    await expect(page.locator('#tipo')).toHaveValue('');
    await expect(page.locator('#detail')).toBeHidden();
    await expect.poll(() => new URL(page.url()).search).toBe('');
  });

  test('22c · consultas de solo símbolos o espacios no rompen ni producen error', async ({ page }) => {
    await openLib(page);
    for (const q of ['   ', '???', '<script>alert(1)</script>', '"\'']) {
      await page.locator('#q').fill(q);
      await expect(page.locator('#status')).not.toBeEmpty();
    }
    await expect(page.locator('#results script')).toHaveCount(0);
  });
});

test('18z · la biblioteca no usa almacenamiento local ni crea claves', async ({ page }) => {
  await openLib(page, '?concepto=latencia');
  expect(await storageKeys(page)).toEqual([]);
});

test.describe('Rendimiento sin pérdida de resultados (OPT-08)', () => {
  test('22c · una consulta con muchos resultados se muestra por páginas y «Mostrar más» llega a todos', async ({ page }) => {
    await openLib(page);
    const total = await page.evaluate(() => {
      const docs = AcademicSearch.buildIndex(AcademicRegistry.all().map(d => ({ ...AcademicCourse.classes.find(c => c.id === d.id), data: d })), { rootPath: '../' });
      return AcademicSearch.search(docs, 'datos').length;
    });
    expect(total).toBeGreaterThan(40);
    await page.locator('#q').fill('datos');
    await expect(page.locator('#status')).toContainText(`${total} resultados`);
    await expect(page.locator('#results article')).toHaveCount(40);
    const more = page.locator('#results .more-results');
    while (await more.count()) {
      const before = await page.locator('#results article').count();
      await more.click();
      await expect(page.locator('#results article')).toHaveCount(Math.min(before + 40, total));
      await expect(page.locator('#results article').nth(before).locator('a, button').first()).toBeFocused();
    }
    await expect(page.locator('#results article')).toHaveCount(total);
  });
});
