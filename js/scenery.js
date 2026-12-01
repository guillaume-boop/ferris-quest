/* Décors pixel art générés : fonds de combat et carte du monde. */

const RGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function pxBuffer(w, h) {
  const img = new ImageData(w, h), D = img.data;
  return {
    img, w, h,
    set(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = (y * w + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255;
    },
    rect(x, y, ww, hh, c) { for (let j = 0; j < hh; j++) for (let k = 0; k < ww; k++) this.set(x + k, y + j, c); },
    disc(cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .8) this.set(cx + x, cy + y, c); },
  };
}
const toURL = buf => { const cv = document.createElement('canvas'); cv.width = buf.w; cv.height = buf.h; cv.getContext('2d').putImageData(buf.img, 0, 0); return cv.toDataURL(); };

/* ---------- Fonds de combat ---------- */
const THEMES = {
  plains: { sky: ['#4aa8ff', '#b9ecff'], far: '#79c08a', near: '#4f9d5c', g1: '#3e8a46', g2: '#34763b', edge: '#8bd88b', sun: '#fff3a8' },
  forest: { sky: ['#1f6f6a', '#8fdcc0'], far: '#2f6b4f', near: '#1d4a34', g1: '#2f5f2f', g2: '#254d25', edge: '#4f8f4f', pines: true },
  night: { sky: ['#120a2a', '#4b2a6e'], far: '#2b1d4a', near: '#181030', g1: '#2a2442', g2: '#201b34', edge: '#4a3f6e', moon: '#e8e4ff', stars: true, graves: true },
  desert: { sky: ['#ff8f4f', '#ffe0a3'], far: '#d98a4e', near: '#b9693a', g1: '#e0aa63', g2: '#cf9752', edge: '#f3c98a', sun: '#fff6d0' },
  cave: { sky: ['#120d0a', '#3a2a1f'], far: '#3b2e25', near: '#281e18', g1: '#4a3a30', g2: '#3d3028', edge: '#6a5444', crystals: true },
  lake: { sky: ['#ff6fae', '#ffd0a0'], far: '#7a6fd1', near: '#3d6fc4', g1: '#3f8f6a', g2: '#357a5a', edge: '#6fc49a', sun: '#fff0c8', water: true },
  volcano: { sky: ['#1a0306', '#8a1a10'], far: '#3a0a0a', near: '#1c0606', g1: '#3a2020', g2: '#2a1515', edge: '#ff6a2a', stars: true, lava: true },
  arena: { sky: ['#ffb84a', '#fff0c2'], far: '#c9a15a', near: '#a8823f', g1: '#e0c48a', g2: '#cdb075', edge: '#f5e2b0', columns: true },
  dojo: { sky: ['#2e1f14', '#6b4a2a'], far: '#4e3520', near: '#3d2915', g1: '#9a7448', g2: '#8a663e', edge: '#c49a66', lanterns: true },
};
const backdropCache = {};
function backdrop(name) {
  if (backdropCache[name]) return backdropCache[name];
  const T = THEMES[name], W = 240, H = 80, B = pxBuffer(W, H), R = mulberry32(name.length * 97 + name.charCodeAt(0));
  const sky = Math.round(H * .78);
  const [a, b] = T.sky.map(RGB), bands = 7;
  for (let y = 0; y < sky; y++) {
    const t = y / sky, bi = Math.min(bands - 1, Math.floor(t * bands)), frac = t * bands - bi;
    for (let x = 0; x < W; x++) {
      const k = frac > .7 && ((x + y) & 1) ? Math.min(bands - 1, bi + 1) : bi; // tramage entre bandes
      B.set(x, y, mix(a, b, k / (bands - 1)));
    }
  }
  if (T.stars) for (let i = 0; i < 50; i++) B.set(R() * W, R() * sky * .6, R() < .3 ? [255, 255, 255] : [180, 170, 230]);
  if (T.sun) B.disc(W * .8, H * .34, 7, RGB(T.sun));
  if (T.moon) { B.disc(W * .8, H * .34, 6, RGB(T.moon)); B.set(W * .8 - 2, H * .34 - 1, [190, 186, 230]); B.set(W * .8 + 2, H * .34 + 2, [190, 186, 230]); }
  if (T.crystals) for (let i = 0; i < 14; i++) { const x = R() * W, len = 4 + R() * 9; for (let y = 0; y < len; y++) for (let k = 0; k <= (len - y) / 4; k++) { B.set(x + k, y, RGB(T.near)); B.set(x - k, y, RGB(T.near)); } }
  if (T.columns) for (let x = 12; x < W; x += 34) { B.rect(x, H * .25, 7, sky - H * .25, mix(RGB(T.far), [255, 255, 255], .25)); B.rect(x - 1, H * .25, 9, 2, mix(RGB(T.far), [255, 255, 255], .45)); }

  const far = RGB(T.far), near = RGB(T.near);
  for (let x = 0; x < W; x++) {
    const y0 = H * .5 + Math.sin(x * .045 + 1) * 6 + Math.sin(x * .11) * 2.5;
    for (let y = y0 | 0; y < sky; y++) B.set(x, y, far);
  }
  if (T.lava) for (let y = 0; y < 26; y++) for (let x = -y * 1.2; x <= y * 1.2; x++) B.set(60 + x, sky - 26 + y, y < 3 ? [255, 120, 40] : [40, 8, 8]);
  if (T.crystals) for (let i = 0; i < 10; i++) { const x = R() * W, y = H * .55 + R() * 10, c = R() < .5 ? [90, 220, 255] : [190, 120, 255]; B.set(x, y, c); B.set(x, y - 1, c); B.set(x - 1, y, c); B.set(x + 1, y, c); B.set(x, y - 2, [255, 255, 255]); }
  for (let x = 0; x < W; x++) {
    const y0 = H * .64 + Math.sin(x * .07 + 2) * 4 + Math.sin(x * .19) * 1.5;
    for (let y = y0 | 0; y < sky; y++) B.set(x, y, near);
  }
  if (T.pines) for (let i = 0; i < 18; i++) { const x = R() * W, h = 10 + R() * 12, base = sky; for (let y = 0; y < h; y++) for (let k = -(y / 2.2 | 0); k <= y / 2.2; k++) B.set(x + k, base - h + y, mix(near, [0, 0, 0], .35)); }
  if (T.graves) for (let i = 0; i < 6; i++) { const x = 20 + R() * 200; B.rect(x, sky - 7, 1, 7, [120, 110, 150]); B.rect(x - 2, sky - 5, 5, 1, [120, 110, 150]); }
  if (T.water) for (let y = sky - 7; y < sky; y++) for (let x = 0; x < W; x++) B.set(x, y, (x + y * 3) % 11 === 0 ? [200, 230, 255] : mix(near, [80, 140, 230], .4));
  if (T.lanterns) for (let x = 20; x < W; x += 40) { B.rect(x, 0, 1, 10, [60, 40, 20]); B.rect(x - 2, 10, 5, 6, [220, 60, 50]); B.rect(x - 1, 11, 3, 4, [255, 190, 90]); }

  const g1 = RGB(T.g1), g2 = RGB(T.g2), edge = RGB(T.edge);
  for (let y = sky; y < H; y++) for (let x = 0; x < W; x++) {
    let c = R() < .18 ? g2 : g1;
    if (y === sky) c = edge;
    if (T.lava && R() < .04) c = [255, 110, 30];
    B.set(x, y, c);
  }
  return (backdropCache[name] = toURL(B));
}

