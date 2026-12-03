const find = (view, name) => view.querySelector(`[data-setup-${name}]`);

export function renderSetupProgress(view, { current, total, message }) {
  const button = find(view, 'execute'), panel = find(view, 'status'), bar = find(view, 'progress-bar');
  panel.classList.remove('hidden');
  panel.setAttribute('aria-busy', 'true');
  button.classList.remove('is-setup-complete');
  find(view, 'phase-title').innerHTML = '<i class="fa-solid fa-spinner fa-spin text-[#ffd479]" aria-hidden="true"></i><span>Aplicando configuración…</span>';
  find(view, 'phase-step').textContent = `Fase ${current} de ${total}`;
  bar.style.width = `${Math.min(96, (current / total) * 100)}%`;
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', 'Progreso de configuración');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', String(Math.min(96, (current / total) * 100)));
  bar.style.backgroundColor = '';
  find(view, 'phase-detail').textContent = message || '';
  find(view, 'phase-detail').className = 'text-[11px] text-white/50';
  button.disabled = true;
  button.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>Aplicando configuración…</span>';
}

export function renderSetupSuccess(view, message, { repeatable = false } = {}) {
  const button = find(view, 'execute'), panel = find(view, 'status'), bar = find(view, 'progress-bar');
  panel.classList.remove('hidden');
  panel.setAttribute('aria-busy', 'false');
  button.disabled = !repeatable;
  button.classList.remove('opacity-40', 'cursor-not-allowed');
  button.classList.add('is-setup-complete');
  button.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i><span>Configuración lista</span>';
  find(view, 'phase-title').innerHTML = '<i class="fa-solid fa-circle-check text-emerald-400" aria-hidden="true"></i><span class="text-emerald-400">¡Configuración completada con éxito!</span>';
  const phase = find(view, 'phase-step');
  phase.textContent = phase.textContent.replace(/Fase \d+ de (\d+)/, 'Fase $1 de $1');
  bar.style.width = '100%';
  bar.setAttribute('aria-valuenow', '100');
  bar.style.backgroundColor = '#10b981';
  find(view, 'phase-detail').textContent = message;
  find(view, 'phase-detail').className = 'text-[11px] text-emerald-300 font-medium';
}

export function renderSetupError(view, message) {
  const button = find(view, 'execute');
  find(view, 'status').classList.remove('hidden');
  find(view, 'status').setAttribute('aria-busy', 'false');
  button.classList.remove('is-setup-complete');
  button.disabled = false;
  button.innerHTML = '<i class="fa-solid fa-rotate-right" aria-hidden="true"></i><span>Reintentar configuración</span>';
  find(view, 'phase-title').innerHTML = '<i class="fa-solid fa-circle-exclamation text-rose-400" aria-hidden="true"></i><span class="text-rose-400">No se pudo completar la configuración</span>';
  find(view, 'progress-bar').style.backgroundColor = '#f43f5e';
  find(view, 'phase-detail').textContent = message;
  find(view, 'phase-detail').className = 'text-[11px] text-rose-300 break-words';
}
