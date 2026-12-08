import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mapCore, mapNodes } from '../../data/content.js';

const NS = 'http://www.w3.org/2000/svg';
const NW = 150;
const NH = 52;

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function bezier(n, core) {
  const { x: x0, y: y0 } = n;
  const { x: x1, y: y1 } = core;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const c = dx > dy ? [(x0 + x1) / 2, y0, (x0 + x1) / 2, y1] : [x0, (y0 + y1) / 2, x1, (y0 + y1) / 2];
  const d = `M${x0},${y0} C${c[0]},${c[1]} ${c[2]},${c[3]} ${x1},${y1}`;
  const t = 0.5;
  const mt = 1 - t;
  let lx = mt ** 3 * x0 + 3 * mt * mt * t * c[0] + 3 * mt * t * t * c[2] + t ** 3 * x1;
  let ly = mt ** 3 * y0 + 3 * mt * mt * t * c[1] + 3 * mt * t * t * c[3] + t ** 3 * y1;
  if (Math.abs(n.y - core.y) < 20) {
    const ne = n.x < core.x ? n.x + NW / 2 : n.x - NW / 2;
    const ce = n.x < core.x ? core.x - core.w / 2 : core.x + core.w / 2;
    lx = (ne + ce) / 2;
    ly = y0;
  }
  return { d, lx, ly };
}

