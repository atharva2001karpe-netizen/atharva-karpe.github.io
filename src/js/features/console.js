import gsap from 'gsap';
import * as C from '../../data/content.js';
import { app, esc, lockScroll, unlockScroll, trapFocus } from '../core/app.js';
import { openCase } from './case-study.js';

/* A small, real SOQL interpreter over the portfolio data.
   Supports: SELECT fields | COUNT() | FIELDS(ALL) FROM Obj
             [WHERE a op b AND …] [ORDER BY f [ASC|DESC]] [LIMIT n]
   ops: = != < > <= >= LIKE  · plus commands: help, objects, describe X … */

const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
// "Apr 2026" → "2026-04" so dates sort correctly; "Present" stays null.
const isoMonth = (s) => {
  const m = String(s).match(/^(\w{3})\w*\s+(\d{4})$/);
  return m ? `${m[2]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, '0')}` : null;
};
const DB = {
  Project__c: C.projects.map((p, i) => ({
    Id: `a01${String(i + 1).padStart(3, '0')}`, Name: p.title, Context__c: p.ctx, Metric__c: p.metric,
    Impact__c: /%$/.test(p.metric) ? parseFloat(p.metric) : null, Stack__c: p.stack.join('; '), Is_AI__c: !!p.agent, Result__c: p.result,
  })),
  Certification__c: C.certifications.map((c, i) => ({ Id: `a02${String(i + 1).padStart(3, '0')}`, Name: c.name, Track__c: c.track, Code__c: c.code })),
  Role__c: C.experience.map((r, i) => ({ Id: `a03${String(i + 1).padStart(3, '0')}`, Title__c: r.title, Company__c: r.org, City__c: r.place, Start__c: isoMonth(r.from), End__c: isoMonth(r.to), Is_Current__c: !!r.current })),
  Result__c: C.results.map((r, i) => ({ Id: `a04${String(i + 1).padStart(3, '0')}`, Name: r.title, Value__c: r.value, Display__c: `${r.prefix}${r.value}${r.suffix}`, Direction__c: r.up ? 'Increase' : 'Reduction', How__c: r.how })),
  Skill__c: C.toolkit.flatMap((l) => l.items.map((it) => ({ Name: it, Layer__c: l.title }))).map((s, i) => ({ Id: `a05${String(i + 1).padStart(3, '0')}`, ...s })),
  Award__c: C.awards.map((a, i) => ({ Id: `a06${String(i + 1).padStart(3, '0')}`, Name: a.title, Awarded_By__c: a.by })),
  Contact: [{ Id: '003000001', Name: C.profile.name, Title: C.profile.role, Email: C.profile.email, MailingCity: C.profile.location, LinkedIn__c: C.profile.linkedin }],
};
const objKey = (name) => Object.keys(DB).find((k) => k.toLowerCase() === name.toLowerCase());
const fieldsOf = (obj) => Object.keys(DB[obj][0]);

class SoqlError extends Error {}

function parseValue(v) {
  v = v.trim();
  if (/^'.*'$/.test(v)) return v.slice(1, -1);
  if (/^(true|false)$/i.test(v)) return v.toLowerCase() === 'true';
  if (/^null$/i.test(v)) return null;
  if (!isNaN(v)) return parseFloat(v);
  throw new SoqlError(`Unexpected value: ${v}. Wrap text in single quotes.`);
}

function cond(obj, c) {
  const m = c.match(/^\s*(\w+)\s*(!=|<=|>=|=|<|>|\s+like\s+)\s*(.+?)\s*$/i);
  if (!m) throw new SoqlError(`Can't read condition: ${c.trim()}`);
  const f = fieldsOf(obj).find((x) => x.toLowerCase() === m[1].toLowerCase());
  if (!f) throw new SoqlError(`No such column '${m[1]}' on entity '${obj}'. Try: DESCRIBE ${obj}`);
  const op = m[2].trim().toUpperCase();
  const val = parseValue(m[3]);
  return (r) => {
    const a = r[f];
    switch (op) {
      case '=': return typeof a === 'string' && typeof val === 'string' ? a.toLowerCase() === val.toLowerCase() : a === val;
      case '!=': return a !== val;
      case '<': return a !== null && a < val;
      case '>': return a !== null && a > val;
      case '<=': return a !== null && a <= val;
      case '>=': return a !== null && a >= val;
      case 'LIKE': {
        const re = new RegExp(`^${String(val).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.')}$`, 'i');
        return re.test(String(a ?? ''));
      }
      default: return false;
    }
  };
}

