/* Shared runtime state so features can reach each other without globals. */
export const app = {
  lenis: null,
  scene: null,
  reduce: false,
  mode: 'technical',
};

const locks = new Set();
/** Overlays call lock/unlock so page scroll pauses while they're open. */
export function lockScroll(key) {
  locks.add(key);
  app.lenis?.stop();
  document.documentElement.classList.add('is-locked');
}
export function unlockScroll(key) {
  locks.delete(key);
  if (locks.size) return;
  app.lenis?.start();
  document.documentElement.classList.remove('is-locked');
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = (n) => String(n).padStart(2, '0');

/** Move focus into a dialog and keep Tab inside it. Returns a release function. */
export function trapFocus(root) {
  const prev = document.activeElement;
  const sel = 'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])';
  const onKey = (e) => {
    if (e.key !== 'Tab' || e.defaultPrevented) return;
    const items = [...root.querySelectorAll(sel)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  root.addEventListener('keydown', onKey);
  return () => { root.removeEventListener('keydown', onKey); prev?.focus?.(); };
}
