/* Dialogues façon RPG : texte machine à écrire, leçon page par page, apparition du monstre. */

const DLG = { pages: [], i: 0, typing: false, timer: 0, finish: null, menu: null };

// pages : [{ text, code?, tip?, full?, speaker?, monster?: sprite, actions?: [{label, action}] }]
function startDialog(pages, { theme, chip = '', end } = {}) {
  if (end) pages[pages.length - 1].actions = [end];
  DLG.pages = pages; DLG.i = 0; DLG.chip = chip;
  $('#dlg-stage').style.backgroundImage = `url(${backdrop(theme)})`;
  setSprite($('#dlg-sensei'), senseiSprite(), 7);
  renderPage();
}

function renderPage() {
  const p = DLG.pages[DLG.i];
  const isMon = !!p.monster;
  $('#dlg-name').textContent = p.speaker || 'MAÎTRE FERRIS';
  $('#dlg-name').classList.toggle('red', isMon);
  $('#dlg-chip').textContent = `${DLG.chip}${DLG.chip ? ' · ' : ''}${DLG.i + 1}/${DLG.pages.length}`;
  $('#dlg-skip').hidden = DLG.i >= DLG.pages.length - 1;
  const mon = $('#dlg-mon');
  if (isMon) {
    setSprite(mon, p.monster, p.monsterScale || 6);
    mon.classList.remove('on'); void mon.offsetWidth; mon.classList.add('on');
    $('#dlg-stage').animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250, easing: 'steps(3,end)' });
  } else mon.classList.remove('on');

  const extra = $('#dlg-extra');
  extra.className = 'dlg-extra'; extra.innerHTML = '';
  $('#dlg-actions').innerHTML = ''; DLG.menu = null;
  $('#dlg-next').hidden = true;
  $('#dlg-prev').disabled = DLG.i === 0;

  typeHTML($('#dlg-text'), p.text, () => {
    if (p.code || p.tip) {
      extra.innerHTML = `${p.code ? `<pre class="code">${p.full ? '<button class="pbtn small dark copy">Copier</button>' : ''}${hl(p.code)}</pre>` : ''}${p.tip ? `<div class="tip">💡 ${p.tip}</div>` : ''}`;
      extra.classList.add('show');
      extra.querySelector('.copy')?.addEventListener('click', e => {
        e.stopPropagation();
        navigator.clipboard.writeText(p.code).then(() => { e.target.textContent = 'Copié ✓'; });
      });
    }
    if (p.actions) DLG.menu = Menu($('#dlg-actions'), p.actions);
    else $('#dlg-next').hidden = false;
  });
}

function typeHTML(el, html, done) {
  clearInterval(DLG.timer);
  el.innerHTML = html;
  const nodes = [];
  const walk = n => n.childNodes.forEach(c => { if (c.nodeType === 3) { nodes.push([c, c.textContent]); c.textContent = ''; } else walk(c); });
  walk(el);
  let ni = 0, ci = 0, ended = false;
  const end = () => { if (ended) return; ended = true; clearInterval(DLG.timer); DLG.typing = false; done(); };
  DLG.finish = () => { nodes.forEach(([n, t]) => n.textContent = t); end(); };
  DLG.typing = true;
  DLG.timer = setInterval(() => {
    for (let k = 0; k < 2; k++) {
      if (ni >= nodes.length) return end();
      const [n, t] = nodes[ni];
      n.textContent = t.slice(0, ++ci);
      if (ci >= t.length) { ni++; ci = 0; }
    }
  }, 18);
}

function dlgNext() {
  if (DLG.typing) return DLG.finish();
  if (DLG.menu) return;
  if (DLG.i < DLG.pages.length - 1) { DLG.i++; renderPage(); }
}
function dlgPrev() { if (DLG.i > 0) { DLG.i--; renderPage(); } }
function dlgSkip() { DLG.i = DLG.pages.length - 1; renderPage(); }

function dialogKey(e) {
  if (DLG.menu && !DLG.typing && DLG.menu.key(e)) return;
  if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); dlgNext(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); dlgPrev(); }
  else if (e.key === 'Escape') dlgSkip();
}

/* ---------- Leçon d'un niveau ---------- */
function lessonPages(L) {
  if (L.boss) return chantierPages(L);
  const pages = L.intro.map(text => ({ text }));
  L.lesson.forEach(s => pages.push({
    text: `<span class="hl">« ${s.h} »</span><br>${s.p || 'Observe bien ce code :'}`,
    code: s.code, tip: s.tip, full: s.full,
  }));
  pages.push({
    speaker: L.monster.name.toUpperCase(), monster: levelSprite(L), monsterScale: L.boss ? 6 : 8,
    text: L.taunt,
    actions: [
      { label: '⚔ COMBATTRE !', action: () => startBattle(L) },
      { label: '↺ Relire la leçon', action: () => { DLG.i = 0; renderPage(); } },
      { label: '🗺 Retour à la carte', action: () => go('s-map', enterMap) },
    ],
  });
  return pages;
}
function startLesson(L) {
  go('s-dialog', () => startDialog(lessonPages(L), { theme: L.theme, chip: L.boss ? 'BOSS' : `MODULE ${L.num}` }));
}
