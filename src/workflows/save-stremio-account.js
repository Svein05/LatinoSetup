import { prepareStremioAccountAddons } from './prepare-stremio-account-addons.js';
import { saveStremioAccountAddons } from './save-stremio-account-addons.js';
import { saveStremioAccountAvatar } from './save-stremio-account-avatar.js';
import { saveAccountAioMetadata } from './save-account-aiometadata.js';

export async function saveStremioAccount(context) {
  const { state, client, signal, ui } = context;
  if (state.isSaving || state.isLoadingProfile || state.loadErrors?.addons || !state.session?.authKey
    || !Object.values(state.dirty).some(Boolean)) return;
  state.isSaving = true; ui.update(); ui.progress('Preparando cambios…', 5);
  const changed = Object.keys(state.dirty).filter(key => state.dirty[key]);
  try {
    const expected = state.stremioPendingAddons || (state.dirty.addons
      ? await prepareStremioAccountAddons(state, context.readManifest) : null);
    if (signal.aborted) return;
    if (state.dirty.addons) {
      ui.progress('Guardando y comprobando addons…', 30);
      const saved = await saveStremioAccountAddons({ state, client, expected, signal });
      ui.addonsSaved(saved);
    }
    if (state.dirty.avatar) {
      ui.progress('Guardando y comprobando avatar…', 55);
      await saveStremioAccountAvatar({ state, client, resolveAvatar: context.resolveAvatar, signal });
    }
    if (state.dirty.aiometadata) {
      ui.progress('Guardando AIOMetadata…', 80);
      await saveAccountAioMetadata({ state, updateMetadataConfiguration: context.updateMetadataConfiguration,
        resolveOwnerInstanceUrl: context.resolveOwnerInstanceUrl });
    }
    if (signal.aborted) return;
    ui.progress('Cambios guardados y comprobados.', 100, 'success'); ui.render();
  } catch (error) {
    const completed = changed.filter(key => !state.dirty[key]);
    if (!signal.aborted) ui.progress(`${completed.length ? 'Algunos cambios ya se guardaron. ' : ''}${error.message}`, 0, 'error');
  } finally {
    state.isSaving = false;
    if (!signal.aborted) ui.update();
  }
}
