/** Keep the account shell shared; only hide capabilities absent in Stremio. */
export function presentAccountPlatform(root, platform) {
  const stremio = platform === 'stremio';
  const name = stremio ? 'Stremio' : 'Nuvio';
  root.getElementById('accountPlatformChoice')?.classList.toggle('hidden', Boolean(platform));
  root.getElementById('accountAuthView')?.classList.toggle('hidden', !platform);
  root.getElementById('accountDashboardView')?.classList.add('hidden');
  const auth = root.getElementById('accountAuthView');
  if (auth) {
    auth.querySelector('h2').textContent = `Tu cuenta de ${name}`;
    auth.querySelector('p').textContent = stremio ? 'Administra tu cuenta y tus addons.' : 'Administra tu cuenta, tus avatares y tus addons.';
    auth.querySelector('label[for="accountPassword"]').textContent = `Contraseña de ${name}`;
  }
  const settings = root.querySelector('[data-section="settings"]');
  if (settings) settings.hidden = stremio;
  const avatars = root.querySelector('[data-section="avatars"]');
  if (avatars) avatars.hidden = stremio;
  const avatarPane = root.getElementById('sectionPane-avatars');
  if (avatarPane) avatarPane.hidden = stremio;
  const profileAvatar = root.getElementById('sidebarActiveAvatar');
  if (profileAvatar) profileAvatar.hidden = stremio;
  const plugins = root.getElementById('metricPluginsCount')?.parentElement?.parentElement;
  if (plugins) { plugins.hidden = stremio; plugins.parentElement.classList.toggle('account-stremio-metrics', stremio); }
  const trigger = root.getElementById('btnAccountProfileTrigger');
  if (trigger) { trigger.disabled = stremio; trigger.title = stremio ? 'Cuenta de Stremio' : 'Cambiar o gestionar perfil'; }
  const chevron = root.getElementById('sidebarActiveChevron');
  if (chevron) chevron.hidden = stremio;
  const refresh = root.getElementById('btnAccountRefreshAddons');
  if (refresh) refresh.title = `Recargar lista desde ${name}`;
  const profileNotice = root.getElementById('overviewTmdbNotice');
  if (profileNotice && stremio) profileNotice.classList.add('hidden');
  root.querySelectorAll('.account-section-pane').forEach(pane => pane.classList.toggle('is-active', pane.id === 'sectionPane-overview'));
  root.querySelectorAll('.account-nav-btn').forEach(button => button.classList.toggle('is-active', button.dataset.section === 'overview'));
}
