import { esc } from '../core/app.js';

/* Tiny syntax highlighter for Apex / JS snippets: one pass, one regex,
   so tokens never get re-highlighted inside each other. */
const KEYWORDS = 'public|private|protected|global|static|final|class|interface|implements|extends|new|return|if|else|for|while|throw|try|catch|void|with|sharing|without|trigger|on|after|before|insert|update|delete|as|user|import|from|export|default|async|await|const|let|this|null|true|false|continue|break';
const SOQL = 'SELECT|FROM|WHERE|AND|OR|IN|WITH|USER_MODE|ORDER|BY|LIMIT';
const RE = new RegExp(
  [
    '(\\/\\/[^\\n]*)',                       // 1 comment
    "('(?:\\\\.|[^'\\\\])*')",               // 2 single-quoted string
    '(`(?:\\\\.|[^`\\\\])*`)',               // 3 template string
    '(@\\w+)',                               // 4 annotation
    `\\b(${SOQL})\\b`,                       // 5 SOQL keyword (upper case)
    `\\b(${KEYWORDS})\\b`,                   // 6 keyword
    '\\b([A-Z][A-Za-z0-9_]*)\\b',            // 7 type
    '\\b(\\d+(?:\\.\\d+)?)\\b',              // 8 number
  ].join('|'),
  'g',
);

export function highlight(src) {
  let out = '';
  let last = 0;
  src.replace(RE, (m, com, s1, s2, ann, soql, kw, type, num, idx) => {
    out += esc(src.slice(last, idx));
    const cls = com ? 'c' : s1 || s2 ? 's' : ann ? 'a' : soql ? 'q' : kw ? 'k' : type ? 't' : 'n';
    out += `<span class="tk-${cls}">${esc(m)}</span>`;
    last = idx + m.length;
    return m;
  });
  return out + esc(src.slice(last));
}
