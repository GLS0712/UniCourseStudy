// part: Exams solved

// %% [group] December 2026

// %% Task 1: payload, recursively
// id: exam-dec26-1
// for: One helper for a list of luggage, with the weight of an unknown piece as an argument. No library functions.
// words: payload pax luggage option airline weight passenger exam eksamen
// see: err-option-use list-sum cmp:ex-e2612-q1
type PAX = List<Option<int>> * List<Option<int>>

let rec luggage unknown items =
  match items with
  | []             -> 0
  | None::rest     -> unknown + luggage unknown rest
  | Some n::rest   -> n + luggage unknown rest

let rec payload (paxs: List<PAX>) =
  match paxs with
  | []                    -> 0
  | (carry, checkin)::rest ->
      85 + luggage 5 carry + luggage 23 checkin + payload rest
// --- test
payload [([None], [Some 15])]
payload [([None], [Some 15]); ([Some 3; Some 4], [None; None])]

// %% Task 2: payload with higher-order functions
// id: exam-dec26-2
// for: The same without recursion.
// words: payloadHOL fold sumBy option higher order exam eksamen
// see: fold-pairs choose-hol cmp:ex-e2612-q2
type PAX = List<Option<int>> * List<Option<int>>

let luggage unknown items =
  List.fold (fun sum item -> sum + Option.defaultValue unknown item) 0 items

let payloadHOL (paxs: List<PAX>) =
  List.fold (fun sum (carry, checkin) ->
               sum + 85 + luggage 5 carry + luggage 23 checkin) 0 paxs
// --- test
payloadHOL [([None], [Some 15]); ([Some 3; Some 4], [None; None])]

// %% Task 3: the exponential function, simple version
// id: exam-dec26-3
// for: summand x n = x^n / n!, and the sum of the first k + 1 summands.
// words: exponential summand expN factorial power series exam eksamen
// see: num-fact seq-series cmp:ex-e2612-q3
let rec power x n = if n = 0 then 1.0 else x * power x (n - 1)
let rec fact n = if n = 0 then 1.0 else float n * fact (n - 1)     // float: int would overflow

let summand x n = power x n / fact n

let rec expN x k =
  if k = 0 then summand x 0
  else summand x k + expN x (k - 1)
// --- test
summand 2.0 3
expN 1.0 10

// %% Task 4: smallest k with a small enough error
// id: exam-dec26-4
// for: Try k = 0, 1, 2, ... until the difference is below 0.01.
// words: exptest smallest k test difference exam eksamen
// see: num-smallest cmp:ex-e2612-q4
let exptest f =
  let rec tryFrom k =
    if abs (System.Math.E - f 1.0 k) < 0.01 then k
    else tryFrom (k + 1)
  tryFrom 0

// expN from task 3, here in a short version to test with
let expN x k = List.sum (List.scan (fun a n -> a * x / float n) 1.0 [1 .. k])
// --- test
exptest expN

// %% Task 5: the exponential function, efficient and tail-recursive
// id: exam-dec26-5
// for: Carry the last summand and the sum so far.
// words: exp efficient tail recursive accumulator multiplications linear quadratic exam eksamen
// see: eff-several eff-orders cmp:ex-e2612-q5
let exp x k =
  let rec go n a sum =           // a = summand n, sum = summand 0 + ... + summand n
    if n = k then sum
    else
      let next = a * x / float (n + 1)
      go (n + 1) next (sum + next)
  go 0 1.0 1.0

// Efficiency, counted in multiplications for k summands:
// expN: summand n uses n multiplications for x^n and n for n!, so the total is
//       2 * (0 + 1 + ... + k) = k(k+1). Quadratic.
// exp:  one multiplication (and one division) for each summand. Linear.
// --- test
exp 1.0 10
exp 2.0 30

// %% Tasks 6, 7 and 8: extend an expression type
// id: exam-dec26-8
// for: New constructors, their meaning, and how to differentiate them.
// words: fexpr exp log comp composition compute differentiation chain rule exam eksamen
// see: expr-diff cmp:ex-e2612-q6 cmp:ex-e2612-q7 cmp:ex-e2612-q8
// note: Writing D of Exp fe directly as Mul(Exp fe, D fe) is the chain rule used once.
type Fexpr =
  | Const of float
  | X
  | Add of Fexpr * Fexpr
  | Sub of Fexpr * Fexpr
  | Mul of Fexpr * Fexpr
  | Div of Fexpr * Fexpr
  | Exp of Fexpr                      // new
  | Log of Fexpr                      // new
  | Comp of Fexpr * Fexpr             // new

