import { isPublicHttpUrl } from '../shared/http/public-url.js';

export async function saveStremioAccountAvatar({ state, client, resolveAvatar, signal }) {
  const target = state.stremioPendingAvatar || resolveAvatar(state.selectedAvatarUrl);
  if (!isPublicHttpUrl(target)) throw new Error('El avatar debe usar una URL pública de imagen.');
  if (!state.stremioPendingAvatar) {
    const current = await client.readUser(state.session, signal);
    if ((current.avatar || '') !== (state.stremioUser.avatar || '')) {
      throw new Error('El avatar cambió en Stremio. Vuelve a iniciar sesión antes de reemplazarlo.');
    }
    state.stremioPendingAvatar = target;
    try { await client.writeAvatar(state.session, current, target, signal); }
    catch (error) {
      if (error.outcome === 'rejected') state.stremioPendingAvatar = null;
      if (!state.stremioPendingAvatar) throw error;
    }
  }
  const saved = await client.readUser(state.session, signal);
  if (saved.avatar !== target) throw new Error('Stremio no confirmó el avatar personalizado. Pulsa Guardar para comprobarlo nuevamente sin repetir el envío.');
  state.stremioUser = saved; state.originalAvatarUrl = target; state.selectedAvatarUrl = target;
  state.profiles[0].avatar_url = target;
  state.stremioPendingAvatar = null; state.dirty.avatar = false;
}
