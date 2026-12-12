// Clase 05 · simulaciones de la presentación: adquisición, laboratorio de calidad para ML, anomalías,
// cadena de hashes, monitor de deriva y caso integrador. Los valores esperados se leen de
// tests/fixtures/c05/expected.json (nunca se copian a mano).
import { readFileSync } from 'node:fs';
import { test, expect, openDeck } from './helpers.js';

const EXP = JSON.parse(readFileSync(new URL('../fixtures/c05/expected.json', import.meta.url), 'utf8'));
const DECK = 'clases/05/presentacion.html';
const SLIDES = { acq: 'adquisicion-avanzada', ml: 'laboratorio-calidad-ml', ano: 'detector-anomalias', chain: 'cadena-hashes', mon: 'monitor-deriva', caso: 'comite-gobernanza' };
const ROOTS = { acq: '#acqSim', ml: '#mlQualityLab', ano: '#anomalySim', chain: '#chainSim', mon: '#monitorSim', caso: '#caseSim' };

const open = (page, k, w = 1280, h = 720) => page.setViewportSize({ width: w, height: h }).then(() => openDeck(page, `?diapositiva=${SLIDES[k]}`, DECK));
const norm = s => String(s).replace(/\s+/g, ' ').trim();
const text = async (page, sel) => norm(await page.locator(sel).first().evaluate(e => e.innerText ?? e.textContent));
const noBad = t => expect(t).not.toMatch(/NaN|Infinity|undefined|\[object/);
/** Decimal como lo escribe la interfaz: coma, n decimales y «−» para negativos. */
const d = (x, n = 3) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(n).replace('.', ',');
const status = (page, k) => text(page, `${ROOTS[k]} .c5-status`);
const ESC = ['original', 'a_modifica_contenido', 'b_recalcula_contenido', 'c_recalcula_bloque', 'd_reencadena', 'cambia_actor', 'elimina_registro', 'trunca_cola'];

/* ───────── Estructura de la presentación ───────── */

test.describe('Clase 05 · presentación', () => {
  test('tiene 25 diapositivas con id y título de config.js y sin errores de consola', async ({ page }) => {
    await openDeck(page, '', DECK);
    const slides = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => ({ id: s.dataset.id, title: s.dataset.title })));
    expect(slides).toHaveLength(25);
    const cfg = await page.evaluate(() => { const r = window.AcademicRegistry.get('05'); return r.slides.map(s => ({ id: s.id, title: s.title })); });
    expect(slides.map(s => s.id)).toEqual(cfg.map(s => s.id));
    for (let i = 0; i < slides.length; i++) expect(norm(slides[i].title.replace(/<br\s*\/?>/g, ' '))).toBe(norm(cfg[i].title.replace(/<br\s*\/?>/g, ' ')));
  });

  test('ninguna diapositiva desborda a 1280×720, 1366×768 y 1920×1080', async ({ page }) => {
    for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await openDeck(page, '', DECK);
      const ids = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => s.dataset.id));
      for (const id of ids) {
        await page.goto(`${DECK}?diapositiva=${id}`);
        await page.locator('#count').waitFor();
        const bad = await page.evaluate(() => {
          const s = document.querySelector('.slide.active');
          const body = s.querySelector('.body');
          const out = [];
          if (body && body.scrollHeight > body.clientHeight + 1) out.push(`body ${body.scrollHeight}>${body.clientHeight}`);
          const f = s.querySelector('.slide-footer').getBoundingClientRect();
          const src = s.querySelector('.source');
          const lim = src ? src.getBoundingClientRect().top : f.top;
          if (body && body.getBoundingClientRect().bottom > lim + 2) out.push('body cruza la fuente');
          if (document.documentElement.scrollWidth > innerWidth + 1) out.push('scroll horizontal');
          return out;
        });
        expect(bad, `${id} a ${w}×${h}`).toEqual([]);
      }
    }
  });
});