let rec compute x fe =
  match fe with
  | Const r       -> r
  | X             -> x
  | Add(fe1, fe2) -> compute x fe1 + compute x fe2
  | Sub(fe1, fe2) -> compute x fe1 - compute x fe2
  | Mul(fe1, fe2) -> compute x fe1 * compute x fe2
  | Div(fe1, fe2) -> compute x fe1 / compute x fe2
  | Exp fe1       -> System.Math.Exp (compute x fe1)
  | Log fe1       -> log (compute x fe1)
  | Comp(f, g)    -> compute (compute x g) f          // f (g x)

let rec D fe =
  match fe with
  | Const _       -> Const 0.0
  | X             -> Const 1.0
  | Add(fe1, fe2) -> Add(D fe1, D fe2)
  | Sub(fe1, fe2) -> Sub(D fe1, D fe2)
  | Mul(fe1, fe2) -> Add(Mul(D fe1, fe2), Mul(fe1, D fe2))
  | Div(fe1, fe2) -> Div(Sub(Mul(D fe1, fe2), Mul(fe1, D fe2)), Mul(fe2, fe2))
  | Exp fe1       -> Mul(D fe1, Exp fe1)
  | Log fe1       -> Div(D fe1, fe1)
  | Comp(f, g)    -> Mul(D g, Comp(D f, g))           // g' * (f' o g)
// --- test
compute 3.0 (Comp(Mul(X, X), Add(X, Const 1.0)))
D (Exp (Mul(X, X)))
compute 2.0 (D (Log X))
compute 1.0 (D (Comp(Exp X, Mul(X, X)))) = compute 1.0 (D (Exp (Mul(X, X))))

// %% Task 9: Newton iteration as a sequence
// id: exam-dec26-9
// for: Uses compute and D from the tasks before.
// words: newton iteration root infinite sequence exam eksamen
// see: seq-heron tpl-seq cmp:ex-e2612-q9
type Fexpr =                          // from tasks 6 to 8 (only what the test needs)
  | Const of float
  | X
  | Sub of Fexpr * Fexpr
  | Mul of Fexpr * Fexpr
  | Add of Fexpr * Fexpr
let rec compute x fe =
  match fe with
  | Const r  -> r
  | X        -> x
  | Sub(f, g) -> compute x f - compute x g
  | Mul(f, g) -> compute x f * compute x g
  | Add(f, g) -> compute x f + compute x g
let rec D fe =
  match fe with
  | Const _  -> Const 0.0
  | X        -> Const 1.0
  | Sub(f, g) -> Sub(D f, D g)
  | Mul(f, g) -> Add(Mul(D f, g), Mul(f, D g))
  | Add(f, g) -> Add(D f, D g)

// the answer
let newton f x0 =
  let df = D f                        // differentiate once
  let rec from x =
    seq { yield x
          yield! from (x - compute x f / compute x df) }
  from x0

let test = Seq.item 5 (newton (Sub(Mul(X, X), Const 2.0)) 1.0)
// --- test
test
Seq.toList (Seq.take 4 (newton (Sub(Mul(X, X), Const 2.0)) 1.0))

// %% Task 10: Huffman decoder
// id: exam-dec26-10
// for: The helper walks down the tree. At a leaf it starts again from the root.
// words: huffman decode bits bool list tree exam eksamen
// see: tree-huffman tree-leaf cmp:ex-e2612-q10
type Huff =
  | Lf of string
  | Nd of Huff * Huff

let decode tree bits =
  let rec go sub bits =
    match (sub, bits) with
    | (Lf s, [])            -> s                       // finished
    | (Lf s, _)             -> s + go tree bits        // a character; back to the root
    | (Nd(l, _), false::bs) -> go l bs
    | (Nd(_, r), true::bs)  -> go r bs
    | (Nd _, [])            -> failwith "The code ends in the middle of a character"
  if List.isEmpty bits then "" else go tree bits

