import { updateSaveButtonUI } from '../account-state.js';
import { updateUndoButtonUI } from '../account-undo.js';
import { renderReadFeedback } from '../read-feedback.js';

export function createStremioAccountView({ root, state, sections }) {
  const locked = () => Boolean(state.stremioPendingAddons || state.stremioPendingAvatar);
  function update() {
    updateSaveButtonUI(root, state); updateUndoButtonUI(root, state);
    const busy = state.isSaving || state.isLoadingProfile;
    root.querySelectorAll('.account-section-pane').forEach(pane => { pane.inert = busy || locked(); });
    root.getElementById('btnAccountUndo').disabled ||= busy || locked();
    root.getElementById('btnAccountSave').disabled ||= busy || state.loadErrors?.addons || !Object.values(state.dirty).some(Boolean);
    root.getElementById('btnAccountLogout').disabled = busy;
  }
  function render() {
    if (state.activeSection === 'addons') {
      if (!renderReadFeedback(root.getElementById('accountAddonsListContainer'), {
        loading: state.isLoadingProfile, shape: 'addons',
        error: state.loadErrors?.addons ? 'No se pudo cargar la cuenta de Stremio.' : '', retry: () => sections.reload?.(),
      })) sections.addons.render();
    }
    if (state.activeSection === 'avatars') sections.avatars.render();
    if (state.activeSection === 'aiometadata') sections.metadata.render();
    root.getElementById('sidebarActiveName').textContent = state.profiles[0]?.name || 'Mi cuenta';
    root.getElementById('sidebarActiveAvatar').src = state.profiles[0]?.avatar_url || '/assets/icons/avatar-placeholder.svg';
    update();
  }
  function activate(section) {
    if (state.isSaving || !['overview', 'avatars', 'addons', 'aiometadata'].includes(section)) return;
    state.activeSection = section;
    root.querySelectorAll('.account-nav-btn').forEach(button => button.classList.toggle('is-active', button.dataset.section === section));
    root.querySelectorAll('.account-section-pane').forEach(pane => pane.classList.toggle('is-active', pane.id === `sectionPane-${section}`));
    render();
  }
  return { update, render, activate, locked };
}
