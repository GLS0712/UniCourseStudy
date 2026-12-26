// part: When it goes wrong

// %% [group] Errors from the compiler
// see: cmp:look-syntax

// %% int and float mixed
// id: bug-intfloat
// for: Both sides of an operator must have the same type.
// words: FS0001 FS0043 type int does not match float blande heltal kommatal
// error: does not match
let half n = 0.5 * n
let r = half 3 + List.length [1; 2]
// --- fix
let half n = 0.5 * n
let r = half 3.0 + float (List.length [1; 2])
// --- test
r

// %% Missing rec
// id: bug-rec
// for: A function that calls itself needs `let rec`.
// words: FS0039 not defined rec recursive undefined ikke defineret
// error: not defined
let sum xs =
  match xs with
  | []      -> 0
  | x::tail -> x + sum tail
// --- fix
let rec sum xs =
  match xs with
  | []      -> 0
  | x::tail -> x + sum tail
// --- test
sum [1; 2; 3]

// %% Incomplete pattern match
// id: bug-incomplete
// for: A warning, not an error, but the program stops if the missing case comes up. The message names the missing case.
// words: FS0025 incomplete matches warning advarsel mangler case tilfælde
// error: Incomplete pattern
let rec last xs =
  match xs with
  | [x]     -> x
  | _::tail -> last tail
// --- fix
let rec last xs =
  match xs with
  | []      -> failwith "Empty list"
  | [x]     -> x
  | _::tail -> last tail
// --- test
last [1; 2; 3]

// %% Rule that is never used
// id: bug-unreachable
// for: An earlier pattern catches everything. Put the special case first.
// words: FS0026 rule never matched order rækkefølge wildcard variable pattern
// error: never be matched
let f n =
  match n with
  | _ -> "other"
  | 0 -> "zero"
// --- fix
let f n =
  match n with
  | 0 -> "zero"
  | _ -> "other"
// --- test
(f 0, f 5)

// %% A variable in a pattern does not compare
// id: bug-patternvar
// for: A name in a pattern is a new variable that matches everything. Use `when` to compare with a value you have.
// words: shadow pattern variable when compare always first wrong result forkert altid
// error: never be matched
let rec remove y xs =
  match xs with
  | []      -> []
  | y::tail -> tail
  | x::tail -> x :: remove y tail
// --- fix
let rec remove y xs =
  match xs with
  | []                 -> []
  | x::tail when x = y -> tail
  | x::tail            -> x :: remove y tail
// --- test
remove 2 [1; 2; 3]

// %% Branches with different types
// id: bug-branches
// for: All results of an if or a match must have the same type.
// words: FS0001 branches if else match option same type forskellig type
// error: does not match the type
let find xs =
  match xs with
  | []   -> None
  | x::_ -> x + 1
// --- fix
let find xs =
  match xs with
  | []   -> None
  | x::_ -> Some (x + 1)
// --- test
find [4]

// %% Commas instead of semicolons in a list
// id: bug-comma
// for: [1, 2, 3] is a list with one triple in it.
// words: comma semicolon list tuple komma semikolon FS0001
// error: tuple type
let xs = [1, 2, 3]
let n = List.sum xs
// --- fix
let xs = [1; 2; 3]
let n = List.sum xs
// --- test
n

// %% Tuple argument given to a curried function
// id: bug-tuple
// for: f (x, y) and f x y are two different things. The call must match the declaration.
// words: curried tuple argument call function not applied FS0001 FS0003 parenteser
// error: error
let add x y = x + y
let r : int = add (1, 2)
// --- fix
let add x y = x + y
let r : int = add 1 2
// --- test
r

// %% Missing parentheses around an argument
// id: bug-parens
// for: Function application binds stronger than everything else, so f x - 1 is (f x) - 1.
// words: parentheses precedence negative number argument parentes fact n - 1 minus
// error: error
let len xs = List.length List.filter (fun x -> x > 0) xs
// --- fix
let len xs = List.length (List.filter (fun x -> x > 0) xs)
let len2 xs = xs |> List.filter (fun x -> x > 0) |> List.length
// --- test
(len [1; -2; 3], len2 [1; -2; 3])
abs (-4) + 1

// %% Wrong indentation
// id: bug-indent
// for: The code in a function must be indented, and lines in the same block must start in the same column.
// words: FS0058 FS0010 offside indentation indrykning unexpected
// error: error
let area r =
  let pi = 3.14
 pi * r * r
// --- fix
let area r =
  let pi = 3.14
  pi * r * r
