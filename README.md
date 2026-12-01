# Ferris Quest — La Légende du Borrow Checker

RPG rétro pour réviser le cours de Rust (« Vue d'ensemble », Pascal Havé) et les thèmes de rustlings. Le boss final est un
chantier : on y écrit soi-même le client/serveur TCP JSON du TP du 6 octobre (`mar6oct/IW1-W2`), mission par mission, puis
on télécharge un script qui recrée la crate pour la lancer avec `cargo run`.

**Lancer :** ouvrir `index.html` dans un navigateur (double-clic). Aucune installation ; la progression est sauvegardée dans le navigateur.

## Les régions

| Région | Contenu | rustlings |
|---|---|---|
| M1 Rust et son écosystème | pitch, histoire, rustup, cargo, crates.io, Playground, typage | 00 |
| M2 Variables, types et expressions | let/mut, shadowing, primitifs, tuples, « tout est expression », boucles | 01 → 04 |
| M3 Ownership et emprunts | 3 règles, move, clone/Copy, `&`/`&mut`, String/&str | 05, 06, 09 |
| M4 Structs, enums et pattern matching | types algébriques, impl, match, Option, if let, HashMap | 07, 08, 11, 12 |
| M5 Erreurs et conversions | panic!, Result, `?`, unwrap/expect, From/Into, TryFrom | 13, 23 |
| M6 Traits, génériques et macros | traits, bornes, dyn, orphan rule, macros, lifetimes, itérateurs | 14 → 18, 21 |
| Boss : le port 7878 | crates/modules/visibilité/Cargo, serde, TCP, threads + chantier en 9 missions | — |

## Structure

```
index.html            écrans + ordre de chargement des scripts
css/                  base, écrans, combat, chantier
data/                 ← le contenu pédagogique
  module1-ecosysteme.js … module6-traits.js, boss-reseau.js   leçon + questions
  story.js            dialogues, monstres, rangs, succès
  chantier-tcp.js     boss : 9 missions pour écrire la crate my_crate (consignes, squelettes, solutions, règles)
js/
  core.js             utilitaires, coloration Rust, sauvegarde
  forge-moteur.js     vérifie le code du joueur (gère lifetimes vs 'c'), génère le script cargo
  forge.js            chantier : éditeur, compilation, missions
  …                   moteur repris de Gopher Quest (carte, combat, effets)
```

## Ajouter une question

Dans le fichier du module (`data/moduleN-*.js`), ajouter un objet au tableau `questions` :

```js
{ type: 'qcm', q: 'Texte (HTML autorisé)', code: 'optionnel', choices: ['`bonne`', 'fausse', …], answer: 0, explain: '…' }
{ type: 'tf', q: '…', answer: true, explain: '…' }
{ type: 'fill', q: '…', code: 'let ___ x = 5;', answer: ['mut', 'autre forme acceptée'], explain: '…' }
{ type: 'order', q: '…', lines: ['ligne 1', 'ligne 2', …], explain: '…' }
```

Dans `choices`, le texte entre backticks s'affiche comme du code.
