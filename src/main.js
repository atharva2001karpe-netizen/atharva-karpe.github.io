import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { links } from './data/content.js';
import { app, lockScroll, unlockScroll } from './js/core/app.js';
import { renderAll, renderProof } from './js/sections/render.js';
import { initSmoothScroll } from './js/core/smooth-scroll.js';
import { initCursor } from './js/core/cursor.js';
import { runPreloader } from './js/core/preloader.js';
import { initMagnetic, initSpotlights, initTilt, initRotator, initClock, initMenu, toast } from './js/core/interactions.js';
import { initIntegrationMap } from './js/sections/integration-map.js';
import { initPins, syncScene, heroIntro, initScrollAnimations } from './js/sections/animations.js';
import { initialMode, applyMode, initModeSwitch } from './js/features/mode.js';
import { initCaseStudies } from './js/features/case-study.js';
import { initAgent } from './js/features/agent.js';
import { initConsole } from './js/features/console.js';
import { initBlackHoleHero, revealBlackHole, initPressFeedback } from './js/features/blackhole-hero.js';
import { initCrmOrbit } from './js/features/crm-orbit.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
app.reduce = reduce;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

function initAnalytics() {
  if (!links.goatcounter) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = links.goatcounter;
  document.head.appendChild(s);
}

/** How bright the particles are in the hero: 0 while the black hole owns it. */
function heroSceneOpacity() {
  return parseFloat(document.getElementById('hero')?.dataset.sceneOpacity ?? '1');
}

async function boot() {
  // 1. Content into the shell, tailored to the hiring mode (URL > saved > default).
  renderAll();
  renderProof();
  applyMode(initialMode());

  // 2. Background WebGL scene (its own chunk so text paints first).
  if (!reduce && webglAvailable()) {
    try {
      const { ParticleScene } = await import('./js/webgl/scene.js');
      app.scene = new ParticleScene(document.getElementById('webgl'));
      app.scene.start();
    } catch (err) {
      console.warn('WebGL scene disabled:', err);
    }
  }
  if (!app.scene) document.documentElement.classList.add('no-webgl');

  // The hero's ray-traced black hole. Runs under reduced motion too, as a still.
  await initBlackHoleHero({ reduce });
  // Customer 360: CRM records orbiting the hole (only when the hole is running).
  app.orbit = initCrmOrbit({ reduce });

  // 3. Smooth scroll, feeding scroll velocity into the particles.
  app.lenis = initSmoothScroll({ reduce, onScroll: (e) => app.scene?.setVelocity(e.velocity || 0) });
  lockScroll('boot');

  // 4. Interaction layer + features.
  initCursor();
  initMagnetic();
  initSpotlights();
  initTilt();
  initClock();
  initMenu();
  initRotator(reduce);
  initModeSwitch();
  initCaseStudies();
  initAgent();
  initConsole();
  initPressFeedback({ reduce });
  initAnalytics();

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

  // 5. Scroll choreography: pins first, then everything measured after them,
  //    then sort into document order (section order depends on the mode).
  initPins();
  initIntegrationMap({ reduce });
  syncScene(app.scene);
  initScrollAnimations({ reduce, lenis: app.lenis });
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  // 6. Preloader, then the hero takes the stage.
  await runPreloader({ reduce });
  document.documentElement.classList.add('is-ready');
  unlockScroll('boot');
  app.scene?.fadeTo(heroSceneOpacity(), 2.4);
  revealBlackHole({ reduce });
  app.orbit?.reveal();
  heroIntro({ reduce });

  // Fonts change line lengths, so re-measure once they've settled.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

boot();
