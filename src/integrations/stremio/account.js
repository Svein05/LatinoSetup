import { requestStremio } from './configuration.js';

export async function readStremioUser(session, signal) {
  const user = await requestStremio('getUser', { authKey: session.authKey }, signal);
  if (!user || typeof user !== 'object' || typeof user._id !== 'string') {
    throw new Error('Stremio no devolvió una cuenta compatible.');
  }
  return user;
}

export async function readStremioLibrary(session, signal) {
  const items = await requestStremio('datastoreGet', {
    authKey: session.authKey, collection: 'libraryItem', ids: [], all: true,
  }, signal);
  if (!Array.isArray(items)) throw new Error('No se pudo leer la biblioteca de Stremio.');
  return items;
}

export async function writeStremioAvatar(session, user, avatar, signal) {
  try {
    await requestStremio('saveUser', { ...user, authKey: session.authKey, avatar }, signal);
  } catch (error) {
    error.outcome = error.confirmedRejection ? 'rejected' : 'unknown';
    throw error;
  }
}
