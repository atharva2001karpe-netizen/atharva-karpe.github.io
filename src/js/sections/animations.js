import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { app } from '../core/app.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, '0');

/* ------------------------------------------------------------------ pins
   Pinned sections are created first and top-to-bottom, so every trigger
   created afterwards measures the page with the pin spacing in place. */
export function initPins() {
  const mm = gsap.matchMedia();

  // ---- Selected work: vertical scroll drives a horizontal track ----
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const section = $('#work');
    const track = $('#hTrack');
    const cards = $$('.case', track);
    const idx = $('#workIdx');
    const bar = $('#hProgress');
    section.classList.add('is-h');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.work-pin',
        start: 'top top',
        end: () => `+=${dist()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate(self) {
          bar.style.transform = `scaleX(${self.progress})`;
          idx.textContent = pad(Math.min(cards.length, Math.round(self.progress * (cards.length - 1)) + 1));
        },
      },
    });

    cards.forEach((card) => {
      // Cards swing in from depth as they enter the viewport horizontally.
      gsap.fromTo(card, { rotateY: -14, scale: 0.9, opacity: 0.35 }, {
        rotateY: 0, scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 100%', end: 'left 45%', scrub: true },
      });
      gsap.fromTo(card.querySelector('.case-index'), { xPercent: 40 }, {
        xPercent: -40, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
      });
      flowSequence(card, { trigger: card, containerAnimation: tween, start: 'left 60%' });
    });

    return () => section.classList.remove('is-h');
  });

  mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
    $$('.case').forEach((card) => flowSequence(card, { trigger: card, start: 'top 70%' }));
  });

  // ---- Engagement lifecycle: pinned, scrubbed progress through five steps ----
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const steps = $$('.lc-step');
    const pin = $('#lcPin');
    pin.classList.add('is-pinned');
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: 'top top+=40',
        end: '+=170%',
        pin: true,
        scrub: 0.8,
        onUpdate(self) {
          const active = Math.min(steps.length - 1, Math.floor(self.progress * steps.length * 0.999));
          steps.forEach((s, i) => { s.classList.toggle('on', i <= active); s.classList.toggle('cur', i === active); });
        },
      },
    });
    tl.fromTo('#lcLine', { scaleX: 0 }, { scaleX: 1, ease: 'none' });
    return () => pin.classList.remove('is-pinned');
  });
  mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
    $$('.lc-step').forEach((s) => {
      ScrollTrigger.create({ trigger: s, start: 'top 75%', onEnter: () => s.classList.add('on', 'cur'), onLeaveBack: () => s.classList.remove('cur') });
    });
  });
}

function flowSequence(card, st) {
  const nodes = $$('.flow-st, .flow-ar', card);
  gsap.from(nodes, {
    opacity: 0, y: 14, duration: 0.55, stagger: 0.07, ease: 'power3.out',
    scrollTrigger: { ...st, once: true },
    onComplete: () => card.classList.add('flow-live'),
  });
}

/* ------------------------------------------------------------- the scene */
export function syncScene(scene) {
  if (!scene) return;
  $$('[data-morph]').forEach((sec) => {
    const apply = () => {
      scene.morphTo(parseFloat(sec.dataset.morph));
      scene.moveTo(parseFloat(sec.dataset.sceneX || 0));
      scene.fadeTo(parseFloat(sec.dataset.sceneOpacity || 0.5));
    };
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onEnter: apply,
      onEnterBack: apply,
    });
  });
}

/* ---------------------------------------------------------- hero intro */
let heroSplit = null;
function splitHero(title) {
  heroSplit = SplitText.create(title, {
    type: 'lines,words',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) => gsap.from(self.words, { yPercent: 120, rotate: 4, duration: 1.4, stagger: 0.045, ease: 'expo.out' }),
  });
}

/** Swap the hero headline (mode switch) and animate the new words in. */
export function replayHero(html) {
  const title = $('#hero-title');
  heroSplit?.revert();
  heroSplit = null;
  title.innerHTML = html;
  if (!app.reduce) splitHero(title);
}

export function heroIntro({ reduce }) {
  const title = $('#hero-title');
  title.classList.add('ready');
  if (reduce) return;
  splitHero(title);
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero-anim', { y: 26, opacity: 0, duration: 1.1, stagger: 0.09 }, 0.35)
    .from('.hero-facts .fact', { y: 20, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.7)
    .from('.hud, .scroll-cue', { opacity: 0, duration: 1.2, stagger: 0.1 }, 0.6)
    .from('.nav-inner > *', { y: -20, opacity: 0, duration: 1, stagger: 0.08 }, 0.2);

  // Counters in the hero fire immediately rather than on scroll.
  $$('.hero-facts [data-count]').forEach((el) => countUp(el, 0.9));

  // Hero content drifts up and fades as you scroll away.
  gsap.to('.hero-inner', {
    yPercent: -18, opacity: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}

export function countUp(el, delay = 0) {
  const to = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.dec || '0', 10);
  const pre = el.dataset.prefix || '';
  const suf = el.dataset.suffix || '';
  const o = { v: 0 };
  el.textContent = `${pre}${(0).toFixed(dec)}${suf}`;
  gsap.to(o, { v: to, duration: 2, delay, ease: 'power3.out', onUpdate: () => { el.textContent = `${pre}${o.v.toFixed(dec)}${suf}`; } });
}

/* ------------------------------------------------------ everything else */
export function initScrollAnimations({ reduce, lenis }) {
  initNav(lenis);
  initMarquee(reduce);
  initToolkitLinks();

  if (reduce) {
    $$('[data-ring]').forEach((c) => { c.style.strokeDashoffset = `${c.dataset.circ - c.dataset.ring}`; });
    $$('.w').forEach((w) => w.classList.add('lit'));
    $$('.role').forEach((r) => r.classList.add('in'));
    return;
  }

  // Section titles: masked word reveal.
  $$('[data-split]').forEach((h) => {
    SplitText.create(h, {
      type: 'lines,words',
      mask: 'lines',
      autoSplit: true, // re-split when fonts load or the viewport resizes
      onSplit: (self) => gsap.from(self.words, {
        yPercent: 115, duration: 1.2, stagger: 0.04, ease: 'expo.out',
        scrollTrigger: { trigger: h, start: 'top 85%', once: true },
      }),
    });
  });
  gsap.utils.toArray('.sec-index, .sec-note, .sec-lede, main .h3, main p.muted, .next-lede, .contact-lede').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // Manifesto: words light up as you read.
  const words = $$('#manifesto .w');
  ScrollTrigger.create({
    trigger: '#manifesto',
    start: 'top 80%',
    end: 'bottom 45%',
    scrub: true,
    onUpdate(self) {
      const n = Math.floor(self.progress * words.length * 1.05);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    },
  });

  // Staggered card entrances, batched for performance.
  const batch = (sel, vars = {}) => {
    gsap.set(sel, { opacity: 0, y: 50, ...vars.from });
    ScrollTrigger.batch(sel, {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.1, stagger: 0.08, ease: 'expo.out', overwrite: true }),
    });
  };
  batch('.mode', { from: { rotateX: -12 } });
  batch('.res');
  batch('.proof');
  batch('.person');
  batch('.tough li');
  batch('.cloud', { from: { scale: 0.92 } });
  batch('.cert', { from: { rotateX: -25, scale: 0.9 } });
  batch('.award');
  batch('.edu-item');
  batch('.layer');
  batch('.path-step');
  gsap.from('.map-shell', { y: 80, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.map-shell', start: 'top 85%', once: true } });
  gsap.from('.ranger', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.ranger', start: 'top 90%', once: true } });

  // Counters (outside the hero) and ring gauges.
  $$('[data-count]').forEach((el) => {
    if (el.closest('.hero')) return;
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) });
  });
  $$('[data-ring]').forEach((c) => {
    gsap.to(c, {
      strokeDashoffset: c.dataset.circ - c.dataset.ring, duration: 2.2, ease: 'power3.inOut',
      scrollTrigger: { trigger: c.closest('.res'), start: 'top 85%', once: true },
    });
  });

  // Experience: the rail fills as you scroll; each role lights as it's reached.
  gsap.fromTo('#tlFill', { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '#timeline', start: 'top 60%', end: 'bottom 60%', scrub: true },
  });
  $$('.role').forEach((r) => {
    ScrollTrigger.create({ trigger: r, start: 'top 62%', onEnter: () => r.classList.add('in'), onLeaveBack: () => r.classList.remove('in') });
    gsap.from(r.querySelector('.role-card'), { x: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 80%', once: true } });
  });

  // Toolkit: plates drop into the isometric stack.
  // Tween a CSS variable (not transform) so the CSS hover lift still works.
  gsap.from('.plate', {
    '--drop': 260, opacity: 0, duration: 1.3, stagger: { each: 0.09, from: 'end' }, ease: 'expo.out',
    scrollTrigger: { trigger: '#iso', start: 'top 80%', once: true },
  });

  // Trajectory line.
  gsap.fromTo('#pathFill', { scaleX: 0 }, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '#path', start: 'top 80%', end: 'bottom 55%', scrub: true },
  });

  // Contact: giant lines rise; the oversized name parallaxes.
  gsap.from('.ct-line > span', {
    yPercent: 110, duration: 1.4, stagger: 0.12, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-title', start: 'top 85%', once: true },
  });
  gsap.from('.mail span', {
    yPercent: 100, opacity: 0, duration: 0.8, stagger: 0.015, ease: 'expo.out',
    scrollTrigger: { trigger: '.mail', start: 'top 92%', once: true },
  });
  gsap.fromTo('.contact-giant', { yPercent: 40, opacity: 0 }, {
    yPercent: 0, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top 80%', end: 'bottom bottom', scrub: true },
  });

  // Section index labels slide slightly against scroll for depth.
  if (window.innerWidth >= 1024) {
    $$('.sec-title').forEach((t) => {
      gsap.fromTo(t, { x: 0 }, { x: -30, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
}

/* ---------------------------------------------------------------- nav */
function initNav(lenis) {
  const nav = $('#nav');
  const bar = $('#navProgress');
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('is-scrolled', y > 20);
    const menuOpen = document.documentElement.classList.contains('menu-open');
    nav.classList.toggle('is-hidden', !menuOpen && y > last && y > 400);
    last = y;
  };
  if (lenis) lenis.on('scroll', onScroll);
  else window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  $$('[data-nav]').forEach((a) => {
    const sec = document.getElementById(a.dataset.nav);
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.classList.toggle('active', s.isActive) });
  });
}

/* ------------------------------------------------------------ marquee */
function initMarquee(reduce) {
  if (reduce) return;
  let velocity = 0;
  ScrollTrigger.create({ onUpdate: (s) => { velocity = s.getVelocity(); } });
  $$('.mq-row').forEach((row) => {
    const track = row.querySelector('.mq-track');
    const dir = parseFloat(row.dataset.dir) || 1;
    let x = dir > 0 ? 0 : -50;
    let skew = 0;
    gsap.ticker.add((time, delta) => {
      const boost = Math.min(Math.abs(velocity) / 300, 12);
      const scrollDir = velocity < 0 ? -1 : 1;
      x -= dir * scrollDir * (0.012 + boost * 0.02) * (delta / 16.7);
      if (x <= -50) x += 50;
      if (x > 0) x -= 50;
      skew += ((velocity / -250) * dir - skew) * 0.1;
      skew = Math.max(-8, Math.min(8, skew));
      track.style.transform = `translate3d(${x}%,0,0) skewX(${skew}deg)`;
      velocity *= 0.92;
    });
  });
}

/* ------------------------------------------------- toolkit hover link */
function initToolkitLinks() {
  const plates = $$('.plate');
  const set = (i) => {
    plates.forEach((p) => p.classList.toggle('on', p.dataset.plate === i));
    $$('.layer').forEach((l) => l.classList.toggle('on', l.dataset.layer === i));
  };
  $$('.layer').forEach((l) => {
    l.addEventListener('pointerenter', () => set(l.dataset.layer));
    l.addEventListener('focus', () => set(l.dataset.layer));
  });
  $('#layers')?.addEventListener('pointerleave', () => set(null));
}
