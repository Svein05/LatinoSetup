/** Shared master-password interactions for both setup applications. */
export function bindSetupPassword({ input, generate, state, lifetime, onSync }) {
  if (!input) return;
  if (state.aiometadata?.password) input.value = state.aiometadata.password;
  else if (input.value) state.aiometadata.password = input.value.trim();
  const sync = () => { state.aiometadata.password = input.value.trim(); onSync(); };
  for (const event of ['input', 'change', 'keyup', 'focus', 'blur']) lifetime.on(input, event, sync);
  lifetime.on(input, 'paste', () => {
    const timer = setTimeout(sync, 10);
    lifetime.add(() => clearTimeout(timer));
  });
  if (generate) lifetime.on(generate, 'click', () => {
    input.value = `Latino-${crypto.randomUUID().replaceAll('-', '')}-${crypto.getRandomValues(new Uint32Array(1))[0]}`;
    sync();
  });
}
