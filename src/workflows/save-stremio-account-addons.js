import { matchesStremioInstallation, stremioAddonSnapshot } from '../features/stremio-setup/index.js';

/** An uncertain write is only reconciled by reads, never blindly submitted again. */
export async function saveStremioAccountAddons({ state, client, expected, signal }) {
  const pending = state.stremioPendingAddons;
  if (!pending) {
    const latest = await client.readAddons(state.session, signal);
    if (stremioAddonSnapshot(latest) !== stremioAddonSnapshot(state.stremioBaseline)) {
      throw new Error('Los addons cambiaron en Stremio. Deshaz el borrador y actualiza la lista antes de guardar.');
    }
    state.stremioPendingAddons = structuredClone(expected);
    try { await client.writeAddons(state.session, expected, signal); }
    catch (error) {
      if (error.outcome === 'rejected') state.stremioPendingAddons = null;
      if (!state.stremioPendingAddons) throw error;
    }
  }
  const saved = await client.readAddons(state.session, signal);
  const requested = state.stremioPendingAddons;
  if (!matchesStremioInstallation(saved, requested)) {
    throw new Error('No se pudo confirmar el orden guardado. Pulsa Guardar para comprobarlo nuevamente; no se repetirá el envío.');
  }
  state.stremioBaseline = structuredClone(saved);
  state.stremioPendingAddons = null;
  state.dirty.addons = false; state.addonHistory = [];
  return saved;
}
