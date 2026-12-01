// BOSS — leçon + questions (structuration d'un projet + notions du TP client/serveur TCP)
LEVELS.push({
  id: 'boss', num: 7, boss: true, icon: '🌐', title: 'Le protocole du port 7878',
  goal: 'Crates, modules, visibilité, Cargo, serde, TCP et threads : le TP du 6 octobre.',
  monster: { name: 'Le Kraken Data Race', emoji: '🐙' },
  lesson: [
    { h: '1. Modules, crates, packages', p: 'Une <b>crate</b> est une unité de compilation, l’élément minimal. Un <b>module</b> est un espace de noms isolé, <b>privé par défaut</b>. Un <b>package</b> réunit des crates (<b>au plus une bibliothèque</b>, autant de binaires que voulu) et déclare leurs dépendances. Un <b>workspace</b> regroupe plusieurs packages avec un <code>Cargo.lock</code> et un <code>target/</code> communs.',
      tip: '<code>main.rs</code> utilise la bibliothèque par son nom de crate : <code>use my_crate::{send, recv};</code>' },
    { h: '2. L’arborescence', code: C(`
my_crate/
├── Cargo.toml          # le manifeste du package
├── Cargo.lock          # versions exactes, généré par cargo
├── src/
│   ├── lib.rs          # racine de la crate bibliothèque
│   ├── main.rs         # racine de la crate binaire par défaut
│   ├── f1.rs           # module déclaré par « mod f1; »
│   ├── dir1.rs         # module dir1 (forme recommandée depuis 1.30)…
│   ├── dir1/f2.rs      # … et son sous-module
│   └── bin/
│       ├── server.rs   # cargo run --bin server
│       └── client.rs   # cargo run --bin client
└── tests/              # tests d'intégration`) },
    { h: '3. Visibilité', code: C(`
fn privee() {}              // le module courant et ses sous-modules
pub(super) fn helper() {}   // + le module parent
pub(crate) type T = bool;   // toute la crate
pub fn f1() {}              // partout (si le chemin est accessible)

pub mod f3;                 // module public
mod f4;                     // module privé…
pub use f4::f4;             // …mais on peut ré-exporter son contenu
pub use f4::f4 as f5;       // éventuellement renommé`) },
    { h: '4. Les fichiers spéciaux', code: C(`
# Cargo.toml
[package]
name = "my_crate"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"

# rust-toolchain.toml : fixe la version du compilateur
[toolchain]
channel = "stable"`),
      tip: '<code>Cargo.lock</code> fige toutes les dépendances, même transitives : des builds reproductibles. On le <b>versionne</b>, bibliothèques comprises (consigne révisée en 2023). <code>cargo update</code> le rafraîchit.' },
    { h: '5. serde : (dé)sérialiser avec une macro', code: C(`
#[derive(Debug, Serialize, Deserialize)]
pub struct Request { pub id: u32, pub name: String, pub values: Vec<i64> }

let octets: Vec<u8> = serde_json::to_vec(&req)?;       // struct -> JSON
let req: Request = serde_json::from_slice(&octets)?;   // JSON -> struct`) },
    { h: '6. TCP : un flux, pas des messages', code: C(`
let listener = TcpListener::bind("127.0.0.1:7878")?;  // serveur
for stream in listener.incoming() { /* TcpStream */ }

let mut stream = TcpStream::connect("127.0.0.1:7878")?; // client
stream.write_all(&octets)?;      // trait Write
stream.read_exact(&mut buf)?;    // trait Read : remplit TOUT buf`),
      tip: 'TCP transporte un <b>flux d’octets</b> : rien n’indique où finit un message. D’où le <b>préfixe de taille</b> : 4 octets <code>u32</code> en <b>big endian</b> (<code>to_be_bytes</code> / <code>from_be_bytes</code>), puis le JSON. Une limite <code>MAX_MSG</code> empêche un pair d’imposer une allocation de 4 Go.' },
    { h: '7. Threads : spawn ou scope', code: C(`
std::thread::spawn(move || { /* doit posséder ce qu'il utilise ('static) */ });

std::thread::scope(|s| {
    s.spawn(|| { /* peut EMPRUNTER des variables locales */ });
});   // tous les threads du scope sont joints ici`),
      tip: '<code>&TcpStream</code> implémente <code>Read</code> et <code>Write</code> : plusieurs threads scopés peuvent partager une même connexion par simple emprunt.' },
  ],
  questions: [
    { type: 'qcm', q: 'Que peut contenir un package Cargo ?', choices: ['Au plus une bibliothèque et autant de binaires que voulu', 'Une seule crate', 'Autant de bibliothèques que voulu, mais un seul binaire', 'Uniquement des binaires'], answer: 0, explain: '<code>src/lib.rs</code> pour la bibliothèque, <code>src/main.rs</code> et <code>src/bin/*.rs</code> pour les binaires.' },
    { type: 'qcm', q: 'Que devient le fichier <code>src/bin/server.rs</code> ?', choices: ['Un binaire nommé `server`', 'Un module de la bibliothèque', 'Un test d’intégration', 'Rien, il est ignoré'], answer: 0, explain: 'Chaque fichier de <code>src/bin/</code> est une crate binaire.' },
    { type: 'fill', q: 'Complète pour lancer le serveur :', code: 'cargo run --___ server', answer: ['bin'], explain: 'Avec plusieurs binaires, <code>--bin</code> choisit lequel lancer.' },
    { type: 'qcm', q: 'Que signifie <code>pub(crate)</code> ?', choices: ['Visible dans toute la crate courante, pas à l’extérieur', 'Visible partout', 'Visible seulement dans le module parent', 'Visible seulement dans les tests'], answer: 0, explain: '<code>pub(super)</code> = module parent · <code>pub</code> = partout.' },
    { type: 'tf', q: 'Le fichier <code>Cargo.lock</code> doit être versionné, même pour une bibliothèque.', answer: true, explain: 'C’est la consigne depuis 2023 : des builds reproductibles. On ne l’édite jamais à la main.' },
    { type: 'qcm', q: 'À quoi sert <code>rust-toolchain.toml</code> ?', choices: ['À fixer la version du compilateur pour ce dossier', 'À lister les dépendances', 'À configurer rustfmt', 'À déclarer les binaires'], answer: 0, explain: '<code>rustup</code> le lit dans le dossier courant et ses parents.' },
    { type: 'qcm', q: 'Pourquoi préfixer chaque message JSON par sa taille ?', choices: ['TCP est un flux d’octets : sans délimiteur, on ne sait pas où finit un message', 'Pour chiffrer le message', 'Parce que serde l’exige', 'Pour compresser les données'], answer: 0, explain: 'Plusieurs messages peuvent arriver collés, ou un message en plusieurs morceaux.' },
    { type: 'fill', q: 'Complète pour écrire la taille en big endian :', code: 'w.write_all(&len.___())?;', answer: ['to_be_bytes'], explain: '<code>u32::to_be_bytes</code> donne 4 octets, poids fort en premier. Le lecteur utilise <code>u32::from_be_bytes</code>.' },
    { type: 'qcm', q: 'Que renvoie <code>read_exact</code> si la connexion se ferme <b>avant</b> le premier octet ?', choices: ['Une erreur de type `ErrorKind::UnexpectedEof`', '`Ok(0)`', 'Il bloque pour toujours', 'Il panique'], answer: 0, explain: 'Dans le TP, <code>recv</code> traduit ce cas en <code>Ok(None)</code> : une fin de connexion propre.' },
    { type: 'qcm', q: 'Quel est l’avantage de <code>thread::scope</code> sur <code>thread::spawn</code> ?', choices: ['Les threads peuvent emprunter des variables locales, car ils sont joints à la fin du scope', 'Il est plus rapide', 'Il n’utilise pas de vrais threads', 'Il empêche les panics'], answer: 0, explain: '<code>spawn</code> exige des closures <code>\'static</code> (souvent <code>move</code>).' },
    { type: 'qcm', q: 'À quoi sert <code>MAX_MSG</code> dans <code>recv</code> ?', choices: ['À refuser une taille énorme avant d’allouer le buffer', 'À limiter le nombre de clients', 'À découper les messages en morceaux', 'À fixer le timeout'], answer: 0, explain: 'Sinon un pair malveillant annonce 4 Go et le serveur fait un <code>vec![0; 4 Go]</code>.' },
    { type: 'tf', q: '<code>&TcpStream</code> implémente <code>Read</code> et <code>Write</code>.', answer: true, explain: 'C’est pour ça que le client peut faire <code>let stream = &stream;</code> et le réutiliser dans plusieurs threads scopés.' },
    { type: 'fill', q: 'Complète pour que la struct puisse aussi être lue depuis du JSON :', code: '#[derive(Debug, Serialize, ___)]', answer: ['Deserialize'], explain: 'Les deux derives viennent de serde, avec la feature <code>derive</code>.' },
    { type: 'qcm', q: 'Que fait <code>listener.incoming()</code> ?', choices: ['Un itérateur sur les connexions entrantes (`io::Result<TcpStream>`)', 'Lit tous les messages reçus', 'Ouvre une connexion vers le client', 'Ferme le serveur'], answer: 0, explain: 'Chaque élément est un <code>Result</code> : <code>.flatten()</code> ignore les connexions en erreur.' },
    { type: 'order', q: 'Remets le serveur minimal dans l’ordre :', lines: ['let listener = TcpListener::bind(ADDR)?;', 'for stream in listener.incoming() {', '    handle(stream?)?;', '}'], explain: 'On réserve le port, puis on traite chaque connexion.' },
  ],
});
