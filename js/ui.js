/* Briques d'interface : écrans, transitions, modales, menus clavier, succès. */

let SCREEN = null;
function show(id) {
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  SCREEN = id;
  if (id === 's-title') Title.start(); else Title.stop();
  window.scrollTo(0, 0);
}

// volet de transition rétro
let wiping = false;
async function go(id, setup) {
  if (wiping) return;
  wiping = true;
  const w = $('#wipe');
  w.className = 'in';
  await sleep(290);
  closeModal();
  show(id);
  setup && setup();
  w.className = 'out';
  await sleep(290);
  w.className = '';
  wiping = false;
}

/* ---------- Modale unique ---------- */
let MODAL = null;
function openModal(html, { onKey, onClose, cls = '' } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="win modal ${cls}">${html}</div>`;
  root.classList.add('on');
  MODAL = { el: root.firstElementChild, onKey, onClose };
  return MODAL.el;
}
function closeModal() {
  const m = MODAL;
  MODAL = null;
  $('#modal-root').classList.remove('on');
  $('#modal-root').innerHTML = '';
  m?.onClose?.();
}

/* ---------- Menu navigable au clavier ---------- */
function Menu(el, items, { cls = 'mi', horizontal = false } = {}) {
  el.innerHTML = '';
  let cur = 0;
  const btns = items.map((it, i) => {
    const b = document.createElement('button');
    b.className = cls;
    b.innerHTML = it.label;
    b.onmouseenter = () => setSel(i);
    b.onclick = () => it.action(b);
    el.append(b);
    return b;
  });
  function setSel(i) {
    cur = (i + items.length) % items.length;
    btns.forEach((b, j) => b.classList.toggle('sel', j === cur));
  }
  setSel(0);
  const prev = horizontal ? ['ArrowLeft'] : ['ArrowUp'], next = horizontal ? ['ArrowRight'] : ['ArrowDown'];
  return {
    btns,
    key(e) {
      if (prev.includes(e.key)) { e.preventDefault(); setSel(cur - 1); return true; }
      if (next.includes(e.key)) { e.preventDefault(); setSel(cur + 1); return true; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btns[cur].click(); return true; }
      return false;
    },
  };
}

/* ---------- Succès & notifications ---------- */
function popup(icon, title, name) {
  const d = document.createElement('div');
  d.className = 'win ach';
  d.innerHTML = `<div class="ach-ic">${icon}</div><div><div class="tag">${title}</div><div class="ach-name">${name}</div></div>`;
  $('#ach-root').append(d);
  setTimeout(() => d.remove(), 3700);
}
function grant(id) {
  if (S.badges.includes(id)) return false;
  S.badges.push(id);
  save();
  const b = BADGES.find(b => b.id === id);
  popup(b.icon, 'Succès débloqué', b.name);
  return true;
}
function addXP(n) {
  const before = rankOf(S.xp).i;
  S.xp += n;
  const r = rankOf(S.xp);
  if (r.i > before) setTimeout(() => popup('⬆️', 'Rang supérieur !', `NIV ${r.i + 1} · ${r.name}`), 400);
}

/* ---------- Grimoire (leçon complète, lecture libre) ---------- */
function openGrimoire(L) {
  const body = L.lesson.map((s, k) => `
    <div class="gsect">
      <h3>${s.h}</h3>
      ${s.p ? `<div>${s.p}</div>` : ''}
      ${s.code ? `<pre class="code">${s.full ? `<button class="pbtn small dark copy" data-k="${k}">Copier</button>` : ''}${hl(s.code)}</pre>` : ''}
      ${s.tip ? `<div class="tip">💡 ${s.tip}</div>` : ''}
    </div>`).join('');
  const el = openModal(`<h2>📖 GRIMOIRE — ${L.boss ? 'BOSS' : 'MODULE ' + L.num}</h2><div class="center sub">${L.title}</div>${body}
    <div class="res-menu"><button class="pbtn" id="g-close">Fermer</button></div>`,
    { cls: 'wide', onKey: e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); closeModal(); } } });
  el.querySelectorAll('.copy').forEach(b => b.onclick = () =>
    navigator.clipboard.writeText(L.lesson[b.dataset.k].code).then(() => { b.textContent = 'Copié ✓'; }));
  $('#g-close').onclick = closeModal;
}

function recapHTML(list) {
  if (!list.length) return '';
  return `<details class="recap"><summary>📜 NOTES À REVOIR (${list.length})</summary>${list.map(q => `
    <div class="item"><div>${q.q}</div>${q.code && q.type !== 'fill' ? pre(q.code) : ''}
      <div class="a">→ ${correctHtml(q)}</div><div class="a">${q.explain || ''}</div></div>`).join('')}</details>`;
}

function correctHtml(q) {
  if (q.type === 'qcm') return inl(q.choices[q.answer]);
  if (q.type === 'tf') return q.answer ? 'VRAI' : 'FAUX';
  if (q.type === 'fill') return pre(q.code.replace('___', q.answer[0]));
  return pre(q.lines.join('\n'));
}

/* ---------- Options ---------- */
function openOptions(onBack) {
  const label = () => [
    `Effet écran CRT : ${S.crt ? 'OUI' : 'NON'}`,
    `Mode libre (tout débloquer) : ${S.free ? 'OUI' : 'NON'}`,
    'Réinitialiser la progression',
    '◀ Retour',
  ];
  let confirmReset = false;
  openModal(`<h2>⚙ OPTIONS</h2><div class="menu-v" id="opt-m"></div><div class="center tiny" id="opt-note"></div>`,
    { onKey: e => { if (e.key === 'Escape') { closeModal(); onBack?.(); } else m.key(e); } });
  const refresh = () => m.btns.forEach((b, i) => b.innerHTML = label()[i]);
  const m = Menu($('#opt-m'), [
    { label: '', action: () => { S.crt = !S.crt; document.body.classList.toggle('nocrt', !S.crt); save(); refresh(); } },
    { label: '', action: () => { S.free = !S.free; save(); refresh(); if (SCREEN === 's-map') renderMap(); } },
    { label: '', action: b => {
      if (!confirmReset) { confirmReset = true; b.innerHTML = '⚠ Sûr ? Valide encore pour TOUT effacer'; return; }
      resetSave(); closeModal(); go('s-title', () => Title.reset());
    } },
    { label: '', action: () => { closeModal(); onBack?.(); } },
  ]);
  refresh();
}
