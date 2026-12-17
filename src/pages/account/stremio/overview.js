import { renderOverviewMetrics, renderOverviewRow } from '../sections/overview.js';
import { stremioAccountOverview } from './data.js';

export function presentStremioAccountOverview(root, state, library) {
  const data = stremioAccountOverview(library, state.installedAddons.length);
  renderOverviewMetrics(data, { addonsCount: state.installedAddons.length, settings: {} });
  root.getElementById('overviewCinemaContainer')?.classList.remove('hidden');
  root.getElementById('overviewTmdbNotice')?.classList.add('hidden');
  renderOverviewRow(data.currentlyWatching.map(item => ({ item, details: null })), { progress: true });
  renderOverviewRow(data.recentlyWatched.map(item => ({ item, details: null })), { progress: false });
  const watched = root.getElementById('metricWatchedCount');
  if (watched) watched.parentElement.parentElement.title = 'Películas y series marcadas como vistas; no es un conteo de episodios.';
}
