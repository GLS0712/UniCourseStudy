// part: Sequences

// %% [group] Infinite sequences
// see: cmp:seq-create

// %% Make a sequence
// id: seq-create
// fn: Seq.initInfinite f        seq { ... }        Seq.unfold f start
// for: Elements are only calculated when they are needed, so a sequence can be infinite.
// words: infinite sequence initInfinite unfold yield lazy uendelig sekvens natural numbers
// note: Seq.toList never stops on an infinite sequence. Use Seq.take first.
let nat = Seq.initInfinite id
let squares = Seq.initInfinite (fun n -> n * n)

let rec from n =
  seq { yield n                  // one element
        yield! from (n + 1) }    // all the elements of another sequence

let powers = Seq.unfold (fun x -> Some (x, 2 * x)) 1     // (element, next state)
// --- test
nat
Seq.toList (Seq.take 5 squares)
Seq.toList (Seq.take 5 (from 7))
Seq.toList (Seq.take 5 powers)

// %% The most used Seq functions
// id: seq-overview
// for: Most of them work like the functions on lists. They return a new sequence and calculate nothing yet.
// words: seq library take skip item head tail filter map overview bibliotek takewhile
let nat = Seq.initInfinite id
let show s = Seq.toList (Seq.truncate 5 s)
// --- test
(Seq.item 3 nat, Seq.head nat)
show (Seq.skip 10 nat)
show (Seq.filter (fun n -> n % 2 = 0) nat)
show (Seq.map (fun n -> n * n) nat)
show (Seq.takeWhile (fun n -> n < 4) nat)
show (Seq.skipWhile (fun n -> n * n < 50) nat)
show (Seq.append [-2; -1] nat)
show (Seq.zip nat (Seq.tail nat))
show (Seq.pairwise nat)
(Seq.find (fun n -> n * n > 50) nat, Seq.findIndex (fun n -> n * n > 50) nat)
show (Seq.scan (+) 0 nat)

// %% Finite sequences
// id: seq-finite
// for: End the sequence by yielding nothing more.
// words: finite countdown empty stop endelig if yield
let rec countdown n =
  seq { if n >= 0 then
          yield n
          yield! countdown (n - 1) }

let rec collatz n =                 // stops at 1
  seq { yield n
        if n <> 1 then
          yield! collatz (if n % 2 = 0 then n / 2 else 3 * n + 1) }
// --- test
Seq.toList (countdown 3)
Seq.toList (collatz 6)
Seq.length (collatz 27)

// %% First element that is good enough
// id: seq-until
// for: Find the first element that satisfies a condition, or where two neighbours are close.
// words: approximation precision converge tolerance first find skipwhile præcision tilnærmelse
// see: exam-dec25-11 num-smallest
let halves = Seq.unfold (fun x -> Some (x, x / 2.0)) 1.0

let firstBelow p s = Seq.find (fun x -> x < p) s
let firstBelow2 p s = Seq.head (Seq.skipWhile (fun x -> x >= p) s)

// stop when two elements in a row differ by less than p
let converge (p: float) s =          // without `: float`, F# chooses int
  snd (Seq.find (fun (x, y) -> abs (x - y) < p) (Seq.pairwise s))
// --- test
firstBelow 0.1 halves
firstBelow2 0.1 halves
converge 0.1 halves

// %% Fibonacci as a sequence
// id: seq-fib
// for: The state has two numbers.
// words: fibonacci sequence unfold state
let fib = Seq.unfold (fun (a, b) -> Some (a, (b, a + b))) (0, 1)

let fib2 =
  let rec go a b = seq { yield a
                         yield! go b (a + b) }
  go 0 1
// --- test
Seq.toList (Seq.take 10 fib)
Seq.toList (Seq.take 10 fib2)

// %% Prime numbers with a sieve
// id: seq-primes
// for: Take the first number and remove its multiples from the rest.
// words: primes sieve eratosthenes primtal si cache delay
let sift a sq = Seq.filter (fun n -> n % a <> 0) sq

let rec sieve sq =
  seq { let p = Seq.head sq
        yield p
        yield! sieve (sift p (Seq.tail sq)) }

let primes = Seq.cache (sieve (Seq.initInfinite (fun n -> n + 2)))
// --- test
Seq.toList (Seq.take 10 primes)

// %% Heron and Newton: approximations as a sequence
// id: seq-heron
// for: Each approximation is made from the one before.
// words: heron newton square root iteration approximation kvadratrod nulpunkt root
// see: tpl-seq exam-dec25-10 exam-dec26-9
let rec iterate f x =
  seq { yield x
        yield! iterate f (f x) }

