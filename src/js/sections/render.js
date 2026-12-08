import * as C from '../../data/content.js';

/* Content is authored by the site owner (content.js), and some strings use
   <b> for emphasis on purpose, so it is inserted as HTML. Plain fields that
   should never carry markup go through esc(). */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');

const ICONS = {
  code: '<path d="M15 14l-8 8 8 8M29 14l8 8-8 8M25 10l-6 24"/>',
  arch: '<rect x="6" y="8" width="12" height="9" rx="2"/><rect x="26" y="8" width="12" height="9" rx="2"/><rect x="16" y="28" width="12" height="9" rx="2"/><path d="M12 17v5h20v-5M22 22v6"/>',
  chat: '<path d="M8 12h20a4 4 0 014 4v8a4 4 0 01-4 4H18l-6 5v-5H8a4 4 0 01-4-4v-8a4 4 0 014-4z"/><path d="M34 18h2a4 4 0 014 4v6a4 4 0 01-4 4h-2v4l-5-4"/>',
  person: '<circle cx="20" cy="14" r="6"/><path d="M8 34c1.5-7 6.5-10 12-10s10.5 3 12 10"/>',
  screen: '<rect x="7" y="9" width="26" height="17" rx="2"/><path d="M14 33h12M20 26v7M13 15l3 3-3 3M19 21h7"/>',
  team: '<circle cx="13" cy="15" r="5"/><circle cx="27" cy="15" r="5"/><path d="M4 33c1-6 4.5-9 9-9 2.2 0 4.2.7 5.7 2M36 33c-1-6-4.5-9-9-9-4.5 0-8 3-9 9"/>',
};
const icon = (k, vb = 44) => `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true">${ICONS[k]}</svg>`;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';

const counter = (f) => f.text
  ? `<b class="num">${esc(f.text)}</b>`
  : `<b class="num" data-count="${f.value}" data-dec="${f.decimals || 0}" data-prefix="${esc(f.prefix || '')}" data-suffix="${esc(f.suffix || '')}">${esc(f.prefix || '')}${f.value}${esc(f.suffix || '')}</b>`;

