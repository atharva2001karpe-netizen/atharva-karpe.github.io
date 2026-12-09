import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { modeCopy } from '../../data/content.js';
import { app } from '../core/app.js';
import { renderFacts } from '../sections/render.js';
import { replayHero, countUp } from '../sections/animations.js';

/* "Hiring for: Technical | Techno-functional".
   Changes the hero pitch, facts, résumé and section order. Shareable:
   ?for=technical or ?for=functional, so each recruiter gets the right pitch. */

const ALIASES = { technical: 'technical', tech: 'technical', developer: 'technical', dev: 'technical', functional: 'functional', 'techno-functional': 'functional', technofunctional: 'functional', consultant: 'functional', tf: 'functional' };

export function initialMode() {
  const p = new URLSearchParams(location.search).get('for');
  if (p && ALIASES[p.toLowerCase()]) return ALIASES[p.toLowerCase()];
  try { const s = localStorage.getItem('ak-mode'); if (modeCopy[s]) return s; } catch (e) { /* ignore */ }
  return 'technical';
}

function reorder(mode) {
  const main = document.getElementById('main');
  modeCopy[mode].order.forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.parentElement === main) main.appendChild(el);
  });
}

function placeThumb() {
  document.querySelectorAll('.mode-switch').forEach((sw) => {
    const on = sw.querySelector('[aria-pressed="true"]');
    const thumb = sw.querySelector('.ms-thumb');
    if (!on || !thumb) return;
    thumb.style.setProperty('--tw', `${on.offsetWidth}px`);
    thumb.style.setProperty('--tx', `${on.offsetLeft}px`);
  });
}

function setToggle(mode) {
  document.querySelectorAll('[data-mode-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeBtn === mode)));
  document.querySelectorAll('.mode-switch').forEach((sw) => sw.setAttribute('data-active', mode));
  placeThumb();
}

/** Apply copy + order with no animation (first load, before triggers exist). */
export function applyMode(mode) {
  const m = modeCopy[mode];
  app.mode = mode;
  document.documentElement.dataset.mode = mode;
  setToggle(mode);
  document.querySelector('[data-profile="role"]').textContent = m.eyebrow;
  document.getElementById('hero-title').innerHTML = m.title;
  document.getElementById('heroLede').innerHTML = m.lede;
  const rot = document.querySelector('[data-rotator]');
  rot.dataset.items = JSON.stringify(m.rotator);
  rot.textContent = m.rotator[0];
  document.querySelectorAll('a[data-resume]').forEach((a) => { a.href = m.resume; });
  renderFacts(m.facts);
  reorder(mode);
  try { localStorage.setItem('ak-mode', mode); } catch (e) { /* ignore */ }
  const url = new URL(location.href);
  url.searchParams.set('for', mode);
  history.replaceState(null, '', url.pathname + url.search + url.hash);
}

/** Animated switch from the toggle. */
async function switchMode(mode) {
  if (mode === app.mode) return;
  const wipe = document.getElementById('modeWipe');
  wipe.querySelector('[data-wipe-label]').textContent = modeCopy[mode].label;

  if (app.reduce) {
    applyMode(mode);
    replayHero(modeCopy[mode].title);
    ScrollTrigger.refresh();
    document.dispatchEvent(new CustomEvent('mode:change', { detail: mode }));
    return;
  }

  wipe.hidden = false;
  await gsap.fromTo(wipe, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.75, ease: 'expo.inOut' });
  await gsap.fromTo('[data-wipe-label]', { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' });

  if (app.lenis) app.lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
  applyMode(mode);
  // Sections moved: re-measure, re-sort into document order, re-measure.
  ScrollTrigger.refresh();
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  app.scene?.morphTo(0);
  app.scene?.moveTo(2.6);
  app.scene?.fadeTo(parseFloat(document.getElementById('hero')?.dataset.sceneOpacity ?? '1'));
  document.dispatchEvent(new CustomEvent('mode:change', { detail: mode }));

  await gsap.to('[data-wipe-label]', { yPercent: -100, duration: 0.4, ease: 'expo.in', delay: 0.25 });
  replayHero(modeCopy[mode].title);
  gsap.from(['.eyebrow', '.hero-rotator', '#heroLede', '.hero-facts .fact'], { y: 20, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out', delay: 0.2 });
  document.querySelectorAll('.hero-facts [data-count]').forEach((el) => countUp(el, 0.4));
  await gsap.to(wipe, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut' });
  wipe.hidden = true;
}

export function initModeSwitch() {
  window.addEventListener('resize', placeThumb);
  document.fonts?.ready.then(placeThumb);
  document.querySelectorAll('[data-mode-btn]').forEach((b) => {
    b.addEventListener('click', () => switchMode(b.dataset.modeBtn));
  });
}
