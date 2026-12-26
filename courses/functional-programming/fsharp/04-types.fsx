// part: Data types

// %% [group] Declare your own types
// see: cmp:typ-unions

// %% Type abbreviation, tuple and record
// id: type-record
// fn: type R = { a: int; b: string }
// for: An abbreviation is another name for a type. A record is a tuple where the parts have names.
// words: record tuple abbreviation alias field fields post felt copy with
// note: { p with age = 22 } makes a new record. The old one does not change.
type Route = (string * int) list                 // abbreviation
type Person = { name: string; age: int }         // record

let ann = { name = "Ann"; age = 21 }
let older p = { p with age = p.age + 1 }
let describe { name = n; age = a } = sprintf "%s (%d)" n a

let (x, y) = (3, "abc")                          // take a tuple apart
let first (a, _, _) = a
// --- test
ann.name
older ann
describe ann
(x, y, fst (1, 2), snd (1, 2), first (7, 8, 9))

// %% Different kinds of values in one type
// id: type-shape
// fn: type T = | A of t1 | B of t2 * t3
// for: A tagged value (algebraic data type). The functions on it have one case for each constructor.
// words: discriminated union algebraic data type shape constructor tagged datatype figur
type Shape =
  | Circle of float
  | Square of float
  | Triangle of float * float * float

let area shape =
  match shape with
  | Circle r -> System.Math.PI * r * r
  | Square a -> a * a
  | Triangle(a, b, c) ->
      let s = (a + b + c) / 2.0
      sqrt (s * (s - a) * (s - b) * (s - c))

let isLegal shape =
  match shape with
  | Circle r | Square r -> r > 0.0
  | Triangle(a, b, c)   -> a < b + c && b < a + c && c < a + b
// --- test
area (Triangle(3.0, 4.0, 5.0))
isLegal (Triangle(1.0, 1.0, 5.0))

// %% A fixed set of values
// id: type-enum
// for: Constructors without data, compared in the order they are written.
// words: enum enumeration weekday month cards ugedag kort suit order
type Suit = Clubs | Diamonds | Hearts | Spades
type Card = { suit: Suit; value: int }

let next s =
  match s with
  | Clubs    -> Diamonds
  | Diamonds -> Hearts
  | Hearts   -> Spades
  | Spades   -> Clubs
// --- test
Hearts > Clubs
next Spades
List.sort [Spades; Clubs; Hearts]

// %% A type with one constructor
// id: type-single
// for: Keeps two kinds of numbers apart, so they cannot be mixed by mistake.
// words: wrapper single case unit money enhed currency
type Money = Money of int

let add (Money a) (Money b) = Money (a + b)
let times n (Money a) = Money (n * a)
let total ms = List.fold add (Money 0) ms
// --- test
total [Money 5; times 3 (Money 10)]

// %% Polymorphic types
// id: type-poly
// fn: type T<'a> = ...
// for: A type that works for any element type. Lists and options are examples.
// words: polymorphic generic type variable generisk mylist own list egen liste
type MyList<'a> =
  | Empty
  | Cons of 'a * MyList<'a>

let rec map f xs =
  match xs with
  | Empty          -> Empty
  | Cons(x, tail)  -> Cons(f x, map f tail)

let rec toList xs =
  match xs with
  | Empty         -> []
  | Cons(x, tail) -> x :: toList tail

type Either<'a, 'b> =
  | Left of 'a
  | Right of 'b

let lefts xs = List.choose (function Left a -> Some a | Right _ -> None) xs
// --- test
toList (map (fun x -> x + 1) (Cons(1, Cons(2, Empty))))
lefts [Left 1; Right "a"; Left 2]

// %% Types that refer to each other
// id: type-mutual
// fn: type A = ... and B = ...        let rec f ... and g ...
// for: Connect the types with `and`, and the functions with `and` too.
// words: mutual recursion and file system directory filsystem mappe gensidig
type FileSys = Element list
and Element =
  | File of string * int            // name and size
  | Dir of string * FileSys

let rec sizeSys fs =
  match fs with
  | []      -> 0
  | e::rest -> sizeElement e + sizeSys rest
and sizeElement e =
  match e with
  | File(_, n) -> n
  | Dir(_, fs) -> sizeSys fs

// the full path of every file
let rec pathsSys fs = List.collect pathsElement fs
and pathsElement e =
  match e with
  | File(name, _) -> [name]
  | Dir(name, fs) -> List.map (fun p -> name + "/" + p) (pathsSys fs)

let disk = [Dir("d1", [File("a", 10); Dir("d2", [File("b", 5)])]); File("c", 1)]
// --- test
sizeSys disk
pathsSys disk

// %% [group] Model a situation
// see: cmp:typ-design

// %% Shop: register, purchase and bill
// id: model-shop
// for: Look things up in a register, stop when something is missing, and calculate a total.
// words: shop register cash article purchase bill kasse butik vare køb regning price
type Register = (string * (string * int)) list      // code, (name, price)
type Purchase = (int * string) list                 // number of items, code

let rec findArticle code reg =
  match reg with
  | []                          -> failwith (code + " is an unknown code")
  | (c, art)::_ when c = code   -> art
  | _::rest                     -> findArticle code rest

// the lines of the bill, and the total
let rec makeBill reg purchase =
  match purchase with
  | []              -> ([], 0)
  | (n, code)::rest ->
      let (name, price) = findArticle code reg
      let (lines, total) = makeBill reg rest
      ((n, name, n * price)::lines, n * price + total)

