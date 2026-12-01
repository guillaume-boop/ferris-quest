/* Boss final en mode chantier : le joueur écrit le client/serveur TCP JSON, mission par mission. */

const nombreMissions = () => CHANTIER_MISSIONS.length;
const missionCourante = () => CHANTIER_MISSIONS[G.i];
const missionFaite = mission => S.forge.faites.includes(mission.id);
const codeDuJoueur = mission => S.forge.codes[mission.id] ?? mission.starter;

function premiereMissionAFaire() {
  const index = CHANTIER_MISSIONS.findIndex(mission => !missionFaite(mission));
  return index < 0 ? nombreMissions() - 1 : index;
}

function startForge(L) {
  bossWarning(L).then(() => go('s-battle', () => setupBattle({
    mode: 'forge', L, total: nombreMissions(), correct: S.forge.faites.length, theme: L.theme,
    mon: { name: L.monster.name, spr: levelSprite(L), attacks: L.attacks, boost: 2 },
  })));
}

function chantierPages(L) {
  return [
    ...L.intro.map(text => ({ text })),
    {
      text: '<span class="hl">« Le sujet » (TP du 6 octobre)</span><br>Une crate <code>my_crate</code> : une bibliothèque qui définit un mini-protocole, et deux binaires qui l’utilisent. Chaque message est du JSON précédé de sa taille :',
      code: C(`
src/lib.rs          Request, Response, send(), recv()
src/bin/server.rs   écoute sur 127.0.0.1:7878, un thread par client
src/bin/client.rs   envoie 6 requêtes, affiche les réponses

trame : [taille : u32 big endian][JSON de cette taille]
Request  { id: 3, name: "client-3", values: [1, 2, 3] }
Response { id: 3, greeting: "Bonjour client-3 !", sum: 6 }`),
    },
    {
      text: `Le chantier compte ${nombreMissions()} missions, dans l’ordre : cargo → lib.rs (protocole) → server.rs → client.rs. Chaque mission indique le critère du barème qu’elle rapporte.`,
      tip: 'Le bouton <b>Compiler</b> (Ctrl+Entrée) vérifie ton code. Les indices sont gratuits ; regarder la solution coûte des étoiles. À la fin, tu récupères ton projet (script shell) et tu le lances pour de vrai.',
    },
    {
      speaker: L.monster.name.toUpperCase(), monster: levelSprite(L), monsterScale: 6,
      text: L.taunt,
      actions: [
        { label: '⚒ OUVRIR LE CHANTIER', action: () => startForge(L) },
        { label: '📖 Grimoire (rappels réseau)', action: () => openGrimoire(L) },
        { label: '🗺 Retour à la carte', action: () => go('s-map', enterMap) },
      ],
    },
  ];
}

/* ---------- Affichage d'une mission ---------- */
function afficherMission(index) {
  G.i = index;
  G.answered = false;
  G.busy = false;
  const mission = missionCourante();
  const estTerminal = mission.fichier === 'terminal';
  $('#q-speed').classList.add('hide');
  $('#q-res').className = 'q-res';
  $('#q-tag').textContent = `Mission ${index + 1}/${nombreMissions()} · ${mission.fichier}`;
  $('#q-count').textContent = mission.bareme;
  $('#q-text').textContent = mission.titre;
  $('#q-code').innerHTML = `<div class="brief">${mission.brief}</div>`;
  $('#q-area').innerHTML = `
    <div class="plan-chantier">${planDuChantier()}</div>
    ${estTerminal ? '' : `<details class="contexte"><summary>📄 ${mission.fichier} jusqu’ici</summary>${pre(contexteDuFichier(mission))}</details>`}
    <div class="zone-code ${estTerminal ? 'terminal' : ''}">
      <pre class="surbrillance" aria-hidden="true"></pre>
      <textarea id="editeur" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
    </div>
    <div class="actions-chantier">
      <button class="pbtn" id="btn-compiler">▶ Compiler</button>
      <button class="pbtn dark small" id="btn-indice">💡 Indice</button>
      <button class="pbtn dark small" id="btn-solution">📖 Solution</button>
      <button class="pbtn dark small" id="btn-recommencer">↺ Recommencer</button>
      <button class="pbtn dark small" id="btn-exporter">⬇ Exporter le projet</button>
      <span class="tiny clavier">Ctrl+Entrée pour compiler · Tab pour indenter</span>
    </div>
    <div class="console" id="console"><div class="cmd">$ en attente de compilation…</div></div>`;

  $$('.plan-chantier button').forEach(bouton => bouton.onclick = () => afficherMission(+bouton.dataset.index));
  $('#btn-compiler').onclick = compiler;
  $('#btn-indice').onclick = montrerIndice;
  $('#btn-solution').onclick = proposerSolution;
  $('#btn-recommencer').onclick = () => { remplirEditeur(mission.starter); ecrireCode(); };
  $('#btn-exporter').onclick = () => telechargerScript('moi');
  brancherEditeur();
  remplirEditeur(codeDuJoueur(mission));
  if (missionFaite(mission)) ecrireLigne('✓ mission déjà validée : tu peux la modifier et recompiler', 'ok');
  setTimeout(() => $('#editeur')?.focus({ preventScroll: true }), 50);
}

