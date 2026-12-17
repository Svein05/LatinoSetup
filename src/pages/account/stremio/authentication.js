import { setAuthBusy, setAuthError } from '../auth-feedback.js';
import { showAccountSession } from '../account-auth.js';

export function bindStremioAccountAuthentication({ root, state, client, lifetime, loader }) {
  let pending = false;
  const form = root.getElementById('accountAuthForm');
  lifetime.on(form, 'submit', async event => {
    event.preventDefault();
    if (pending) return;
    const password = root.getElementById('accountPassword');
    pending = true; setAuthError(root); setAuthBusy(form, true);
    try {
      const result = await client.connect({ email: root.getElementById('accountEmail').value.trim(),
        password: password.value, signal: lifetime.signal });
      if (lifetime.signal.aborted) return;
      state.session = result.session; password.value = '';
      showAccountSession(root, true); await loader.load(result.addons);
    } catch {
      if (!lifetime.signal.aborted) setAuthError(root, 'No se pudo iniciar sesión en Stremio. Revisa tus credenciales y conexión.');
    } finally {
      pending = false;
      if (!lifetime.signal.aborted) setAuthBusy(form, false);
    }
  });
  for (const id of ['accountEmail', 'accountPassword']) lifetime.on(root.getElementById(id), 'input', () => setAuthError(root));
  showAccountSession(root, false);
}
