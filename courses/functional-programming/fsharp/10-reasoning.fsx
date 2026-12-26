// part: Types and proofs

// %% [group] Types: derive and explain
// see: cmp:typ-inference

// %% Type derivation: a template you can copy
// id: typ-template
// for: The text of a full answer to "why is this the most general type?", shown for map.
// words: derive type derivation inference principal most general type explain typeudledning begrund template skabelon
// note: Three parts give the points: a type variable for each argument, a constraint with its reason for each part of the code, and a last line that says no more constraints exist.
// see: exam-dec26-12 exam-dec25-types exam-may26-types
let rec map f xs =
  match xs with
  | []      -> []                     // (1)
  | x::tail -> f x :: map f tail      // (2)

// Let f : t1, xs : t2 and the result of map f xs : t3, so map : t1 -> t2 -> t3.
//
// - In (1), xs is matched with [], so xs is a list: t2 = 'a list, where 'a is new.
// - In (1), the result is [], so t3 = 'b list, where 'b is new.
// - In (2), xs : 'a list is matched with x::tail, so x : 'a and tail : 'a list.
// - f is applied to x, so f is a function: t1 = 'a -> t4, and f x : t4.
// - map f tail is a recursive call. Its arguments have the types t1 and 'a list,
//   as required, and its type is t3 = 'b list.
// - :: requires an element and a list of the same type: f x : 'b, so t4 = 'b.
// - The result of (2) is then 'b list, the same as in (1).
//
// There are no more constraints, so 'a and 'b can be any types. The most general type is
//   map : ('a -> 'b) -> 'a list -> 'b list
// --- test
map (fun x -> x > 1) [1; 2; 3]

// %% What each piece of code says about the types
// id: typ-rules
// for: Look up a construct, and copy the constraint it gives.
// words: rules constraints typing regler typeregler equality comparison overview
// if e0 then e1 else e2     e0 : bool, and e1 and e2 have the same type
// match e with p1 -> e1 ... e and all patterns have the same type; all results have the same type
// []                        'a list, with 'a new
// x::xs                     x : 'a, xs : 'a list, and the whole is 'a list
// xs @ ys                   both 'a list
// (e1, e2)                  t1 * t2
// f x                       f : t1 -> t2, x : t1, and the whole is t2
// fun x -> e                t1 -> t2, where x : t1 and e : t2
// a = b, a <> b             same type, and 'a : equality
// a < b, max a b            same type, and 'a : comparison
// a + b, a * b              same type; int if nothing else is known
// a && b, a || b, not a     bool
// f >> g                    f : 'a -> 'b, g : 'b -> 'c, and the whole is 'a -> 'c
let f1 a b c = if a b then b else c
let f2 x y z = x (y z)
let f3 x ys = List.exists (fun (a, b) -> a = x && b) ys
let f4 xs = List.fold (fun acc x -> max acc x) (List.head xs) xs
// --- test
f3 1 [(1, false); (1, true)]
f4 [3; 9; 4]

// %% Types of common functions, to practise on
// id: typ-practice
// for: Cover the types and work them out yourself, then compare.
// words: practice types øvelse signature infer
let g1 f x = f (f x)
let g2 f g x = (f x, g x)
let g3 f (x, y) = f y x
let rec g4 p xs =
  match xs with
  | []                   -> None
  | (a, b)::_ when p a   -> Some b
  | _::rest              -> g4 p rest
let rec g5 f xs ys =
  match (xs, ys) with
  | (x::xt, y::yt) -> f x y :: g5 f xt yt
  | _              -> []
let g6 x = fun y -> [x; y]
// --- test
g4 (fun n -> n > 1) [(1, "a"); (2, "b")]

// %% Find expressions with a given type
// id: typ-instance
// for: "Give e1 and e2 so that f e1 e2 has the type ...": choose values for the type variables, then write the simplest expression of each type.
// words: instance expressions of type int -> int list find udtryk af type
// note: To get exactly (int -> int) list and not something more general, use an operation that only fits int, such as x + 1.
let rec map f xs =
  match xs with
  | []      -> []
  | x::tail -> f x :: map f tail

// wanted: map e1 e2 : (int -> int) list
// 'b must be int -> int. 'a can be anything; choose int.
let e1 = fun a -> (fun x -> x + a)      // int -> int -> int
let e2 = [1; 2]                         // int list
let result = map e1 e2

// simple expressions of some types
let v1 = (fun x -> x + 1)               // int -> int
let v2 = [fun x -> x + 1]               // (int -> int) list
let v3 = (fun x -> x > 0)               // int -> bool
let v4 = Some [(1, "a")]                // (int * string) list option
let v5 = (fun f -> f 1 + 1)             // (int -> int) -> int
// --- test
List.map (fun h -> h 10) result

// %% Type annotations
// id: typ-annotate
// for: Write a type when F# chooses the wrong one, or when the task gives the type.
// words: annotation annotate explicit type float default int constraint when comparison angiv
let square (x: float) = x * x             // the argument
let square2 x : float = x * x             // the result
let empty : int list = []