function planDuChantier() {
  const derniereAccessible = premiereMissionAFaire();
  let fichierPrecedent = '';
  return CHANTIER_MISSIONS.map((mission, index) => {
    const nomFichier = mission.fichier.split('/').pop();
    const etiquette = nomFichier !== fichierPrecedent ? `<span class="fichier">${nomFichier}</span>` : '';
    fichierPrecedent = nomFichier;
    const classes = [missionFaite(mission) ? 'faite' : '', index === G.i ? 'courante' : ''].join(' ');
    return `${etiquette}<button class="${classes}" data-index="${index}" title="${mission.titre}" ${index > derniereAccessible ? 'disabled' : ''}>${index + 1}</button>`;
  }).join('');
}

function contexteDuFichier(mission) {
  const precedentes = CHANTIER_MISSIONS.slice(0, G.i).filter(autre => autre.fichier === mission.fichier);
  return [CHANTIER_FICHIERS[mission.fichier], ...precedentes.map(autre => codeDuJoueur(autre).trim())].join('\n\n');
}

/* ---------- Éditeur avec coloration Rust ---------- */
function brancherEditeur() {
  const editeur = $('#editeur');
  editeur.addEventListener('input', () => { majSurbrillance(); ecrireCode(); });
  editeur.addEventListener('scroll', () => { $('.surbrillance').scrollLeft = editeur.scrollLeft; });
  editeur.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); compiler(); return; }
    if (e.key === 'Escape') { editeur.blur(); return; }
    e.stopPropagation();
    if (e.key === 'Tab') { e.preventDefault(); insererTexte('    '); }
    if (e.key === 'Enter') {
      e.preventDefault();
      const avantCurseur = editeur.value.slice(0, editeur.selectionStart);
      const ligneCourante = avantCurseur.slice(avantCurseur.lastIndexOf('\n') + 1);
      const indentation = ligneCourante.match(/^\s*/)[0] + (/[{(\[|]\s*$/.test(ligneCourante) ? '    ' : '');
      insererTexte('\n' + indentation);
    }
    if ((e.key === '}' || e.key === ')') && /\n(?: {4})+$/.test(editeur.value.slice(0, editeur.selectionStart))) {
      e.preventDefault();
      editeur.setSelectionRange(editeur.selectionStart - 4, editeur.selectionStart);
      insererTexte(e.key);
    }
  });
}

function insererTexte(texte) {
  const editeur = $('#editeur');
  if (!document.execCommand('insertText', false, texte)) {
    editeur.setRangeText(texte, editeur.selectionStart, editeur.selectionEnd, 'end');
    majSurbrillance();
    ecrireCode();
  }
}

function remplirEditeur(code) {
  const editeur = $('#editeur');
  editeur.value = code;
  majSurbrillance();
}

function majSurbrillance() {
  const editeur = $('#editeur'), surbrillance = $('.surbrillance');
  const estTerminal = missionCourante().fichier === 'terminal';
  surbrillance.innerHTML = (estTerminal ? esc(editeur.value) : hl(editeur.value)) + '\n ';
  editeur.style.height = 'auto';
  editeur.style.height = Math.max(editeur.scrollHeight, 220) + 'px';
}

let sauvegardeDifferee = 0;
function ecrireCode() {
  clearTimeout(sauvegardeDifferee);
  sauvegardeDifferee = setTimeout(() => { S.forge.codes[missionCourante().id] = $('#editeur').value; save(); }, 300);
}

/* ---------- Compilation ---------- */
function ecrireLigne(texte, classe = '') {
  const ligne = document.createElement('div');
  ligne.className = classe;
  ligne.innerHTML = inl(texte);
  $('#console').append(ligne);
  $('#console').scrollTop = $('#console').scrollHeight;
  return ligne;
}

