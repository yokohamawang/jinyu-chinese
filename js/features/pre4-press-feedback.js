(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const inPre4Practice = /(?:^|\/)practice-session\.html$/.test(location.pathname) &&
    (query.get('track') === 'pre4' ||
     query.get('reviewLesson') === 'pre4' ||
     /^(?:pre4|pre4-prep):/.test(query.get('review') || ''));
  if (!document.getElementById('pre4Main') && !document.getElementById('lesson') && !inPre4Practice) return;

  document.documentElement.classList.add('pre4-press-enabled');
  const controls = 'button,a[href],[role="button"],input[type="button"],input[type="submit"]';
  let press;
  function clear(event) {
    if (!press || (event && 'pointerId' in event && event.pointerId !== press.id)) return;
    press.control.classList.remove('pre4-is-pressed');
    press = null;
  }
  document.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    clear();
    const control = event.target.closest?.(controls);
    if (!control || control.matches(':disabled') || control.closest('[aria-disabled="true"],[inert]')) return;
    press = { control, id: event.pointerId };
    control.classList.add('pre4-is-pressed');
  }, { passive: true });
  document.addEventListener('pointerup', clear, { capture: true, passive: true });
  document.addEventListener('pointercancel', clear, { capture: true, passive: true });
  document.addEventListener('pointerout', event => {
    if (press && press.control.contains(event.target) &&
      (!(event.relatedTarget instanceof Node) || !press.control.contains(event.relatedTarget))) clear(event);
  }, { passive: true });
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
})();
