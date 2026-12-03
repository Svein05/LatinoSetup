import { isDemoSetup, DEMO_LOCK_MESSAGE } from '../../../shared/demo/setup.js';
import { stremioCatalogUsage } from '../../../features/stremio-setup/index.js';
import { renderSetupSuccess } from '../steps/setup-execution.js';
import { renderSetupSummary, posterEngineLabel, addonsSummaryLabel, connectionSummaryLabel } from '../steps/setup-summary.js';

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
  const usage = stremioCatalogUsage(state);
  const connections = connectionSummaryLabel(state.connections.accounts);
  const rows = [
    { label: 'Cuenta Stremio', value: state.stremio.session?.email || 'Sin conectar', icon: 'fa-user' },
    { label: 'Catálogos AIOMetadata', value: `${usage.metadata} catálogos seleccionados`, icon: 'fa-server' },
    { label: 'Catálogos totales', value: `${usage.total} / ${usage.limit} listas`, icon: 'fa-list' },
    { label: 'Metadatos', value: 'Español latino', icon: 'fa-language' },
    { label: 'Motor de pósters', value: posterEngineLabel(state.preferences.posterEngine), icon: 'fa-film' },
    { label: 'Addons', value: addonsSummaryLabel(state.profileAddons, state.aiostreams), icon: 'fa-cubes' },
  ];
  if (connections) rows.push({ label: 'Conexiones', value: connections, icon: 'fa-link' });
  renderSetupSummary(view, rows);
}
