// Narration, monstres, rangs et succès. Fusionné avec LEVELS au démarrage (voir js/main.js).

const STORY = {
  m1: {
    theme: 'plains', node: [30, 110],
    sprite: { seed: 11, hw: 6, h: 11, colors: ['#b46cff', '#7a3fc4', '#dcb5ff'] },
    intro: [
      'Première étape : <span class="hl">Rust et son écosystème</span>. D’où vient le langage, ses outils (<code>rustup</code>, <code>cargo</code>, crates.io) et sa carte d’identité.',
      'Écoute bien ma leçon. Ensuite, le gardien de la plaine te mettra à l’épreuve.',
    ],
    taunt: 'Hé hé… Je hante le C++ depuis des décennies ! Use after free ! Double free ! Tu ne m’échapperas pas !',
    attacks: ['Segmentation fault', 'Use after free', 'Double free'],
  },
  m2: {
    theme: 'forest', node: [70, 96],
    sprite: { seed: 23, hw: 7, h: 10, colors: ['#5ad15a', '#2f8f3a', '#a8f0a0'] },
    intro: [
      'Les <span class="hl">variables, les types et les expressions</span> sont le sol sur lequel tout repose.',
      'Un Slime rôde dans cette forêt. Il croit pouvoir changer de valeur sans <code>mut</code>… et il sème des points-virgules partout.',
    ],
    taunt: 'Blop ! Je change de valeur quand je veux ! Et mon bloc { 1; } vaut 1, blop blop !',
    attacks: ['cannot assign twice', 'mismatched types', 'Point-virgule fatal'],
  },
  m3: {
    theme: 'night', node: [52, 60],
    sprite: { seed: 37, hw: 6, h: 13, colors: ['#c9d6ff', '#8d9ad6', '#ffffff'] },
    intro: [
      'Voici le cœur de Rust : l’<span class="hl">ownership et les emprunts</span>.',
      'Ce cimetière est hanté par le Spectre du Move. Tout ce qu’il touche change de propriétaire… et l’ancien nom devient un fantôme.',
    ],
    taunt: 'Hiii… Ta variable a été déplacée ! Tu l’utilises encore ? borrow of moved value !',
    attacks: ['borrow of moved value', 'cannot borrow as mutable', 'Référence pendante'],
  },
  m4: {
    theme: 'desert', node: [98, 36],
    sprite: { seed: 41, hw: 8, h: 12, colors: ['#ff8a3d', '#c4561c', '#ffc08a'] },
    intro: [
      'Place aux <span class="hl">structs, aux enums et au pattern matching</span> : les types algébriques de Rust.',
      'L’Hydre Non-Exhaustive a une tête par variante. Oublie-en une dans ton <code>match</code> et elle repousse.',
    ],
    taunt: 'Tu as oublié une variante ! non-exhaustive patterns ! Mes têtes repoussent !',
    attacks: ['non-exhaustive patterns', 'Variante oubliée', 'unreachable pattern'],
  },
  m5: {
    theme: 'cave', node: [132, 74],
    sprite: { seed: 58, hw: 7, h: 13, colors: ['#9aa0a6', '#5f656b', '#d0d4d8'] },
    intro: [
      'Ici, on apprend à <span class="hl">gérer les erreurs</span> sans exceptions, et à <span class="hl">convertir</span> les types proprement.',
      'Au fond de ces mines vit le Golem Panic. Chaque <code>unwrap()</code> irréfléchi le rend plus fort.',
    ],
    taunt: 'thread \'main\' panicked at… called `Option::unwrap()` on a `None` value ! MOUAHAHA !',
    attacks: ['called unwrap() on None', 'thread panicked', 'ParseIntError'],
  },
  m6: {
    theme: 'lake', node: [176, 98], morph: true,
    sprite: { seed: 64, hw: 6, h: 11, colors: ['#ffd23f', '#d19a00', '#fff1a8'] },
    intro: [
      'Dernière leçon avant l’épreuve finale : les <span class="hl">traits, les génériques et les macros</span>.',
      'Le Métamorphe Générique prend n’importe quelle forme <code>T</code>… mais sans borne de trait, il ne sait rien faire.',
    ],
    taunt: 'Je suis T ! Je suis tout ! …comment ça, « the trait bound is not satisfied » ?',
    attacks: ['trait bound not satisfied', 'E0117 orphan rule', 'Macro récursive'],
  },
  boss: {
    theme: 'volcano', node: [212, 48],
    sprite: { seed: 77, hw: 9, h: 15, horns: true, colors: ['#ff3b4e', '#a3162a', '#ff9aa5'] },
    intro: [
      'Nous y sommes. Le <span class="hl">Kraken Data Race</span> a coupé le port 7878 : plus aucun programme du royaume ne peut se parler.',
      'Cette fois, pas de questions : tu vas <b>écrire toi-même</b> le client et le serveur TCP du TP, fichier par fichier.',
      'Chaque mission compilée frappe le boss. Ownership, Result, traits, génériques, serde, threads : tout va servir.',
    ],
    taunt: 'Connection reset by peer ! Je vais corrompre chaque octet de ton flux !',
    attacks: ['Connection refused', 'UnexpectedEof', 'Data race', 'Message de 4 Go', 'Broken pipe'],
  },
};