let isLarger<'a when 'a: comparison> (x: 'a) (y: 'a) = x > y

let withMember (s: string) = s.Length     // needed before .Length
// --- test
square 3.0
isLarger "b" "a"

// %% [group] Proofs and explanations
// see: cmp:rea-induction

// %% Proof by induction on lists: a template
// id: rea-induction
// for: Prove that a property holds for all lists. The base case is [], and the step goes from tail to x::tail.
// words: induction proof structural prove bevis induktion hypothesis append length
let rec length xs =
  match xs with
  | []      -> 0                    // L1
  | _::tail -> 1 + length tail      // L2

let rec append xs ys =
  match xs with
  | []      -> ys                   // A1
  | x::tail -> x :: append tail ys  // A2

// Claim: length (append xs ys) = length xs + length ys, for all lists xs and ys.
// Proof by structural induction on xs.
//
// Base case, xs = []:
//   length (append [] ys)
//   = length ys                          (A1)
//   = 0 + length ys
//   = length [] + length ys              (L1)
//
// Step, xs = x::tail.
// Induction hypothesis: length (append tail ys) = length tail + length ys.
//   length (append (x::tail) ys)
//   = length (x :: append tail ys)       (A2)
//   = 1 + length (append tail ys)        (L2)
//   = 1 + length tail + length ys        (induction hypothesis)
//   = length (x::tail) + length ys       (L2)
//
// So the claim holds for all xs.
// --- test
length (append [1; 2] [3]) = length [1; 2] + length [3]

// %% Proof that an accumulator version is correct
// id: rea-accumulator
// for: Prove a more general claim, for every value of the accumulator.
// words: accumulator proof correct induction factorial reverse bevis akkumulator equal
let rec fact n = if n = 0 then 1 else n * fact (n - 1)
let rec factA (n, acc) = if n = 0 then acc else factA (n - 1, n * acc)

// Claim: factA (n, acc) = fact n * acc, for all n >= 0 and all acc.
// Proof by induction on n.
//
// n = 0:   factA (0, acc) = acc = 1 * acc = fact 0 * acc.
//
// n > 0.   Induction hypothesis: factA (n-1, a) = fact (n-1) * a, for all a.
//   factA (n, acc)
//   = factA (n-1, n * acc)               (definition)
//   = fact (n-1) * (n * acc)             (hypothesis with a = n * acc)
//   = (n * fact (n-1)) * acc
//   = fact n * acc                       (definition)
//
// With acc = 1: factA (n, 1) = fact n.
// --- test
List.forall (fun n -> factA (n, 3) = fact n * 3) [0 .. 10]

// %% Proof by induction on trees
// id: rea-tree
// for: One induction hypothesis for each subtree.
// words: tree induction structural proof mirror size bevis træ
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec size t =
  match t with
  | Lf          -> 0                              // S1
  | Nd(l, _, r) -> size l + 1 + size r            // S2
let rec mirror t =
  match t with
  | Lf          -> Lf                             // M1
  | Nd(l, a, r) -> Nd(mirror r, a, mirror l)      // M2

// Claim: size (mirror t) = size t, for all trees t.
//
// t = Lf:  size (mirror Lf) = size Lf              (M1)
//
// t = Nd(l, a, r).
// Induction hypotheses: size (mirror l) = size l and size (mirror r) = size r.
//   size (mirror (Nd(l, a, r)))
//   = size (Nd(mirror r, a, mirror l))             (M2)
//   = size (mirror r) + 1 + size (mirror l)        (S2)
//   = size r + 1 + size l                          (both hypotheses)
//   = size (Nd(l, a, r))                           (S2)
// --- test
size (mirror (Nd(Lf, 1, Nd(Lf, 2, Lf)))) = size (Nd(Lf, 1, Nd(Lf, 2, Lf)))

// %% Evaluation step by step
// id: rea-evaluate
// for: How to write the steps when a task asks how an expression is evaluated.
// words: evaluation steps trace reduce environment evaluering trin beregning pending
let rec sum xs =
  match xs with
  | []      -> 0
  | x::tail -> x + sum tail

// sum [1; 2; 3]
// = 1 + sum [2; 3]
// = 1 + (2 + sum [3])
// = 1 + (2 + (3 + sum []))
// = 1 + (2 + (3 + 0))           three additions wait on the stack: not tail-recursive
// = 6

let rec sumA acc xs =
  match xs with
  | []      -> acc
  | x::tail -> sumA (acc + x) tail

// sumA 0 [1; 2; 3]
// = sumA 1 [2; 3]
// = sumA 3 [3]
// = sumA 6 []                   nothing waits: tail-recursive
// = 6
// --- test
(sum [1; 2; 3], sumA 0 [1; 2; 3])

