import { expect, it } from 'vitest';
import { stremioCatalogUsage, catalogCapacityVerdict, validateStremioStep } from './index.js';

it.each([99, 100, 101])('enforces the assistant limit against %i total rows including external addons', total => {
  const url = 'https://catalog.example/manifest.json';
  const state = { profileAddons: [{ url }], stremio: { session: {}, selected: Array.from({ length: total - 2 }, (_, i) => `movie:${i}`),
    originalAddons: [{ transportUrl: url, manifest: { catalogs: [
      { id: 'external-movie', type: 'movie' }, { id: 'external-series', type: 'series' },
      { id: 'search', type: 'movie', extra: [{ name: 'search', isRequired: true }] },
    ] } }] } };
  expect(stremioCatalogUsage(state)).toEqual({ metadata: total - 2, external: 2, total, limit: 100 });
  expect(catalogCapacityVerdict(total).valid).toBe(total <= 100);
  for (const step of [3, 6]) expect(validateStremioStep(step, state).valid).toBe(total <= 100);
  if (total > 100) expect(validateStremioStep(7, state)).toMatchObject({ valid: false, error: expect.stringContaining('quita 1') });
});

it('does not double count selected keys and unblocks after a row is removed', () => {
  const state = { profileAddons: [], stremio: { selected: Array.from({ length: 101 }, (_, i) => `movie:${i}`) } };
  expect(validateStremioStep(3, state).valid).toBe(false);
  state.stremio.selected.pop();
  state.stremio.selected.push(state.stremio.selected[0]);
  expect(stremioCatalogUsage(state).total).toBe(100);
  expect(validateStremioStep(3, state).valid).toBe(true);
});
