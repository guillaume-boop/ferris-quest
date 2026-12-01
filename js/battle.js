/* Combat : lancement des modes, affichage des questions, contrôles. La résolution est dans combat.js. */

let G = null;          // état du combat en cours
let CHRONO = 0;        // intervalle du mode Arène
const cur = () => G.queue[G.i];

/* ---------- Lancement des modes ---------- */
function startBattle(L) {
  if (L.boss) return startForge(L);
  const run = () => go('s-battle', () => setupBattle({
    mode: 'level', L, queue: [...L.questions], total: L.questions.length, hearts: L.boss ? 4 : 3, theme: L.theme,
    mon: { name: L.monster.name, spr: levelSprite(L), attacks: L.attacks, morph: L.morph, boost: L.boss ? 2 : 1 },
  }));
  if (L.boss) bossWarning(L).then(run); else run();
}

function startArena() {
  const pool = ALLQ.filter(q => isUnlocked(LEVELS.indexOf(q.lvl)));
  go('s-battle', () => setupBattle({
    mode: 'chrono', queue: shuffle(pool), pool, total: 1, theme: 'arena', time: 60,
    mon: arenaMonster(0),
  }));
}
const arenaMonster = n => ({ name: pick(ARENA_NAMES), spr: arenaSprite(n), boost: 1, attacks: ['Bug imprévu', 'Crash soudain', 'Stack overflow'] });

function startDojo() {
  const qs = S.mistakes.map(id => QMAP[id]).filter(Boolean);
  if (!qs.length) return popup('🥋', 'Dojo', 'Aucune erreur à revoir !');
  go('s-battle', () => setupBattle({
    mode: 'dojo', queue: shuffle(qs), total: qs.length, theme: 'dojo',
    mon: { name: 'Mannequin du Dojo', spr: dummySprite(), boost: 1, attacks: ['Coup de bâton', 'Rappel douloureux', 'Leçon oubliée'] },
  }));
}

async function bossWarning(L) {
  const w = $('#warn');
  $('#warn-sub').innerHTML = `${L.monster.name.toUpperCase()}<br>APPROCHE…`;
  w.classList.add('on');
  await sleep(2600);
  w.classList.remove('on');
}

/* ---------- Mise en place ---------- */
function setupBattle(cfg) {
  clearInterval(CHRONO);
  G = Object.assign({ i: 0, combo: 0, maxCombo: 0, xp: 0, correct: 0, errors: 0, kills: 0, missed: [],
    answered: true, busy: true, ended: false, paused: false, hearts: 0 }, cfg);
  G.maxHearts = G.hearts;
  const st = $('#stage');
  st.classList.remove('dead', 'hurt');
  $('#b-hero').className = 'px sprite hero idle';
  st.style.backgroundImage = `url(${backdrop(G.theme)})`;
  $('#b-banner').className = 'banner';
  ['#q-text', '#q-code', '#q-area', '#q-tag', '#q-count'].forEach(s => $(s).innerHTML = '');
  $('#q-res').className = 'q-res';
  $('#q-speed').classList.add('hide');
  layoutBattle();
  setMonster(G.mon.spr, true);
  renderPlates();
  FX.resize(); FX.clear();
  (async () => {
    await sleep(350);
    banner({ chrono: 'ARÈNE : 60 S !', dojo: 'ENTRAÎNEMENT', forge: 'CHANTIER !' }[G.mode] || 'COMBAT !', 'cyan');
    await sleep(1100);
    if (G.mode === 'chrono') startChrono();
    G.busy = false;
    if (G.mode === 'forge') afficherMission(premiereMissionAFaire());
    else renderQ();
  })();
}

function battleScale() { return clamp(Math.floor($('#stage').clientWidth / 170), 3, 7); }
function layoutBattle() {
  const s = battleScale();
  setSprite($('#b-hero'), heroSprite(), s);
  const mon = $('#b-mon');
  if (mon._spr) setSprite(mon, mon._spr, s + (G?.mon.boost || 0));
  // ombres au sol
  [['#b-hero', '#shad-hero', 'left'], ['#b-mon', '#shad-mon', 'right']].forEach(([sp, sh, side]) => {
    const w = $(sp).offsetWidth, el = $(sh);
    el.style.width = w * .8 + 'px';
    el.style[side] = `calc(13% + ${w * .1}px)`;
  });
  if (SCREEN === 's-battle') FX.resize();
}

