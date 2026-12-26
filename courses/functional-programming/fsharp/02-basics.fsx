// part: Basics

// %% [group] Functions and values
// see: cmp:bas-functions

// %% Declare a function: curried or with a tuple
// id: fun-declare
// fn: let f x y = e        let f (x, y) = e
// for: A curried function takes its arguments one at a time. A tuple function takes one pair.
// words: curry curried uncurried argument arguments parameter funktion tuple
// note: Match the type in the task. int -> int -> int is curried; int * int -> int takes a pair.
let addC x y = x + y        // curried
let addT (x, y) = x + y     // one argument: a pair

let add5 = addC 5           // partial application: a new function

let curry f x y = f (x, y)
let uncurry f (x, y) = f x y
// --- test
addC 2 3
addT (2, 3)
add5 10
curry addT 2 3
uncurry addC (2, 3)

// %% Anonymous functions
// id: fun-lambda
// fn: fun x -> e        function | pattern -> e
// for: A function without a name, usually written directly as an argument.
// words: lambda anonymous fun function anonym
List.map (fun x -> x * x + 1) [1; 2; 3]
List.map (fun (name, age) -> name) [("Ann", 21); ("Bo", 25)]
List.map (function 0 -> "zero" | n when n < 0 -> "negative" | _ -> "positive") [0; -4; 9]
// --- test
(fun x y -> x - y) 10 3

// %% if, match and guards
// id: fun-match
// for: Three ways to choose between cases.
// words: if then else match with when guard pattern wildcard betingelse
// note: `| a | b -> ...` handles two patterns the same way. `_` matches everything.
let sign n =
  if n > 0 then 1
  elif n = 0 then 0
  else -1

let daysInMonth month =
  match month with
  | 2                -> 28
  | 4 | 6 | 9 | 11   -> 30
  | m when m >= 1 && m <= 12 -> 31
  | _                -> failwith "Not a month"
// --- test
List.map sign [-5; 0; 9]
daysInMonth 11
daysInMonth 13

// %% Match two values at once
// id: fun-match-pair
// for: Put the values in a tuple when the result depends on both.
// words: match pair tuple two lists to værdier
let compareLists xs ys =
  match (xs, ys) with
  | ([], [])     -> "both empty"
  | ([], _)      -> "first is empty"
  | (_, [])      -> "second is empty"
  | (x::_, y::_) when x = y -> "same head"
  | _            -> "different heads"
// --- test
compareLists [1; 2] [1]
compareLists [] [1]

// %% Local values and helper functions
// id: fun-local
// for: Give parts of a calculation a name inside a function, so nothing is calculated twice.
// words: let local helper hjælpefunktion lokal nested inner
let triangleArea (a, b, c) =
  let s = (a + b + c) / 2.0
  sqrt (s * (s - a) * (s - b) * (s - c))

let sumOfSquares xs =
  let rec sum ys =
    match ys with
    | []   -> 0
    | y::t -> y + sum t
  sum (List.map (fun x -> x * x) xs)
// --- test
triangleArea (3.0, 4.0, 5.0)
sumOfSquares [1; 2; 3]

// %% Pipe and compose functions
// id: fun-pipe
// fn: x |> f        f >> g        f << g
// for: Write a calculation in the order it happens.
// words: pipe pipeline forward composition compose sammensætning |> >> <<
// note: x |> f is f x. (f >> g) x is g (f x). (f << g) x is f (g x), as in mathematics.
let sumOfEvenSquares xs =
  xs
  |> List.filter (fun x -> x % 2 = 0)
  |> List.map (fun x -> x * x)
  |> List.sum

let addThenDouble = (fun x -> x + 3) >> (fun x -> x * 2)
let doubleThenAdd = (fun x -> x + 3) << (fun x -> x * 2)
// --- test
sumOfEvenSquares [1; 2; 3; 4]
addThenDouble 5
doubleThenAdd 5

// %% Define your own operator
// id: fun-operator
// fn: let (+++) a b = e
// for: Use a symbol between two arguments, for example for a type you made yourself.
// words: infix operator symbol
let (+++) (a, b) (c, d) = (a + c, b + d)

let rec (@@) xs ys =            // the same as the built-in @
  match xs with
  | []      -> ys
  | x::tail -> x :: (tail @@ ys)
// --- test
(1, 2) +++ (10, 20)
[1; 2] @@ [3]

// %% Apply a function n times
// id: fun-repeat
// for: f (f (... x)). The recursion counts down n.
// words: repeat iterate power of function gentag n gange
let rec repeat n f x =
  if n = 0 then x else repeat (n - 1) f (f x)
// --- test
repeat 10 (fun x -> 2 * x) 1
repeat 3 (fun s -> s + "!") "Hi"

