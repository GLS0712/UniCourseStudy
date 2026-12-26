// part: Efficiency

// %% [group] Tail recursion with an accumulator
// see: cmp:eff-accumulator

// %% Factorial with an accumulator
// id: eff-fact
// for: Multiply before the recursive call, so nothing waits on the stack.
// words: factorial accumulator tail recursive fakultet halerekursiv
// note: factA (n, acc) = n! * acc. This is the property to state if you must explain why it is correct.
let fact n =
  let rec factA (n, acc) =
    match n with
    | 0 -> acc
    | _ -> factA (n - 1, n * acc)
  factA (n, 1)
// --- test
fact 5

// %% Reverse a list
// id: eff-rev
// for: Linear time. The version with @ takes quadratic time.
// words: reverse rev accumulator baglæns vend halerekursiv
let rev xs =
  let rec revA acc xs =
    match xs with
    | []      -> acc
    | x::tail -> revA (x::acc) tail
  revA [] xs

let rec naiveRev xs =            // slow: @ walks through the whole list each time
  match xs with
  | []      -> []
  | x::tail -> naiveRev tail @ [x]
// --- test
rev [1; 2; 3]
List.length (rev [1 .. 1000000])

// %% Map and filter, tail-recursive
// id: eff-map
// for: Build the result in reverse order, and turn it around at the end.
// words: map filter tail recursive accumulator reverse halerekursiv append partition
// see: exam-dec25-types
let rec revA acc xs =
  match xs with
  | []      -> acc
  | x::tail -> revA (x::acc) tail

let map f xs =
  let rec go acc xs =
    match xs with
    | []      -> revA [] acc
    | x::tail -> go (f x :: acc) tail
  go [] xs

let filter p xs =
  let rec go acc xs =
    match xs with
    | []      -> revA [] acc
    | x::tail -> go (if p x then x::acc else acc) tail
  go [] xs

let append xs ys = revA ys (revA [] xs)
// --- test
map (fun x -> x * x) [1; 2; 3]
filter (fun x -> x > 1) [1; 2; 3]
append [1; 2] [3; 4]
List.length (map (fun x -> x + 1) [1 .. 1000000])

// %% Fibonacci in linear time
// id: eff-fib
// for: Carry the last two numbers along.
// words: fibonacci two accumulators linear fib to akkumulatorer
let fib n =
  let rec go k a b =          // a = fib number, b = the next one
    if k = 0 then a else go (k - 1) b (a + b)
  go n 0 1
// --- test
fib 40

// %% Power in logarithmic time
// id: eff-power
// for: When n is even, x^n = (x*x)^(n/2).
// words: power fast exponentiation squaring logarithmic potens hurtig
let power (x, n) =
  let rec go (x, n, acc) =
    match n with
    | 0                -> acc
    | _ when n % 2 = 0 -> go (x * x, n / 2, acc)
    | _                -> go (x, n - 1, acc * x)
  go (x, n, 1.0)
// --- test
power (5.0, 6)
power (1.0000001, 1000000000)

// %% Several accumulators
// id: eff-several
// for: One pass with one extra argument for each thing to remember.
// words: average several accumulators max count flere gennemsnit group consecutive longest
let average xs =
  let rec go sum n xs =
    match xs with
    | []      -> if n = 0 then 0.0 else sum / float n
    | x::tail -> go (sum + x) (n + 1) tail
  go 0.0 0 xs

// longest run of equal elements: (best so far, current element, its count)
let longestRun xs =
  let rec go best cur n xs =
    match xs with
    | []                    -> max best n
    | x::tail when x = cur  -> go best cur (n + 1) tail
    | x::tail               -> go (max best n) x 1 tail
  match xs with
  | []      -> 0
  | x::tail -> go 0 x 1 tail
// --- test
average [1.0; 2.0; 6.0]
longestRun [1; 1; 2; 2; 2; 1]

// %% [group] Continuations and trees
// see: cmp:eff-continuation

// %% Sum of a list with a continuation
// id: eff-cps-sum
// for: The simplest example. Compare the three versions.
// words: continuation cps sum fortsættelse id heap stack
let rec sum xs =                       // uses the stack
  match xs with
  | []      -> 0
  | x::tail -> x + sum tail

let rec sumC xs k =                    // tail-recursive, uses the heap
  match xs with
  | []      -> k 0
  | x::tail -> sumC tail (fun v -> k (x + v))

let rec sumA xs acc =                  // tail-recursive, constant space
  match xs with
  | []      -> acc
  | x::tail -> sumA tail (acc + x)
// --- test
(sum [1; 2; 3], sumC [1; 2; 3] id, sumA [1; 2; 3] 0)
sumC (List.replicate 1000000 1) id

