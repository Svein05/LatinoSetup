import { createLifetime } from '../../shared/ui/lifetime.js';
import { createAccountController } from './account-controller.js';
import { createInitialAccountState, clearSession } from './account-state.js';
import { presentAccountPlatform } from './platform-view.js';
import { createStremioAccountController } from './stremio/controller.js';
import { setAuthBusy, setAuthError } from './auth-feedback.js';

export function createPlatformAccountController(deps) {
  const root = deps.root || document;
  const lifetime = createLifetime();
  let active = null;
  let initialized = false;
  const empty = createInitialAccountState();
  function reset() {
    if (active) { clearSession(active.state); active.dispose(); active = null; }
    clearSession(empty);
    setAuthBusy(root.getElementById('accountAuthForm'), false); setAuthError(root);
    const status = root.getElementById('accountSaveStatus'); if (status) status.hidden = true;
    root.querySelectorAll('input').forEach(input => {
      if (!['checkbox', 'radio'].includes(input.type)) input.value = '';
    });
    root.querySelectorAll('.btn-toggle-key[data-target]').forEach(button => {
      const input = root.getElementById(button.dataset.target); if (input) input.type = 'password';
    });
    for (const id of ['accountAddonsListContainer', 'accountAioCard', 'accountSettingsContainer', 'avatarsCatalogContainer']) {
      root.getElementById(id)?.replaceChildren();
    }
    root.querySelectorAll('[role="dialog"], .fixed[id^="modal"]').forEach(modal => {
      modal.classList.remove('flex'); modal.classList.add('hidden');
    });
    presentAccountPlatform(root, null);
  }
  async function choose(platform) {
    if (active || !['nuvio', 'stremio'].includes(platform)) return;
    presentAccountPlatform(root, platform);
    const options = { ...deps, root, state: createInitialAccountState(), onLogout: reset };
    active = platform === 'stremio' ? createStremioAccountController(options) : createAccountController(options);
    try { await active.init(); }
    catch { reset(); deps.showToast?.('No se pudo abrir Cuenta. Inténtalo nuevamente.', 'error'); }
  }
  return {
    get state() { return active?.state || empty; },
    init() {
      if (initialized) return;
      initialized = true; reset();
      root.querySelectorAll('[data-account-platform]').forEach(button => lifetime.on(button, 'click', () => {
        void choose(button.dataset.accountPlatform);
      }));
    },
    reset,
    dispose() { reset(); lifetime.dispose(); },
  };
}
