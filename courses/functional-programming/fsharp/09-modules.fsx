// part: Modules

// %% [group] Modules and signatures
// see: cmp:mod-signature

// %% A module with a type and functions
// id: mod-simple
// fn: module M = ...
// for: Collect a type and its functions under one name.
// words: module open namespace modul saml functions
module Stack =
  type Stack<'a> = S of 'a list

  let empty = S []
  let push x (S xs) = S (x::xs)
  let pop (S xs) =
    match xs with
    | []      -> failwith "Empty stack"
    | x::rest -> (x, S rest)
// --- test
Stack.push 2 (Stack.push 1 Stack.empty)
Stack.pop (Stack.push 2 (Stack.push 1 Stack.empty))
Stack.pop (Stack.empty: Stack.Stack<int>)

// %% Signature and implementation in two files
// id: mod-signature
// for: The signature file (.fsi) says what users can see. The implementation file (.fs) says how it is done.
// words: signature fsi interface hide abstract val signatur skjul grænseflade
// note: `type Vector` without = hides the constructor. Users must then use make and coord.
// note: Everything in the signature must be in the implementation, with the same types.
// file: Vector.fsi
module Vector
type Vector
val make    : double * double -> Vector
val coord   : Vector -> double * double
val add     : Vector * Vector -> Vector
val dotprod : Vector * Vector -> double
val norm    : Vector -> double
// file: Vector.fs
module Vector
type Vector = V of double * double
let make (x, y) = V(x, y)
let coord (V(x, y)) = (x, y)
let add (V(a1, a2), V(b1, b2)) = V(a1 + b1, a2 + b2)
let dotprod (V(a1, a2), V(b1, b2)) = a1 * b1 + a2 * b2
let norm v = sqrt (dotprod (v, v))
// file: Program.fsx
open Vector
let v = add (make (1.0, 2.0), make (2.0, 2.0))
// --- test
coord v
norm v

// %% Operators on your own type
// id: mod-operators
// fn: static member (+) (a: T, b: T) = ...
// for: Overload +, - and * so they work on a type you made.
// words: operator overload static member plus minus times type augmentation sealed overlæsning
// note: In the signature, write [<Sealed>] before a type with members.
// file: Vector.fsi
module Vector
[<Sealed>]
type Vector =
  static member (+) : Vector * Vector -> Vector
  static member (*) : double * Vector -> Vector
  static member (*) : Vector * Vector -> double
val make  : double * double -> Vector
val coord : Vector -> double * double
// file: Vector.fs
module Vector
type Vector =
  | V of double * double
  static member (+) (V(x1, y1), V(x2, y2)) = V(x1 + x2, y1 + y2)
  static member (*) (a, V(x, y))           = V(a * x, a * y)
  static member (*) (V(x1, y1), V(x2, y2)) = x1 * x2 + y1 * y2
let make (x, y) = V(x, y)
let coord (V(x, y)) = (x, y)
// file: Program.fsx
let a = Vector.make (1.0, -2.0)
let b = Vector.make (3.0, 4.0)
let c = 2.0 * a + b
// --- test
Vector.coord c
a * b

// %% Show a value your own way
// id: mod-tostring
// fn: override t.ToString() = ...
// for: Decides what `string x` gives. Useful when the constructor is hidden.
// words: tostring override string print pretty vis udskriv
type Time =
  | T of int                          // minutes since midnight
  override t.ToString() =
    match t with
    | T m -> sprintf "%02d:%02d" (m / 60) (m % 60)
// --- test
string (T 545)

// %% [group] Complete modules
// see: cmp:mod-abstract

// %% Fractions that are always shortened
// id: mod-rational
// for: The invariant is kept by one function that every result goes through.
// words: rational fraction module invariant brøk forkort unique representation
// see: exam-dec25-6 model-fraction
// file: Rational.fsi
module Rational
[<Sealed>]
type Rational =
  static member (+) : Rational * Rational -> Rational
  static member (-) : Rational * Rational -> Rational
  static member (*) : Rational * Rational -> Rational
  static member (/) : Rational * Rational -> Rational
val make   : int * int -> Rational
val toPair : Rational -> int * int
// file: Rational.fs
module Rational
let rec private gcd a b = if b = 0 then a else gcd b (a % b)

// invariant: the denominator is positive, and gcd is 1
let private canc (p, q) =
  if q = 0 then failwith "Division by zero"
  else
    let s = if p * q < 0 then -1 else 1
    let (a, b) = (abs p, abs q)
    let g = gcd a b
    (s * a / g, b / g)