export function renderAll() {
  const P = C.profile;

  // hero copy + facts are applied per hiring mode (features/mode.js)


  // marquee (doubled for a seamless loop)
  const mq = C.marquee.map((m, i) => `<span class="${i % 3 === 0 ? 'hl' : ''}">${esc(m)}</span><i class="star">✦</i>`).join('');
  const rev = [...C.marquee].reverse().map((m, i) => `<span class="${i % 4 === 1 ? 'hl serif' : 'outline'}">${esc(m)}</span><i class="star">✦</i>`).join('');
  $('mq1').innerHTML = `<div class="mq-set">${mq}</div><div class="mq-set">${mq}</div>`;
  $('mq2').innerHTML = `<div class="mq-set">${rev}</div><div class="mq-set">${rev}</div>`;

  // manifesto — every word wrapped so it can light up on scroll
  $('manifesto').innerHTML = C.manifesto.split(' ').map((w) => {
    const key = /Salesforce|Apex|LWC|agent|architecture|enterprise|click/i.test(w);
    return `<span class="w${key ? ' key' : ''}">${esc(w)}</span>`;
  }).join(' ');

  $('modes').innerHTML = C.modes.map((m, i) => `
    <article class="mode spot" data-tilt="5">
      <div class="mode-top"><span class="mono">${pad(i + 1)}</span>${icon(m.icon)}</div>
      <h3>${esc(m.title)}</h3>
      <p>${esc(m.text)}</p>
      <p class="mode-proof mono">${esc(m.proof)}</p>
    </article>`).join('');

  // results — ring gauges
  const R = 52;
  const CIRC = 2 * Math.PI * R;
  $('resultsGrid').innerHTML = C.results.map((r) => `
    <article class="res spot${r.up ? ' up' : ''}">
      <div class="ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle class="ring-bg" cx="60" cy="60" r="${R}"/>
          <circle class="ring-fg" cx="60" cy="60" r="${R}" style="stroke-dasharray:${CIRC};stroke-dashoffset:${CIRC}" data-ring="${(r.pct / 100) * CIRC}" data-circ="${CIRC}"/>
        </svg>
        ${counter(r)}
      </div>
      <h3>${esc(r.title)}</h3>
      <p class="mono">${esc(r.how)}</p>
    </article>`).join('');

  // projects
  $('workTotal').textContent = pad(C.projects.length);
  $('hTrack').innerHTML = C.projects.map((p, i) => `
    <article class="case spot${p.agent ? ' agent' : ''}" data-tilt="3" data-cursor="${p.agent ? 'AI' : 'Case'}">
      <div class="case-glow" aria-hidden="true"></div>
      <span class="case-index" aria-hidden="true">${pad(i + 1)}</span>
      <header class="case-top">
        <div>
          <p class="case-ctx mono">${esc(p.ctx)}</p>
          <h3>${esc(p.title)}</h3>
        </div>
        <div class="case-metric"><b>${esc(p.metric)}</b><span>${esc(p.metricLabel)}</span></div>
      </header>
      <ol class="flow" aria-label="Solution flow">
        ${p.flow.map(([t, s], k) => {
          const hi = t.startsWith('*');
          return `${k ? '<li class="flow-ar" aria-hidden="true"><i></i></li>' : ''}<li class="flow-st${hi ? ' hi' : ''}"><b>${esc(hi ? t.slice(1) : t)}</b><small>${esc(s)}</small></li>`;
        }).join('')}
      </ol>
      <div class="case-cols">
        <div><h4 class="mono">Problem</h4><p>${esc(p.problem)}</p></div>
        <div><h4 class="mono">What I built</h4><p>${esc(p.built)}</p></div>
        <div><h4 class="mono">Result</h4><p>${esc(p.result)}</p></div>
      </div>
      <div class="case-foot">
        <div class="chips">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        <button type="button" class="case-open" data-case="${i}" data-cursor="Read"><span>Read the case study</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6l6 6-6 6"/></svg></button>
      </div>
    </article>`).join('');

  // customers
  $('proofs').innerHTML = C.customers.proofs.map((p) => `<div class="proof">${counter(p)}<span>${esc(p.label)}</span></div>`).join('');
  $('lifecycle').innerHTML = C.customers.lifecycle.map((s, i) => `
    <li class="lc-step">
      <span class="lc-dot mono" aria-hidden="true">${pad(i + 1)}</span>
      <h4>${esc(s.title)}</h4>
      <p>${esc(s.text)}</p>
      <p class="lc-out mono">→ ${esc(s.out)}</p>
    </li>`).join('');
  $('people').innerHTML = C.customers.people.map((p) => `
    <div class="person spot">${icon(p.icon, 40)}<div><h4>${esc(p.title)}</h4><p>${esc(p.text)}</p></div></div>`).join('');
  $('tough').innerHTML = C.customers.tough.map((t, i) => `
    <li><span class="mono">${pad(i + 1)}</span><div><h4>${esc(t.title)}</h4><p>${t.text}</p></div></li>`).join('');

  // experience
  const tl = $('timeline');
  tl.insertAdjacentHTML('beforeend', C.experience.map((r) => `
    <article class="role${r.current ? ' now' : ''}">
      <div class="role-when mono">
        <b>${esc(r.from)}</b><span>→ ${esc(r.to)}</span>${r.mode ? `<em>${esc(r.mode)}</em>` : ''}
      </div>
      <span class="role-node" aria-hidden="true"></span>
      <div class="role-card spot">
        ${r.current ? '<span class="badge mono"><span class="pulse"></span>Current role</span>' : ''}
        <h3>${esc(r.title)}</h3>
        <p class="role-org">${esc(r.org)} <span>· ${esc(r.place)}</span></p>
        ${r.groups.map(([g, items]) => `${g ? `<h4 class="mono">${esc(g)}</h4>` : ''}<ul>${items.map((li) => `<li>${li}</li>`).join('')}</ul>`).join('')}
        <div class="chips">${r.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      </div>
    </article>`).join(''));

  // toolkit
  $('iso').innerHTML = C.toolkit.map((l, i) => `<div class="plate${l.accent ? ` ${l.accent}` : ''}" style="--i:${C.toolkit.length - 1 - i}" data-plate="${i}"><span>${esc(l.title)}</span></div>`).join('');
  $('layers').innerHTML = C.toolkit.map((l, i) => `
    <div class="layer${l.accent ? ` ${l.accent}` : ''}" data-layer="${i}" tabindex="0">
      <span class="layer-n mono">L${i + 1}</span>
      <div class="layer-h"><h3>${esc(l.title)}</h3><small>${esc(l.sub)}</small></div>
      <p>${l.items.map((x) => `<span>${esc(x)}</span>`).join('')}</p>
    </div>`).join('');
  $('clouds').innerHTML = C.clouds.map(([t, s]) => `<div class="cloud spot"><b>${esc(t)}</b><span>${esc(s)}</span></div>`).join('');

  // certifications
  document.querySelectorAll('[data-cert-total]').forEach((el) => { el.textContent = C.certifications.length; });
  $('certGrid').innerHTML = C.certifications.map((c, i) => `
    <article class="cert${c.ai ? ' ai' : ''}" data-tilt="12" data-cursor="Verified">
      <div class="cert-holo" aria-hidden="true"></div>
      <div class="cert-top mono"><span>${esc(c.track)}</span><span>${pad(i + 1)}</span></div>
      <div class="cert-seal" aria-hidden="true">
        <svg viewBox="0 0 64 64"><path class="seal-o" d="M32 4l7 5.5 8.8-1 3.2 8.3 7.5 5-2.4 8.7 2.4 8.7-7.5 5-3.2 8.3-8.8-1L32 60l-7-5.5-8.8 1-3.2-8.3-7.5-5 2.4-8.7L5.5 22.8l7.5-5L16.2 9.5l8.8 1z"/><path class="seal-c" d="M22 33l7 7 14-15"/></svg>
        <b class="mono">${esc(c.code)}</b>
      </div>
      <h3>${esc(c.name)}</h3>
      ${c.note ? `<p class="mono">${esc(c.note)}</p>` : '<p class="mono">Salesforce certified</p>'}
    </article>`).join('');
  $('ranger').innerHTML = `
    <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M5 34l16-26 16 26z"/><path d="M15 34l6-10 6 10M21 8v-4l6 2-6 2"/></svg>
    <div><b>${esc(C.ranger.title)}</b><p>${esc(C.ranger.text)}</p></div>`;

  // recognition + education
  $('awards').innerHTML = C.awards.map((a) => `
    <div class="award spot"><p class="mono">${esc(a.by)}</p><h3>${esc(a.title)}</h3><span>${esc(a.text)}</span></div>`).join('');
  $('edu').innerHTML = C.education.map((e) => `
    <div class="edu-item spot"><p class="mono">${esc(e.yr)}</p><h3>${esc(e.title)}</h3><span>${esc(e.text)}</span></div>`).join('');

  // next
  $('nextLede').textContent = C.heading.lede;
  $('path').innerHTML = `
    <div class="path-line" aria-hidden="true"><i id="pathFill"></i></div>
    ${C.heading.focus.map(([t, s], i) => `
      <div class="path-step"><span class="path-dot" aria-hidden="true"></span><span class="mono">${pad(i + 1)}</span><h3>${esc(t)}</h3><p>${esc(s)}</p></div>`).join('')}
    <div class="path-goal"><span class="mono">Goal</span><b>Salesforce Application Architect</b></div>`;

  // contact
  const mail = $('mail');
  mail.href = `mailto:${P.email}`;
  mail.innerHTML = P.email.split('').map((ch) => `<span>${esc(ch)}</span>`).join('');
  $('copyMail').dataset.email = P.email;
  $('contactLinks').innerHTML = [
    ['LinkedIn', 'Connect', P.linkedin, true],
    ['Call', P.phone, P.phoneHref, false],
    ['Resume', 'PDF', C.modeCopy.technical.resume, true],
  ].map(([t, s, h, blank]) => `
    <a href="${esc(h)}" ${blank ? 'target="_blank" rel="noopener"' : ''} ${t === 'Resume' ? 'data-resume' : ''} data-magnetic=".25" data-cursor="Open">
      <span class="cl-t">${esc(t)}</span><span class="cl-s">${esc(s)}</span>${arrow}
    </a>`).join('');
  $('footLoc').textContent = `${P.location} · ${P.openTo}`;
  $('yr').textContent = new Date().getFullYear();
}

