import { expect } from '@playwright/test';
import { isolateExternalServices } from './offline-services.js';

export async function enterCatalogs(page, password = 'synthetic-password', externalCount = 2) {
  await isolateExternalServices(page);
  await page.route('https://api.strem.io/api/login', route => route.fulfill({ json: { result: { authKey: 'synthetic-only' } } }));
  const addons = [
    { transportUrl: 'https://catalog.example/manifest.json', manifest: { id: 'catalog', name: 'Catalog addon', catalogs: Array.from({ length: externalCount - 1 }, (_, i) => ({ id: `home-${i}`, type: 'movie', name: 'Home' })) } },
    { transportUrl: 'https://another.example/manifest.json', manifest: { id: 'another', name: 'Another addon', catalogs: [{ id: 'home', type: 'series', name: 'Shows' }] } },
    { transportUrl: 'https://subtitles.example/manifest.json', manifest: { id: 'subtitles', name: 'Subtitle addon', catalogs: [] } },
  ];
  await page.route('https://api.strem.io/api/addonCollectionGet', route => route.fulfill({ json: { result: { addons } } }));
  await page.goto('/configuration/');
  await expect(page.locator('#platformChoice')).toBeVisible();
  await expect(page.locator('#step-1')).toBeHidden();
  await expect(page.locator('#wizardStepToolbar')).toBeHidden();
  await page.locator('[data-setup-platform="stremio"]').click();
  await page.locator('#stremioSetupEmail').fill('synthetic@example.com');
  await page.locator('#stremioSetupPassword').fill(password);
  await page.locator('#stremioSetupLogin [type=submit]').click();
  await expect(page.locator('#connectionsStep')).toBeVisible();
  await page.locator('#btnNext').click();
  await expect(page.locator('#stremioCatalogStep')).toBeVisible();
  return addons;
}

export async function enterFinish(page, password) {
  const addons = await enterCatalogs(page, password);
  await page.route('https://api.themoviedb.org/3/authentication?**', route => route.fulfill({ json: { success: true } }));
  await page.route('https://api.mdblist.com/user?**', route => route.fulfill({ json: { user_id: 1, username: 'synthetic' } }));
  await page.locator('#btnNext').click();
  await page.locator('#keyTmdb').fill('0123456789abcdef0123456789abcdef');
  await page.locator('#keyMdblist').fill('synthetic-mdblist-key');
  await page.locator('#btnValidateApiKeys').click();
  await expect(page.locator('#btnNext')).toBeEnabled();
  for (let index = 0; index < 3; index++) {
    await page.locator('#btnNext').click();
    if (index === 0) await expect(page.locator('[data-poster-section-heading]')).toBeHidden();
  }
  await expect(page.locator('#stremioFinishStep')).toBeVisible();
  return addons;
}

