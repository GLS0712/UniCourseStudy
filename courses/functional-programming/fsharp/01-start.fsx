// part: Start here

// %% [group] Templates to fill in
// see: cmp:look-templates

// %% Recursive function on a list
// id: tpl-list
// for: The pattern for almost every list task: one case for the empty list, one for head and tail.
// words: skeleton skabelon liste rekursion template start
// note: Ask two questions. What is the answer for []? If I had the answer for the tail, how do I add x to it?
// see: list-sum list-map tpl-acc
let rec f xs =
  match xs with
  | []      -> 0             // the answer for the empty list
  | x::tail -> x + f tail    // combine x with the answer for the tail
// --- test
f [3; 4; 5]

// %% Recursive function on a list, with conditions
// id: tpl-list-when
// for: Handle the head differently depending on a condition. Cases are tried from the top, so the order matters.
// words: when guard betingelse template skabelon
// note: The last case needs no `when`. If every case has one, F# warns that the match may be incomplete.
let rec f p xs =
  match xs with
  | []                -> []
  | x::tail when p x  -> x :: f p tail    // keep x
  | _::tail           -> f p tail         // drop it
// --- test
f (fun x -> x > 2) [1; 5; 2; 8]

// %% Tail-recursive function with an accumulator
// id: tpl-acc
// for: "Make it tail-recursive": a helper carries the result so far, and returns it at the end.
// words: accumulator akkumulator halerekursiv hjælpefunktion helper tail recursion
// note: A list built with x::acc comes out reversed. Reverse it at the end.
// see: eff-rev eff-map tpl-cps
let f xs =
  let rec helper acc xs =
    match xs with
    | []      -> acc                      // finished: return the accumulator
    | x::tail -> helper (acc + x) tail    // update acc first, then call
  helper 0 xs                             // the start value of acc
// --- test
f [3; 4; 5]

// %% Recursive function on a binary tree
// id: tpl-tree
// for: One case for the leaf and one for the node, with a recursive call for each subtree.
// words: træ binært template skabelon
// see: tree-size tree-fold
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec f t =
  match t with
  | Lf          -> 0
  | Nd(l, a, r) -> f l + a + f r
// --- test
f (Nd(Nd(Lf, 1, Lf), 5, Nd(Lf, 7, Lf)))

// %% Function on your own data type
// id: tpl-union
// for: Declare the cases of a type, then write one line for each constructor.
// words: discriminated union algebraic data type constructor datatype template skabelon
// see: type-shape expr-eval
type T =
  | A of int
  | B of T * T
  | C of string * T

let rec f t =
  match t with
  | A n       -> n
  | B(t1, t2) -> f t1 + f t2
  | C(_, t1)  -> f t1
// --- test
f (B(A 3, C("x", A 4)))

// %% Tail recursion with a continuation
// id: tpl-cps
// for: Tail-recursive when there are two recursive calls and one accumulator is not enough.
// words: continuation fortsættelse cps template skabelon halerekursiv
// note: k means "what to do with the result". Every base case calls k. Start with id.
// see: eff-cps-sum eff-cps-depth
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let f t =
  let rec helper t k =
    match t with
    | Lf          -> k 0
    | Nd(l, a, r) ->
        helper l (fun vl ->
          helper r (fun vr ->
            k (vl + a + vr)))
  helper t id
// --- test
f (Nd(Nd(Lf, 1, Lf), 5, Nd(Lf, 7, Lf)))

// %% Infinite sequence where each value comes from the one before
// id: tpl-seq
// for: x0, f x0, f (f x0), ... Used by Newton, Heron, Collatz and many others.
// words: infinite sequence uendelig sekvens iterate template skabelon
// see: seq-heron seq-until
let rec iterate f x =
  seq { yield x
        yield! iterate f (f x) }
// --- test
iterate (fun x -> 2 * x) 1 |> Seq.take 8 |> Seq.toList

// %% [group] Which tool should I use?
// see: cmp:look-library

// %% Recursion written as List.map, filter or fold
// id: choose-hol
// for: The same three functions with recursion and with the library. Use this when a task asks for "no recursion" or "no library functions".
// words: higher order without recursion uden rekursion bibliotek library choose
// see: lib-overview fold-idea
// new list, same length: map
let rec squares1 xs =
  match xs with
  | []      -> []
  | x::tail -> x * x :: squares1 tail
let squares2 xs = List.map (fun x -> x * x) xs

// some of the elements: filter
let rec evens1 xs =
  match xs with
  | []                      -> []
  | x::tail when x % 2 = 0  -> x :: evens1 tail
  | _::tail                 -> evens1 tail
let evens2 xs = List.filter (fun x -> x % 2 = 0) xs

// one value from the whole list: fold
let rec sum1 xs =
  match xs with
  | []      -> 0
  | x::tail -> x + sum1 tail
let sum2 xs = List.fold (fun acc x -> acc + x) 0 xs
// --- test
(squares1 [1; 2; 3], squares2 [1; 2; 3])
(evens1 [1; 2; 4], evens2 [1; 2; 4])
(sum1 [1; 2; 4], sum2 [1; 2; 4])

// %% Allowed and not allowed in the exam
// id: allowed
// for: The exams forbid imperative F#. This shows the functional replacement for each imperative habit.
// words: imperative forbidden not allowed mutable array loop for while assignment forbudt løkke
// note: Not allowed: mutable, <-, ref, arrays [| |], and for/while loops that change variables.
// note: List, Set, Map, Seq, String and Option functions are allowed unless the task says otherwise. "Without library functions" also rules out List.rev and List.length; :: and pattern matching are always fine.
// changing a variable -> a new value with a new name
let x0 = 5
let x1 = x0 + 1

// a loop that updates a sum -> recursion with an accumulator, or fold
let rec sumTo acc n =
  if n = 0 then acc else sumTo (acc + n) (n - 1)

// a loop over the elements -> map, filter or fold
let doubled = List.map (fun x -> 2 * x) [1; 2; 3]

// changing an entry in a table -> Map.add gives a new map
let m0 = Map.ofList [("a", 1); ("b", 2)]
let m1 = Map.add "a" 10 m0
// --- test
x1
sumTo 0 100
doubled
(m0, m1)

// %% Test an answer
// id: test-answer
// for: Compare your function with the expected result, or with a second version, on several inputs at once.
// words: test check afprøv kontroller compare debug fsi
// note: In F# Interactive, end each input with ;; so it is run.
// see: rea-property
let rec sum xs =
  match xs with
  | []      -> 0
  | x::tail -> x + sum tail

// pairs of (input, expected result); the list of failures should be empty
let failures = List.filter (fun (input, expected) -> sum input <> expected)
                           [([], 0); ([4], 4); ([1; 2; 3], 6)]

// the same as a library function for all small inputs?
let same = List.forall (fun n -> sum [1 .. n] = List.sum [1 .. n]) [0 .. 50]
// --- test
failures
same
