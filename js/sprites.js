/* Sprites pixel art : grilles dessinées à la main + générateur de monstres. */

// Ferris : pinces levées, yeux sur pédoncules
const HERO_ROWS = [
  '.kk..........kk.',
  'kcck.kk..kk.kcck',
  'kdck.wp..pw.kcdk',
  'kcck.kk..kk.kcck',
  '.kck.kckkck.kck.',
  '.kckkkkkkkkkkck.',
  '.kcccccccccccck.',
  'kcclcccccccclcck',
  'kcccccckkcccccck',
  '.kddddddddddddk.',
  'kdk.kdk..kdk.kdk',
  'kk..kk....kk..kk',
];
const HERO_PAL = { k: '#2a0d02', c: '#f26a2e', l: '#ffb07a', d: '#b8431a', w: '#ffffff', p: '#10202c' };

// Maître Ferris : chapeau de mage + barbe
const SENSEI_ROWS = [
  '.......kk.......',
  '......khhk......',
  '.....khyhhk.....',
  '....khhhhhhk....',
  '..kkkkkkkkkkkk..',
  ...HERO_ROWS.slice(1, 8),
  'kcccceeeeeecccck',
  '.kddeeeeeeeeddk.',
  '..kdkeeeeeekdk..',
  'kdk..keeeek..kdk',
  'kk....kkkk....kk',
];
const SENSEI_PAL = { ...HERO_PAL, c: '#c9603a', l: '#e8a07a', d: '#7d2f14', e: '#f5f5f0', h: '#7b4fd6', y: '#ffd25a' };

const HEART_ROWS = ['.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'];
const HEART_FULL = { k: '#2a0610', r: '#ff4d5e', w: '#ffd0d6' };
const HEART_EMPTY = { k: '#0a0b1e', r: '#3a2a44', w: '#4a3a54' };

const STAR_ROWS = ['....y....', '...ywy...', 'yyyywyyyy', '.yyyyyyy.', '..yyyyy..', '..yyyyy..', '.yyy.yyy.', '.yy...yy.'];
const STAR_FULL = { y: '#ffd25a', w: '#fff6c8', k: '#3a2600' };
const STAR_EMPTY = { y: '#3b3f63', w: '#4b5078', k: '#0a0b1e' };

/* ---------- Rendu ---------- */
const NEIGH = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const filled = (rows, x, y) => { const c = rows[y]?.[x]; return !!c && c !== '.'; };

// Ajoute un contour 'k' d'un pixel autour des pixels pleins
function outline(rows) {
  const out = [];
  for (let y = -1; y <= rows.length; y++) {
    let s = '';
    for (let x = -1; x <= rows[0].length; x++) {
      if (filled(rows, x, y)) s += rows[y][x];
      else s += NEIGH.some(([dx, dy]) => filled(rows, x + dx, y + dy)) ? 'k' : '.';
    }
    out.push(s);
  }
  return out;
}

const spriteCache = new Map();
function sprite(key, rows, pal) {
  if (spriteCache.has(key)) return spriteCache.get(key);
  const h = rows.length, w = rows[0].length;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const col = pal[rows[y][x]];
    if (!col) continue;
    c.fillStyle = col; c.fillRect(x, y, 1, 1);
  }
  const spr = { url: cv.toDataURL(), w, h, rows, pal };
  spriteCache.set(key, spr);
  return spr;
}
function setSprite(img, spr, scale) {
  img.src = spr.url;
  img.style.width = spr.w * scale + 'px';
  img.style.height = spr.h * scale + 'px';
  img._spr = spr;
}
const imgTag = (spr, scale, cls = '') => `<img class="px ${cls}" src="${spr.url}" style="width:${spr.w * scale}px;height:${spr.h * scale}px" alt="">`;

const heroSprite = () => sprite('hero', HERO_ROWS, HERO_PAL);
const senseiSprite = () => sprite('sensei', SENSEI_ROWS, SENSEI_PAL);
const heartSprite = full => sprite(full ? 'heart1' : 'heart0', HEART_ROWS, full ? HEART_FULL : HEART_EMPTY);
const starSprite = full => sprite(full ? 'star1' : 'star0', outline(STAR_ROWS), full ? STAR_FULL : STAR_EMPTY);

