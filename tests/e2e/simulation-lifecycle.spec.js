// Ciclo de vida de simulaciones (Fase 4, OPT-05): montaje perezoso, suspensión al salir con estado conservado,
// detención de animaciones, precarga total opcional y errores visibles sin romper la navegación.
// Funciona con el gestor genérico shared/presentation/simulations.js (window.AcademicSimulationHost).
import { test, expect, openDeck } from './helpers.js';

const DECK = n => `clases/${n}/presentacion.html`;

/** Simulaciones registradas por clase: contenedor, sonda de contenido y, si tiene animación, sus controles. */
const CLASES = {
  '01': {
    ids: ['lifeSim', 'mechanismSim', 'batchSim', 'profileSim', 'queueSim'],
    probe: { lifeSim: '#lifeButtons button', mechanismSim: '#mechanismButtons button', batchSim: '#batchViz .lane', profileSim: '#profileTable table', queueSim: '#queueNote' },
    estado: { id: 'queueSim', accion: '#queueStep', lee: '#queueNote' },
    anim: { id: 'batchSim', play: '#batchPlay', lee: '#batchClock', pulsado: null, reposo: '▶ Reproducir' }
  },
  '02': {
    ids: ['eeSim', 'labSim', 'querySim', 'govSim'],
    probe: { eeSim: '#eeLanes > *', labSim: '#labTable table', querySim: '#qOps button', govSim: '#gTabs button' },
    estado: { id: 'labSim', accion: '#labNext', lee: '#labCount' },
    anim: { id: 'eeSim', play: '#eeRun', lee: '#eeClock', pulsado: null, reposo: '▶ Ejecutar' }
  },
  '03': {
    ids: ['dimLab', 'gateSim', 'integritySim', 'pipelineSim', 'monitorSim'],
    probe: { dimLab: 'button', gateSim: 'button', integritySim: 'button', pipelineSim: '#plCount', monitorSim: '#monLots button' },
    estado: { id: 'pipelineSim', accion: '#plNext', lee: '#plCount' },
    anim: { id: 'pipelineSim', play: '#plPlay', lee: '#plCount', pulsado: 'aria-pressed', reposo: '▶ Reproducir' }
  },
  '04': {
    ids: ['joinSim', 'integrationLab', 'archSim', 'starSim', 'aggLab', 'kmeansSim', 'treeSim'],
    probe: { joinSim: '#joinEscenario', integrationLab: '.c4-count', archSim: 'button', starSim: 'button', aggLab: 'button', kmeansSim: 'button', treeSim: 'button' },
    estado: { id: 'integrationLab', accion: 'button:has-text("Paso ▶")', lee: '.c4-count' },
    anim: { id: 'integrationLab', play: '#integrationLab button.primary', lee: '#integrationLab .c4-count', pulsado: 'aria-pressed', reposo: 'Reproducir' }
  },
  '05': {
    ids: ['acqSim', 'mlQualityLab', 'anomalySim', 'chainSim', 'monitorSim', 'caseSim'],
    probe: { acqSim: '#acqCount', mlQualityLab: 'button', anomalySim: 'button', chainSim: 'button', monitorSim: 'button', caseSim: 'button' },
    estado: { id: 'acqSim', accion: '#acqNext', lee: '#acqCount' },
    anim: { id: 'acqSim', play: '#acqPlay', lee: '#acqCount', pulsado: 'aria-pressed', reposo: 'Reproducir' }
  }
};

const states = page => page.evaluate(() => window.AcademicSimulationHost.states());
const state = (page, id) => page.evaluate(i => window.AcademicSimulationHost.state(i), id);
/** Índice de la diapositiva que contiene el contenedor. */
const slideIndex = (page, id) => page.evaluate(i => [...document.querySelectorAll('.slide')].indexOf(document.getElementById(i).closest('.slide')), id);
/** Navega con el API del deck (`deck` es una constante global de la presentación). */
const go = (page, index) => page.evaluate(i => deck.go(i), index);
const norm = s => String(s).replace(/\s+/g, ' ').trim();
const text = async (page, sel) => norm(await page.locator(sel).first().evaluate(e => e.textContent));

