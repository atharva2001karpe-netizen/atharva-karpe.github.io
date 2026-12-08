import gsap from 'gsap';

/**
 * Counter + name reveal, then the curtain lifts. Resolves when the page
 * should start its intro. Skipped on repeat visits within the session.
 */
export function runPreloader({ reduce }) {
  const el = document.getElementById('preloader');
  const seen = document.documentElement.classList.contains('seen');
  document.getElementById('plYear').textContent = new Date().getFullYear();

  if (!el || reduce || seen) {
    el?.remove();
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const count = document.getElementById('plCount');
    const bar = document.getElementById('plBar');
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const progress = { v: 0 };

    const tl = gsap.timeline();
    tl.from('.pl-word', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.12 }, 0.1)
      .from('.pl-kicker, .pl-foot', { opacity: 0, y: 12, duration: 0.8, ease: 'power3.out' }, 0.3)
      .to(progress, {
        v: 100, duration: 1.7, ease: 'power2.inOut',
        onUpdate() {
          const v = Math.round(progress.v);
          count.textContent = String(v).padStart(3, '0');
          bar.style.transform = `scaleX(${progress.v / 100})`;
        },
      }, 0.15);

    Promise.all([fonts, new Promise((r) => tl.eventCallback('onComplete', r))]).then(() => {
      try { sessionStorage.setItem('ak-seen', '1'); } catch (e) { /* private mode */ }
      const out = gsap.timeline({ onComplete: () => el.remove() });
      out.to('.pl-word', { yPercent: -110, duration: 0.8, ease: 'expo.in', stagger: 0.06 })
        .to('.pl-kicker, .pl-foot, .pl-bar', { opacity: 0, duration: 0.4 }, 0)
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 0.45)
        .add(resolve, 0.85);
    });
  });
}
