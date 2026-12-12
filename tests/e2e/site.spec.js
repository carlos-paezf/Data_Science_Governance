// Portal, recursos, compatibilidad de rutas, subdirectorio y consola (puntos 1, 30-33, 35).
import { test, expect, openDeck, registry, PREFIX, P01, P99 } from './helpers.js';

const ready = page => page.locator('body[data-ready="true"]').waitFor();

test.describe('Portal', () => {
  test('01 · el portal lista 5 clases: las publicadas del manifiesto con enlaces y el resto planificadas sin enlaces', async ({ page }) => {
    await page.goto('index.html');
    await ready(page);
    await expect(page.locator('#classes article.class')).toHaveCount(5);
    await expect(page.locator('#schedule span')).toHaveCount(5);
    await expect(page.locator('#assessments')).toContainText('Actividad 1.1');
    const c01 = page.locator('#clase-01');
    await expect(c01).toHaveClass(/published/);
    await expect(c01).toContainText('DISPONIBLE');
    const labels = await c01.locator('.links a').allInnerTexts();
    expect(labels).toEqual(expect.arrayContaining(['Modo Presentación', 'Modo Estudio', 'Guía de repaso y apoyo · PDF', 'Laboratorio', 'Recursos', 'Biblioteca de la clase']));
    await expect(c01.getByRole('link', { name: 'Modo Presentación' })).toHaveAttribute('href', 'clases/01/presentacion.html');
    const classes = await page.evaluate(() => window.AcademicCourse.classes.map(c => ({ id: c.id, status: c.status })));
    expect(classes.filter(c => c.status === 'published').map(c => c.id)).toEqual(['01', '02', '03', '04', '05']);
    for (const { id, status } of classes) {
      const c = page.locator(`#clase-${id}`);
      if (status === 'published') {
        await expect(c).toHaveClass(/published/);
        expect(await c.locator('.links a').allInnerTexts()).toEqual(expect.arrayContaining(['Modo Presentación', 'Modo Estudio', 'Guía de repaso y apoyo · PDF', 'Laboratorio', 'Recursos', 'Biblioteca de la clase']));
        await expect(c.getByRole('link', { name: 'Modo Presentación' })).toHaveAttribute('href', `clases/${id}/presentacion.html`);
      } else {
        await expect(c).toHaveClass(/planned/);
        await expect(c).toContainText('PLANIFICADA');
        await expect(c.locator('a')).toHaveCount(0);
        await expect(c.locator('.class-progress')).toHaveCount(0);
      }
    }
    await expect(page.locator('#clase-99')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/Clase 99|Clase sintética|Tema alfa/);
    // Accesos de aprendizaje autónomo
    for (const name of ['Biblioteca y buscador', 'Glosario', 'Mi progreso', 'Repaso global']) await expect(page.locator('nav.hub').getByRole('link', { name })).toBeVisible();
    // Los enlaces de la clase 01 funcionan
    await c01.getByRole('link', { name: 'Modo Presentación' }).click();
    await expect(page.locator('#count')).toHaveText('01 / 24');
  });

  test('01b · el portal no lista la clase sintética 99 y la biblioteca/glosario/progreso tampoco', async ({ page }) => {
    for (const url of ['index.html', 'biblioteca/index.html', 'biblioteca/glosario.html', 'progreso.html']) {
      await page.goto(url);
      await ready(page);
      await expect(page.locator('body'), url).not.toContainText(/Clase 99|Clase sintética|Concepto sintético|Tema alfa|Tema beta|Inicio sintético/);
    }
    await page.goto('biblioteca/index.html');
    await ready(page);
    // «sintético» aparece en la Clase 02 (dataset sintético): se exige que ningún resultado sea de la clase 99.
    await page.locator('#q').fill('Concepto sintético A');
    await expect(page.locator('#status')).not.toContainText('elementos publicados');
    await expect(page.locator('#results')).not.toContainText(/Concepto sintético A|Clase 99/);
    await page.locator('#q').fill('Clase 99');
    await expect(page.locator('#status')).not.toContainText('Concepto sintético A');
    await expect(page.locator('#results')).not.toContainText(/Concepto sintético|Clase 99 ·|Tema alfa/);
    await page.goto('biblioteca/index.html?concepto=sint-concepto-a');
    await ready(page);
    await expect(page.locator('#detail h2')).toHaveText('Concepto no encontrado');
    await page.goto('biblioteca/glosario.html?q=sint');
    await ready(page);
    await expect(page.locator('#glossary dt')).toHaveCount(0);
    await page.goto('progreso.html');
    await ready(page);
    // Una tarjeta por clase publicada, ninguna para la 99.
    await expect(page.locator('.progress-class')).toHaveCount(await page.evaluate(() => window.AcademicCourse.classes.filter(c => c.status === 'published').length));
    await expect(page.locator('main')).not.toContainText('Clase 99');
  });
});