let testhuff =
  Nd(Nd(Lf "r", Nd(Lf "u", Lf "i")),
     Nd(Nd(Nd(Lf " ", Lf "s"), Lf "q"), Lf "e"))
let code = [true; true; true; false; false; true; true; false; true; false; true; false;
            false; true; true; false; false; true; true]
// --- test
decode testhuff code

// %% Task 11: Huffman encoder
// id: exam-dec26-11
// for: Go through the tree with the path so far, and add an entry at each leaf.
// words: huffman encode tree2map map path collect exam eksamen
// see: map-update lib-collect cmp:ex-e2612-q11
type Huff =
  | Lf of string
  | Nd of Huff * Huff

let tree2map tree =
  let rec go t path m =               // path is in reverse order
    match t with
    | Lf s     -> Map.add s (List.rev path) m
    | Nd(l, r) -> go r (true::path) (go l (false::path) m)
  go tree [] Map.empty

let encode m chars = List.collect (fun s -> Map.find s m) chars

let testhuff =
  Nd(Nd(Lf "r", Nd(Lf "u", Lf "i")),
     Nd(Nd(Nd(Lf " ", Lf "s"), Lf "q"), Lf "e"))
// --- test
tree2map testhuff
encode (tree2map testhuff) ["e"; "s"; "q"]

// %% Tasks 12 and 13: the type of a tree fold
// id: exam-dec26-12
// for: A derivation, and an instance with the type int.
// words: type derivation tree fold ft principal most general exam eksamen
// see: typ-template tree-fold cmp:ex-e2612-q12 cmp:ex-e2612-q13
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec ft t e f =
  match t with
  | Lf          -> e                            // (1)
  | Nd(l, a, r) -> f (ft l e f) a (ft r e f)    // (2)

// Task 12. Let t : t1, e : t2, f : t3 and the result : t4, so ft : t1 -> t2 -> t3 -> t4.
// - t is matched with Lf and Nd(l, a, r), so t1 = Tree<'a> with 'a new,
//   and then l : Tree<'a>, a : 'a and r : Tree<'a>.
// - In (1) the result is e, so t4 = t2. Call this type 'b.
// - The calls ft l e f and ft r e f have arguments of the right types,
//   Tree<'a>, 'b and t3, and their results have the type 'b.
// - In (2) f is applied to three arguments of the types 'b, 'a and 'b, and the
//   result of f is the result of ft, of type 'b. So t3 = 'b -> 'a -> 'b -> 'b.
// - There are no more constraints, so 'a and 'b can be any types:
//   ft : Tree<'a> -> 'b -> ('b -> 'a -> 'b -> 'b) -> 'b

// Task 13. 'b must be int, and 'a can be chosen freely.
let et = Nd(Lf, 5, Lf)
let ee = 0
let ef = fun l a r -> l + a + r
// --- test
ft et ee ef

// %% [group] May 2026

// %% Tasks 1, 2 and 3: find the best day
// id: exam-may26-3
// for: Flatten a list of lists, sort it, and find the element that occurs most often.
// words: avail flatten best0 best doodle schedule calendar most common sorted exam eksamen
// see: list-flatten list-runlength lib-countby eff-several cmp:ex-e2605-q1 cmp:ex-e2605-q2 cmp:ex-e2605-q3
type avail = string list list                           // task 1

let rec flatten (av: avail) =                           // task 2
  match av with
  | []         -> []
  | days::rest -> days @ flatten rest

let best0 days =                                        // task 3
  // cur occurred n times in a row; best occurred m times
  let rec go (best, m) (cur, n) days =
    let better = if n > m then (cur, n) else (best, m)
    match days with
    | []                  -> fst better
    | d::rest when d = cur -> go (best, m) (cur, n + 1) rest
    | d::rest             -> go better (d, 1) rest
  match days with
  | []      -> failwith "No days"
  | d::rest -> go (d, 0) (d, 1) rest

let best (av: avail) = best0 (List.sort (flatten av))

// with the library only
let best2 (av: avail) = fst (List.maxBy snd (List.countBy id (List.concat av)))

let example = [["mo"; "tu"]; ["tu"; "we"; "th"]; ["mo"; "th"]; ["tu"; "th"]]
// --- test
flatten example
best example
best2 example

