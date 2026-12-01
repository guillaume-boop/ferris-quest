/* Écran titre : fond synthwave animé, « appuie sur Entrée », menu principal. */

const Title = {
  on: false, raf: 0, t: 0, menu: null,

  start() {
    if (this.on) return;
    this.on = true;
    const cv = $('#title-bg');
    cv.width = 320; cv.height = 180;
    this.c = cv.getContext('2d');
    if (!this.stars) {
      const R = mulberry32(7);
      this.stars = Array.from({ length: 90 }, () => ({ x: R() * 320, y: R() * 100, sp: .03 + R() * .15, tw: R() * 6 }));
      this.m1 = Array.from({ length: 640 }, (_, x) => 92 - Math.sin(x * .03) * 10 - Math.sin(x * .071) * 6);
      this.m2 = Array.from({ length: 640 }, (_, x) => 106 - Math.sin(x * .05 + 2) * 7 - Math.sin(x * .13) * 3);
    }
    setSprite($('#t-hero'), heroSprite(), 7);
    setSprite($('#t-mon'), levelSprite(LEVELS[LEVELS.length - 1]), 5);
    const loop = () => { if (!this.on) return; this.draw(); this.raf = requestAnimationFrame(loop); };
    loop();
  },
  stop() { this.on = false; cancelAnimationFrame(this.raf); },

  draw() {
    const c = this.c, t = ++this.t;
    const bands = ['#0b0626', '#160a3a', '#26104d', '#3d1460', '#5e1a6e', '#8a2470', '#c2386e'];
    bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * 17, 320, 17); });
    // soleil rayé
    for (let y = -34; y <= 0; y++) {
      if (y > -16 && (y + 40) % 5 < 2) continue;
      const w = Math.sqrt(34 * 34 - y * y);
      c.fillStyle = y < -20 ? '#ffe66d' : y < -10 ? '#ffb15c' : '#ff6f91';
      c.fillRect(160 - w, 112 + y, w * 2, 1);
    }
    for (const s of this.stars) {
      s.x -= s.sp; if (s.x < 0) s.x += 320;
      if ((t / 25 + s.tw) % 6 > .7) { c.fillStyle = '#fff'; c.fillRect(s.x | 0, s.y | 0, 1, 1); }
    }
    const layer = (arr, off, col) => {
      c.fillStyle = col;
      for (let x = 0; x < 320; x++) { const h = arr[(x + off | 0) % 640]; c.fillRect(x, h, 1, 120 - h); }
    };
    layer(this.m1, t * .15, '#2a0f45');
    layer(this.m2, t * .4, '#160828');
    // sol quadrillé qui défile
    c.fillStyle = '#0a0418'; c.fillRect(0, 119, 320, 61);
    c.fillStyle = '#ff3df0';
    for (let i = 0; i < 12; i++) {
      const p = ((i + (t * .025) % 1) / 12), y = 119 + Math.pow(p, 2.2) * 61;
      c.fillRect(0, y | 0, 320, 1);
    }
    c.fillStyle = '#ff7a3d';
    for (let k = -14; k <= 14; k++) {
      for (let y = 0; y < 61; y += 1) {
        const x = 160 + k * (6 + y * 1.05);
        if (x >= 0 && x < 320) c.fillRect(x | 0, 119 + y, 1, 1);
      }
    }
  },

  reset() {
    this.menu = null;
    $('#press').hidden = false;
    $('#title-menu').hidden = true;
  },
  openMenu() {
    $('#press').hidden = true;
    $('#title-menu').hidden = false;
    const items = [];
    if (hasSave()) items.push({ label: '▶ CONTINUER', action: startGame });
    items.push({ label: hasSave() ? 'NOUVELLE PARTIE' : '▶ NOUVELLE PARTIE', action: () => {
      if (!hasSave()) return startGame();
      openModal(`<h2>NOUVELLE PARTIE ?</h2><div class="center sub">Ta sauvegarde actuelle sera effacée.</div><div class="res-menu" id="np"></div>`,
        { onKey: e => { if (e.key === 'Escape') closeModal(); else m.key(e); } });
      const m = Menu($('#np'), [
        { label: 'Annuler', action: closeModal },
        { label: 'Effacer et commencer', action: () => { resetSave(); closeModal(); startGame(); } },
      ], { cls: 'pbtn dark', horizontal: true });
    } });
    items.push({ label: 'COMMENT JOUER', action: howToPlay });
    items.push({ label: 'OPTIONS', action: () => openOptions() });
    this.menu = Menu($('#title-menu'), items);
  },
  key(e) {
    if (!this.menu) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.openMenu(); } return; }
    this.menu.key(e);
  },
};

function howToPlay() {
  openModal(`<h2>COMMENT JOUER</h2>
    <div class="gsect">🗺 <b>Carte</b> — chaque région est un module du cours. <span class="hl">← →</span> pour te déplacer, <span class="hl">Entrée</span> pour entrer.</div>
    <div class="gsect">📖 <b>Leçon</b> — Maître Ferris t’explique la notion. <span class="hl">Entrée</span> pour avancer, tu peux passer.</div>
    <div class="gsect">⚔ <b>Combat</b> — chaque bonne réponse frappe le monstre. Une erreur te coûte un ❤ et la question revient plus tard. 0 ❤ = Game Over.</div>
    <div class="gsect">🔥 <b>Bonus</b> — 3 bonnes réponses d’affilée = coups critiques. Réponds avant la fin de la barre verte pour le bonus RAPIDE.</div>
    <div class="gsect">⭐ <b>Étoiles</b> — 0 erreur : 3★ · 1 erreur : 2★ · sinon 1★. Gagner débloque la région suivante.</div>
    <div class="gsect">🥋 <b>Dojo</b> — rejoue tes erreurs jusqu’à les maîtriser. ⏱ <b>Arène</b> — un max de K.O. en 60 s (−5 s par erreur).</div>
    <div class="gsect">⌨ <b>Touches</b> — ↑↓ ou 1-4 pour répondre · Entrée valider/continuer · Échap pause.</div>
    <div class="res-menu"><button class="pbtn" id="htp-ok">Compris !</button></div>`,
    { onKey: e => { if (['Enter', 'Escape', ' '].includes(e.key)) { e.preventDefault(); closeModal(); } } });
  $('#htp-ok').onclick = closeModal;
}

function startGame() {
  closeModal();
  if (!S.seenIntro) {
    go('s-dialog', () => startDialog(PROLOGUE.map(text => ({ text })), {
      theme: 'plains', chip: 'PROLOGUE',
      end: { label: '▶ EN ROUTE !', action: () => { S.seenIntro = true; save(); go('s-map', enterMap); } },
    }));
  } else go('s-map', enterMap);
}