// --- test
area 2.0

// %% match inside match
// id: bug-nested
// for: The inner match takes all the cases that follow. Indent it more on its own line, or put parentheses around it.
// words: nested match parentheses inner indlejret parentes
// error: error
let f a b =
  match a with
  | Some x -> match b with
              | Some y -> x + y
              | None   -> x
              | []     -> 0
  | None   -> 0
// --- fix
let f a b =
  match a with
  | Some x ->
      match b with
      | Some y -> x + y
      | None   -> x
  | None -> 0
// --- test
f (Some 1) (Some 2)

// %% Value restriction
// id: bug-value
// for: A function made without its last argument cannot be polymorphic. Write the argument.
// words: FS0030 value restriction generic polymorphic partial application værdirestriktion
// error: Value restriction
let heads = List.map List.head
// --- fix
let heads xss = List.map List.head xss
// --- test
heads [[1; 2]; [3]]
heads [["a"]]

// %% Missing type before .Length
// id: bug-member
// for: F# reads from left to right, and must know the type before it can look up a member.
// words: FS0072 lookup object indeterminate type annotation string length
// error: could not be inferred
let size s = s.Length
// --- fix
let size (s: string) = s.Length
// --- test
size "abc"

// %% Functions cannot be compared
// id: bug-equality
// for: = needs a type with equality, and < needs comparison. Functions have neither, so compare their results on some inputs instead.
// words: FS0001 equality constraint function compare comparison lighed sammenlign
// error: equality
let f x = x + 1
let g x = 1 + x
let same = (f = g)
// --- fix
let f x = x + 1
let g x = 1 + x
let same = List.forall (fun x -> f x = g x) [0 .. 100]
// --- test
same

// %% [group] It compiles, but the result is wrong
// see: cmp:look-templates

// %% It never stops, or the stack overflows
// id: bug-loop
// for: The argument must get closer to the base case in every call. Check negative numbers too.
// words: stack overflow infinite recursion loop never stops uendelig negative terminate
// note: `fact -1` counts down past 0 and never meets the base case. The process ends with a StackOverflowException.
let rec factBad n = if n = 0 then 1 else n * factBad (n - 1)

let rec fact n =
  if n < 0 then failwith "Negative number"
  elif n = 0 then 1
  else n * fact (n - 1)
// --- test
fact 5
fact -1

// %% The list comes out in the wrong order
// id: bug-order
// for: An accumulator with :: reverses the order. So does List.fold with ::.
// words: reversed order wrong accumulator fold foldBack rev omvendt rækkefølge
let mapBad f xs = List.fold (fun acc x -> f x :: acc) [] xs

let map1 f xs = List.rev (List.fold (fun acc x -> f x :: acc) [] xs)
let map2 f xs = List.foldBack (fun x acc -> f x :: acc) xs []
// --- test
mapBad (fun x -> x * 10) [1; 2; 3]
map1 (fun x -> x * 10) [1; 2; 3]
map2 (fun x -> x * 10) [1; 2; 3]

// %% Integer division gives 0
// id: bug-division
// for: 1 / 2 is 0 with integers. Convert before you divide, not after.
// words: integer division zero wrong float heltalsdivision nul
let averageBad xs = float (List.sum xs / List.length xs)
let average xs = float (List.sum xs) / float (List.length xs)
// --- test
averageBad [1; 2]
average [1; 2]

// %% The number is too large for int
// id: bug-overflow
// for: An int has 32 bits and wraps around without an error. Use float, int64 or bigint.
// words: overflow int64 bigint large factorial overløb stort tal negative
let rec fact n = if n = 0 then 1 else n * fact (n - 1)
let rec factL (n: int64) = if n = 0L then 1L else n * factL (n - 1L)
let rec factB n = if n = 0I then 1I else n * factB (n - 1I)
// --- test
fact 17
factL 17L
factB 25I

// %% Floats are not exact
// id: bug-float
// for: Compare floats with a small tolerance, not with =.
// words: float equality tolerance rounding precision afrunding sammenlign
let near a b = abs (a - b) < 1e-9
// --- test
0.1 + 0.2 = 0.3
near (0.1 + 0.2) 0.3

// %% The old value did not change
// id: bug-immutable
// for: Set.add, Map.add and List functions return a new value. The old one is the same as before.
// words: immutable unchanged map add set add uforanderlig ændrer ikke
let m = Map.ofList [("a", 1)]
let m2 = Map.add "b" 2 m
// --- test
m
m2
