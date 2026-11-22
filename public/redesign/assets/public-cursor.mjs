// Both the exported public HTML pages and the Next.js routes use the same pointer.
export function mountPublicCursor() {
  const workspace = /^\/(admin|member|portal|profile|host|interviews|attendance|checkin|prodscreens|local)(\/|$)/;
  const eventTool = /\/(checkin|scanner|control|background|overlay)(\/|$)/;
  if (workspace.test(location.pathname) || eventTool.test(location.pathname)) return;

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const options = { signal: stop.signal, passive: true };
  const root = document.documentElement;
  const cursor = document.createElement('div');
  cursor.className = 'aibg-public-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);

  let frame = 0;
  let visible = false;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  function hide() {
    visible = false;
    root.classList.remove('aibg-pointer-active');
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function draw() {
    const dx = targetX - x;
    const dy = targetY - y;
    const moving = Math.abs(dx) + Math.abs(dy) > 0.35;
    x = moving ? x + dx * 0.22 : targetX;
    y = moving ? y + dy * 0.22 : targetY;
    cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    frame = moving ? requestAnimationFrame(draw) : 0;
  }

  function move(event) {
    const target = event.target;
    if (event.pointerType !== 'mouse' || !finePointer.matches || reducedMotion.matches ||
        !(target instanceof Element) || event.buttons ||
        target.closest('input,textarea,select,option,iframe,video,audio,dialog,[contenteditable]:not([contenteditable="false"]),#aibg-dev-panel,.signin-wait,[data-native-cursor]')) {
      hide();
      return;
    }
    const label = target.closest('[data-cur]')?.getAttribute('data-cur');
    cursor.dataset.mode = label ? 'label' : target.closest('a,button,summary,[role="button"]') ? 'ring' : 'dot';
    cursor.dataset.label = label || '';
    cursor.classList.toggle('on-light', Boolean(target.closest('[data-cursor="dark"],.light,.signin-google,[aria-pressed="true"],[aria-selected="true"],.mbar')));
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      x = targetX;
      y = targetY;
      visible = true;
      root.classList.add('aibg-pointer-active');
    }
    if (!frame) draw();
  }

  window.addEventListener('pointermove', move, options);
  window.addEventListener('pointerdown', hide, options);
  window.addEventListener('keydown', hide, options);
  window.addEventListener('blur', hide, options);
  window.addEventListener('pagehide', hide, options);
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) hide(); }, options);
  finePointer.addEventListener('change', hide, options);
  reducedMotion.addEventListener('change', hide, options);

  return () => { hide(); stop.abort(); cursor.remove(); };
}