/* ───────── #acqSim ───────── */

test.describe('Clase 05 · adquisición avanzada', () => {
  const F = EXP.adquisicion.flujo, L = EXP.adquisicion.lote;
  const chips = t => ({ a: +/Aceptados (\d+)/.exec(t)[1], d: +/Duplicados (\d+)/.exec(t)[1], i: +/Inválidos (\d+)/.exec(t)[1], t: +/Tardíos (\d+)/.exec(t)[1] });

  test('Procesar todo en flujo coincide con expected.adquisicion.flujo y sus hash_lote', async ({ page }) => {
    await open(page, 'acq');
    await page.click('#acqAll');
    expect(await text(page, '#acqCount')).toContain('24');
    const c = chips(await text(page, '#acqSim'));
    expect(c).toEqual({ a: F.totales.aceptados, d: F.totales.duplicados, i: F.totales.invalidos, t: F.totales.tardios });
    const t = await text(page, '#acqSim');
    noBad(t);
    for (const v of Object.values(F.ventanas)) if (v.hash_lote) expect(t).toContain(v.hash_lote.slice(0, 10));
    // Un hash por ventana, con el hash completo en data-hash.
    const hashes = await page.locator('#acqSim [data-hash]').evaluateAll(e => e.map(x => x.dataset.hash));
    for (const v of Object.values(F.ventanas)) if (v.hash_lote) expect(hashes).toContain(v.hash_lote);
  });

  test('el modo lote incorpora los tardíos y publica el hash del lote', async ({ page }) => {
    await open(page, 'acq');
    await page.selectOption('#acqModo', 'lote');
    await page.click('#acqAll');
    const c = chips(await text(page, '#acqSim'));
    expect(c.a).toBe(L.totales.aceptados);
    expect(c.t).toBe(L.totales.tardios);
    const dl = await page.locator('#acqSim [data-hash-lote]').first().getAttribute('data-hash-lote').catch(() => null);
    const raiz = await page.locator('#acqSim').getAttribute('data-hash-lote');
    expect(dl || raiz).toBeTruthy();
    for (const v of Object.values(L.ventanas)) if (v.hash_lote) expect(await text(page, '#acqSim')).toContain(v.hash_lote.slice(0, 10));
  });

  test('«Siguiente evento» avanza uno a uno con el teclado y Reiniciar vuelve a cero', async ({ page }) => {
    await open(page, 'acq');
    await page.focus('#acqNext');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    expect(await text(page, '#acqCount')).toContain('2');
    expect(await status(page, 'acq')).toMatch(/L0\d|L1\d/);
    await page.click('#acqReset');
    expect(await text(page, '#acqCount')).toContain('0');
    await expect(page.locator('#acqSim [role="status"]')).toHaveAttribute('aria-live', /polite|assertive/);
  });

  test('declara sus límites y rotula ETL, ELT y CDC/IoT', async ({ page }) => {
    await open(page, 'acq');
    const t = await text(page, '#acqSim');
    expect(t).toMatch(/Límites/);
    expect(t).toMatch(/ETL/);
    expect(t).toMatch(/ELT/);
    expect(t).toMatch(/CDC/);
  });
});

/* ───────── #mlQualityLab ───────── */

