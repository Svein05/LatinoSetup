import { installedCatalogBlocks } from './installed-catalogs.js';

// Assistant policy, not a universal Stremio server or manifest-size limit.
export const STREMIO_CATALOG_LIMIT = 100;

export function stremioCatalogUsage(state) {
  const metadata = new Set(state.stremio?.selected || []).size;
  const external = installedCatalogBlocks(state).reduce((sum, block) => sum + block.catalogs.length, 0);
  return { metadata, external, total: metadata + external, limit: STREMIO_CATALOG_LIMIT };
}

export function catalogCapacityVerdict(total) {
  if (total <= STREMIO_CATALOG_LIMIT) return { valid: true };
  return { valid: false,
    error: `Hay ${total} listas. El asistente permite hasta ${STREMIO_CATALOG_LIMIT}; quita ${total - STREMIO_CATALOG_LIMIT} para continuar.` };
}