function setMonster(spr, intro) {
  const mon = $('#b-mon');
  mon.className = 'px sprite mon idle';
  setSprite(mon, spr, battleScale() + (G.mon.boost || 0));
  layoutBattle();
  if (intro) mon.animate([{ transform: 'translateX(220px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'steps(6,end)' });
}

function renderPlates() {
  const r = rankOf(S.xp);
  $('#b-lv').textContent = `NIV ${r.i + 1}`;
  const h = $('#b-hearts');
  if (G.mode === 'level') h.innerHTML = Array.from({ length: G.maxHearts }, (_, i) => imgTag(heartSprite(i < G.hearts), 3)).join('');
  else if (G.mode === 'chrono') h.textContent = `K.O. × ${G.kills}`;
  else if (G.mode === 'forge') h.textContent = `🔨 ${G.correct}/${G.total} MISSIONS`;
  else h.textContent = '∞ DOJO';
  $('#b-mname').textContent = G.mon.name.toUpperCase();
  const total = G.mode === 'chrono' ? 1 : G.total, left = G.mode === 'chrono' ? 1 : G.total - G.correct;
  const hp = $('#b-hp');
  hp.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < left ? '' : 'off'}"></i>`).join('');
  hp.classList.toggle('low', G.mode !== 'chrono' && left > 0 && left <= Math.ceil(total * .25));
  renderCenter();
}

function renderCenter() {
  const t = G.mode === 'chrono' ? `<div class="chrono-t ${G.time <= 10 ? 'low' : ''}">${Math.ceil(G.time)}</div>` : '';
  const c = G.combo >= 2 ? `<span class="combo-txt pop">COMBO ×${G.combo}</span>` : '';
  $('#b-center').innerHTML = t + c;
}

function startChrono() {
  CHRONO = setInterval(() => {
    if (G.paused || G.ended) return;
    G.time -= .1;
    if (Math.abs(G.time - Math.round(G.time)) < .05) renderCenter();
    if (G.time <= 0) { G.time = 0; renderCenter(); endArena(); }
  }, 100);
}

/* ---------- Affichage d'une question ---------- */
const SPEED = { t0: 0, dur: 0 };
function renderQ() {
  const q = cur();
  G.answered = false; G.opts = null; G.order = null; G.sel = 0;
  $('#q-res').className = 'q-res'; $('#q-res').innerHTML = '';
  $('#q-tag').textContent = TYPE_LABEL[q.type] + (G.mode !== 'level' ? ` · ${q.lvl.boss ? 'BOSS' : 'M' + q.lvl.num}` : '');
  $('#q-count').textContent = G.mode === 'chrono' ? `K.O. ×${G.kills}` : `DÉFI ${G.correct + 1}/${G.total}`;
  $('#q-text').innerHTML = q.q;
  $('#q-code').innerHTML = q.code ? pre(q.code) : '';
  const area = $('#q-area');
  area.innerHTML = '';

  if (q.type === 'qcm' || q.type === 'tf') {
    const opts = q.type === 'tf'
      ? [{ html: 'VRAI', ok: q.answer === true }, { html: 'FAUX', ok: q.answer === false }]
      : shuffle(q.choices.map((c, i) => ({ html: inl(c), ok: i === q.answer })));
    const box = document.createElement('div');
    box.className = 'opts' + (q.type === 'tf' ? ' two' : '');
    opts.forEach((o, k) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = `<span class="num">${k + 1}</span><span>${o.html}</span>`;
      b.onmouseenter = () => selOpt(k);
      b.onclick = () => chooseOpt(k);
      box.append(b); o.el = b;
    });
    area.append(box);
    G.opts = opts; selOpt(0);
  } else if (q.type === 'fill') {
    area.innerHTML = `<div class="term" id="term"><span>&gt;</span><input id="fill-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ta réponse…"><button class="pbtn small" id="fill-ok">OK</button></div>
      <div class="hint">Tape uniquement ce qui remplace le <span class="blank">?</span> puis Entrée.</div>`;
    const inp = $('#fill-in');
    const check = () => {
      if (G.answered || G.busy || !inp.value.trim()) return;
      const norm = s => s.trim().replace(/^["'`]+|["'`]+$/g, '').replace(/\s+/g, ' ');
      const ok = q.answer.some(a => norm(a) === norm(inp.value));
      $('#term').classList.add(ok ? 'good' : 'bad');
      inp.disabled = true; $('#fill-ok').disabled = true;
      onAnswer(ok);
    };
    $('#fill-ok').onclick = check;
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); check(); } };
    setTimeout(() => inp.focus({ preventScroll: true }), 30);
  } else renderOrder(q, area);

  startSpeed(q);
}

function selOpt(k) {
  if (G.answered || !G.opts) return;
  G.sel = (k + G.opts.length) % G.opts.length;
  G.opts.forEach((o, j) => o.el.classList.toggle('sel', j === G.sel));
}
function chooseOpt(k) {
  if (G.answered || G.busy) return;
  const o = G.opts[k];
  G.opts.forEach(x => {
    x.el.disabled = true; x.el.classList.remove('sel');
    if (x.ok) x.el.classList.add('good'); else if (x !== o) x.el.classList.add('dim');
  });
  if (!o.ok) o.el.classList.add('bad');
  onAnswer(o.ok);
}

