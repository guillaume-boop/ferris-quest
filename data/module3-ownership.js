// M3 — leçon + questions (ownership « de main en main », emprunts, String/&str, Vec ; rustlings 05, 06, 09)
LEVELS.push({
  id: 'm3', num: 3, icon: '🤝', title: 'Ownership et emprunts',
  goal: 'Les 3 règles de l’ownership, move, clone, Copy, & et &mut, String et &str.',
  monster: { name: 'Le Spectre du Move', emoji: '👻' },
  lesson: [
    { h: 'Les 3 règles', p: '<b>1.</b> Toute valeur a une variable qui en est le <b>propriétaire</b>. <b>2.</b> Il n’y a qu’<b>un seul propriétaire</b> à la fois. <b>3.</b> Quand le propriétaire sort du scope, la valeur est <b>libérée</b> (<i>dropped</i>).',
      tip: 'Une gestion explicite et prévisible, <b>sans garbage collector</b>, et garantie par le <b>compilateur</b> (pas à l’exécution). Fini les <i>use after free</i> et les <i>double free</i>. La solidité de ce système a été prouvée formellement en 2018.' },
    { h: 'Move : de main en main', code: C(`
let numbers = vec![1, 2, 3, 4, 5];
let other_numbers = numbers;          // MOVE : other_numbers devient propriétaire
println!("{:?}", other_numbers);
// println!("{:?}", numbers);         // erreur : borrow of moved value: \`numbers\`

let cloned = other_numbers.clone();   // copie profonde explicite : pas de move`),
      tip: 'Par défaut, rien n’est copiable ni clonable. Seuls les types triviaux (<code>i32</code>, <code>f64</code>, <code>bool</code>, <code>char</code>, tuples de types <code>Copy</code>…) implémentent <code>Copy</code> : pour eux, l’affectation copie.' },
    { h: 'Move et fonctions', code: C(`
fn consume(numbers: Vec<i32>) {      // prend la propriété
    let sum: i32 = numbers.iter().sum();
    println!("The sum is {sum}");
}                                    // numbers est libéré ici

fn produce() -> Vec<i32> {
    let mut numbers = Vec::new();
    for i in 0..4 { numbers.push(i); }
    numbers                          // rend la propriété à l'appelant : AUCUNE copie
}`), tip: 'Passer en argument ou retourner, c’est un <code>std::move</code> de C++11 vérifié par le compilateur : la variable source ne peut plus être réutilisée.' },
    { h: 'Emprunter : & et &mut', code: C(`
fn borrow(numbers: &Vec<i32>) -> i32 {        // lecture seule
    // numbers.push(42);                      // erreur : pas mutable
    numbers.iter().sum()
}
fn borrow_and_mut(numbers: &mut Vec<i32>) {   // lecture/écriture
    numbers.push(42);
}

let mut numbers = vec![1, 2, 3];
borrow(&numbers);            // on garde la propriété
borrow_and_mut(&mut numbers);`),
      tip: 'La règle d’or : <b>soit</b> plusieurs emprunts <code>&</code> en lecture, <b>soit</b> un seul <code>&mut</code>, jamais les deux en même temps. C’est vérifié partout, y compris en programmation concurrente.' },
    { h: 'Pas de référence pendante', code: C(`
let mut v = vec![1, 2, 3];
let first = &v[0];
// v.push(4);       // erreur : push peut réallouer, first pointerait dans le vide
println!("{first}");

// fn dangle() -> &String { let s = String::from("x"); &s }   // refusé : s meurt ici`) },
    { h: 'String et &str', code: C(`
let lit: &str = "Ferris";              // &'static str : emprunt d'un texte figé
let mut s = String::from("Hello");     // String : possédée, sur le tas, modifiable
s.push_str(", world");
let t = "abc".to_string();             // &str -> String
let r: &str = &s[0..5];                // slice : emprunt d'une partie ("Hello")
fn longueur(s: &str) -> usize { s.len() }   // &str accepte &String et les littéraux`) },
  ],
  questions: [
    { type: 'qcm', q: 'Que se passe-t-il ?', code: C(`
let a = vec![1, 2, 3];
let b = a;
println!("{:?}", a);`), choices: ['Erreur de compilation : borrow of moved value', 'Affiche `[1, 2, 3]`', 'Affiche `[]`', 'Panic à l’exécution'], answer: 0, explain: '<code>let b = a;</code> <b>déplace</b> le vecteur : <code>a</code> n’est plus utilisable.' },
    { type: 'qcm', q: 'Et avec un entier ?', code: C(`
let a = 5;
let b = a;
println!("{}", a);`), choices: ['Affiche 5', 'Erreur : borrow of moved value', 'Affiche 0', 'Panic'], answer: 0, explain: '<code>i32</code> implémente <code>Copy</code> : l’affectation copie la valeur au lieu de la déplacer.' },
    { type: 'tf', q: '<code>clone()</code> sur un <code>Vec</code> fait une copie profonde.', answer: true, explain: 'Le clone duplique les données sur le tas. Il est explicite pour qu’on voie le coût.' },
    { type: 'qcm', q: 'Quelle est la règle des emprunts ?', choices: ['Plusieurs `&` OU un seul `&mut`, jamais les deux à la fois', 'Autant de `&mut` qu’on veut', 'Un seul `&` à la fois', 'Les emprunts ne sont vérifiés qu’à l’exécution'], answer: 0, explain: 'Lecteurs multiples XOR écrivain unique, vérifié à la compilation.' },
    { type: 'fill', q: 'Complète pour que la fonction puisse modifier le vecteur sans le prendre :', code: 'fn ajoute(v: ___ Vec<i32>) { v.push(42); }', answer: ['&mut'], explain: 'Un emprunt mutable : l’appel s’écrit <code>ajoute(&mut v)</code>.' },
    { type: 'qcm', q: 'Quand une valeur est-elle libérée ?', choices: ['Quand son propriétaire sort du scope', 'Quand le garbage collector passe', 'Quand on appelle `free()`', 'À la fin du programme seulement'], answer: 0, explain: 'C’est le <i>drop</i> automatique, déterminé à la compilation.' },
    { type: 'qcm', q: 'Pourquoi ce code ne compile-t-il pas ?', code: C(`
fn consume(v: Vec<i32>) {}
let v = vec![1];
consume(v);
consume(v);`), choices: ['Le premier appel a déplacé `v` : use of moved value', '`consume` ne renvoie rien', 'Il faut `let mut v`', 'Un `Vec` ne peut pas être passé en argument'], answer: 0, explain: 'Passer <code>v</code> par valeur transfère la propriété. Il faudrait <code>&v</code> ou <code>v.clone()</code>.' },
    { type: 'qcm', q: 'Quel est le type du littéral <code>"Ferris"</code> ?', choices: ['`&\'static str`', '`String`', '`char`', '`Vec<u8>`'], answer: 0, explain: 'Un emprunt vers du texte stocké dans le binaire, valable pendant tout le programme.' },
    { type: 'fill', q: 'Complète pour créer une <code>String</code> possédée :', code: 'let s = ___::from("salut");', answer: ['String'], explain: 'Ou <code>"salut".to_string()</code>.' },
    { type: 'tf', q: 'Retourner un gros <code>Vec</code> depuis une fonction copie tout son contenu.', answer: false, explain: 'C’est un <b>move</b> : seule la propriété est transférée, les données restent en place.' },
    { type: 'qcm', q: 'Pourquoi ce code est-il refusé ?', code: C(`
let mut v = vec![1, 2, 3];
let first = &v[0];
v.push(4);
println!("{first}");`), choices: ['`v` est emprunté en lecture (`first`) pendant qu’on le modifie', '`push` n’existe pas sur un Vec', 'Il manque `.clone()` sur `v[0]`', 'Il est accepté : il affiche 1'], answer: 0, explain: '<code>push</code> peut réallouer le vecteur : <code>first</code> pointerait dans le vide. Le borrow checker l’interdit.' },
    { type: 'qcm', q: 'Lequel de ces types n’est <b>pas</b> <code>Copy</code> ?', choices: ['`String`', '`i32`', '`bool`', '`(u8, char)`'], answer: 0, explain: 'Une <code>String</code> possède un buffer sur le tas : on la <b>déplace</b> ou on la <b>clone</b>.' },
    { type: 'qcm', q: 'Pourquoi préférer <code>fn f(s: &str)</code> à <code>fn f(s: &String)</code> ?', choices: ['`&str` accepte aussi bien un `&String` qu’un littéral', '`&str` est mutable', '`&String` ne compile pas', '`&str` copie le texte'], answer: 0, explain: 'Un <code>&String</code> se convertit automatiquement en <code>&str</code> (deref coercion).' },
    { type: 'order', q: 'Remets dans l’ordre pour que ça compile et affiche « Hello, world » :', lines: ['let mut s = String::from("Hello");', 's.push_str(", world");', 'let r = &s;', 'println!("{r}");'], explain: 'On modifie avant d’emprunter : pas de <code>&mut</code> actif pendant l’emprunt <code>r</code>.' },
  ],
});
