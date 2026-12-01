// Boss final : le chantier du TP client/serveur TCP JSON (crate my_crate), mission par mission.
// Dans les règles : ◊ = n'importe quel identifiant, … = n'importe quoi. Espaces et commentaires ignorés.

const CHANTIER_FICHIERS = {
  'src/lib.rs': C(`
//! Mini-protocole : des messages JSON préfixés par leur taille (u32 big endian).

use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use std::io::{self, Read, Write};`),
  'src/bin/server.rs': C(`
//! Serveur : un thread scopé par client, répond à chaque Request par une Response.

use my_crate::{ADDR, Request, Response, recv, send};
use std::io;
use std::net::{TcpListener, TcpStream};
use std::thread;`),
  'src/bin/client.rs': C(`
//! Client : envoie 6 requêtes sur une seule connexion et affiche les réponses.

use my_crate::{ADDR, Request, Response, recv, send};
use std::io;
use std::net::TcpStream;
use std::thread;`),
};

const CHANTIER_MISSIONS = [
  {
    id: 'setup', fichier: 'terminal', titre: 'Créer la crate', bareme: 'Cargo et dépendances',
    brief: `Tape les commandes (une par ligne) pour :
      <ul><li>créer le package <code>my_crate</code> et entrer dedans</li>
      <li>ajouter <code>serde</code> <b>avec la feature</b> <code>derive</code></li>
      <li>ajouter <code>serde_json</code></li>
      <li>créer le dossier <code>src/bin</code> (un fichier = un binaire)</li></ul>`,
    starter: '$ ',
    solution: C(`
cargo new my_crate
cd my_crate
cargo add serde --features derive
cargo add serde_json
mkdir -p src/bin`),
    indice: '<code>cargo add &lt;crate&gt; --features &lt;feature&gt;</code> (ou <code>-F</code>) écrit la dépendance dans <code>Cargo.toml</code>.',
    regles: [
      { m: ['cargo new my_crate', 'cargo init'], msg: 'cargo new my_crate (Cargo.toml + src/)' },
      { m: ['cargo add serde --features derive', 'cargo add serde -F derive', 'cargo add serde --features=derive', 'cargo add serde_json serde --features serde/derive', 'cargo add serde serde_json --features serde/derive'], msg: 'serde avec la feature derive' },
      { m: ['cargo add serde_json', 'cargo add serde serde_json', 'cargo add serde_json serde'], msg: 'serde_json' },
      { m: 'mkdir…src/bin', msg: 'dossier src/bin' },
    ],
  },

  /* ---------------- lib.rs ---------------- */
  {
    id: 'constantes', fichier: 'src/lib.rs', titre: 'Les constantes du protocole', bareme: 'const · types explicites',
    brief: `Déclare deux constantes <b>publiques</b> :
      <ul><li><code>ADDR</code>, une <code>&amp;str</code> qui vaut <code>"127.0.0.1:7878"</code></li>
      <li><code>MAX_MSG</code>, un <code>u32</code> qui vaut 16 Mio (<code>16 * 1024 * 1024</code>) : la taille maximale d’un message</li></ul>`,
    starter: '',
    solution: C(`
pub const ADDR: &str = "127.0.0.1:7878";

/// Taille max d'un message accepté (protège contre une allocation démesurée).
pub const MAX_MSG: u32 = 16 * 1024 * 1024;`),
    indice: 'Une <code>const</code> est toujours typée : <code>pub const NOM: Type = valeur;</code>',
    regles: [
      { m: ['pub const ADDR:&str="127.0.0.1:7878";', 'pub const ADDR:&\'static str="127.0.0.1:7878";'], msg: 'pub const ADDR: &str = "127.0.0.1:7878"' },
      { m: ['pub const MAX_MSG:u32=16*1024*1024;', 'pub const MAX_MSG:u32=16_777_216;', 'pub const MAX_MSG:u32=16777216;', 'pub const MAX_MSG:u32=1<<24;'], msg: 'pub const MAX_MSG: u32 = 16 Mio' },
    ],
  },
  {
    id: 'request', fichier: 'src/lib.rs', titre: 'Le message Request', bareme: 'struct · derive serde',
    brief: `Déclare la struct publique <code>Request</code>, avec des <b>champs publics</b> :
      <ul><li><code>id</code> : <code>u32</code></li><li><code>name</code> : <code>String</code></li><li><code>values</code> : un vecteur de <code>i64</code></li></ul>
      Elle doit dériver <code>Debug</code>, <code>Serialize</code> et <code>Deserialize</code>.`,
    starter: '',
    solution: C(`
#[derive(Debug, Serialize, Deserialize)]
pub struct Request {
    pub id: u32,
    pub name: String,
    pub values: Vec<i64>,
}`),
    indice: 'Les derives se placent juste au-dessus : <code>#[derive(Debug, Serialize, Deserialize)]</code>. Sans <code>pub</code> sur les champs, les binaires ne pourront pas les lire.',
    regles: [
      { m: 'pub struct Request{', msg: 'pub struct Request' },
      { m: '#[derive(…Debug…)]pub struct Request', msg: 'derive Debug' },
      { m: ['#[derive(…,Serialize…)]pub struct Request', '#[derive(Serialize…)]pub struct Request'], msg: 'derive Serialize' },
      { m: '#[derive(…Deserialize…)]pub struct Request', msg: 'derive Deserialize' },
      { m: 'pub id:u32', msg: 'pub id: u32' },
      { m: 'pub name:String', msg: 'pub name: String' },
      { m: 'pub values:Vec<i64>', msg: 'pub values: Vec<i64>' },
    ],
  },
  {
    id: 'response', fichier: 'src/lib.rs', titre: 'Le message Response', bareme: 'struct · derive serde',
    brief: `Même chose pour <code>Response</code> :
      <ul><li><code>id</code> : <code>u32</code> (celui de la requête)</li><li><code>greeting</code> : <code>String</code></li><li><code>sum</code> : <code>i64</code></li></ul>`,
    starter: '',
    solution: C(`
#[derive(Debug, Serialize, Deserialize)]
pub struct Response {
    pub id: u32,
    pub greeting: String,
    pub sum: i64,
}`),
    indice: 'Copie la forme de <code>Request</code>, seuls les champs changent.',
    regles: [
      { m: 'pub struct Response{', msg: 'pub struct Response' },
      { m: '#[derive(…Debug…)]pub struct Response', msg: 'derive Debug' },
      { m: ['#[derive(…,Serialize…)]pub struct Response', '#[derive(Serialize…)]pub struct Response'], msg: 'derive Serialize' },
      { m: '#[derive(…Deserialize…)]pub struct Response', msg: 'derive Deserialize' },
      { m: 'pub id:u32', msg: 'pub id: u32' },
      { m: 'pub greeting:String', msg: 'pub greeting: String' },
      { m: 'pub sum:i64', msg: 'pub sum: i64' },
    ],
  },
  {
    id: 'send', fichier: 'src/lib.rs', titre: 'Envoyer une trame', bareme: 'Génériques · traits · ?',
    brief: `Écris <code>pub fn send</code>, générique sur <code>T: Serialize</code>, qui prend <code>w: &amp;mut impl Write</code> et <code>msg: &amp;T</code> et retourne <code>io::Result&lt;()&gt;</code> :
      <ol><li>sérialise <code>msg</code> en octets avec <code>serde_json::to_vec</code></li>
      <li>convertit la longueur en <code>u32</code> et refuse (<code>ErrorKind::InvalidInput</code>) un message plus grand que <code>MAX_MSG</code></li>
      <li>écrit les 4 octets de la taille en <b>big endian</b>, puis le corps, puis <code>flush</code></li></ol>
      Aucun <code>unwrap</code> : chaque erreur remonte avec <code>?</code>.`,
    starter: 'pub fn send<T: Serialize>(w: &mut impl Write, msg: &T) -> io::Result<()> {\n    \n}',
    solution: C(`
/// Envoie une valeur en JSON, préfixée de sa taille (u32 big endian).
pub fn send<T: Serialize>(w: &mut impl Write, msg: &T) -> io::Result<()> {
    let body = serde_json::to_vec(msg)?;
    let len = u32::try_from(body.len())
        .ok()
        .filter(|&n| n <= MAX_MSG)
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "message trop grand"))?;
    w.write_all(&len.to_be_bytes())?;
    w.write_all(&body)?;
    w.flush()
}`),
    indice: '<code>serde_json::Error</code> se convertit en <code>io::Error</code> (il y a un <code>From</code>), donc <code>?</code> marche. Pour la taille : <code>u32::try_from(body.len())</code> renvoie un <code>Result</code>, et <code>.ok().filter(…).ok_or_else(…)</code> enchaîne les deux contrôles.',
    regles: [
      { m: 'pub fn send<T:Serialize>(', msg: 'pub fn send<T: Serialize>(…)' },
      { m: '->io::Result<()>{', msg: 'retourne io::Result<()>' },
      { m: 'serde_json::to_vec(◊)?', msg: 'serde_json::to_vec(msg)? (sérialisation)' },
      { m: ['u32::try_from(◊.len())', '◊.len()as u32', 'u32::try_from(◊)'], msg: 'longueur convertie en u32' },
      { m: ['<=MAX_MSG', '>MAX_MSG', 'MAX_MSG>=', 'MAX_MSG<', 'as usize>MAX_MSG'], msg: 'taille comparée à MAX_MSG' },
      { m: 'InvalidInput', msg: 'ErrorKind::InvalidInput si trop grand' },
      { m: '.write_all(&◊.to_be_bytes())?', msg: 'taille écrite en big endian (to_be_bytes)' },
      { m: '.write_all(&◊)?', msg: 'corps écrit avec write_all' },
      { m: '.flush()', msg: 'flush() à la fin' },
      { pas: '.unwrap()', msg: 'pas de unwrap() dans la bibliothèque' },
    ],
  },
  {
    id: 'recv', fichier: 'src/lib.rs', titre: 'Recevoir une trame', bareme: 'match · Option · Result',
    brief: `Écris <code>pub fn recv</code>, générique sur <code>T: DeserializeOwned</code>, qui prend <code>r: &amp;mut impl Read</code> et retourne <code>io::Result&lt;Option&lt;T&gt;&gt;</code> :
      <ol><li>lis exactement 4 octets dans un tableau <code>[0u8; 4]</code> ; si l’erreur est <code>UnexpectedEof</code>, la connexion est fermée proprement : retourne <code>Ok(None)</code> ; toute autre erreur est retournée</li>
      <li>décode la taille avec <code>u32::from_be_bytes</code> ; au-delà de <code>MAX_MSG</code>, retourne une erreur <code>InvalidData</code></li>
      <li>lis exactement le corps dans un <code>vec![0u8; len as usize]</code>, puis désérialise avec <code>serde_json::from_slice</code> dans <code>Ok(Some(…))</code></li></ol>`,
    starter: 'pub fn recv<T: DeserializeOwned>(r: &mut impl Read) -> io::Result<Option<T>> {\n    \n}',
    solution: C(`
/// Lit un message préfixé. \`Ok(None)\` si la connexion est fermée proprement
/// avant le début d'un message.
pub fn recv<T: DeserializeOwned>(r: &mut impl Read) -> io::Result<Option<T>> {
    let mut len_buf = [0u8; 4];
    match r.read_exact(&mut len_buf) {
        Ok(()) => {}
        Err(e) if e.kind() == io::ErrorKind::UnexpectedEof => return Ok(None),
        Err(e) => return Err(e),
    }
    let len = u32::from_be_bytes(len_buf);
    if len > MAX_MSG {
        return Err(io::Error::new(io::ErrorKind::InvalidData, "message trop grand"));
    }
    let mut body = vec![0u8; len as usize];
    r.read_exact(&mut body)?;
    Ok(Some(serde_json::from_slice(&body)?))
}`),
    indice: 'Un <code>match</code> avec une <b>garde</b> : <code>Err(e) if e.kind() == io::ErrorKind::UnexpectedEof => return Ok(None),</code>. <code>DeserializeOwned</code> veut dire : T ne garde aucun emprunt vers le buffer.',
    regles: [
      { m: 'pub fn recv<T:DeserializeOwned>(', msg: 'pub fn recv<T: DeserializeOwned>(…)' },
      { m: '->io::Result<Option<T>>', msg: 'retourne io::Result<Option<T>>' },
      { m: ['[0u8;4]', '[0;4]'], msg: 'en-tête de 4 octets' },
      { m: '.read_exact(&mut ◊)', msg: 'read_exact pour l’en-tête' },
      { m: 'UnexpectedEof…Ok(None)', msg: 'UnexpectedEof → Ok(None) (fin propre)' },
      { m: 'u32::from_be_bytes(◊)', msg: 'taille décodée avec from_be_bytes' },
      { m: ['◊>MAX_MSG', 'MAX_MSG<◊'], msg: 'taille refusée au-delà de MAX_MSG' },
      { m: 'InvalidData', msg: 'ErrorKind::InvalidData si trop grand' },
      { m: ['vec![0u8;◊ as usize]', 'vec![0;◊ as usize]'], msg: 'buffer du corps : vec![0u8; len as usize]' },
      { m: 'serde_json::from_slice(', msg: 'désérialisation avec serde_json::from_slice' },
      { m: 'Ok(Some(', msg: 'Ok(Some(message))' },
      { pas: '.unwrap()', msg: 'pas de unwrap() dans la bibliothèque' },
    ],
  },

  /* ---------------- server.rs ---------------- */
  {
    id: 'handle', fichier: 'src/bin/server.rs', titre: 'Servir un client', bareme: 'while let · emprunts',
    brief: `Écris <code>fn handle(mut stream: TcpStream) -&gt; io::Result&lt;()&gt;</code> :
      <ul><li>tant que <code>recv::&lt;Request&gt;(&amp;mut stream)?</code> renvoie <code>Some(req)</code> : affiche la requête, puis renvoie une <code>Response</code> avec le même <code>id</code>, <code>greeting</code> = <code>"Bonjour {name} !"</code> et <code>sum</code> = la somme des <code>values</code></li>
      <li>quand le client ferme la connexion (<code>None</code>), retourne <code>Ok(())</code></li></ul>`,
    starter: 'fn handle(mut stream: TcpStream) -> io::Result<()> {\n    \n}',
    solution: C(`
fn handle(mut stream: TcpStream) -> io::Result<()> {
    while let Some(req) = recv::<Request>(&mut stream)? {
        println!("[server] reçu: {req:?}");
        let resp = Response {
            id: req.id,
            greeting: format!("Bonjour {} !", req.name),
            sum: req.values.iter().sum(),
        };
        send(&mut stream, &resp)?;
    }
    Ok(())
}`),
    indice: '<code>while let Some(x) = expr? { … }</code> boucle tant qu’il y a des messages. Le turbofish <code>recv::&lt;Request&gt;</code> indique à <code>recv</code> quel type désérialiser.',
    regles: [
      { m: 'fn handle(mut ◊:TcpStream)->io::Result<()>{', msg: 'fn handle(mut stream: TcpStream) -> io::Result<()>' },
      { m: 'while let Some(◊)=recv::<Request>(&mut ◊)?', msg: 'while let Some(req) = recv::<Request>(&mut stream)?' },
      { m: ['id:◊.id', 'id:◊.id,'], msg: 'Response.id = req.id' },
      { m: 'greeting:format!("Bonjour', msg: 'greeting = format!("Bonjour … !")' },
      { m: ['sum:◊.values.iter().sum()', 'sum:◊.values.into_iter().sum()', 'sum:◊.values.iter().copied().sum()'], msg: 'sum = req.values.iter().sum()' },
      { m: 'send(&mut ◊,&◊)?', msg: 'send(&mut stream, &resp)?' },
      { m: 'Ok(())}', msg: 'Ok(()) quand le client a fini' },
    ],
  },
  {
    id: 'serveur', fichier: 'src/bin/server.rs', titre: 'Écouter le port', bareme: 'TcpListener · thread::scope',
    brief: `Écris <code>fn main() -&gt; io::Result&lt;()&gt;</code> :
      <ol><li><code>TcpListener::bind(ADDR)?</code> et affiche l’adresse</li>
      <li>dans un <code>thread::scope</code>, pour chaque connexion valide de <code>listener.incoming()</code>, lance un thread scopé qui appelle <code>handle(stream)</code> et affiche l’erreur avec <code>eprintln!</code> si elle échoue</li>
      <li>retourne <code>Ok(())</code></li></ol>`,
    starter: 'fn main() -> io::Result<()> {\n    \n}',
    solution: C(`
fn main() -> io::Result<()> {
    let listener = TcpListener::bind(ADDR)?;
    println!("[server] écoute sur {ADDR}");

    thread::scope(|s| {
        for stream in listener.incoming().flatten() {
            s.spawn(|| {
                if let Err(e) = handle(stream) {
                    eprintln!("[server] erreur: {e}");
                }
            });
        }
    });
    Ok(())
}`),
    indice: '<code>incoming()</code> donne des <code>io::Result&lt;TcpStream&gt;</code> : <code>.flatten()</code> ne garde que les <code>Ok</code>. Dans le scope, <code>s.spawn(|| …)</code> lance un thread qui peut emprunter.',
    regles: [
      { m: 'fn main()->io::Result<()>{', msg: 'fn main() -> io::Result<()>' },
      { m: 'TcpListener::bind(ADDR)?', msg: 'TcpListener::bind(ADDR)?' },
      { m: 'thread::scope(|◊|', msg: 'thread::scope(|s| …)' },
      { m: ['.incoming().flatten()', '.incoming(){', '.incoming().filter_map('], msg: 'boucle sur listener.incoming()' },
      { m: ['◊.spawn(||', '◊.spawn(move||'], msg: 's.spawn(|| …) : un thread par client' },
      { m: 'if let Err(◊)=handle(◊)', msg: 'if let Err(e) = handle(stream)' },
      { m: 'eprintln!(', msg: 'erreur affichée avec eprintln!' },
      { m: 'Ok(())}', msg: 'Ok(()) à la fin' },
    ],
  },

  /* ---------------- client.rs ---------------- */
  {
    id: 'client', fichier: 'src/bin/client.rs', titre: 'Le client', bareme: 'Emprunt partagé · let-else',
    brief: `Écris <code>fn main() -&gt; io::Result&lt;()&gt;</code> :
      <ol><li><code>TcpStream::connect(ADDR)?</code>, puis <code>let stream = &amp;stream;</code> : un emprunt partagé (<code>&amp;TcpStream</code> implémente <code>Read</code> et <code>Write</code>)</li>
      <li>dans un <code>thread::scope</code>, pour <code>id</code> de 1 à 6 inclus : <code>s.spawn(move || …)</code> qui construit <code>Request { id, name: "client-{id}", values: 1..=id }</code>, l’envoie, attend la <code>Response</code> et l’affiche, puis <code>.join().unwrap()?</code> tout de suite</li>
      <li>si <code>recv</code> renvoie <code>None</code>, retourne une erreur <code>UnexpectedEof</code> (avec un <b>let-else</b>)</li></ol>`,
    starter: 'fn main() -> io::Result<()> {\n    \n}',
    solution: C(`
fn main() -> io::Result<()> {
    let stream = TcpStream::connect(ADDR)?;
    // \`&TcpStream\` implémente Read + Write : un emprunt partagé suffit,
    // donc chaque thread scopé peut réemprunter la même connexion.
    let stream = &stream;

    thread::scope(|s| {
        for id in 1..=6 {
            // Scoped thread de pure démonstration : join immédiat, donc séquentiel.
            s.spawn(move || -> io::Result<()> {
                let mut conn = stream;

                let mut values = Vec::new();
                for v in 1..=id as i64 {
                    values.push(v);
                }
                let req = Request {
                    id,
                    name: format!("client-{id}"),
                    values,
                };

                send(&mut conn, &req)?;
                println!("[client] envoyé: {req:?}");

                let Some(resp) = recv::<Response>(&mut conn)? else {
                    return Err(io::Error::new(io::ErrorKind::UnexpectedEof, "connexion fermée"));
                };
                println!("[client] reçu: {resp:?}");
                Ok(())
            })
            .join()
            .unwrap()?;
        }
        Ok(())
    })
}`),
    indice: '<code>move</code> copie dans la closure <code>id</code> et la référence <code>stream</code> (les deux sont <code>Copy</code>). Dans le thread, <code>let mut conn = stream;</code> donne un <code>&amp;TcpStream</code> mutable à passer à <code>send</code> et <code>recv</code>. Le <code>scope</code> retourne la valeur de sa closure : termine-la par <code>Ok(())</code>.',
    regles: [
      { m: 'fn main()->io::Result<()>{', msg: 'fn main() -> io::Result<()>' },
      { m: 'TcpStream::connect(ADDR)?', msg: 'TcpStream::connect(ADDR)?' },
      { m: 'let ◊=&◊;', msg: 'let stream = &stream; (emprunt partagé)' },
      { m: 'thread::scope(|◊|', msg: 'thread::scope(|s| …)' },
      { m: 'for ◊ in 1..=6', msg: 'for id in 1..=6' },
      { m: '◊.spawn(move||', msg: 's.spawn(move || …)' },
      { m: 'Request{', msg: 'construit une Request' },
      { m: ['format!("client-{◊}")', 'format!("client-{}",◊)'], msg: 'name = "client-{id}"' },
      { m: 'send(&mut ◊,&◊)?', msg: 'send(&mut conn, &req)?' },
      { m: 'let Some(◊)=recv::<Response>(&mut ◊)?else{', msg: 'let Some(resp) = recv::<Response>(…)? else { … }' },
      { m: 'UnexpectedEof', msg: 'erreur UnexpectedEof si la connexion est fermée' },
      { m: '.join()', msg: '.join() du thread' },
    ],
  },
];
