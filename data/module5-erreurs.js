// M5 — leçon + questions (gestion des erreurs « sans sortir du chemin nominal », conversions From/Into ; rustlings 13, 23)
LEVELS.push({
  id: 'm5', num: 5, icon: '🛡️', title: 'Erreurs et conversions',
  goal: 'panic!, Result, l’opérateur ?, unwrap/expect, From/Into, TryFrom.',
  monster: { name: 'Le Golem Panic', emoji: '🗿' },
  lesson: [
    { h: 'Pas d’exceptions', p: 'Dans l’esprit des langages fonctionnels, Rust n’a <b>pas d’exceptions</b>. Les erreurs <b>récupérables</b> sont <b>retournées</b> par la fonction (<code>Result&lt;T, E&gt;</code>). Les erreurs <b>irrécupérables</b> (failures) interrompent le thread avec <code>panic!(message)</code>.',
      tip: 'Un <code>panic!</code> arrive aussi quand on gère mal un cas limite : <code>unknown_result.unwrap()</code> sur un <code>Err</code> ou un <code>None</code>.' },
    { h: 'Option et Result', code: C(`
enum Option<T>    { Some(T), None }      // ≈ std::optional<T>
enum Result<T, E> { Ok(T), Err(E) }      // entre std::variant<T, E> et std::expected

match "42".parse::<i32>() {
    Ok(n) => println!("nombre : {n}"),
    Err(e) => println!("erreur : {e}"),
}`) },
    { h: 'L’opérateur ?', code: C(`
use std::num::ParseIntError;

fn double(s: &str) -> Result<i32, ParseIntError> {
    let n = s.trim().parse::<i32>()?;   // Err : on retourne l'erreur tout de suite
    Ok(n * 2)                           // Ok : on continue avec la valeur
}`),
      tip: '<code>?</code> ne marche que dans une fonction qui retourne un <code>Result</code> (ou un <code>Option</code>). L’erreur est convertie au passage avec <code>From</code>. Même <code>main</code> peut retourner <code>Result&lt;(), Box&lt;dyn Error&gt;&gt;</code>.' },
    { h: 'Déballer ou transformer', code: C(`
opt.unwrap()                  // panic si None / Err
opt.expect("config absente")  // idem, avec ton message
opt.unwrap_or(0)              // valeur par défaut
opt.ok_or("vide")?            // Option -> Result
res.map(|n| n * 2)            // transforme la valeur Ok
res.map_err(MonErreur::from)  // transforme l'erreur`) },
    { h: 'Ses propres erreurs', code: C(`
#[derive(Debug)]
enum CreationError { Negatif, Zero }

impl std::fmt::Display for CreationError {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "{}", match self { Self::Negatif => "négatif", Self::Zero => "zéro" })
    }
}
impl std::error::Error for CreationError {}

fn main() -> Result<(), Box<dyn std::error::Error>> { /* … */ Ok(()) }`) },
    { h: 'Conversions : as, From, Into, TryFrom', code: C(`
let n: i32 = 300;
let b = n as u8;                          // 44 : as tronque sans prévenir

struct Foo { s: &'static str, n: u16 }
impl From<&'static str> for Foo {
    fn from(v: &'static str) -> Self { Foo { s: v, n: 0 } }
}
let f = Foo::from("Bob");
let g: Foo = "Mary".into();               // Into est offert dès que From existe

let petit = u8::try_from(300i32);         // Err(TryFromIntError) : conversion faillible`),
      tip: 'Une conversion est soit <b>explicite</b>, soit codée avec <code>From</code>. Implémenter <code>From&lt;T&gt; for U</code> donne gratuitement <code>Into&lt;U&gt; for T</code>.' },
  ],
  questions: [
    { type: 'qcm', q: 'Comment Rust gère-t-il les erreurs récupérables ?', choices: ['En retournant un `Result<T, E>`', 'Avec `try` / `catch`', 'Avec des codes `errno` globaux', 'En renvoyant `null`'], answer: 0, explain: 'Pas d’exceptions : l’erreur fait partie du type de retour.' },
    { type: 'qcm', q: 'Que fait <code>?</code> dans <code>let n = s.parse::&lt;i32&gt;()?;</code> ?', choices: ['Si c’est `Err`, retourne l’erreur tout de suite ; sinon déballe la valeur', 'Ignore l’erreur et met `n` à 0', 'Panique si c’est `Err`', 'Rend `n` optionnel'], answer: 0, explain: 'C’est une propagation précoce, avec conversion de l’erreur via <code>From</code>.' },
    { type: 'tf', q: 'On peut utiliser <code>?</code> dans une fonction qui retourne <code>()</code>.', answer: false, explain: 'Il faut que la fonction retourne un <code>Result</code> ou un <code>Option</code> pour pouvoir propager.' },
    { type: 'fill', q: 'Complète pour convertir la chaîne en nombre :', code: 'let n: i32 = "42".___()?;', answer: ['parse'], explain: '<code>parse</code> renvoie un <code>Result&lt;i32, ParseIntError&gt;</code>.' },
    { type: 'qcm', q: 'Que se passe-t-il avec <code>let o: Option&lt;i32&gt; = None; o.unwrap();</code> ?', choices: ['Panic : called `Option::unwrap()` on a `None` value', 'Renvoie 0', 'Erreur de compilation', 'Renvoie `None`'], answer: 0, explain: '<code>unwrap</code> est un pari : à réserver aux tests ou aux cas impossibles.' },
    { type: 'qcm', q: 'Quelle est la différence entre <code>expect("…")</code> et <code>unwrap()</code> ?', choices: ['`expect` panique avec ton message personnalisé', '`expect` ne panique jamais', '`expect` renvoie une valeur par défaut', 'Aucune'], answer: 0, explain: 'Le message aide à comprendre <b>pourquoi</b> on pensait que ça ne pouvait pas échouer.' },
    { type: 'fill', q: 'Complète pour permettre <code>Foo::from("Bob")</code> :', code: 'impl ___<&\'static str> for Foo {', answer: ['From'], explain: 'Le trait <code>From&lt;T&gt;</code> définit <code>fn from(v: T) -> Self</code>.' },
    { type: 'tf', q: 'Si <code>From&lt;T&gt; for U</code> est implémenté, alors <code>t.into()</code> fonctionne pour obtenir un <code>U</code>.', answer: true, explain: 'La std fournit <code>impl&lt;T, U&gt; Into&lt;U&gt; for T where U: From&lt;T&gt;</code>.' },
    { type: 'qcm', q: 'Que renvoie <code>u32::try_from(-1i64)</code> ?', choices: ['`Err(TryFromIntError)`', '`Ok(4294967295)`', 'Panic', '`Ok(0)`'], answer: 0, explain: '<code>TryFrom</code> sert aux conversions qui peuvent échouer : -1 ne tient pas dans un <code>u32</code>.' },
    { type: 'qcm', q: 'Que vaut <code>b</code> ?', code: C(`
let n: i32 = 300;
let b = n as u8;`), choices: ['44', '255', '300', 'Panic : dépassement'], answer: 0, explain: '<code>as</code> tronque sans prévenir : 300 − 256 = 44. Préfère <code>u8::try_from(n)</code>.' },
    { type: 'qcm', q: 'Que fait <code>opt.ok_or("vide")</code> ?', choices: ['Transforme un `Option` en `Result` (`None` → `Err("vide")`)', 'Panique avec le message "vide"', 'Remplace `None` par la chaîne "vide"', 'Transforme un `Result` en `Option`'], answer: 0, explain: 'Pratique juste avant un <code>?</code>.' },
    { type: 'qcm', q: 'Quand <code>panic!</code> est-il approprié ?', choices: ['Pour un bug ou un invariant violé, irrécupérable', 'Quand un fichier de config est absent', 'Quand l’utilisateur tape un mauvais nombre', 'Jamais, il n’existe pas en Rust'], answer: 0, explain: 'Les erreurs attendues (entrée invalide, réseau…) se retournent dans un <code>Result</code>.' },
    { type: 'qcm', q: 'À quoi sert <code>Box&lt;dyn std::error::Error&gt;</code> comme type d’erreur ?', choices: ['À retourner n’importe quel type d’erreur, via un trait object', 'À allouer l’erreur sur la pile', 'À ignorer les erreurs', 'À convertir une erreur en panic'], answer: 0, explain: 'Toute erreur qui implémente <code>Error</code> s’y convertit avec <code>?</code>.' },
    { type: 'order', q: 'Remets la fonction dans l’ordre :', lines: ['fn lire_age(s: &str) -> Result<u8, ParseIntError> {', '    let age = s.trim().parse::<u8>()?;', '    Ok(age)', '}'], explain: 'Le <code>?</code> propage l’erreur, et la fin enveloppe la valeur dans <code>Ok</code>.' },
  ],
});
