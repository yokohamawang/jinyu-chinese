(() => {
  'use strict';
  let press;
  function clear(event) {
    if (!press || (event && 'pointerId' in event && event.pointerId !== press.id)) return;
    press.control.classList.remove('pre4-is-pressed');
    press = null;
  }
  document.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    clear();
    const control = event.target.closest?.('.pre4-lesson-start');
    if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
    press = { control, id: event.pointerId };
    control.classList.add('pre4-is-pressed');
  }, { passive: true });
  document.addEventListener('pointerup', clear, { capture: true, passive: true });
  document.addEventListener('pointercancel', clear, { capture: true, passive: true });
  document.addEventListener('pointerout', event => {
    if (press && press.control.contains(event.target) && !press.control.contains(event.relatedTarget)) clear(event);
  }, { passive: true });
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
})();
