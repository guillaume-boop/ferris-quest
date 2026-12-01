/* Fins de combat : victoire, game over, résultats Arène / Dojo, fin du jeu. */

async function victory() {
  G.busy = true; G.ended = true;
  const mon = $('#b-mon');
  mon.classList.remove('ko', 'idle');
  explodeSprite(mon);
  shake(14);
  await sleep(900);
  banner(G.mode === 'dojo' ? 'BIEN JOUÉ !' : 'VICTOIRE !', '', true);
  FX.confetti();
  await sleep(1500);
  if (G.mode === 'level') levelResults(); else dojoResults();
}

async function gameOver() {
  G.busy = true; G.ended = true;
  $('#stage').classList.add('dead');
  banner('GAME OVER', 'red', true);
  await sleep(1900);
  continueScreen();
}

function animateResults(stars, xp, fromXP) {
  const rs = $('#rs');
  if (rs) {
    rs.innerHTML = [0, 1, 2].map(i => imgTag(starSprite(i < stars), 5)).join('');
    [...rs.children].forEach((img, i) => setTimeout(() => img.classList.add('on'), 350 + i * 320));
  }
  const cnt = $('#xpc'), t0 = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - t0) / 900);
    if (cnt) cnt.textContent = '+' + Math.round(xp * t);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const bar = $('#rr-bar');
  bar.style.transition = 'none';
  bar.style.width = (rankOf(fromXP).i === rankOf(S.xp).i ? rankPct(fromXP) : 0) + '%';
  void bar.offsetWidth;
  bar.style.transition = '';
  setTimeout(() => { bar.style.width = rankPct(S.xp) + '%'; }, 300);
  $('#rr-name').textContent = `NIV ${rankOf(S.xp).i + 1} · ${rankOf(S.xp).name.toUpperCase()}`;
}

const rowsHTML = rows => `<div class="res-rows">${rows.map(([k, v, cls]) => `<div class="${cls || ''}"><span>${k}</span><b ${cls === 'tot' ? 'id="xpc"' : ''}>${v}</b></div>`).join('')}</div>`;
const rankHTML = () => `<div class="res-rank"><div class="lvtag" id="rr-name"></div><div class="xpbar"><i id="rr-bar"></i></div></div>`;

function levelResults() {
  const L = G.L, idx = LEVELS.indexOf(L), next = LEVELS[idx + 1];
  const stars = G.errors === 0 ? 3 : G.errors === 1 ? 2 : 1;
  const bonus = stars * 20 + (L.boss ? 100 : 0);
  const firstClear = !starsOf(L);
  const fromXP = S.xp - G.xp;
  G.xp += bonus; addXP(bonus);
  S.levels[L.id] = { stars: Math.max(starsOf(L), stars) };
  S.stats.wins++;
  if (firstClear && next) MAP.pendingUnlock = idx + 1;
  save();
  if (G.errors === 0) grant('perfect');
  if (LEVELS.filter(l => !l.boss).every(l => starsOf(l))) grant('modules');
  if (L.boss) grant('api');
  if (LEVELS.every(l => starsOf(l) === 3)) grant('stars');

  openModal(`
    <h2>${L.boss ? '🏆 PROTOCOLE RESTAURÉ !' : 'VICTOIRE !'}</h2>
    <div class="center sub">${L.boss ? 'Tu sais maintenant faire parler deux programmes Rust en TCP !' : `${L.monster.name} est vaincu !`}</div>
    <div class="res-stars" id="rs"></div>
    ${rowsHTML([['Défis réussis', `${G.total}/${G.total}`], ['Erreurs', G.errors], ['Meilleur combo', '×' + G.maxCombo],
      [`Bonus ${L.boss ? 'boss + ' : ''}étoiles`, '+' + bonus], ['XP GAGNÉS', '+0', 'tot']])}
    ${rankHTML()}
    ${firstClear && next ? `<div class="unlock">🔓 NOUVELLE RÉGION : ${next.boss ? 'LE PORT 7878' : 'MODULE ' + next.num}</div>` : ''}
    ${recapHTML(G.missed)}
    <div class="res-menu" id="rm"></div>`, { onKey: e => m.key(e) });
  const toMap = () => L.boss && firstClear ? showEnding() : go('s-map', enterMap);
  const m = Menu($('#rm'), [
    { label: L.boss && firstClear ? '▶ Épilogue' : '▶ Carte', action: toMap },
    { label: '↻ Rejouer', action: () => startBattle(L) },
    { label: '📖 Grimoire', action: () => openGrimoire(L) },
  ], { cls: 'pbtn', horizontal: true });
  animateResults(stars, G.xp, fromXP);
}