/** Hero facts for the active hiring mode. */
export function renderFacts(list) {
  $('heroFacts').innerHTML = list.map((f) => `
    <div class="fact"><dt>${esc(f.label)}</dt><dd>${counter({ ...f, value: f.certCount ? C.certifications.length : f.value })}</dd></div>`).join('');
}

/** Verifiable proof + testimonials. Anything unset in content.js stays hidden. */
export function renderProof() {
  const L = C.links;
  const items = [
    L.demoVideo && ['Watch', 'A 90-second agent demo', 'Agentforce agent built in a dev org, start to finish.', L.demoVideo, 'play'],
    L.certVerify && ['Verify', `${C.certifications.length} certifications`, 'Check every credential on Salesforce’s official verification page.', L.certVerify, 'check'],
    L.trailhead && ['Explore', 'Trailhead profile', 'Ranks, superbadges and badges, live from Trailhead.', L.trailhead, 'mountain'],
    L.github && ['Read', 'Code on GitHub', 'Public Apex and LWC samples: frameworks and patterns I use.', L.github, 'code'],
  ].filter(Boolean);
  const ICON = {
    play: '<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/>',
    check: '<path d="M12 2l3 2.2 3.7-.3 1.1 3.5 3 2.1-1.2 3.5 1.2 3.5-3 2.1-1.1 3.5-3.7-.3L12 24l-3-2.2-3.7.3-1.1-3.5-3-2.1 1.2-3.5L1.2 9.5l3-2.1 1.1-3.5 3.7.3z" transform="scale(.9) translate(1.3 0)"/><path d="M8 12.5l2.6 2.5L16 9.5"/>',
    mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/>',
    code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
  };
  const T = C.testimonials;
  const sec = $('proof');
  if (!items.length && !T.length) { sec.hidden = true; return; }
  $('proofCards').innerHTML = items.map(([verb, title, text, href, ic]) => `
    <a class="proof-card spot" href="${esc(href)}" target="_blank" rel="noopener" data-cursor="${esc(verb)}">
      <svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg>
      <span class="mono">${esc(verb)} ↗</span><b>${esc(title)}</b><p>${esc(text)}</p>
    </a>`).join('');
  $('quotes').innerHTML = T.map((t) => `
    <figure class="quote spot"><blockquote>“${esc(t.quote)}”</blockquote><figcaption><b>${esc(t.name)}</b><span>${esc(t.role)}</span></figcaption></figure>`).join('');
}
