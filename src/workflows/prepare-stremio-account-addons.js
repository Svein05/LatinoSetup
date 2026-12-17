import { isPublicHttpUrl } from '../shared/http/public-url.js';

/** Preserve installed descriptors verbatim; only new addons need a manifest read. */
export async function prepareStremioAccountAddons(state, readManifest) {
  const urls = new Set();
  const addons = [];
  for (const addon of state.installedAddons) {
    const url = addon.manifest_url || addon.url;
    if (urls.has(url)) throw new Error('Hay addons repetidos. Revisa la lista antes de guardar.');
    urls.add(url);
    if (addon.stremioDescriptor?.transportUrl === url) {
      addons.push(structuredClone(addon.stremioDescriptor)); continue;
    }
    if (!isPublicHttpUrl(url)) throw new Error('Los addons nuevos deben usar un enlace público HTTP o HTTPS.');
    const manifest = await readManifest(url);
    if (!manifest?.id || !Array.isArray(manifest.resources)) throw new Error('El enlace no devolvió un manifiesto de addon compatible.');
    addons.push({ transportUrl: url, transportName: 'http', manifest, flags: {} });
  }
  for (const original of state.stremioBaseline) {
    if (!original.flags?.protected) continue;
    const preserved = addons.find(addon => addon.transportUrl === original.transportUrl);
    if (JSON.stringify(preserved) !== JSON.stringify(original)) throw new Error('Un addon protegido de Stremio no puede eliminarse ni modificarse.');
  }
  return addons;
}