// %% Which calls are tail calls?
// id: rea-tail
// for: A call is a tail call when nothing is left to do after it.
// words: is it tail recursive call position halekald explain which begrund not tail recursive
// note: Not in tail position: the argument of a function or a constructor, a side of an operator such as + or ::, the condition of if, and the e in `match e with`.
let rec a n = if n = 0 then 0 else a (n - 1)          // yes
let rec b n = if n = 0 then 0 else 1 + b (n - 1)      // no: 1 + waits
let rec c xs =                                        // no: :: waits
  match xs with
  | []      -> []
  | x::tail -> x :: c tail
let rec d p xs =                                      // yes: && and || end with a tail call
  match xs with
  | []      -> true
  | x::tail -> p x && d p tail
let rec e n k = if n = 0 then k 0                     // yes: the work is in the continuation
                else e (n - 1) (fun v -> k (v + 1))
// --- test
(a 5, b 5, c [1; 2], d (fun x -> x > 0) [1; 2], e 5 id)

// %% Test a property on many inputs
// id: rea-property
// for: Say what must be true for every input, and try it on a lot of them.
// words: property test testing random fscheck afprøvning egenskab
let rec insert x ys =
  match ys with
  | []               -> [x]
  | y::_ when x <= y -> x::ys
  | y::tail          -> y :: insert x tail
let sort xs = List.foldBack insert xs []

// all lists of length n with elements from xs
let rec listsOf n xs =
  if n = 0 then [[]]
  else List.collect (fun ys -> List.map (fun x -> x::ys) xs) (listsOf (n - 1) xs)

let isSorted xs = List.forall (fun (a, b) -> a <= b) (List.pairwise xs)
let sameElements xs ys = List.countBy id xs |> Set.ofList = (List.countBy id ys |> Set.ofList)
let prop xs = isSorted (sort xs) && sameElements xs (sort xs)
// --- test
List.length (listsOf 4 [1; 2; 3])
List.forall prop (listsOf 4 [1; 2; 3])

// %% [group] Lambda calculus in F#
// see: cmp:rea-lambda

// %% Booleans and numbers as functions
// id: lam-church
// for: The encodings from the lecture, written so F# can run them.
// words: lambda calculus church encoding boolean number successor kodning beta reduction
let tru  = fun x y -> x
let fls  = fun x y -> y
let notC b = fun x y -> b y x
let andC b1 b2 = fun x y -> b1 (b2 x y) y
let orC b1 b2 = fun x y -> b1 x (b2 x y)
let toBool b = b true false

// the number n is "use f n times"
let zero = fun f x -> x
let succ n = fun f x -> f (n f x)
let plus m n = fun f x -> m f (n f x)
let times m n = fun f x -> m (n f) x
let toInt n = n (fun k -> k + 1) 0
// --- test
toBool (andC tru (notC fls))
toInt (plus (succ (succ zero)) (succ zero))
toInt (times (succ (succ zero)) (succ (succ (succ zero))))

// %% Lambda terms as a data type
// id: lam-terms
// for: Free variables, substitution and reduction to normal form.
// words: lambda term beta reduction substitution free variables alpha rename normal form reduktion
type Term =
  | Var of string
  | Lam of string * Term
  | App of Term * Term

let rec free t =
  match t with
  | Var x      -> Set.singleton x
  | Lam(x, e)  -> Set.remove x (free e)
  | App(a, b)  -> Set.union (free a) (free b)

let rec fresh x used = if Set.contains x used then fresh (x + "'") used else x

// t with s in the place of x, renaming where a variable would be captured
let rec subst x s t =
  match t with
  | Var y              -> if x = y then s else t
  | App(a, b)          -> App(subst x s a, subst x s b)
  | Lam(y, _) when x = y -> t
  | Lam(y, e) ->
      let z = fresh y (Set.union (free s) (Set.remove y (free e)))
      Lam(z, subst x s (subst y (Var z) e))

// one step, outermost and leftmost first
let rec step t =
  match t with
  | App(Lam(x, e), s) -> Some (subst x s e)
  | App(a, b) ->
      match step a with
      | Some a1 -> Some (App(a1, b))
      | None    -> Option.map (fun b1 -> App(a, b1)) (step b)
  | Lam(x, e) -> Option.map (fun e1 -> Lam(x, e1)) (step e)
  | Var _     -> None

let rec normal t =                      // does not stop when there is no normal form
  match step t with
  | None    -> t
  | Some t1 -> normal t1
// --- test
normal (App(App(Lam("x", Lam("y", Var "x")), Var "a"), Var "b"))
normal (App(Lam("x", Lam("y", App(Var "x", Var "y"))), Var "y"))

// %% Recursion without rec
// id: lam-fix
// for: The fixed point function turns a function with "the recursive call as an argument" into a recursive one.
// words: fixpoint fixed point combinator y recursion rekursion fikspunkt
let rec fix f x = f (fix f) x

let fact = fix (fun self n -> if n = 0 then 1 else n * self (n - 1))
// --- test
fact 5