let heron a = iterate (fun x -> (x + a / x) / 2.0) a
let sqrtP a p = Seq.find (fun x -> abs (a - x * x) < p) (heron a)

// Newton for any function f with the derivative df
let newton (f: float -> float) (df: float -> float) x0 = iterate (fun x -> x - f x / df x) x0
// --- test
Seq.toList (Seq.take 4 (heron 2.0))
sqrtP 2.0 0.000001
Seq.item 6 (newton (fun x -> x * x * x - 8.0) (fun x -> 3.0 * x * x) 1.0)

// %% Partial sums of a series
// id: seq-series
// for: Approximate pi, e or sin x by adding more and more terms.
// words: series sum taylor pi e sin exp partial sums række sum scan
// pi = 4 - 4/3 + 4/5 - 4/7 + ...
let piTerms = Seq.initInfinite (fun n -> (if n % 2 = 0 then 4.0 else -4.0) / float (2 * n + 1))
let piSums = Seq.scan (+) 0.0 piTerms

// sin x: every term is made from the one before
let sinTerms x =
  Seq.unfold (fun (a, n) -> Some (a, (-a * x * x / float ((n + 1) * (n + 2)), n + 2))) (x, 1)
let sinApprox x k = Seq.sum (Seq.take k (sinTerms x))
// --- test
Seq.item 1000 piSums
(sinApprox 1.0 8, sin 1.0)

// %% All pairs, and other countable sets
// id: seq-pairs
// for: Go through an infinite table one diagonal at a time, so every pair is reached.
// words: pairs diagonal dovetail countable integers rationals tællelig par
let integers =                      // 0, 1, -1, 2, -2, ...
  Seq.initInfinite (fun n -> if n % 2 = 0 then - (n / 2) else (n + 1) / 2)

let pairs =                         // (0,0), (0,1), (1,0), (0,2), ...
  Seq.collect (fun s -> List.init (s + 1) (fun i -> (i, s - i))) (Seq.initInfinite id)
// --- test
Seq.toList (Seq.take 7 integers)
Seq.toList (Seq.take 6 pairs)

// %% Merge two sorted infinite sequences
// id: seq-merge
// for: Always yield the smallest head. Interleave takes turns instead.
// words: merge interleave two sequences flet skiftevis sorted
let rec merge s1 s2 =
  seq { let x = Seq.head s1
        let y = Seq.head s2
        if x < y then
          yield x
          yield! merge (Seq.tail s1) s2
        elif y < x then
          yield y
          yield! merge s1 (Seq.tail s2)
        else
          yield x
          yield! merge (Seq.tail s1) (Seq.tail s2) }

let multiples n = Seq.initInfinite (fun i -> n * i)
// --- test
Seq.toList (Seq.take 8 (merge (multiples 3) (multiples 5)))

// %% Cache: do not calculate again
// id: seq-cache
// fn: Seq.cache s
// for: Without cache, a sequence is calculated from the start every time you use it.
// words: cache recompute memo gem efficiency genberegn
let slow = Seq.initInfinite (fun n -> List.sum [1 .. n])
let fast = Seq.cache slow
// --- test
Seq.item 1000 fast
Seq.item 1000 fast

// %% [group] Your own lazy lists
// see: cmp:seq-lazy

// %% Lazy lists with a function as tail
// id: seq-lazylist
// for: Delay the evaluation with a function that takes (). Useful if a task defines its own type instead of Seq.
// words: lazy list delay unit thunk doven liste own type lali
type Lali<'a> =
  | Ell
  | Cll of (unit -> 'a * Lali<'a>)

let rec from n = Cll (fun () -> (n, from (n + 1)))

let rec take n ll =
  match ll with
  | Cll f when n > 0 ->
      let (x, rest) = f ()
      x :: take (n - 1) rest
  | _ -> []

let rec map f ll =
  match ll with
  | Ell   -> Ell
  | Cll g -> Cll (fun () -> let (x, rest) = g () in (f x, map f rest))

let rec filter p ll =
  match ll with
  | Ell   -> Ell
  | Cll g ->
      let (x, rest) = g ()
      if p x then Cll (fun () -> (x, filter p rest)) else filter p rest

let nat = from 0
// --- test
take 5 (from 7)
take 5 (filter (fun x -> x % 2 = 0) nat)
take 5 (map (fun x -> x * x) nat)