test.describe('Recursos', () => {
  test('30a · el PDF de la Guía responde 200 con content-type pdf', async ({ request }) => {
    const res = await request.get('clases/01/guia-repaso.pdf');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('pdf');
    const body = await res.body();
    expect(body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(body.length).toBeGreaterThan(10_000);
  });

  test('30b · los enlaces «Guía · …» de las 24 ampliaciones apuntan a guia-repaso.pdf#page=N', async ({ page }) => {
    await openDeck(page);
    const data = await registry(page);
    const problems = [];
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press('n');
      const link = page.locator('#notes .expansion-links a');
      const text = (await link.innerText()).trim();
      const href = await link.getAttribute('href');
      const exp = data.expansions[data.slides[i].id];
      if (exp?.guide?.section) {
        if (text !== `Guía · ${exp.guide.section}`) problems.push(`#${i + 1}: texto «${text}»`);
        if (!/^guia-repaso\.pdf#page=\d+$/.test(href)) problems.push(`#${i + 1}: href «${href}» (sección «${exp.guide.section}»)`);
      } else if (href !== 'guia-repaso.pdf') problems.push(`#${i + 1}: href genérico «${href}»`);
      if ((await link.getAttribute('target')) !== '_blank' || !/noopener/.test((await link.getAttribute('rel')) || '')) problems.push(`#${i + 1}: falta target/rel seguro`);
      await page.keyboard.press('Escape');
      await page.keyboard.press('ArrowRight');
    }
    expect(problems).toEqual([]);
  });

  test('30c · las páginas del mapa guía→página están dentro del PDF y los enlaces resuelven bajo el subdirectorio', async ({ page, request }) => {
    await openDeck(page, '?diapositiva=batch-streaming&ampliacion=1');
    const href = await page.locator('#notes .expansion-links a').evaluate(a => a.href);
    expect(href).toContain(`${PREFIX}clases/01/guia-repaso.pdf#page=`);
    const pages = await page.evaluate(() => Object.values(window.AcademicRegistry.get('01').guidePages || {}));
    expect(pages.length).toBeGreaterThan(5);
    expect(pages.every(n => Number.isInteger(n) && n >= 1)).toBe(true);
    expect((await request.get(href.split('#')[0])).status()).toBe(200);
  });

  test('31 · el notebook de laboratorio es accesible y es un cuaderno válido', async ({ request, page }) => {
    const res = await request.get('clases/01/laboratorios/data_profiling_colab.ipynb');
    expect(res.status()).toBe(200);
    const nb = JSON.parse(await res.text());
    expect(Array.isArray(nb.cells)).toBe(true);
    expect(nb.cells.length).toBeGreaterThan(3);
    await openDeck(page, '?modo=estudio&tema=profile');
    const lab = page.getByRole('link', { name: 'Notebook de Data Profiling' });
    await expect(lab).toHaveAttribute('href', 'laboratorios/data_profiling_colab.ipynb');
    expect((await request.get(await lab.evaluate(a => a.href))).status()).toBe(200);
  });

  test('31b · la página de recursos carga y sus enlaces internos responden 200', async ({ page, request }) => {
    await page.goto('clases/01/recursos/');
    await expect(page.locator('h1').first()).toBeVisible();
    const hrefs = await page.locator('a[href]').evaluateAll(as => as.map(a => a.href));
    const internal = hrefs.filter(h => h.startsWith('http://localhost'));
    expect(internal.length).toBeGreaterThan(2);
    for (const h of internal) expect((await request.get(h.split('#')[0])).status(), h).toBe(200);
  });
});

test.describe('Compatibilidad de rutas antiguas (punto 32)', () => {
  test('32a · guion.pdf y guion.md responden 200', async ({ request }) => {
    const pdf = await request.get('clases/01/guion.pdf');
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('pdf');
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
    const md = await request.get('clases/01/guion.md');
    expect(md.status()).toBe(200);
    expect(await md.text()).toContain('guia-repaso.md');
  });

  test('32b · biblioteca/index.html#glosario redirige al glosario', async ({ page }) => {
    await page.goto('biblioteca/index.html#glosario');
    await expect(page).toHaveURL(/\/biblioteca\/glosario\.html$/);
    await expect(page.locator('h1')).toHaveText('Glosario');
    await ready(page);
    await expect(page.locator('#glossary dt').first()).toBeVisible();
  });

  test('32c · biblioteca/index.html#concepto-batch abre la ficha del concepto', async ({ page }) => {
    await page.goto('biblioteca/index.html#concepto-batch');
    await ready(page);
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page.locator('#detail h2')).toHaveText('Procesamiento por lotes');
  });

  test('32d · #concepto- con un id desconocido o mal codificado no rompe', async ({ page }) => {
    await page.goto('biblioteca/index.html#concepto-no-existe');
    await ready(page);
    await expect(page.locator('#detail h2')).toHaveText('Concepto no encontrado');
    await page.goto('biblioteca/index.html#concepto-%E0%A4%A');
    await ready(page);
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('32e · la guía pública aparece con su nombre «Guía de repaso y apoyo» y el Markdown fuente existe', async ({ request, page }) => {
    expect((await request.get('clases/01/guia-repaso.md')).status()).toBe(200);
    await page.goto('index.html');
    await ready(page);
    await expect(page.locator('#clase-01')).toContainText('Guía de repaso y apoyo');
  });
});

test.describe('Subdirectorio (punto 33)', () => {
  const pages = ['index.html', 'repaso.html', 'biblioteca/index.html', 'biblioteca/glosario.html', 'progreso.html', 'clases/01/recursos/', P01, `${P01}?modo=estudio&tema=stream`, P99];

  test('33a · ninguna petición sale de /Data_Science_Governance/ (salvo favicon) en todas las páginas', async ({ page }) => {
    const outside = [];
    page.on('request', r => {
      const u = new URL(r.url());
      if (u.pathname === '/favicon.ico' || u.protocol === 'data:' || u.protocol === 'blob:') return;
      if (!u.pathname.startsWith(PREFIX)) outside.push(r.url());
    });
    for (const p of pages) {
      await page.goto(p);
      await page.waitForLoadState('networkidle');
    }
    await page.goto('biblioteca/index.html?concepto=latencia');
    await page.waitForLoadState('networkidle');
    expect(outside).toEqual([]);
  });

  test('33b · ningún recurso falla con 404 en ninguna página', async ({ page }) => {
    const failed = [];
    page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) failed.push(`${r.status()} ${r.url()}`); });
    for (const p of pages) { await page.goto(p); await page.waitForLoadState('networkidle'); }
    expect(failed).toEqual([]);
  });

  test('33c · todos los enlaces internos relativos de portal, biblioteca, glosario, progreso y recursos responden 200', async ({ page, request }) => {
    const checked = new Map();
    const bad = [];
    const check = async (from, hrefs) => {
      for (const { raw, abs } of hrefs) {
        if (/^(https?:)?\/\//.test(raw) || /^(mailto|tel|javascript):/.test(raw) || raw.startsWith('#')) continue;
        if (raw.startsWith('/')) { bad.push(`${from}: enlace absoluto a la raíz «${raw}» (rompe el subdirectorio)`); continue; }
        const url = abs.split('#')[0];
        if (!checked.has(url)) checked.set(url, (await request.get(url)).status());
        if (checked.get(url) !== 200) bad.push(`${from}: ${raw} → ${checked.get(url)}`);
      }
    };
    const collect = () => page.locator('a[href]').evaluateAll(as => as.map(a => ({ raw: a.getAttribute('href'), abs: a.href })));
    for (const p of ['index.html', 'repaso.html', 'biblioteca/index.html', 'biblioteca/glosario.html', 'progreso.html', 'clases/01/recursos/']) {
      await page.goto(p);
      if (p !== 'clases/01/recursos/') await ready(page);
      await check(p, await collect());
    }
    // Biblioteca con resultados de búsqueda y con ficha abierta
    await page.goto('biblioteca/index.html?q=datos');
    await ready(page);
    await check('biblioteca?q=datos', await collect());
    await page.goto('biblioteca/index.html?concepto=latencia');
    await ready(page);
    await check('biblioteca?concepto', await collect());
    // Modo Estudio de cada tema
    const topics = ['fund', 'acq', 'src', 'quality', 'stream', 'store', 'pausa', 'case', 'profile', 'activity', 'close', 'resources'];
    for (const t of topics) {
      await openDeck(page, `?modo=estudio&tema=${t}`);
      await check(`estudio ${t}`, await collect());
    }
    expect(checked.size).toBeGreaterThan(20);
    expect(bad).toEqual([]);
  });

  test('33d · los recursos externos (https) están marcados rel=noopener y los enlaces de la guía abren en otra pestaña', async ({ page }) => {
    await page.goto('biblioteca/index.html?tipo=resource');
    await ready(page);
    const externals = await page.locator('#results a[href^="http"]').evaluateAll(as => as.map(a => ({ href: a.href, rel: a.rel, target: a.target })));
    expect(externals.length).toBeGreaterThan(0);
    for (const e of externals) { expect(e.rel, e.href).toContain('noopener'); expect(e.target, e.href).toBe('_blank'); }
  });
});

