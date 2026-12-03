/** Reuse Nuvio's actual control markup, with isolated IDs and platform-owned behavior. */
export function mountStremioExecutionControls(root, view) {
  const source = root.querySelector('#step-7');
  const replacements = { aioPassword: 'stremioAddonPassword', btnGeneratePassword: 'stremioGeneratePassword',
    btnToggleAioPassword: 'stremioTogglePassword', injectionStatusContainer: 'stremioInjectionStatus',
    injectionPhaseTitle: 'stremioInjectionTitle', injectionPhaseStep: 'stremioInjectionStep',
    injectionProgressBar: 'stremioInjectionBar', injectionPhaseDetail: 'stremioInjectionDetail',
    btnExecutePipeline: 'stremioExecutePipeline' };
  const copy = (element, host) => {
    const clone = element.cloneNode(true);
    for (const node of [clone, ...clone.querySelectorAll('[id],[for],[data-target]')]) {
      for (const attribute of ['id', 'for', 'data-target']) {
        const value = node.getAttribute(attribute);
        if (replacements[value]) node.setAttribute(attribute, replacements[value]);
      }
    }
    host.replaceChildren(clone);
    return clone;
  };
  copy(source.querySelector('#aioPassword').closest('[data-setup-password]'), view.querySelector('[data-stremio-security]'));
  copy(source.querySelector('#injectionStatusContainer'), view.querySelector('[data-stremio-progress]'));
  const notice = source.querySelector('#setupDemoNotice').cloneNode(true);
  notice.id = 'stremioSetupDemoNotice';
  view.querySelector('[data-stremio-progress]').prepend(notice);
  const button = copy(source.querySelector('#btnExecutePipeline'), view.querySelector('[data-stremio-action]'));
  button.setAttribute('data-stremio-execute', '');
  view.querySelector('#stremioAddonPassword').setAttribute('required', '');
  view.querySelector('#stremioAddonPassword').minLength = 6;
  view.querySelector('#stremioGeneratePassword').setAttribute('data-stremio-generate', '');
  view.querySelector('#stremioTogglePassword').setAttribute('data-stremio-final-eye', '');
  view.querySelector('#stremioInjectionDetail').setAttribute('data-stremio-final-status', '');
}