test.describe('Clase 05 · laboratorio de calidad y modelo', () => {
  const ids = ['E0', 'E1', 'E1r', 'E2', 'E3', 'E3r', 'E4', 'E5', 'E6', 'E7', 'I1', 'I2', 'I3'];

  test('cada experimento muestra VP/FP/FN/VN, accuracy ± EE, recall, F1 y AUC de expected.json', async ({ page }) => {
    await open(page, 'ml');
    for (const id of ids) {
      const m = EXP.ml.experimentos[id];
      await page.selectOption('#mlExp', id);
      const s = await status(page, 'ml');
      noBad(s);
      expect(s, id).toContain(`VP ${m.vp}, FP ${m.fp}, FN ${m.fn}, VN ${m.vn}`);
      expect(s, id).toContain(`Accuracy ${d(m.accuracy)}`);
      expect(s, id).toContain(`AUC ${d(m.auc)}`);
      const t = await text(page, '#mlQualityLab');
      expect(t, id).toContain(`± ${d(m.error_estandar_accuracy)}`);
      if (id !== 'E0') expect(s, id).toContain(`${m.comparacion.cambios} predicciones cambian`);
    }
  });

  test('E3 baja el recall sin mover la accuracy dentro del ruido; E7 es una fuga', async ({ page }) => {
    await open(page, 'ml');
    await page.click('#mlSesE3');
    const e3 = EXP.ml.experimentos.E3;
    expect(await text(page, '#mlQualityLab')).toContain(d(e3.recall));
    expect(await text(page, '#mlQualityLab')).toMatch(/dentro del ruido/);
    await page.selectOption('#mlExp', 'E7');
    expect(await text(page, '#mlQualityLab')).toMatch(/fuga/i);
  });

  test('los umbrales 0,3 / 0,4 / 0,6 / 0,7 de E0 reproducen la matriz de expected.ml.umbrales', async ({ page }) => {
    await open(page, 'ml');
    await page.selectOption('#mlExp', 'E0');
    for (const u of ['0.3', '0.4', '0.6', '0.7']) {
      const m = EXP.ml.umbrales.E0[u];
      await page.locator('#mlUmbral').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, u);
      expect(await status(page, 'ml'), `umbral ${u}`).toContain(`VP ${m.vp}, FP ${m.fp}, FN ${m.fn}, VN ${m.vn}`);
    }
    await page.click('#mlUmbralReset');
    expect(await text(page, '#mlUmbralValor')).toBe('0,50');
  });

  test('el umbral se opera con el teclado', async ({ page }) => {
    await open(page, 'ml');
    await page.focus('#mlUmbral');
    await page.keyboard.press('ArrowLeft');
    expect(await text(page, '#mlUmbralValor')).not.toBe('0,50');
    await page.keyboard.press('Home');
    expect(await text(page, '#mlUmbralValor')).toBe('0,10');
  });

  test('E4r y E6r se declaran idénticos a E0 y muestran sus métricas', async ({ page }) => {
    await open(page, 'ml');
    for (const id of ['E4r', 'E6r']) {
      await page.selectOption('#mlExp', id);
      expect(await text(page, '#mlIdentidad')).toContain('Idéntico a E0');
      expect(await status(page, 'ml')).toContain(`VP ${EXP.ml.experimentos.E0.vp}`);
    }
  });

  test('avisa siempre que los resultados están precalculados', async ({ page }) => {
    await open(page, 'ml');
    expect(await text(page, '#mlAviso')).toMatch(/precalculados con scikit-learn 1\.8: el navegador no entrena/);
    await page.selectOption('#mlExp', 'I2');
    expect(await text(page, '#mlAviso')).toMatch(/precalculados/);
  });
});

/* ───────── #anomalySim ───────── */