// %% Tasks 4 and 5: complex numbers
// id: exam-may26-4
// for: A type for pairs of numbers, with addition and multiplication.
// words: complex numbers real imaginary Re Im komplekse tal exam eksamen
// see: fun-operator model-fraction cmp:ex-e2605-q4 cmp:ex-e2605-q5
type complex = double * double

let Re ((a, _): complex) = a
let Im ((_, b): complex) = b
let toComplex x : complex = (x, 0.0)

let add ((a1, b1): complex) ((a2, b2): complex) : complex = (a1 + a2, b1 + b2)
let mul ((a1, b1): complex) ((a2, b2): complex) : complex =
  (a1 * a2 - b1 * b2, a1 * b2 + a2 * b1)
// --- test
mul (2.0, 1.0) (3.0, 1.0)
add (toComplex 2.0) (0.0, 1.0)

// %% Polar form
// id: exam-may26-polar
// for: Convert between standard and polar form, and multiply in polar form (task 6 of the exam).
// words: polar complex atan sqrt cos sin polær exam eksamen
// note: The formula in the exam uses atan (b / a). It gives the wrong angle when a is negative, and nan for (0, 0). The library function atan2 b a handles both.
// see: cmp:ex-e2605-q6
type complex = double * double
type polar = P of double * double               // r and phi

let fromPolar (P(r, phi)) : complex = (r * cos phi, r * sin phi)
let toPolar ((a, b): complex) = P (sqrt (a * a + b * b), atan (b / a))
let toPolar2 ((a, b): complex) = P (sqrt (a * a + b * b), atan2 b a)
let mulPolar (P(r1, p1)) (P(r2, p2)) = P (r1 * r2, p1 + p2)
// --- test
fromPolar (P(2.0, System.Math.PI))
toPolar (1.0, 1.0)
toPolar2 (-1.0, 0.0)
mulPolar (P(2.0, System.Math.PI)) (P(3.0, System.Math.PI))

// %% The module Complex, with two representations
// id: exam-may26-6
// for: One constructor for each form. The operators only convert when the forms differ (part 3 of the exam).
// words: module complex signature sealed static member polar standard exam eksamen
// see: mod-tworep mod-operators cmp:ex-e2605-q8
// note: The exam's signature writes Real for the number type. Here it is an abbreviation for double.
// file: Complex.fsi
module Complex
type Real = double
[<Sealed>]
type Complex =
  static member (+) : Complex * Complex -> Complex
  static member (*) : Complex * Complex -> Complex
  static member StdComplex : Real * Real -> Complex
  static member PolarComplex : Real * Real -> Complex
  static member Re : Complex -> Real
  static member Im : Complex -> Real
// file: Complex.fs
module Complex
type Real = double

let private std2polar (a: Real, b: Real) = (sqrt (a * a + b * b), atan2 b a)
let private polar2std (r: Real, phi: Real) = (r * cos phi, r * sin phi)

type Complex =
  | Std of Real * Real
  | Polar of Real * Real

  static member private toStd c =
    match c with
    | Std(a, b)     -> (a, b)
    | Polar(r, phi) -> polar2std (r, phi)

  static member private toPolar c =
    match c with
    | Std(a, b)     -> std2polar (a, b)
    | Polar(r, phi) -> (r, phi)

  static member (+) (c1: Complex, c2: Complex) =
    let (a1, b1) = Complex.toStd c1
    let (a2, b2) = Complex.toStd c2
    Std (a1 + a2, b1 + b2)

  static member (*) (c1: Complex, c2: Complex) =
    match (c1, c2) with
    | (Std(a1, b1), Std(a2, b2)) -> Std (a1 * a2 - b1 * b2, a1 * b2 + a2 * b1)
    | _ ->
        let (r1, p1) = Complex.toPolar c1
        let (r2, p2) = Complex.toPolar c2
        Polar (r1 * r2, p1 + p2)

  static member StdComplex (a: Real, b: Real) = Std (a, b)
  static member PolarComplex (r: Real, phi: Real) = Polar (r, phi)
  static member Re (c: Complex) = fst (Complex.toStd c)
  static member Im (c: Complex) = snd (Complex.toStd c)
