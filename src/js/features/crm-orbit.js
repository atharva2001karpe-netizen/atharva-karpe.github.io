import { animate, stagger, scroll } from 'motion';
import { holeLayout } from './blackhole-hero.js';
import { app } from '../core/app.js';

/**
 * Customer 360: CRM records in orbit around the black hole.
 *
 * The hole is the customer core. An Account, a Case and an Opportunity sit
 * around it, wired into the core, each living its own lifecycle: the case is
 * triaged and resolved by Agentforce, the opportunity walks its stages to
 * Closed Won, the account's health and open cases follow, and the event bus
 * streams what fired. Illustrative demo data, aria-hidden: the hero copy
 * carries the real content.
 *
 * Motion layer, all driven through CSS variables on each card so the effects
 * compose instead of overwriting one another's transform:
 *   --in          reveal (spring)            Motion animate
 *   --px/--py     cursor parallax by depth   Motion springs
 *   --sx/--sy/--a/--st/--sb/--fade
 *                 spaghettification: on scroll the records stretch along the
 *                 line to the hole and fall through the horizon
 *                                           Motion scroll()
 *   --kx/--ky     gravitational-wave recoil  Motion tween + spring
 */

const SVG = 'http://www.w3.org/2000/svg';
/** Critical impact parameter in horizon radii: the shadow's true size. */
const B_CRIT = 2.598;

const CASES = [
  { subj: 'Card blocked after KYC check', intent: 'kyc' },
  { subj: 'Claim status not updating', intent: 'claims' },
  { subj: 'Care plan missing lab results', intent: 'health' },
  { subj: 'Broker cannot see new quote', intent: 'access' },
];
const CASE_STEPS = [
  { status: 'New', cls: 'new', who: 'Web-to-Case · routing', t: 0 },
  { status: 'Triaged', cls: 'work', who: 'Agentforce · intent: {intent}', t: 4 },
  { status: 'In progress', cls: 'work', who: 'Agentforce · calling Apex action', t: 21 },
  { status: 'Resolved', cls: 'done', who: 'Agentforce · no human handoff', t: 38 },
];
const OPPS = [
  { name: 'KYC platform rollout', amt: '$240K' },
  { name: 'Care-plan patient portal', amt: '$410K' },
  { name: 'Broker onboarding revamp', amt: '$180K' },
  { name: 'Agentforce service pilot', amt: '$320K' },
];
const STAGES = ['Prospecting', 'Discovery', 'Proposal', 'Negotiation', 'Closed Won'];
const EVENTS = [
  ['OrderPlaced__e', 'Flow · Fulfil_Order', '84ms'],
  ['Case.afterUpdate', 'CaseTriggerHandler', '12ms'],
  ['KYC callout', 'Named Credential · 200 OK', '341ms'],
  ['Agentforce', 'Summarize_Case ✓', '1.2s'],
  ['AccountChangeEvent', 'Data Cloud · ingest', '57ms'],
  ['Opportunity.Won', 'Slack · #deals', '96ms'],
  ['Queueable', 'SyncClaims · 200 rows', '418ms'],
  ['Platform cache', 'hit · Pricing', '3ms'],
  ['LWC wire', 'getCarePlan · cached', '9ms'],
  ['Batch Apex', 'ScoreRefresh · 5/5', '2.4s'],
];
/** How far each record sits in front of the hole: more depth, more parallax. */
const DEPTH = { 'co-account': 1, 'co-case': 0.65, 'co-opp': 1.25, 'co-bus': 0.45 };

