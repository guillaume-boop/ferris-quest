/* Résolution d'une réponse : attaques animées, dégâts, combos, enchaînement. */

async function onAnswer(ok) {
  if (G.answered) return;
  G.answered = true; G.busy = true;
  const q = cur(), fast = G.mode !== 'chrono' && speedLeft() > 0;
  stopSpeed();
  let gain = 0;
  const crit = ok && G.combo + 1 >= 3;

  if (ok) {
    G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
    S.stats.correct++;
    gain = G.mode === 'chrono' ? 5 + Math.min(G.combo, 5) : 10 + Math.min(G.combo - 1, 5) * 2 + (fast ? 5 : 0);
    G.xp += gain; addXP(gain);
    S.bestCombo = Math.max(S.bestCombo, G.combo);
    const mi = S.mistakes.indexOf(q.id);
    if (mi >= 0) { S.mistakes.splice(mi, 1); if (G.mode === 'dojo') S.fixed++; }
    save();
    await heroAttack(crit);
    G.correct++;
    const c = centerOf($('#b-mon'));
    floater(`+${gain} XP`, c.x, c.y - c.h / 2 - 10, 'gold');
    if (fast) setTimeout(() => floater('RAPIDE !', c.x, c.y - c.h / 2 - 34, 'green'), 200);
    if (G.combo === 5 || G.combo === 10) banner(`COMBO ×${G.combo} !`, '');
    grant('first');
    if (G.combo >= 5) grant('combo5');
    if (G.combo >= 10) grant('combo10');
    if (S.fixed >= 5) grant('review');

    if (G.mode === 'chrono') {
      G.kills++;
      renderPlates();
      await arenaKO();
      G.busy = false;
      if (!G.ended) nextQ();
      return;
    }
    renderPlates();
    const mon = $('#b-mon');
    if (G.correct >= G.total) { mon.classList.remove('idle', 'enraged'); mon.classList.add('ko'); floater('K.O. !', c.x, c.y, 'red big'); }
    else if (G.mon.morph) morph();
    else if (G.total - G.correct <= Math.ceil(G.total * .25)) mon.classList.add('enraged');
  } else {
    G.combo = 0; G.errors++; S.stats.wrong++;
    if (!S.mistakes.includes(q.id)) S.mistakes.push(q.id);
    if (!G.missed.includes(q)) G.missed.push(q);
    // la question reviendra (une seule copie en attente)
    if (G.mode !== 'chrono' && G.queue.indexOf(q, G.i + 1) === -1) G.queue.push(q);
    save();
    renderCenter();
    await monsterAttack();
    const h = centerOf($('#b-hero'));
    if (G.mode === 'level') {
      G.hearts--;
      renderPlates();
      floater('−1 ❤', h.x, h.y - h.h / 2 - 10, 'red big');
      if (G.hearts <= 0) $('#b-hero').classList.add('ko');
    } else if (G.mode === 'chrono') {
      G.time = Math.max(0, G.time - 5);
      renderCenter();
      floater('−5 s', h.x, h.y - h.h / 2 - 10, 'red big');
    }
  }
  if (G.ended) return;
  showResult(ok, gain, crit, fast);
  G.busy = false;
}

async function heroAttack(crit) {
  const hero = $('#b-hero'), mon = $('#b-mon');
  lunge(hero, 36, -10);
  await sleep(120);
  await projectile(hero, mon, crit ? 'crit' : '', crit ? '#ffd25a' : '#ffc49a');
  flash(mon);
  shake(crit ? 11 : 5);
  const c = centerOf(mon);
  FX.burst(c.x, c.y, crit ? ['#fff3b0', '#ffd25a', '#ffffff'] : ['#ffe6d6', '#ff7a3d', '#ffffff'], crit ? 40 : 20, crit ? 7 : 5);
  if (crit) floater('CRITIQUE !', c.x, c.y - 20, 'gold big');
  lunge(mon, 16, 0, 300);
  await sleep(280);
}

async function monsterAttack() {
  const hero = $('#b-hero'), mon = $('#b-mon');
  lunge(mon, -60, -12, 420);
  await sleep(150);
  await projectile(mon, hero, 'evil', '#ff6b7a');
  const st = $('#stage');
  st.classList.remove('hurt'); void st.offsetWidth; st.classList.add('hurt');
  flash(hero, true);
  shake(10);
  const c = centerOf(hero);
  FX.burst(c.x, c.y, ['#ff4d5e', '#ff9aa5', '#ffffff'], 24);
  lunge(hero, -18, 0, 300);
  await sleep(300);
}

// Canard Polymorphe : change de forme à chaque coup
function morph() {
  const mon = $('#b-mon'), c = centerOf(mon);
  FX.burst(c.x, c.y, ['#ffffff', '#fff1a8', '#ffd23f'], 30, 4);
  setMonster(levelSprite(G.L, G.correct), false);
  if (G.total - G.correct <= Math.ceil(G.total * .25)) mon.classList.add('enraged');
}

async function arenaKO() {
  const mon = $('#b-mon');
  explodeSprite(mon);
  shake(8);
  await sleep(380);
  G.mon = arenaMonster(G.kills);
  setMonster(G.mon.spr, true);
  renderPlates();
  await sleep(300);
}

function showResult(ok, gain, crit, fast) {
  const q = cur(), r = $('#q-res');
  let h = ok
    ? `<div class="msg good">▶ FERRIS utilise ${pick(HERO_ATTACKS)} !${crit ? ' <span class="crit">COUP CRITIQUE !</span>' : ''}</div>`
    : `<div class="msg bad">▶ ${G.mon.name} utilise « ${pick(G.mon.attacks)} » !${G.mode === 'level' ? ' −1 ❤' : G.mode === 'chrono' ? ' −5 s' : ''}</div>`;
  if (!ok) h += `<div class="ans-label">Bonne réponse :</div>${q.type === 'qcm' || q.type === 'tf' ? `<div class="ans">${correctHtml(q)}</div>` : correctHtml(q)}`;
  if (q.explain) h += `<div class="exp">📜 ${q.explain}</div>`;
  const note = ok
    ? `+${gain} XP${fast ? ' · RAPIDE' : ''}${G.combo >= 2 ? ' · COMBO ×' + G.combo : ''}`
    : G.mode === 'chrono' ? '' : '↻ Cette question reviendra';
  const label = G.mode === 'level' && G.hearts <= 0 ? '▶ …' : G.mode !== 'chrono' && G.correct >= G.total ? '▶ ACHEVER !' : '▶ SUITE';
  h += `<div class="row"><span class="xpgain">${note}</span><button class="pbtn ${ok ? '' : 'gold'}" id="res-next">${label}</button></div>`;
  r.innerHTML = h;
  r.className = 'q-res on';
  $('#res-next').onclick = nextQ;
  r.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function nextQ() {
  if (!G || G.busy || G.ended || !G.answered) return;
  if (G.mode === 'level' && G.hearts <= 0) return gameOver();
  if (G.mode !== 'chrono' && G.correct >= G.total) return victory();
  G.i++;
  if (G.mode === 'chrono' && G.i >= G.queue.length) G.queue = G.queue.concat(shuffle(G.pool));
  renderQ();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
