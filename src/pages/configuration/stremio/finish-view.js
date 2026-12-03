import { isDemoSetup, DEMO_LOCK_MESSAGE } from '../../../shared/demo/setup.js';
import { escapeHtml } from '../../../shared/ui/safe-markup.js';
import { installedCatalogBlocks } from '../../../features/stremio-setup/index.js';
import { renderSetupSuccess } from '../steps/setup-execution.js';

export function renderStremioFinish(view, state) {
  const password = view.querySelector('#stremioAddonPassword'), button = view.querySelector('[data-stremio-execute]');
  if (!password.value && state.aiometadata.password) password.value = state.aiometadata.password;
  const blocked = isDemoSetup(state), verdict = state.validateStep(7);
  button.disabled = blocked || !verdict.valid || !state.stremio.session || Boolean(state.stremio.running || state.stremio.completed);
  button.classList.toggle('opacity-40', button.disabled && !state.stremio.running && !state.stremio.completed);
  button.classList.toggle('cursor-not-allowed', button.disabled && !state.stremio.completed);
  button.title = verdict.valid ? '' : verdict.error;
  password.disabled = Boolean(state.stremio.running || state.stremio.pendingWrite || state.stremio.completed);
  view.querySelector('[data-stremio-generate]').disabled = password.disabled;
  if (state.stremio.completed) renderSetupSuccess(view, 'Tu configuración está lista. Abre Stremio o sincroniza sus addons.');
  else if (!state.stremio.running) {
    button.classList.remove('is-setup-complete');
    button.innerHTML = `<i class="fa-solid ${blocked ? 'fa-lock' : 'fa-bolt'}" aria-hidden="true"></i><span>${state.stremio.pendingWrite ? 'Comprobar guardado anterior' : 'Ejecutar configuración automática'}</span>`;
  }
  const notice = view.querySelector('#stremioSetupDemoNotice');
  notice.hidden = !blocked;
  if (blocked) notice.textContent = DEMO_LOCK_MESSAGE;
  const values = [
    ['Cuenta', state.stremio.session?.email || 'Sin conectar'],
    ['Catálogos', String((state.stremio.selected?.length || 0) + installedCatalogBlocks(state).reduce((total, block) => total + block.catalogs.length, 0))],
    ['Metadatos', 'Español latino'],
    ['Pósters', state.preferences.posterEngine === 'default' ? 'AIOMetadata' : state.preferences.posterEngine === 'betterposter' ? 'BetterPoster' : 'Poster+'],
    ['Addons', `AIOMetadata + ${state.profileAddons.length}`],
    ['Conexiones', Object.keys(state.connections.accounts).join(', ') || 'Ninguna'],
  ];
  view.querySelector('[data-stremio-summary]').innerHTML = values.map(([title, value]) => `<div><dt>${escapeHtml(title)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('');
}
