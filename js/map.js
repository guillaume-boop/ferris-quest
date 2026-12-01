/* Carte du monde : nœuds, déplacement du héros, panneau d'info, HUD. */

const MAP = { sel: 0, walking: false, pendingUnlock: null };
const lastUnlockedIndex = () => { let i = 0; while (i + 1 < LEVELS.length && isUnlocked(i + 1)) i++; return i; };

function enterMap() {
  if (!isUnlocked(S.node)) S.node = 0;
  MAP.sel = S.node;
  renderMap();
  placeHero(PATH.idx[MAP.sel]);
  if (MAP.pendingUnlock != null) {
    const target = MAP.pendingUnlock;
    MAP.pendingUnlock = null;
    setTimeout(async () => {
      const n = $$('.node')[target];
      n?.classList.add('unlocking');
      popup('🔓', 'Nouvelle région', LEVELS[target].boss ? 'Le Port 7878' : `Module ${LEVELS[target].num}`);
      await sleep(900);
      walkTo(target);
    }, 450);
  }
}

function renderHUD() {
  const r = rankOf(S.xp);
  $('#hud-face').src = heroSprite().url;
  $('#hud-lv').textContent = `NIV ${r.i + 1}`;
  $('#hud-rname').textContent = r.name;
  $('#hud-xp').style.width = rankPct(S.xp) + '%';
  $('#hud-xptxt').textContent = r.hi ? `${S.xp - r.lo} / ${r.hi - r.lo} XP` : `${S.xp} XP · rang max`;
  $('#hud-stars').textContent = `${LEVELS.reduce((a, L) => a + starsOf(L), 0)}/${LEVELS.length * 3}`;
  $('#hud-badges').textContent = `${S.badges.length}/${BADGES.length}`;
  const nm = S.mistakes.length;
  $('#btn-dojo').innerHTML = `🥋 Dojo${nm ? ` (${nm})` : ''}`;
}

function renderMap() {
  drawMap(lastUnlockedIndex());
  renderHUD();
  const wrap = $('#map-nodes');
  wrap.innerHTML = '';
  LEVELS.forEach((L, i) => {
    const [x, y] = L.node, un = isUnlocked(i), st = starsOf(L);
    const b = document.createElement('button');
    b.className = `node${un ? '' : ' locked'}${st ? ' cleared' : ''}${L.boss ? ' boss' : ''}${i === MAP.sel ? ' sel' : ''}`;
    b.style.left = x / MAP_W * 100 + '%';
    b.style.top = y / MAP_H * 100 + '%';
    b.title = L.title;
    b.innerHTML = `<span class="gem"></span><span class="nlabel">${L.boss ? 'BOSS' : 'M' + L.num}<br><span class="nst">${un ? '★'.repeat(st) + '☆'.repeat(3 - st) : '🔒'}</span></span>`;
    b.onclick = () => (i === MAP.sel && !MAP.walking) ? enterLevel(i) : walkTo(i);
    wrap.append(b);
  });
  renderNodeInfo();
}

function placeHero(pos, flip) {
  const [x, y] = PATH.pts[Math.round(pos)];
  const h = $('#map-hero');
  h.style.left = x / MAP_W * 100 + '%';
  h.style.top = y / MAP_H * 100 + '%';
  if (flip != null) h.querySelector('.flip').classList.toggle('on', flip);
  if (!h.querySelector('img').src) h.querySelector('img').src = heroSprite().url;
}

