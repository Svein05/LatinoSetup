import { manageDialog } from '../../../shared/ui/dialog-accessibility.js';
import { STREMIO_CATALOG_LIMIT } from '../../../features/stremio-setup/index.js';

export function mountCatalogHelp({ root, view, lifetime }) {
  const modal = root.createElement('div');
  modal.id = 'stremioCatalogHelp';
  modal.className = 'popup-overlay fixed inset-0 z-[120] hidden items-center justify-center p-4';
  modal.innerHTML = `<section class="popup-panel w-full max-w-md p-6">
    <header class="popup-title flex items-center justify-between gap-4 mb-4"><h2 tabindex="-1">Límite de listas</h2><button id="stremioCatalogHelpClose" type="button" class="w-8 h-8 rounded-lg text-white/60" aria-label="Cerrar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header>
    <div class="space-y-3 text-sm text-white/60 leading-relaxed"><p>Este asistente permite hasta ${STREMIO_CATALOG_LIMIT} listas en total, contando AIOMetadata y tus otros addons.</p><p>Es un límite del asistente. Stremio también puede rechazar un addon por su tamaño; comprobamos su respuesta y el guardado.</p></div>
  </section>`;
  root.body.append(modal);
  lifetime.add(manageDialog(modal));
  lifetime.add(() => modal.remove());
  const button = view.querySelector('[data-stremio-limit]');
  const close = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); button.focus({ preventScroll: true }); };
  lifetime.on(button, 'click', () => {
    modal.classList.remove('hidden'); modal.classList.add('flex');
    modal.querySelector('h2').focus({ preventScroll: true });
  });
  lifetime.on(modal, 'click', event => {
    if (event.target === modal || event.target.closest('#stremioCatalogHelpClose')) close();
  });
}