// %% [group] Recursion on numbers
// see: cmp:bas-recursion

// %% Factorial and power
// id: num-fact
// for: The two standard recursions on an integer.
// words: factorial fakultet power potens exponent
// see: eff-fact eff-power
let rec fact n =
  match n with
  | 0 -> 1
  | _ -> n * fact (n - 1)

let rec power (x, n) =
  match n with
  | 0 -> 1.0
  | _ -> x * power (x, n - 1)
// --- test
fact 5
power (2.0, 10)

// %% Greatest common divisor and least common multiple
// id: num-gcd
// for: Euclid's algorithm. Used for fractions.
// words: gcd lcm euclid største fælles divisor mindste fælles multiplum
let rec gcd a b =
  if b = 0 then a else gcd b (a % b)

let lcm a b = a / gcd a b * b
// --- test
gcd 4 10
lcm 4 10

// %% Fibonacci numbers
// id: num-fib
// for: Two base cases and two recursive calls. This version is slow for large n.
// words: fibonacci fib
// see: eff-fib seq-fib
let rec fib n =
  match n with
  | 0 -> 0
  | 1 -> 1
  | _ -> fib (n - 1) + fib (n - 2)
// --- test
List.map fib [0 .. 10]

// %% Sum from a to b
// id: num-sum-range
// for: Add f a + f (a+1) + ... + f b, for any function f.
// words: sum interval range sigma summation series række
let rec sumRange f a b =         // f gives an int
  if a > b then 0
  else f a + sumRange f (a + 1) b

// the same with the library
let sumRange2 (f: int -> int) a b = List.sumBy f [a .. b]
// --- test
sumRange (fun k -> k * k) 1 4
sumRange2 (fun k -> k * k) 1 4

// %% Smallest number that satisfies a condition
// id: num-smallest
// for: Try k = 0, 1, 2, ... until a condition holds.
// words: smallest first search find mindste while until condition
// note: This never stops if no number satisfies the condition.
// see: seq-until exam-dec26-4
let rec smallestFrom k p =
  if p k then k else smallestFrom (k + 1) p
// --- test
smallestFrom 0 (fun k -> k * k > 200)

// %% Prime numbers
// id: num-prime
// for: Check whether n has a divisor d with d*d <= n.
// words: prime primtal divisor divisible
// see: seq-primes
let isPrime n =
  let rec noDivisor d =
    d * d > n || (n % d <> 0 && noDivisor (d + 1))
  n > 1 && noDivisor 2

// the prime factors of n
let factors n =
  let rec from d n =
    if n = 1 then []
    elif n % d = 0 then d :: from d (n / d)
    else from (d + 1) n
  from 2 n
// --- test
List.filter isPrime [1 .. 30]
factors 360

// %% Digits of a number, and other bases
// id: num-digits
// for: n % 10 is the last digit and n / 10 is the rest. With 2 instead of 10 you get binary.
// words: digits cifre binary binær base decimal tværsum
let rec digits n =
  if n < 10 then [n] else digits (n / 10) @ [n % 10]

let rec toBase b n =
  if n < b then [n] else toBase b (n / b) @ [n % b]

let fromBase b ds = List.fold (fun acc d -> acc * b + d) 0 ds
// --- test
digits 4082
List.sum (digits 4082)
toBase 2 13
fromBase 2 [1; 1; 0; 1]

// %% Integers and floats
// id: num-convert
// fn: float n        int x        round x
// for: F# never converts by itself. Write float or int where the types differ.
// words: average gennemsnit convert konverter float int double division rounding afrunding decimal
// note: 7 / 2 is 3 for integers. Write 7.0 / 2.0 for 3.5. In F#, double is another name for float.
let average xs = float (List.sum xs) / float (List.length xs)
// --- test
average [1; 2; 4]
(7 / 2, 7 % 2, 7.0 / 2.0)
(int 3.99, round 3.5, floor 3.99, ceil 3.01)
abs -4
2.0 ** 10.0
(System.Math.PI, System.Math.E, System.Math.Exp 1.0)

// %% [group] Text
// see: cmp:look-library

// %% Text and characters
// id: str-basic
// fn: s1 + s2        s.Length        s.[i]        string x
// for: The things you most often need to do with a string.
// words: string char text tekst streng substring length concat convert
let greeting = "Hello" + ", " + "world"
// --- test
greeting.Length
greeting.[0]
greeting.Substring(7, 5)
greeting.ToUpper()
greeting.Contains "world"
string 42 + string 2.5 + string true
int "42" + 1
"a,b,c".Split(',') |> List.ofArray

