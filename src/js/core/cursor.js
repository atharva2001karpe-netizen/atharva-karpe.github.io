import gsap from 'gsap';

/**
 * Two-part cursor: a precise dot and a lagging ring that grows and shows a
 * label over anything with [data-cursor]. Only on fine pointers.
 */
export function initCursor() {
  const root = document.getElementById('cursor');
  if (!root || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root?.remove();
    return;
  }
  document.documentElement.classList.add('has-cursor');
  const ring = root.querySelector('.cursor-ring');
  const dot = root.querySelector('.cursor-dot');
  const label = document.getElementById('cursorLabel');

  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });

  window.addEventListener('pointermove', (e) => {
    rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
    root.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('pointerleave', () => root.classList.remove('is-visible'));
  window.addEventListener('pointerdown', () => root.classList.add('is-down'));
  window.addEventListener('pointerup', () => root.classList.remove('is-down'));

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor], a, button, [role="button"], .node');
    if (!t) return;
    const text = t.getAttribute('data-cursor');
    label.textContent = text || '';
    root.classList.toggle('has-label', !!text);
    root.classList.add('is-hover');
  });
  document.addEventListener('pointerout', (e) => {
    const t = e.target.closest('[data-cursor], a, button, [role="button"], .node');
    if (!t || t.contains(e.relatedTarget)) return;
    root.classList.remove('is-hover', 'has-label');
  });
}