function renderOrder(q, area) {
  const fresh = () => { let p = shuffle(q.lines.map(l => l.trim())); if (p.join() === q.lines.map(l => l.trim()).join()) p.reverse(); return p; };
  let pool = fresh(); const picked = [];
  area.innerHTML = `<div class="slots" id="slots"></div><div class="pool" id="pool"></div>
    <div class="order-foot"><button class="pbtn dark small" id="o-reset">↺ Recommencer</button><button class="pbtn" id="o-ok" disabled>Valider</button></div>`;
  const tile = (txt, label, fn) => { const b = document.createElement('button'); b.className = 'tile'; b.innerHTML = `<span class="ti">${label}</span><span>${hl(txt)}</span>`; b.onclick = fn; return b; };
  const draw = () => {
    $('#slots').innerHTML = ''; $('#pool').innerHTML = '';
    picked.forEach((t, k) => $('#slots').append(tile(t, k + 1 + '.', () => { if (!G.answered) { picked.splice(k, 1); pool.push(t); draw(); } })));
    pool.forEach((t, k) => $('#pool').append(tile(t, `[${k + 1}]`, () => G.order.pickPool(k))));
    $('#pool').hidden = !pool.length;
    $('#o-ok').disabled = pool.length > 0;
  };
  G.order = {
    pickPool(k) { if (G.answered || k >= pool.length) return; picked.push(pool.splice(k, 1)[0]); draw(); },
    undo() { if (!G.answered && picked.length) { pool.push(picked.pop()); draw(); } },
    validate() {
      if (G.answered || G.busy || pool.length) return;
      $('#o-ok').disabled = true;
      onAnswer(picked.join('\n') === q.lines.map(l => l.trim()).join('\n'));
    },
  };
  $('#o-reset').onclick = () => { if (!G.answered) { pool = fresh(); picked.length = 0; draw(); } };
  $('#o-ok').onclick = () => G.order.validate();
  draw();
}

// barre verte : bonus RAPIDE si on répond avant la fin (hors Arène)
function startSpeed(q) {
  const el = $('#q-speed'), bar = el.querySelector('i');
  if (G.mode === 'chrono') { el.classList.add('hide'); SPEED.dur = 0; return; }
  el.classList.remove('hide');
  SPEED.dur = { qcm: 15, tf: 10, fill: 25, order: 40 }[q.type] * 1000;
  SPEED.t0 = performance.now();
  bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
  bar.style.transition = `width ${SPEED.dur}ms linear`; bar.style.width = '0%';
}
const speedLeft = () => SPEED.dur ? SPEED.dur - (performance.now() - SPEED.t0) : 0;
function stopSpeed() { const bar = $('#q-speed i'); const w = getComputedStyle(bar).width; bar.style.transition = 'none'; bar.style.width = w; }

/* ---------- Contrôles ---------- */
function battleKey(e) {
  if (!G || G.ended) return;
  if (G.mode === 'forge') return forgeKey(e);
  if (e.key === 'Escape') { e.preventDefault(); return pauseMenu(); }
  if (G.busy) return;
  if (G.answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQ(); } return; }
  if (G.opts) {
    if (['ArrowUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); selOpt(G.sel - 1); }
    else if (['ArrowDown', 'ArrowRight'].includes(e.key)) { e.preventDefault(); selOpt(G.sel + 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseOpt(G.sel); }
    else if (/^[1-9]$/.test(e.key) && +e.key <= G.opts.length) { e.preventDefault(); selOpt(+e.key - 1); chooseOpt(+e.key - 1); }
  } else if (G.order) {
    if (/^[1-9]$/.test(e.key)) G.order.pickPool(+e.key - 1);
    else if (e.key === 'Backspace') { e.preventDefault(); G.order.undo(); }
    else if (e.key === 'Enter') { e.preventDefault(); G.order.validate(); }
  }
}

function pauseMenu() {
  if (!G || G.ended || MODAL) return;
  G.paused = true;
  openModal(`<h2>PAUSE</h2><div class="menu-v" id="pm"></div>`, {
    onKey: e => { if (e.key === 'Escape') closeModal(); else m.key(e); },
    onClose: () => { if (G) G.paused = false; },
  });
  const m = Menu($('#pm'), [
    { label: '▶ Reprendre', action: closeModal },
    { label: '📖 Voir le grimoire', action: () => { const L = G.L || cur().lvl; closeModal(); G.paused = true; openGrimoire(L); MODAL.onClose = () => { G.paused = false; }; } },
    { label: '🏳 Abandonner', action: () => { G.ended = true; clearInterval(CHRONO); go('s-map', enterMap); } },
  ]);
}
