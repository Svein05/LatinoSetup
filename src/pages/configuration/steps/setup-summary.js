import { escapeHtml } from '../../../shared/ui/safe-markup.js';

/** Both platforms use the same read-only row layout; values remain platform-owned. */
export function renderSetupSummary(view, rows) {
  const list = view?.querySelector('[data-setup-summary-rows]');
  if (!list) return;
  const last = rows.findLastIndex(row => !row.hidden);
  list.innerHTML = rows.map(({ label, value = '', icon, id, hidden = false }, index) => `<div ${hidden ? 'hidden' : ''} ${id === 'summaryConnections' ? 'data-connections-summary' : ''} class="flex items-start gap-3.5 ${index === last ? '' : 'pb-3.5 border-b border-white/[0.04]'}">
    <div class="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center shrink-0 text-white/80 text-xs shadow-[var(--brillo-vidrio)]"><i class="fa-solid ${escapeHtml(icon)}" aria-hidden="true"></i></div>
    <div class="flex-1 min-w-0"><dt class="text-[10px] text-white/40 uppercase tracking-widest font-semibold block">${escapeHtml(label)}</dt><dd ${id ? `id="${escapeHtml(id)}"` : ''} class="text-xs sm:text-sm text-white font-medium block break-words">${escapeHtml(value)}</dd></div>
  </div>`).join('');
}

export function posterEngineLabel(engine) {
  if (engine === 'betterposter') return 'BetterPoster (es-MX)';
  if (engine === 'postersplus') return 'PostersPlus (Badges)';
  return 'Nativo / Limpio';
}

export function addonsSummaryLabel(profileAddons = [], aiostreams = {}) {
  const extraCount = profileAddons.length;
  const streams = Boolean(aiostreams?.installed || profileAddons.some(addon => addon.isAioStreams));
  if (streams && extraCount === 1) return 'AIOMetadata + AIOStreams';
  if (streams && extraCount > 1) return `AIOMetadata + AIOStreams + ${extraCount - 1} más`;
  return extraCount > 0 ? `AIOMetadata + ${extraCount} addons` : 'AIOMetadata';
}

export function connectionSummaryLabel(accounts = {}) {
  const providers = { trakt: 'Trakt', simkl: 'Simkl', anilist: 'AniList', mal: 'MyAnimeList' };
  const names = Object.entries(accounts).map(([provider, account]) => account.username || providers[provider] || provider);
  return names.length ? `${names.length} servicios · ${names.join(', ')}` : '';
}

export const NUVIO_SUMMARY_ROWS = [
  { label: 'Perfil Nuvio', icon: 'fa-user', id: 'summaryProfileTarget' },
  { label: 'Colecciones nativas', icon: 'fa-images', id: 'summaryCollectionsCount' },
  { label: 'Catálogos AIOMetadata', icon: 'fa-server', id: 'summaryCatalogsCount' },
  { label: 'Motor de pósters', icon: 'fa-film', id: 'summaryPosterEngine' },
  { label: 'Enriquecimiento', icon: 'fa-wand-magic-sparkles', id: 'summaryEnrichmentStatus' },
  { label: 'Badges de streams', icon: 'fa-tags', id: 'summaryBadgesStatus' },
  { label: 'Addons', icon: 'fa-cubes', id: 'summaryAddonsStatus' },
  { label: 'Conexiones', icon: 'fa-link', id: 'summaryConnections', hidden: true },
];
