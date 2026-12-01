/* Effets de combat : particules, textes flottants, bannières, secousses, projectiles. */

const FX = {
  parts: [], running: false, w: 0, h: 0,
  get cv() { return $('#fx'); },
  resize() {
    const r = $('#stage').getBoundingClientRect(), d = devicePixelRatio || 1;
    this.cv.width = r.width * d; this.cv.height = r.height * d;
    this.c = this.cv.getContext('2d'); this.c.setTransform(d, 0, 0, d, 0, 0);
    this.w = r.width; this.h = r.height;
  },
  clear() { this.parts = []; this.c?.clearRect(0, 0, this.w, this.h); },
  add(p) {
    this.parts.push(p);
    if (!this.running) { this.running = true; requestAnimationFrame(() => this.loop()); }
  },
  burst(x, y, colors, n = 20, speed = 5) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * speed;
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, g: .2, life: 30 + Math.random() * 20 | 0, size: 3 + Math.random() * 4 | 0, color: pick(colors) });
    }
  },
  confetti() {
    const cols = ['#ff7a3d', '#ffd25a', '#5be37a', '#a371f7', '#ff7b72', '#ffffff'];
    for (let i = 0; i < 140; i++) this.add({ x: Math.random() * this.w, y: -10 - Math.random() * 80, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 3, g: .05, life: 140 + Math.random() * 60 | 0, size: 4 + Math.random() * 4 | 0, color: pick(cols) });
  },
  loop() {
    const c = this.c;
    c.clearRect(0, 0, this.w, this.h);
    for (const p of this.parts) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life--;
      c.globalAlpha = Math.min(1, p.life / 15);
      c.fillStyle = p.color;
      c.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    }
    c.globalAlpha = 1;
    this.parts = this.parts.filter(p => p.life > 0 && p.y < this.h + 40);
    if (this.parts.length) requestAnimationFrame(() => this.loop());
    else { this.running = false; c.clearRect(0, 0, this.w, this.h); }
  },
};

function centerOf(el) {
  const r = el.getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width, h: r.height };
}

function floater(text, x, y, cls = '') {
  const d = document.createElement('div');
  d.className = 'floater ' + cls;
  d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px';
  $('#floaters').append(d);
  setTimeout(() => d.remove(), 1300);
}

function banner(text, cls = '', stay = false) {
  const b = $('#b-banner');
  b.textContent = text;
  b.className = 'banner';
  void b.offsetWidth;
  b.className = `banner ${stay ? 'stay' : 'on'} ${cls}`;
}

function shake(px = 6) {
  const k = [];
  for (let i = 0; i < 6; i++) k.push({ transform: `translate(${(Math.random() - .5) * px * 2}px, ${(Math.random() - .5) * px}px)` });
  k.push({ transform: 'none' });
  $('#stage').animate(k, { duration: 320, easing: 'steps(7, end)' });
}

function flash(el, red = false) {
  const f = red ? 'sepia(1) saturate(9) hue-rotate(-40deg) brightness(1.2)' : 'brightness(4) saturate(0)';
  el.animate([{ filter: f }, { filter: 'none' }, { filter: f }, { filter: 'none' }], { duration: 340, easing: 'steps(4, end)' });
}

function lunge(el, dx, dy = 0, dur = 360) {
  el.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px, ${dy}px)` }, { transform: `translate(${dx}px, 0)` }, { transform: 'none' }],
    { duration: dur, easing: 'steps(4, end)' });
}

// projectile en arc avec traînée de particules
function projectile(from, to, cls, trail) {
  return new Promise(res => {
    const a = centerOf(from), b = centerOf(to), d = document.createElement('div');
    d.className = 'bolt ' + cls;
    $('#stage').append(d);
    const dur = 300, t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 44;
      d.style.left = x + 'px'; d.style.top = y + 'px';
      FX.add({ x, y, vx: (Math.random() - .5), vy: (Math.random() - .5), g: 0, life: 16, size: 5, color: trail });
      if (t < 1) requestAnimationFrame(step); else { d.remove(); res(); }
    };
    requestAnimationFrame(step);
  });
}

// le sprite éclate en ses propres pixels
function explodeSprite(img) {
  const spr = img._spr;
  if (!spr) return;
  const st = $('#stage').getBoundingClientRect(), r = img.getBoundingClientRect();
  const ps = r.width / spr.w, cx = r.width / 2, cy = r.height / 2;
  for (let y = 0; y < spr.h; y++) for (let x = 0; x < spr.w; x++) {
    const col = spr.pal[spr.rows[y][x]];
    if (!col) continue;
    const px = x * ps + ps / 2, py = y * ps + ps / 2, ang = Math.atan2(py - cy, px - cx), sp = 2 + Math.random() * 5;
    FX.add({ x: r.left - st.left + px, y: r.top - st.top + py, vx: Math.cos(ang) * sp + (Math.random() - .5) * 2, vy: Math.sin(ang) * sp - Math.random() * 3 - 1,
      g: .25, life: 50 + Math.random() * 30 | 0, size: Math.ceil(ps), color: col });
  }
  img.classList.add('gone');
}
