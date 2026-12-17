import { installedCatalogBlocks } from '../../../features/stremio-setup/index.js';
import { manageDialog } from '../../../shared/ui/dialog-accessibility.js';

function createWarning(root, lifetime) {
  const modal = root.createElement('div');
  modal.id = 'stremioAddonOrderWarning';
  modal.className = 'popup-overlay fixed inset-0 z-[120] hidden items-center justify-center p-4';
  modal.innerHTML = `<section class="popup-panel w-full max-w-md p-6 space-y-4">
    <header class="popup-title flex items-center justify-between gap-4">
      <h2><i class="fa-solid fa-layer-group text-orange-400 mr-2" aria-hidden="true"></i>Cambiar orden de catálogos</h2>
      <button id="stremioAddonOrderClose" type="button" class="w-8 h-8 rounded-lg text-white/60" aria-label="Cerrar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </header>
    <p class="text-sm text-white/70 leading-relaxed">El orden de este addon viene de tu selección en Catálogos. Si lo mueves respecto a otros addons con catálogos, también cambiará el orden de sus listas.</p>
    <footer class="popup-actions">
      <button id="stremioAddonOrderCancel" type="button" class="lat-capsule-btn glass">Cancelar</button>
      <button type="button" data-confirm-order class="lat-capsule-btn solid">Cambiar orden</button>
    </footer>
  </section>`;
  root.body.append(modal);
  lifetime.add(manageDialog(modal));
  lifetime.add(() => modal.remove());
  let pending;
  const close = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); pending = undefined; };
  lifetime.on(modal, 'click', event => {
    if (event.target === modal || event.target.closest('#stremioAddonOrderClose, #stremioAddonOrderCancel')) close();
    else if (event.target.closest('[data-confirm-order]')) {
      const confirm = pending;
      close();
      confirm?.();
    }
  });
  return confirm => {
    if (pending) return;
    pending = confirm;
    modal.classList.remove('hidden'); modal.classList.add('flex');
  };
}

export function createAddonMoveAction({ root, state, lifetime, render }) {
  let warn;
  const move = (index, direction) => { state.moveAddon(index, direction); render(); };
  return (index, direction) => {
    if (state.targetApplication !== 'stremio') { move(index, direction); return; }
    const addon = state.profileAddons[index];
    const neighbor = state.profileAddons[index + direction];
    if (!addon || !neighbor) return;
    const keys = new Set(installedCatalogBlocks(state).map(block => block.key));
    if (!keys.has(addon.manifest_url || addon.url)) { move(index, direction); return; }
    warn ??= createWarning(root, lifetime);
    warn(() => {
      if (state.targetApplication === 'stremio' && state.profileAddons[index] === addon
        && state.profileAddons[index + direction] === neighbor) move(index, direction);
    });
  };
}
