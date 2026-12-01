// M6 — leçon + questions (traits, généricité bornée, macros, lifetimes, itérateurs ; rustlings 14 à 18, 21)
LEVELS.push({
  id: 'm6', num: 6, icon: '🎭', title: 'Traits, génériques et macros',
  goal: 'Traits, généricité bornée, dyn, orphan rule, macros, lifetimes, itérateurs.',
  monster: { name: 'Le Métamorphe Générique', emoji: '🦎' },
  lesson: [
    { h: 'Les traits', code: C(`
trait Shape {
    fn area(&self) -> f64;                 // méthode requise
    fn name(&self) -> &'static str;
    fn describe(&self) -> String {         // comportement par défaut
        format!("{} d'aire {:.1}", self.name(), self.area())
    }
}

struct Square { side: f64 }
impl Shape for Square {                     // implémenté APRÈS la définition du type
    fn area(&self) -> f64 { self.side * self.side }
    fn name(&self) -> &'static str { "Square" }
}`), tip: 'Un trait est un contrat, comme une interface. Il porte des fonctions requises, des types associés, et peut fournir des comportements par défaut.' },
    { h: 'Généricité bornée', code: C(`
fn foo<T>(arg: T) {}                     // OK : on ne fait rien avec T
// fn foo<T>(arg: T) -> T { arg + 1 }    // ERREUR : rien ne dit que T sait faire +

fn plus_grand<T: PartialOrd>(a: T, b: T) -> T {   // borne de trait
    if a > b { a } else { b }
}
fn affiche<T>(x: T) where T: std::fmt::Debug { println!("{x:?}"); }`),
      tip: 'Un template C++ fait du « duck typing » statique. En Rust, la généricité doit <b>toujours être bornée par un trait</b> : un typage <b>nominal</b>.' },
    { h: 'Statique ou dynamique', code: C(`
fn total(v: &[impl Shape]) -> f64 { … }      // dispatch STATIQUE (monomorphisation)
fn total(v: &[Box<dyn Shape>]) -> f64 { … }  // dispatch DYNAMIQUE (vtable)`),
      p: 'Avec <code>dyn Shape</code>, on peut mélanger des carrés et des cercles dans un même vecteur.' },
    { h: 'Qui a le droit d’implémenter ?', p: 'Trois éléments : le trait, le type, l’implémentation. L’<code>impl</code> doit se trouver <b>dans la crate du trait ou dans celle du type</b>. Sinon : erreur <b>E0117</b> (<i>orphan rule</i>), par exemple pour <code>impl Display for Vec&lt;i32&gt;</code>.',
      tip: 'Pour appeler une méthode d’un trait, le trait doit être <b>en scope</b> : <code>use mon_trait::MonTrait;</code> (ou <code>as _</code> pour ne pas importer son nom).' },
    { h: 'Les macros !', code: C(`
println!("Hello {}", name);     // reconnaissables au !
assert_eq!(a, b);
let v = vec![2.0; 3];
#[derive(Debug, Serialize)]     // ou par un attribut sur une entité
#[cfg(test)]                    // compile ce module seulement pour cargo test

macro_rules! carre {
    ($x:expr) => { $x * $x };
}`), tip: 'Les macros créent ou transforment du code <b>à la compilation</b>, dans une phase préalable. Ce ne sont <b>pas</b> des fonctions. <code>cargo expand</code> montre le code généré.' },
    { h: 'Lifetimes', code: C(`
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}   // le résultat vit au plus aussi longtemps que x ET y`) },
    { h: 'Itérateurs et closures', code: C(`
let v = vec![1, 2, 3];
let doubles: Vec<i32> = v.iter().map(|x| x * 2).collect();   // [2, 4, 6]
let somme: i32 = v.iter().filter(|&&x| x > 1).sum();         // 5`),
      tip: 'Les itérateurs sont <b>paresseux</b> : rien ne s’exécute avant un consommateur (<code>collect</code>, <code>sum</code>, <code>for</code>…).' },
  ],
  questions: [
    { type: 'qcm', q: 'Un trait Rust ressemble le plus à…', choices: ['une interface qui peut porter des méthodes par défaut', 'une classe abstraite avec des champs', 'une macro', 'un module'], answer: 0, explain: 'Un contrat que les types implémentent, trait après trait.' },
    { type: 'fill', q: 'Complète :', code: C(`
___ Shape for Square {
    fn area(&self) -> f64 { self.side * self.side }
}`), answer: ['impl'], explain: '<code>impl Trait for Type</code>.' },
    { type: 'qcm', q: 'Pourquoi ce code ne compile-t-il pas ?', code: 'fn foo<T>(arg: T) -> T { arg + 1 }', choices: ['`T` n’est borné par aucun trait qui permet `+`', 'Il manque `return`', 'Les génériques n’existent pas en Rust', '`1` devrait être `1.0`'], answer: 0, explain: 'Contrairement aux templates C++, la généricité Rust doit être bornée par des traits.' },
    { type: 'fill', q: 'Complète la borne pour pouvoir comparer avec <code>&gt;</code> :', code: 'fn plus_grand<T: ___>(a: T, b: T) -> T { if a > b { a } else { b } }', answer: ['PartialOrd'], explain: '<code>PartialOrd</code> fournit <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>.' },
    { type: 'qcm', q: 'Que signifie l’erreur E0117 « only traits defined in the current crate can be implemented for arbitrary types » ?', choices: ['L’impl doit être dans la crate du trait ou dans celle du type (orphan rule)', 'Il manque une méthode du trait', 'Le trait n’est pas public', 'Le type n’est pas générique'], answer: 0, explain: 'Ta crate ne peut pas implémenter <code>Display</code> (std) pour <code>Vec</code> (std).' },
    { type: 'qcm', q: 'Le compilateur dit « items from traits can only be used if the trait is in scope ». Que faire ?', choices: ['Importer le trait : `use mon_trait::MonTrait;`', 'Rendre la struct `pub`', 'Ajouter `#[derive]`', 'Appeler la méthode avec `!`'], answer: 0, explain: '<code>use mon_trait::MonTrait as _;</code> l’importe sans ajouter son nom au scope.' },
    { type: 'tf', q: 'Les macros sont des fonctions appelées à l’exécution.', answer: false, explain: 'Elles sont développées <b>à la compilation</b>, avant la vérification des types.' },
    { type: 'qcm', q: 'À quoi sert <code>cargo expand</code> ?', choices: ['Afficher le code généré par les macros', 'Ajouter des dépendances', 'Agrandir la pile', 'Décompresser une crate'], answer: 0, explain: 'Pratique pour voir ce que produit un <code>#[derive]</code> ou un <code>println!</code>.' },
    { type: 'qcm', q: 'Quelle différence entre <code>&[Box&lt;dyn Shape&gt;]</code> et <code>&[impl Shape]</code> ?', choices: ['`dyn` : dispatch dynamique (vtable), types mélangés ; `impl` : statique, un seul type', 'Aucune', '`dyn` est plus rapide', '`impl` permet de mélanger les types'], answer: 0, explain: 'Générique = monomorphisation à la compilation. <code>dyn</code> = appel via un pointeur de fonction.' },
    { type: 'qcm', q: 'Que vaut <code>somme</code> ?', code: C(`
let v = vec![1, 2, 3];
let somme: i32 = v.iter().map(|x| x * 2).sum();`), choices: ['12', '6', '[2, 4, 6]', 'Ne compile pas'], answer: 0, explain: '2 + 4 + 6 = 12.' },
    { type: 'tf', q: 'Les itérateurs sont paresseux : <code>v.iter().map(f);</code> seul n’appelle jamais <code>f</code>.', answer: true, explain: 'Le compilateur prévient d’ailleurs : <i>iterators are lazy and do nothing unless consumed</i>.' },
    { type: 'fill', q: 'Complète l’annotation de lifetime du retour :', code: "fn longest<'a>(x: &'a str, y: &'a str) -> &___ str", answer: ["'a"], explain: 'Le résultat emprunte à <code>x</code> ou à <code>y</code> : il ne peut pas vivre plus longtemps qu’eux.' },
    { type: 'qcm', q: 'Que fait <code>#[cfg(test)]</code> devant <code>mod tests</code> ?', choices: ['Compile le module uniquement pour `cargo test`', 'Désactive les tests', 'Rend le module public', 'Lance les tests au démarrage'], answer: 0, explain: 'Les tests ne finissent pas dans le binaire de production.' },
    { type: 'order', q: 'Remets le trait dans l’ordre :', lines: ['trait Animal {', '    fn nom(&self) -> String;', '    fn crier(&self) -> String {', '        format!("{} crie !", self.nom())', '    }', '}'], explain: '<code>nom</code> est requise, <code>crier</code> a un comportement par défaut qui l’utilise.' },
  ],
});
