/* Moteur du chantier : vérifie le code écrit par le joueur, sans compilateur.
   Code et règles passent par la même normalisation (commentaires retirés, espaces
   gardés uniquement entre deux mots), puis la règle devient une regex. */

// Littéral caractère Rust ('a', '\n') : à distinguer d'une lifetime ('a, 'static).
const CARACTERE_RE = /'(?:[^'\\\n]|\\.)'/y;

function retirerCommentaires(code) {
  let sortie = '', i = 0;
  while (i < code.length) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; continue; }
    if (c === '/' && code[i + 1] === '*') { const fin = code.indexOf('*/', i + 2); i = fin < 0 ? code.length : fin + 2; sortie += ' '; continue; }
    if (c === '"') {
      let j = i + 1;
      while (j < code.length && code[j] !== '"') { if (code[j] === '\\') j++; j++; }
      sortie += code.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (c === "'") {
      CARACTERE_RE.lastIndex = i;
      const m = CARACTERE_RE.exec(code);
      if (m) { sortie += m[0]; i += m[0].length; continue; }
    }
    sortie += c;
    i++;
  }
  return sortie;
}

function normaliserCode(code) {
  return retirerCommentaires(code)
    .replace(/\s+/g, ' ')
    .replace(/ /g, (espace, i, texte) => /[\w◊]/.test(texte[i - 1] || '') && /[\w◊]/.test(texte[i + 1] || '') ? espace : '')
    .trim();
}

const echapperRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function regleEnRegex(motif) {
  const normalise = normaliserCode(motif.replace(/◊/g, 'IDENTIFIANTQUELCONQUE'));
  return new RegExp(echapperRegex(normalise)
    .replace(/IDENTIFIANTQUELCONQUE/g, '\\w+')
    .replace(/…/g, '[\\s\\S]*?'));
}

function verifierSyntaxe(code) {
  const sansTexte = retirerCommentaires(code).replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\\n]|\\.)'/g, '""');
  if (sansTexte.split('""').join('').includes('"')) return 'guillemet non fermé';
  const paires = { ')': '(', ']': '[', '}': '{' }, pile = [];
  let ligne = 1;
  for (const c of sansTexte) {
    if (c === '\n') ligne++;
    if ('([{'.includes(c)) pile.push([c, ligne]);
    if (')]}'.includes(c)) {
      const ouvrant = pile.pop();
      if (!ouvrant || ouvrant[0] !== paires[c]) return `« ${c} » inattendu ligne ${ligne}`;
    }
  }
  if (pile.length) return `« ${pile[pile.length - 1][0]} » ouvert ligne ${pile[pile.length - 1][1]} jamais fermé`;
  return null;
}

// Renvoie { erreurSyntaxe, resultats: [{ ok, msg }], reussi }
function evaluerMission(mission, code) {
  const estTerminal = mission.fichier === 'terminal';
  const erreurSyntaxe = estTerminal ? null : verifierSyntaxe(code);
  const normalise = normaliserCode(code);
  const resultats = mission.regles.map(regle => {
    if (regle.pas) return { ok: !regleEnRegex(regle.pas).test(normalise), msg: regle.msg };
    const motifs = Array.isArray(regle.m) ? regle.m : [regle.m];
    return { ok: motifs.some(m => regleEnRegex(m).test(normalise)), msg: regle.msg };
  });
  return { erreurSyntaxe, resultats, reussi: !erreurSyntaxe && resultats.every(r => r.ok) };
}

// Script shell qui recrée la crate complète (avec le code du joueur ou la référence).
function scriptDuProjet(codeDeMission) {
  const lignes = [
    '#!/bin/sh',
    '# Crée la crate my_crate construite dans Ferris Quest.',
    'set -e',
    '[ -d my_crate ] || cargo new my_crate',
    'cd my_crate',
    'cargo add serde --features derive',
    'cargo add serde_json',
    'mkdir -p src/bin',
  ];
  for (const [chemin, entete] of Object.entries(CHANTIER_FICHIERS)) {
    const corps = CHANTIER_MISSIONS
      .filter(mission => mission.fichier === chemin)
      .map(mission => codeDeMission(mission).trim())
      .join('\n\n');
    lignes.push(`cat > ${chemin} <<'FIN_DU_FICHIER_RS'`, entete, '', corps, 'FIN_DU_FICHIER_RS');
  }
  lignes.push('cargo fmt', 'cargo build --bins',
    'echo "Projet prêt : cd my_crate && cargo run --bin server, puis dans un 2e terminal : cargo run --bin client"');
  return lignes.join('\n') + '\n';
}

if (typeof module !== 'undefined') module.exports = { normaliserCode, regleEnRegex, verifierSyntaxe, evaluerMission, scriptDuProjet };
