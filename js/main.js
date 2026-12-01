/* Démarrage : assemble données + histoire, branche les boutons et le clavier. */

LEVELS.forEach(L => Object.assign(L, STORY[L.id]));
const ALLQ = [];
LEVELS.forEach(L => L.questions.forEach((q, i) => { q.id = `${L.id}-${i}`; q.lvl = L; ALLQ.push(q); }));
const QMAP = Object.fromEntries(ALLQ.map(q => [q.id, q]));
S.mistakes = S.mistakes.filter(id => QMAP[id]);
buildPath();

document.body.classList.toggle('nocrt', !S.crt);

// boutons
$('#btn-opts').onclick = () => openOptions();
$('#btn-arena').onclick = startArena;
$('#btn-dojo').onclick = startDojo;
$('#btn-ach').onclick = openTrophies;
$('#btn-title').onclick = () => go('s-title', () => Title.reset());
$('#dlg-box').onclick = e => { if (!e.target.closest('button, pre')) dlgNext(); };
$('#dlg-prev').onclick = e => { e.stopPropagation(); dlgPrev(); };
$('#dlg-skip').onclick = dlgSkip;
$('#b-pause').onclick = pauseMenu;
$('#press').onclick = () => Title.openMenu();

// clavier : modale d'abord, sinon l'écran courant
const SCREEN_KEYS = { 's-title': e => Title.key(e), 's-map': mapKey, 's-dialog': dialogKey, 's-battle': battleKey };
document.addEventListener('keydown', e => {
  if (e.repeat || wiping) return;
  if (MODAL) { MODAL.onKey?.(e); return; }
  SCREEN_KEYS[SCREEN]?.(e);
});

let resizeT = 0;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (SCREEN === 's-battle' && G) layoutBattle(); }, 120); });

show('s-title');
window.__GQ = { get S() { return S; }, get G() { return G; }, LEVELS, ALLQ }; // pour les tests
