'use strict';
/* Utilitaires, coloration Rust, sauvegarde. Chargé en premier. */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// texte simple dont les segments `code` deviennent <code>
const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
// bloc de code écrit dans un template literal : retire le saut de ligne initial
const C = s => s.replace(/^\n/, '').replace(/\s+$/, '');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- Coloration syntaxique Rust ---------- */
const KW = 'as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while';
const TY = 'i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64|bool|char|str|String|Vec|Option|Result|Box|Rc|Arc|RefCell|Cell|Mutex|HashMap|Some|None|Ok|Err';
// groupes : 1 trou · 2 commentaire · 3 chaîne / caractère · 4 lifetime, attribut, macro · 5 nombre · 6 mot-clé · 7 type · 8 appel
const HL_RE = new RegExp(
  '(___)' +
  '|(\\/\\/[^\\n]*|#(?!!?\\[)[^\\n]*)' +
  '|("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)\')' +
  '|(\'[A-Za-z_]\\w*|#!?\\[[^\\]\\n]*\\]|\\b[a-z_]\\w*!)' +
  '|\\b(\\d[\\d_]*(?:\\.\\d+)?(?:[iuf](?:8|16|32|64|128|size))?)\\b' +
  '|\\b(' + KW + ')\\b|\\b(' + TY + ')\\b|\\b([A-Za-z_]\\w*)(?=\\()',
  'g');
function hl(code) {
  let out = '', last = 0, m;
  HL_RE.lastIndex = 0;
  while ((m = HL_RE.exec(code))) {
    out += esc(code.slice(last, m.index));
    if (m[1]) out += '<span class="blank">?</span>';
    else {
      const cls = m[2] ? 'c' : m[3] ? 's' : m[4] ? 'm' : m[5] ? 'n' : m[6] ? 'k' : m[7] ? 't' : 'f';
      out += `<span class="${cls}">${esc(m[0])}</span>`;
    }
    last = HL_RE.lastIndex;
  }
  return out + esc(code.slice(last));
}
const pre = code => `<pre class="code">${hl(code)}</pre>`;

/* ---------- Contenu : rempli par les fichiers de data/ ---------- */
const LEVELS = [];

/* ---------- Sauvegarde ---------- */
const SAVE_KEY = 'ferrisquest_v1';
const DEFAULT_SAVE = {
  xp: 0, levels: {}, badges: [], mistakes: [], fixed: 0, bestCombo: 0, chronoBest: 0,
  free: false, crt: true, seenIntro: false, node: 0, stats: { correct: 0, wrong: 0, wins: 0 },
  forge: { codes: {}, faites: [], indices: [], solutions: [] },
};
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const s = Object.assign(structuredClone(DEFAULT_SAVE), raw);
    s.stats = Object.assign(structuredClone(DEFAULT_SAVE.stats), raw.stats || {});
    s.forge = Object.assign(structuredClone(DEFAULT_SAVE.forge), raw.forge || {});
    return s;
  } catch { return structuredClone(DEFAULT_SAVE); }
}
let S = loadSave();
const hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; } };
const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch { /* stockage indisponible : la partie continue sans sauvegarde */ } };
const resetSave = () => { try { localStorage.removeItem(SAVE_KEY); } catch { /* idem */ } S = structuredClone(DEFAULT_SAVE); };

const starsOf = L => S.levels[L.id]?.stars || 0;
const isUnlocked = i => S.free || i === 0 || starsOf(LEVELS[i - 1]) > 0;
