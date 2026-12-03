import { renderSetupProgress, renderSetupSuccess, renderSetupError } from './setup-execution.js';
import { renderDemoLock } from './demo-lock.js';
export function updateStep7ExecuteButton(root, state) {
  const btn = root.querySelector?.('#btnExecutePipeline');
  if (!btn) return;

  if (state.isManualMode) {
    btn.classList.add('hidden');
    btn.style.display = 'none';
    return;
  }

  btn.classList.remove('hidden');
  btn.style.display = 'flex';

  const hasPassword = Boolean(state.aiometadata?.password && state.aiometadata.password.length >= 6);
  btn.disabled = !hasPassword || Boolean(state.execution?.isRunning);
  btn.className = hasPassword
    ? 'lat-capsule-btn solid wizard-execute-action'
    : 'lat-capsule-btn solid wizard-execute-action opacity-40 cursor-not-allowed';
  btn.classList.toggle('is-setup-complete', Boolean(state.execution?.isCompleted));
  for (const id of ['#aioPassword', '#btnGeneratePassword']) {
    const control = root.querySelector(id);
    if (control) control.disabled = Boolean(state.execution?.isRunning);
  }
  btn.title = hasPassword
    ? 'Ejecutar la inyección y configuración automática'
    : 'Ingresa o genera una contraseña maestra (mínimo 6 caracteres) para activar';
}

export function updateManualModeButtons(root, state) {
  for (const id of ['#btnCopyAioConfig', '#btnDownloadAioConfig']) {
    const button = root.querySelector?.(id);
    if (!button) continue;
    button.disabled = false;
    button.classList.remove('opacity-40');
    button.classList.remove('cursor-not-allowed');
    button.title = 'Exportar configuración de AIOMetadata';
  }
  const isBadgesEnabled = Boolean(state.preferences?.badgesEnabled);
  const isAioStreamsInstalled = Boolean(state.aiostreams?.installed || (state.profileAddons || []).some(a => a.isAioStreams));

  const toggle = (id, visible) => {
    const el = root.querySelector?.(id);
    if (el) {
      el.classList.toggle('hidden', !visible);
      el.hidden = !visible;
      el.style.display = visible ? 'flex' : 'none';
    }
  };

  toggle('#btnCopyBadgeUrl', isBadgesEnabled);
  toggle('#btnCopyBadgeCompiledJson', isBadgesEnabled);
  toggle('#btnDownloadBadges', isBadgesEnabled);
  toggle('#btnCopyAioStreamsManifest', isAioStreamsInstalled);
  renderDemoLock(root, state);
}

export function renderExecutionProgress(root, phase) {
  renderSetupProgress(root.querySelector('#step-7') || root, phase);
}

export function renderExecutionSuccess(root, profileName = 'Principal') {
  renderSetupSuccess(root.querySelector('#step-7') || root, `Perfil "${profileName}" configurado y listo en tu app Nuvio.`, { repeatable: true });
}

export function renderExecutionError(root, message) {
  renderSetupError(root.querySelector('#step-7') || root, message);
}