test.describe('Consola limpia (punto 35)', () => {
  test('35b · sin errores en portal, biblioteca, glosario, progreso, recursos y clase sintética', async ({ page, problems }) => {
    for (const p of ['index.html', 'repaso.html', 'repaso.html?clase=03', 'biblioteca/index.html', 'biblioteca/index.html?q=latencia&clase=01&tema=stream&tipo=concept', 'biblioteca/index.html?concepto=backpressure', 'biblioteca/index.html?concepto=inexistente', 'biblioteca/glosario.html', 'biblioteca/glosario.html?termino=latencia', 'biblioteca/glosario.html?termino=zzz', 'progreso.html', 'clases/01/recursos/', P99, `${P99}?modo=estudio&tema=alfa`, `${P99}?diapositiva=inicio-sintetico&ampliacion=1`]) {
      await page.goto(p);
      await page.waitForLoadState('networkidle');
    }
    expect(problems).toEqual([]);
  });

  test('35c · sin errores al abrir el modo Estudio de los 12 temas y recorrer su autoevaluación', async ({ page, problems }) => {
    const topics = ['fund', 'acq', 'src', 'quality', 'stream', 'store', 'pausa', 'case', 'profile', 'activity', 'close', 'resources'];
    for (const t of topics) {
      await openDeck(page, `?modo=estudio&tema=${t}`);
      const options = page.locator('.quiz-card .quiz-option:first-child');
      const n = await options.count();
      for (let i = 0; i < n; i++) await options.nth(i).click();
    }
    expect(problems).toEqual([]);
  });
});