function walkTo(i) {
  if (MAP.walking || i === MAP.sel) return;
  if (!isUnlocked(i)) {
    const n = $$('.node')[i];
    n.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-30%,-50%)' }, { transform: 'translate(-70%,-50%)' }, { transform: 'translate(-50%,-50%)' }], { duration: 300, easing: 'steps(4,end)' });
    popup('🔒', 'Région verrouillée', 'Termine la région précédente');
    return;
  }
  MAP.walking = true;
  const from = PATH.idx[MAP.sel], to = PATH.idx[i], dir = Math.sign(to - from);
  const hero = $('#map-hero');
  hero.classList.add('walk');
  $$('.node').forEach(n => n.classList.remove('sel'));
  let pos = from, last = performance.now();
  const speed = Math.max(90, Math.abs(to - from) / 1.6); // pts/s : trajets longs plus rapides
  const step = now => {
    const dt = (now - last) / 1000; last = now;
    pos += dir * speed * dt;
    const done = dir > 0 ? pos >= to : pos <= to;
    if (done) pos = to;
    const p = Math.round(pos), q = clamp(p + dir, 0, PATH.pts.length - 1);
    placeHero(p, PATH.pts[q][0] < PATH.pts[p][0]);
    if (!done) return requestAnimationFrame(step);
    hero.classList.remove('walk');
    MAP.walking = false;
    MAP.sel = i; S.node = i; save();
    $$('.node')[i].classList.add('sel');
    renderNodeInfo();
  };
  requestAnimationFrame(step);
}

function renderNodeInfo() {
  const L = LEVELS[MAP.sel], st = starsOf(L);
  $('#node-info').innerHTML = `
    <div class="ni-row">
      ${imgTag(levelSprite(L), L.boss ? 4 : 5, 'ni-mon')}
      <div>
        <div class="tag">${L.boss ? '⚔ Boss final' : 'Module ' + L.num} · ${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div>
        <div class="ni-title">${L.title}</div>
        <div class="ni-goal">${L.goal}</div>
        <div class="ni-meta">${L.boss ? `${CHANTIER_MISSIONS.length} missions de code` : `${L.questions.length} défis`} · Gardien : ${L.monster.name}</div>
      </div>
    </div>
    <div class="ni-btns">
      <button class="pbtn gold" id="ni-go">▶ Entrer</button>
      <button class="pbtn dark" id="ni-fight">${L.boss ? '⚒ Chantier direct' : '⚔ Combat direct'}</button>
      <button class="pbtn dark" id="ni-book">📖 Grimoire</button>
    </div>`;
  $('#ni-go').onclick = () => enterLevel(MAP.sel);
  $('#ni-fight').onclick = () => startBattle(L);
  $('#ni-book').onclick = () => openGrimoire(L);
}

function enterLevel(i) { if (!MAP.walking) startLesson(LEVELS[i]); }

function mapKey(e) {
  if (MAP.walking) return;
  const k = e.key.toLowerCase();
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); if (MAP.sel + 1 < LEVELS.length) walkTo(MAP.sel + 1); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); if (MAP.sel > 0) walkTo(MAP.sel - 1); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterLevel(MAP.sel); }
  else if (k === 'a') startArena();
  else if (k === 'd') startDojo();
  else if (k === 'g') openGrimoire(LEVELS[MAP.sel]);
  else if (k === 's') openTrophies();
  else if (e.key === 'Escape') openOptions();
}

function openTrophies() {
  openModal(`<h2>🏆 SUCCÈS</h2>
    <div class="stats-grid">
      <div><b>${S.xp}</b>XP total</div><div><b>x${S.bestCombo}</b>Meilleur combo</div>
      <div><b>${S.chronoBest}</b>Record Arène</div><div><b>${S.stats.correct}</b>Bonnes réponses</div>
      <div><b>${S.mistakes.length}</b>Erreurs à revoir</div><div><b>${S.stats.wins}</b>Victoires</div>
    </div>
    <div class="badges">${BADGES.map(b => `<div class="badge ${S.badges.includes(b.id) ? '' : 'off'}"><div class="ic">${b.icon}</div><b>${b.name}</b><small>${b.desc}</small></div>`).join('')}</div>
    <div class="res-menu"><button class="pbtn" id="tr-ok">Fermer</button></div>`,
    { onKey: e => { if (['Enter', 'Escape'].includes(e.key)) { e.preventDefault(); closeModal(); } } });
  $('#tr-ok').onclick = closeModal;
}
