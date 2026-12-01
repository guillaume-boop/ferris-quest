// M4 — leçon + questions (types algébriques, struct, enum, pattern matching, Option, HashMap ; rustlings 07, 08, 11, 12)
LEVELS.push({
  id: 'm4', num: 4, icon: '🧩', title: 'Structs, enums et pattern matching',
  goal: 'Types produit et somme, impl, match exhaustif, Option, if let, HashMap.',
  monster: { name: 'L’Hydre Non-Exhaustive', emoji: '🐉' },
  lesson: [
    { h: 'Les types algébriques (ADT)', p: 'Pour décrire n’importe quelle donnée, Rust combine deux briques : le <b>type produit</b> (<code>struct</code>, tuple : A <b>et</b> B) et le <b>type somme</b> (<code>enum</code> : A <b>ou</b> B).',
      tip: 'Élément neutre du produit : <code>()</code> (unit). Élément neutre de la somme : l’enum vide, ou <code>!</code> (never).' },
    { h: 'Les structs', code: C(`
#[derive(Debug, Clone, PartialEq)]
struct Point { x: i32, y: i32 }       // struct classique
struct Couleur(u8, u8, u8);           // tuple struct
struct Marqueur;                      // unit struct

let x = 3;
let p = Point { x, y: 4 };            // raccourci : x vaut x
let q = Point { y: 0, ..p };          // les autres champs viennent de p
let Point { x, y } = q;               // déstructuration`) },
    { h: 'Méthodes et fonctions associées', code: C(`
impl Point {
    fn new(x: i32, y: i32) -> Self {   // fonction associée : Point::new(1, 2)
        Point { x, y }
    }
    fn norme2(&self) -> i32 { self.x * self.x + self.y * self.y }   // lecture
    fn deplacer(&mut self, dx: i32) { self.x += dx; }               // modification
    fn detruire(self) {}                                            // consomme
}`) },
    { h: 'Les enums portent des données', code: C(`
enum Message {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
}

match msg {                                    // match doit être EXHAUSTIF
    Message::Quit => println!("bye"),
    Message::Move { x, y } => println!("{x},{y}"),
    Message::Write(texte) => println!("{texte}"),
}`) },
    { h: 'Les motifs avancés', code: C(`
match n {
    1 | 2 => "petit",               // plusieurs motifs
    x @ 3..=9 => "moyen",           // @ : lie la valeur tout en testant
    x if x < 0 => "négatif",        // garde
    _ => "grand",                   // tout le reste
}
let (b, a) = (a, b);                // échange par déstructuration`),
      tip: 'Les bras sont testés dans l’ordre : le premier qui correspond gagne.' },
    { h: 'Option : pas de null', code: C(`
enum Option<T> { Some(T), None }      // dans la std

let o: Option<i32> = Some(5);
if let Some(v) = o { println!("{v}"); }       // un seul cas qui nous intéresse
let Some(v) = o else { return; };             // let-else : sort si None
while let Some(top) = pile.pop() { }          // tant qu'il y a des valeurs`) },
    { h: 'HashMap', code: C(`
use std::collections::HashMap;
let mut scores: HashMap<&str, u32> = HashMap::new();
scores.insert("Ferris", 10);
let s: Option<&u32> = scores.get("Ferris");   // Option : la clé peut manquer
*scores.entry("Corro").or_insert(0) += 1;     // insère 0 si absente, puis +1`) },
  ],
  questions: [
    { type: 'qcm', q: 'En théorie des types, une <code>enum</code> Rust est un type…', choices: ['somme (A ou B)', 'produit (A et B)', 'pointeur', 'dynamique'], answer: 0, explain: '<code>struct</code> et tuples sont des types produit, <code>enum</code> est un type somme.' },
    { type: 'qcm', q: 'Pourquoi ce code ne compile-t-il pas ?', code: C(`
enum Feu { Rouge, Orange, Vert }
match feu {
    Feu::Rouge => stop(),
    Feu::Vert => roule(),
}`), choices: ['non-exhaustive patterns : `Feu::Orange` n’est pas couvert', 'Il manque `break`', 'Un `match` doit finir par `default`', 'Les variantes doivent être en minuscules'], answer: 0, explain: 'Un <code>match</code> doit couvrir tous les cas : ajoute <code>Feu::Orange</code> ou <code>_</code>.' },
    { type: 'fill', q: 'Complète pour une méthode qui lit la structure sans la modifier :', code: 'fn aire(___) -> f64 { self.l * self.h }', answer: ['&self'], explain: '<code>&self</code> lecture · <code>&mut self</code> modification · <code>self</code> consommation.' },
    { type: 'qcm', q: 'Dans <code>Point::new(1, 2)</code>, <code>new</code> est…', choices: ['une fonction associée (sans `self`)', 'une méthode qui prend `&self`', 'un constructeur imposé par le langage', 'une macro'], answer: 0, explain: '<code>new</code> n’est qu’une convention : c’est une fonction associée qui retourne <code>Self</code>.' },
    { type: 'tf', q: 'En Rust, une référence peut valoir <code>null</code>.', answer: false, explain: 'Pas de null : l’absence se représente avec <code>Option&lt;T&gt;</code> (<code>Some</code> / <code>None</code>).' },
    { type: 'fill', q: 'Complète pour ne traiter que le cas <code>Some</code> :', code: 'if ___ Some(x) = option { println!("{x}"); }', answer: ['let'], explain: '<code>if let</code> vérifie une déstructuration.' },
    { type: 'qcm', q: 'Que renvoie ce match pour <code>n = 3</code> ?', code: C(`
match n {
    1 | 2 => "petit",
    3..=9 => "moyen",
    _ => "grand",
}`), choices: ['"moyen"', '"petit"', '"grand"', 'Ne compile pas'], answer: 0, explain: '<code>3..=9</code> est un motif d’intervalle inclusif.' },
    { type: 'qcm', q: 'Que fait le <code>@</code> dans <code>x @ 1..=5 => println!("{x}")</code> ?', choices: ['Il lie la valeur à `x` tout en testant le motif', 'Il prend l’adresse de `x`', 'Il déréférence `x`', 'Il ignore la valeur'], answer: 0, explain: 'On teste le motif <b>et</b> on récupère la valeur.' },
    { type: 'qcm', q: 'Que fait <code>let Some(v) = opt else { return; };</code> ?', choices: ['Déballe `opt` dans `v`, ou sort de la fonction si c’est `None`', 'Panique si c’est `None`', 'Met `v` à 0 si c’est `None`', 'Ne compile pas'], answer: 0, explain: 'C’est un <b>let-else</b> : le bloc <code>else</code> doit diverger (<code>return</code>, <code>break</code>, <code>panic!</code>…).' },
    { type: 'qcm', q: 'Que retourne <code>scores.get("Ferris")</code> sur une <code>HashMap&lt;&str, u32&gt;</code> ?', choices: ['`Option<&u32>`', '`u32`', '`&u32`, ou panic si la clé manque', '`Result<u32, KeyError>`'], answer: 0, explain: 'La clé peut ne pas exister : <code>None</code> dans ce cas.' },
    { type: 'fill', q: 'Complète pour compter les occurrences :', code: '*scores.entry(mot).___(0) += 1;', answer: ['or_insert'], explain: '<code>or_insert</code> renvoie un <code>&mut V</code> vers la valeur, insérée si elle manquait.' },
    { type: 'tf', q: 'Dans un <code>match</code>, l’ordre des bras compte : le premier motif qui correspond gagne.', answer: true, explain: 'Un <code>_</code> placé en premier rendrait les autres bras inatteignables (<i>unreachable pattern</i>).' },
    { type: 'qcm', q: 'À quoi sert <code>#[derive(Debug)]</code> sur une struct ?', choices: ['À générer l’implémentation du trait `Debug` (pour `{:?}`)', 'À activer le mode debug du compilateur', 'À rendre tous les champs publics', 'À ajouter des logs'], answer: 0, explain: '<code>derive</code> est une macro qui génère du code d’implémentation de trait.' },
    { type: 'qcm', q: 'Que fait <code>Point { x: 5, ..p1 }</code> ?', choices: ['Crée un Point avec x = 5, les autres champs pris dans p1', 'Copie p1 puis ajoute 5 à x', 'Crée un tableau de Points', 'Ne compile pas'], answer: 0, explain: 'C’est la syntaxe de mise à jour de struct.' },
    { type: 'order', q: 'Remets le bloc <code>impl</code> dans l’ordre :', lines: ['impl Point {', '    fn new(x: i32, y: i32) -> Self {', '        Point { x, y }', '    }', '}'], explain: 'Le raccourci <code>Point { x, y }</code> remplace <code>Point { x: x, y: y }</code>.' },
  ],
});