export function runSoql(q) {
  const m = q.trim().replace(/;$/, '').match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
  if (!m) throw new SoqlError('Malformed query. Shape: SELECT Name FROM Project__c WHERE Impact__c > 50 ORDER BY Impact__c DESC LIMIT 3');
  const obj = objKey(m[2]);
  if (!obj) throw new SoqlError(`sObject type '${m[2]}' is not supported. Type OBJECTS to list them.`);
  let rows = DB[obj].slice();
  if (m[3]) {
    const preds = m[3].split(/\s+and\s+/i).map((c) => cond(obj, c));
    rows = rows.filter((r) => preds.every((p) => p(r)));
  }
  if (m[4]) {
    const f = fieldsOf(obj).find((x) => x.toLowerCase() === m[4].toLowerCase());
    if (!f) throw new SoqlError(`No such column '${m[4]}' on entity '${obj}'`);
    const dir = (m[5] || 'asc').toLowerCase() === 'desc' ? -1 : 1;
    rows.sort((a, b) => (a[f] === b[f] ? 0 : a[f] === null ? 1 : b[f] === null ? -1 : a[f] > b[f] ? dir : -dir));
  }
  if (m[6]) rows = rows.slice(0, +m[6]);

  const sel = m[1].trim();
  if (/^count\(\s*\)$/i.test(sel)) return { obj, count: rows.length };
  const cols = /^(\*|fields\(all\))$/i.test(sel)
    ? fieldsOf(obj)
    : sel.split(',').map((s) => {
      const f = fieldsOf(obj).find((x) => x.toLowerCase() === s.trim().toLowerCase());
      if (!f) throw new SoqlError(`No such column '${s.trim()}' on entity '${obj}'. Try: DESCRIBE ${obj}`);
      return f;
    });
  return { obj, cols, rows };
}

/* ------------------------------------------------------------------ UI */
let root;
let out;
let input;
let isOpen = false;
let release = null;
const history = [];
let hIdx = -1;

const EXAMPLES = [
  'SELECT Name, Metric__c FROM Project__c WHERE Impact__c > 30 ORDER BY Impact__c DESC',
  "SELECT Name, Track__c FROM Certification__c WHERE Track__c = 'AI'",
  "SELECT Name, Layer__c FROM Skill__c WHERE Name LIKE '%Apex%'",
  'SELECT Title__c, Company__c, Start__c FROM Role__c ORDER BY Start__c DESC',
  'SELECT COUNT() FROM Certification__c',
];

function print(html, cls = '') {
  const el = document.createElement('div');
  el.className = `con-line ${cls}`;
  el.innerHTML = html;
  out.appendChild(el);
  out.scrollTop = out.scrollHeight;
}