// file: Program.fsx
open Complex
let c1 = Complex.StdComplex (2.0, 1.0)
let c2 = Complex.StdComplex (3.0, 1.0)
let c3 = Complex.PolarComplex (2.0, System.Math.PI)
// --- test
(Complex.Re (c1 * c2), Complex.Im (c1 * c2))
(Complex.Re (c1 + c3), Complex.Re (c1 * c3))

// %% The type of a filter with an accumulator
// id: exam-may26-types
// for: A derivation, and an instance with the type (int -> int) list (part 4 of the exam).
// words: type derivation filter accumulator principal instance int -> int list exam eksamen
// see: typ-template typ-instance cmp:ex-e2605-q9 cmp:ex-e2605-q10
let rec f a b c =
  match a with
  | []    -> c                                // (1)
  | x::xs -> if b x then f xs b (x::c)        // (2)
             else f xs b c                    // (3)

// Let a : t1, b : t2, c : t3 and the result : t4, so f : t1 -> t2 -> t3 -> t4.
// - a is matched with [] and x::xs, so t1 = 'a list with 'a new, x : 'a and xs : 'a list.
// - In (1) the result is c, so t4 = t3.
// - b x is the condition of an if, so b x : bool, and t2 = 'a -> bool.
// - In (2) x::c must be a list with x : 'a in it, so c : 'a list and t3 = 'a list.
//   x::c has the same type as c, so it is allowed as the third argument of f.
// - The recursive calls in (2) and (3) have arguments of the types 'a list,
//   'a -> bool and 'a list, and results of type t4 = 'a list, the same as in (1).
// - There are no more constraints, so 'a can be any type:
//   f : 'a list -> ('a -> bool) -> 'a list -> 'a list

// f ea eb ec : (int -> int) list requires 'a = int -> int.
let ea = [(fun x -> x + 1); (fun x -> 2 * x)]
let eb = fun g -> g 0 = 0
let ec = []
let result = f ea eb ec
// --- test
List.map (fun g -> g 10) result