const PROLOGUE = [
  'Ah, te voilà enfin, jeune crabe ! Je suis <span class="hl">Maître Ferris</span>, gardien du royaume de Rustacée.',
  'Une catastrophe : le <b>port 7878</b> est tombé. Le <span class="hl">Kraken Data Race</span> s’en est emparé, et ses bugs mémoire envahissent chaque région.',
  'Pour le vaincre, tu devras écrire un <b>client et un serveur TCP en Rust</b>. Mais un bon Rustacé maîtrise d’abord ses bases…',
  'Chaque région de la carte est un chapitre du cours. Je t’y donne la leçon, puis tu affrontes son gardien.',
  'Bonne réponse : tu attaques. Mauvaise réponse : tu perds un ❤ et la question reviendra. Enchaîne pour des <span class="hl">COMBOS</span>, réponds vite pour un bonus.',
  'Tes erreurs sont notées : retravaille-les au <b>Dojo</b>. L’<b>Arène</b>, elle, te défie contre la montre. En route !',
];

const ENDING = [
  'Incroyable… Les messages circulent à nouveau sur le port 7878 : <span class="hl">Bonjour client-6 !</span> ✓',
  'Tu as écrit la crate du TP : structs serde, trames préfixées par leur taille, <code>Result</code> et <code>?</code> partout, un thread par client.',
  'Lance le script téléchargé (<code>sh creer-my-crate.sh</code>), puis <code>cd my_crate && cargo run --bin server</code>, et dans un autre terminal <code>cargo run --bin client</code>.',
  'Le royaume est sauvé, mais un vrai Rustacé continue de s’entraîner. Vise les 3 étoiles partout, et termine tes rustlings !',
];

const RANKS = [
  [0, 'Crabe stagiaire'], [200, 'Rustacé junior'], [500, 'Rustacé confirmé'],
  [900, 'Dompteur du borrow checker'], [1400, 'Artisan de crates'], [2000, 'Rustacé légendaire'],
];
function rankOf(xp) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++;
  return { i, name: RANKS[i][1], lo: RANKS[i][0], hi: RANKS[i + 1]?.[0] };
}
const rankPct = xp => { const r = rankOf(xp); return r.hi ? (xp - r.lo) / (r.hi - r.lo) * 100 : 100; };

const BADGES = [
  { id: 'first', icon: '🌱', name: 'Premier pas', desc: 'Première bonne réponse' },
  { id: 'combo5', icon: '🔥', name: 'En feu', desc: 'Combo de 5' },
  { id: 'combo10', icon: '⚡', name: 'Inarrêtable', desc: 'Combo de 10' },
  { id: 'perfect', icon: '💎', name: 'Sans faute', desc: 'Finir un niveau sans erreur' },
  { id: 'modules', icon: '🎓', name: 'Diplômé', desc: 'Terminer les 6 modules' },
  { id: 'api', icon: '🦀', name: 'Maître du protocole', desc: 'Vaincre le boss final' },
  { id: 'speed', icon: '⏱️', name: 'Speed Ferris', desc: '10 K.O. dans l’Arène' },
  { id: 'review', icon: '🧠', name: 'Mémoire d’éléphant', desc: 'Corriger 5 erreurs au Dojo' },
  { id: 'stars', icon: '🌟', name: 'Collectionneur', desc: '3 étoiles partout' },
];

const HERO_ATTACKS = ['Pince Ownership', 'Rayon Borrow', 'Frappe match', 'Lancer de Box', 'Coup de Trait',
  'Compilation Éclair', 'Uppercut ?', 'Tornade Iterator', 'Marteau Struct', 'cargo fmt Purifiant'];
const ARENA_NAMES = ['Bug Sauvage', 'Null Pointer', 'Référence Pendante', 'Race Condition', 'Off-by-one', 'Panic Larvaire', 'unused variable', 'Lifetime Fantôme'];
const TYPE_LABEL = { qcm: 'QCM', tf: 'Vrai ou faux', fill: 'Complète le code', order: 'Remets dans l’ordre' };
