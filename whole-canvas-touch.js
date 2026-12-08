/* Syncs the active game screen state (title / novel / gameplay) with the outer
   unified scaling shell without interfering with touch/pointer coordinates or save state. */
(() => {
  if (typeof window === 'undefined' || window.parent === window) return;

  let lastScreen = '';

  function detectScreen() {
    const titleEl = document.getElementById('title-screen');
    if (titleEl && !titleEl.classList.contains('hidden')) return 'title';
    const openingEl = document.getElementById('opening');
    if (openingEl && !openingEl.classList.contains('hidden')) return 'novel';
    return 'gameplay';
  }

  function emitScreen(force = false) {
    const next = detectScreen();
    if (!force && next === lastScreen) return;
    lastScreen = next;
    try {
      window.parent.postMessage({ type: 'game-screen-state', screen: next }, location.origin);
    } catch {}
  }

  function startObserver() {
    emitScreen(true);
    if (typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver(() => emitScreen(false));
    for (const id of ['title-screen', 'opening']) {
      const el = document.getElementById(id);
      if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
    }
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || e.origin !== location.origin) return;
    if (e.data?.type === 'unified-viewport-sync') {
      emitScreen(true);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver, { once: true });
  } else {
    startObserver();
  }
  window.addEventListener('load', () => emitScreen(true), { once: true });
})();