function continueScreen() {
  const L = G.L;
  let n = 9;
  openModal(`
    <h2 style="color:var(--red)">CONTINUER ?</h2>
    <div class="count" id="cnt">9</div>
    <div class="center sub">${L.monster.name} t’a mis K.O. Relis la leçon ou retente ta chance : tes erreurs t’attendent aussi au Dojo.</div>
    <div class="menu-v" id="cm"></div>
    ${recapHTML(G.missed)}`, { onKey: e => m.key(e), onClose: () => clearInterval(timer) });
  const m = Menu($('#cm'), [
    { label: '▶ OUI — Revanche !', action: () => startBattle(L) },
    { label: '📖 Relire la leçon', action: () => startLesson(L) },
    { label: '🗺 NON — Retour à la carte', action: () => go('s-map', enterMap) },
  ]);
  const timer = setInterval(() => {
    n--;
    const c = $('#cnt');
    if (!c) return clearInterval(timer);
    c.textContent = n > 0 ? n : '…';
    if (n <= 0) clearInterval(timer);
  }, 1000);
}

function endArena() {
  if (G.ended) return;
  G.ended = true; G.busy = true;
  clearInterval(CHRONO);
  const record = G.kills > S.chronoBest;
  if (record) S.chronoBest = G.kills;
  if (G.kills >= 10) grant('speed');
  save();
  banner('TEMPS ÉCOULÉ !', 'red', true);
  setTimeout(() => {
    if (record && G.kills) FX.confetti();
    const fromXP = S.xp - G.xp;
    openModal(`
      <h2>${record && G.kills ? '⏱ NOUVEAU RECORD !' : '⏱ TEMPS ÉCOULÉ'}</h2>
      <div class="center sub">Record de l’Arène : ${S.chronoBest} K.O.</div>
      ${rowsHTML([['Monstres K.O.', G.kills], ['Erreurs', G.errors], ['Meilleur combo', '×' + G.maxCombo], ['XP GAGNÉS', '+0', 'tot']])}
      ${rankHTML()}${recapHTML(G.missed)}
      <div class="res-menu" id="rm"></div>`, { onKey: e => m.key(e) });
    const m = Menu($('#rm'), [
      { label: '↻ Rejouer', action: startArena },
      { label: '▶ Carte', action: () => go('s-map', enterMap) },
    ], { cls: 'pbtn', horizontal: true });
    animateResults(0, G.xp, fromXP);
  }, 1600);
}

function dojoResults() {
  const fromXP = S.xp - G.xp;
  openModal(`
    <h2>🥋 ENTRAÎNEMENT TERMINÉ</h2>
    <div class="center sub">Toutes les questions du Dojo sont maîtrisées. Erreurs restantes : ${S.mistakes.length}</div>
    ${rowsHTML([['Questions revues', G.total], ['Nouvelles erreurs', G.errors], ['XP GAGNÉS', '+0', 'tot']])}
    ${rankHTML()}${recapHTML(G.missed)}
    <div class="res-menu" id="rm"></div>`, { onKey: e => m.key(e) });
  const m = Menu($('#rm'), [
    { label: '▶ Carte', action: () => go('s-map', enterMap) },
    ...(S.mistakes.length ? [{ label: '↻ Encore', action: startDojo }] : []),
  ], { cls: 'pbtn', horizontal: true });
  animateResults(0, G.xp, fromXP);
}

function showEnding() {
  go('s-dialog', () => startDialog(ENDING.map(text => ({ text })), {
    theme: 'plains', chip: 'ÉPILOGUE',
    end: { label: '🗺 Retour au royaume', action: () => go('s-map', enterMap) },
  }));
}