// %% Text as a list of characters
// id: str-chars
// fn: List.ofSeq s        System.String.Concat cs
// for: Turn a string into a char list, use list functions on it, and turn it back.
// words: char list explode implode reverse palindrome baglæns bogstaver
let toChars (s: string) = List.ofSeq s
let ofChars (cs: char list) = System.String.Concat cs

let reverse s = ofChars (List.rev (toChars s))
let isPalindrome s = (s = reverse s)
let countChar c s = List.length (List.filter (fun d -> d = c) (toChars s))
// --- test
toChars "abc"
reverse "Huffman"
isPalindrome "racecar"
countChar 'f' "Huffman"

// %% Join a list of texts
// id: str-join
// fn: String.concat sep xs
// for: Put a separator between the texts, with or without the library.
// words: join concat separator comma komma sammensæt
let withLibrary = String.concat ", " ["a"; "b"; "c"]

let rec join sep xs =
  match xs with
  | []      -> ""
  | [x]     -> x                       // the last one: no separator after it
  | x::tail -> x + sep + join sep tail
// --- test
withLibrary
join " -> " ["CPH"; "BRU"; "JFK"]

// %% Format a text with values in it
// id: str-format
// fn: sprintf "%d %s" n s        $"{x}"
// for: %d is an int, %s a string, %f a float, %.2f a float with two decimals, %b a bool and %A anything.
// words: sprintf printf print format udskriv interpolation
let line name n price = sprintf "%s: %d x %.2f" name n price
// --- test
line "Milk" 3 9.5
sprintf "%A" [Some 1; None]
$"The sum is {2 + 3}"

// %% Caesar cipher: change every character
// id: str-caesar
// for: Move each letter n places in the alphabet. String.map uses a function on every character.
// words: caesar cipher encrypt String.map char int kryptering
let shift n c =
  if c >= 'a' && c <= 'z'
  then char ((int c - int 'a' + n + 26) % 26 + int 'a')
  else c

let encrypt n s = String.map (shift n) s
// --- test
encrypt 3 "xyz abc"
encrypt -3 (encrypt 3 "functional")

// %% [group] Errors and missing values
// see: cmp:typ-exceptions cmp:typ-option

// %% Stop with an error message
// id: err-failwith
// fn: failwith "message"
// for: Used when a task says that the function must fail or give an error.
// words: failwith error exception fejl fail stop invalid
let reciprocal (a, b) =
  if a = 0 then failwith "Zero has no reciprocal"
  else (b, a)

let rec find key xs =
  match xs with
  | []                       -> failwith ("Not found: " + key)
  | (k, v)::_ when k = key   -> v
  | _::tail                  -> find key tail
// --- test
reciprocal (2, 3)
reciprocal (0, 3)
find "b" [("a", 1)]

// %% Own exceptions, and catching them
// id: err-exception
// fn: exception E of t        raise (E x)        try e with | E x -> e2
// for: An exception with a value in it, and code that continues after it.
// words: exception raise try with catch undtagelse
exception OutOfStock of string

let take name stock =
  match Map.tryFind name stock with
  | Some n when n > 0 -> Map.add name (n - 1) stock
  | _                 -> raise (OutOfStock name)

let tryTake name stock =
  try Some (take name stock)
  with
  | OutOfStock _ -> None
// --- test
tryTake "milk" (Map.ofList [("milk", 1)])
tryTake "eggs" (Map.ofList [("milk", 1)])

// %% Return an option
// id: err-option
// fn: Some x        None
// for: Show in the type that there may be no result, instead of failing.
// words: option some none maybe missing mangler tryfind
let rec tryLookup key xs =
  match xs with
  | []                     -> None
  | (k, v)::_ when k = key -> Some v
  | _::tail                -> tryLookup key tail

let rec maximum xs =
  match xs with
  | []      -> None
  | x::tail ->
      match maximum tail with
      | None   -> Some x
      | Some m -> Some (max x m)
// --- test
tryLookup "b" [("a", 1); ("b", 2)]
maximum [3; 9; 4]
maximum ([]: int list)

// %% Use an option
// id: err-option-use
// fn: Option.defaultValue d o        Option.map f o        Option.bind f o
// for: Take the value out with match, or use the Option library.
// words: option default map bind unwrap defaultvalue
let weight w =
  match w with
  | Some n -> n
  | None   -> 23         // the value to use when it is missing

let weight2 w = Option.defaultValue 23 w

// two steps that can both fail
let half n = if n % 2 = 0 then Some (n / 2) else None
let quarter n = Option.bind half (half n)
// --- test
List.map weight [Some 15; None]
List.map weight2 [Some 15; None]
Option.map (fun n -> n + 1) (Some 4)
(quarter 12, quarter 6)