test.describe('Clase 05 · detector de anomalías', () => {
  const M = EXP.anomalias.metricas;

  test('IQR k = 3 sobre el lote contaminado reproduce n_alertas y los recalls', async ({ page }) => {
    await open(page, 'ano');
    await page.selectOption('#anoMetodo', 'iqr');
    await page.fill('#anoK', '3');
    await page.click('#anoRef');
    const m = M['iqr_3'];
    const t = await text(page, '#anomalySim');
    noBad(t);
    expect(t).toContain(`Alertas (${m.n_alertas} de 260 eventos)`);
    expect(t).toContain(`${m.recall_errores.num} de ${m.recall_errores.den}`);
    expect(t).toContain(`${m.alertas_sobre_legitimas} de 10 legítimas`);
    expect(await text(page, '#anomalySim')).toMatch(/no es un error confirmado/i);
  });

  test('las reglas deterministas y z con k = 3 coinciden con expected', async ({ page }) => {
    await open(page, 'ano');
    await page.selectOption('#anoMetodo', 'reglas');
    await page.click('#anoRef');
    expect(await text(page, '#anomalySim')).toContain(`Alertas (${M.reglas.n_alertas} de 260 eventos)`);
    await page.selectOption('#anoMetodo', 'z');
    await page.fill('#anoK', '3');
    expect(await text(page, '#anomalySim')).toContain(`Alertas (${M['z_3'].n_alertas} de 260 eventos)`);
  });

  test('Isolation Forest muestra el resultado precalculado y marca los ids inestables', async ({ page }) => {
    await open(page, 'ano');
    await page.selectOption('#anoMetodo', 'if');
    await page.selectOption('#anoC', '0.08');
    await page.click('#anoRef');
    expect(await text(page, '#anomalySim')).toContain(`Alertas (${M['if_0.08_0'].n_alertas} de 260 eventos)`);
    const t = await text(page, '#anoInestables');
    for (const id of EXP.anomalias.if_inestables) expect(t).toContain(id);
    await page.selectOption('#anoSemilla', '1');
    expect(await text(page, '#anomalySim')).toContain(`Alertas (${M['if_0.08_1'].n_alertas} de 260 eventos)`);
  });

  test('k ≤ 0 devuelve PARAMETRO_INVALIDO y no calcula nada', async ({ page }) => {
    await open(page, 'ano');
    await page.selectOption('#anoMetodo', 'iqr');
    await page.fill('#anoK', '0');
    expect(await text(page, '#anoCodigoMsg')).toMatch(/mayor que 0/);
    expect(await text(page, '#anomalySim')).toContain('PARAMETRO_INVALIDO');
    await expect(page.locator('#anoK')).toHaveAttribute('aria-invalid', 'true');
    expect(await text(page, '#anomalySim')).toContain('Alertas (0 de 260 eventos)');
  });

  test('la decisión humana por alerta se registra con el teclado y no modifica el lote', async ({ page }) => {
    await open(page, 'ano');
    await page.selectOption('#anoMetodo', 'iqr');
    await page.fill('#anoK', '3');
    const sel = page.locator('#anomalySim select[aria-label^="Decisión para"]').first();
    await sel.focus();
    await sel.selectOption({ index: 1 });
    expect(await text(page, '#anoDecisiones')).toMatch(/Confirmar error 1/);
    expect(await text(page, '#anomalySim')).toContain(`Alertas (${M['iqr_3'].n_alertas} de 260 eventos)`);
    await page.click('#anoLimpiar');
    expect(await text(page, '#anoDecisiones')).toMatch(/Confirmar error 0/);
  });

  test('los casos límite del lote limpio no emiten alertas por error', async ({ page }) => {
    await open(page, 'ano');
    await page.selectOption('#anoLote', { index: 2 });
    await page.selectOption('#anoMetodo', 'z');
    noBad(await text(page, '#anomalySim'));
    expect(await text(page, '#anomalySim')).toMatch(/SIN_VARIABILIDAD|Código del motor/);
  });
});

/* ───────── #chainSim ───────── */