let reg = [("a1", ("cheese", 25)); ("a2", ("herring", 4))]
// --- test
makeBill reg [(3, "a2"); (1, "a1")]
makeBill reg [(3, "a9")]

// %% Travel plan: part of a route
// id: model-route
// for: Skip to a start point, then add up until the end point. The two helper functions report different errors.
// words: route train station price travel rute tog rejse from to error
// see: exam-dec25-1
type Route = (string * int) list                    // station, minutes to the next one

let travelTime from dest route =
  let rec untilDest rest =
    match rest with
    | []                      -> failwith "Invalid end"
    | (s, _)::_ when s = dest -> 0
    | (_, m)::tail            -> m + untilDest tail
  let rec skipToStart rest =
    match rest with
    | []                      -> failwith "Invalid start"
    | (s, m)::tail when s = from -> m + untilDest tail
    | _::tail                 -> skipToStart tail
  skipToStart route

let route = [("A", 4); ("B", 7); ("C", 5); ("D", 0)]
// --- test
travelTime "B" "D" route
travelTime "X" "D" route
travelTime "C" "A" route

// %% Luggage: turn a catalogue around
// id: model-luggage
// for: From "each bag has a list of airports" to "each airport has a list of bags". The same idea turns any one-to-many list around.
// words: luggage airport catalogue invert reverse bagage lufthavn kuffert extend insert
// see: map-invert
type LuggageCatalogue = (string * string list) list     // bag, airports
type ArrivalCatalogue = (string * string list) list     // airport, bags

let rec insert bag airport ac =
  match ac with
  | []                               -> [(airport, [bag])]
  | (a, bags)::rest when a = airport -> (a, bag::bags)::rest
  | pair::rest                       -> pair :: insert bag airport rest

let extend (bag, airports) ac =
  List.fold (fun acc a -> insert bag a acc) ac airports

let toArrival lc = List.foldBack extend lc []
// --- test
toArrival [("bag1", ["ATL"; "BRU"]); ("bag2", ["ATL"; "JFK"])]

// %% Seats or rooms: find free and double bookings
// id: model-booking
// for: Compare intervals. Two bookings overlap when each one starts before the other one ends.
// words: booking reservation overlap interval room seat free ledig sæde lokale tid
type Booking = { room: string; start: int; stop: int }

let overlap b1 b2 =
  b1.room = b2.room && b1.start < b2.stop && b2.start < b1.stop

let rec conflicts bs =
  match bs with
  | []      -> []
  | b::rest -> List.map (fun c -> (b, c)) (List.filter (overlap b) rest) @ conflicts rest

let tryBook b bs = if List.exists (overlap b) bs then None else Some (b::bs)
// --- test
overlap { room = "A"; start = 8; stop = 10 } { room = "A"; start = 9; stop = 11 }
tryBook { room = "A"; start = 10; stop = 12 } [{ room = "A"; start = 8; stop = 10 }]

// %% Vending machine: state and events
// id: model-state
// for: A function from a state and an event to a new state, folded over a list of events.
// words: state machine event automaton tilstand maskine simulation transition
type State = { inserted: int; sold: int }
type Event =
  | Coin of int
  | Buy of int          // the price
  | Cancel

let step state event =
  match event with
  | Coin c                         -> { state with inserted = state.inserted + c }
  | Buy p when state.inserted >= p -> { inserted = state.inserted - p; sold = state.sold + 1 }
  | Buy _                          -> state
  | Cancel                         -> { state with inserted = 0 }

let run events = List.fold step { inserted = 0; sold = 0 } events
// --- test
run [Coin 10; Buy 15; Coin 10; Buy 15]

// %% Fractions as pairs
// id: model-fraction
// for: Add, multiply and shorten fractions (a, b).
// words: fraction rational brøk forkort shorten numerator denominator
// see: mod-rational exam-dec25-5
let rec gcd a b = if b = 0 then a else gcd b (a % b)

let shorten (a, b) =
  let g = gcd a b
  (a / g, b / g)
let add (a, b) (c, d) = shorten (a * d + c * b, b * d)
let mul (a, b) (c, d) = shorten (a * c, b * d)
let less (a, b) (c, d) = a * d < c * b
// --- test
add (1, 3) (2, 5)
mul (2, 3) (3, 4)
less (1, 3) (2, 5)

// %% Polynomials as lists of coefficients
// id: model-poly
// for: [a0; a1; a2] stands for a0 + a1 x + a2 x^2.
// words: polynomial polynomium coefficients koefficienter horner evaluate
// see: mod-poly
let mulC c p = List.map (fun a -> c * a) p
let mulX p = 0::p

let rec add p q =
  match (p, q) with
  | ([], _)        -> q
  | (_, [])        -> p
  | (a::pt, b::qt) -> (a + b) :: add pt qt

let rec mul p q =
  match p with
  | []    -> []
  | a::pt -> add (mulC a q) (mulX (mul pt q))

let eval x p = List.foldBack (fun a acc -> a + x * acc) p 0       // Horner
let derive p =
  match p with
  | []    -> []
  | _::pt -> List.mapi (fun i a -> (i + 1) * a) pt
// --- test
add [1; 2] [3; 0; 5]
mul [1; 1] [1; 1]
eval 2 [1; 2; 3]
derive [1; 2; 3]
