import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { renderAll } from './js/sections/render.js';
import { initSmoothScroll } from './js/core/smooth-scroll.js';
import { initCursor } from './js/core/cursor.js';
import { runPreloader } from './js/core/preloader.js';
import { initMagnetic, initSpotlights, initTilt, initRotator, initClock, initMenu, toast } from './js/core/interactions.js';
import { initIntegrationMap } from './js/sections/integration-map.js';
import { initPins, syncScene, heroIntro, initScrollAnimations } from './js/sections/animations.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

async function boot() {
  // 1. Content into the shell.
  renderAll();

  // 2. Background WebGL scene (loaded as its own chunk so text paints first).
  let scene = null;
  if (!reduce && webglAvailable()) {
    try {
      const { ParticleScene } = await import('./js/webgl/scene.js');
      scene = new ParticleScene(document.getElementById('webgl'));
      scene.start();
    } catch (err) {
      console.warn('WebGL scene disabled:', err);
    }
  }
  if (!scene) document.documentElement.classList.add('no-webgl');

  // 3. Smooth scroll, feeding scroll velocity into the particles.
  const lenis = initSmoothScroll({ reduce, onScroll: (e) => scene?.setVelocity(e.velocity || 0) });
  lenis?.stop();

  // 4. Interaction layer.
  initCursor();
  initMagnetic();
  initSpotlights();
  initTilt();
  initClock();
  initMenu();
  initRotator(reduce);

  const copy = document.getElementById('copyMail');
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      toast('Email copied to clipboard ✓');
      copy.textContent = 'Copied';
      setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
    } catch (e) {
      toast(copy.dataset.email);
    }
  });

  // 5. Scroll choreography: pins first, then everything measured after them.
  initPins();
  initIntegrationMap({ reduce });
  syncScene(scene);
  initScrollAnimations({ reduce, lenis });

  // 6. Preloader, then the hero takes the stage.
  await runPreloader({ reduce });
  document.documentElement.classList.add('is-ready');
  lenis?.start();
  scene?.fadeTo(1, 2.4);
  heroIntro({ reduce });

  // Fonts change line lengths, so re-measure once they've settled.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

boot();
