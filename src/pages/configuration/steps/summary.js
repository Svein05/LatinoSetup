import { renderSetupSummary, NUVIO_SUMMARY_ROWS, posterEngineLabel, addonsSummaryLabel, connectionSummaryLabel } from './setup-summary.js';
import { getBadgePackById } from '../../../features/badges/index.js';
import { getEnrichmentState } from '../../../features/wizard/index.js';

function countActiveFolders(collections = []) {
  let count = 0;
  collections.forEach(sec => {
    if (sec.enabled !== false) {
      (sec.folders || []).forEach(f => {
        if (f.enabled !== false) count++;
      });
    }
  });
  return count;
}

function getEnrichmentLabel(preferences, apiKeys = {}) {
  const { tmdb: enr, mdblist: rat, mdblistMissingKey } = getEnrichmentState(preferences, apiKeys);
  if (mdblistMissingKey) return { text: enr ? 'TMDB activo · MDBList: falta clave' : 'MDBList: falta clave', active: enr };
  if (enr && rat) return { text: 'TMDB + MDBList (Activos)', active: true };
  if (enr) return { text: 'Solo TMDB (Activo)', active: true };
  if (rat) return { text: 'Solo MDBList (Activo)', active: true };
  return { text: 'Desactivados', active: false };
}

export function refreshStep7Summary(root, state) {
  const connections = connectionSummaryLabel(state.connections?.accounts);
  renderSetupSummary(root.querySelector('#step-7'), NUVIO_SUMMARY_ROWS.map(row => row.id === 'summaryConnections'
    ? { ...row, hidden: !connections } : row));
  const targetEl = root.querySelector?.('#summaryProfileTarget');
  const countEl = root.querySelector?.('#summaryCollectionsCount');
  const catalogsEl = root.querySelector?.('#summaryCatalogsCount');
  const posterEngineEl = root.querySelector?.('#summaryPosterEngine');
  const enrichmentEl = root.querySelector?.('#summaryEnrichmentStatus');
  const badgesEl = root.querySelector?.('#summaryBadgesStatus');
  const addonsEl = root.querySelector?.('#summaryAddonsStatus');

  const connectionsEl = root.querySelector('#summaryConnections');
  if (connectionsEl) {
    connectionsEl.closest('[data-connections-summary]').hidden = !connections;
    connectionsEl.textContent = connections;
  }
  const activeFolders = countActiveFolders(state.collections || []);
  let catalogsCount = 0;
  try {
    const meta = state.getSynchronizedMetadataPayload?.() || {};
    catalogsCount = (meta.config?.catalogs || meta.catalogs || []).length;
  } catch {
    // Keep 0
  }

  if (targetEl) targetEl.innerText = state.isManualMode ? 'Manual (Sin cuenta)' : (state.selectedProfileName || 'Perfil Principal');
  if (countEl) countEl.innerText = `${activeFolders} carruseles seleccionados`;
  if (catalogsEl) catalogsEl.innerText = `${catalogsCount} catálogos seleccionados`;
  if (posterEngineEl) posterEngineEl.innerText = posterEngineLabel(state.preferences?.posterEngine);

  if (enrichmentEl) {
    const enr = getEnrichmentLabel(state.preferences, state.apiKeys);
    enrichmentEl.innerText = enr.text;
    enrichmentEl.className = `text-xs sm:text-sm ${enr.active ? 'text-white' : 'text-white/40'} font-medium block leading-relaxed`;
  }

  if (badgesEl) {
    const enabled = Boolean(state.preferences?.badgesEnabled);
    const pack = enabled ? getBadgePackById(state.preferences?.selectedBadgePack) : null;
    badgesEl.innerText = enabled ? (pack?.name || 'Badges') : 'Desactivado';
    badgesEl.className = `text-xs sm:text-sm ${enabled ? 'text-white' : 'text-white/40'} font-medium block truncate`;
  }

  if (addonsEl) addonsEl.innerText = addonsSummaryLabel(state.profileAddons, state.aiostreams);
}
