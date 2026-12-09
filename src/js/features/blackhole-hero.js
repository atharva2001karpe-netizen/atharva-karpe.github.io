import { animate, scroll, press } from 'motion';
import { app } from '../core/app.js';

/**
 * The hero's ray-traced black hole, plus the Motion layer around it.
 *
 * Desktop: the hole sits high and right and a veil darkens the left edge,
 * so the copy has a quiet half to sit on. Phone: there is no room side by
 * side, so the hole drops below the fold line behind the facts and the veil
 * comes from the top, where the headline is.
 */

const BRAND = {
  // Ice-blue disc in the site's palette: white-hot rim, electric blue, violet edge.
  hotColor: '#F4F8FF',
  midColor: '#5B8CFF',
  coolColor: '#5A34C9',
};

function layout(narrow) {
  return narrow
    ? { focus: [0.68, 0.13], distance: 32, scrim: 'bottom', scrimStrength: 0.97, elevation: -7, fov: 62, glow: 0.85, steps: 190, resolution: 0.6 }
    : { focus: [0.82, 0.42], distance: 27, scrim: 'left', scrimStrength: 0.92, elevation: -5.5, fov: 42, glow: 1, steps: 300, resolution: 0.7 };
}

/** The framing the hole is drawn with right now (the CRM orbit aims at it). */
export function holeLayout() {
  return layout(window.matchMedia('(max-width: 767px)').matches);
}

/** Mounts the black hole. Returns true if it is running. */
export async function initBlackHoleHero({ reduce }) {
  const hero = document.getElementById('hero');
  const host = hero?.querySelector('.hero-bh');
  const canvas = host?.querySelector('canvas');
  if (!host || !canvas) return false;

  let bh = null;
  try {
    const { mountBlackHole } = await import('../webgl/blackhole.js');
    const mq = window.matchMedia('(max-width: 767px)');
    bh = mountBlackHole(host, canvas, { ...BRAND, ...layout(mq.matches) });
    if (bh) mq.addEventListener('change', () => bh.set(layout(mq.matches)));
  } catch (err) {
    console.warn('Black hole disabled:', err);
  }

  console.info('[portfolio] black hole:', bh ? 'running' : 'off (' + (host.dataset.webgl || 'error') + ')', '| reduced motion:', reduce);
  if (!bh) {
    // No black hole: the particle field takes the hero back as the fallback.
    hero.dataset.sceneOpacity = '1';
    document.documentElement.classList.add('no-bh');
    return false;
  }
  document.documentElement.classList.add('has-bh');
  app.bh = bh;

  // As the hero scrolls away, the hole recedes: it dims and drifts back.
  // Motion drives this from the scroll position (ScrollTimeline where the
  // browser has it), so it costs nothing on the main thread.
  if (!reduce) {
    scroll(
      animate(canvas, { opacity: [1, 0.15], scale: [1, 0.92] }, { ease: 'linear' }),
      { target: hero, offset: ['start start', 'end start'] },
    );
  }
  return true;
}

/** Fade the hole up once the preloader has gone. */
export function revealBlackHole({ reduce }) {
  const host = document.querySelector('.has-bh .hero-bh');
  if (!host) return;
  if (reduce) { host.style.opacity = '1'; return; }
  animate(host, { opacity: [0, 1] }, { duration: 2.4, ease: [0.16, 1, 0.3, 1] });
}

/**
 * Spring press feedback on every button. It springs a --press variable that
 * feeds the CSS `scale` property, which composes with `transform`, so it
 * never fights the GSAP magnetic pull that writes translate() on the buttons.
 */
export function initPressFeedback({ reduce }) {
  if (reduce) return;
  const targets = '.btn, .ms-track button, .menu-btn, .copy-btn, .console-btn, .code-copy, .con-ex, .case-open, .ag-launch, .ag-close, .cs-close, .con-close, .mail, .to-top, .ag-suggest button, [data-press]';
  press(targets, (el) => {
    animate(el, { '--press': 0.95 }, { duration: 0.1, ease: 'easeOut' });
    return () => animate(el, { '--press': 1 }, { type: 'spring', stiffness: 420, damping: 14 });
  });
}
