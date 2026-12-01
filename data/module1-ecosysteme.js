// M1 — leçon + questions (cours « Vue d'ensemble » : Qu'est-ce que Rust ?, l'écosystème, la carte d'identité)
LEVELS.push({
  id: 'm1', num: 1, icon: '🦀', title: 'Rust et son écosystème',
  goal: 'Pourquoi Rust, son histoire, rustup, cargo, crates.io et son système de types.',
  monster: { name: 'Le Ségfault Ancestral', emoji: '👻' },
  lesson: [
    { h: 'Pourquoi Rust ?', p: 'Le pitch de la v1.0 : « un langage système <b>ultra-rapide</b>, qui empêche presque tous les crashs et <b>élimine les data races</b> ». Ses trois piliers : <b>sécurité</b>, <b>vitesse</b>, <b>concurrence</b>. Le pitch actuel parle de <b>performance</b>, <b>fiabilité</b> et <b>productivité</b>.',
      tip: 'L’idée de départ : un « meilleur C++ ». Firefox, écrit en C++, souffrait de failles mémoire. Chez Microsoft, environ <b>70 %</b> des vulnérabilités corrigées chaque année sont des problèmes de sécurité mémoire.' },
    { h: 'Un peu d’histoire', p: '<b>2006</b> : projet perso de Graydon Hoare · <b>2009</b> : Mozilla s’y implique · <b>2010</b> : annonce publique ; le premier compilateur, écrit en OCaml, est réécrit en Rust sur LLVM (<code>rustc</code> s’auto-compile en 2011) · <b>15 mai 2015</b> : <b>Rust 1.0</b> · depuis, une version stable <b>toutes les 6 semaines</b> · <b>février 2021</b> : création de la <b>Rust Foundation</b> (AWS, Huawei, Google, Microsoft, Mozilla).',
      tip: 'Les <b>éditions</b> (2015, 2018, 2021, 2024) regroupent les changements majeurs. Rust est entré dans le noyau Linux avec la version <b>6.1</b>.' },
    { h: 'La boîte à outils', code: C(`
rustup update            # installe / met à jour toute la toolchain
cargo new hello          # crée un package (Cargo.toml + src/main.rs)
cargo build              # compile (target/debug)
cargo run                # compile + exécute
cargo test               # lance les tests
cargo check              # vérifie sans produire de binaire
cargo clippy             # analyse de code (lints)
cargo fmt                # formate le code
cargo add serde          # ajoute une dépendance depuis crates.io`),
      tip: '<code>rustup</code> installe <code>rustc</code> (le compilateur), <code>cargo</code> (le gestionnaire central), <code>clippy</code>, <code>rustfmt</code>, la <code>std</code> et sa doc locale. Les packages (<b>crates</b>) sont publiés sur <b>crates.io</b>.' },
    { h: 'Sans rien installer', p: 'Le <b>Rust Playground</b> (play.rust-lang.org) permet de tester un fichier, de choisir le canal <b>stable</b>, <b>beta</b> ou <b>nightly</b>, de partager un lien, de lancer clippy ou de voir l’assembleur et le code LLVM. Côté éditeur, Rust parle le <b>Language Server Protocol</b> (rust-analyzer) : VS Code, RustRover/CLion, Vim…' },
    { h: 'Carte d’identité', p: 'Rust est <b>impératif</b>, <b>structuré</b>, <b>fonctionnel</b> (impur), <b>générique</b> et <b>concurrent</b>.',
      tip: 'Ne confonds pas <b>concurrence</b> (traiter plusieurs tâches par morceaux qui se recouvrent dans le temps) et <b>parallélisme</b> (plusieurs unités de calcul qui travaillent <b>au même moment</b>).' },
    { h: 'Le système de types', p: '<b>Statique</b> (connu à la compilation) · <b>fort</b> (aucune conversion implicite) · <b>inféré</b> (algorithme de Hindley-Milner : le type se déduit de l’<b>usage</b>, même plus tard) · <b>nominal</b> (les types sont déclarés et nommés).',
      code: C(`
let mut v = Vec::new(); // v n'est pas encore entièrement typé
v.push(3);              // maintenant : Vec<i32>
// v.push(3.14);        // erreur : expected integer, found floating-point number`),
      tip: 'Conséquence : une fonction doit toujours écrire son type de retour (pas de <code>auto</code> comme en C++).' },
    { h: '« Think different ; don’t think OO »', p: 'Données = <code>struct</code> et <code>enum</code>, méthodes = blocs <code>impl</code>, encapsulation = tout est <b>privé par défaut</b> (<code>pub</code> pour ouvrir). Mais <b>pas d’héritage</b> : on réutilise du code avec les <b>traits</b> (qui peuvent avoir des méthodes par défaut) et on fait du polymorphisme par la <b>généricité bornée par des traits</b>.' },
    { h: 'Premier programme', code: C(`
fn main() {
    let name = "Ferris";
    println!("Hello, {name}!");       // Hello, Ferris!
    println!("{:?}", vec![1, 2, 3]);  // [1, 2, 3]   (format Debug)
    println!("{:.2}", 3.14159);       // 3.14
}`), p: '<code>println!</code> est une <b>macro</b> (le <code>!</code>), pas une fonction.' },
  ],
  questions: [
    { type: 'qcm', q: 'Quel outil installe et met à jour toute la toolchain Rust ?', choices: ['`rustup`', '`cargo`', '`rustc`', '`crates.io`'], answer: 0, explain: '<code>rustup</code> installe <code>rustc</code>, <code>cargo</code>, <code>clippy</code>, <code>rustfmt</code>, la std… et <code>rustup update</code> met tout à jour.' },
    { type: 'fill', q: 'Complète la commande qui crée un nouveau projet <code>hello</code> :', code: 'cargo ___ hello', answer: ['new'], explain: '<code>cargo new</code> crée <code>Cargo.toml</code> et <code>src/main.rs</code>.' },
    { type: 'qcm', q: 'Où sont publiés les packages (crates) de l’écosystème Rust ?', choices: ['crates.io', 'npmjs.com', 'pkg.go.dev', 'pypi.org'], answer: 0, explain: '<code>cargo add</code> va chercher les crates sur <b>crates.io</b>.' },
    { type: 'qcm', q: 'Quelle commande lance l’analyse de code (les <i>lints</i>) ?', choices: ['`cargo clippy`', '`cargo fmt`', '`cargo doc`', '`cargo run`'], answer: 0, explain: '<code>clippy</code> repère les erreurs courantes et le code non idiomatique. <code>cargo fmt</code> se contente de formater.' },
    { type: 'tf', q: 'Rust utilise un ramasse-miettes (garbage collector) pour libérer la mémoire.', answer: false, explain: 'Non : la mémoire est libérée de façon <b>explicite et prévisible</b> quand le propriétaire sort du scope, et c’est vérifié à la compilation.' },
    { type: 'qcm', q: 'Quels sont les trois piliers du pitch de Rust 1.0 ?', choices: ['Sécurité, vitesse, concurrence', 'Simplicité, portabilité, garbage collector', 'Héritage, exceptions, réflexion', 'Typage dynamique, scripts, REPL'], answer: 0, explain: '« Blazingly fast, prevents almost all crashes, and eliminates data races. »' },
    { type: 'qcm', q: 'Quand est sortie la première version stable, Rust 1.0 ?', choices: ['Le 15 mai 2015', 'En 2006', 'En 2010', 'En février 2021'], answer: 0, explain: '2006 : début du projet · 2010 : annonce publique · 2021 : création de la fondation.' },
    { type: 'qcm', q: 'À quel rythme sort une nouvelle version stable de Rust ?', choices: ['Toutes les 6 semaines', 'Tous les 6 mois', 'Une fois par an', 'À chaque nouvelle édition'], answer: 0, explain: 'Un train de releases toutes les 6 semaines. Les <b>éditions</b> (2018, 2021, 2024) sont plus rares.' },
    { type: 'tf', q: 'Concurrence et parallélisme, c’est la même chose.', answer: false, explain: 'Le <b>parallélisme</b> exige plusieurs unités de calcul au <b>même moment</b>. La <b>concurrence</b> découpe le travail en morceaux qui se recouvrent dans le temps.' },
    { type: 'qcm', q: 'Le système de types de Rust est…', choices: ['statique, fort, inféré et nominal', 'dynamique et fort', 'statique, faible et structurel', 'dynamique et inféré'], answer: 0, explain: 'Fort « dans la veine d’OCaml » : pas de conversion implicite. Nominal : les types sont déclarés et nommés.' },
    { type: 'qcm', q: 'Quel est le type de <code>v</code> à la fin ?', code: C(`
let mut v = Vec::new();
v.push(3);`), choices: ['`Vec<i32>`', '`Vec<i64>`', '`Vec<u8>`', 'Ne compile pas : il faut annoter le type'], answer: 0, explain: 'Inférence de Hindley-Milner : le <code>push(3)</code> fixe le type après coup, et un entier vaut <code>i32</code> par défaut.' },
    { type: 'tf', q: 'Une struct Rust peut hériter des champs et des méthodes d’une autre struct.', answer: false, explain: 'Pas d’héritage en Rust. On réutilise du code avec les <b>traits</b> et la composition.' },
    { type: 'qcm', q: 'Qu’est-ce qui remplace l’héritage pour partager un comportement ?', choices: ['Les traits (avec des méthodes par défaut)', 'Les macros', 'Les modules', 'Les closures'], answer: 0, explain: 'Un trait est comme une interface qui peut fournir des méthodes par défaut.' },
    { type: 'fill', q: 'Complète pour afficher le vecteur au format <b>Debug</b> :', code: 'println!("{___}", vec![1, 2, 3]); // [1, 2, 3]', answer: [':?'], explain: '<code>{}</code> utilise <code>Display</code>, <code>{:?}</code> utilise <code>Debug</code>.' },
    { type: 'tf', q: '<code>println!</code> est une fonction de la bibliothèque standard.', answer: false, explain: 'Le <code>!</code> indique une <b>macro</b> : elle est développée à la compilation (et vérifie le format !).' },
    { type: 'order', q: 'Remets le programme dans l’ordre :', lines: ['fn main() {', '    let name = "Ferris";', '    println!("Hello, {name}!");', '}'], explain: 'Une variable doit être déclarée avant d’être utilisée dans <code>println!</code>.' },
  ],
});