async function compiler() {
  if (G.busy || G.ended) return;
  G.busy = true;
  const mission = missionCourante();
  S.forge.codes[mission.id] = $('#editeur').value;
  save();
  const resultat = evaluerMission(mission, $('#editeur').value);

  $('#console').innerHTML = '';
  ecrireLigne(mission.fichier === 'terminal' ? '$ vérification des commandes…' : `$ cargo build ${mission.fichier.includes('/bin/') ? '--bin ' + mission.fichier.split('/').pop().replace('.rs', '') : '--lib'}`, 'cmd');
  await sleep(250);
  if (resultat.erreurSyntaxe) {
    ecrireLigne(`${mission.fichier}: erreur de syntaxe : ${resultat.erreurSyntaxe}`, 'ko');
  } else {
    for (const { ok, msg } of resultat.resultats) {
      ecrireLigne(`${ok ? '✓' : '✗'} ${msg}`, ok ? 'ok' : 'ko');
      await sleep(30);
    }
  }

  if (resultat.reussi) return missionReussie(mission);

  const nombreErreurs = resultat.erreurSyntaxe ? 1 : resultat.resultats.filter(r => !r.ok).length;
  ecrireLigne(`BUILD FAILED · ${nombreErreurs} point(s) à corriger`, 'ko gros');
  G.errors++;
  G.combo = 0;
  renderCenter();
  await monsterAttack();
  const hero = centerOf($('#b-hero'));
  floater('BUILD FAILED', hero.x, hero.y - hero.h / 2 - 10, 'red big');
  G.busy = false;
}

async function missionReussie(mission) {
  const premiereReussite = !missionFaite(mission);
  const aideeParSolution = S.forge.solutions.includes(mission.id);
  ecrireLigne('BUILD OK', 'ok gros');
  if (premiereReussite) {
    S.forge.faites.push(mission.id);
    G.correct = S.forge.faites.length;
    G.combo++;
    G.maxCombo = Math.max(G.maxCombo, G.combo);
    const gain = aideeParSolution ? 10 : 30 + Math.min(G.combo - 1, 5) * 4;
    G.xp += gain;
    addXP(gain);
    save();
    await heroAttack(!aideeParSolution);
    renderPlates();
    const boss = centerOf($('#b-mon'));
    floater(`+${gain} XP`, boss.x, boss.y - boss.h / 2 - 10, 'gold');
    grant('first');
  }
  if (S.forge.faites.length === nombreMissions()) return victoireChantier();

  G.answered = true;
  G.busy = false;
  const ligne = ecrireLigne('');
  ligne.innerHTML = '<button class="pbtn gold" id="btn-suivante">▶ Mission suivante (Entrée)</button>';
  $('#btn-suivante').onclick = missionSuivante;
  $('#btn-suivante').focus({ preventScroll: true });
}