function table({ obj, cols, rows }) {
  if (!rows.length) return print('0 rows returned.', 'muted');
  const fmt = (v) => (v === null || v === undefined ? '<span class="muted">null</span>' : typeof v === 'boolean' ? `<span class="con-bool">${v}</span>` : esc(strip(v)));
  const clickable = obj === 'Project__c';
  print(`<div class="con-table" data-lenis-prevent><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => {
    const idx = clickable ? DB.Project__c.indexOf(r) : -1;
    return `<tr${idx > -1 ? ` data-open="${idx}" title="Open case study"` : ''}>${cols.map((c) => `<td>${fmt(r[c])}</td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>`);
  print(`${rows.length} row${rows.length === 1 ? '' : 's'} · ${obj}${clickable ? ' · click a row to open its case study' : ''}`, 'muted');
}

const HELP = `
<b>Query Atharva's career like an org.</b>
<span class="muted">Objects:</span> Project__c · Certification__c · Role__c · Result__c · Skill__c · Award__c · Contact
<span class="muted">Commands:</span>
  <b>OBJECTS</b>            list sObjects
  <b>DESCRIBE</b> Obj       list fields
  <b>EXAMPLES</b>           sample queries (click to run)
  <b>OPEN</b> n             open case study n
  <b>RESUME</b> · <b>HIRE</b>      you know what these do
  <b>CLEAR</b> · <b>EXIT</b>
<span class="muted">↑/↓ history · Esc closes · Tab completes object names</span>`;

function exec(raw) {
  const cmd = raw.trim();
  if (!cmd) return;
  history.unshift(cmd);
  hIdx = -1;
  print(`<span class="con-prompt">atharva@org:~$</span> ${esc(cmd)}`, 'echo');
  const [head, ...rest] = cmd.split(/\s+/);
  const word = head.toLowerCase();
  try {
    if (word === 'help' || word === '?') return print(HELP, 'pre');
    if (word === 'clear') { out.innerHTML = ''; return; }
    if (word === 'exit' || word === 'quit') return toggleConsole(false);
    if (word === 'objects') return print(Object.keys(DB).map((k) => `<b>${k}</b> <span class="muted">(${DB[k].length})</span>`).join('   '));
    if (word === 'describe' || word === 'desc') {
      const obj = objKey(rest[0] || '');
      if (!obj) throw new SoqlError('Usage: DESCRIBE Project__c');
      return print(`<b>${obj}</b>: ${fieldsOf(obj).map((f) => `<span class="con-field">${f}</span>`).join(' ')}`);
    }
    if (word === 'examples') return print(EXAMPLES.map((e) => `<button type="button" class="con-ex" data-run="${esc(e)}">${esc(e)}</button>`).join(''), 'pre');
    if (word === 'open') {
      const n = parseInt(rest[0], 10);
      if (!C.projects[n - 1]) throw new SoqlError(`Usage: OPEN 1-${C.projects.length}`);
      toggleConsole(false);
      return openCase(n - 1);
    }
    if (word === 'resume') { window.open(C.modeCopy[app.mode].resume, '_blank', 'noopener'); return print('Opening resume…', 'ok'); }
    if (word === 'hire' || (word === 'sudo' && /hire/i.test(rest.join(' ')))) {
      print('Permission granted. Composing an email to Atharva… ✦', 'ok');
      setTimeout(() => { location.href = `mailto:${C.profile.email}?subject=${encodeURIComponent("Let's talk about a role")}`; }, 600);
      return;
    }
    if (word === 'whoami') return print('A recruiter with excellent taste.', 'ok');
    if (word === 'select') {
      const t0 = performance.now();
      const res = runSoql(cmd);
      if ('count' in res) print(`<b>${res.count}</b>`, 'ok');
      else table(res);
      return print(`Query ran in ${Math.max(1, Math.round(performance.now() - t0))}ms · governor limits: 1 / 100 SOQL queries used`, 'muted');
    }
    throw new SoqlError(`Unknown command '${head}'. Type HELP.`);
  } catch (err) {
    print(`<span class="con-err">ERROR</span> ${esc(err instanceof SoqlError ? err.message : 'Something went wrong.')}`);
  }
}

export function toggleConsole(force) {
  isOpen = force ?? !isOpen;
  if (isOpen) {
    root.hidden = false;
    lockScroll('console');
    release = trapFocus(root);
    if (!app.reduce) gsap.fromTo(root.querySelector('.con-win'), { y: 30, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out' });
    setTimeout(() => input.focus(), 30);
  } else {
    root.hidden = true;
    unlockScroll('console');
    release?.();
  }
}

export function initConsole() {
  root = document.getElementById('console');
  if (!root) return;
  out = root.querySelector('.con-out');
  input = root.querySelector('.con-input');
  print('<b>Atharva Org</b> · SOQL console v1.0 · connected to <span class="con-field">portfolio__prod</span>');
  print('Type <b>HELP</b>, or <b>EXAMPLES</b> to see queries you can click.', 'muted');

  root.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); exec(input.value); input.value = ''; });
  root.querySelector('.con-close').addEventListener('click', () => toggleConsole(false));
  root.addEventListener('click', (e) => {
    if (e.target === root) toggleConsole(false);
    const ex = e.target.closest('[data-run]');
    if (ex) { exec(ex.dataset.run); input.focus(); }
    const row = e.target.closest('[data-open]');
    if (row) { toggleConsole(false); openCase(+row.dataset.open); }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.min(hIdx + 1, history.length - 1); input.value = history[hIdx]; }
    if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.max(hIdx - 1, -1); input.value = hIdx === -1 ? '' : history[hIdx]; }
    if (e.key === 'Tab') {
      const m = input.value.match(/(\w+)$/);
      const hit = m && Object.keys(DB).find((k) => k.toLowerCase().startsWith(m[1].toLowerCase()));
      if (hit) { e.preventDefault(); input.value = input.value.slice(0, -m[1].length) + hit; }
    }
  });
  document.addEventListener('keydown', (e) => {
    const typing = /input|textarea/i.test(e.target.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleConsole(); }
    else if (e.key === '/' && !typing && !isOpen) { e.preventDefault(); toggleConsole(true); }
    else if (e.key === 'Escape' && isOpen) toggleConsole(false);
  });
  document.querySelectorAll('[data-console]').forEach((b) => b.addEventListener('click', () => toggleConsole(true)));
}