/* ---------- Carte du monde ---------- */
const MAP_W = 240, MAP_H = 135;
let PATH = null; // { pts: [[x,y]...], idx: [indice de chaque nœud dans pts] }

function buildPath() {
  const nodes = LEVELS.map(L => L.node), seg = 40, pts = [], idx = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const p0 = nodes[Math.max(0, i - 1)], p1 = nodes[i], p2 = nodes[i + 1], p3 = nodes[Math.min(nodes.length - 1, i + 2)];
    idx[i] = pts.length;
    for (let s = 0; s < seg; s++) { // Catmull-Rom
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  idx[nodes.length - 1] = pts.length;
  pts.push(nodes[nodes.length - 1]);
  PATH = { pts, idx };
}

const LAKES = [[110, 121, 24, 8], [18, 34, 16, 10], [150, 30, 14, 7]];
const MOUNTAINS = [[194, 62, 20, 34], [232, 64, 16, 40], [184, 30, 14, 24], [236, 28, 12, 22], [210, 22, 16, 22]];

function drawMap(lastUnlocked) {
  const B = pxBuffer(MAP_W, MAP_H), R = mulberry32(1234);
  const grass = ['#3f8f4a', '#3a8545', '#44974f', '#37803f'].map(RGB);
  const water = RGB('#3b7dd8'), waterL = RGB('#8cc8ff'), sand = RGB('#e2c98f');
  const kind = new Uint8Array(MAP_W * MAP_H); // 0 herbe, 1 eau, 2 sable

  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    let k = 0;
    for (const [cx, cy, rx, ry] of LAKES) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + Math.sin(x * .7 + y) * .08;
      if (d < 1) k = 1; else if (d < 1.4 && k !== 1) k = 2;
    }
    kind[y * MAP_W + x] = k;
    if (k === 1) B.set(x, y, (x * 3 + y * 7) % 13 === 0 ? waterL : water);
    else if (k === 2) B.set(x, y, sand);
    else {
      const n = Math.sin(x * .15) + Math.sin(y * .21 + x * .05);
      let c = grass[R() * 4 | 0];
      if (n > 1.3) c = mix(c, [20, 60, 30], .25);
      if (R() < .006) c = R() < .5 ? [255, 230, 90] : [255, 255, 255]; // fleurs
      B.set(x, y, c);
    }
  }
  for (const [cx, base, half, hgt] of MOUNTAINS) {
    for (let r = 0; r < hgt; r++) {
      const y = base - hgt + r, hw = half * (r / hgt);
      for (let x = Math.round(cx - hw); x <= cx + hw; x++) {
        let c = x < cx ? [150, 156, 176] : [104, 110, 132];
        if (r < hgt * .24) c = x < cx ? [250, 250, 255] : [200, 214, 236];
        B.set(x, y, c);
      }
    }
  }
  // chemin : clair jusqu'au dernier nœud débloqué, sombre et pointillé ensuite
  const limit = PATH.idx[lastUnlocked];
  const dirtE = RGB('#8a6a3e'), dirt = RGB('#c9a26b'), lockedE = RGB('#2e3a2e'), locked = RGB('#5b5a48');
  PATH.pts.forEach(([x, y], i) => { const open = i <= limit; if (open || i % 3) B.disc(x, y, 3, open ? dirtE : lockedE); });
  PATH.pts.forEach(([x, y], i) => { const open = i <= limit; if (open || i % 3) B.disc(x, y, 2, open ? dirt : locked); });

  // village de départ
  const house = (x, y, roof) => { B.rect(x, y, 7, 5, [240, 228, 200]); for (let r = 0; r < 4; r++) B.rect(x - 1 + r, y - 4 + r, 9 - r * 2, 1, RGB(roof)); B.rect(x + 3, y + 2, 1, 3, [90, 60, 30]); B.set(x + 1, y + 1, [120, 180, 255]); };
  house(6, 96, '#c0392b'); house(16, 88, '#2b6cb0'); house(4, 120, '#d69e2e');

  // arbres (hors chemin, eau, montagnes, village)
  const near = (x, y, d) => PATH.pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < d * d);
  const trees = [];
  for (let i = 0; i < 260 && trees.length < 95; i++) {
    const x = 4 + R() * (MAP_W - 8) | 0, y = 8 + R() * (MAP_H - 10) | 0;
    if (kind[y * MAP_W + x] || near(x, y, 8) || (x > 168 && y < 70) || (x < 28 && y > 82)) continue;
    trees.push([x, y]);
  }
  trees.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => {
    const dk = RGB('#1f5f2e'), lt = RGB('#2f8a42'), tr = RGB('#5a3a1e');
    B.rect(x, y - 1, 1, 2, tr);
    [[0, -6], [-1, -5], [0, -5], [1, -5], [-2, -4], [-1, -4], [0, -4], [1, -4], [2, -4], [-1, -3], [0, -3], [1, -3], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]]
      .forEach(([dx, dy]) => B.set(x + dx, y + dy, dx < 0 && dy < -3 ? lt : dk));
  });

  // château du boss
  const [bx, by] = LEVELS[LEVELS.length - 1].node;
  const st = [141, 147, 168], sd = [93, 99, 120], roof = [192, 57, 43];
  B.rect(bx - 10, by - 13, 21, 13, st);
  B.rect(bx - 12, by - 20, 6, 20, sd); B.rect(bx + 7, by - 20, 6, 20, sd);
  for (let k = 0; k < 6; k += 2) { B.set(bx - 12 + k, by - 21, sd); B.set(bx + 7 + k, by - 21, sd); }
  B.rect(bx - 4, by - 24, 9, 11, st);
  for (let r = 0; r < 6; r++) B.rect(bx - 5 + r, by - 30 + r, 11 - r * 2, 1, roof);
  B.rect(bx, by - 36, 1, 7, [60, 40, 30]); B.rect(bx + 1, by - 36, 4, 2, [255, 77, 94]);
  B.rect(bx - 2, by - 6, 5, 6, [30, 18, 12]);
  [[bx - 9, by - 15], [bx + 9, by - 15], [bx - 1, by - 19], [bx + 1, by - 19]].forEach(([x, y]) => B.rect(x, y, 1, 2, [255, 200, 80]));

  const cv = $('#map-cv');
  cv.width = MAP_W; cv.height = MAP_H;
  cv.getContext('2d').putImageData(B.img, 0, 0);
}
