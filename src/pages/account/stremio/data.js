import { isAioMetadataAddon } from '../../../features/addons/index.js';
import { safeImageUrl } from '../../../shared/ui/safe-markup.js';

export function accountStremioAddons(descriptors) {
  return descriptors.map((descriptor, index) => ({
    id: `stremio:${index}`, name: descriptor.manifest.name || descriptor.manifest.id,
    manifest_url: descriptor.transportUrl, logo: descriptor.manifest.logo,
    enabled: true, configurable: descriptor.manifest.behaviorHints?.configurable,
    stremioDescriptor: structuredClone(descriptor),
    protected: Boolean(descriptor.flags?.protected),
    pinned: index === 0 && isAioMetadataAddon({ url: descriptor.transportUrl, name: descriptor.manifest.name }),
  }));
}

export function applyStremioAccount(state, { user, addons }) {
  state.stremioUser = user;
  state.stremioBaseline = structuredClone(addons);
  state.installedAddons = accountStremioAddons(addons);
  state.originalInstalledAddons = structuredClone(state.installedAddons);
  state.profiles = [{ id: 0, name: user.email?.split('@')[0] || 'Mi cuenta', avatar_url: safeImageUrl(user.avatar) }];
  state.selectedProfileId = 0;
  state.selectedAvatarUrl = state.originalAvatarUrl = state.profiles[0].avatar_url;
  state.aioAddon = state.installedAddons.find(isAioMetadataAddon) || null;
  const url = state.aioAddon?.manifest_url || '';
  state.aioUuid = url.match(/\/stremio\/([^/]+)\/manifest\.json/)?.[1] || null;
  state.aioPassword = ''; state.aioConfig = null; state.originalAioConfig = null;
  state.aioProtected = Boolean(state.aioUuid); state.metadataError = '';
  state.settings = {}; state.originalSettings = {}; state.addonHistory = [];
  Object.keys(state.dirty).forEach(key => { state.dirty[key] = false; });
}

/** Native library state is distinct from Nuvio's episode history tables. */
export function stremioAccountOverview(library, addonsCount) {
  const items = library.filter(item => item && item.type !== 'other');
  const progress = items.filter(item => (!item.removed || item.temp) && item.state?.timeOffset > 0);
  const watched = items.filter(item => item.state?.timesWatched > 0);
  const byRecent = (a, b) => (Date.parse(b.state?.lastWatched) || 0) - (Date.parse(a.state?.lastWatched) || 0);
  const card = item => ({ content_id: item._id, title: item.name, content_type: item.type,
    poster: safeImageUrl(item.poster), position: item.state?.timeOffset, duration: item.state?.duration });
  return { addonsCount, progressCount: progress.length,
    libraryCount: items.filter(item => !item.removed && !item.temp).length,
    watchedCount: watched.length, currentlyWatching: progress.sort(byRecent).slice(0, 6).map(card),
    recentlyWatched: watched.sort(byRecent).slice(0, 6).map(card) };
}
