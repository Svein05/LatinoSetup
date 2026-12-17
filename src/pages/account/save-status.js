export function createAccountSaveStatus(root) {
  if (!root?.createElement || !root?.getElementById) return () => {};
  let panel = root.getElementById('accountSaveStatus');
  if (!panel) {
    panel = root.createElement('div'); panel.id = 'accountSaveStatus'; panel.hidden = true;
    panel.className = 'account-save-status'; panel.setAttribute('role', 'status');
    panel.innerHTML = '<span></span><div class="account-save-track"><span></span></div>';
    root.querySelector('.account-content-card > div')?.after(panel);
  }
  return (message, percent, status = 'pending') => {
    panel.hidden = false; panel.dataset.status = status;
    panel.setAttribute('aria-live', status === 'error' ? 'assertive' : 'polite');
    panel.firstElementChild.textContent = message;
    panel.querySelector('.account-save-track > span').style.width = `${Math.min(100, Math.max(0, percent))}%`;
  };
}
