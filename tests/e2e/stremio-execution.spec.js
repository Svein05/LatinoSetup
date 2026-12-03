import { expect, test } from '@playwright/test';
import { enterCatalogs, enterFinish } from './support/stremio-setup.js';

async function captureStarOrigins(page) {
  await page.addInitScript(() => {
    window.starOrigins = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function(frames, options) {
      if (this.classList.contains('completion-star')) {
        const bar = document.querySelector('#stremioInjectionBar').getBoundingClientRect();
        window.starOrigins.push({ transform: frames[0]?.transform, right: bar.right, y: bar.top + bar.height / 2 });
      }
      return animate.call(this, frames, options);
    };
  });
}

test('the total capacity includes external rows and adding stops at 100', async ({ page }) => {
  await enterCatalogs(page);
  await page.locator('[data-stremio-manage]').click();
  const manager = page.locator('#stremioCatalogManager');
  for (let i = 30; i < 100; i++) await manager.locator('[data-catalog-add]:enabled').first().click();
  await expect(manager.locator('[data-count]')).toContainText('100 / 100');
  await expect(manager.locator('[data-catalog-add]:enabled')).toHaveCount(0);
  await manager.locator('[data-catalog-add]').first().dispatchEvent('click');
  await expect(page.locator('[data-stremio-count]')).toContainText('100 / 100 listas');
  await manager.getByRole('button', { name: 'Listo', exact: true }).click();
  await expect(page.locator('#btnNext')).toBeEnabled();
  await page.locator('[data-block-key="setup:aiometadata"] [data-block-toggle]').click();
  await page.locator('[data-row-remove]').first().click();
  await page.locator('[data-stremio-manage]').click();
  await expect(manager.locator('[data-catalog-add]:enabled').first()).toBeEnabled();
  await expect(manager.locator('[data-count]')).toContainText('99 / 100');
});

test('an already oversized account cannot continue through catalogs', async ({ page }) => {
  await enterCatalogs(page, 'synthetic-password', 101);
  await expect(page.locator('[data-stremio-count]')).toContainText('129 / 100 listas');
  await expect(page.locator('[data-stremio-capacity-error]')).toContainText('quita 29');
  await expect(page.locator('#btnNext')).toBeDisabled();
});

for (const rejected of [false, true]) {
test(`shared final controls show ${rejected ? 'rejection without success' : 'confirmed success and a star from the bar'}`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1100 });
  await captureStarOrigins(page);
  const original = await enterFinish(page);
  let prepared, saved, manifest, completionWrites = 0, accountWrites = 0;
  await page.route('**/api/config/save', route => {
    prepared = route.request().postDataJSON().config;
    return route.fulfill({ json: { success: true, userUUID: 'synthetic-setup-id' } });
  });
  await page.route('**/stremio/synthetic-setup-id/manifest.json', route => {
    manifest = { id: 'aiometadata', name: 'AIOMetadata', version: '1.0.0', resources: ['catalog', 'meta'], catalogs: prepared.catalogs.map(c => ({
      id: c.displayType ? `${c.id}_${c.type}` : c.id, type: c.displayType || c.type, name: c.name,
      extra: [{ name: 'genre', options: Array.from({ length: 42 }, (_, i) => `Género ${i}`) }, { name: 'skip' }],
    })) };
    return route.fulfill({ json: manifest });
  });
  await page.route('https://api.strem.io/api/addonCollectionGet', route => route.fulfill({ json: { result: { addons: saved || original } } }));
  await page.route('https://api.strem.io/api/addonCollectionSet', route => {
    accountWrites++;
    if (rejected) return route.fulfill({ json: { error: { message: 'Rejected synthetic fixture' } } });
    saved = route.request().postDataJSON().addons;
    return route.fulfill({ json: { result: { success: true } } });
  });
  await page.route('**/api/completions', route => {
    if (route.request().method() === 'POST') completionWrites++;
    return route.fulfill({ json: { environment: 'testing', value: completionWrites, status: 'recorded' } });
  });
  const finish = page.locator('#stremioFinishStep'), button = finish.locator('[data-stremio-execute]');
  await expect(finish.locator('[data-setup-summary]')).toHaveClass(await page.locator('#step-7 [data-setup-summary]').getAttribute('class'));
  await expect(finish.locator('[data-setup-summary-rows]')).toContainText('28 catálogos seleccionados');
  await expect(finish.locator('[data-setup-summary-rows]')).not.toContainText('Colecciones nativas');
  await expect(page.locator('#aioPassword')).toHaveCount(1);
  await expect(page.locator('#stremioAddonPassword')).toHaveCount(1);
  await page.locator('#stremioAddonPassword').fill('synthetic-password');
  await finish.locator('[data-stremio-final-eye]').click();
  await expect(page.locator('#stremioAddonPassword')).toHaveAttribute('type', 'text');
  await button.click();
  if (rejected) {
    await expect(finish.locator('[data-stremio-final-status]')).toContainText('Stremio rechazó');
    await expect(button).not.toHaveClass(/is-setup-complete/);
    await expect(button).toBeEnabled();
    expect(completionWrites).toBe(0);
  } else {
    await expect(button).toHaveClass(/is-setup-complete/);
    await expect(button).toBeDisabled();
    await expect(button).toHaveCSS('opacity', '1');
    await expect(button).toHaveCSS('border-color', /52, 211, 153/);
    await expect(finish.locator('[data-setup-phase-step]')).toHaveText('Fase 5 de 5');
    await expect(finish.locator('[data-setup-progress-bar]')).toHaveAttribute('aria-valuenow', '100');
    await expect.poll(() => completionWrites).toBe(1);
    await expect.poll(() => page.evaluate(() => window.starOrigins.length)).toBeGreaterThan(0);
    const origin = await page.evaluate(() => window.starOrigins[0]);
    const xy = origin.transform.match(/translate\(([-\d.]+)px,([-\d.]+)px\)/);
    expect(Number(xy[1])).toBeCloseTo(origin.right, 0);
    expect(Number(xy[2])).toBeCloseTo(origin.y, 0);
    expect(saved[0].manifest).toEqual(manifest);
    expect(new TextEncoder().encode(JSON.stringify(manifest)).length).toBeGreaterThan(8192);
  }
  expect(accountWrites).toBe(1);
});
}
