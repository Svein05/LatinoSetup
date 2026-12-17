import { json, readJson, WorkerError } from '../middleware/http.js';
import { SOURCE } from '../avatar-sync/config.js';
import { syncStub } from '../avatar-sync/service.js';
import { syncGitHub, readHead } from '../avatar-sync/github.js';
import { createPathReader } from '../avatar-sync/path-tree.js';

function ownPath(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  let path;
  let legacyRepository = false;
  try {
    if (value.startsWith(SOURCE.prefix)) path = decodeURIComponent(value.split(/[?#]/)[0]);
    else {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) return null;
      const prefixFor = repository => url.hostname === 'raw.githubusercontent.com' ? `/${SOURCE.owner}/${repository}/main/`
        : url.hostname === 'cdn.jsdelivr.net' ? `/gh/${SOURCE.owner}/${repository}@main/` : null;
      const prefix = [SOURCE.repository, 'NuvioLatinoSetup'].map(prefixFor)
        .find(candidate => candidate && url.pathname.startsWith(candidate));
      if (!prefix) return null;
      legacyRepository = prefix === prefixFor('NuvioLatinoSetup');
      path = decodeURIComponent(url.pathname.slice(prefix.length));
    }
  } catch { return null; }
  return path.startsWith(SOURCE.prefix) && !path.includes('\\') && !path.split('/').some(part => !part || ['.', '..'].includes(part)) ? { path, legacyRepository } : null;
}

async function resolvePath(path, aliases, read) {
  let current = path;
  const seen = new Set();
  for (let count = 0; count < 32; count++) {
    if ((await read(current))?.type === 'blob') return current;
    if (seen.has(current)) return null;
    seen.add(current);
    const exact = aliases.find(alias => !alias.prefix && alias.old_path === current);
    const prefix = aliases.filter(alias => alias.prefix && current.startsWith(alias.old_path))
      .sort((a, b) => b.old_path.length - a.old_path.length)[0];
    const rule = exact || prefix;
    if (!rule) return null;
    current = rule.new_path + (rule.prefix ? current.slice(rule.old_path.length) : '');
  }
  return null;
}

export async function avatarPathsRoute(request, env, fetchImpl) {
  if (request.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const payload = await readJson(request, 128 * 1024);
  if (!Array.isArray(payload?.urls) || payload.urls.length > 64
    || payload.urls.some(url => typeof url !== 'string' || url.length > 2048)) throw new WorkerError('Lista de avatares inválida.');
  const aliases = await syncStub(env).aliases();
  const candidates = payload.urls.map(url => ({ original: url, ...ownPath(url) }));
  const relevant = candidates.filter(item => item.path && (item.legacyRepository || aliases.some(alias => alias.prefix
    ? item.path.startsWith(alias.old_path) : item.path === alias.old_path)));
  if (!relevant.length) return json({ items: [] });
  const client = syncGitHub(SOURCE, env.GITHUB_TOKEN, fetchImpl);
  const head = await readHead(client, SOURCE.branch);
  const commit = await client.request(`git/commits/${head}`);
  const read = createPathReader(client, commit.tree.sha);
  const items = [];
  for (const item of relevant) {
    const path = await resolvePath(item.path, aliases, read);
    if (path && (path !== item.path || item.legacyRepository)) items.push({ original: item.original,
      resolved: `https://raw.githubusercontent.com/${SOURCE.owner}/${SOURCE.repository}/main/`
        + path.split('/').map(encodeURIComponent).join('/') + `?v=${head}` });
  }
  const response = json({ items }); response.headers.set('Cache-Control', 'no-store');
  return response;
}
