import { createLifetime } from '../../../shared/ui/lifetime.js';
import { managePageDialogs } from '../../../shared/ui/dialog-accessibility.js';
import { createAccountAvatars } from '../sections/avatar-controller.js';
import { createAccountAddons } from '../sections/addons-controller.js';
import { createAccountMetadata } from '../sections/metadata-controller.js';
import { setupScrollableTabs } from '../tabs-navigation.js';
import { performAccountUndo } from '../account-undo.js';
import { createAccountSaveStatus } from '../save-status.js';
import { accountStremioAddons } from './data.js';
import { createStremioAccountView } from './view.js';
import { createStremioAccountLoader } from './loader.js';
import { bindStremioAccountAuthentication } from './authentication.js';
import { saveStremioAccount } from '../../../workflows/save-stremio-account.js';

function bindNavigation({ root, state, lifetime, sections, view, save, logout }) {
  lifetime.on(root.getElementById('btnAccountSave'), 'click', () => { void save(); });
  lifetime.on(root.getElementById('btnAccountUndo'), 'click', () => {
    if (state.isSaving || view.locked()) return;
    performAccountUndo(state, { updateUI: view.update, renderAddons: sections.addons.render,
      renderAio: sections.metadata.render, updateAvatarUI: sections.avatars.render });
  });
  lifetime.on(root.getElementById('btnAccountLogout'), 'click', () => { if (!state.isSaving) logout(); });
  root.querySelectorAll('.account-nav-btn').forEach(button => lifetime.on(button, 'click', () => view.activate(button.dataset.section)));
}

export function createStremioAccountController(deps) {
  const { root, state, services, stremio: client } = deps;
  const lifetime = createLifetime();
  const notify = deps.showToast || (() => {});
  const progress = createAccountSaveStatus(root);
  const sections = {};
  const view = createStremioAccountView({ root, state, sections });
  const context = { root, state, services, lifetime, notify, updateUI: view.update,
    setupPasswordToggles: () => deps.setupPasswordToggles?.(root) };
  const loader = createStremioAccountLoader({ root, state, client, lifetime, sections, view, notify });
  let initialized = false;
  state.platform = 'stremio';
  const save = () => saveStremioAccount({ state, client, signal: lifetime.signal,
    readManifest: url => services.requestJson(url, { signal: lifetime.signal, credentials: 'omit', redirect: 'error' }),
    resolveAvatar: deps.resolveAvatarCdnUrl, updateMetadataConfiguration: deps.updateMetadataConfiguration,
    resolveOwnerInstanceUrl: deps.resolveOwnerInstanceUrl,
    ui: { update: view.update, progress, render: view.render, addonsSaved: descriptors => {
      state.installedAddons = accountStremioAddons(descriptors);
      state.originalInstalledAddons = structuredClone(state.installedAddons); loader.present();
    } },
  });
  return {
    state,
    init() {
      if (initialized) return;
      initialized = true;
      sections.avatars = createAccountAvatars(context); sections.metadata = createAccountMetadata(context);
      sections.reload = () => { void loader.load(); };
      sections.addons = createAccountAddons({ ...context, reload: () => { void loader.load(); } });
      lifetime.add(managePageDialogs(root)); lifetime.add(setupScrollableTabs(root) || (() => {}));
      const passwords = deps.setupPasswordToggles?.(root); if (passwords) lifetime.add(passwords);
      bindStremioAccountAuthentication({ root, state, client, lifetime, loader });
      bindNavigation({ root, state, lifetime, sections, view, save, logout: deps.onLogout }); view.update();
    },
    dispose() {
      sections.metadata?.cancel(); lifetime.dispose();
      state.session = null; state.stremioUser = null; state.stremioBaseline = [];
      state.stremioPendingAddons = null; state.stremioPendingAvatar = null;
    },
  };
}
