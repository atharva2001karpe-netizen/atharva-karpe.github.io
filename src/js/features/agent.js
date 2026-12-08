import gsap from 'gsap';
import * as C from '../../data/content.js';
import { app, esc, lockScroll, unlockScroll, trapFocus } from '../core/app.js';
import { openCase } from './case-study.js';

/* "Ask my agent": an Agentforce-style assistant that answers ONLY from the
   portfolio data (no external AI, no invented facts). Each reply shows the
   Topic → Action → records trace, the way a real agent plans. */

const STOP = new Set('a an the is are was were be been do does did has have had he his him i me my you your of in on at to for with and or about any what which who how when where why can could would should tell show give list some much many there this that it its from by as into than then ever please'.split(' '));
const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9.+#/ ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

// Synonyms widen recall without pretending to understand everything.
const SYN = {
  healthcare: ['health', 'hl7', 'fhir', 'patient', 'care', 'ehr', 'clinical', 'lab'],
  health: ['healthcare', 'hl7', 'fhir', 'patient', 'care'],
  banking: ['bank', 'financial', 'lending', 'loan', 'kyc', 'credit', 'fca', 'lender', 'broker'],
  finance: ['banking', 'financial', 'lending', 'kyc', 'credit'],
  ai: ['agentforce', 'agent', 'agents', 'prompt', 'einstein', 'bot'],
  agentforce: ['agent', 'agents', 'ai', 'prompt'],
  integration: ['rest', 'api', 'callout', 'events', 'cdc', 'named', 'oauth', 'canvas', 'hl7', 'fhir', 'sync'],
  integrations: ['integration', 'rest', 'api', 'callout', 'events'],
  frontend: ['lwc', 'lightning', 'components', 'experience', 'portal'],
  lwc: ['lightning', 'components', 'web'],
  service: ['omni-channel', 'entitlements', 'sla', 'case', 'complaint', 'knowledge'],
  portal: ['experience', 'community', 'self-service', 'broker'],
  event: ['events', 'cdc', 'platform', 'change', 'capture', 'sync'],
};
const expand = (ts) => [...new Set(ts.flatMap((t) => [t, ...(SYN[t] || [])]))];

const projectText = C.projects.map((p, i) => [p.title, p.ctx, p.problem, p.built, p.result, p.stack.join(' '), (C.caseDetails[i]?.stakeholders || []).join(' ')].join(' ').toLowerCase());
const allSkills = C.toolkit.flatMap((l) => l.items.map((it) => ({ item: it, layer: l.title })));