for (const [n, cfg] of Object.entries(CLASES)) {
  test.describe(`Clase ${n} · ciclo de vida de simulaciones`, () => {
    test('al abrir la portada ninguna simulación está inicializada', async ({ page }) => {
      await openDeck(page, '', DECK(n));
      const s = await states(page);
      expect(Object.keys(s).sort()).toEqual([...cfg.ids].sort());
      const siguiente = await page.evaluate(() => deck.current() + 1);
      for (const id of cfg.ids) {
        // La precarga ociosa solo puede adelantar la simulación de la diapositiva siguiente (en la portada, ninguna).
        if ((await slideIndex(page, id)) === siguiente) continue;
        expect(s[id], id).toBe('UNINITIALIZED');
        await expect(page.locator(`#${id}`)).toHaveAttribute('data-sim-state', 'UNINITIALIZED');
      }
    });

    test('cada simulación se inicializa al visitar su diapositiva y se suspende al salir', async ({ page }) => {
      await openDeck(page, '', DECK(n));
      for (const id of cfg.ids) {
        const idx = await slideIndex(page, id);
        await go(page, idx);
        expect(await state(page, id), `${id} al entrar`).toBe('ACTIVE');
        await expect(page.locator(`#${id}`)).toHaveAttribute('data-sim-state', 'ACTIVE');
        await expect(page.locator(`#${id} ${cfg.probe[id]}`).first(), `${id}: contenido`).toBeAttached();
        await go(page, 0);
        expect(await state(page, id), `${id} al salir`).toBe('SUSPENDED');
        await expect(page.locator(`#${id}`)).toHaveAttribute('data-sim-state', 'SUSPENDED');
      }
    });

    test('el estado de la simulación se conserva al volver', async ({ page }) => {
      await openDeck(page, '', DECK(n));
      const { id, accion, lee } = cfg.estado;
      await go(page, await slideIndex(page, id));
      await page.locator(`#${id} ${accion}`.replace('#' + id + ' #', '#')).first().click();
      const antes = await text(page, `#${id} ${lee}`.replace('#' + id + ' #', '#'));
      await go(page, 0);
      expect(await state(page, id)).toBe('SUSPENDED');
      await go(page, await slideIndex(page, id));
      expect(await state(page, id)).toBe('ACTIVE');
      expect(await text(page, `#${id} ${lee}`.replace('#' + id + ' #', '#'))).toBe(antes);
      // El contenedor no se reconstruyó: el estado sigue siendo el de la primera visita (no volvió al paso inicial).
      expect(antes).not.toBe('');
    });

    test('una animación en curso se detiene al salir y no avanza fuera de la diapositiva', async ({ page }) => {
      await page.clock.install();
      await openDeck(page, '', DECK(n));
      const { id, play, lee, pulsado, reposo } = cfg.anim;
      await go(page, await slideIndex(page, id));
      const antes0 = await text(page, lee);
      await page.locator(play).click();
      await page.clock.runFor(6000);
      const enMarcha = await text(page, lee);
      expect(enMarcha, 'la reproducción avanzó').not.toBe(antes0);
      await go(page, 0);
      await page.clock.runFor(30000);
      await go(page, await slideIndex(page, id));
      const alVolver = await text(page, lee);
      await page.clock.runFor(30000);
      expect(await text(page, lee), 'no sigue avanzando al volver').toBe(alVolver);
      const boton = page.locator(play);
      if (pulsado) await expect(boton).toHaveAttribute(pulsado, 'false');
      await expect(boton).toContainText(reposo);
    });

    test('?precargar=todas inicializa todas las simulaciones', async ({ page }) => {
      await openDeck(page, '?precargar=todas', DECK(n));
      const s = await states(page);
      for (const id of cfg.ids) {
        expect(['READY', 'ACTIVE'], `${id}: ${s[id]}`).toContain(s[id]);
        await expect(page.locator(`#${id} ${cfg.probe[id]}`).first(), `${id}: contenido`).toBeAttached();
      }
    });
  });
}

test.describe('Ciclo de vida · casos transversales', () => {
  test('al ocultar la pestaña la reproducción se suspende (Clase 04 y 05)', async ({ page }) => {
    for (const n of ['04', '05']) {
      await page.clock.install();
      await openDeck(page, '', DECK(n));
      const { id, play, lee } = CLASES[n].anim;
      await go(page, await slideIndex(page, id));
      await page.locator(play).click();
      await page.clock.runFor(3000);
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      expect(await state(page, id)).toBe('SUSPENDED');
      const antes = await text(page, lee);
      await page.clock.runFor(20000);
      expect(await text(page, lee), `${n}: sigue detenida`).toBe(antes);
    }
  });

  test('un init que lanza muestra un error visible con role=alert y no rompe la navegación', async ({ page }) => {
    await openDeck(page, '', DECK('04'));
    await page.evaluate(() => {
      const slide = document.querySelectorAll('.slide')[2];
      const root = document.createElement('div');
      root.id = 'simFalla';
      slide.append(root);
      window.AcademicSimulationHost.register('simFalla', { init() { throw new Error('fallo de prueba'); } });
    });
    await go(page, 2);
    const alerta = page.locator('#simFalla .sim-error[role="alert"]');
    await expect(alerta).toBeVisible();
    await expect(alerta).toContainText('fallo de prueba');
    expect(await state(page, 'simFalla')).toBe('ERROR');
    // La navegación y las demás simulaciones siguen funcionando.
    await page.keyboard.press('ArrowRight');
    expect(await page.evaluate(() => deck.current())).toBe(3);
    const idx = await slideIndex(page, 'joinSim');
    await go(page, idx);
    expect(await state(page, 'joinSim')).toBe('ACTIVE');
    await go(page, 2);
    await expect(alerta).toBeVisible();
    expect(await state(page, 'simFalla')).toBe('ERROR');
  });

  test('si falta el motor de la clase, la simulación muestra su mensaje sin lanzar (Clase 04)', async ({ page }) => {
    await page.route('**/clases/04/integracion-motor.js', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
    await openDeck(page, '', DECK('04'));
    await go(page, await slideIndex(page, 'joinSim'));
    await expect(page.locator('#joinSim')).toContainText('No se pudo cargar el motor de cálculo de la Clase 04');
    await page.keyboard.press('ArrowRight');
    expect(await page.evaluate(() => deck.current())).toBeGreaterThan(0);
  });
});
