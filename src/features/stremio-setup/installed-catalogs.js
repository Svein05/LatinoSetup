export const METADATA_BLOCK = 'setup:aiometadata';

export function homeCatalogs(manifest) {
  return (manifest?.catalogs || []).filter(catalog => !catalog.extraRequired?.length
    && !(catalog.extra || []).some(extra => extra.isRequired && !extra.options?.length));
}

/** Stremio groups home catalogs by addon; required extras need a default option. */
export function installedCatalogBlocks(state) {
  return (state.profileAddons || []).map(addon => {
    const url = addon.manifest_url || addon.url;
    const descriptor = (state.stremio?.originalAddons || []).find(item => item.transportUrl === url);
    const catalogs = homeCatalogs(descriptor?.manifest);
    return { key: url, title: addon.name || descriptor?.manifest.name || 'Addon', logo: addon.logo || descriptor?.manifest.logo, catalogs };
  }).filter(block => block.key && block.catalogs.length);
}

export function orderedCatalogBlocks(state) {
  const blocks = [{ key: METADATA_BLOCK, title: 'AIOMetadata', logo: state.existingAioAddon?.logo, catalogs: [] }, ...installedCatalogBlocks(state)];
  const available = new Map(blocks.map(block => [block.key, block]));
  const order = [...new Set([METADATA_BLOCK, ...(state.stremio.addonOrder || []), ...available.keys()])];
  return order.map(key => available.get(key)).filter(Boolean);
}

/** Reorder only catalog-bearing addons, leaving other addons in their current slots. */
export function applyCatalogAddonOrder(state, keys) {
  const catalogKeys = new Set(installedCatalogBlocks(state).map(block => block.key));
  const ordered = keys.filter(key => catalogKeys.has(key));
  const byUrl = new Map(state.profileAddons.map(addon => [addon.manifest_url || addon.url, addon]));
  for (const key of catalogKeys) if (!ordered.includes(key)) ordered.push(key);
  let next = 0;
  state.profileAddons = state.profileAddons.map((addon, index) => {
    const key = addon.manifest_url || addon.url;
    const item = catalogKeys.has(key) ? byUrl.get(ordered[next++]) : addon;
    return { ...item, sort_order: index + 2 };
  });
  state.stremio.addonOrder = null;
}

export function orderStremioDescriptors(addons, state) {
  // The wizard now stages the full addon order directly in profileAddons.
  if (!state.stremio.addonOrder) return addons;
  const order = orderedCatalogBlocks(state).map(block => block.key);
  const metadata = addons[0];
  const rank = addon => order.indexOf(addon === metadata ? METADATA_BLOCK : addon.transportUrl);
  return [...addons].sort((a, b) => (rank(a) < 0 ? Infinity : rank(a)) - (rank(b) < 0 ? Infinity : rank(b)));
}