function missionSuivante() {
  const suivante = CHANTIER_MISSIONS.findIndex((mission, index) => index > G.i && !missionFaite(mission));
  afficherMission(suivante < 0 ? premiereMissionAFaire() : suivante);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Aides ---------- */
function montrerIndice() {
  const mission = missionCourante();
  if (!S.forge.indices.includes(mission.id)) { S.forge.indices.push(mission.id); save(); }
  const ligne = ecrireLigne('', 'aide');
  ligne.innerHTML = `💡 ${mission.indice}`;
}

function proposerSolution() {
  const mission = missionCourante();
  if (S.forge.solutions.includes(mission.id)) return afficherSolution(mission);
  openModal(`<h2>📖 VOIR LA SOLUTION ?</h2>
    <div class="center sub">Ça compte dans le bilan : la mission rapporte moins d’XP et le boss moins d’étoiles. Essaie d’abord l’indice 💡.</div>
    <div class="res-menu" id="menu-solution"></div>`, { onKey: e => menu.key(e) });
  const menu = Menu($('#menu-solution'), [
    { label: 'Annuler', action: closeModal },
    { label: 'Voir la solution', action: () => { S.forge.solutions.push(mission.id); save(); afficherSolution(mission); } },
  ], { cls: 'pbtn dark', horizontal: true });
}

function afficherSolution(mission) {
  openModal(`<h2>📖 SOLUTION : ${mission.titre.toUpperCase()}</h2>${pre(mission.solution)}<div class="res-menu" id="menu-solution"></div>`,
    { cls: 'wide', onKey: e => { if (e.key === 'Escape') closeModal(); else menu.key(e); } });
  const menu = Menu($('#menu-solution'), [
    { label: 'Fermer', action: closeModal },
    { label: 'Copier dans l’éditeur', action: () => { closeModal(); remplirEditeur(mission.solution); ecrireCode(); } },
  ], { cls: 'pbtn dark', horizontal: true });
}

function telechargerScript(source, apresFermeture = closeModal) {
  const script = scriptDuProjet(mission => source === 'moi' ? codeDuJoueur(mission) : mission.solution);
  const nom = source === 'moi' ? 'creer-my-crate.sh' : 'creer-my-crate-reference.sh';
  const telecharger = () => {
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(new Blob([script], { type: 'text/x-shellscript' }));
    lien.download = nom;
    lien.click();
    URL.revokeObjectURL(lien.href);
  };
  openModal(`<h2>⬇ ${nom.toUpperCase()}</h2>
    <div class="center sub">Copie ce script dans un fichier <code>${nom}</code> sur ton ordi, puis lance <code>sh ${nom}</code>.</div>
    <pre class="code script-export" id="script-export">${esc(script)}</pre>
    <div class="res-menu" id="menu-export"></div>`,
    { cls: 'wide', onKey: e => { if (e.key === 'Escape') apresFermeture(); else menu.key(e); } });
  const menu = Menu($('#menu-export'), [
    { label: 'Fermer', action: apresFermeture },
    { label: '📋 Copier', action: b => {
      const ok = () => { b.textContent = 'Copié ✓'; };
      const selectionner = () => { const r = document.createRange(); r.selectNodeContents($('#script-export')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Sélectionné : copie-le'; };
      try { navigator.clipboard.writeText(script).then(ok, selectionner); } catch { selectionner(); }
    } },
    { label: '💾 Télécharger', action: telecharger },
  ], { cls: 'pbtn dark', horizontal: true });
}

/* ---------- Fin du chantier ---------- */
async function victoireChantier() {
  G.busy = true;
  G.ended = true;
  const boss = $('#b-mon');
  boss.classList.remove('idle', 'enraged');
  explodeSprite(boss);
  shake(14);
  await sleep(900);
  banner('PROTOCOLE OK !', '', true);
  FX.confetti();
  await sleep(1600);
  resultatsChantier();
}

function resultatsChantier() {
  const L = G.L, nombreSolutions = S.forge.solutions.length;
  const etoiles = nombreSolutions === 0 ? 3 : nombreSolutions <= 3 ? 2 : 1;
  const bonus = etoiles * 20 + 100;
  const premiereVictoire = !starsOf(L);
  const xpAvant = S.xp - G.xp;
  G.xp += bonus;
  addXP(bonus);
  S.levels[L.id] = { stars: Math.max(starsOf(L), etoiles) };
  S.stats.wins++;
  save();
  grant('api');
  if (nombreSolutions === 0) grant('perfect');
  if (LEVELS.every(l => starsOf(l) === 3)) grant('stars');

  openModal(`
    <h2>🏆 PROTOCOLE RESTAURÉ !</h2>
    <div class="center sub">Tu as écrit le client et le serveur TCP. Télécharge ta crate et lance-la pour de vrai.</div>
    <div class="res-stars" id="rs"></div>
    ${rowsHTML([['Missions', `${nombreMissions()}/${nombreMissions()}`], ['Compilations ratées', G.errors],
      ['Indices', S.forge.indices.length], ['Solutions consultées', nombreSolutions], ['Bonus', '+' + bonus], ['XP GAGNÉS', '+0', 'tot']])}
    ${rankHTML()}
    <div class="center sub">Puis : <code>sh creer-my-crate.sh</code>, <code>cd my_crate &amp;&amp; cargo run --bin server</code> et, dans un 2e terminal, <code>cargo run --bin client</code></div>
    <div class="res-menu" id="rm"></div>`, { onKey: e => menu.key(e) });
  const suite = () => premiereVictoire ? showEnding() : go('s-map', enterMap);
  const menu = Menu($('#rm'), [
    { label: '⬇ Mon code', action: () => telechargerScript('moi', suite) },
    { label: '⬇ Référence', action: () => telechargerScript('reference', suite) },
    { label: premiereVictoire ? '▶ Épilogue' : '▶ Carte', action: suite },
  ], { cls: 'pbtn', horizontal: true });
  animateResults(etoiles, G.xp, xpAvant);
}

function forgeKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); return pauseMenu(); }
  if (document.activeElement?.id === 'editeur' || G.busy) return;
  if (G.answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); missionSuivante(); }
}