// %% Task 7: check a binary search tree
// id: exam-may26-7
// for: The inorder list must be sorted. The second version is tail-recursive.
// words: binary search tree check inorder sorted tail recursive exam eksamen
// see: tree-isbst eff-treelist list-sorted cmp:ex-e2605-q7
type Tree<'a> =
  | Leaf
  | Node of (Tree<'a> * 'a * Tree<'a>)

let rec inorder t =
  match t with
  | Leaf          -> []
  | Node(l, a, r) -> inorder l @ (a :: inorder r)

let rec sorted xs =                             // < and not <=: no duplicates
  match xs with
  | x::y::rest -> x < y && sorted (y::rest)
  | _          -> true

let isSearchTree t = sorted (inorder t)

// Tail-recursive: yes. The helper has a list of the trees that are still to visit, and
// an accumulator. Each call is a tail call. sorted is already tail-recursive.
let inorderTR t =
  let rec go ts acc =
    match ts with
    | []                          -> List.rev acc
    | Leaf::rest                  -> go rest acc
    | Node(Leaf, a, r)::rest      -> go (r::rest) (a::acc)
    | Node(l, a, r)::rest         -> go (l :: Node(Leaf, a, r) :: rest) acc
  go [t] []

let isSearchTreeTR t = sorted (inorderTR t)

let node x = Node(Leaf, x, Leaf)
let right = Node(node 5, 14, node 57)
let t1 = Node(Node(Leaf, 1, node 2), 4, right)
let t2 = Node(Node(node 3, 1, node 2), 4, right)
// --- test
inorder t2
(isSearchTree t1, isSearchTree t2)
(isSearchTreeTR t1, isSearchTreeTR t2)

// %% [group] December 2025

// %% Tasks 1 and 2: train price and revenue
// id: exam-dec25-1
// for: Find the start, add up to the end, and use two different error messages.
// words: train route price reservation revenue revenueF first class exam eksamen tog
// see: model-route fold-idea cmp:ex-e2512-q1 cmp:ex-e2512-q2
type Route = (string * int) list
type Reservation = int * string * string

let price ((seat, from, dest): Reservation) (route: Route) =
  let rec toEnd rest =
    match rest with
    | []                      -> failwith "Invalid end"
    | (s, _)::_ when s = dest -> 0
    | (_, p)::tail            -> p + toEnd tail
  let rec toStart rest =
    match rest with
    | []                         -> failwith "Invalid start"
    | (s, p)::tail when s = from -> p + toEnd tail
    | _::tail                    -> toStart tail
  let full = toStart route
  if seat < 100 then 2 * full else full

let rec revenue (rs: Reservation list) (route: Route) =
  match rs with
  | []      -> 0
  | r::rest -> price r route + revenue rest route

let revenueF (rs: Reservation list) (route: Route) =
  List.fold (fun sum r -> sum + price r route) 0 rs

let exroute : Route = [("København H", 3); ("Nørreport", 2); ("Østerport", 5);
                       ("Hellerup", 25); ("Nivå", 16); ("Helsingør", 0)]
let reslist = [(2, "København H", "Hellerup"); (2, "Hellerup", "Helsingør");
               (100, "København H", "Helsingør"); (104, "Nørreport", "Nivå")]
// --- test
price (2, "Hellerup", "Helsingør") exroute
price (2, "Nivå", "Hellerup") exroute
(revenue reslist exroute, revenueF reslist exroute)

// %% Task 3: seat map
// id: exam-dec25-3
// for: Collect the trips of each seat in a map.
// words: seat map tryFind add reservation seatplan exam eksamen
// see: map-group map-update cmp:ex-e2512-q3
// note: The route is an argument because the task asks for it. It is not used.
type Route = (string * int) list
type Reservation = int * string * string
type SeatPlan = (string * string) list
type SeatMap = Map<int, SeatPlan>

let reslist2seatmap (rs: Reservation list) (route: Route) : SeatMap =
  let rec go rs m =
    match rs with
    | [] -> m
    | (seat, from, dest)::rest ->
        match Map.tryFind seat m with
        | None      -> go rest (Map.add seat [(from, dest)] m)
        | Some plan -> go rest (Map.add seat ((from, dest)::plan) m)
  go rs Map.empty

let reslist = [(2, "København H", "Hellerup"); (2, "Hellerup", "Helsingør");
               (100, "København H", "Helsingør"); (104, "Nørreport", "Nivå")]
// --- test
reslist2seatmap reslist []

// %% Tasks 4 and 5: fractions as pairs
// id: exam-dec25-5
// for: gcd, lcm, addition, multiplication, reciprocal and shortening.
// words: gcd lcm fraction addition reciprocal shorten brøk exam eksamen
// see: num-gcd model-fraction cmp:ex-e2512-q4 cmp:ex-e2512-q5
let rec gcd a b = if b = 0 then a else gcd b (a % b)
let lcm a b = a * b / gcd a b

let mul (a1, b1) (a2, b2) = (a1 * a2, b1 * b2)

let add (a1, b1) (a2, b2) =
  let l = lcm b1 b2
  (a1 * (l / b1) + a2 * (l / b2), l)

let reciprocal (a, b) =
  if a = 0 then failwith "Zero has no reciprocal" else (b, a)

let shorten (a, b) =
  let g = gcd a b
  (a / g, b / g)
// --- test
(gcd 4 10, lcm 4 10)
add (1, 6) (1, 4)
shorten (mul (2, 3) (3, 4))
reciprocal (0, 4)

// %% Task 6: the module Fraction
// id: exam-dec25-6
// for: Signature, implementation, and the answer about unique representation.
// words: module fraction sign sealed toFrac toPair toDouble recip unique representation exam eksamen
// see: mod-rational mod-operators cmp:ex-e2512-q6
// file: Fraction.fsi
module Fraction
[<Sealed>]
type Fraction =
  static member (+) : Fraction * Fraction -> Fraction
  static member (*) : Fraction * Fraction -> Fraction
  static member recip : Fraction -> Fraction
  static member toFrac : int * int -> Fraction
  static member toPair : Fraction -> int * int
  static member toDouble : Fraction -> double
// file: Fraction.fs
module Fraction
let rec private gcd a b = if b = 0 then a else gcd b (a % b)
let private shorten (a, b) =
  let g = gcd a b
  (a / g, b / g)

// from a pair with any signs to the internal form
let private norm (a, b) =
  let s = if (a < 0) <> (b < 0) && a <> 0 then -1 else 1
  (s, shorten (abs a, abs b))

type Fraction =
  | F of (int * (int * int))
  static member toFrac (a, b) =
    if b = 0 then failwith "The denominator is 0" else F (norm (a, b))
  static member (+) (F(s1, (a1, b1)), F(s2, (a2, b2))) =
    let l = b1 * b2 / gcd b1 b2
    F (norm (s1 * a1 * (l / b1) + s2 * a2 * (l / b2), l))
  static member (*) (F(s1, (a1, b1)), F(s2, (a2, b2))) =
    F (norm (s1 * s2 * a1 * a2, b1 * b2))
  static member recip (F(s, (a, b))) =
    if a = 0 then failwith "Zero has no reciprocal" else F (s, (b, a))
  static member toPair (F(s, (a, b))) = (s * a, b)
  static member toDouble (F(s, (a, b))) = double (s * a) / double b

// Is the representation unique? Yes. Every Fraction is made by norm, or by recip from one
// that was. So a and b are shortened, b > 0, and the sign is only in s. Zero is always
// F (1, (0, 1)): gcd 0 b = b gives (0, 1), and norm uses the sign 1 when a = 0. Two
// shortened fractions with the same value have the same a and b, so they are equal. A user
// of the module cannot make other values, because the signature hides F.
// file: Program.fsx
open Fraction
let x = Fraction.toFrac (1, 3) + Fraction.toFrac (2, 5) * Fraction.toFrac (-1, 1)
// --- test
Fraction.toPair x
Fraction.toDouble x
Fraction.toPair (Fraction.toFrac (2, -3))
Fraction.toFrac (0, -5) = Fraction.toFrac (0, 1)
Fraction.toFrac (1, 0)

// %% Tasks 7 and 8: search tree with heights in the nodes
// id: exam-dec25-7
// for: Store the height in each node, so it is not calculated from the whole tree.
// words: height annotated insertT list2tree search tree comparison constraint exam eksamen
// see: tree-insert tree-size cmp:ex-e2512-q7 cmp:ex-e2512-q8
type Tree<'a> =
  | Leaf
  | Node of (Tree<'a> * 'a * int * Tree<'a>)       // the int is the height

let height t =                                     // constant time
  match t with
  | Leaf             -> 0
  | Node(_, _, h, _) -> h

let node l a r = Node(l, a, 1 + max (height l) (height r), r)

let rec insertT t x =
  match t with
  | Leaf                       -> node Leaf x Leaf
  | Node(l, a, _, r) when x < a -> node (insertT l x) a r
  | Node(l, a, _, r) when x > a -> node l a (insertT r x)
  | _                          -> t                // already there

let list2tree xs = List.fold insertT Leaf xs

// Why 'a : comparison? insertT uses < and > on the elements to choose a side, so the
// elements must have a type with an ordering. Functions, for example, do not have one.

let t1 = list2tree [4; 1; 14; 57; 2; 4; 5]
let t2 = insertT t1 3
// --- test
(height t1, height t2)
t1

// %% Task 9: insert, and stop when the tree is out of balance
// id: exam-dec25-9
// for: Check the balance of each node that the insertion changes.
// words: balance insertTB avl error unacceptable height exam eksamen
// see: tree-balance cmp:ex-e2512-q9
type Tree<'a> =
  | Leaf
  | Node of (Tree<'a> * 'a * int * Tree<'a>)
let height t =
  match t with
  | Leaf             -> 0
  | Node(_, _, h, _) -> h

// like node in task 7, but with a check
let nodeB l a r =
  if abs (height r - height l) > 1 then failwith "The tree is out of balance"
  else Node(l, a, 1 + max (height l) (height r), r)

let rec insertTB t x =
  match t with
  | Leaf                        -> nodeB Leaf x Leaf
  | Node(l, a, _, r) when x < a -> nodeB (insertTB l x) a r
  | Node(l, a, _, r) when x > a -> nodeB l a (insertTB r x)
  | _                           -> t

let t1 = List.fold insertTB Leaf [4; 1; 14; 57; 2; 4; 5]
// --- test
height (insertTB t1 6)
insertTB t1 3

// %% The type of a conditional map, and a tail-recursive version
// id: exam-dec25-types
// for: A derivation, an instance with the type (int -> int) list, and the function g (part 4 of the exam).
// words: type derivation conditional map tail recursive reverse accumulator instance exam eksamen
// see: typ-template typ-instance eff-map cmp:ex-e2512-q12 cmp:ex-e2512-q13 cmp:ex-e2512-q14
let rec f a b c =
  match c with
  | []    -> []                               // (1)
  | x::xs -> if a x then b x :: f a b xs      // (2)
             else x :: f a b xs               // (3)

// Let a : t1, b : t2, c : t3 and the result : t4, so f : t1 -> t2 -> t3 -> t4.
// - c is matched with [] and x::xs, so t3 = 'a list with 'a new, x : 'a and xs : 'a list.
// - In (1) the result is [], so t4 = 'b list with 'b new.
// - a x is the condition of an if, so t1 = 'a -> bool.
// - In (3) x is put in front of a list of type t4 = 'b list, so x : 'b, and 'b = 'a.
// - In (2) b x is put in front of a list of type 'a list, so b x : 'a and t2 = 'a -> 'a.
// - The recursive calls have the arguments a, b and xs : 'a list, as required.
// - There are no more constraints, so 'a can be any type:
//   f : ('a -> bool) -> ('a -> 'a) -> 'a list -> 'a list

// f ea eb ec : (int -> int) list requires 'a = int -> int.
let ea = fun g -> g 0 = 1
let eb = fun g -> (fun x -> g x + 1)
let ec = [fun x -> x + 1]
let result = f ea eb ec

// Tail-recursive: build the list in reverse order, then reverse it with rev.
let g a b c =
  let rec rev acc xs =
    match xs with
    | []      -> acc
    | x::tail -> rev (x::acc) tail
  let rec go acc c =
    match c with
    | []    -> rev [] acc
    | x::xs -> go ((if a x then b x else x)::acc) xs
  go [] c
// --- test
g (fun x -> x > 2) (fun x -> x * 10) [1; 2; 3; 4]
List.map (fun h -> h 5) result

// %% Tasks 10 and 11: Heron's square root
// id: exam-dec25-10
// for: An infinite sequence, and the first element that is precise enough. Written with double, which the task allows.
// words: heron square root sequence sqrtp precision double exam eksamen
// see: seq-heron cmp:ex-e2512-q10 cmp:ex-e2512-q11
let heron a x0 =
  let next x = (x + a / x) / 2.0
  let rec from x =
    seq { yield x
          yield! from (next x) }
  from (next x0)                        // the sequence starts with x1

let sqrtp a p =
  Seq.head (Seq.skipWhile (fun x -> abs (a - x * x) >= p) (heron a a))
// --- test
Seq.toList (Seq.take 3 (heron 2.0 2.0))
sqrtp 2.0 0.000001

// %% Tasks 10 and 11 with the type Fraction
// id: exam-dec25-11
// for: Exact fractions instead of double. Uses the module from task 6.
// words: heron fraction exact sequence sqrtp module recip exam eksamen
// see: seq-until exam-dec25-6 cmp:ex-e2512-q10
// note: The numbers grow quickly. With int, x5 does not fit any more, so do not ask for a very small p.
let rec gcd a b = if b = 0 then a else gcd b (a % b)
type Fraction =                         // a short version of task 6, for positive numbers
  | F of int * int
  static member toFrac (a, b) = let g = gcd a b in F (a / g, b / g)
  static member (+) (F(a, b), F(c, d)) =
    let l = b / gcd b d * d
    Fraction.toFrac (a * (l / b) + c * (l / d), l)
  static member (*) (F(a, b), F(c, d)) = Fraction.toFrac (a * c, b * d)
  static member recip (F(a, b)) = F (b, a)
  static member toDouble (F(a, b)) = double a / double b

// the answer
let heron (a: Fraction) (x0: Fraction) =
  let half = Fraction.toFrac (1, 2)
  let next x = half * (x + a * Fraction.recip x)
  let rec from x =
    seq { yield x
          yield! from (next x) }
  from (next x0)

let sqrtp (a: Fraction) (p: double) =
  let close x = abs (Fraction.toDouble a - Fraction.toDouble x * Fraction.toDouble x) < p
  Seq.find close (heron a a)

let two = Fraction.toFrac (2, 1)
// --- test
Seq.toList (Seq.take 3 (heron two two))
sqrtp two 0.0001