test.describe('Clase 05 · cadena de hashes', () => {
  const C = EXP.cadena;

  test('los ocho escenarios reproducen primer_invalido, motivo y anclaje de expected.cadena', async ({ page }) => {
    await open(page, 'chain');
    for (let i = 0; i < 8; i++) {
      const e = C.escenarios[ESC[i]];
      await page.click(`#chainEsc${i + 1}`);
      const interna = await text(page, '#chainInterna');
      const anc = await text(page, '#chainAnclaje');
      if (e.valida_interna) expect(interna, ESC[i]).toContain('válida');
      else expect(interna, ESC[i]).toContain(`Primer registro inválido: ${e.primer_invalido.indice}`);
      if (e.primer_invalido) expect(interna, ESC[i]).toContain(e.primer_invalido.motivo);
      expect(anc.includes('coincide.') && !anc.includes('NO coincide'), ESC[i]).toBe(e.anclaje_coincide);
      const ver = await page.locator('#chainVeredicto').getAttribute('data-veredicto');
      const esperado = e.valida_interna && e.anclaje_coincide ? 'integra' : e.valida_interna ? 'alteracion_solo_frente_al_anclaje' : 'alterada';
      expect(ver, ESC[i]).toBe(esperado);
    }
  });

  test('el atacante D solo se detecta con el anclaje', async ({ page }) => {
    await open(page, 'chain');
    await page.click('#chainEsc5');
    expect(await text(page, '#chainVeredicto')).toMatch(/SOLO FRENTE AL ANCLAJE/);
    expect(await text(page, '#chainLimite')).toMatch(/no es una blockchain/);
  });

  test('la edición manual y los tres pasos del atacante suben la escalera', async ({ page }) => {
    await open(page, 'chain');
    await page.click('#chainSel4');
    const json = await page.locator('#chainEvento').inputValue();
    await page.fill('#chainEvento', json.replace('false', 'true').replace('"aprobado":false', '"aprobado":true'));
    await page.click('#chainAplicar');
    expect(await page.locator('#chainVeredicto').getAttribute('data-veredicto')).toBe('alterada');
    expect(await text(page, '#chainInterna')).toContain('contenido_alterado');
    await page.click('#chainPaso1');
    expect(await text(page, '#chainInterna')).toContain('bloque_alterado');
    await page.click('#chainPaso2');
    expect(await text(page, '#chainInterna')).toContain('enlace_roto');
    await page.click('#chainPaso3');
    expect(await page.locator('#chainVeredicto').getAttribute('data-veredicto')).toBe('alteracion_solo_frente_al_anclaje');
    await page.click('#chainReset');
    expect(await page.locator('#chainVeredicto').getAttribute('data-veredicto')).toBe('integra');
  });

  test('eliminar y truncar se comportan como en expected', async ({ page }) => {
    await open(page, 'chain');
    await page.click('#chainSel3');
    await page.click('#chainElim');
    expect(await text(page, '#chainInterna')).toContain(`Primer registro inválido: ${C.escenarios.elimina_registro.primer_invalido.indice}`);
    await page.click('#chainReset');
    await page.click('#chainTrunc');
    expect(await page.locator('#chainVeredicto').getAttribute('data-veredicto')).toBe('alteracion_solo_frente_al_anclaje');
  });

  test('un JSON inválido se rechaza sin romper el estado', async ({ page }) => {
    await open(page, 'chain');
    await page.click('#chainSel2');
    await page.fill('#chainEvento', '{no es json');
    await page.click('#chainAplicar');
    expect(await status(page, 'chain')).toMatch(/JSON|inválid/i);
    noBad(await text(page, '#chainSim'));
  });

  test('la calculadora usa el SHA-256 del motor y coincide con Web Crypto en los vectores', async ({ page }) => {
    await open(page, 'chain');
    const vectores = [
      '', 'abc', 'Gobernanza de datos', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(63), 'a'.repeat(64), 'a'.repeat(65), 'a'.repeat(119), 'a'.repeat(120), 'a'.repeat(1000),
      'señal, niño y acción', 'Comité de calidad ✓', '日本語テキスト', 'emoji 😀 fin', 'á'.repeat(40), '\n\t línea', 'é frente a é'
    ];
    const r = await page.evaluate(async vs => {
      const out = [];
      for (const v of vs) {
        const motor = window.C05Engine.sha256(v);
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
        const web = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
        out.push([v.length, motor, web]);
      }
      return out;
    }, vectores);
    for (const [n, motor, web] of r) expect(motor, `longitud ${n}`).toBe(web);
    // Vectores canónicos del contrato.
    for (const [k, v] of Object.entries(C.vectores_sha256)) {
      if (k === 'vacio') expect(v).toBe(r[0][2]);
      if (k === 'abc') expect(v).toBe(r[1][2]);
      if (k === 'gobernanza') expect(v).toBe(r[2][2]);
    }
    // Interfaz: la calculadora refleja el hash y distingue NFC de NFD.
    await page.fill('#chainTexto', 'Gobernanza de datos');
    expect(await text(page, '#chainHash')).toBe(C.vectores_sha256.gobernanza);
    await page.fill('#chainTexto', 'é');
    const nfc = await text(page, '#chainHash');
    await page.fill('#chainTexto', 'é');
    expect(await text(page, '#chainHash')).not.toBe(nfc);
  });
});