function scoreProjects(q) {
  const ts = expand(tokens(q));
  return C.projects
    .map((p, i) => ({ i, p, score: ts.reduce((s, t) => s + (projectText[i].includes(t) ? (t.length > 3 ? 2 : 1) : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}
function findSkills(q) {
  const ts = tokens(q);
  return allSkills.filter((s) => ts.some((t) => t.length > 2 && s.item.toLowerCase().includes(t)));
}

const L = {
  resume: () => ({ label: 'Download resume', href: C.modeCopy[app.mode].resume, ext: true }),
  email: () => ({ label: 'Email Atharva', href: `mailto:${C.profile.email}` }),
  linkedin: () => ({ label: 'LinkedIn', href: C.profile.linkedin, ext: true }),
  section: (id, label) => ({ label, section: id }),
  cases: (i) => ({ label: `Open case study ${i + 1}`, caseIdx: i }),
};

/* Topics are checked in order; the first whose pattern matches handles it. */
const TOPICS = [
  {
    name: 'Greeting', action: 'introduce()', re: /^(hi|hey|hello|yo|hola|namaste|good (morning|evening|afternoon))\b/i,
    run: () => ({ text: `Hi! I'm Atharva's portfolio agent. I answer from his real experience: projects, skills, certifications, roles and availability. Try one of the suggestions below.`, n: 0 }),
  },
  {
    name: 'Hire_Pitch', action: 'summarizeFit(mode)', re: /(why (should|would) (we|i) hire|why hire|fit for|good fit|strength|stand out|unique|summar|elevator|pitch|tldr|tl;dr|overview|who is)/i,
    run: () => {
      const tech = app.mode === 'technical';
      return {
        text: tech
          ? `<b>Builder who can also design.</b> 4+ years of Apex, LWC and integrations (REST, Platform Events, CDC, HL7/FHIR) with measured results: <b>91% fewer SLA breaches</b>, <b>60% less manual processing</b>, <b>25% faster Apex</b>. Platform Developer II, ${C.certifications.length} certifications in total, and now building Agentforce agents at Salesforce.`
          : `<b>A consultant who can actually build.</b> He runs discovery workshops, maps processes to Salesforce, and proves the answer with a working demo: <b>50+ client demos at 4.9/5</b>, a <b>Customer Success Award</b> at Salesforce, and solutions that cut SLA breaches by 91% and manual work by up to 60%.`,
        links: [L.resume(), L.email()], n: 3,
      };
    },
  },
  {
    name: 'Availability', action: 'getAvailability()', re: /(availab|notice|relocat|location|based|where.*(live|work)|remote|hybrid|onsite|open to|join|start|move to)/i,
    run: () => ({ text: `Based in <b>${esc(C.profile.location)}</b>, currently working hybrid. ${esc(C.profile.openTo)}. For notice period and start dates, it's best to ask him directly.`, links: [L.email(), L.linkedin()], n: 1 }),
  },
  {
    name: 'Contact', action: 'getContactChannels()', re: /(contact|email|e-mail|reach|call|phone|number|linkedin|connect|message him|get in touch)/i,
    run: () => ({ text: `Email is fastest: <b>${esc(C.profile.email)}</b>. He usually replies within a day. You can also call ${esc(C.profile.phone)} or connect on LinkedIn.`, links: [L.email(), L.linkedin(), L.resume()], n: 3 }),
  },
  {
    name: 'Salary', action: 'escalateToHuman()', re: /(salary|ctc|compensation|pay|package|expected|lpa|lakh)/i,
    run: () => ({ text: `That's one for Atharva himself. I only answer from his portfolio, and compensation isn't in it. Drop him an email and he'll get back within a day.`, links: [L.email()], n: 0, escalated: true }),
  },
  {
    name: 'Certifications', action: 'queryCertifications()', re: /(cert|credential|certified|trailhead|ranger|superbadge|pd ?ii|pd ?2|pd ?i\b|admin|exam)/i,
    run: () => ({
      text: `<b>${C.certifications.length} Salesforce certifications:</b><ul>${C.certifications.map((c) => `<li>${esc(c.name)} <span class="muted">· ${esc(c.track)}</span></li>`).join('')}</ul>Plus <b>${esc(C.ranger.title)}</b> with superbadges in Apex, LWC, Process Automation and Integration.`,
      links: [L.section('certifications', 'See certifications')].concat(C.links.certVerify ? [{ label: 'Verify credentials', href: C.links.certVerify, ext: true }] : []),
      n: C.certifications.length,
    }),
  },
  {
    name: 'Education', action: 'getEducation()', re: /(educat|degree|college|universit|graduat|b\.?e\b|engineering degree|codevita|study|studied)/i,
    run: () => ({ text: `<ul>${C.education.map((e) => `<li><b>${esc(e.title)}</b>: ${esc(e.text)} <span class="muted">(${esc(e.yr)})</span></li>`).join('')}</ul>`, links: [L.section('recognition', 'See education')], n: C.education.length }),
  },
  {
    name: 'Recognition', action: 'getAwards()', re: /(award|recogni|csat|feedback|achievement|praise)/i,
    run: () => ({ text: `<ul>${C.awards.map((a) => `<li><b>${esc(a.title)}</b> <span class="muted">· ${esc(a.by)}</span></li>`).join('')}</ul>`, links: [L.section('recognition', 'See recognition')], n: C.awards.length }),
  },
  {
    name: 'Experience', action: 'getRoles()', re: /(experience|years|career|roles?\b|jobs?\b|current|hexaview|employ|worked|working at|background|timeline)/i,
    run: () => ({
      text: `<b>4+ years on Salesforce</b>, across four roles:<ul>${C.experience.map((r) => `<li><b>${esc(r.title)}</b>, ${esc(r.org)} <span class="muted">(${esc(r.from)} to ${esc(r.to)})</span></li>`).join('')}</ul>He went from production support to solution design and is now customer-facing at Salesforce.`,
      links: [L.section('experience', 'See full experience')], n: C.experience.length,
    }),
  },
  {
    name: 'Techno_Functional', action: 'describeCustomerWork()', re: /(functional|consult|client.?facing|customer.?facing|stakeholder|workshop|discovery|requirement|business analys|pre.?sales|solution engineer|demo)/i,
    run: () => ({
      text: `Yes, this is half his job. He leads <b>discovery workshops</b> and <b>requirement gathering</b>, runs fit-gap analysis, builds the <b>demo or POC</b> himself and guides adoption. Track record: <b>50+ client demos at 4.9/5</b> and a <b>Customer Success Award</b>. He works with business owners, customer IT and architects, and the Salesforce account team.`,
      links: [L.section('customers', 'How he runs an engagement')], n: 5,
    }),
  },
  {
    name: 'Mentoring', action: 'getLeadership()', re: /(lead|mentor|team|manage|junior|leadership)/i,
    run: () => ({ text: `He mentored <b>5 junior developers</b> on code quality and design patterns, which lifted sprint velocity by 15%. He also leads discovery sessions and client demos, and coordinates with Salesforce AEs, SEs and Technical Architects on escalations.`, links: [L.section('experience', 'See experience')], n: 2 }),
  },
];

function answer(q) {
  const t0 = performance.now();
  let topic = TOPICS.find((tp) => tp.re.test(q));
  // Generic topics yield to a strong project match ("integration experience?").
  if (topic && ['Experience', 'Mentoring', 'Techno_Functional'].includes(topic.name) && (scoreProjects(q)[0]?.score || 0) >= 4) topic = null;
  let res;
  let name;
  let action;

  if (topic) {
    res = topic.run(q);
    name = topic.name;
    action = topic.action;
  } else {
    const hits = scoreProjects(q);
    const skills = findSkills(q);
    if (hits.length && hits[0].score >= 2) {
      const top = hits.slice(0, 2);
      name = 'Project_Search';
      action = `searchProjects(query: "${q.slice(0, 32)}")`;
      res = {
        text: `${top.length > 1 ? 'Two projects match' : 'Closest match'}:<ul>${top.map(({ p }) => `<li><b>${esc(p.title)}</b>: ${esc(p.metric)} ${esc(p.metricLabel)}. <span class="muted">${esc(p.stack.slice(0, 4).join(', '))}</span></li>`).join('')}</ul>`,
        links: top.map(({ i }) => L.cases(i)), n: top.length,
      };
    } else if (skills.length) {
      const uniq = [...new Map(skills.map((s) => [s.item, s])).values()].slice(0, 5);
      name = 'Skill_Lookup';
      action = `lookupSkill(terms: ${uniq.length})`;
      res = {
        text: `Yes, that's in his toolkit:<ul>${uniq.map((s) => `<li><b>${esc(s.item)}</b> <span class="muted">· ${esc(s.layer)}</span></li>`).join('')}</ul>`,
        links: [L.section('toolkit', 'See the full toolkit')], n: uniq.length,
      };
    } else {
      name = 'Fallback';
      action = 'escalateToHuman()';
      res = {
        text: `I only answer from Atharva's portfolio, and I couldn't find that there. Try asking about <b>projects</b> (e.g. "healthcare integrations"), <b>skills</b>, <b>certifications</b>, <b>customer work</b> or <b>availability</b>, or ask him directly.`,
        links: [L.email()], n: 0, escalated: true,
      };
    }
  }
  return { ...res, trace: { topic: name, action, ms: Math.max(1, Math.round(performance.now() - t0)) } };
}

/* ------------------------------------------------------------------ UI */
let root;
let log;
let input;
let open = false;
let release = null;

const SUGGEST = {
  technical: ['Why should we hire him?', 'Integration experience?', 'Has he built Agentforce agents?', 'Certifications?', 'LWC work?'],
  functional: ['Why should we hire him?', 'Is he client-facing?', 'Healthcare projects?', 'How does he run discovery?', 'Where is he based?'],
};

function bubble(html, who) {
  const el = document.createElement('div');
  el.className = `ag-msg ${who}`;
  el.innerHTML = html;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function renderReply(r) {
  const trace = `
    <details class="ag-trace mono"${r.escalated ? '' : ' open'}>
      <summary>Reasoning trace</summary>
      <ol>
        <li><span>Topic</span><b>${esc(r.trace.topic)}</b></li>
        <li><span>Action</span><b>${esc(r.trace.action)}</b></li>
        <li><span>Result</span><b>${r.n} record${r.n === 1 ? '' : 's'} · ${r.trace.ms}ms · grounded in portfolio data</b></li>
      </ol>
    </details>`;
  const links = (r.links || []).map((l) => {
    if (l.caseIdx !== undefined) return `<button type="button" class="ag-link" data-case-open="${l.caseIdx}">${esc(l.label)} →</button>`;
    if (l.section) return `<button type="button" class="ag-link" data-section="${l.section}">${esc(l.label)} →</button>`;
    return `<a class="ag-link" href="${esc(l.href)}"${l.ext ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)} ↗</a>`;
  }).join('');
  return `${trace}<div class="ag-text">${r.text}</div>${links ? `<div class="ag-links">${links}</div>` : ''}`;
}

function ask(q) {
  q = q.trim();
  if (!q) return;
  bubble(esc(q), 'user');
  input.value = '';
  const thinking = bubble('<span class="ag-dots"><i></i><i></i><i></i></span><span class="mono ag-plan">Planning…</span>', 'agent thinking');
  const r = answer(q);
  const plan = thinking.querySelector('.ag-plan');
  setTimeout(() => { plan.textContent = `Topic → ${r.trace.topic}`; }, 350);
  setTimeout(() => { plan.textContent = `Action → ${r.trace.action}`; }, 750);
  setTimeout(() => {
    thinking.className = 'ag-msg agent';
    thinking.innerHTML = renderReply(r);
    if (!app.reduce) gsap.from(thinking.children, { y: 8, opacity: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out' });
    log.scrollTop = log.scrollHeight;
  }, app.reduce ? 0 : 1150);
}

function renderSuggestions() {
  const box = root.querySelector('.ag-suggest');
  box.innerHTML = SUGGEST[app.mode].map((s) => `<button type="button">${esc(s)}</button>`).join('');
}

export function toggleAgent(force) {
  open = force ?? !open;
  root.classList.toggle('is-open', open);
  root.querySelector('.ag-panel').setAttribute('aria-hidden', String(!open));
  document.getElementById('agentLauncher').setAttribute('aria-expanded', String(open));
  if (open) {
    if (window.innerWidth < 640) lockScroll('agent');
    release = trapFocus(root.querySelector('.ag-panel'));
    renderSuggestions();
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  } else {
    unlockScroll('agent');
    release?.();
  }
}

export function initAgent() {
  root = document.getElementById('agent');
  if (!root) return;
  log = root.querySelector('.ag-log');
  input = root.querySelector('.ag-input');
  document.getElementById('agentLauncher').addEventListener('click', () => toggleAgent());
  root.querySelector('.ag-close').addEventListener('click', () => toggleAgent(false));
  root.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  root.querySelector('.ag-suggest').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  log.addEventListener('click', (e) => {
    const c = e.target.closest('[data-case-open]');
    const s = e.target.closest('[data-section]');
    if (c) { if (window.innerWidth < 640) toggleAgent(false); openCase(+c.dataset.caseOpen); }
    if (s) {
      if (window.innerWidth < 640) toggleAgent(false);
      const el = document.getElementById(s.dataset.section);
      if (app.lenis) app.lenis.scrollTo(el, { offset: -20, duration: 1.4 }); else el.scrollIntoView({ behavior: 'smooth' });
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) toggleAgent(false); });
  document.addEventListener('mode:change', () => { if (open) renderSuggestions(); });
  bubble(`Hi, I'm <b>Atharva's agent</b>. Ask me anything about his work and I'll answer from his portfolio, showing my reasoning the way an Agentforce agent plans.`, 'agent');
}
