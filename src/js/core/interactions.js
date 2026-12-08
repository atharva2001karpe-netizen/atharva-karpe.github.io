import gsap from 'gsap';

const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Elements with [data-magnetic] lean toward the cursor and spring back. */
export function initMagnetic() {
  if (!fine()) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.35;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .35)' });
    });
  });
}

/** .spot elements get --mx/--my custom props for cursor-following light. */
export function initSpotlights() {
  if (!fine()) return;
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.('.spot');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

/** [data-tilt] elements rotate in 3D toward the cursor. */
export function initTilt() {
  if (!fine()) return;
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = parseFloat(el.dataset.tilt) || 8;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--px', px.toFixed(3));
      el.style.setProperty('--py', py.toFixed(3));
      gsap.to(el, { rotateY: (px - 0.5) * max * 2, rotateX: -(py - 0.5) * max * 2, duration: 0.6, ease: 'power3', transformPerspective: 900 });
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { rotateX: 0, rotateY: 0, duration: 1.1, ease: 'elastic.out(1, .4)' });
    });
  });
}

/** Text that decodes from random glyphs into the target phrase. */
export function scramble(el, text, duration = 900) {
  const glyphs = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const from = el.textContent;
  const len = Math.max(from.length, text.length);
  const queue = [];
  for (let i = 0; i < len; i++) {
    const start = Math.floor(Math.random() * 18);
    queue.push({ from: from[i] || '', to: text[i] || '', start, end: start + 12 + Math.floor(Math.random() * 18) });
  }
  let frame = 0;
  const frames = Math.round(duration / 16.7);
  cancelAnimationFrame(el._scr);
  const step = () => {
    let out = '';
    let done = 0;
    const f = (frame * 40) / frames;
    for (const q of queue) {
      if (f >= q.end) { done++; out += q.to; }
      else if (f >= q.start) out += `<span class="glyph">${glyphs[Math.floor(Math.random() * glyphs.length)]}</span>`;
      else out += q.from;
    }
    el.innerHTML = out;
    if (done < queue.length) { frame++; el._scr = requestAnimationFrame(step); }
  };
  step();
}

export function initRotator(reduce) {
  const el = document.querySelector('[data-rotator]');
  if (!el) return;
  let i = 0;
  let src = el.dataset.items;
  if (reduce) return;
  setInterval(() => {
    if (document.hidden) return;
    // Phrases can change with the hiring mode; restart when they do.
    if (el.dataset.items !== src) { src = el.dataset.items; i = 0; return; }
    const items = JSON.parse(src || '[]');
    if (!items.length) return;
    i = (i + 1) % items.length;
    scramble(el, items[i]);
  }, 3200);
}

/** Live clock in Indian Standard Time. */
export function initClock() {
  const short = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const full = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const update = () => {
    const now = new Date();
    document.querySelectorAll('[data-clock]').forEach((el) => { el.textContent = short.format(now); });
    document.querySelectorAll('[data-clock-full]').forEach((el) => { el.textContent = `${full.format(now)} IST`; });
  };
  update();
  setInterval(update, 1000);
}

let toastTimer;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

export function initMenu() {
  const btn = document.getElementById('menuBtn');
  const menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      gsap.fromTo(menu, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.9, ease: 'expo.inOut' });
      gsap.fromTo(menu.querySelectorAll('a'), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.8, ease: 'expo.out', delay: 0.25 });
    } else {
      gsap.to(menu, { clipPath: 'circle(0% at 100% 0%)', duration: 0.6, ease: 'expo.inOut', onComplete: () => { menu.hidden = true; } });
    }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('nav:go', () => { if (btn.getAttribute('aria-expanded') === 'true') set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') set(false); });
}
