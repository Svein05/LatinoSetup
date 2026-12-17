import { renderReadFeedback } from '../read-feedback.js';
import { applyStremioAccount } from './data.js';
import { presentStremioAccountOverview } from './overview.js';

function presentLibrary(root, state, library, retry) {
  presentStremioAccountOverview(root, state, library);
  if (!state.libraryError) return;
  for (const id of ['metricLibraryCount', 'metricWatchedCount', 'metricProgressCount']) root.getElementById(id).textContent = '—';
  for (const id of ['rowCurrentlyWatchingCards', 'rowRecentlyWatchedCards']) renderReadFeedback(root.getElementById(id), {
    error: 'No se pudo cargar la actividad de Stremio.', retry,
  });
}

export function createStremioAccountLoader({ root, state, client, lifetime, sections, view, notify }) {
  let library = [];
  const present = () => presentLibrary(root, state, library, () => { void load(); });
  async function load(addons) {
    if (state.isLoadingProfile || view.locked()) return;
    if (Object.values(state.dirty).some(Boolean)) { notify('Guarda o deshaz los cambios antes de actualizar.', 'warning'); return; }
    state.isLoadingProfile = true; view.update();
    const pending = root.getElementById('accountAddonsListContainer');
    renderReadFeedback(pending, { loading: true, shape: 'addons' });
    try {
      const [user, descriptors, items] = await Promise.all([
        client.readUser(state.session, lifetime.signal),
        addons || client.readAddons(state.session, lifetime.signal),
        client.readLibrary(state.session, lifetime.signal).then(value => ({ value }), () => ({ error: true })),
      ]);
      if (lifetime.signal.aborted) return;
      sections.metadata.cancel(); applyStremioAccount(state, { user, addons: descriptors });
      library = items.value || []; state.libraryError = Boolean(items.error);
      state.loadErrors = {}; present(); view.render();
    } catch {
      if (!lifetime.signal.aborted) {
        state.loadErrors.addons = true;
        view.activate('addons');
        renderReadFeedback(pending, { error: 'No se pudo cargar la cuenta de Stremio.', retry: () => { void load(); } });
      }
    } finally { state.isLoadingProfile = false; if (!lifetime.signal.aborted) view.update(); }
  }
  return { load, present };
}