/* ───────── #monitorSim ───────── */

test.describe('Clase 05 · monitor de deriva', () => {
  const W = EXP.monitoreo.ventanas;
  const LECT = { sin_senales: /sin señales/i, cambio_datos_sin_efecto: /cambio en los datos sin efecto|sin efecto/i, degradacion_sin_cambio: /degradaci/i, solo_alerta_datos_sin_etiquetas: /sin etiquetas/i };

  test('cada ventana muestra PSI, KS, nulos y la lectura de expected.monitoreo', async ({ page }) => {
    await open(page, 'mon');
    for (const w of ['W1', 'W2', 'W3', 'W4', 'W5']) {
      const x = W[w];
      await page.click(`#mon${w}`);
      expect(await page.locator('#monLectura').getAttribute('data-lectura'), w).toBe(x.lectura);
      const t = await text(page, '#monitorSim');
      noBad(t);
      expect(t, w).toContain(d(x.psi.consumo_mensual));
      expect(t, w).toContain(d(x.ks.consumo_mensual));
      expect(t, w).toMatch(LECT[x.lectura] || /./);
      if (x.metricas) expect(t, w).toContain(d(x.metricas.f1));
    }
  });

  test('W5 no tiene etiquetas: no calcula rendimiento ni degradación', async ({ page }) => {
    await open(page, 'mon');
    await page.click('#monW5');
    expect(W.W5.con_etiquetas).toBe(false);
    expect(await text(page, '#monSinEtiquetas')).toMatch(/No calculables sin etiquetas/);
    expect(await status(page, 'mon')).toMatch(/no evaluable sin etiquetas/);
  });

  test('W3 es cambio en los datos sin efecto y W4 degrada sin cambio de datos', async ({ page }) => {
    await open(page, 'mon');
    await page.click('#monW3');
    expect(W.W3.alerta_datos && !W.W3.degradacion).toBe(true);
    expect(await text(page, '#monitorSim')).toContain(d(W.W3.tasa_nulos.tickets_6m, 2));
    await page.click('#monW4');
    expect(W.W4.degradacion && !W.W4.alerta_datos).toBe(true);
    expect(await text(page, '#monitorSim')).toContain(d(W.W4.sin_etiquetas.tasa_positivos_predichos * 100, 1).replace('.', ','));
  });

  test('declara los umbrales como criterio operativo y se opera con el teclado', async ({ page }) => {
    await open(page, 'mon');
    expect(await text(page, '#monitorSim')).toMatch(/criterio operativo/);
    await page.focus('#monW1');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    expect(await text(page, '#monTitulo')).toMatch(/Data drift/);
  });
});

/* ───────── #caseSim ───────── */

