import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Lenis inertia scrolling, driven by GSAP's ticker so everything shares one clock. */
export function initSmoothScroll({ reduce, onScroll }) {
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      onScroll?.(e);
    });
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener('scroll', () => onScroll?.({ velocity: 0, scroll: window.scrollY }), { passive: true });
  }

  // In-page anchors go through Lenis for a consistent glide.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('nav:go'));
    if (lenis) lenis.scrollTo(target, { offset: id === '#hero' ? 0 : -20, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (id === '#main') { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
  });

  return lenis;
}