export function initIntegrationMap({ reduce }) {
  const svg = document.getElementById('arch');
  const panel = document.getElementById('panel');
  const picker = document.getElementById('picker');
  if (!svg) return;

  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="coreGrad" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#4d7cff" stop-opacity=".45"/><stop offset="1" stop-color="#4d7cff" stop-opacity="0"/></radialGradient>
    <linearGradient id="wireOn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#4d7cff"/></linearGradient>`;

  // concentric orbit rings around the core
  const gO = el('g', { class: 'orbits' }, svg);
  [120, 190, 260].forEach((r, i) => el('circle', { cx: mapCore.x, cy: mapCore.y, r, class: `orbit o${i}` }, gO));
  el('circle', { cx: mapCore.x, cy: mapCore.y, r: 150, fill: 'url(#coreGrad)' }, gO);

  const gW = el('g', {}, svg);
  const gP = el('g', {}, svg);
  const gL = el('g', {}, svg);
  const gN = el('g', {}, svg);
  const all = [mapCore, ...mapNodes];
  const wires = {};
  const labels = {};
  const nodeEls = {};
  const chips = {};

  mapNodes.forEach((n, i) => {
    const b = bezier(n, mapCore);
    const p = el('path', { d: b.d, class: `wire${n.agent ? ' agent' : ''}` }, gW);
    wires[n.id] = p;
    const lg = el('g', { class: 'wlabel' }, gL);
    const tw = n.wire.length * 6.4 + 16;
    el('rect', { x: b.lx - tw / 2, y: b.ly - 10, width: tw, height: 20, rx: 10 }, lg);
    el('text', { x: b.lx, y: b.ly + 3.8, 'text-anchor': 'middle' }, lg).textContent = n.wire;
    labels[n.id] = lg;
    if (!reduce) {
      for (let k = 0; k < 2; k++) {
        const c = el('circle', { r: k ? 2.2 : 3.4, class: `pkt${n.agent ? ' agent' : ''}`, opacity: 0 }, gP);
        const begin = `${1.4 + i * 0.3 + k * 1.1}s`;
        el('animateMotion', { dur: `${2.6 + (i % 3) * 0.7}s`, repeatCount: 'indefinite', begin, path: b.d, keyPoints: (i + k) % 2 ? '0;1' : '1;0', keyTimes: '0;1', calcMode: 'linear' }, c);
        el('set', { attributeName: 'opacity', to: k ? 0.7 : 1, begin }, c);
      }
    }
  });

  all.forEach((n) => {
    const w = n.w || NW;
    const h = n.h || NH;
    const isCore = n === mapCore;
    const g = el('g', { class: `node${isCore ? ' core' : ''}${n.agent ? ' agent' : ''}`, tabindex: 0, role: 'button', 'aria-label': `${n.t}: ${n.title}`, 'data-cursor': 'Inspect' }, gN);
    if (isCore) el('rect', { class: 'core-halo', x: n.x - w / 2 - 10, y: n.y - h / 2 - 10, width: w + 20, height: h + 20, rx: 22 }, g);
    el('rect', { class: 'box', x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: isCore ? 16 : 12 }, g);
    el('circle', { class: 'led', cx: n.x - w / 2 + 12, cy: n.y - h / 2 + 12, r: 2.6 }, g);
    el('text', { class: 't', x: n.x, y: n.y - (isCore ? 3 : 2), 'text-anchor': 'middle' }, g).textContent = n.t;
    el('text', { class: 's', x: n.x, y: n.y + (isCore ? 18 : 15), 'text-anchor': 'middle' }, g).textContent = n.s;
    g.addEventListener('click', () => { stopTour(); select(n.id); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stopTour(); select(n.id); } });
    g.addEventListener('pointerenter', () => { if (wires[n.id]) wires[n.id].classList.add('hover'); });
    g.addEventListener('pointerleave', () => { if (wires[n.id]) wires[n.id].classList.remove('hover'); });
    nodeEls[n.id] = g;

    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n.t;
    if (n.agent) b.className = 'agent';
    b.addEventListener('click', () => { stopTour(); select(n.id); });
    picker.appendChild(b);
    chips[n.id] = b;
  });

  let current = null;
  function select(id) {
    if (id === current) return;
    current = id;
    const n = all.find((x) => x.id === id);
    for (const k in nodeEls) { nodeEls[k].classList.toggle('sel', k === id); nodeEls[k].setAttribute('aria-pressed', String(k === id)); }
    for (const k in chips) chips[k].setAttribute('aria-pressed', String(k === id));
    for (const k in wires) { wires[k].classList.toggle('on', k === id); labels[k].classList.toggle('on', k === id); }
    panel.className = `map-panel${n.agent ? ' agent' : ''}`;
    panel.innerHTML = `
      <p class="mp-where mono"></p>
      <div class="mp-impact"><b></b><span></span></div>
      <h3></h3>
      <p class="mp-what"></p>
      <p class="mp-pattern mono"></p>
      <div class="mp-tour mono"><span class="mp-tour-bar"><i></i></span><span>${tourOn ? 'Auto tour · click any system' : 'Manual mode'}</span></div>`;
    panel.querySelector('.mp-where').textContent = n.where;
    panel.querySelector('h3').textContent = n.title;
    panel.querySelector('.mp-what').textContent = n.what;
    panel.querySelector('.mp-pattern').textContent = n.pattern;
    panel.querySelector('.mp-impact b').textContent = n.big;
    panel.querySelector('.mp-impact span').textContent = n.small;
    if (!reduce) {
      gsap.from(panel.children, { y: 14, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' });
      if (tourOn) gsap.fromTo(panel.querySelector('.mp-tour-bar i'), { scaleX: 0 }, { scaleX: 1, duration: TOUR_MS / 1000, ease: 'none' });
    }
  }

  // Guided tour: cycles through systems while in view, until the user takes over.
  const TOUR_MS = 5200;
  let tourOn = !reduce;
  let tourTimer = null;
  let idx = 0;
  const order = all.map((n) => n.id);
  function stopTour() {
    if (!tourOn) return;
    tourOn = false;
    clearInterval(tourTimer);
    const t = panel.querySelector('.mp-tour span:last-child');
    if (t) t.textContent = 'Manual mode';
  }
  function play() {
    if (!tourOn || tourTimer) return;
    tourTimer = setInterval(() => { idx = (idx + 1) % order.length; current = null; select(order[idx]); }, TOUR_MS);
  }
  function pause() { clearInterval(tourTimer); tourTimer = null; }

  select('core');

  if (!reduce) {
    gsap.set(gN.children, { opacity: 0, y: 10 });
    Object.values(wires).forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
    ScrollTrigger.create({
      trigger: svg,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        gsap.to(gN.children, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' });
        gsap.to(Object.values(wires), {
          strokeDashoffset: 0, duration: 1.3, stagger: 0.08, ease: 'power2.inOut', delay: 0.2,
          onComplete() { this.targets().forEach((p) => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }); },
        });
      },
    });
    ScrollTrigger.create({ trigger: svg, start: 'top 70%', end: 'bottom 20%', onToggle: (s) => (s.isActive ? play() : pause()) });
  }
}