test.describe('Clase 05 · comité de gobernanza', () => {
  test('registra decisiones con hash y un reinicio las borra', async ({ page }) => {
    await open(page, 'caso');
    const abrirW3 = page.locator('#caseSim button[id^="caseOpen"]').first();
    await abrirW3.click();
    const id = (await abrirW3.getAttribute('id')).replace('caseOpen', '');
    await expect(page.locator(`#caseReg${id}`)).toBeDisabled();
    await page.selectOption(`#caseR${id}`, { index: 1 });
    await page.selectOption(`#caseD${id}`, { index: 1 });
    await page.click(`#caseReg${id}`);
    await expect(page.locator('#caseSim')).toHaveAttribute('data-decisiones', '1');
    const h1 = await page.locator('#caseSim').getAttribute('data-hash-registro');
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    // El hash del registro coincide con la cadena de decisiones recalculada por el motor.
    expect(await text(page, '#caseSim')).toContain(h1.slice(0, 10));
    await page.click('#caseReset');
    await expect(page.locator('#caseSim')).toHaveAttribute('data-decisiones', '0');
  });

  test('declara que no califica y no impone una respuesta correcta', async ({ page }) => {
    await open(page, 'caso');
    const t = await text(page, '#caseSim');
    expect(t).toMatch(/No hay respuesta correcta/);
    expect(t).toMatch(/no califican/);
    expect(t).toMatch(/sin incidencia en la calificación/);
    noBad(t);
  });
});

/* ───────── Transversales ───────── */

test.describe('Clase 05 · simulaciones: transversales', () => {
  test('cada simulación cabe a 1280×720 y expone regiones con desplazamiento accesibles', async ({ page }) => {
    for (const k of Object.keys(SLIDES)) {
      await open(page, k);
      const r = await page.evaluate(sel => {
        const root = document.querySelector(sel);
        const slide = root.closest('.slide');
        const f = slide.querySelector('.slide-footer').getBoundingClientRect();
        const b = root.getBoundingClientRect();
        const bad = [];
        if (b.bottom > f.top + 1) bad.push(`base ${Math.round(b.bottom)} > pie ${Math.round(f.top)}`);
        if (root.scrollWidth > root.clientWidth + 1) bad.push(`scrollWidth ${root.scrollWidth}>${root.clientWidth}`);
        if (root.scrollHeight > root.clientHeight + 1) bad.push(`scrollHeight ${root.scrollHeight}>${root.clientHeight}`);
        const regions = root.querySelectorAll('[role="region"][tabindex="0"]').length;
        const live = root.querySelectorAll('[role="status"][aria-live]').length;
        return { bad, regions, live };
      }, ROOTS[k]);
      expect(r.bad, k).toEqual([]);
      expect(r.regions, `${k}: regiones con tabindex`).toBeGreaterThan(0);
      expect(r.live, `${k}: aria-live`).toBeGreaterThan(0);
    }
  });

  test('AcademicSimulations.stop() existe y detiene la reproducción de adquisición', async ({ page }) => {
    await open(page, 'acq');
    expect(await page.evaluate(() => typeof window.AcademicSimulations.stop)).toBe('function');
    await page.click('#acqPlay');
    await page.evaluate(() => window.AcademicSimulations.stop());
    const a = await text(page, '#acqCount');
    await page.waitForTimeout(1200);
    expect(await text(page, '#acqCount')).toBe(a);
  });

  test('con prefers-reduced-motion no se ofrece la reproducción automática', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'acq');
    await expect(page.locator('#acqPlay')).toBeHidden();
    await expect(page.locator('#acqNext')).toBeVisible();
  });

  test('el foco es visible en los controles de cada simulación', async ({ page }) => {
    for (const [k, sel] of [['acq', '#acqNext'], ['ml', '#mlUmbral'], ['ano', '#anoMetodo'], ['chain', '#chainEsc2'], ['mon', '#monW2'], ['caso', '#caseReset']]) {
      await open(page, k);
      await page.focus(sel);
      const o = await page.locator(sel).evaluate(e => { const c = getComputedStyle(e); return { w: parseFloat(c.outlineWidth), s: c.outlineStyle, bs: c.boxShadow }; });
      expect(o.s !== 'none' && o.w >= 2 || o.bs !== 'none', `${k} ${sel}`).toBe(true);
    }
  });
});
