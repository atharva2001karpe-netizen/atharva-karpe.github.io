import gsap from 'gsap';
import { projects, caseDetails } from '../../data/content.js';
import { app, esc, pad, lockScroll, unlockScroll, trapFocus } from '../core/app.js';
import { highlight } from './highlight.js';

/* Full-screen case study: architecture diagram, context, stakeholders,
   illustrative code and results. Deep-linkable as #case-1 … #case-7. */

let root;
let current = -1;
let release = null;

function diagram(p) {
  const steps = p.flow.map(([t, s]) => ({ hi: t.startsWith('*'), t: t.replace(/^\*/, ''), s }));
  const n = steps.length;
  const W = 1000;
  const NW = 164;
  const gap = (W - NW) / (n - 1);
  const y = 110;
  const accent = p.agent ? '#a78bfa' : '#22d3ee';
  let wires = '';
  let nodes = '';
  steps.forEach((st, i) => {
    const cx = NW / 2 + i * gap;
    if (i < n - 1) {
      const x1 = cx + NW / 2;
      const x2 = cx + gap - NW / 2;
      const d = `M${x1},${y} C${x1 + 20},${y - 26} ${x2 - 20},${y - 26} ${x2},${y}`;
      wires += `<path class="csd-wire" d="${d}"/>`;
      if (!app.reduce) {
        wires += `<circle r="4" class="csd-pkt" fill="${i % 2 ? '#fbbf24' : accent}"><animateMotion dur="${1.6 + (i % 3) * 0.3}s" repeatCount="indefinite" begin="${i * 0.35}s" path="${d}"/></circle>`;
      }
    }
    nodes += `
      <g class="csd-node${st.hi ? ' hi' : ''}" style="--d:${i * 0.08}s">
        <rect x="${cx - NW / 2}" y="${y - 40}" width="${NW}" height="80" rx="14" ${st.hi ? `stroke="${accent}"` : ''}/>
        <text class="csd-n" x="${cx - NW / 2 + 14}" y="${y - 18}">${pad(i + 1)}</text>
        <text class="csd-t" x="${cx}" y="${y + 6}" text-anchor="middle">${esc(st.t)}</text>
        <text class="csd-s" x="${cx}" y="${y + 25}" text-anchor="middle">${esc(st.s)}</text>
      </g>`;
  });
  return `<svg class="csd" viewBox="0 0 ${W} 210" role="img" aria-label="Solution architecture: ${esc(steps.map((s) => s.t).join(' to '))}">
    <defs><filter id="csGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${wires}${nodes}
  </svg>`;
}

function render(i) {
  const p = projects[i];
  const d = caseDetails[i] || {};
  const prev = (i - 1 + projects.length) % projects.length;
  const next = (i + 1) % projects.length;
  root.className = `cs${p.agent ? ' agent' : ''}`;
  root.querySelector('.cs-body').innerHTML = `
    <header class="cs-hero">
      <p class="cs-kicker mono"><span>Case study ${pad(i + 1)} / ${pad(projects.length)}</span><span>${esc(p.ctx)}</span></p>
      <div class="cs-hero-row">
        <h2 id="csTitle">${esc(p.title)}</h2>
        <div class="cs-metric"><b>${esc(p.metric)}</b><span>${esc(p.metricLabel)}</span></div>
      </div>
    </header>

    <section class="cs-block">
      <h3 class="cs-h mono">01 · Architecture</h3>
      <div class="cs-diagram">${diagram(p)}</div>
    </section>

    <section class="cs-block cs-grid">
      <div>
        <h3 class="cs-h mono">02 · The business problem</h3>
        <p class="cs-lead">${esc(p.problem)}</p>
      </div>
      <div>
        <h3 class="cs-h mono">03 · Who was in the room</h3>
        <ul class="cs-people">${(d.stakeholders || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
    </section>

    <section class="cs-block">
      <h3 class="cs-h mono">04 · What I built</h3>
      <p class="cs-lead">${esc(p.built)}</p>
      <div class="chips cs-chips">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
    </section>

    ${d.code ? `
    <section class="cs-block">
      <h3 class="cs-h mono">05 · The pattern in code</h3>
      <div class="code">
        <div class="code-bar mono"><span class="dots"><i></i><i></i><i></i></span><span>${esc(d.code.file)}</span><button type="button" class="code-copy mono" data-cursor="Copy">Copy</button></div>
        <pre data-lenis-prevent><code>${highlight(d.code.src)}</code></pre>
      </div>
      <p class="cs-note mono">Illustrative and sanitized: the same pattern I used, not client code.</p>
    </section>` : ''}

    <section class="cs-block cs-result">
      <h3 class="cs-h mono">06 · Result</h3>
      <p>${esc(p.result)}</p>
    </section>

    ${d.reflection ? `
    <section class="cs-block">
      <h3 class="cs-h mono">07 · What I'd do differently</h3>
      <p class="cs-lead">${esc(d.reflection)}</p>
    </section>` : ''}

    <nav class="cs-nav" aria-label="More case studies">
      <button type="button" data-go="${prev}" data-cursor="Prev"><span class="mono">← Previous</span><b>${esc(projects[prev].title)}</b></button>
      <button type="button" data-go="${next}" data-cursor="Next"><span class="mono">Next →</span><b>${esc(projects[next].title)}</b></button>
    </nav>`;

  const copy = root.querySelector('.code-copy');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(d.code.src); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Select & copy'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1600);
  });
  root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => openCase(+b.dataset.go)));

  const scroller = root.querySelector('.cs-scroll');
  scroller.scrollTop = 0;
  if (!app.reduce) {
    gsap.from(root.querySelectorAll('.cs-hero > *, .cs-block'), { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', delay: 0.15 });
  }
}

export function openCase(i) {
  if (!root) return;
  const wasOpen = current !== -1;
  current = i;
  render(i);
  history.replaceState(null, '', `#case-${i + 1}`);
  if (wasOpen) return;
  root.hidden = false;
  lockScroll('case');
  release = trapFocus(root);
  root.querySelector('.cs-close').focus({ preventScroll: true });
  if (!app.reduce) {
    gsap.fromTo(root, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: 'expo.inOut' });
  }
}

export function closeCase() {
  if (current === -1) return;
  current = -1;
  history.replaceState(null, '', location.pathname + location.search);
  const done = () => { root.hidden = true; unlockScroll('case'); release?.(); };
  if (app.reduce) done();
  else gsap.to(root, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut', onComplete: done });
}

export function initCaseStudies() {
  root = document.getElementById('caseStudy');
  if (!root) return;
  root.querySelector('.cs-close').addEventListener('click', closeCase);
  document.addEventListener('keydown', (e) => {
    if (current === -1) return;
    if (e.key === 'Escape') closeCase();
    if (e.key === 'ArrowRight' && !e.target.closest('pre')) openCase((current + 1) % projects.length);
    if (e.key === 'ArrowLeft' && !e.target.closest('pre')) openCase((current - 1 + projects.length) % projects.length);
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-case]');
    if (t) { e.preventDefault(); openCase(+t.dataset.case); }
  });
  const m = location.hash.match(/^#case-(\d+)$/);
  if (m && projects[m[1] - 1]) setTimeout(() => openCase(m[1] - 1), 600);
}