/* ---------- Générateur de monstres (symétrique, contour, yeux, crocs) ---------- */
function genMonster(seed, { hw = 7, h = 12, horns = false, colors }) {
  const R = mulberry32(seed * 7919 + 13);
  const W = hw * 2;
  const g = Array.from({ length: h }, () => Array(W).fill(0));
  const fill = (y, x) => { if (y >= 0 && y < h && x >= 0 && x < hw) { g[y][x] = 1; g[y][W - 1 - x] = 1; } };

  for (let y = 0; y < h; y++) for (let x = 0; x < hw; x++) {
    const dx = (hw - 1 - x) / (hw - 1);
    const dy = Math.abs((y + .5) / h - .5) * 2;
    if (R() < .95 - dx * .8 - dy * dy * .6) fill(y, x);
  }
  const ey = Math.round(h * .36), ex = hw - 3;
  // bras, jambes, antennes au hasard
  if (R() < .65) { const ya = ey + 2 + (R() * 3 | 0); for (let x = R() * 2 | 0; x < hw; x++) fill(ya, x); }
  if (R() < .75) { const lx = 1 + (R() * (hw - 3) | 0); for (let y = Math.round(h * .6); y < h; y++) fill(y, lx); }
  if (R() < .5) for (let y = 0; y < ey - 1; y++) fill(y, ex - 1);
  // noyau garanti autour des yeux + colonne centrale
  for (let y = ey - 2; y <= ey + 4; y++) for (let x = ex - 1; x < hw; x++) fill(y, x);
  for (let y = 1; y < h - 1; y++) fill(y, hw - 1);

  // ne garde que la partie connectée au centre
  const seen = g.map(r => r.map(() => false));
  const stack = [[ey, hw - 1]];
  while (stack.length) {
    const [y, x] = stack.pop();
    if (y < 0 || y >= h || x < 0 || x >= W || seen[y][x] || !g[y][x]) continue;
    seen[y][x] = true;
    stack.push([y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]);
  }
  let rows = g.map((r, y) => r.map((v, x) => {
    if (!v || !seen[y][x]) return '.';
    if (y > h * .68) return 'd';
    if (y === 0 || !g[y - 1][x]) return 'l';
    return 'b';
  }));
  const put = (y, x, c) => { if (rows[y]) { rows[y][x] = c; rows[y][W - 1 - x] = c; } };
  put(ey, ex, 'w'); put(ey, ex + 1, 'w'); put(ey + 1, ex, 'w'); put(ey + 1, ex + 1, 'p');
  put(ey - 1, ex + 1, 'k');                               // sourcil froncé
  put(ey + 3, hw - 2, 'w'); put(ey + 3, hw - 1, 'm');     // crocs + bouche
  put(ey + 4, hw - 1, 'm');
  rows = rows.map(r => r.join(''));
  if (horns) {
    const hr = [Array(W).fill('.'), Array(W).fill('.'), Array(W).fill('.')];
    [[0, ex - 2], [1, ex - 2], [1, ex - 1], [2, ex - 1], [2, ex]].forEach(([y, x]) => { hr[y][x] = 'h'; hr[y][W - 1 - x] = 'h'; });
    rows = [...hr.map(r => r.join('')), ...rows];
  }
  const [b, d, l] = colors;
  return { rows: outline(rows), pal: { k: '#14081f', b, d, l, w: '#ffffff', p: '#1a0610', m: '#5c0b1e', h: '#f2e6c8' } };
}

function levelSprite(L, variant = 0) {
  const cfg = L.sprite;
  const m = genMonster(cfg.seed + variant * 101, cfg);
  return sprite(`mon-${L.id}-${variant}`, m.rows, m.pal);
}
const ARENA_COLORS = [['#ff6fae', '#c43a7a', '#ffc0dc'], ['#4fd1c5', '#2a8f86', '#b5f5ee'], ['#f6ad55', '#c47a2c', '#fcd9a8'],
  ['#9f7aea', '#6b46c1', '#d6c6fb'], ['#68d391', '#38a169', '#c6f6d5'], ['#fc8181', '#c53030', '#fed7d7']];
function arenaSprite(n) {
  const R = mulberry32(n * 31 + 5);
  const m = genMonster(1000 + n, { hw: 5 + (R() * 3 | 0), h: 10 + (R() * 3 | 0), colors: ARENA_COLORS[n % ARENA_COLORS.length] });
  return sprite('arena-' + n, m.rows, m.pal);
}
function dummySprite() {
  const m = genMonster(5, { hw: 5, h: 13, colors: ['#c58b4a', '#8a5a2b', '#e8b981'] });
  return sprite('dummy', m.rows, m.pal);
}
