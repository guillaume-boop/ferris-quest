// M2 — leçon + questions (variables, types, « tout est expression », contrôle ; rustlings 01 à 04)
LEVELS.push({
  id: 'm2', num: 2, icon: '🔢', title: 'Variables, types et expressions',
  goal: 'let, mut, shadowing, les types primitifs, « tout est expression », les boucles.',
  monster: { name: 'Le Slime Mutable', emoji: '🟢' },
  lesson: [
    { h: 'Immuable par défaut', code: C(`
let x = 5;
// x = 6;            // erreur : cannot assign twice to immutable variable
let mut y = 5;       // mut : la variable peut changer
y += 1;

let x = x * 2;       // shadowing : une NOUVELLE variable x (10)
let x = "texte";     // ... qui peut même changer de type

const MAX_POINTS: u32 = 100_000; // type obligatoire, MAJUSCULES`),
      tip: 'Le shadowing crée une nouvelle variable avec <code>let</code> ; <code>mut</code> modifie la même variable sans pouvoir changer son type.' },
    { h: 'Les types primitifs', code: C(`
let a: i32 = -42;       // i8 i16 i32 i64 i128 isize (signés)
let b: u8 = 255;        // u8 u16 u32 u64 u128 usize (non signés)
let c = 3.14;           // f64 par défaut (f32 existe)
let d: bool = true;
let e: char = '🦀';     // 4 octets : un caractère Unicode
let f = 7;              // i32 par défaut
let g = a as i64 + 1;   // conversion EXPLICITE avec as`),
      tip: 'Aucune conversion implicite, même de <code>i32</code> vers <code>i64</code>. En debug, un dépassement d’entier provoque un <code>panic</code>.' },
    { h: 'Tuples et tableaux', code: C(`
let t: (i32, f64, char) = (500, 6.4, 'z');
let (x, y, z) = t;          // déstructuration
let premier = t.0;          // accès par index

let a = [1, 2, 3, 4, 5];    // [i32; 5] : taille fixe
let zeros = [0; 3];         // [0, 0, 0]
let tranche = &a[1..3];     // slice &[i32] : [2, 3]`) },
    { h: 'Fonctions', code: C(`
fn add(a: i32, b: i32) -> i32 {
    a + b            // pas de ; : c'est la valeur retournée
}`), tip: 'Les types des paramètres et du retour sont <b>obligatoires</b>. <code>return</code> sert surtout à sortir plus tôt.' },
    { h: 'Tout est expression', code: C(`
let x = { 1 };       // sans ; : le bloc vaut 1
let x = { 1; };      // avec ; : le bloc vaut () (unit)

let y = if test { "Hello" } else { "World" };   // if est une expression`),
      p: 'Un bloc vaut sa <b>dernière expression sans point-virgule</b>, sinon <code>()</code>. Les deux branches d’un <code>if</code> doivent avoir le même type.' },
    { h: 'Les boucles', code: C(`
let mut compteur = 0;
let n = loop {                  // loop peut renvoyer une valeur
    compteur += 1;
    if compteur == 10 { break compteur * 2; }
};                              // n = 20

while compteur > 0 { compteur -= 1; }

for i in 0..5 { }               // 0, 1, 2, 3, 4
for i in 0..=5 { }              // 0 à 5 inclus
for x in a.iter() { }           // parcourt un tableau`) },
  ],
  questions: [
    { type: 'qcm', q: 'Que se passe-t-il ?', code: C(`
let x = 5;
x = 6;`), choices: ['Erreur de compilation : cannot assign twice to immutable variable', 'x vaut 6', 'Un simple warning', 'Panic à l’exécution'], answer: 0, explain: 'Les variables sont <b>immuables par défaut</b>. Il faut <code>let mut x</code>.' },
    { type: 'fill', q: 'Complète pour pouvoir incrémenter le compteur :', code: C(`
let ___ compteur = 0;
compteur += 1;`), answer: ['mut'], explain: '<code>mut</code> rend la variable modifiable.' },
    { type: 'tf', q: 'Ce code compile et <code>x</code> vaut 10 à la fin : <code>let x = 5; let x = x * 2;</code>', answer: true, explain: 'C’est le <b>shadowing</b> : le second <code>let</code> crée une nouvelle variable qui masque la première.' },
    { type: 'qcm', q: 'Quel est le type d’un littéral entier sans annotation, comme <code>let n = 7;</code> ?', choices: ['`i32`', '`i64`', '`isize`', '`u32`'], answer: 0, explain: '<code>i32</code> par défaut pour les entiers, <code>f64</code> pour les flottants.' },
    { type: 'qcm', q: 'Que manque-t-il à <code>const MAX = 100;</code> ?', choices: ['L’annotation de type : `const MAX: u32 = 100;`', 'Le mot-clé `mut`', 'Le mot-clé `static`', 'Rien, ça compile'], answer: 0, explain: 'Une <code>const</code> doit toujours être typée explicitement.' },
    { type: 'qcm', q: 'Quel est le type de <code>x</code> ?', code: 'let x = { 1; };', choices: ['`()` (unit)', '`i32`', '`bool`', 'Ne compile pas'], answer: 0, explain: 'Avec le <code>;</code>, la dernière instruction n’est plus une expression : le bloc vaut <code>()</code>.' },
    { type: 'qcm', q: 'Pourquoi cette fonction ne compile-t-elle pas ?', code: C(`
fn double(n: i32) -> i32 {
    n * 2;
}`), choices: ['Le `;` fait que le corps vaut `()` au lieu de `i32`', 'Il manque le mot-clé `return`', 'Le paramètre doit être `mut`', '`*` n’existe pas sur `i32`'], answer: 0, explain: 'Erreur <i>mismatched types</i> : retire le point-virgule pour renvoyer <code>n * 2</code>.' },
    { type: 'fill', q: 'Complète : <code>if</code> est une expression.', code: 'let y = ___ test { "Hello" } else { "World" };', answer: ['if'], explain: 'Les deux branches renvoient un <code>&str</code> : <code>y</code> est un <code>&str</code>.' },
    { type: 'qcm', q: 'Que vaut <code>n</code> ?', code: C(`
let mut c = 0;
let n = loop {
    c += 1;
    if c == 10 { break c * 2; }
};`), choices: ['20', '10', '0', 'Ne compile pas : loop ne renvoie rien'], answer: 0, explain: '<code>break valeur</code> fait sortir de <code>loop</code> en renvoyant la valeur.' },
    { type: 'qcm', q: 'Quelles valeurs parcourt <code>for i in 0..5</code> ?', choices: ['0, 1, 2, 3, 4', '0 à 5 inclus', '1 à 5', '1 à 4'], answer: 0, explain: '<code>0..5</code> exclut la borne haute ; <code>0..=5</code> l’inclut.' },
    { type: 'qcm', q: 'Combien d’octets occupe un <code>char</code> en Rust ?', choices: ['4 (un caractère Unicode)', '1', '2', 'Ça dépend du caractère'], answer: 0, explain: 'Un <code>char</code> est une valeur Unicode sur 4 octets : <code>\'🦀\'</code> est un char valide.' },
    { type: 'tf', q: 'Rust convertit automatiquement un <code>i32</code> en <code>i64</code> dans <code>let s: i64 = a + b;</code> si <code>a: i32</code>.', answer: false, explain: 'Aucune conversion implicite : il faut <code>a as i64</code> ou <code>i64::from(a)</code>.' },
    { type: 'qcm', q: 'Comment lire <code>6.4</code> dans <code>let t = (500, 6.4, \'z\');</code> ?', choices: ['`t.1`', '`t[1]`', '`t.get(1)`', '`t(1)`'], answer: 0, explain: 'On accède aux champs d’un tuple avec <code>.0</code>, <code>.1</code>, …' },
    { type: 'qcm', q: 'Que contient <code>let a = [3; 5];</code> ?', choices: ['`[3, 3, 3, 3, 3]`', '`[3, 5]`', '`[5, 5, 5]`', '`[0, 0, 0, 0, 0]`'], answer: 0, explain: '<code>[valeur; taille]</code> répète la valeur.' },
    { type: 'order', q: 'Remets la fonction dans l’ordre :', lines: ['fn carre(x: i32) -> i32 {', '    let resultat = x * x;', '    resultat', '}'], explain: 'La dernière ligne, sans <code>;</code>, est la valeur retournée.' },
  ],
});
