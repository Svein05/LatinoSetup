import { expect, test } from '@playwright/test';
import { isolateExternalServices } from './support/offline-services.js';

test('Stremio Account reorders and verifies addons without making local network requests', async ({ page }) => {
  await isolateExternalServices(page);
  let addons = ['First addon', 'Local Files', 'Third addon'].map((name, index) => ({
    transportUrl: index === 1 ? 'http://127.0.0.1:11470/local-addon/manifest.json' : `https://addon-${index}.example/manifest.json`,
    manifest: { id: `addon-${index}`, name, catalogs: [] },
  }));
  let writes = 0, localReads = 0;
  await page.route('http://127.0.0.1:11470/**', route => { localReads++; return route.abort(); });
  await page.route('https://api.strem.io/api/**', route => {
    const operation = new URL(route.request().url()).pathname.split('/').at(-1);
    if (operation === 'addonCollectionSet') { writes++; addons = route.request().postDataJSON().addons; }
    const result = { login: { authKey: 'synthetic-key' }, getUser: { _id: 'synthetic', email: 'test@example.com' },
      datastoreGet: [], addonCollectionGet: { addons }, addonCollectionSet: { success: true } }[operation];
    return route.fulfill({ json: { result } });
  });
  await page.goto('/account/');
  await page.getByRole('button', { name: 'Seleccionar Stremio' }).click();
  await page.locator('#accountEmail').fill('test@example.com');
  await page.locator('#accountPassword').fill('synthetic-password');
  await page.locator('#accountAuthForm button[type=submit]').click();
  await expect(page.locator('#accountDashboardView')).toBeVisible();
  await expect(page.locator('[data-section=avatars]')).toBeHidden();
  await expect(page.locator('[data-section=settings]')).toBeHidden();
  await page.locator('[data-section=addons]').click();
  const list = page.locator('#accountAddonsListContainer');
  await expect(list).toContainText('Local Files');
  await list.locator('.btn-move-up').last().click();
  expect(writes).toBe(0);
  await page.locator('#btnAccountSave').click();
  await expect(page.locator('#accountSaveStatus')).toContainText('Cambios guardados y comprobados');
  expect(addons.map(addon => addon.manifest.name)).toEqual(['First addon', 'Third addon', 'Local Files']);
  expect(writes).toBe(1);
  expect(localReads).toBe(0);
  await page.locator('#btnAccountRefreshAddons').click();
  await expect(list).toContainText('Third addon');
  await page.locator('#btnAccountLogout').click();
  await expect(page.locator('#accountPlatformChoice')).toBeVisible();
});
