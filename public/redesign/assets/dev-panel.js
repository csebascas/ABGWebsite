(async function mountDevPanel() {
  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
  if (document.getElementById('aibg-dev-panel')) return;

  let state;
  try {
    const response = await fetch('/api/local/personas', { cache: 'no-store' });
    if (!response.ok) return;
    state = await response.json();
  } catch {
    return;
  }

  function stylesheet(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.append(link);
  }

  stylesheet('/redesign/assets/dev-panel.css');
  stylesheet('/redesign/assets/signin-motion.css');
  const panel = document.createElement('aside');
  panel.id = 'aibg-dev-panel';
  panel.setAttribute('aria-label', 'Local development');
  panel.innerHTML = '<details><summary>Dev panel</summary><form><label for="aibg-dev-persona">Local test account</label><p></p><select id="aibg-dev-persona"></select><button type="submit">Switch account</button><a hidden>Open workspace</a><output role="alert"></output></form></details>';
  const details = panel.querySelector('details');
  const form = panel.querySelector('form');
  const select = form.querySelector('select');
  const status = form.querySelector('p');
  const error = form.querySelector('output');
  const button = form.querySelector('button');
  const workspace = form.querySelector('a');
  select.add(new Option('Signed out', ''));
  for (const persona of state.personas) select.add(new Option(persona.label, persona.key));
  const current = state.personas.find(persona => persona.key === state.currentKey);
  status.textContent = current ? 'Using ' + current.label : state.currentName ? 'Signed in as ' + state.currentName : 'Currently signed out';
  select.value = current?.key || '';
  if (current) {
    workspace.href = current.destination;
    workspace.hidden = false;
  }
  function updateButton() {
    button.disabled = select.value === (current?.key || '') && (!state.currentName || !!current);
  }
  updateButton();
  select.addEventListener('change', updateButton);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && details.open) {
      details.open = false;
      details.querySelector('summary').focus();
    }
  });

  function nextDestination(persona) {
    const path = location.pathname;
    const workspace = persona?.destination || '/';
    if (path === '/auth/signin') {
      const requested = new URLSearchParams(location.search).get('callbackUrl');
      if (requested && persona) {
        try {
          const callback = new URL(requested, location.origin);
          if (callback.origin === location.origin && !callback.pathname.startsWith('/auth/')) return callback.href;
        } catch {}
      }
      return workspace;
    }
    if (/^\/(?:admin|member|portal|profile|welcome|join|host|interviews)(?:\/|$)/.test(path)) return workspace;
    return location.href;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const persona = state.personas.find(item => item.key === select.value);
    const destination = nextDestination(persona);
    button.disabled = true;
    select.disabled = true;
    error.textContent = '';
    const wait = document.createElement('div');
    wait.className = 'signin-wait';
    wait.setAttribute('role', 'status');
    wait.innerHTML = '<div><img src="/redesign/assets/bc14532279f6ddb3.png" alt=""><p><span class="signin-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p></div>';
    wait.querySelector('p').prepend(persona ? 'Switching to ' + persona.label : 'Signing out');
    document.body.append(wait);
    try {
      const csrfResponse = await fetch('/api/auth/csrf', { cache: 'no-store' });
      if (!csrfResponse.ok) throw new Error();
      const { csrfToken } = await csrfResponse.json();
      const body = new URLSearchParams({ csrfToken, callbackUrl: new URL(destination, location.origin).href, json: 'true' });
      if (persona) body.set('role', persona.key);
      const response = await fetch(persona ? '/api/auth/callback/dev-login' : '/api/auth/signout', { method: 'POST', body });
      const result = await response.json();
      const returned = new URL(result.url, location.origin);
      if (!response.ok || !result.url || returned.searchParams.has('error') || returned.pathname.startsWith('/api/auth/error')) throw new Error();
      if (new URL(destination, location.origin).href === location.href) location.reload();
      else location.assign(destination);
    } catch {
      wait.remove();
      error.textContent = 'Account switch failed. Try again.';
      button.disabled = false;
      select.disabled = false;
    }
  });
  document.body.append(panel);
})().catch(console.error);
