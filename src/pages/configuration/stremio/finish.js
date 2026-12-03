import { isDemoSetup } from '../../../shared/demo/setup.js';
import { mountStremioInstructions } from './instructions.js';
import { bindSetupPassword } from '../steps/setup-password.js';
import { mountStremioExecutionControls } from '../steps/setup-controls.js';
import { renderSetupProgress, renderSetupSuccess, renderSetupError } from '../steps/setup-execution.js';
import { renderStremioFinish } from './finish-view.js';

export function mountStremioFinish({ state, root, lifetime, execute }) {
  const view = root.querySelector('#stremioFinishStep');
  mountStremioExecutionControls(root, view);
  const actions = view.querySelector('[data-setup-summary-actions]');
  actions.append(view.querySelector('[data-stremio-instructions]')); actions.hidden = false;
  view.querySelector('[data-setup-summary-rows]').setAttribute('data-stremio-summary', '');
  const password = view.querySelector('#stremioAddonPassword');
  const button = view.querySelector('[data-stremio-execute]');
  const render = () => renderStremioFinish(view, state);
  bindSetupPassword({ input: password, generate: view.querySelector('[data-stremio-generate]'), state, lifetime, onSync: render });
  lifetime.on(button, 'click', async () => {
    if (state.stremio.running || state.stremio.completed || isDemoSetup(state)) return;
    state.aiometadata.password = password.value.trim();
    if (!state.validateStep(7).valid || !state.stremio.session) { render(); return; }
    state.stremio.running = true;
    state.platformNavigation.renderButtons(); render();
    renderSetupProgress(view, { current: 1, total: 5, message: 'Comprobando el estado de tu cuenta…' });
    try {
      await execute((message, phase) => {
        if (phase?.completed) renderSetupSuccess(view, message);
        else renderSetupProgress(view, { current: phase?.current || 1, total: phase?.total || 5, message });
      });
      if (state.stremio.completed) renderSetupSuccess(view, 'Tu configuración está lista. Abre Stremio o sincroniza sus addons.');
    } catch (error) { renderSetupError(view, error.message); }
    finally { state.stremio.running = false; state.platformNavigation.renderButtons(); render(); }
  });
  mountStremioInstructions({ root, lifetime, opener: view.querySelector('[data-stremio-instructions]') });
  lifetime.add(() => { password.value = ''; });
  return { render };
}