// %% Rewrite any recursive function to a continuation
// id: eff-cps-recipe
// for: The steps: add an argument k, call k on each base case, and move everything around the recursive call into the new continuation.
// words: cps recipe steps transform append map fibonacci opskrift omskriv
let rec appendC xs ys k =
  match xs with
  | []      -> k ys                                  // was: ys
  | x::tail -> appendC tail ys (fun v -> k (x::v))   // was: x :: append tail ys

let rec mapC f xs k =
  match xs with
  | []      -> k []
  | x::tail -> mapC f tail (fun v -> k (f x :: v))

let rec fibC n k =                                   // two recursive calls
  if n < 2 then k n
  else fibC (n - 1) (fun a -> fibC (n - 2) (fun b -> k (a + b)))
// --- test
appendC [1; 2] [3] id
mapC (fun x -> x * 2) [1; 2; 3] id
fibC 20 id

// %% Height of a tree with a continuation
// id: eff-cps-depth
// for: Two recursive calls: the second one is inside the continuation of the first.
// words: depth height tree continuation cps højde dybde træ size
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let height t =
  let rec heightC t k =
    match t with
    | Lf          -> k 0
    | Nd(l, _, r) ->
        heightC l (fun hl ->
          heightC r (fun hr -> k (1 + max hl hr)))
  heightC t id

let deep = List.fold (fun t x -> Nd(t, x, Lf)) Lf [1 .. 200000]
// --- test
height (Nd(Nd(Lf, 1, Lf), 2, Lf))
height deep

// %% Tree to list without @
// id: eff-inorder
// for: Put the elements in front of an accumulator, from the right to the left. Linear time.
// words: inorder accumulator tree list linear efficient træ
// see: eff-treelist
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let inOrder t =
  let rec go t acc =
    match t with
    | Lf          -> acc
    | Nd(l, a, r) -> go l (a :: go r acc)      // the inner call is not a tail call
  go t []

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
inOrder t1

// %% Tail-recursive on a tree: a list of trees to visit
// id: eff-treelist
// for: The helper takes the trees that are still waiting, and an accumulator. Every call is a tail call.
// words: worklist todo stack list of trees tail recursive inorder size sum træ halerekursiv
// see: exam-may26-7
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let size t =
  let rec go ts acc =
    match ts with
    | []                -> acc
    | Lf::rest          -> go rest acc
    | Nd(l, _, r)::rest -> go (l::r::rest) (acc + 1)
  go [t] 0

// inorder: visit the right side first, so the result needs no reversal
let inOrder t =
  let rec go ts acc =
    match ts with
    | []                  -> acc
    | Lf::rest            -> go rest acc
    | Nd(Lf, a, Lf)::rest -> go rest (a::acc)
    | Nd(l, a, r)::rest   -> go (r :: Nd(Lf, a, Lf) :: l :: rest) acc
  go [t] []

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
(size t1, inOrder t1)

// %% [group] Avoid repeated work
// see: cmp:eff-cost

// %% Number of operations: what to write
// id: eff-orders
// for: Typical functions with their running time, and the reason in one line.
// words: running time complexity order linear quadratic exponential constant køretid big o multiplications
// see: exam-dec26-5
// constant:    x :: xs,  List.head,  List.tail
// logarithmic: Map.find, Set.contains, insert in a balanced tree, power by squaring
// linear:      List.length, List.map, List.fold, List.rev; xs @ ys is linear in xs
// n log n:     List.sort, merge sort
// quadratic:   naive reverse, insertion sort, a linear function called for each element
// exponential: naive Fibonacci, all subsets

// quadratic: summand n costs n multiplications, and there are k of them
//   0 + 1 + 2 + ... + k = k(k+1)/2
let rec power x n = if n = 0 then 1.0 else x * power x (n - 1)
let rec poly1 (coeffs: float list) x n =
  match coeffs with
  | []      -> 0.0
  | a::rest -> a * power x n + poly1 rest x (n + 1)

// linear: one multiplication for each coefficient
let poly2 (coeffs: float list) x = List.foldBack (fun a acc -> a + x * acc) coeffs 0.0
// --- test
(poly1 [1.0; 2.0; 3.0] 2.0 0, poly2 [1.0; 2.0; 3.0] 2.0)

// %% Calculate a value once
// id: eff-share
// for: Two equal recursive calls take exponential time. Give the result a name with let.
// words: share let duplicate call exponential genbrug beregn once dobbelt
let rec slowMax xs =
  match xs with
  | []      -> failwith "Empty list"
  | [x]     -> x
  | x::tail -> if x > slowMax tail then x else slowMax tail     // two calls

let rec fastMax xs =
  match xs with
  | []      -> failwith "Empty list"
  | [x]     -> x
  | x::tail ->
      let m = fastMax tail                                      // one call
      if x > m then x else m
// --- test
fastMax [1 .. 1000]