type Rational =
  | Q of int * int
  static member (+) (Q(a, b), Q(c, d)) = Q (canc (a * d + c * b, b * d))
  static member (-) (Q(a, b), Q(c, d)) = Q (canc (a * d - c * b, b * d))
  static member (*) (Q(a, b), Q(c, d)) = Q (canc (a * c, b * d))
  static member (/) (Q(a, b), Q(c, d)) = Q (canc (a * d, b * c))
let make (a, b) = Q (canc (a, b))
let toPair (Q(a, b)) = (a, b)
// file: Program.fsx
let half = Rational.make (1, 2)
let third = Rational.make (-2, -6)
// --- test
Rational.toPair (half - third)
Rational.toPair (half / third)
Rational.make (2, 4) = half
Rational.make (1, 0)

// %% Polynomials without zeros at the end
// id: mod-poly
// for: The invariant is that the last coefficient is not 0, so two equal polynomials have the same list.
// words: polynomial module invariant polynomium zeros legal representation
// see: model-poly
// file: Polynomial.fsi
module Polynomial
[<Sealed>]
type Poly =
  static member (+) : Poly * Poly -> Poly
  static member (*) : Poly * Poly -> Poly
val ofList : int list -> Poly
val toList : Poly -> int list
val eval   : int -> Poly -> int
// file: Polynomial.fs
module Polynomial
let private prune xs =
  List.rev (List.skipWhile (fun a -> a = 0) (List.rev xs))

let rec private add p q =
  match (p, q) with
  | ([], _)        -> q
  | (_, [])        -> p
  | (a::pt, b::qt) -> (a + b) :: add pt qt

let rec private mul p q =
  match p with
  | []    -> []
  | a::pt -> add (List.map (fun b -> a * b) q) (0 :: mul pt q)

[<StructuralEquality; NoComparison>]
type Poly =
  | P of int list
  static member (+) (P p, P q) = P (prune (add p q))
  static member (*) (P p, P q) = P (prune (mul p q))
let ofList xs = P (prune xs)
let toList (P p) = p
let eval x (P p) = List.foldBack (fun a acc -> a + x * acc) p 0
// file: Program.fsx
let p = Polynomial.ofList [3; 3]
let q = Polynomial.ofList [2; -3]
// --- test
Polynomial.toList (p + q)
Polynomial.toList (p * q)

// %% Queue with two lists
// id: mod-queue
// for: Put in at the back and take out at the front, in constant time on average. The representation is hidden.
// words: queue kø fifo enqueue dequeue abstract data type two lists
// file: Queue.fsi
module Queue
[<Sealed>]
type Queue<'a>
val empty   : Queue<'a>
val put     : 'a -> Queue<'a> -> Queue<'a>
val get     : Queue<'a> -> ('a * Queue<'a>) option
val toList  : Queue<'a> -> 'a list
// file: Queue.fs
module Queue
type Queue<'a> = Q of 'a list * 'a list      // front, and back in reverse order
let empty = Q ([], [])
let put x (Q(front, back)) = Q (front, x::back)
let rec get q =
  match q with
  | Q ([], [])        -> None
  | Q ([], back)      -> get (Q (List.rev back, []))
  | Q (x::rest, back) -> Some (x, Q (rest, back))
let toList (Q(front, back)) = front @ List.rev back
// file: Program.fsx
let q = Queue.put 3 (Queue.put 2 (Queue.put 1 Queue.empty))
// --- test
Queue.toList q
Option.map fst (Queue.get q)

// %% Two representations in one type
// id: mod-tworep
// for: One constructor for each representation, and functions that convert only when it is needed.
// words: two representations convert temperature complex polar celsius konverter
// see: exam-may26-6
type Temp =
  | Celsius of float
  | Fahrenheit of float

let toC t =
  match t with
  | Celsius c    -> c
  | Fahrenheit f -> (f - 32.0) / 1.8

let average t1 t2 =
  match (t1, t2) with
  | (Fahrenheit a, Fahrenheit b) -> Fahrenheit ((a + b) / 2.0)    // same: no conversion
  | _                            -> Celsius ((toC t1 + toC t2) / 2.0)
// --- test
average (Fahrenheit 50.0) (Fahrenheit 70.0)
average (Celsius 10.0) (Fahrenheit 68.0)