const $ = (root, sel) => root.querySelector(sel);
const pad = (n) => String(n).padStart(2, '0');
const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function initCrmOrbit({ reduce }) {
  const hero = document.getElementById('hero');
  const root = hero?.querySelector('.crm-orbit');
  if (!root || !document.documentElement.classList.contains('has-bh')) return null;

  const wiresSvg = $(root, '.co-wires');
  const ring = $(root, '.co-ring');
  const cards = [...root.querySelectorAll('.co-card')];
  const bodies = [...cards, $(root, '.co-bus')]; // everything that floats
  const q = (k) => $(root, `[data-co="${k}"]`);
  const fine = window.matchMedia('(pointer: fine)').matches;
  const wide = () => window.matchMedia('(min-width: 1100px)').matches;

  let g = { w: 0, h: 0, cx: 0, cy: 0, shadow: 0 };
  let wireEls = []; // { card, side, base, pulse, a, b }

  /* --- geometry: aim everything at the hole's true centre ---------------- */

  function geometry() {
    const w = root.clientWidth;
    const h = root.clientHeight;
    const L = holeLayout();
    const tanHalf = Math.tan((L.fov * Math.PI) / 360);
    // Apparent shadow radius: tan(alpha) ~ b / d, mapped through the camera.
    const shadow = ((B_CRIT / L.distance) / tanHalf) * (h / 2);
    return { w, h, cx: L.focus[0] * w, cy: L.focus[1] * h, shadow };
  }

  function layoutRing() {
    ring.setAttribute('viewBox', `0 0 ${g.w} ${g.h}`);
    const r = g.shadow * 1.62;
    const tr = g.shadow * 1.9;
    const lineC = ring.querySelector('.co-ring-line');
    const dashC = ring.querySelector('.co-ring-dash');
    for (const c of [lineC, dashC]) { c.setAttribute('cx', g.cx); c.setAttribute('cy', g.cy); }
    lineC.setAttribute('r', r);
    dashC.setAttribute('r', r * 1.08);
    ring.querySelector('#coRingPath').setAttribute('d',
      `M ${g.cx} ${g.cy - tr} a ${tr} ${tr} 0 1 1 0 ${2 * tr} a ${tr} ${tr} 0 1 1 0 ${-2 * tr}`);
    ring.style.setProperty('--cx', `${g.cx}px`);
    ring.style.setProperty('--cy', `${g.cy}px`);
    ring.querySelector('text').style.fontSize = `${Math.max(9, Math.min(12, g.shadow * 0.085))}px`;
    let hint = ring.querySelector('.co-hint');
    if (!hint) {
      hint = document.createElementNS(SVG, 'text');
      hint.setAttribute('class', 'co-hint');
      hint.setAttribute('text-anchor', 'middle');
      hint.textContent = fine ? 'CLICK THE CORE' : 'TAP THE CORE';
      ring.appendChild(hint);
    }
    hint.setAttribute('x', g.cx);
    hint.setAttribute('y', g.cy + 4); // inside the shadow: the one truly black spot in the frame
  }

  /** Build the wire elements once per layout; their paths follow the cards every frame. */
  function buildWires() {
    wiresSvg.setAttribute('viewBox', `0 0 ${g.w} ${g.h}`);
    wiresSvg.textContent = '';
    const defs = document.createElementNS(SVG, 'defs');
    defs.innerHTML = `<linearGradient id="coWireGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${g.w}" y2="0">
      <stop offset="0" stop-color="#22d3ee" stop-opacity=".9"/><stop offset="1" stop-color="#a78bfa" stop-opacity=".9"/></linearGradient>`;
    wiresSvg.appendChild(defs);
    wireEls = cards.map((card, i) => {
      const mk = (tag, cls) => { const e = document.createElementNS(SVG, tag); e.setAttribute('class', cls); wiresSvg.appendChild(e); return e; };
      const base = mk('path', 'co-wire');
      const pulse = mk('path', 'co-pulse');
      pulse.style.animationDelay = `${-i * 0.9}s`;
      const a = mk('circle', 'co-node'); a.setAttribute('r', 3);
      const b = mk('circle', 'co-node co-node-core'); b.setAttribute('r', 2.5);
      return { card, side: card.dataset.wire, base, pulse, a, b };
    });
  }

  /** Re-aim each wire from the card's (transformed) edge to the photon ring. */
  function updateWires() {
    if (!wireEls.length || !wide()) return;
    const box = root.getBoundingClientRect();
    for (const w of wireEls) {
      const r = w.card.getBoundingClientRect();
      const x0 = r.left - box.left, y0 = r.top - box.top;
      const sx = w.side === 'right' ? x0 + r.width : w.side === 'left' ? x0 : x0 + r.width * 0.6;
      const sy = w.side === 'top' ? y0 : y0 + r.height * 0.5;
      const ang = Math.atan2(sy - g.cy, sx - g.cx);
      const ex = g.cx + Math.cos(ang) * g.shadow * 1.62;
      const ey = g.cy + Math.sin(ang) * g.shadow * 1.62;
      // Bend toward the hole, like everything else near it.
      const mx = (sx + ex) / 2 + (g.cy - (sy + ey) / 2) * 0.18;
      const my = (sy + ey) / 2 - (g.cx - (sx + ex) / 2) * 0.18;
      const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      w.base.setAttribute('d', d);
      w.pulse.setAttribute('d', d);
      w.a.setAttribute('cx', sx); w.a.setAttribute('cy', sy);
      w.b.setAttribute('cx', ex); w.b.setAttribute('cy', ey);
    }
  }

  /** Untransformed centre of a body, relative to the orbit layer. */
  const home = (el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 });

  function layoutAll() {
    g = geometry();
    if (!g.w || !g.h) return;
    layoutRing();
    buildWires();
    updateWires();
    applyPull(lastPull);
  }

  /* --- the CRM lifecycle ------------------------------------------------- */

  const state = { caseIdx: 0, caseStep: 0, caseNo: 42317, opp: 0, stage: 0, health: 92, open: 3, ev: 0, spark: [] };
  for (let i = 0; i < 24; i++) state.spark.push(88 + Math.sin(i / 2.5) * 3 + (i % 3));

  /** Swap text with a short Motion flip so every change reads as an event. */
  function swap(el, text) {
    if (!el || el.textContent === text) return;
    if (reduce) { el.textContent = text; return; }
    animate(el, { opacity: [1, 0], y: [0, -6] }, { duration: 0.16 }).then(() => {
      el.textContent = text;
      animate(el, { opacity: [0, 1], y: [6, 0] }, { duration: 0.3, ease: [0.16, 1, 0.3, 1] });
    });
  }
  function bump(card) {
    if (reduce || !card) return;
    animate(card, { '--glow': [1, 0] }, { duration: 1.4, ease: 'easeOut' });
  }

  function drawSpark() {
    const p = q('spark');
    const v = state.spark;
    const lo = Math.min(...v) - 1, hi = Math.max(...v) + 1;
    p.setAttribute('d', v.map((y, i) => `${i ? 'L' : 'M'} ${((i / (v.length - 1)) * 120).toFixed(1)} ${(26 - ((y - lo) / (hi - lo)) * 24).toFixed(1)}`).join(' '));
  }

  function renderCase() {
    const c = CASES[state.caseIdx];
    const st = CASE_STEPS[state.caseStep];
    swap(q('caseno'), String(state.caseNo).padStart(8, '0'));
    swap(q('casesubj'), c.subj);
    const chip = q('status');
    swap(chip, st.status);
    chip.dataset.state = st.cls;
    swap(q('who'), st.who.replace('{intent}', c.intent));
    swap(q('ctime'), `00:${pad(st.t)}`);
  }

  function renderOpp() {
    const o = OPPS[state.opp];
    swap(q('oppname'), o.name);
    swap(q('amt'), o.amt);
    swap(q('stage'), STAGES[state.stage]);
    [...q('stages').children].forEach((seg, i) => { seg.className = i < state.stage ? 'on' : i === state.stage ? 'cur' : ''; });
    $(root, '.co-opp').dataset.won = state.stage === STAGES.length - 1 ? 'true' : 'false';
  }

  function renderAccount() {
    swap(q('health'), String(state.health));
    swap(q('cases'), String(state.open));
    drawSpark();
  }

  function pushEvent() {
    const feed = q('feed');
    const [src, dst, ms] = EVENTS[state.ev++ % EVENTS.length];
    const li = document.createElement('li');
    li.innerHTML = `<span class="ev-src">${src}</span><span class="ev-arrow">→</span><span class="ev-dst">${dst}</span><span class="ev-ms">${ms}</span>`;
    feed.prepend(li);
    while (feed.children.length > 4) feed.lastElementChild.remove();
    if (!reduce) animate(li, { opacity: [0, 1], x: [-12, 0], filter: ['blur(4px)', 'blur(0px)'] }, { duration: 0.45, ease: [0.16, 1, 0.3, 1] });
  }

  function tick(n) {
    // Case: a step every other beat; resolving it closes a case on the account.
    if (n % 2 === 0) {
      state.caseStep++;
      if (state.caseStep >= CASE_STEPS.length) {
        state.caseStep = 0;
        state.caseIdx = (state.caseIdx + 1) % CASES.length;
        state.caseNo += 7;
        state.open = Math.min(5, state.open + 1);
      } else if (state.caseStep === CASE_STEPS.length - 1) {
        state.open = Math.max(0, state.open - 1);
        state.health = Math.min(98, state.health + 1);
        bump($(root, '.co-case'));
        bump($(root, '.co-account'));
      }
      renderCase();
    }
    // Opportunity: a stage every third beat; after Closed Won, a new deal.
    if (n % 3 === 1) {
      state.stage++;
      if (state.stage >= STAGES.length) { state.stage = 0; state.opp = (state.opp + 1) % OPPS.length; }
      if (state.stage === STAGES.length - 1) { bump($(root, '.co-opp')); state.health = Math.min(98, state.health + 1); }
      renderOpp();
    }
    if (n % 4 === 3) state.health = Math.max(86, Math.min(98, state.health + (Math.random() < 0.5 ? -1 : 1)));
    state.spark.push(state.health + Math.sin(n / 3));
    state.spark.shift();
    renderAccount();
    pushEvent();
  }

  /* --- spaghettification: scroll pulls the records into the hole --------- */

  let lastPull = 0;
  function applyPull(p) {
    lastPull = p;
    // Swallowed by the time ~60% of the hero has scrolled past.
    const t = clamp01(p / 0.6);
    for (const el of bodies) {
      const h = home(el);
      const dx = g.cx - h.x, dy = g.cy - h.y;
      const k = Math.pow(t, 1.8); // slow at first, then it falls
      el.style.setProperty('--sx', `${(dx * k).toFixed(1)}px`);
      el.style.setProperty('--sy', `${(dy * k).toFixed(1)}px`);
      el.style.setProperty('--a', `${Math.atan2(dy, dx).toFixed(3)}rad`);
      el.style.setProperty('--st', (k * 1.6).toFixed(3)); // tidal stretch along the radial line
      el.style.setProperty('--sb', `${(k * 7).toFixed(1)}px`);
      el.style.setProperty('--fade', (1 - Math.pow(t, 2.4)).toFixed(3));
    }
  }

  /* --- cursor parallax with spring physics ------------------------------- */

  let ptr = null;
  function onPointer(e) {
    ptr = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
  }
  function applyParallax() {
    if (!ptr) return;
    const { x, y } = ptr;
    ptr = null;
    for (const el of bodies) {
      const d = DEPTH[[...el.classList].find((c) => DEPTH[c])] ?? 1;
      animate(el, { '--px': `${(-x * 22 * d).toFixed(1)}px`, '--py': `${(-y * 16 * d).toFixed(1)}px` },
        { type: 'spring', stiffness: 55, damping: 14, mass: 0.9 });
    }
  }

  /* --- gravitational wave: click the core -------------------------------- */

  function shockwave(e) {
    if (e.target.closest('a, button, input, textarea, [role="button"]')) return;
    const box = root.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    if (Math.hypot(x - g.cx, y - g.cy) > g.shadow * 3.2) return;

    // Three thin wavefronts: the radius grows, the stroke stays fine.
    const reach = Math.hypot(Math.max(g.cx, g.w - g.cx), Math.max(g.cy, g.h - g.cy));
    for (const [i, delay] of [0, 0.12, 0.26].entries()) {
      const wave = document.createElementNS(SVG, 'circle');
      wave.setAttribute('class', `co-wave co-wave-${i}`);
      wave.setAttribute('cx', g.cx);
      wave.setAttribute('cy', g.cy);
      wave.setAttribute('r', g.shadow);
      ring.appendChild(wave);
      animate(wave, { r: [g.shadow, reach * (1 - i * 0.12)], opacity: [0.9, 0], strokeWidth: [3 - i, 0.4] },
        { duration: 1.7, delay, ease: [0.15, 0.75, 0.25, 1] }).then(() => wave.remove());
    }
    // The core flares: glow and exposure spike, then settle.
    const bh = app.bh;
    if (bh) {
      animate(0, 1, {
        duration: 1.6, ease: 'easeOut',
        onUpdate: (v) => { const f = Math.sin(v * Math.PI) * (1 - v * 0.4); bh.tweak({ glow: 1 + f * 1.4, exposure: 0.9 + f * 0.55 }); },
      });
    }
    // Records ride the wave out, then spring back into orbit.
    for (const el of bodies) {
      const h = home(el);
      const dx = h.x - g.cx, dy = h.y - g.cy;
      const len = Math.hypot(dx, dy) || 1;
      const delay = len / 2200; // the wave reaches far records later
      const kx = `${((dx / len) * 34).toFixed(1)}px`, ky = `${((dy / len) * 34).toFixed(1)}px`;
      animate(el, { '--kx': kx, '--ky': ky }, { duration: 0.14, delay, ease: 'easeOut' })
        .then(() => animate(el, { '--kx': '0px', '--ky': '0px' }, { type: 'spring', stiffness: 160, damping: 7 }));
      bump(el);
    }
  }

  /* --- run --------------------------------------------------------------- */

  renderCase(); renderOpp(); renderAccount();
  for (let i = 0; i < 3; i++) pushEvent();
  layoutAll();

  const ro = new ResizeObserver(() => layoutAll());
  ro.observe(root);
  document.fonts?.ready.then(layoutAll);

  let timer = 0, n = 0, visible = true, raf = 0;
  if (!reduce) timer = setInterval(() => { if (visible && !document.hidden) tick(n++); }, 1500);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(root);

  if (!reduce) {
    scroll((p) => applyPull(p), { target: hero, offset: ['start start', 'end start'] });
    if (fine) window.addEventListener('pointermove', onPointer, { passive: true });
    hero.addEventListener('pointerdown', shockwave);
    // Wires follow the floating cards every frame while the hero is on screen.
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      applyParallax();
      updateWires();
    };
    raf = requestAnimationFrame(frame);
  }

  return {
    /** Fly the records into orbit once the preloader is gone. */
    reveal() {
      root.classList.add('is-on');
      if (reduce) { bodies.forEach((el) => el.style.setProperty('--in', '1')); return; }
      animate(bodies, { '--in': [0, 1] }, { delay: stagger(0.16, { startDelay: 0.9 }), type: 'spring', stiffness: 70, damping: 13 });
      animate(wiresSvg, { opacity: [0, 1] }, { delay: 1.6, duration: 1.2 });
      animate(ring, { opacity: [0, 1] }, { delay: 1.1, duration: 1.8 });
    },
    destroy() {
      clearInterval(timer); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      hero.removeEventListener('pointerdown', shockwave);
    },
  };
}
