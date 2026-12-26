// Made by scripts/build-fsguide.mjs from the .fsx files in the fsharp folder. Do not edit; run `npm run build-fsguide -- functional-programming`.
PYGUIDES["functional-programming"] = {
 "language": "fsharp",
 "files": {
  "01-start.fsx": "d8f4f1f4e6a10126de967afa533f0a134754331d628ebf8b39907216ac4b4812",
  "02-basics.fsx": "0086d5481c3a82bf85fb49ba4a5debfea9f18884a32f91ffe5c0f6594fec1f8f",
  "03-lists.fsx": "4ceb1259ccf37ce6ef8cb86eac29e365d28cedcc508d4df050b0d13b1a865a08",
  "04-types.fsx": "5740b181d8344b57a9c984aa4fe228e862aa9a74fcc8e50670438d0f1f638730",
  "05-setmap.fsx": "f353b00b5efc99abddb77b3a0ed2f1f5a9eea8773961fe59d9c18c1ed906a11f",
  "06-trees.fsx": "664355a4f38502759316e78660366bdfcc6ae590594bcc6ec0e2f6abb1876e16",
  "07-efficiency.fsx": "5e513594f8fec0d3e7b04c42499ad2fb7ce58f8a5ba89e567ae2d9fe86ce4310",
  "08-sequences.fsx": "e9f2a169b175ab479e9ab477958969d37ff05f8c5e1689e4b31fca7b376d26cc",
  "09-modules.fsx": "dc3c1eaeb42d4d2a6c5708e5ceb9df0d6db406b9ab7a0bd3b0003f68f3b43288",
  "10-reasoning.fsx": "615049618e459e685f3673feb1351248ad1ae978bc2842ffcb2e4ab0280f488b",
  "11-errors.fsx": "07499f85857c046271d86df5f790dfcb3a8f0ff1ef0cdfca519fb65621611ca7",
  "12-exams.fsx": "bf91f1467b2d1fcc8994cad482649224b333b1752cb407336b17277b4a7c7299"
 },
 "groups": [
  {
   "title": "Templates to fill in",
   "part": "Start here",
   "items": [
    {
     "title": "Recursive function on a list",
     "id": "tpl-list",
     "fn": "",
     "for": "The pattern for almost every list task: one case for the empty list, one for head and tail.",
     "words": "skeleton skabelon liste rekursion template start",
     "note": [
      "Ask two questions. What is the answer for []? If I had the answer for the tail, how do I add x to it?"
     ],
     "link": [],
     "see": "list-sum list-map tpl-acc cmp:look-templates",
     "code": "let rec f xs =\n  match xs with\n  | []      -> 0             // the answer for the empty list\n  | x::tail -> x + f tail    // combine x with the answer for the tail",
     "sig": "f : int list -> int",
     "out": "> f [3; 4; 5]\nit: int = 12"
    },
    {
     "title": "Recursive function on a list, with conditions",
     "id": "tpl-list-when",
     "fn": "",
     "for": "Handle the head differently depending on a condition. Cases are tried from the top, so the order matters.",
     "words": "when guard betingelse template skabelon",
     "note": [
      "The last case needs no `when`. If every case has one, F# warns that the match may be incomplete."
     ],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let rec f p xs =\n  match xs with\n  | []                -> []\n  | x::tail when p x  -> x :: f p tail    // keep x\n  | _::tail           -> f p tail         // drop it",
     "sig": "f : ('a -> bool) -> 'a list -> 'a list",
     "out": "> f (fun x -> x > 2) [1; 5; 2; 8]\nit: int list = [5; 8]"
    },
    {
     "title": "Tail-recursive function with an accumulator",
     "id": "tpl-acc",
     "fn": "",
     "for": "\"Make it tail-recursive\": a helper carries the result so far, and returns it at the end.",
     "words": "accumulator akkumulator halerekursiv hjælpefunktion helper tail recursion",
     "note": [
      "A list built with x::acc comes out reversed. Reverse it at the end."
     ],
     "link": [],
     "see": "eff-rev eff-map tpl-cps cmp:look-templates",
     "code": "let f xs =\n  let rec helper acc xs =\n    match xs with\n    | []      -> acc                      // finished: return the accumulator\n    | x::tail -> helper (acc + x) tail    // update acc first, then call\n  helper 0 xs                             // the start value of acc",
     "sig": "f : int list -> int",
     "out": "> f [3; 4; 5]\nit: int = 12"
    },
    {
     "title": "Recursive function on a binary tree",
     "id": "tpl-tree",
     "fn": "",
     "for": "One case for the leaf and one for the node, with a recursive call for each subtree.",
     "words": "træ binært template skabelon",
     "note": [],
     "link": [],
     "see": "tree-size tree-fold cmp:look-templates",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec f t =\n  match t with\n  | Lf          -> 0\n  | Nd(l, a, r) -> f l + a + f r",
     "sig": "f : Tree<int> -> int",
     "out": "> f (Nd(Nd(Lf, 1, Lf), 5, Nd(Lf, 7, Lf)))\nit: int = 13"
    },
    {
     "title": "Function on your own data type",
     "id": "tpl-union",
     "fn": "",
     "for": "Declare the cases of a type, then write one line for each constructor.",
     "words": "discriminated union algebraic data type constructor datatype template skabelon",
     "note": [],
     "link": [],
     "see": "type-shape expr-eval cmp:look-templates",
     "code": "type T =\n  | A of int\n  | B of T * T\n  | C of string * T\n\nlet rec f t =\n  match t with\n  | A n       -> n\n  | B(t1, t2) -> f t1 + f t2\n  | C(_, t1)  -> f t1",
     "sig": "f : T -> int",
     "out": "> f (B(A 3, C(\"x\", A 4)))\nit: int = 7"
    },
    {
     "title": "Tail recursion with a continuation",
     "id": "tpl-cps",
     "fn": "",
     "for": "Tail-recursive when there are two recursive calls and one accumulator is not enough.",
     "words": "continuation fortsættelse cps template skabelon halerekursiv",
     "note": [
      "k means \"what to do with the result\". Every base case calls k. Start with id."
     ],
     "link": [],
     "see": "eff-cps-sum eff-cps-depth cmp:look-templates",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet f t =\n  let rec helper t k =\n    match t with\n    | Lf          -> k 0\n    | Nd(l, a, r) ->\n        helper l (fun vl ->\n          helper r (fun vr ->\n            k (vl + a + vr)))\n  helper t id",
     "sig": "f : Tree<int> -> int",
     "out": "> f (Nd(Nd(Lf, 1, Lf), 5, Nd(Lf, 7, Lf)))\nit: int = 13"
    },
    {
     "title": "Infinite sequence where each value comes from the one before",
     "id": "tpl-seq",
     "fn": "",
     "for": "x0, f x0, f (f x0), ... Used by Newton, Heron, Collatz and many others.",
     "words": "infinite sequence uendelig sekvens iterate template skabelon",
     "note": [],
     "link": [],
     "see": "seq-heron seq-until cmp:look-templates",
     "code": "let rec iterate f x =\n  seq { yield x\n        yield! iterate f (f x) }",
     "sig": "iterate : ('a -> 'a) -> 'a -> 'a seq",
     "out": "> iterate (fun x -> 2 * x) 1 |> Seq.take 8 |> Seq.toList\nit: int list = [1; 2; 4; 8; 16; 32; 64; 128]"
    }
   ]
  },
  {
   "title": "Which tool should I use?",
   "part": "Start here",
   "items": [
    {
     "title": "Recursion written as List.map, filter or fold",
     "id": "choose-hol",
     "fn": "",
     "for": "The same three functions with recursion and with the library. Use this when a task asks for \"no recursion\" or \"no library functions\".",
     "words": "higher order without recursion uden rekursion bibliotek library choose",
     "note": [],
     "link": [],
     "see": "lib-overview fold-idea cmp:look-library",
     "code": "// new list, same length: map\nlet rec squares1 xs =\n  match xs with\n  | []      -> []\n  | x::tail -> x * x :: squares1 tail\nlet squares2 xs = List.map (fun x -> x * x) xs\n\n// some of the elements: filter\nlet rec evens1 xs =\n  match xs with\n  | []                      -> []\n  | x::tail when x % 2 = 0  -> x :: evens1 tail\n  | _::tail                 -> evens1 tail\nlet evens2 xs = List.filter (fun x -> x % 2 = 0) xs\n\n// one value from the whole list: fold\nlet rec sum1 xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum1 tail\nlet sum2 xs = List.fold (fun acc x -> acc + x) 0 xs",
     "sig": "squares1 : int list -> int list\nsquares2 : int list -> int list\nevens1 : int list -> int list\nevens2 : int list -> int list\nsum1 : int list -> int\nsum2 : int list -> int",
     "out": "> (squares1 [1; 2; 3], squares2 [1; 2; 3])\nit: int list * int list = ([1; 4; 9], [1; 4; 9])\n\n> (evens1 [1; 2; 4], evens2 [1; 2; 4])\nit: int list * int list = ([2; 4], [2; 4])\n\n> (sum1 [1; 2; 4], sum2 [1; 2; 4])\nit: int * int = (7, 7)"
    },
    {
     "title": "Allowed and not allowed in the exam",
     "id": "allowed",
     "fn": "",
     "for": "The exams forbid imperative F#. This shows the functional replacement for each imperative habit.",
     "words": "imperative forbidden not allowed mutable array loop for while assignment forbudt løkke",
     "note": [
      "Not allowed: mutable, <-, ref, arrays [| |], and for/while loops that change variables.",
      "List, Set, Map, Seq, String and Option functions are allowed unless the task says otherwise. \"Without library functions\" also rules out List.rev and List.length; :: and pattern matching are always fine."
     ],
     "link": [],
     "see": "cmp:look-library",
     "code": "// changing a variable -> a new value with a new name\nlet x0 = 5\nlet x1 = x0 + 1\n\n// a loop that updates a sum -> recursion with an accumulator, or fold\nlet rec sumTo acc n =\n  if n = 0 then acc else sumTo (acc + n) (n - 1)\n\n// a loop over the elements -> map, filter or fold\nlet doubled = List.map (fun x -> 2 * x) [1; 2; 3]\n\n// changing an entry in a table -> Map.add gives a new map\nlet m0 = Map.ofList [(\"a\", 1); (\"b\", 2)]\nlet m1 = Map.add \"a\" 10 m0",
     "sig": "sumTo : int -> int -> int",
     "out": "> x1\nit: int = 6\n\n> sumTo 0 100\nit: int = 5050\n\n> doubled\nit: int list = [2; 4; 6]\n\n> (m0, m1)\nit: Map<string,int> * Map<string,int> =\n  (map [(\"a\", 1); (\"b\", 2)], map [(\"a\", 10); (\"b\", 2)])"
    },
    {
     "title": "Test an answer",
     "id": "test-answer",
     "fn": "",
     "for": "Compare your function with the expected result, or with a second version, on several inputs at once.",
     "words": "test check afprøv kontroller compare debug fsi",
     "note": [
      "In F# Interactive, end each input with ;; so it is run."
     ],
     "link": [],
     "see": "rea-property cmp:look-library",
     "code": "let rec sum xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum tail\n\n// pairs of (input, expected result); the list of failures should be empty\nlet failures = List.filter (fun (input, expected) -> sum input <> expected)\n                           [([], 0); ([4], 4); ([1; 2; 3], 6)]\n\n// the same as a library function for all small inputs?\nlet same = List.forall (fun n -> sum [1 .. n] = List.sum [1 .. n]) [0 .. 50]",
     "sig": "sum : int list -> int",
     "out": "> failures\nit: (int list * int) list = []\n\n> same\nit: bool = true"
    }
   ]
  },
  {
   "title": "Functions and values",
   "part": "Basics",
   "items": [
    {
     "title": "Declare a function: curried or with a tuple",
     "id": "fun-declare",
     "fn": "let f x y = e        let f (x, y) = e",
     "for": "A curried function takes its arguments one at a time. A tuple function takes one pair.",
     "words": "curry curried uncurried argument arguments parameter funktion tuple",
     "note": [
      "Match the type in the task. int -> int -> int is curried; int * int -> int takes a pair."
     ],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let addC x y = x + y        // curried\nlet addT (x, y) = x + y     // one argument: a pair\n\nlet add5 = addC 5           // partial application: a new function\n\nlet curry f x y = f (x, y)\nlet uncurry f (x, y) = f x y",
     "sig": "addC : int -> int -> int\naddT : int * int -> int\nadd5 : (int -> int)\ncurry : ('a * 'b -> 'c) -> 'a -> 'b -> 'c\nuncurry : ('a -> 'b -> 'c) -> 'a * 'b -> 'c",
     "out": "> addC 2 3\nit: int = 5\n\n> addT (2, 3)\nit: int = 5\n\n> add5 10\nit: int = 15\n\n> curry addT 2 3\nit: int = 5\n\n> uncurry addC (2, 3)\nit: int = 5"
    },
    {
     "title": "Anonymous functions",
     "id": "fun-lambda",
     "fn": "fun x -> e        function | pattern -> e",
     "for": "A function without a name, usually written directly as an argument.",
     "words": "lambda anonymous fun function anonym",
     "note": [],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "List.map (fun x -> x * x + 1) [1; 2; 3]\nList.map (fun (name, age) -> name) [(\"Ann\", 21); (\"Bo\", 25)]\nList.map (function 0 -> \"zero\" | n when n < 0 -> \"negative\" | _ -> \"positive\") [0; -4; 9]",
     "sig": "",
     "out": "> (fun x y -> x - y) 10 3\nit: int = 7"
    },
    {
     "title": "if, match and guards",
     "id": "fun-match",
     "fn": "",
     "for": "Three ways to choose between cases.",
     "words": "if then else match with when guard pattern wildcard betingelse",
     "note": [
      "`| a | b -> ...` handles two patterns the same way. `_` matches everything."
     ],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let sign n =\n  if n > 0 then 1\n  elif n = 0 then 0\n  else -1\n\nlet daysInMonth month =\n  match month with\n  | 2                -> 28\n  | 4 | 6 | 9 | 11   -> 30\n  | m when m >= 1 && m <= 12 -> 31\n  | _                -> failwith \"Not a month\"",
     "sig": "sign : int -> int\ndaysInMonth : int -> int",
     "out": "> List.map sign [-5; 0; 9]\nit: int list = [-1; 0; 1]\n\n> daysInMonth 11\nit: int = 30\n\n> daysInMonth 13\nSystem.Exception: Not a month"
    },
    {
     "title": "Match two values at once",
     "id": "fun-match-pair",
     "fn": "",
     "for": "Put the values in a tuple when the result depends on both.",
     "words": "match pair tuple two lists to værdier",
     "note": [],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let compareLists xs ys =\n  match (xs, ys) with\n  | ([], [])     -> \"both empty\"\n  | ([], _)      -> \"first is empty\"\n  | (_, [])      -> \"second is empty\"\n  | (x::_, y::_) when x = y -> \"same head\"\n  | _            -> \"different heads\"",
     "sig": "compareLists : 'a list -> 'a list -> string when 'a: equality",
     "out": "> compareLists [1; 2] [1]\nit: string = \"same head\"\n\n> compareLists [] [1]\nit: string = \"first is empty\""
    },
    {
     "title": "Local values and helper functions",
     "id": "fun-local",
     "fn": "",
     "for": "Give parts of a calculation a name inside a function, so nothing is calculated twice.",
     "words": "let local helper hjælpefunktion lokal nested inner",
     "note": [],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let triangleArea (a, b, c) =\n  let s = (a + b + c) / 2.0\n  sqrt (s * (s - a) * (s - b) * (s - c))\n\nlet sumOfSquares xs =\n  let rec sum ys =\n    match ys with\n    | []   -> 0\n    | y::t -> y + sum t\n  sum (List.map (fun x -> x * x) xs)",
     "sig": "triangleArea : float * float * float -> float\nsumOfSquares : int list -> int",
     "out": "> triangleArea (3.0, 4.0, 5.0)\nit: float = 6.0\n\n> sumOfSquares [1; 2; 3]\nit: int = 14"
    },
    {
     "title": "Pipe and compose functions",
     "id": "fun-pipe",
     "fn": "x |> f        f >> g        f << g",
     "for": "Write a calculation in the order it happens.",
     "words": "pipe pipeline forward composition compose sammensætning |> >> <<",
     "note": [
      "x |> f is f x. (f >> g) x is g (f x). (f << g) x is f (g x), as in mathematics."
     ],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let sumOfEvenSquares xs =\n  xs\n  |> List.filter (fun x -> x % 2 = 0)\n  |> List.map (fun x -> x * x)\n  |> List.sum\n\nlet addThenDouble = (fun x -> x + 3) >> (fun x -> x * 2)\nlet doubleThenAdd = (fun x -> x + 3) << (fun x -> x * 2)",
     "sig": "sumOfEvenSquares : int list -> int\naddThenDouble : (int -> int)\ndoubleThenAdd : (int -> int)",
     "out": "> sumOfEvenSquares [1; 2; 3; 4]\nit: int = 20\n\n> addThenDouble 5\nit: int = 16\n\n> doubleThenAdd 5\nit: int = 13"
    },
    {
     "title": "Define your own operator",
     "id": "fun-operator",
     "fn": "let (+++) a b = e",
     "for": "Use a symbol between two arguments, for example for a type you made yourself.",
     "words": "infix operator symbol",
     "note": [],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let (+++) (a, b) (c, d) = (a + c, b + d)\n\nlet rec (@@) xs ys =            // the same as the built-in @\n  match xs with\n  | []      -> ys\n  | x::tail -> x :: (tail @@ ys)",
     "sig": "(+++) : int * int -> int * int -> int * int\n(@@) : 'a list -> 'a list -> 'a list",
     "out": "> (1, 2) +++ (10, 20)\nit: int * int = (11, 22)\n\n> [1; 2] @@ [3]\nit: int list = [1; 2; 3]"
    },
    {
     "title": "Apply a function n times",
     "id": "fun-repeat",
     "fn": "",
     "for": "f (f (... x)). The recursion counts down n.",
     "words": "repeat iterate power of function gentag n gange",
     "note": [],
     "link": [],
     "see": "cmp:bas-functions",
     "code": "let rec repeat n f x =\n  if n = 0 then x else repeat (n - 1) f (f x)",
     "sig": "repeat : int -> ('a -> 'a) -> 'a -> 'a",
     "out": "> repeat 10 (fun x -> 2 * x) 1\nit: int = 1024\n\n> repeat 3 (fun s -> s + \"!\") \"Hi\"\nit: string = \"Hi!!!\""
    }
   ]
  },
  {
   "title": "Recursion on numbers",
   "part": "Basics",
   "items": [
    {
     "title": "Factorial and power",
     "id": "num-fact",
     "fn": "",
     "for": "The two standard recursions on an integer.",
     "words": "factorial fakultet power potens exponent",
     "note": [],
     "link": [],
     "see": "eff-fact eff-power cmp:bas-recursion",
     "code": "let rec fact n =\n  match n with\n  | 0 -> 1\n  | _ -> n * fact (n - 1)\n\nlet rec power (x, n) =\n  match n with\n  | 0 -> 1.0\n  | _ -> x * power (x, n - 1)",
     "sig": "fact : int -> int\npower : float * int -> float",
     "out": "> fact 5\nit: int = 120\n\n> power (2.0, 10)\nit: float = 1024.0"
    },
    {
     "title": "Greatest common divisor and least common multiple",
     "id": "num-gcd",
     "fn": "",
     "for": "Euclid's algorithm. Used for fractions.",
     "words": "gcd lcm euclid største fælles divisor mindste fælles multiplum",
     "note": [],
     "link": [],
     "see": "cmp:bas-recursion",
     "code": "let rec gcd a b =\n  if b = 0 then a else gcd b (a % b)\n\nlet lcm a b = a / gcd a b * b",
     "sig": "gcd : int -> int -> int\nlcm : int -> int -> int",
     "out": "> gcd 4 10\nit: int = 2\n\n> lcm 4 10\nit: int = 20"
    },
    {
     "title": "Fibonacci numbers",
     "id": "num-fib",
     "fn": "",
     "for": "Two base cases and two recursive calls. This version is slow for large n.",
     "words": "fibonacci fib",
     "note": [],
     "link": [],
     "see": "eff-fib seq-fib cmp:bas-recursion",
     "code": "let rec fib n =\n  match n with\n  | 0 -> 0\n  | 1 -> 1\n  | _ -> fib (n - 1) + fib (n - 2)",
     "sig": "fib : int -> int",
     "out": "> List.map fib [0 .. 10]\nit: int list = [0; 1; 1; 2; 3; 5; 8; 13; 21; 34; 55]"
    },
    {
     "title": "Sum from a to b",
     "id": "num-sum-range",
     "fn": "",
     "for": "Add f a + f (a+1) + ... + f b, for any function f.",
     "words": "sum interval range sigma summation series række",
     "note": [],
     "link": [],
     "see": "cmp:bas-recursion",
     "code": "let rec sumRange f a b =         // f gives an int\n  if a > b then 0\n  else f a + sumRange f (a + 1) b\n\n// the same with the library\nlet sumRange2 (f: int -> int) a b = List.sumBy f [a .. b]",
     "sig": "sumRange : (int -> int) -> int -> int -> int\nsumRange2 : (int -> int) -> int -> int -> int",
     "out": "> sumRange (fun k -> k * k) 1 4\nit: int = 30\n\n> sumRange2 (fun k -> k * k) 1 4\nit: int = 30"
    },
    {
     "title": "Smallest number that satisfies a condition",
     "id": "num-smallest",
     "fn": "",
     "for": "Try k = 0, 1, 2, ... until a condition holds.",
     "words": "smallest first search find mindste while until condition",
     "note": [
      "This never stops if no number satisfies the condition."
     ],
     "link": [],
     "see": "seq-until exam-dec26-4 cmp:bas-recursion",
     "code": "let rec smallestFrom k p =\n  if p k then k else smallestFrom (k + 1) p",
     "sig": "smallestFrom : int -> (int -> bool) -> int",
     "out": "> smallestFrom 0 (fun k -> k * k > 200)\nit: int = 15"
    },
    {
     "title": "Prime numbers",
     "id": "num-prime",
     "fn": "",
     "for": "Check whether n has a divisor d with d*d <= n.",
     "words": "prime primtal divisor divisible",
     "note": [],
     "link": [],
     "see": "seq-primes cmp:bas-recursion",
     "code": "let isPrime n =\n  let rec noDivisor d =\n    d * d > n || (n % d <> 0 && noDivisor (d + 1))\n  n > 1 && noDivisor 2\n\n// the prime factors of n\nlet factors n =\n  let rec from d n =\n    if n = 1 then []\n    elif n % d = 0 then d :: from d (n / d)\n    else from (d + 1) n\n  from 2 n",
     "sig": "isPrime : int -> bool\nfactors : int -> int list",
     "out": "> List.filter isPrime [1 .. 30]\nit: int list = [2; 3; 5; 7; 11; 13; 17; 19; 23; 29]\n\n> factors 360\nit: int list = [2; 2; 2; 3; 3; 5]"
    },
    {
     "title": "Digits of a number, and other bases",
     "id": "num-digits",
     "fn": "",
     "for": "n % 10 is the last digit and n / 10 is the rest. With 2 instead of 10 you get binary.",
     "words": "digits cifre binary binær base decimal tværsum",
     "note": [],
     "link": [],
     "see": "cmp:bas-recursion",
     "code": "let rec digits n =\n  if n < 10 then [n] else digits (n / 10) @ [n % 10]\n\nlet rec toBase b n =\n  if n < b then [n] else toBase b (n / b) @ [n % b]\n\nlet fromBase b ds = List.fold (fun acc d -> acc * b + d) 0 ds",
     "sig": "digits : int -> int list\ntoBase : int -> int -> int list\nfromBase : int -> int list -> int",
     "out": "> digits 4082\nit: int list = [4; 0; 8; 2]\n\n> List.sum (digits 4082)\nit: int = 14\n\n> toBase 2 13\nit: int list = [1; 1; 0; 1]\n\n> fromBase 2 [1; 1; 0; 1]\nit: int = 13"
    },
    {
     "title": "Integers and floats",
     "id": "num-convert",
     "fn": "float n        int x        round x",
     "for": "F# never converts by itself. Write float or int where the types differ.",
     "words": "average gennemsnit convert konverter float int double division rounding afrunding decimal",
     "note": [
      "7 / 2 is 3 for integers. Write 7.0 / 2.0 for 3.5. In F#, double is another name for float."
     ],
     "link": [],
     "see": "cmp:bas-recursion",
     "code": "let average xs = float (List.sum xs) / float (List.length xs)",
     "sig": "average : int list -> float",
     "out": "> average [1; 2; 4]\nit: float = 2.333333333\n\n> (7 / 2, 7 % 2, 7.0 / 2.0)\nit: int * int * float = (3, 1, 3.5)\n\n> (int 3.99, round 3.5, floor 3.99, ceil 3.01)\nit: int * float * float * float = (3, 4.0, 3.0, 4.0)\n\n> abs -4\nit: int = 4\n\n> 2.0 ** 10.0\nit: float = 1024.0\n\n> (System.Math.PI, System.Math.E, System.Math.Exp 1.0)\nit: float * float * float = (3.141592654, 2.718281828, 2.718281828)"
    }
   ]
  },
  {
   "title": "Text",
   "part": "Basics",
   "items": [
    {
     "title": "Text and characters",
     "id": "str-basic",
     "fn": "s1 + s2        s.Length        s.[i]        string x",
     "for": "The things you most often need to do with a string.",
     "words": "string char text tekst streng substring length concat convert",
     "note": [],
     "link": [],
     "see": "cmp:look-library",
     "code": "let greeting = \"Hello\" + \", \" + \"world\"",
     "sig": "",
     "out": "> greeting.Length\nit: int = 12\n\n> greeting.[0]\nit: char = 'H'\n\n> greeting.Substring(7, 5)\nit: string = \"world\"\n\n> greeting.ToUpper()\nit: string = \"HELLO, WORLD\"\n\n> greeting.Contains \"world\"\nit: bool = true\n\n> string 42 + string 2.5 + string true\nit: string = \"422.5True\"\n\n> int \"42\" + 1\nit: int = 43\n\n> \"a,b,c\".Split(',') |> List.ofArray\nit: string list = [\"a\"; \"b\"; \"c\"]"
    },
    {
     "title": "Text as a list of characters",
     "id": "str-chars",
     "fn": "List.ofSeq s        System.String.Concat cs",
     "for": "Turn a string into a char list, use list functions on it, and turn it back.",
     "words": "char list explode implode reverse palindrome baglæns bogstaver",
     "note": [],
     "link": [],
     "see": "cmp:look-library",
     "code": "let toChars (s: string) = List.ofSeq s\nlet ofChars (cs: char list) = System.String.Concat cs\n\nlet reverse s = ofChars (List.rev (toChars s))\nlet isPalindrome s = (s = reverse s)\nlet countChar c s = List.length (List.filter (fun d -> d = c) (toChars s))",
     "sig": "toChars : string -> char list\nofChars : char list -> string\nreverse : string -> string\nisPalindrome : string -> bool\ncountChar : char -> string -> int",
     "out": "> toChars \"abc\"\nit: char list = ['a'; 'b'; 'c']\n\n> reverse \"Huffman\"\nit: string = \"namffuH\"\n\n> isPalindrome \"racecar\"\nit: bool = true\n\n> countChar 'f' \"Huffman\"\nit: int = 2"
    },
    {
     "title": "Join a list of texts",
     "id": "str-join",
     "fn": "String.concat sep xs",
     "for": "Put a separator between the texts, with or without the library.",
     "words": "join concat separator comma komma sammensæt",
     "note": [],
     "link": [],
     "see": "cmp:look-library",
     "code": "let withLibrary = String.concat \", \" [\"a\"; \"b\"; \"c\"]\n\nlet rec join sep xs =\n  match xs with\n  | []      -> \"\"\n  | [x]     -> x                       // the last one: no separator after it\n  | x::tail -> x + sep + join sep tail",
     "sig": "join : string -> string list -> string",
     "out": "> withLibrary\nit: string = \"a, b, c\"\n\n> join \" -> \" [\"CPH\"; \"BRU\"; \"JFK\"]\nit: string = \"CPH -> BRU -> JFK\""
    },
    {
     "title": "Format a text with values in it",
     "id": "str-format",
     "fn": "sprintf \"%d %s\" n s        $\"{x}\"",
     "for": "%d is an int, %s a string, %f a float, %.2f a float with two decimals, %b a bool and %A anything.",
     "words": "sprintf printf print format udskriv interpolation",
     "note": [],
     "link": [],
     "see": "cmp:look-library",
     "code": "let line name n price = sprintf \"%s: %d x %.2f\" name n price",
     "sig": "line : string -> int -> float -> string",
     "out": "> line \"Milk\" 3 9.5\nit: string = \"Milk: 3 x 9.50\"\n\n> sprintf \"%A\" [Some 1; None]\nit: string = \"[Some 1; None]\"\n\n> $\"The sum is {2 + 3}\"\nit: string = \"The sum is 5\""
    },
    {
     "title": "Caesar cipher: change every character",
     "id": "str-caesar",
     "fn": "",
     "for": "Move each letter n places in the alphabet. String.map uses a function on every character.",
     "words": "caesar cipher encrypt String.map char int kryptering",
     "note": [],
     "link": [],
     "see": "cmp:look-library",
     "code": "let shift n c =\n  if c >= 'a' && c <= 'z'\n  then char ((int c - int 'a' + n + 26) % 26 + int 'a')\n  else c\n\nlet encrypt n s = String.map (shift n) s",
     "sig": "shift : int -> char -> char\nencrypt : int -> string -> string",
     "out": "> encrypt 3 \"xyz abc\"\nit: string = \"abc def\"\n\n> encrypt -3 (encrypt 3 \"functional\")\nit: string = \"functional\""
    }
   ]
  },
  {
   "title": "Errors and missing values",
   "part": "Basics",
   "items": [
    {
     "title": "Stop with an error message",
     "id": "err-failwith",
     "fn": "failwith \"message\"",
     "for": "Used when a task says that the function must fail or give an error.",
     "words": "failwith error exception fejl fail stop invalid",
     "note": [],
     "link": [],
     "see": "cmp:typ-exceptions cmp:typ-option",
     "code": "let reciprocal (a, b) =\n  if a = 0 then failwith \"Zero has no reciprocal\"\n  else (b, a)\n\nlet rec find key xs =\n  match xs with\n  | []                       -> failwith (\"Not found: \" + key)\n  | (k, v)::_ when k = key   -> v\n  | _::tail                  -> find key tail",
     "sig": "reciprocal : int * 'a -> 'a * int\nfind : string -> (string * 'a) list -> 'a",
     "out": "> reciprocal (2, 3)\nit: int * int = (3, 2)\n\n> reciprocal (0, 3)\nSystem.Exception: Zero has no reciprocal\n\n> find \"b\" [(\"a\", 1)]\nSystem.Exception: Not found: b"
    },
    {
     "title": "Own exceptions, and catching them",
     "id": "err-exception",
     "fn": "exception E of t        raise (E x)        try e with | E x -> e2",
     "for": "An exception with a value in it, and code that continues after it.",
     "words": "exception raise try with catch undtagelse",
     "note": [],
     "link": [],
     "see": "cmp:typ-exceptions cmp:typ-option",
     "code": "exception OutOfStock of string\n\nlet take name stock =\n  match Map.tryFind name stock with\n  | Some n when n > 0 -> Map.add name (n - 1) stock\n  | _                 -> raise (OutOfStock name)\n\nlet tryTake name stock =\n  try Some (take name stock)\n  with\n  | OutOfStock _ -> None",
     "sig": "take : string -> Map<string,int> -> Map<string,int>\ntryTake : string -> Map<string,int> -> Map<string,int> option",
     "out": "> tryTake \"milk\" (Map.ofList [(\"milk\", 1)])\nit: Map<string,int> option = Some (map [(\"milk\", 0)])\n\n> tryTake \"eggs\" (Map.ofList [(\"milk\", 1)])\nit: Map<string,int> option = None"
    },
    {
     "title": "Return an option",
     "id": "err-option",
     "fn": "Some x        None",
     "for": "Show in the type that there may be no result, instead of failing.",
     "words": "option some none maybe missing mangler tryfind",
     "note": [],
     "link": [],
     "see": "cmp:typ-exceptions cmp:typ-option",
     "code": "let rec tryLookup key xs =\n  match xs with\n  | []                     -> None\n  | (k, v)::_ when k = key -> Some v\n  | _::tail                -> tryLookup key tail\n\nlet rec maximum xs =\n  match xs with\n  | []      -> None\n  | x::tail ->\n      match maximum tail with\n      | None   -> Some x\n      | Some m -> Some (max x m)",
     "sig": "tryLookup : 'a -> ('a * 'b) list -> 'b option when 'a: equality\nmaximum : 'a list -> 'a option when 'a: comparison",
     "out": "> tryLookup \"b\" [(\"a\", 1); (\"b\", 2)]\nit: int option = Some 2\n\n> maximum [3; 9; 4]\nit: int option = Some 9\n\n> maximum ([]: int list)\nit: int option = None"
    },
    {
     "title": "Use an option",
     "id": "err-option-use",
     "fn": "Option.defaultValue d o        Option.map f o        Option.bind f o",
     "for": "Take the value out with match, or use the Option library.",
     "words": "option default map bind unwrap defaultvalue",
     "note": [],
     "link": [],
     "see": "cmp:typ-exceptions cmp:typ-option",
     "code": "let weight w =\n  match w with\n  | Some n -> n\n  | None   -> 23         // the value to use when it is missing\n\nlet weight2 w = Option.defaultValue 23 w\n\n// two steps that can both fail\nlet half n = if n % 2 = 0 then Some (n / 2) else None\nlet quarter n = Option.bind half (half n)",
     "sig": "weight : int option -> int\nweight2 : int option -> int\nhalf : int -> int option\nquarter : int -> int option",
     "out": "> List.map weight [Some 15; None]\nit: int list = [15; 23]\n\n> List.map weight2 [Some 15; None]\nit: int list = [15; 23]\n\n> Option.map (fun n -> n + 1) (Some 4)\nit: int option = Some 5\n\n> (quarter 12, quarter 6)\nit: int option * int option = (Some 3, None)"
    }
   ]
  },
  {
   "title": "Recursion on lists",
   "part": "Lists",
   "items": [
    {
     "title": "Sum, length and product",
     "id": "list-sum",
     "fn": "",
     "for": "One value from a list, without library functions.",
     "words": "sum length product count antal længde",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec sum xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum tail\n\nlet rec length xs =\n  match xs with\n  | []      -> 0\n  | _::tail -> 1 + length tail\n\nlet rec product xs =\n  match xs with\n  | []      -> 1\n  | x::tail -> x * product tail",
     "sig": "sum : int list -> int\nlength : 'a list -> int\nproduct : int list -> int",
     "out": "> (sum [2; 3; 4], length [2; 3; 4], product [2; 3; 4])\nit: int * int * int = (9, 3, 24)"
    },
    {
     "title": "Write map, filter and exists yourself",
     "id": "list-map",
     "fn": "",
     "for": "The library functions without the library. Rename them if the task needs another name.",
     "words": "map filter exists forall own implementation without library egen",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec map f xs =\n  match xs with\n  | []      -> []\n  | x::tail -> f x :: map f tail\n\nlet rec filter p xs =\n  match xs with\n  | []      -> []\n  | x::tail -> if p x then x :: filter p tail else filter p tail\n\nlet rec exists p xs =\n  match xs with\n  | []      -> false\n  | x::tail -> p x || exists p tail\n\nlet rec forall p xs =\n  match xs with\n  | []      -> true\n  | x::tail -> p x && forall p tail",
     "sig": "map : ('a -> 'b) -> 'a list -> 'b list\nfilter : ('a -> bool) -> 'a list -> 'a list\nexists : ('a -> bool) -> 'a list -> bool\nforall : ('a -> bool) -> 'a list -> bool",
     "out": "> map (fun x -> x * 10) [1; 2; 3]\nit: int list = [10; 20; 30]\n\n> filter (fun x -> x > 1) [1; 2; 3]\nit: int list = [2; 3]\n\n> exists (fun x -> x > 2) [1; 2; 3]\nit: bool = true\n\n> forall (fun x -> x > 2) [1; 2; 3]\nit: bool = false"
    },
    {
     "title": "Is an element in the list?",
     "id": "list-member",
     "fn": "",
     "for": "Search a list, count an element, and find its position.",
     "words": "contains member element count position index occurrences forekomster multiplicity",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec contains y xs =\n  match xs with\n  | []      -> false\n  | x::tail -> x = y || contains y tail\n\nlet rec count y xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> (if x = y then 1 else 0) + count y tail\n\nlet position y xs =\n  let rec from i xs =\n    match xs with\n    | []                -> None\n    | x::_ when x = y   -> Some i\n    | _::tail           -> from (i + 1) tail\n  from 0 xs",
     "sig": "contains : 'a -> 'a list -> bool when 'a: equality\ncount : 'a -> 'a list -> int when 'a: equality\nposition : 'a -> 'a list -> int option when 'a: equality",
     "out": "> contains 3 [1; 3; 3]\nit: bool = true\n\n> count 3 [1; 3; 3]\nit: int = 2\n\n> position 3 [1; 3; 3]\nit: int option = Some 1"
    },
    {
     "title": "Join two lists",
     "id": "list-append",
     "fn": "",
     "for": "The operator @, written yourself. The time depends on the length of the first list only.",
     "words": "append concatenate @ join sammensæt",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec append xs ys =\n  match xs with\n  | []      -> ys\n  | x::tail -> x :: append tail ys",
     "sig": "append : 'a list -> 'a list -> 'a list",
     "out": "> append [1; 2] [3; 4]\nit: int list = [1; 2; 3; 4]"
    },
    {
     "title": "Flatten a list of lists",
     "id": "list-flatten",
     "fn": "",
     "for": "Put all the inner lists together in one list.",
     "words": "flatten concat collect list of lists udflad",
     "note": [],
     "link": [],
     "see": "lib-collect cmp:lst-recursion",
     "code": "let rec flatten xss =\n  match xss with\n  | []       -> []\n  | xs::rest -> xs @ flatten rest\n\nlet flatten2 xss = List.concat xss\nlet flatten3 xss = List.foldBack (@) xss []",
     "sig": "flatten : 'a list list -> 'a list\nflatten2 : 'a list seq -> 'a list\nflatten3 : 'a list list -> 'a list",
     "out": "> flatten [[\"mo\"; \"tu\"]; []; [\"we\"]]\nit: string list = [\"mo\"; \"tu\"; \"we\"]\n\n> (flatten2 [[1]; [2; 3]], flatten3 [[1]; [2; 3]])\nit: int list * int list = ([1; 2; 3], [1; 2; 3])"
    },
    {
     "title": "Remove elements",
     "id": "list-remove",
     "fn": "",
     "for": "Remove every y, only the first y, or the element at an index.",
     "words": "remove delete fjern slet index first",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec removeAll y xs =\n  match xs with\n  | []                    -> []\n  | x::tail when x = y    -> removeAll y tail\n  | x::tail               -> x :: removeAll y tail\n\nlet rec removeFirst y xs =\n  match xs with\n  | []                    -> []\n  | x::tail when x = y    -> tail\n  | x::tail               -> x :: removeFirst y tail\n\nlet rec removeAt i xs =\n  match (i, xs) with\n  | (_, [])      -> []\n  | (0, _::tail) -> tail\n  | (_, x::tail) -> x :: removeAt (i - 1) tail",
     "sig": "removeAll : 'a -> 'a list -> 'a list when 'a: equality\nremoveFirst : 'a -> 'a list -> 'a list when 'a: equality\nremoveAt : int -> 'a list -> 'a list",
     "out": "> removeAll 2 [1; 2; 3; 2]\nit: int list = [1; 3]\n\n> removeFirst 2 [1; 2; 3; 2]\nit: int list = [1; 3; 2]\n\n> removeAt 0 [1; 2; 3; 2]\nit: int list = [2; 3; 2]"
    },
    {
     "title": "Remove duplicates",
     "id": "list-distinct",
     "fn": "",
     "for": "Keep each element once.",
     "words": "distinct duplicates unique dubletter gentagelser set",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec distinct xs =\n  match xs with\n  | []      -> []\n  | x::tail -> x :: distinct (List.filter (fun y -> y <> x) tail)\n\nlet distinct2 xs = List.distinct xs             // the library\nlet distinct3 xs = Set.toList (Set.ofList xs)   // also sorts",
     "sig": "distinct : 'a list -> 'a list when 'a: equality\ndistinct2 : 'a list -> 'a list when 'a: equality\ndistinct3 : 'a list -> 'a list when 'a: comparison",
     "out": "> distinct [3; 1; 3; 2; 1]\nit: int list = [3; 1; 2]\n\n> distinct3 [3; 1; 3; 2; 1]\nit: int list = [1; 2; 3]"
    },
    {
     "title": "First n elements, and the rest",
     "id": "list-take",
     "fn": "",
     "for": "Take, drop and split, also when the list is too short.",
     "words": "take drop skip split splitAt truncate første",
     "note": [
      "List.take and List.skip fail when the list is too short. List.truncate does not."
     ],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec take n xs =\n  match xs with\n  | x::tail when n > 0 -> x :: take (n - 1) tail\n  | _                  -> []\n\nlet rec drop n xs =\n  match xs with\n  | _::tail when n > 0 -> drop (n - 1) tail\n  | _                  -> xs",
     "sig": "take : int -> 'a list -> 'a list\ndrop : int -> 'a list -> 'a list",
     "out": "> take 2 [1; 2; 3; 4]\nit: int list = [1; 2]\n\n> drop 2 [1; 2; 3; 4]\nit: int list = [3; 4]\n\n> take 9 [1; 2]\nit: int list = [1; 2]\n\n> List.splitAt 1 [1; 2; 3]\nit: int list * int list = ([1], [2; 3])"
    },
    {
     "title": "Take while a condition holds",
     "id": "list-takewhile",
     "fn": "",
     "for": "Split a list at the first element that breaks the condition.",
     "words": "takewhile skipwhile dropwhile span prefix så længe",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec takeWhile p xs =\n  match xs with\n  | x::tail when p x -> x :: takeWhile p tail\n  | _                -> []\n\nlet rec dropWhile p xs =\n  match xs with\n  | x::tail when p x -> dropWhile p tail\n  | _                -> xs",
     "sig": "takeWhile : ('a -> bool) -> 'a list -> 'a list\ndropWhile : ('a -> bool) -> 'a list -> 'a list",
     "out": "> takeWhile (fun x -> x < 5) [1; 3; 7; 2]\nit: int list = [1; 3]\n\n> dropWhile (fun x -> x < 5) [1; 3; 7; 2]\nit: int list = [7; 2]\n\n> List.takeWhile (fun x -> x < 5) [1; 3; 7; 2]\nit: int list = [1; 3]"
    },
    {
     "title": "Last element, and element number i",
     "id": "list-last",
     "fn": "",
     "for": "Two patterns that look at more than the head.",
     "words": "last nth item index sidste nummer",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec last xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | [x]     -> x\n  | _::tail -> last tail\n\nlet rec nth i xs =\n  match xs with\n  | []      -> failwith \"Index too large\"\n  | x::tail -> if i = 0 then x else nth (i - 1) tail",
     "sig": "last : 'a list -> 'a\nnth : int -> 'a list -> 'a",
     "out": "> last [1; 2; 3]\nit: int = 3\n\n> nth 1 [1; 2; 3]\nit: int = 2\n\n> last ([]: int list)\nSystem.Exception: Empty list\n\n> (List.last [1; 2; 3], List.item 1 [1; 2; 3])\nit: int * int = (3, 2)"
    },
    {
     "title": "Largest element",
     "id": "list-max",
     "fn": "",
     "for": "Three versions: stop on the empty list, carry the best so far, or fold.",
     "words": "max maximum largest smallest min største mindste",
     "note": [],
     "link": [],
     "see": "lib-maxby err-option cmp:lst-recursion",
     "code": "let rec maxOf xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | [x]     -> x\n  | x::tail -> max x (maxOf tail)\n\nlet maxOf2 xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | x::tail -> List.fold max x tail",
     "sig": "maxOf : 'a list -> 'a when 'a: comparison\nmaxOf2 : 'a list -> 'a when 'a: comparison",
     "out": "> maxOf [3; 9; 4]\nit: int = 9\n\n> maxOf2 [3; 9; 4]\nit: int = 9"
    },
    {
     "title": "Zip and unzip",
     "id": "list-zip",
     "fn": "",
     "for": "Two lists to a list of pairs, and back.",
     "words": "zip unzip pairs par to lister",
     "note": [
      "List.zip fails when the lengths differ. This zip stops at the shorter list."
     ],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec zip xs ys =\n  match (xs, ys) with\n  | (x::xt, y::yt) -> (x, y) :: zip xt yt\n  | _              -> []\n\nlet rec unzip ps =\n  match ps with\n  | []           -> ([], [])\n  | (x, y)::tail ->\n      let (xs, ys) = unzip tail\n      (x::xs, y::ys)",
     "sig": "zip : 'a list -> 'b list -> ('a * 'b) list\nunzip : ('a * 'b) list -> 'a list * 'b list",
     "out": "> zip [1; 2; 3] [\"a\"; \"b\"]\nit: (int * string) list = [(1, \"a\"); (2, \"b\")]\n\n> unzip [(1, \"a\"); (2, \"b\")]\nit: int list * string list = ([1; 2], [\"a\"; \"b\"])"
    },
    {
     "title": "Split a list in two by a condition",
     "id": "list-partition",
     "fn": "",
     "for": "Return two lists from one recursion. The recursive call gives a pair.",
     "words": "partition split two results to resultater pair",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec partition p xs =\n  match xs with\n  | []      -> ([], [])\n  | x::tail ->\n      let (yes, no) = partition p tail\n      if p x then (x::yes, no) else (yes, x::no)",
     "sig": "partition : ('a -> bool) -> 'a list -> 'a list * 'a list",
     "out": "> partition (fun x -> x % 2 = 0) [1; 2; 3; 4]\nit: int list * int list = ([2; 4], [1; 3])"
    },
    {
     "title": "Every second element",
     "id": "list-alternate",
     "fn": "",
     "for": "Patterns that take two elements at a time.",
     "words": "alternate every second odd even index skiftevis hver anden alternating sum",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec everySecond xs =\n  match xs with\n  | x::_::tail -> x :: everySecond tail\n  | _          -> xs                      // [] or [x]\n\n// x0 - x1 + x2 - x3 ...\nlet rec altSum xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x - altSum tail",
     "sig": "everySecond : 'a list -> 'a list\naltSum : int list -> int",
     "out": "> everySecond [1; 2; 3; 4; 5]\nit: int list = [1; 3; 5]\n\n> altSum [10; 3; 5; 1]\nit: int = 11"
    },
    {
     "title": "Compare neighbours: is a list sorted?",
     "id": "list-sorted",
     "fn": "",
     "for": "Look at two elements at a time, and put the second one back.",
     "words": "sorted ascending sorteret ordered neighbours pairwise naboer",
     "note": [],
     "link": [],
     "see": "tree-isbst cmp:lst-recursion",
     "code": "let rec isSorted xs =\n  match xs with\n  | x::y::tail -> x <= y && isSorted (y::tail)\n  | _          -> true\n\nlet isSorted2 xs = List.forall (fun (x, y) -> x <= y) (List.pairwise xs)",
     "sig": "isSorted : 'a list -> bool when 'a: comparison\nisSorted2 : 'a list -> bool when 'a: comparison",
     "out": "> isSorted [1; 2; 2; 5]\nit: bool = true\n\n> isSorted [1; 3; 2]\nit: bool = false\n\n> List.pairwise [1; 3; 2]\nit: (int * int) list = [(1, 3); (3, 2)]"
    },
    {
     "title": "Is one list the start of another, or inside it?",
     "id": "list-prefix",
     "fn": "",
     "for": "Recursion on two lists at once.",
     "words": "prefix sublist infix substring præfiks delliste",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec isPrefix xs ys =\n  match (xs, ys) with\n  | ([], _)        -> true\n  | (_, [])        -> false\n  | (x::xt, y::yt) -> x = y && isPrefix xt yt\n\nlet rec isSublist xs ys =\n  match ys with\n  | []      -> xs = []\n  | _::tail -> isPrefix xs ys || isSublist xs tail",
     "sig": "isPrefix : 'a list -> 'a list -> bool when 'a: equality\nisSublist : 'a list -> 'a list -> bool when 'a: equality",
     "out": "> isPrefix [1; 2] [1; 2; 3]\nit: bool = true\n\n> isSublist [2; 3] [1; 2; 3]\nit: bool = true\n\n> isSublist [3; 2] [1; 2; 3]\nit: bool = false"
    },
    {
     "title": "Insert an element, also between all the others",
     "id": "list-insert",
     "fn": "",
     "for": "Insert at an index, or put a separator between the elements.",
     "words": "insert insertAt intersperse separator indsæt",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec insertAt i y xs =\n  match (i, xs) with\n  | (0, _)       -> y::xs\n  | (_, [])      -> [y]\n  | (_, x::tail) -> x :: insertAt (i - 1) y tail\n\nlet rec intersperse sep xs =\n  match xs with\n  | x::y::tail -> x :: sep :: intersperse sep (y::tail)\n  | _          -> xs",
     "sig": "insertAt : int -> 'a -> 'a list -> 'a list\nintersperse : 'a -> 'a list -> 'a list",
     "out": "> insertAt 1 99 [1; 2; 3]\nit: int list = [1; 99; 2; 3]\n\n> intersperse 0 [1; 2; 3]\nit: int list = [1; 0; 2; 0; 3]"
    },
    {
     "title": "Merge equal neighbours: run-length encoding",
     "id": "list-runlength",
     "fn": "",
     "for": "Count how many times in a row each element occurs. On a sorted list this counts every element.",
     "words": "run length encoding compress count groups neighbours tæl grupper",
     "note": [],
     "link": [],
     "see": "exam-may26-3 lib-countby cmp:lst-recursion",
     "code": "let rec encode xs =\n  match xs with\n  | []      -> []\n  | x::tail ->\n      match encode tail with\n      | (y, n)::rest when x = y -> (y, n + 1)::rest\n      | rest                    -> (x, 1)::rest\n\nlet decode ps = List.collect (fun (x, n) -> List.replicate n x) ps",
     "sig": "encode : 'a list -> ('a * int) list when 'a: equality\ndecode : ('a * int) list -> 'a list",
     "out": "> encode [\"a\"; \"a\"; \"b\"; \"a\"]\nit: (string * int) list = [(\"a\", 2); (\"b\", 1); (\"a\", 1)]\n\n> decode [(\"a\", 2); (\"b\", 1)]\nit: string list = [\"a\"; \"a\"; \"b\"]"
    },
    {
     "title": "Split a list into blocks",
     "id": "list-chunks",
     "fn": "",
     "for": "Blocks of n elements. The last block can be shorter.",
     "words": "chunk blocks split matrix rows windowed blokke rækker",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec chunks n xs =\n  match xs with\n  | [] -> []\n  | _  -> List.truncate n xs :: chunks n (if List.length xs > n then List.skip n xs else [])",
     "sig": "chunks : int -> 'a list -> 'a list list",
     "out": "> chunks 2 [1; 2; 3; 4; 5]\nit: int list list = [[1; 2]; [3; 4]; [5]]\n\n> List.chunkBySize 2 [1; 2; 3; 4; 5]\nit: int list list = [[1; 2]; [3; 4]; [5]]\n\n> List.windowed 2 [1; 2; 3; 4]\nit: int list list = [[1; 2]; [2; 3]; [3; 4]]"
    }
   ]
  },
  {
   "title": "Sorting",
   "part": "Lists",
   "items": [
    {
     "title": "Insertion sort",
     "id": "sort-insertion",
     "fn": "",
     "for": "Insert into a sorted list, and use it to sort. Quadratic time.",
     "words": "sort insert insertion sorter indsæt ordered",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec insert x ys =\n  match ys with\n  | []                 -> [x]\n  | y::_ when x <= y   -> x::ys\n  | y::tail            -> y :: insert x tail\n\nlet rec sort xs =\n  match xs with\n  | []      -> []\n  | x::tail -> insert x (sort tail)",
     "sig": "insert : 'a -> 'a list -> 'a list when 'a: comparison\nsort : 'a list -> 'a list when 'a: comparison",
     "out": "> insert 3 [1; 2; 5]\nit: int list = [1; 2; 3; 5]\n\n> sort [4; 1; 3; 1]\nit: int list = [1; 1; 3; 4]"
    },
    {
     "title": "Merge sort",
     "id": "sort-merge",
     "fn": "",
     "for": "Split in two halves, sort each, and merge. Time n log n.",
     "words": "merge mergesort sort flet halvdele split",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec merge xs ys =\n  match (xs, ys) with\n  | ([], _) -> ys\n  | (_, []) -> xs\n  | (x::xt, y::yt) ->\n      if x <= y then x :: merge xt ys\n      else y :: merge xs yt\n\nlet rec split xs =\n  match xs with\n  | x::y::tail ->\n      let (a, b) = split tail\n      (x::a, y::b)\n  | _ -> (xs, [])\n\nlet rec mergeSort xs =\n  match xs with\n  | [] | [_] -> xs            // both base cases are needed\n  | _ ->\n      let (a, b) = split xs\n      merge (mergeSort a) (mergeSort b)",
     "sig": "merge : 'a list -> 'a list -> 'a list when 'a: comparison\nsplit : 'a list -> 'a list * 'a list\nmergeSort : 'a list -> 'a list when 'a: comparison",
     "out": "> merge [1; 4] [2; 3; 9]\nit: int list = [1; 2; 3; 4; 9]\n\n> mergeSort [5; 2; 9; 1; 2]\nit: int list = [1; 2; 2; 5; 9]"
    },
    {
     "title": "Quicksort",
     "id": "sort-quick",
     "fn": "",
     "for": "The first element divides the rest into smaller and larger ones.",
     "words": "quicksort sort pivot",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec quickSort xs =\n  match xs with\n  | []      -> []\n  | p::tail ->\n      let (small, large) = List.partition (fun x -> x < p) tail\n      quickSort small @ [p] @ quickSort large",
     "sig": "quickSort : 'a list -> 'a list when 'a: comparison",
     "out": "> quickSort [5; 2; 9; 1; 2]\nit: int list = [1; 2; 2; 5; 9]"
    },
    {
     "title": "Sort by something else",
     "id": "sort-by",
     "fn": "List.sortBy f xs        List.sortWith cmp xs",
     "for": "Sort by a key, from the largest, or by two keys.",
     "words": "sort sortBy descending key order sorter faldende compare",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let people = [(\"Bo\", 25); (\"Ann\", 21); (\"Cy\", 25)]",
     "sig": "",
     "out": "> List.sortBy snd people\nit: (string * int) list = [(\"Ann\", 21); (\"Bo\", 25); (\"Cy\", 25)]\n\n> List.sortByDescending snd people\nit: (string * int) list = [(\"Bo\", 25); (\"Cy\", 25); (\"Ann\", 21)]\n\n> List.sortBy (fun (name, age) -> (-age, name)) people\nit: (string * int) list = [(\"Bo\", 25); (\"Cy\", 25); (\"Ann\", 21)]\n\n> List.sortWith (fun (_, a) (_, b) -> compare b a) people\nit: (string * int) list = [(\"Bo\", 25); (\"Cy\", 25); (\"Ann\", 21)]\n\n> List.sortDescending [3; 1; 2]\nit: int list = [3; 2; 1]"
    }
   ]
  },
  {
   "title": "Combinations and larger list problems",
   "part": "Lists",
   "items": [
    {
     "title": "All sublists (power set)",
     "id": "comb-powerset",
     "fn": "",
     "for": "Each element is either in the sublist or not, so there are 2^n of them.",
     "words": "powerset subsets sublists delmængder all combinations",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec powerset xs =\n  match xs with\n  | []      -> [[]]\n  | x::tail ->\n      let ps = powerset tail\n      ps @ List.map (fun p -> x::p) ps",
     "sig": "powerset : 'a list -> 'a list list",
     "out": "> powerset [1; 2; 3]\nit: int list list = [[]; [3]; [2]; [2; 3]; [1]; [1; 3]; [1; 2]; [1; 2; 3]]"
    },
    {
     "title": "Choose k elements",
     "id": "comb-choose",
     "fn": "",
     "for": "All ways to choose k elements when the order does not matter.",
     "words": "combinations choose binomial kombinationer udvælg",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec choose k xs =\n  match (k, xs) with\n  | (0, _)       -> [[]]\n  | (_, [])      -> []\n  | (_, x::tail) ->\n      List.map (fun ys -> x::ys) (choose (k - 1) tail) @ choose k tail",
     "sig": "choose : int -> 'a list -> 'a list list",
     "out": "> choose 2 [\"a\"; \"b\"; \"c\"]\nit: string list list = [[\"a\"; \"b\"]; [\"a\"; \"c\"]; [\"b\"; \"c\"]]"
    },
    {
     "title": "All orders (permutations)",
     "id": "comb-permutations",
     "fn": "",
     "for": "Insert the first element at every position in every permutation of the rest.",
     "words": "permutations orders permutationer rækkefølge",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec insertions x ys =\n  match ys with\n  | []      -> [[x]]\n  | y::tail -> (x::ys) :: List.map (fun zs -> y::zs) (insertions x tail)\n\nlet rec permutations xs =\n  match xs with\n  | []      -> [[]]\n  | x::tail -> List.collect (insertions x) (permutations tail)",
     "sig": "insertions : 'a -> 'a list -> 'a list list\npermutations : 'a list -> 'a list list",
     "out": "> insertions 0 [1; 2]\nit: int list list = [[0; 1; 2]; [1; 0; 2]; [1; 2; 0]]\n\n> permutations [1; 2; 3]\nit: int list list =\n  [[1; 2; 3]; [2; 1; 3]; [2; 3; 1]; [1; 3; 2]; [3; 1; 2]; [3; 2; 1]]"
    },
    {
     "title": "All pairs from two lists",
     "id": "comb-pairs",
     "fn": "",
     "for": "The Cartesian product.",
     "words": "cartesian product pairs allPairs kombiner par krydsprodukt",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec pairs xs ys =\n  match xs with\n  | []      -> []\n  | x::tail -> List.map (fun y -> (x, y)) ys @ pairs tail ys",
     "sig": "pairs : 'a list -> 'b list -> ('a * 'b) list",
     "out": "> pairs [1; 2] [\"a\"; \"b\"]\nit: (int * string) list = [(1, \"a\"); (1, \"b\"); (2, \"a\"); (2, \"b\")]\n\n> List.allPairs [1; 2] [\"a\"; \"b\"]\nit: (int * string) list = [(1, \"a\"); (1, \"b\"); (2, \"a\"); (2, \"b\")]"
    },
    {
     "title": "Ways to pay an amount",
     "id": "comb-coins",
     "fn": "",
     "for": "Use the first coin or never use it again. The same idea solves many search problems.",
     "words": "coins change payment knapsack mønter byttepenge backtracking",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let rec ways coins amount =\n  match coins with\n  | _ when amount = 0      -> [[]]\n  | []                     -> []\n  | c::rest when c > amount -> ways rest amount\n  | c::rest                ->\n      List.map (fun w -> c::w) (ways coins (amount - c)) @ ways rest amount",
     "sig": "ways : int list -> int -> int list list",
     "out": "> ways [5; 2; 1] 6\nit: int list list =\n  [[5; 1]; [2; 2; 2]; [2; 2; 1; 1]; [2; 1; 1; 1; 1]; [1; 1; 1; 1; 1; 1]]\n\n> List.length (ways [20; 10; 5; 2; 1] 50)\nit: int = 450"
    },
    {
     "title": "Matrix as a list of rows",
     "id": "comb-matrix",
     "fn": "",
     "for": "Transpose, add and multiply matrices without arrays.",
     "words": "matrix transpose multiply rows columns matrice transponer",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let transpose m = List.transpose m\n\nlet rec transpose2 m =              // without the library function\n  match m with\n  | [] | []::_ -> []\n  | _          -> List.map List.head m :: transpose2 (List.map List.tail m)\n\nlet add m1 m2 = List.map2 (List.map2 (+)) m1 m2\nlet dot xs ys = List.sum (List.map2 (*) xs ys)\nlet mul m1 m2 =\n  let columns = transpose m2\n  List.map (fun row -> List.map (dot row) columns) m1",
     "sig": "transpose : 'a list seq -> 'a list list\ntranspose2 : 'a list list -> 'a list list\nadd : int list list -> int list list -> int list list\ndot : int list -> int list -> int\nmul : int list list -> int list seq -> int list list",
     "out": "> transpose2 [[1; 2; 3]; [4; 5; 6]]\nit: int list list = [[1; 4]; [2; 5]; [3; 6]]\n\n> add [[1; 2]; [3; 4]] [[10; 20]; [30; 40]]\nit: int list list = [[11; 22]; [33; 44]]\n\n> mul [[1; 2]; [3; 4]] [[0; 1]; [1; 0]]\nit: int list list = [[2; 1]; [4; 3]]"
    },
    {
     "title": "Queens on a chessboard",
     "id": "comb-queens",
     "fn": "",
     "for": "Backtracking: build the solution one row at a time, and keep only the legal ones.",
     "words": "queens backtracking search dronninger solution puzzle",
     "note": [],
     "link": [],
     "see": "cmp:lst-recursion",
     "code": "let safe col queens =\n  List.forall (fun (i, c) -> c <> col && abs (c - col) <> i)\n              (List.mapi (fun i c -> (i + 1, c)) queens)\n\n// all ways to place queens in the first k rows of an n x n board\nlet rec place n k =\n  if k = 0 then [[]]\n  else\n    place n (k - 1)\n    |> List.collect (fun queens ->\n         [1 .. n]\n         |> List.filter (fun col -> safe col queens)\n         |> List.map (fun col -> col::queens))",
     "sig": "safe : int -> int list -> bool\nplace : int -> int -> int list list",
     "out": "> place 4 4\nit: int list list = [[3; 1; 4; 2]; [2; 4; 1; 3]]\n\n> List.length (place 6 6)\nit: int = 4"
    }
   ]
  },
  {
   "title": "Library functions on lists",
   "part": "Lists",
   "items": [
    {
     "title": "The most used List functions",
     "id": "lib-overview",
     "fn": "",
     "for": "A quick overview with one line for each function.",
     "words": "library list overview oversigt bibliotek functions",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "let xs = [4; 1; 3; 1]",
     "sig": "",
     "out": "> (List.length xs, List.isEmpty xs, List.head xs, List.tail xs)\nit: int * bool * int * int list = (4, false, 4, [1; 3; 1])\n\n> (List.rev xs, List.sort xs, List.distinct xs)\nit: int list * int list * int list =\n  ([1; 3; 1; 4], [1; 1; 3; 4], [4; 1; 3])\n\n> (List.sum xs, List.max xs, List.min xs, List.averageBy float xs)\nit: int * int * int * float = (9, 4, 1, 2.25)\n\n> (List.map (fun x -> 2 * x) xs, List.filter (fun x -> x > 1) xs)\nit: int list * int list = ([8; 2; 6; 2], [4; 3])\n\n> (List.exists (fun x -> x > 3) xs, List.forall (fun x -> x > 3) xs, List.contains 3 xs)\nit: bool * bool * bool = (true, false, true)\n\n> (List.find (fun x -> x > 2) xs, List.tryFind (fun x -> x > 9) xs)\nit: int * int option = (4, None)\n\n> (List.findIndex (fun x -> x = 3) xs, List.tryFindIndex (fun x -> x = 9) xs)\nit: int * int option = (2, None)\n\n> (List.append xs [9], List.concat [[1]; [2; 3]], List.replicate 3 \"a\")\nit: int list * int list * string list =\n  ([4; 1; 3; 1; 9], [1; 2; 3], [\"a\"; \"a\"; \"a\"])"
    },
    {
     "title": "Make a list",
     "id": "lib-init",
     "fn": "[a .. b]        [a .. step .. b]        List.init n f",
     "for": "Numbers in a range, or f 0, f 1, ..., f (n-1).",
     "words": "range init interval create opret liste",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "let squares = List.init 5 (fun i -> i * i)",
     "sig": "",
     "out": "> [1 .. 5]\nit: int list = [1; 2; 3; 4; 5]\n\n> [10 .. -3 .. 0]\nit: int list = [10; 7; 4; 1]\n\n> ['a' .. 'e']\nit: char list = ['a'; 'b'; 'c'; 'd'; 'e']\n\n> [0.0 .. 0.5 .. 2.0]\nit: float list = [0.0; 0.5; 1.0; 1.5; 2.0]\n\n> squares\nit: int list = [0; 1; 4; 9; 16]"
    },
    {
     "title": "Map and filter in one: choose",
     "id": "lib-choose",
     "fn": "List.choose f xs",
     "for": "f gives Some y to keep y, and None to leave the element out.",
     "words": "choose option filter map some none",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "let known = List.choose (fun w -> w) [Some 5; None; Some 8]\nlet halves = List.choose (fun x -> if x % 2 = 0 then Some (x / 2) else None) [1; 2; 6]",
     "sig": "",
     "out": "> known\nit: int list = [5; 8]\n\n> halves\nit: int list = [1; 3]"
    },
    {
     "title": "Each element gives several elements: collect",
     "id": "lib-collect",
     "fn": "List.collect f xs",
     "for": "Map with a function that returns a list, then join the results.",
     "words": "collect flatmap concat flatten",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "List.collect (fun n -> [n; 10 * n]) [1; 2; 3]",
     "sig": "",
     "out": "> List.collect (fun (name, days) -> List.map (fun d -> (d, name)) days) [(\"Ann\", [\"mo\"; \"tu\"]); (\"Bo\", [\"tu\"])]\nit: (string * string) list = [(\"mo\", \"Ann\"); (\"tu\", \"Ann\"); (\"tu\", \"Bo\")]"
    },
    {
     "title": "Use the index: mapi and indexed",
     "id": "lib-mapi",
     "fn": "List.mapi (fun i x -> e) xs",
     "for": "The function also gets the position, starting from 0.",
     "words": "index mapi indexed position nummer",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "List.mapi (fun i x -> i * x) [5; 6; 7]",
     "sig": "",
     "out": "> List.indexed [\"a\"; \"b\"; \"c\"]\nit: (int * string) list = [(0, \"a\"); (1, \"b\"); (2, \"c\")]\n\n> List.sum (List.mapi (fun i a -> a * pown 2 i) [1; 0; 1])\nit: int = 5"
    },
    {
     "title": "Group elements by a key",
     "id": "lib-groupby",
     "fn": "List.groupBy key xs",
     "for": "Gives a list of (key, the elements with that key).",
     "words": "group groupBy category grupper kategori",
     "note": [],
     "link": [],
     "see": "map-group cmp:hof-mapfilter",
     "code": "let sales = [(\"fruit\", 10); (\"bread\", 25); (\"fruit\", 5)]\n\nlet totals =\n  sales\n  |> List.groupBy fst\n  |> List.map (fun (kind, items) -> (kind, List.sumBy snd items))",
     "sig": "",
     "out": "> List.groupBy fst sales\nit: (string * (string * int) list) list =\n  [(\"fruit\", [(\"fruit\", 10); (\"fruit\", 5)]); (\"bread\", [(\"bread\", 25)])]\n\n> totals\nit: (string * int) list = [(\"fruit\", 15); (\"bread\", 25)]"
    },
    {
     "title": "Count how often each element occurs",
     "id": "lib-countby",
     "fn": "List.countBy id xs",
     "for": "Gives a list of (element, count).",
     "words": "count frequency occurrences countBy hyppighed antal histogram most common",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "let counts = List.countBy id [\"mo\"; \"tu\"; \"tu\"; \"th\"]\nlet mostCommon xs = fst (List.maxBy snd (List.countBy id xs))",
     "sig": "mostCommon : 'a list -> 'a when 'a: equality",
     "out": "> counts\nit: (string * int) list = [(\"mo\", 1); (\"tu\", 2); (\"th\", 1)]\n\n> mostCommon [\"mo\"; \"tu\"; \"tu\"; \"th\"]\nit: string = \"tu\""
    },
    {
     "title": "Element with the largest value: maxBy",
     "id": "lib-maxby",
     "fn": "List.maxBy f xs        List.sumBy f xs",
     "for": "Gives the element itself, not the value of f.",
     "words": "maxBy minBy sumBy largest best største bedste",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "let people = [(\"Bo\", 25); (\"Ann\", 21)]",
     "sig": "",
     "out": "> List.maxBy snd people\nit: string * int = (\"Bo\", 25)\n\n> List.minBy snd people\nit: string * int = (\"Ann\", 21)\n\n> List.sumBy snd people\nit: int = 46"
    },
    {
     "title": "Work on two lists: map2, zip and forall2",
     "id": "lib-map2",
     "fn": "List.map2 f xs ys",
     "for": "Combine element number i of one list with element number i of the other. The lengths must be equal.",
     "words": "map2 zip two lists fold2 forall2 pairwise to lister",
     "note": [],
     "link": [],
     "see": "cmp:hof-mapfilter",
     "code": "List.map2 (fun x y -> x * y) [1; 2; 3] [10; 20; 30]",
     "sig": "",
     "out": "> List.zip [1; 2] [\"a\"; \"b\"]\nit: (int * string) list = [(1, \"a\"); (2, \"b\")]\n\n> List.unzip [(1, \"a\"); (2, \"b\")]\nit: int list * string list = ([1; 2], [\"a\"; \"b\"])\n\n> List.forall2 (fun x y -> x <= y) [1; 2] [1; 5]\nit: bool = true\n\n> List.fold2 (fun acc x y -> acc + x * y) 0 [1; 2; 3] [4; 5; 6]\nit: int = 32"
    }
   ]
  },
  {
   "title": "fold and foldBack",
   "part": "Lists",
   "items": [
    {
     "title": "How fold works",
     "id": "fold-idea",
     "fn": "List.fold f start xs        List.foldBack f xs start",
     "for": "fold goes from the left, and f gets (accumulator, element). foldBack goes from the right, and f gets (element, accumulator).",
     "words": "fold foldBack accumulator order arguments rækkefølge reduce",
     "note": [
      "fold f e [a; b; c] = f (f (f e a) b) c. It is tail-recursive.",
      "foldBack f [a; b; c] e = f a (f b (f c e)). Use it with :: to keep the order."
     ],
     "link": [],
     "see": "cmp:hof-fold",
     "code": "let rec fold f acc xs =              // how List.fold is written\n  match xs with\n  | []      -> acc\n  | x::tail -> fold f (f acc x) tail\n\nlet rec foldBack f xs e =            // how List.foldBack is written\n  match xs with\n  | []      -> e\n  | x::tail -> f x (foldBack f tail e)",
     "sig": "fold : ('a -> 'b -> 'a) -> 'a -> 'b list -> 'a\nfoldBack : ('a -> 'b -> 'b) -> 'a list -> 'b -> 'b",
     "out": "> List.fold (fun acc x -> acc - x) 0 [1; 2; 3]\nit: int = -6\n\n> List.foldBack (fun x acc -> x - acc) [1; 2; 3] 0\nit: int = 2\n\n> List.fold (fun s x -> \"(\" + s + \"+\" + x + \")\") \"0\" [\"a\"; \"b\"; \"c\"]\nit: string = \"(((0+a)+b)+c)\"\n\n> List.foldBack (fun x s -> \"(\" + x + \"+\" + s + \")\") [\"a\"; \"b\"; \"c\"] \"0\"\nit: string = \"(a+(b+(c+0)))\""
    },
    {
     "title": "List functions written with fold",
     "id": "fold-list",
     "fn": "",
     "for": "Used when a task says \"only List.fold\" or \"without recursion\".",
     "words": "fold length reverse map filter max exists append without recursion uden rekursion",
     "note": [],
     "link": [],
     "see": "cmp:hof-fold",
     "code": "let length xs   = List.fold (fun n _ -> n + 1) 0 xs\nlet rev xs      = List.fold (fun acc x -> x::acc) [] xs\nlet exists p xs = List.fold (fun b x -> b || p x) false xs\nlet forall p xs = List.fold (fun b x -> b && p x) true xs\nlet count y xs  = List.fold (fun n x -> if x = y then n + 1 else n) 0 xs\n\nlet map f xs    = List.foldBack (fun x acc -> f x :: acc) xs []\nlet filter p xs = List.foldBack (fun x acc -> if p x then x::acc else acc) xs []\nlet append xs ys = List.foldBack (fun x acc -> x::acc) xs ys\nlet concat xss  = List.foldBack (fun xs acc -> xs @ acc) xss []",
     "sig": "length : 'a list -> int\nrev : 'a list -> 'a list\nexists : ('a -> bool) -> 'a list -> bool\nforall : ('a -> bool) -> 'a list -> bool\ncount : 'a -> 'a list -> int when 'a: equality\nmap : ('a -> 'b) -> 'a list -> 'b list\nfilter : ('a -> bool) -> 'a list -> 'a list\nappend : 'a list -> 'a list -> 'a list\nconcat : 'a list list -> 'a list",
     "out": "> (length [5; 6], rev [1; 2; 3], count 2 [2; 1; 2])\nit: int * int list * int = (2, [3; 2; 1], 2)\n\n> (exists (fun x -> x > 2) [1; 3], forall (fun x -> x > 2) [1; 3])\nit: bool * bool = (true, false)\n\n> (map (fun x -> x * x) [1; 2; 3], filter (fun x -> x <> 2) [1; 2; 3])\nit: int list * int list = ([1; 4; 9], [1; 3])\n\n> (append [1; 2] [3], concat [[1]; []; [2; 3]])\nit: int list * int list = ([1; 2; 3], [1; 2; 3])"
    },
    {
     "title": "Fold with a pair as accumulator",
     "id": "fold-tuple",
     "fn": "",
     "for": "Calculate several things in one pass through the list.",
     "words": "fold tuple pair average minimum maximum several flere resultater gennemsnit",
     "note": [],
     "link": [],
     "see": "cmp:hof-fold",
     "code": "let sumAndCount xs =\n  List.fold (fun (s, n) x -> (s + x, n + 1)) (0, 0) xs\n\nlet average xs =\n  let (s, n) = sumAndCount xs\n  float s / float n\n\nlet minMax xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | x::tail -> List.fold (fun (lo, hi) y -> (min lo y, max hi y)) (x, x) tail",
     "sig": "sumAndCount : int list -> int * int\naverage : int list -> float\nminMax : 'a list -> 'a * 'a when 'a: comparison",
     "out": "> sumAndCount [4; 1; 3]\nit: int * int = (8, 3)\n\n> average [4; 1; 3]\nit: float = 2.666666667\n\n> minMax [4; 1; 3]\nit: int * int = (1, 4)"
    },
    {
     "title": "Fold over a list of pairs",
     "id": "fold-pairs",
     "fn": "",
     "for": "Take the pair apart in the function's pattern.",
     "words": "fold pairs total order lines pris antal",
     "note": [],
     "link": [],
     "see": "exam-dec26-2 cmp:hof-fold",
     "code": "let order = [(\"milk\", 2, 10); (\"bread\", 1, 25)]\n\nlet total items = List.fold (fun acc (_, n, price) -> acc + n * price) 0 items\nlet priceOf name items =\n  List.fold (fun acc (item, _, price) -> if item = name then Some price else acc) None items",
     "sig": "total : ('a * int * int) list -> int\npriceOf : 'a -> ('a * 'b * 'c) list -> 'c option when 'a: equality",
     "out": "> total order\nit: int = 45\n\n> priceOf \"bread\" order\nit: int option = Some 25"
    },
    {
     "title": "All the steps of a fold: scan",
     "id": "fold-scan",
     "fn": "List.scan f start xs",
     "for": "Running totals. The result also contains the start value.",
     "words": "scan running total balance cumulative løbende saldo mapFold",
     "note": [],
     "link": [],
     "see": "cmp:hof-fold",
     "code": "let balances start changes = List.scan (+) start changes\n\n// written with recursion\nlet rec running acc xs =\n  match xs with\n  | []      -> [acc]\n  | x::tail -> acc :: running (acc + x) tail",
     "sig": "balances : int -> int list -> int list\nrunning : int -> int list -> int list",
     "out": "> balances 100 [-30; 50; -20]\nit: int list = [100; 70; 120; 100]\n\n> running 100 [-30; 50; -20]\nit: int list = [100; 70; 120; 100]\n\n> List.reduce (fun a b -> a * b) [2; 3; 4]\nit: int = 24"
    },
    {
     "title": "Combine a list of functions",
     "id": "fold-functions",
     "fn": "",
     "for": "Functions are values, so a list of them can be folded or mapped.",
     "words": "function list compose higher order pipeline funktioner",
     "note": [],
     "link": [],
     "see": "cmp:hof-fold",
     "code": "let applyAll fs x = List.fold (fun acc f -> f acc) x fs\nlet composeAll fs = List.foldBack (<<) fs id\nlet results fs x = List.map (fun f -> f x) fs\n\nlet fs = [(fun x -> x + 1); (fun x -> x * 2)]",
     "sig": "applyAll : ('a -> 'a) list -> 'a -> 'a\ncomposeAll : ('a -> 'a) list -> ('a -> 'a)\nresults : ('a -> 'b) list -> 'a -> 'b list\nfs : (int -> int) list",
     "out": "> applyAll fs 5\nit: int = 12\n\n> composeAll fs 5\nit: int = 11\n\n> results fs 5\nit: int list = [6; 10]"
    }
   ]
  },
  {
   "title": "Declare your own types",
   "part": "Data types",
   "items": [
    {
     "title": "Type abbreviation, tuple and record",
     "id": "type-record",
     "fn": "type R = { a: int; b: string }",
     "for": "An abbreviation is another name for a type. A record is a tuple where the parts have names.",
     "words": "record tuple abbreviation alias field fields post felt copy with",
     "note": [
      "{ p with age = 22 } makes a new record. The old one does not change."
     ],
     "link": [],
     "see": "cmp:typ-unions",
     "code": "type Route = (string * int) list                 // abbreviation\ntype Person = { name: string; age: int }         // record\n\nlet ann = { name = \"Ann\"; age = 21 }\nlet older p = { p with age = p.age + 1 }\nlet describe { name = n; age = a } = sprintf \"%s (%d)\" n a\n\nlet (x, y) = (3, \"abc\")                          // take a tuple apart\nlet first (a, _, _) = a",
     "sig": "older : Person -> Person\ndescribe : Person -> string\nfirst : 'a * 'b * 'c -> 'a",
     "out": "> ann.name\nit: string = \"Ann\"\n\n> older ann\nit: Person = { name = \"Ann\"\n                   age = 22 }\n\n> describe ann\nit: string = \"Ann (21)\"\n\n> (x, y, fst (1, 2), snd (1, 2), first (7, 8, 9))\nit: int * string * int * int * int = (3, \"abc\", 1, 2, 7)"
    },
    {
     "title": "Different kinds of values in one type",
     "id": "type-shape",
     "fn": "type T = | A of t1 | B of t2 * t3",
     "for": "A tagged value (algebraic data type). The functions on it have one case for each constructor.",
     "words": "discriminated union algebraic data type shape constructor tagged datatype figur",
     "note": [],
     "link": [],
     "see": "cmp:typ-unions",
     "code": "type Shape =\n  | Circle of float\n  | Square of float\n  | Triangle of float * float * float\n\nlet area shape =\n  match shape with\n  | Circle r -> System.Math.PI * r * r\n  | Square a -> a * a\n  | Triangle(a, b, c) ->\n      let s = (a + b + c) / 2.0\n      sqrt (s * (s - a) * (s - b) * (s - c))\n\nlet isLegal shape =\n  match shape with\n  | Circle r | Square r -> r > 0.0\n  | Triangle(a, b, c)   -> a < b + c && b < a + c && c < a + b",
     "sig": "area : Shape -> float\nisLegal : Shape -> bool",
     "out": "> area (Triangle(3.0, 4.0, 5.0))\nit: float = 6.0\n\n> isLegal (Triangle(1.0, 1.0, 5.0))\nit: bool = false"
    },
    {
     "title": "A fixed set of values",
     "id": "type-enum",
     "fn": "",
     "for": "Constructors without data, compared in the order they are written.",
     "words": "enum enumeration weekday month cards ugedag kort suit order",
     "note": [],
     "link": [],
     "see": "cmp:typ-unions",
     "code": "type Suit = Clubs | Diamonds | Hearts | Spades\ntype Card = { suit: Suit; value: int }\n\nlet next s =\n  match s with\n  | Clubs    -> Diamonds\n  | Diamonds -> Hearts\n  | Hearts   -> Spades\n  | Spades   -> Clubs",
     "sig": "next : Suit -> Suit",
     "out": "> Hearts > Clubs\nit: bool = true\n\n> next Spades\nit: Suit = Clubs\n\n> List.sort [Spades; Clubs; Hearts]\nit: Suit list = [Clubs; Hearts; Spades]"
    },
    {
     "title": "A type with one constructor",
     "id": "type-single",
     "fn": "",
     "for": "Keeps two kinds of numbers apart, so they cannot be mixed by mistake.",
     "words": "wrapper single case unit money enhed currency",
     "note": [],
     "link": [],
     "see": "cmp:typ-unions",
     "code": "type Money = Money of int\n\nlet add (Money a) (Money b) = Money (a + b)\nlet times n (Money a) = Money (n * a)\nlet total ms = List.fold add (Money 0) ms",
     "sig": "add : Money -> Money -> Money\ntimes : int -> Money -> Money\ntotal : Money list -> Money",
     "out": "> total [Money 5; times 3 (Money 10)]\nit: Money = Money 35"
    },
    {
     "title": "Polymorphic types",
     "id": "type-poly",
     "fn": "type T<'a> = ...",
     "for": "A type that works for any element type. Lists and options are examples.",
     "words": "polymorphic generic type variable generisk mylist own list egen liste",
     "note": [],
     "link": [],
     "see": "cmp:typ-unions",
     "code": "type MyList<'a> =\n  | Empty\n  | Cons of 'a * MyList<'a>\n\nlet rec map f xs =\n  match xs with\n  | Empty          -> Empty\n  | Cons(x, tail)  -> Cons(f x, map f tail)\n\nlet rec toList xs =\n  match xs with\n  | Empty         -> []\n  | Cons(x, tail) -> x :: toList tail\n\ntype Either<'a, 'b> =\n  | Left of 'a\n  | Right of 'b\n\nlet lefts xs = List.choose (function Left a -> Some a | Right _ -> None) xs",
     "sig": "map : ('a -> 'b) -> MyList<'a> -> MyList<'b>\ntoList : MyList<'a> -> 'a list\nlefts : Either<'a,'b> list -> 'a list",
     "out": "> toList (map (fun x -> x + 1) (Cons(1, Cons(2, Empty))))\nit: int list = [2; 3]\n\n> lefts [Left 1; Right \"a\"; Left 2]\nit: int list = [1; 2]"
    },
    {
     "title": "Types that refer to each other",
     "id": "type-mutual",
     "fn": "type A = ... and B = ...        let rec f ... and g ...",
     "for": "Connect the types with `and`, and the functions with `and` too.",
     "words": "mutual recursion and file system directory filsystem mappe gensidig",
     "note": [],
     "link": [],
     "see": "cmp:typ-unions",
     "code": "type FileSys = Element list\nand Element =\n  | File of string * int            // name and size\n  | Dir of string * FileSys\n\nlet rec sizeSys fs =\n  match fs with\n  | []      -> 0\n  | e::rest -> sizeElement e + sizeSys rest\nand sizeElement e =\n  match e with\n  | File(_, n) -> n\n  | Dir(_, fs) -> sizeSys fs\n\n// the full path of every file\nlet rec pathsSys fs = List.collect pathsElement fs\nand pathsElement e =\n  match e with\n  | File(name, _) -> [name]\n  | Dir(name, fs) -> List.map (fun p -> name + \"/\" + p) (pathsSys fs)\n\nlet disk = [Dir(\"d1\", [File(\"a\", 10); Dir(\"d2\", [File(\"b\", 5)])]); File(\"c\", 1)]",
     "sig": "sizeSys : Element list -> int\nsizeElement : Element -> int\npathsSys : Element list -> string list\npathsElement : Element -> string list",
     "out": "> sizeSys disk\nit: int = 16\n\n> pathsSys disk\nit: string list = [\"d1/a\"; \"d1/d2/b\"; \"c\"]"
    }
   ]
  },
  {
   "title": "Model a situation",
   "part": "Data types",
   "items": [
    {
     "title": "Shop: register, purchase and bill",
     "id": "model-shop",
     "fn": "",
     "for": "Look things up in a register, stop when something is missing, and calculate a total.",
     "words": "shop register cash article purchase bill kasse butik vare køb regning price",
     "note": [],
     "link": [],
     "see": "cmp:typ-design",
     "code": "type Register = (string * (string * int)) list      // code, (name, price)\ntype Purchase = (int * string) list                 // number of items, code\n\nlet rec findArticle code reg =\n  match reg with\n  | []                          -> failwith (code + \" is an unknown code\")\n  | (c, art)::_ when c = code   -> art\n  | _::rest                     -> findArticle code rest\n\n// the lines of the bill, and the total\nlet rec makeBill reg purchase =\n  match purchase with\n  | []              -> ([], 0)\n  | (n, code)::rest ->\n      let (name, price) = findArticle code reg\n      let (lines, total) = makeBill reg rest\n      ((n, name, n * price)::lines, n * price + total)\n\nlet reg = [(\"a1\", (\"cheese\", 25)); (\"a2\", (\"herring\", 4))]",
     "sig": "findArticle : string -> (string * 'a) list -> 'a\nmakeBill : (string * ('a * int)) list -> (int * string) list -> (int * 'a * int) list * int",
     "out": "> makeBill reg [(3, \"a2\"); (1, \"a1\")]\nit: (int * string * int) list * int =\n  ([(3, \"herring\", 12); (1, \"cheese\", 25)], 37)\n\n> makeBill reg [(3, \"a9\")]\nSystem.Exception: a9 is an unknown code"
    },
    {
     "title": "Travel plan: part of a route",
     "id": "model-route",
     "fn": "",
     "for": "Skip to a start point, then add up until the end point. The two helper functions report different errors.",
     "words": "route train station price travel rute tog rejse from to error",
     "note": [],
     "link": [],
     "see": "exam-dec25-1 cmp:typ-design",
     "code": "type Route = (string * int) list                    // station, minutes to the next one\n\nlet travelTime from dest route =\n  let rec untilDest rest =\n    match rest with\n    | []                      -> failwith \"Invalid end\"\n    | (s, _)::_ when s = dest -> 0\n    | (_, m)::tail            -> m + untilDest tail\n  let rec skipToStart rest =\n    match rest with\n    | []                      -> failwith \"Invalid start\"\n    | (s, m)::tail when s = from -> m + untilDest tail\n    | _::tail                 -> skipToStart tail\n  skipToStart route\n\nlet route = [(\"A\", 4); (\"B\", 7); (\"C\", 5); (\"D\", 0)]",
     "sig": "travelTime : 'a -> 'a -> ('a * int) list -> int when 'a: equality",
     "out": "> travelTime \"B\" \"D\" route\nit: int = 12\n\n> travelTime \"X\" \"D\" route\nSystem.Exception: Invalid start\n\n> travelTime \"C\" \"A\" route\nSystem.Exception: Invalid end"
    },
    {
     "title": "Luggage: turn a catalogue around",
     "id": "model-luggage",
     "fn": "",
     "for": "From \"each bag has a list of airports\" to \"each airport has a list of bags\". The same idea turns any one-to-many list around.",
     "words": "luggage airport catalogue invert reverse bagage lufthavn kuffert extend insert",
     "note": [],
     "link": [],
     "see": "map-invert cmp:typ-design",
     "code": "type LuggageCatalogue = (string * string list) list     // bag, airports\ntype ArrivalCatalogue = (string * string list) list     // airport, bags\n\nlet rec insert bag airport ac =\n  match ac with\n  | []                               -> [(airport, [bag])]\n  | (a, bags)::rest when a = airport -> (a, bag::bags)::rest\n  | pair::rest                       -> pair :: insert bag airport rest\n\nlet extend (bag, airports) ac =\n  List.fold (fun acc a -> insert bag a acc) ac airports\n\nlet toArrival lc = List.foldBack extend lc []",
     "sig": "insert : 'a -> 'b -> ('b * 'a list) list -> ('b * 'a list) list when 'b: equality\nextend : 'a * 'b list -> ('b * 'a list) list -> ('b * 'a list) list when 'b: equality\ntoArrival : ('a * 'b list) list -> ('b * 'a list) list when 'b: equality",
     "out": "> toArrival [(\"bag1\", [\"ATL\"; \"BRU\"]); (\"bag2\", [\"ATL\"; \"JFK\"])]\nit: (string * string list) list =\n  [(\"ATL\", [\"bag1\"; \"bag2\"]); (\"JFK\", [\"bag2\"]); (\"BRU\", [\"bag1\"])]"
    },
    {
     "title": "Seats or rooms: find free and double bookings",
     "id": "model-booking",
     "fn": "",
     "for": "Compare intervals. Two bookings overlap when each one starts before the other one ends.",
     "words": "booking reservation overlap interval room seat free ledig sæde lokale tid",
     "note": [],
     "link": [],
     "see": "cmp:typ-design",
     "code": "type Booking = { room: string; start: int; stop: int }\n\nlet overlap b1 b2 =\n  b1.room = b2.room && b1.start < b2.stop && b2.start < b1.stop\n\nlet rec conflicts bs =\n  match bs with\n  | []      -> []\n  | b::rest -> List.map (fun c -> (b, c)) (List.filter (overlap b) rest) @ conflicts rest\n\nlet tryBook b bs = if List.exists (overlap b) bs then None else Some (b::bs)",
     "sig": "overlap : Booking -> Booking -> bool\nconflicts : Booking list -> (Booking * Booking) list\ntryBook : Booking -> Booking list -> Booking list option",
     "out": "> overlap { room = \"A\"; start = 8; stop = 10 } { room = \"A\"; start = 9; stop = 11 }\nit: bool = true\n\n> tryBook { room = \"A\"; start = 10; stop = 12 } [{ room = \"A\"; start = 8; stop = 10 }]\nit: Booking list option = Some [{ room = \"A\"\n                                      start = 10\n                                      stop = 12 }; { room = \"A\"\n                                                     start = 8\n                                                     stop = 10 }]"
    },
    {
     "title": "Vending machine: state and events",
     "id": "model-state",
     "fn": "",
     "for": "A function from a state and an event to a new state, folded over a list of events.",
     "words": "state machine event automaton tilstand maskine simulation transition",
     "note": [],
     "link": [],
     "see": "cmp:typ-design",
     "code": "type State = { inserted: int; sold: int }\ntype Event =\n  | Coin of int\n  | Buy of int          // the price\n  | Cancel\n\nlet step state event =\n  match event with\n  | Coin c                         -> { state with inserted = state.inserted + c }\n  | Buy p when state.inserted >= p -> { inserted = state.inserted - p; sold = state.sold + 1 }\n  | Buy _                          -> state\n  | Cancel                         -> { state with inserted = 0 }\n\nlet run events = List.fold step { inserted = 0; sold = 0 } events",
     "sig": "step : State -> Event -> State\nrun : Event list -> State",
     "out": "> run [Coin 10; Buy 15; Coin 10; Buy 15]\nit: State = { inserted = 5\n                  sold = 1 }"
    },
    {
     "title": "Fractions as pairs",
     "id": "model-fraction",
     "fn": "",
     "for": "Add, multiply and shorten fractions (a, b).",
     "words": "fraction rational brøk forkort shorten numerator denominator",
     "note": [],
     "link": [],
     "see": "mod-rational exam-dec25-5 cmp:typ-design",
     "code": "let rec gcd a b = if b = 0 then a else gcd b (a % b)\n\nlet shorten (a, b) =\n  let g = gcd a b\n  (a / g, b / g)\nlet add (a, b) (c, d) = shorten (a * d + c * b, b * d)\nlet mul (a, b) (c, d) = shorten (a * c, b * d)\nlet less (a, b) (c, d) = a * d < c * b",
     "sig": "gcd : int -> int -> int\nshorten : int * int -> int * int\nadd : int * int -> int * int -> int * int\nmul : int * int -> int * int -> int * int\nless : int * int -> int * int -> bool",
     "out": "> add (1, 3) (2, 5)\nit: int * int = (11, 15)\n\n> mul (2, 3) (3, 4)\nit: int * int = (1, 2)\n\n> less (1, 3) (2, 5)\nit: bool = true"
    },
    {
     "title": "Polynomials as lists of coefficients",
     "id": "model-poly",
     "fn": "",
     "for": "[a0; a1; a2] stands for a0 + a1 x + a2 x^2.",
     "words": "polynomial polynomium coefficients koefficienter horner evaluate",
     "note": [],
     "link": [],
     "see": "mod-poly cmp:typ-design",
     "code": "let mulC c p = List.map (fun a -> c * a) p\nlet mulX p = 0::p\n\nlet rec add p q =\n  match (p, q) with\n  | ([], _)        -> q\n  | (_, [])        -> p\n  | (a::pt, b::qt) -> (a + b) :: add pt qt\n\nlet rec mul p q =\n  match p with\n  | []    -> []\n  | a::pt -> add (mulC a q) (mulX (mul pt q))\n\nlet eval x p = List.foldBack (fun a acc -> a + x * acc) p 0       // Horner\nlet derive p =\n  match p with\n  | []    -> []\n  | _::pt -> List.mapi (fun i a -> (i + 1) * a) pt",
     "sig": "mulC : int -> int list -> int list\nmulX : int list -> int list\nadd : int list -> int list -> int list\nmul : int list -> int list -> int list\neval : int -> int list -> int\nderive : int list -> int list",
     "out": "> add [1; 2] [3; 0; 5]\nit: int list = [4; 2; 5]\n\n> mul [1; 1] [1; 1]\nit: int list = [1; 2; 1]\n\n> eval 2 [1; 2; 3]\nit: int = 17\n\n> derive [1; 2; 3]\nit: int list = [2; 6]"
    }
   ]
  },
  {
   "title": "Set",
   "part": "Sets and maps",
   "items": [
    {
     "title": "The most used Set functions",
     "id": "set-overview",
     "fn": "",
     "for": "A set has no order and no duplicates. All functions return a new set.",
     "words": "set mængde union intersect difference foreningsmængde fællesmængde subset",
     "note": [],
     "link": [],
     "see": "cmp:col-set",
     "code": "let a = Set.ofList [3; 1; 2; 3]\nlet b = set [2; 3; 4]",
     "sig": "",
     "out": "> a\nit: Set<int> = set [1; 2; 3]\n\n> (Set.add 9 a, Set.remove 1 a, Set.contains 2 a, Set.count a)\nit: Set<int> * Set<int> * bool * int =\n  (set [1; 2; 3; 9], set [2; 3], true, 3)\n\n> (Set.union a b, Set.intersect a b, Set.difference a b)\nit: Set<int> * Set<int> * Set<int> =\n  (set [1; 2; 3; 4], set [2; 3], set [1])\n\n> (a + b, a - b)\nit: Set<int> * Set<int> = (set [1; 2; 3; 4], set [1])\n\n> (Set.isSubset (set [1; 2]) a, Set.isEmpty a, Set.minElement a)\nit: bool * bool * int = (true, false, 1)\n\n> (Set.map (fun x -> x % 2) a, Set.filter (fun x -> x > 1) a)\nit: Set<int> * Set<int> = (set [0; 1], set [2; 3])\n\n> (Set.toList a, Set.fold (+) 0 a)\nit: int list * int = ([1; 2; 3], 6)\n\n> Set.unionMany [set [1]; set [2; 3]; set [3]]\nit: Set<int> = set [1; 2; 3]"
    },
    {
     "title": "Collect elements into a set",
     "id": "set-collect",
     "fn": "",
     "for": "Find all the different values in a list or a structure, with fold or a recursive function.",
     "words": "collect set fold distinct variables names samle",
     "note": [],
     "link": [],
     "see": "cmp:col-set",
     "code": "let allDays availability =\n  List.fold (fun acc days -> Set.union acc (Set.ofList days)) Set.empty availability\n\n// the days that everybody can\nlet commonDays availability =\n  match availability with\n  | []         -> Set.empty\n  | days::rest -> List.fold (fun acc ds -> Set.intersect acc (Set.ofList ds)) (Set.ofList days) rest",
     "sig": "allDays : 'a list list -> Set<'a> when 'a: comparison\ncommonDays : 'a list list -> Set<'a> when 'a: comparison",
     "out": "> allDays [[\"mo\"; \"tu\"]; [\"tu\"; \"we\"]]\nit: Set<string> = set [\"mo\"; \"tu\"; \"we\"]\n\n> commonDays [[\"mo\"; \"tu\"]; [\"tu\"; \"we\"]]\nit: Set<string> = set [\"tu\"]"
    },
    {
     "title": "Relations as sets of pairs",
     "id": "set-relation",
     "fn": "",
     "for": "The elements related to x, the composition of two relations, and the transitive closure.",
     "words": "relation pairs transitive closure composition relationer par",
     "note": [],
     "link": [],
     "see": "cmp:col-set",
     "code": "let image x r = Set.map snd (Set.filter (fun (a, _) -> a = x) r)\n\nlet compose r s =\n  Set.fold (fun acc (a, b) -> Set.union acc (Set.map (fun c -> (a, c)) (image b s))) Set.empty r\n\nlet rec closure r =                 // repeat until nothing new is added\n  let r2 = Set.union r (compose r r)\n  if r2 = r then r else closure r2",
     "sig": "image : 'a -> Set<'a * 'b> -> Set<'b> when 'a: comparison and 'b: comparison\ncompose : Set<'a * 'b> -> Set<'b * 'c> -> Set<'a * 'c> when 'a: comparison and 'b: comparison and 'c: comparison\nclosure : Set<'a * 'a> -> Set<'a * 'a> when 'a: comparison",
     "out": "> image 1 (set [(1, 2); (1, 3); (2, 4)])\nit: Set<int> = set [2; 3]\n\n> closure (set [(1, 2); (2, 3); (3, 4)])\nit: Set<int * int> = set [(1, 2); (1, 3); (1, 4); (2, 3); (2, 4); (3, 4)]"
    },
    {
     "title": "Power set of a set",
     "id": "set-powerset",
     "fn": "",
     "for": "All subsets, as a set of sets.",
     "words": "powerset subsets delmængder potensmængde",
     "note": [],
     "link": [],
     "see": "cmp:col-set",
     "code": "let powerset s =\n  Set.fold (fun acc x -> Set.union acc (Set.map (Set.add x) acc)) (set [Set.empty]) s",
     "sig": "powerset : Set<'a> -> Set<Set<'a>> when 'a: comparison",
     "out": "> powerset (set [1; 2; 3])\nit: Set<Set<int>> =\n  set\n    [set []; set [1]; set [1; 2]; set [1; 2; 3]; set [1; 3]; set [2];\n     set [2; 3]; set [3]]"
    }
   ]
  },
  {
   "title": "Map",
   "part": "Sets and maps",
   "items": [
    {
     "title": "The most used Map functions",
     "id": "map-overview",
     "fn": "",
     "for": "A map connects each key with one value. All functions return a new map.",
     "words": "map key value dictionary nøgle værdi lookup opslag tabel",
     "note": [
      "Map.find fails when the key is missing. Map.tryFind gives an option."
     ],
     "link": [],
     "see": "cmp:col-map",
     "code": "let m = Map.ofList [(\"x\", 3); (\"y\", 5)]",
     "sig": "",
     "out": "> m\nit: Map<string,int> = map [(\"x\", 3); (\"y\", 5)]\n\n> (Map.find \"x\" m, Map.tryFind \"z\" m, Map.containsKey \"y\" m)\nit: int * int option * bool = (3, None, true)\n\n> Map.add \"z\" 7 m\nit: Map<string,int> = map [(\"x\", 3); (\"y\", 5); (\"z\", 7)]\n\n> Map.add \"x\" 100 m\nit: Map<string,int> = map [(\"x\", 100); (\"y\", 5)]\n\n> Map.remove \"x\" m\nit: Map<string,int> = map [(\"y\", 5)]\n\n> (Map.toList m, Map.keys m |> List.ofSeq, Map.values m |> List.ofSeq)\nit: (string * int) list * string list * int list =\n  ([(\"x\", 3); (\"y\", 5)], [\"x\"; \"y\"], [3; 5])\n\n> (Map.count m, Map.isEmpty Map.empty<string, int>)\nit: int * bool = (2, true)\n\n> Map.map (fun key v -> v * 10) m\nit: Map<string,int> = map [(\"x\", 30); (\"y\", 50)]\n\n> Map.filter (fun key v -> v > 3) m\nit: Map<string,int> = map [(\"y\", 5)]\n\n> Map.exists (fun key v -> v > 4) m\nit: bool = true\n\n> Map.fold (fun acc key v -> acc + v) 0 m\nit: int = 8\n\n> Map.foldBack (fun key v acc -> key::acc) m []\nit: string list = [\"x\"; \"y\"]\n\n> Map.find \"z\" m\nSystem.Collections.Generic.KeyNotFoundException: The given key was not present in the dictionary."
    },
    {
     "title": "Add to the value of a key",
     "id": "map-update",
     "fn": "",
     "for": "Change the value if the key is there, and insert a start value if it is not. This is the pattern in most map tasks.",
     "words": "update insert tryFind add count opdater tæl indsæt frequency histogram",
     "note": [],
     "link": [],
     "see": "map-group exam-dec25-3 cmp:col-map",
     "code": "let addTo key n m =\n  match Map.tryFind key m with\n  | Some old -> Map.add key (old + n) m\n  | None     -> Map.add key n m\n\nlet count xs = List.fold (fun m x -> addTo x 1 m) Map.empty xs",
     "sig": "addTo : 'a -> int -> Map<'a,int> -> Map<'a,int> when 'a: comparison\ncount : 'a list -> Map<'a,int> when 'a: comparison",
     "out": "> addTo \"a\" 5 (Map.ofList [(\"a\", 1)])\nit: Map<string,int> = map [(\"a\", 6)]\n\n> count [\"mo\"; \"tu\"; \"tu\"]\nit: Map<string,int> = map [(\"mo\", 1); (\"tu\", 2)]"
    },
    {
     "title": "Collect values for each key",
     "id": "map-group",
     "fn": "",
     "for": "From a list of (key, value) to a map from each key to a list of values.",
     "words": "group multimap list of values samle grupper pr. nøgle",
     "note": [],
     "link": [],
     "see": "cmp:col-map",
     "code": "let insert (key, v) m =\n  let old = Option.defaultValue [] (Map.tryFind key m)\n  Map.add key (v::old) m\n\nlet group pairs = List.foldBack insert pairs Map.empty\n\n// with recursion instead of foldBack\nlet rec group2 pairs =\n  match pairs with\n  | []      -> Map.empty\n  | p::rest -> insert p (group2 rest)",
     "sig": "insert : 'a * 'b -> Map<'a,'b list> -> Map<'a,'b list> when 'a: comparison\ngroup : ('a * 'b) list -> Map<'a,'b list> when 'a: comparison\ngroup2 : ('a * 'b) list -> Map<'a,'b list> when 'a: comparison",
     "out": "> group [(\"ATL\", \"bag1\"); (\"BRU\", \"bag1\"); (\"ATL\", \"bag2\")]\nit: Map<string,string list> =\n  map [(\"ATL\", [\"bag1\"; \"bag2\"]); (\"BRU\", [\"bag1\"])]"
    },
    {
     "title": "Turn a map around",
     "id": "map-invert",
     "fn": "",
     "for": "From key to value, to value to keys. Two keys can have the same value, so the result has sets.",
     "words": "invert reverse map omvendt vend values keys",
     "note": [],
     "link": [],
     "see": "cmp:col-map",
     "code": "let invert m =\n  Map.fold (fun acc key v ->\n              let old = Option.defaultValue Set.empty (Map.tryFind v acc)\n              Map.add v (Set.add key old) acc)\n           Map.empty m",
     "sig": "invert : Map<'a,'b> -> Map<'b,Set<'a>> when 'a: comparison and 'b: comparison",
     "out": "> invert (Map.ofList [(\"Ann\", \"DK\"); (\"Bo\", \"SE\"); (\"Cy\", \"DK\")])\nit: Map<string,Set<string>> =\n  map [(\"DK\", set [\"Ann\"; \"Cy\"]); (\"SE\", set [\"Bo\"])]"
    },
    {
     "title": "Combine two maps",
     "id": "map-merge",
     "fn": "",
     "for": "Add the values when a key is in both.",
     "words": "merge union two maps combine kombiner læg sammen",
     "note": [],
     "link": [],
     "see": "cmp:col-map",
     "code": "let merge m1 m2 =\n  Map.fold (fun acc key v ->\n              match Map.tryFind key acc with\n              | Some old -> Map.add key (old + v) acc\n              | None     -> Map.add key v acc)\n           m1 m2",
     "sig": "merge : Map<'a,int> -> Map<'a,int> -> Map<'a,int> when 'a: comparison",
     "out": "> merge (Map.ofList [(\"a\", 1); (\"b\", 2)]) (Map.ofList [(\"b\", 10); (\"c\", 20)])\nit: Map<string,int> = map [(\"a\", 1); (\"b\", 12); (\"c\", 20)]"
    },
    {
     "title": "Key with the largest value",
     "id": "map-best",
     "fn": "",
     "for": "Go through the entries and keep the best one, or use the library.",
     "words": "maximum best key most common største hyppigst winner vinder",
     "note": [],
     "link": [],
     "see": "cmp:col-map",
     "code": "let best m =\n  match Map.toList m with\n  | []   -> None\n  | kvs  -> Some (List.maxBy snd kvs)",
     "sig": "best : Map<'a,'b> -> ('a * 'b) option when 'a: comparison and 'b: comparison",
     "out": "> best (Map.ofList [(\"mo\", 2); (\"tu\", 3); (\"we\", 1)])\nit: (string * int) option = Some (\"tu\", 3)"
    },
    {
     "title": "Multisets: elements with a count",
     "id": "map-multiset",
     "fn": "",
     "for": "A map from element to how many there are. No entry has the count 0.",
     "words": "multiset bag count multimængde inventory lager stock",
     "note": [],
     "link": [],
     "see": "cmp:col-map",
     "code": "type MSet<'a when 'a: comparison> = Map<'a, int>\n\nlet times x ms = Option.defaultValue 0 (Map.tryFind x ms)\nlet insert x ms = Map.add x (times x ms + 1) ms\nlet delete x ms =\n  match times x ms with\n  | 0 -> ms\n  | 1 -> Map.remove x ms                 // keep the invariant: no zeros\n  | n -> Map.add x (n - 1) ms\nlet ofList xs = List.fold (fun ms x -> insert x ms) Map.empty xs\nlet union ms1 ms2 = Map.fold (fun acc x n -> Map.add x (times x acc + n) acc) ms1 ms2\nlet isSub ms1 ms2 = Map.forall (fun x n -> n <= times x ms2) ms1",
     "sig": "times : 'a -> Map<'a,int> -> int when 'a: comparison\ninsert : 'a -> Map<'a,int> -> Map<'a,int> when 'a: comparison\ndelete : 'a -> Map<'a,int> -> Map<'a,int> when 'a: comparison\nofList : 'a list -> Map<'a,int> when 'a: comparison\nunion : Map<'a,int> -> Map<'a,int> -> Map<'a,int> when 'a: comparison\nisSub : Map<'a,int> -> Map<'a,int> -> bool when 'a: comparison",
     "out": "> ofList [1; 1; 2]\nit: Map<int,int> = map [(1, 2); (2, 1)]\n\n> delete 2 (ofList [1; 1; 2])\nit: Map<int,int> = map [(1, 2)]\n\n> isSub (ofList [1]) (ofList [1; 1; 2])\nit: bool = true"
    },
    {
     "title": "Graphs: find everything you can reach",
     "id": "map-graph",
     "fn": "",
     "for": "A map from each node to its neighbours. The visited set makes the search stop in cycles.",
     "words": "graph reachable path neighbours depth first search dfs bfs graf knude vej cycle",
     "note": [],
     "link": [],
     "see": "cmp:col-map",
     "code": "type Graph = Map<string, string list>\n\nlet neighbours g n = Option.defaultValue [] (Map.tryFind n g)\n\nlet reachable g start =\n  let rec visit seen todo =\n    match todo with\n    | []                                -> seen\n    | n::rest when Set.contains n seen  -> visit seen rest\n    | n::rest                           -> visit (Set.add n seen) (neighbours g n @ rest)\n  visit Set.empty [start]\n\n// all paths without repeated nodes\nlet paths g a b =\n  let rec go seen n =\n    if n = b then [[b]]\n    else\n      neighbours g n\n      |> List.filter (fun k -> not (Set.contains k seen))\n      |> List.collect (fun k -> List.map (fun p -> n::p) (go (Set.add k seen) k))\n  go (set [a]) a\n\nlet g = Map.ofList [(\"a\", [\"b\"; \"c\"]); (\"b\", [\"d\"]); (\"c\", [\"d\"]); (\"d\", [\"a\"]); (\"e\", [\"a\"])]",
     "sig": "neighbours : Map<'a,'b list> -> 'a -> 'b list when 'a: comparison\nreachable : Map<'a,'a list> -> 'a -> Set<'a> when 'a: comparison\npaths : Map<'a,'a list> -> 'a -> 'a -> 'a list list when 'a: comparison",
     "out": "> reachable g \"a\"\nit: Set<string> = set [\"a\"; \"b\"; \"c\"; \"d\"]\n\n> paths g \"a\" \"d\"\nit: string list list = [[\"a\"; \"b\"; \"d\"]; [\"a\"; \"c\"; \"d\"]]"
    }
   ]
  },
  {
   "title": "Binary trees",
   "part": "Trees and expressions",
   "items": [
    {
     "title": "Size, height and sum of a tree",
     "id": "tree-size",
     "fn": "",
     "for": "One value from a tree. The height of a leaf is 0.",
     "words": "tree size height depth count nodes leaves træ højde dybde antal blade",
     "note": [],
     "link": [],
     "see": "cmp:tre-binary",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec size t =\n  match t with\n  | Lf          -> 0\n  | Nd(l, _, r) -> size l + 1 + size r\n\nlet rec height t =\n  match t with\n  | Lf          -> 0\n  | Nd(l, _, r) -> 1 + max (height l) (height r)\n\nlet rec sum t =\n  match t with\n  | Lf          -> 0\n  | Nd(l, a, r) -> sum l + a + sum r\n\nlet rec leaves t =\n  match t with\n  | Lf          -> 1\n  | Nd(l, _, r) -> leaves l + leaves r\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "size : Tree<'a> -> int\nheight : Tree<'a> -> int\nsum : Tree<int> -> int\nleaves : Tree<'a> -> int",
     "out": "> (size t1, height t1, sum t1, leaves t1)\nit: int * int * int * int = (4, 3, 21, 5)"
    },
    {
     "title": "Traversals: tree to list",
     "id": "tree-traverse",
     "fn": "",
     "for": "Inorder, preorder and postorder. Inorder of a search tree is sorted.",
     "words": "inorder preorder postorder traversal gennemløb tolist",
     "note": [],
     "link": [],
     "see": "eff-inorder cmp:tre-binary",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec inOrder t =\n  match t with\n  | Lf          -> []\n  | Nd(l, a, r) -> inOrder l @ [a] @ inOrder r\n\nlet rec preOrder t =\n  match t with\n  | Lf          -> []\n  | Nd(l, a, r) -> a :: (preOrder l @ preOrder r)\n\nlet rec postOrder t =\n  match t with\n  | Lf          -> []\n  | Nd(l, a, r) -> postOrder l @ postOrder r @ [a]\n\n// one level at a time, from the root\nlet levels t =\n  let rec go ts =\n    match ts with\n    | []                -> []\n    | Lf::rest          -> go rest\n    | Nd(l, a, r)::rest -> a :: go (rest @ [l; r])\n  go [t]\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "inOrder : Tree<'a> -> 'a list\npreOrder : Tree<'a> -> 'a list\npostOrder : Tree<'a> -> 'a list\nlevels : Tree<'a> -> 'a list",
     "out": "> inOrder t1\nit: int list = [1; 2; 4; 14]\n\n> preOrder t1\nit: int list = [4; 1; 2; 14]\n\n> postOrder t1\nit: int list = [2; 1; 14; 4]\n\n> levels t1\nit: int list = [4; 1; 14; 2]"
    },
    {
     "title": "Map, filter and search in any tree",
     "id": "tree-map",
     "fn": "",
     "for": "Change every value, mirror the tree, or look for a value when the tree is not sorted.",
     "words": "map mirror exists contains spejl søg path",
     "note": [],
     "link": [],
     "see": "cmp:tre-binary",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec map f t =\n  match t with\n  | Lf          -> Lf\n  | Nd(l, a, r) -> Nd(map f l, f a, map f r)\n\nlet rec mirror t =\n  match t with\n  | Lf          -> Lf\n  | Nd(l, a, r) -> Nd(mirror r, a, mirror l)\n\nlet rec exists p t =\n  match t with\n  | Lf          -> false\n  | Nd(l, a, r) -> p a || exists p l || exists p r\n\n// the way to x: false = left, true = right\nlet rec path x t =\n  match t with\n  | Lf                       -> None\n  | Nd(_, a, _) when a = x   -> Some []\n  | Nd(l, _, r) ->\n      match path x l with\n      | Some p -> Some (false::p)\n      | None   -> Option.map (fun p -> true::p) (path x r)\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "map : ('a -> 'b) -> Tree<'a> -> Tree<'b>\nmirror : Tree<'a> -> Tree<'a>\nexists : ('a -> bool) -> Tree<'a> -> bool\npath : 'a -> Tree<'a> -> bool list option when 'a: equality",
     "out": "> map (fun x -> x * 10) t1\nit: Tree<int> = Nd (Nd (Lf, 10, Nd (Lf, 20, Lf)), 40, Nd (Lf, 140, Lf))\n\n> mirror t1\nit: Tree<int> = Nd (Nd (Lf, 14, Lf), 4, Nd (Nd (Lf, 2, Lf), 1, Lf))\n\n> exists (fun x -> x > 10) t1\nit: bool = true\n\n> (path 2 t1, path 5 t1)\nit: bool list option * bool list option = (Some [false; true], None)"
    },
    {
     "title": "Fold on a tree",
     "id": "tree-fold",
     "fn": "",
     "for": "One function that all the others can be written with. f gets the left result, the value and the right result.",
     "words": "fold tree higher order foldback træ",
     "note": [],
     "link": [],
     "see": "exam-dec26-12 cmp:tre-binary",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec foldT f e t =\n  match t with\n  | Lf          -> e\n  | Nd(l, a, r) -> f (foldT f e l) a (foldT f e r)\n\nlet size t    = foldT (fun l _ r -> l + 1 + r) 0 t\nlet height t  = foldT (fun l _ r -> 1 + max l r) 0 t\nlet inOrder t = foldT (fun l a r -> l @ [a] @ r) [] t\nlet mirror t  = foldT (fun l a r -> Nd(r, a, l)) Lf t\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "foldT : ('a -> 'b -> 'a -> 'a) -> 'a -> Tree<'b> -> 'a\nsize : Tree<'a> -> int\nheight : Tree<'a> -> int\ninOrder : Tree<'a> -> 'a list\nmirror : Tree<'a> -> Tree<'a>",
     "out": "> (size t1, height t1, inOrder t1)\nit: int * int * int list = (4, 3, [1; 2; 4; 14])\n\n> mirror t1\nit: Tree<int> = Nd (Nd (Lf, 14, Lf), 4, Nd (Nd (Lf, 2, Lf), 1, Lf))"
    }
   ]
  },
  {
   "title": "Binary search trees",
   "part": "Trees and expressions",
   "items": [
    {
     "title": "Insert, search and build a search tree",
     "id": "tree-insert",
     "fn": "",
     "for": "Smaller values go to the left, larger to the right. An equal value changes nothing.",
     "words": "binary search tree bst insert contains member list2tree build søgetræ indsæt",
     "note": [],
     "link": [],
     "see": "exam-dec25-7 cmp:tre-search",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec insert x t =\n  match t with\n  | Lf                      -> Nd(Lf, x, Lf)\n  | Nd(l, a, r) when x < a  -> Nd(insert x l, a, r)\n  | Nd(l, a, r) when x > a  -> Nd(l, a, insert x r)\n  | _                       -> t\n\nlet rec contains x t =\n  match t with\n  | Lf                      -> false\n  | Nd(l, a, _) when x < a  -> contains x l\n  | Nd(_, a, r) when x > a  -> contains x r\n  | _                       -> true\n\nlet ofList xs = List.fold (fun t x -> insert x t) Lf xs",
     "sig": "insert : 'a -> Tree<'a> -> Tree<'a> when 'a: comparison\ncontains : 'a -> Tree<'a> -> bool when 'a: comparison\nofList : 'a list -> Tree<'a> when 'a: comparison",
     "out": "> ofList [4; 1; 14; 2; 4]\nit: Tree<int> = Nd (Nd (Lf, 1, Nd (Lf, 2, Lf)), 4, Nd (Lf, 14, Lf))\n\n> contains 14 (ofList [4; 1; 14; 2])\nit: bool = true"
    },
    {
     "title": "Delete from a search tree",
     "id": "tree-delete",
     "fn": "",
     "for": "With two subtrees, the smallest value on the right takes the place of the deleted one.",
     "words": "delete remove minimum smallest largest slet fjern mindste",
     "note": [],
     "link": [],
     "see": "cmp:tre-search",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec minimum t =\n  match t with\n  | Lf           -> failwith \"Empty tree\"\n  | Nd(Lf, a, _) -> a\n  | Nd(l, _, _)  -> minimum l\n\nlet rec delete x t =\n  match t with\n  | Lf                      -> Lf\n  | Nd(l, a, r) when x < a  -> Nd(delete x l, a, r)\n  | Nd(l, a, r) when x > a  -> Nd(l, a, delete x r)\n  | Nd(Lf, _, r)            -> r\n  | Nd(l, _, Lf)            -> l\n  | Nd(l, _, r) ->\n      let m = minimum r\n      Nd(l, m, delete m r)\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "minimum : Tree<'a> -> 'a\ndelete : 'a -> Tree<'a> -> Tree<'a> when 'a: comparison",
     "out": "> delete 4 t1\nit: Tree<int> = Nd (Nd (Lf, 1, Nd (Lf, 2, Lf)), 14, Lf)\n\n> delete 1 t1\nit: Tree<int> = Nd (Nd (Lf, 2, Lf), 4, Nd (Lf, 14, Lf))"
    },
    {
     "title": "Is it a binary search tree?",
     "id": "tree-isbst",
     "fn": "",
     "for": "Check that the inorder list is strictly increasing, or carry the limits down the tree.",
     "words": "check bst valid search tree property invariant sorted",
     "note": [
      "It is not enough to compare each node with its two children. A value deeper down can still be wrong."
     ],
     "link": [],
     "see": "exam-may26-7 cmp:tre-search",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet isBST t =\n  let rec ok lo hi t =                 // all values must be between lo and hi\n    match t with\n    | Lf          -> true\n    | Nd(l, a, r) ->\n        Option.forall (fun x -> x < a) lo\n        && Option.forall (fun x -> a < x) hi\n        && ok lo (Some a) l\n        && ok (Some a) hi r\n  ok None None t",
     "sig": "isBST : Tree<'a> -> bool when 'a: comparison",
     "out": "> isBST (Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf)))\nit: bool = true\n\n> isBST (Nd(Nd(Lf, 1, Nd(Lf, 9, Lf)), 4, Nd(Lf, 14, Lf)))\nit: bool = false"
    },
    {
     "title": "Values between two limits",
     "id": "tree-range",
     "fn": "",
     "for": "Skip the subtrees that cannot have values in the interval.",
     "words": "range query interval between mellem smallest largest",
     "note": [],
     "link": [],
     "see": "cmp:tre-search",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec between lo hi t =\n  match t with\n  | Lf                       -> []\n  | Nd(_, a, r) when a < lo  -> between lo hi r\n  | Nd(l, a, _) when a > hi  -> between lo hi l\n  | Nd(l, a, r)              -> between lo hi l @ [a] @ between lo hi r\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "between : 'a -> 'a -> Tree<'a> -> 'a list when 'a: comparison",
     "out": "> between 2 10 t1\nit: int list = [2; 4]"
    },
    {
     "title": "Search tree with keys and values",
     "id": "tree-keyvalue",
     "fn": "",
     "for": "A map built as a tree. Each node has a key and a value, and maybe extra data such as a count.",
     "words": "key value map tree lookup dictionary shelf count duplicates nøgle",
     "note": [],
     "link": [],
     "see": "cmp:tre-search",
     "code": "type KTree<'k, 'v> =\n  | Lf\n  | Nd of KTree<'k, 'v> * 'k * 'v * KTree<'k, 'v>\n\nlet rec add k v t =\n  match t with\n  | Lf                          -> Nd(Lf, k, v, Lf)\n  | Nd(l, k1, v1, r) when k < k1 -> Nd(add k v l, k1, v1, r)\n  | Nd(l, k1, v1, r) when k > k1 -> Nd(l, k1, v1, add k v r)\n  | Nd(l, k1, _, r)             -> Nd(l, k1, v, r)\n\nlet rec tryFind k t =\n  match t with\n  | Lf                          -> None\n  | Nd(l, k1, _, _) when k < k1 -> tryFind k l\n  | Nd(_, k1, _, r) when k > k1 -> tryFind k r\n  | Nd(_, _, v, _)              -> Some v\n\nlet t = add \"b\" 20 (add \"a\" 1 (add \"b\" 2 Lf))",
     "sig": "add : 'a -> 'b -> KTree<'a,'b> -> KTree<'a,'b> when 'a: comparison\ntryFind : 'a -> KTree<'a,'b> -> 'b option when 'a: comparison",
     "out": "> t\nit: KTree<string,int> = Nd (Nd (Lf, \"a\", 1, Lf), \"b\", 20, Lf)\n\n> (tryFind \"b\" t, tryFind \"c\" t)\nit: int option * int option = (Some 20, None)"
    },
    {
     "title": "Balanced tree from a sorted list, and a balance check",
     "id": "tree-balance",
     "fn": "",
     "for": "The middle element becomes the root. The check returns the height, or None when a node is out of balance.",
     "words": "balanced balance avl height middle balanceret midterste",
     "note": [],
     "link": [],
     "see": "exam-dec25-9 cmp:tre-search",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec build xs =\n  match xs with\n  | [] -> Lf\n  | _  ->\n      let (left, right) = List.splitAt (List.length xs / 2) xs\n      Nd(build left, List.head right, build (List.tail right))\n\nlet rec balancedHeight t =\n  match t with\n  | Lf          -> Some 0\n  | Nd(l, _, r) ->\n      match (balancedHeight l, balancedHeight r) with\n      | (Some hl, Some hr) when abs (hl - hr) <= 1 -> Some (1 + max hl hr)\n      | _                                          -> None",
     "sig": "build : 'a list -> Tree<'a>\nbalancedHeight : Tree<'a> -> int option",
     "out": "> build [1; 2; 3; 4; 5]\nit: Tree<int> =\n  Nd (Nd (Nd (Lf, 1, Lf), 2, Lf), 3, Nd (Nd (Lf, 4, Lf), 5, Lf))\n\n> balancedHeight (build [1 .. 100])\nit: int option = Some 7\n\n> balancedHeight (Nd(Lf, 1, Nd(Lf, 2, Nd(Lf, 3, Lf))))\nit: int option = None"
    }
   ]
  },
  {
   "title": "Other trees",
   "part": "Trees and expressions",
   "items": [
    {
     "title": "Trees with any number of subtrees",
     "id": "tree-list",
     "fn": "",
     "for": "Each node has a list of subtrees. Use List.map on the list, or a helper that takes a list of trees.",
     "words": "list tree rose tree general n-ary children variable subtrees depth first børn family",
     "note": [],
     "link": [],
     "see": "cmp:tre-general",
     "code": "type ListTree<'a> = Node of 'a * ListTree<'a> list\n\nlet rec size (Node(_, ts)) = 1 + List.sumBy size ts\n\nlet rec height (Node(_, ts)) = 1 + List.fold (fun m t -> max m (height t)) 0 ts\n\nlet rec map f (Node(x, ts)) = Node(f x, List.map (map f) ts)\n\nlet rec toList (Node(x, ts)) = x :: List.collect toList ts\n\n// the same traversal with a list of trees as argument\nlet depthFirst t =\n  let rec go ts =\n    match ts with\n    | []                -> []\n    | Node(x, us)::rest -> x :: go (us @ rest)\n  go [t]\n\nlet t = Node(1, [Node(2, [Node(5, [])]); Node(3, []); Node(4, [Node(6, []); Node(7, [])])])",
     "sig": "size : ListTree<'a> -> int\nheight : ListTree<'a> -> int\nmap : ('a -> 'b) -> ListTree<'a> -> ListTree<'b>\ntoList : ListTree<'a> -> 'a list\ndepthFirst : ListTree<'a> -> 'a list",
     "out": "> (size t, height t)\nit: int * int = (7, 3)\n\n> toList t\nit: int list = [1; 2; 5; 3; 4; 6; 7]\n\n> depthFirst t\nit: int list = [1; 2; 5; 3; 4; 6; 7]"
    },
    {
     "title": "Trees with values in the leaves",
     "id": "tree-leaf",
     "fn": "",
     "for": "The values are in the leaves, and the inner nodes only divide.",
     "words": "leaf tree leaves values blade huffman",
     "note": [],
     "link": [],
     "see": "tree-huffman cmp:tre-general",
     "code": "type LTree<'a> =\n  | Leaf of 'a\n  | Branch of LTree<'a> * LTree<'a>\n\nlet rec leaves t =\n  match t with\n  | Leaf a       -> [a]\n  | Branch(l, r) -> leaves l @ leaves r\n\nlet rec maxLeaf t =\n  match t with\n  | Leaf a       -> a\n  | Branch(l, r) -> max (maxLeaf l) (maxLeaf r)",
     "sig": "leaves : LTree<'a> -> 'a list\nmaxLeaf : LTree<'a> -> 'a when 'a: comparison",
     "out": "> leaves (Branch(Leaf 3, Branch(Leaf 8, Leaf 1)))\nit: int list = [3; 8; 1]\n\n> maxLeaf (Branch(Leaf 3, Branch(Leaf 8, Leaf 1)))\nit: int = 8"
    },
    {
     "title": "Build a Huffman tree from a text",
     "id": "tree-huffman",
     "fn": "",
     "for": "Combine the two trees with the lowest frequency until one is left.",
     "words": "huffman compression code frequency komprimering build",
     "note": [],
     "link": [],
     "see": "exam-dec26-10 exam-dec26-11 cmp:tre-general",
     "code": "type Huff =\n  | Lf of string\n  | Nd of Huff * Huff\n\nlet frequencies text =\n  List.ofSeq text |> List.countBy id |> List.map (fun (c, n) -> (n, Lf (string c)))\n\nlet rec combine ts =\n  match List.sortBy fst ts with\n  | []                      -> failwith \"Empty text\"\n  | [(_, t)]                -> t\n  | (n1, t1)::(n2, t2)::rest -> combine ((n1 + n2, Nd(t1, t2))::rest)\n\nlet build text = combine (frequencies text)",
     "sig": "frequencies : 'a seq -> (int * Huff) list when 'a: equality\ncombine : (int * Huff) list -> Huff\nbuild : 'a seq -> Huff when 'a: equality",
     "out": "> build \"aaaabbc\"\nit: Huff = Nd (Nd (Lf \"c\", Lf \"b\"), Lf \"a\")"
    }
   ]
  },
  {
   "title": "Expressions as trees",
   "part": "Trees and expressions",
   "items": [
    {
     "title": "Evaluate an expression",
     "id": "expr-eval",
     "fn": "",
     "for": "An expression with variables, and a map that gives each variable a value.",
     "words": "expression evaluate interpreter environment sem udtryk beregn variabel state",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type Exp =\n  | C of int\n  | V of string\n  | Add of Exp * Exp\n  | Sub of Exp * Exp\n  | Mul of Exp * Exp\n  | Minus of Exp\n  | Let of string * Exp * Exp           // let x = e1 in e2\n\nlet rec eval env e =\n  match e with\n  | C n          -> n\n  | V x ->\n      match Map.tryFind x env with\n      | Some n -> n\n      | None   -> failwith (\"Unknown variable \" + x)\n  | Add(e1, e2)  -> eval env e1 + eval env e2\n  | Sub(e1, e2)  -> eval env e1 - eval env e2\n  | Mul(e1, e2)  -> eval env e1 * eval env e2\n  | Minus e1     -> - (eval env e1)\n  | Let(x, e1, e2) ->\n      let v = eval env e1\n      eval (Map.add x v env) e2\n\nlet e1 = Mul(V \"a\", Add(Minus(C 3), Let(\"x\", C 5, Add(V \"x\", V \"a\"))))",
     "sig": "eval : Map<string,int> -> Exp -> int",
     "out": "> eval (Map.ofList [(\"a\", -7)]) e1\nit: int = 35\n\n> eval Map.empty (V \"b\")\nSystem.Exception: Unknown variable b"
    },
    {
     "title": "Expression to text, with few parentheses",
     "id": "expr-print",
     "fn": "",
     "for": "Every operator gets a precedence. Parentheses are only needed when the inner one is lower.",
     "words": "tostring print pretty parentheses precedence vis udskriv parenteser string",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type Exp =\n  | C of int\n  | V of string\n  | Add of Exp * Exp\n  | Sub of Exp * Exp\n  | Mul of Exp * Exp\n\n// the simple version: parentheses around everything\nlet rec show e =\n  match e with\n  | C n         -> string n\n  | V x         -> x\n  | Add(e1, e2) -> \"(\" + show e1 + \" + \" + show e2 + \")\"\n  | Sub(e1, e2) -> \"(\" + show e1 + \" - \" + show e2 + \")\"\n  | Mul(e1, e2) -> \"(\" + show e1 + \" * \" + show e2 + \")\"\n\n// p is the precedence of the operator outside e\nlet pretty e =\n  let paren need s = if need then \"(\" + s + \")\" else s\n  let rec go p e =\n    match e with\n    | C n         -> string n\n    | V x         -> x\n    | Add(e1, e2) -> paren (p > 1) (go 1 e1 + \" + \" + go 1 e2)\n    | Sub(e1, e2) -> paren (p > 1) (go 1 e1 + \" - \" + go 2 e2)\n    | Mul(e1, e2) -> paren (p > 2) (go 2 e1 + \" * \" + go 2 e2)\n  go 0 e",
     "sig": "show : Exp -> string\npretty : Exp -> string",
     "out": "> show (Mul(C 3, Sub(V \"x\", Add(C 1, V \"y\"))))\nit: string = \"(3 * (x - (1 + y)))\"\n\n> pretty (Mul(C 3, Sub(V \"x\", Add(C 1, V \"y\"))))\nit: string = \"3 * (x - (1 + y))\"\n\n> pretty (Add(Mul(C 3, V \"x\"), C 1))\nit: string = \"3 * x + 1\""
    },
    {
     "title": "Variables, substitution and size",
     "id": "expr-vars",
     "fn": "",
     "for": "Find all the variables, or put an expression in the place of a variable.",
     "words": "variables free substitute substitution replace indsæt erstat vars",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type Exp =\n  | C of int\n  | V of string\n  | Add of Exp * Exp\n  | Mul of Exp * Exp\n\nlet rec vars e =\n  match e with\n  | C _                       -> Set.empty\n  | V x                       -> Set.singleton x\n  | Add(e1, e2) | Mul(e1, e2) -> Set.union (vars e1) (vars e2)\n\nlet rec subst x e0 e =\n  match e with\n  | C _              -> e\n  | V y              -> if x = y then e0 else e\n  | Add(e1, e2)      -> Add(subst x e0 e1, subst x e0 e2)\n  | Mul(e1, e2)      -> Mul(subst x e0 e1, subst x e0 e2)",
     "sig": "vars : Exp -> Set<string>\nsubst : string -> Exp -> Exp -> Exp",
     "out": "> vars (Add(V \"x\", Mul(V \"y\", V \"x\")))\nit: Set<string> = set [\"x\"; \"y\"]\n\n> subst \"x\" (Add(V \"z\", C 1)) (Mul(C 2, V \"x\"))\nit: Exp = Mul (C 2, Add (V \"z\", C 1))"
    },
    {
     "title": "Simplify an expression",
     "id": "expr-simplify",
     "fn": "",
     "for": "Simplify the parts first, then look at the result. This finds all the reductions in one pass.",
     "words": "simplify reduce optimize constant propagation reducer forenkle red",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type Exp =\n  | C of int\n  | V of string\n  | Add of Exp * Exp\n  | Mul of Exp * Exp\n  | Minus of Exp\n\nlet rec simplify e =\n  match e with\n  | C _ | V _ -> e\n  | Add(e1, e2) ->\n      match (simplify e1, simplify e2) with\n      | (C i, C j) -> C (i + j)\n      | (C 0, s)   -> s\n      | (s, C 0)   -> s\n      | (s1, s2)   -> Add(s1, s2)\n  | Mul(e1, e2) ->\n      match (simplify e1, simplify e2) with\n      | (C i, C j)          -> C (i * j)\n      | (C 0, _) | (_, C 0) -> C 0\n      | (C 1, s)            -> s\n      | (s, C 1)            -> s\n      | (s1, s2)            -> Mul(s1, s2)\n  | Minus e1 ->\n      match simplify e1 with\n      | C i     -> C (-i)\n      | Minus s -> s\n      | s       -> Minus s",
     "sig": "simplify : Exp -> Exp",
     "out": "> simplify (Add(Mul(C 1, V \"x\"), Mul(C 0, V \"y\")))\nit: Exp = V \"x\"\n\n> simplify (Minus(Minus(Add(C 2, C 3))))\nit: Exp = C 5"
    },
    {
     "title": "Differentiate an expression",
     "id": "expr-diff",
     "fn": "",
     "for": "Symbolic differentiation with sum, product, power, sine and exponential.",
     "words": "differentiate derivative symbolic differentier afledt D chain rule sin exp",
     "note": [],
     "link": [],
     "see": "exam-dec26-8 cmp:tre-expr",
     "code": "type Fexpr =\n  | Const of float\n  | X\n  | Add of Fexpr * Fexpr\n  | Mul of Fexpr * Fexpr\n  | Pow of Fexpr * int\n  | Sin of Fexpr\n  | Cos of Fexpr\n  | Exp of Fexpr\n\nlet rec compute x e =\n  match e with\n  | Const r   -> r\n  | X         -> x\n  | Add(f, g) -> compute x f + compute x g\n  | Mul(f, g) -> compute x f * compute x g\n  | Pow(f, n) -> compute x f ** float n\n  | Sin f     -> sin (compute x f)\n  | Cos f     -> cos (compute x f)\n  | Exp f     -> exp (compute x f)\n\nlet rec D e =\n  match e with\n  | Const _   -> Const 0.0\n  | X         -> Const 1.0\n  | Add(f, g) -> Add(D f, D g)\n  | Mul(f, g) -> Add(Mul(D f, g), Mul(f, D g))\n  | Pow(f, n) -> Mul(Mul(Const (float n), Pow(f, n - 1)), D f)\n  | Sin f     -> Mul(Cos f, D f)\n  | Cos f     -> Mul(Mul(Const -1.0, Sin f), D f)\n  | Exp f     -> Mul(Exp f, D f)",
     "sig": "compute : float -> Fexpr -> float\nD : Fexpr -> Fexpr",
     "out": "> D (Mul(Const 3.0, X))\nit: Fexpr = Add (Mul (Const 0.0, X), Mul (Const 3.0, Const 1.0))\n\n> compute 2.0 (D (Pow(X, 3)))\nit: float = 12.0\n\n> compute 0.0 (D (Sin (Mul(Const 2.0, X))))\nit: float = 2.0"
    },
    {
     "title": "Compile to a stack machine",
     "id": "expr-compile",
     "fn": "",
     "for": "Translate to postfix instructions, and run them on a stack.",
     "words": "compile compiler stack machine instruction postfix oversæt stak push exec",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type Exp =\n  | C of int\n  | V of string\n  | Add of Exp * Exp\n  | Sub of Exp * Exp\n  | Minus of Exp\n  | Abs of Exp\n\ntype Instruction = ADD | SUB | SIGN | ABS | PUSH of int\n\n// the top of the stack is the head of the list\nlet execOne instr stack =\n  match (instr, stack) with\n  | (ADD, a::b::rest) -> (b + a)::rest\n  | (SUB, a::b::rest) -> (b - a)::rest\n  | (SIGN, a::rest)   -> (-a)::rest\n  | (ABS, a::rest)    -> (abs a)::rest\n  | (PUSH r, _)       -> r::stack\n  | _                 -> failwith \"Too few values on the stack\"\n\nlet exec instrs =\n  match List.fold (fun stack i -> execOne i stack) [] instrs with\n  | top::_ -> top\n  | []     -> failwith \"Empty stack\"\n\nlet rec compile env e =\n  match e with\n  | C n         -> [PUSH n]\n  | V x         -> [PUSH (Map.find x env)]\n  | Add(e1, e2) -> compile env e1 @ compile env e2 @ [ADD]\n  | Sub(e1, e2) -> compile env e1 @ compile env e2 @ [SUB]\n  | Minus e1    -> compile env e1 @ [SIGN]\n  | Abs e1      -> compile env e1 @ [ABS]\n\nlet env = Map.ofList [(\"x\", 3); (\"y\", -3)]\nlet example = Add(Abs(Minus(C 7)), Sub(V \"x\", Minus(Add(C 2, V \"y\"))))",
     "sig": "execOne : Instruction -> int list -> int list\nexec : Instruction list -> int\ncompile : Map<string,int> -> Exp -> Instruction list",
     "out": "> compile env example\nit: Instruction list =\n  [PUSH 7; SIGN; ABS; PUSH 3; PUSH 2; PUSH -3; ADD; SIGN; SUB; ADD]\n\n> exec (compile env example)\nit: int = 9"
    },
    {
     "title": "Interpreter for a small while language",
     "id": "expr-while",
     "fn": "",
     "for": "Statements change a state, which is a map from variables to numbers.",
     "words": "while language statement interpreter assign sequence program loop state sprog sætning",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type AExp =\n  | N of int\n  | V of string\n  | Add of AExp * AExp\n  | Sub of AExp * AExp\n  | Mul of AExp * AExp\n\ntype BExp =\n  | TT\n  | FF\n  | Eq of AExp * AExp\n  | Lt of AExp * AExp\n  | Neg of BExp\n  | Con of BExp * BExp\n\ntype Stm =\n  | Skip\n  | Assign of string * AExp\n  | Seq of Stm list\n  | ITE of BExp * Stm * Stm\n  | While of BExp * Stm\n\nlet rec A a s =\n  match a with\n  | N n         -> n\n  | V x         -> Map.find x s\n  | Add(a1, a2) -> A a1 s + A a2 s\n  | Sub(a1, a2) -> A a1 s - A a2 s\n  | Mul(a1, a2) -> A a1 s * A a2 s\n\nlet rec B b s =\n  match b with\n  | TT          -> true\n  | FF          -> false\n  | Eq(a1, a2)  -> A a1 s = A a2 s\n  | Lt(a1, a2)  -> A a1 s < A a2 s\n  | Neg b1      -> not (B b1 s)\n  | Con(b1, b2) -> B b1 s && B b2 s\n\nlet rec I stm s =\n  match stm with\n  | Skip           -> s\n  | Assign(x, a)   -> Map.add x (A a s) s\n  | Seq stms       -> List.fold (fun st c -> I c st) s stms\n  | ITE(b, c1, c2) -> if B b s then I c1 s else I c2 s\n  | While(b, c)    -> if B b s then I stm (I c s) else s\n\n// y := 1; while not (x = 0) do (y := y * x; x := x - 1)\nlet fac = Seq [Assign(\"y\", N 1);\n               While(Neg(Eq(V \"x\", N 0)),\n                     Seq [Assign(\"y\", Mul(V \"y\", V \"x\"));\n                          Assign(\"x\", Sub(V \"x\", N 1))])]",
     "sig": "A : AExp -> Map<string,int> -> int\nB : BExp -> Map<string,int> -> bool\nI : Stm -> Map<string,int> -> Map<string,int>",
     "out": "> I fac (Map.ofList [(\"x\", 4)])\nit: Map<string,int> = map [(\"x\", 0); (\"y\", 24)]"
    },
    {
     "title": "Logic: formulas, models and satisfiability",
     "id": "expr-logic",
     "fn": "",
     "for": "Evaluate a formula, try all assignments, and move negations inwards.",
     "words": "propositional logic formula satisfiable valid tautology sat negation normal form nnf logik udsagn truth table",
     "note": [],
     "link": [],
     "see": "cmp:tre-expr",
     "code": "type PF =\n  | T\n  | F\n  | Var of string\n  | Not of PF\n  | And of PF * PF\n  | Or of PF * PF\n\nlet implies (p, q) = Or(Not p, q)\nlet equiv (p, q) = And(implies (p, q), implies (q, p))\nlet xor (p, q) = Not (equiv (p, q))\n\nlet rec vars f =\n  match f with\n  | T | F              -> Set.empty\n  | Var x              -> Set.singleton x\n  | Not p              -> vars p\n  | And(p, q) | Or(p, q) -> Set.union (vars p) (vars q)\n\n// the set i has the variables that are true\nlet rec models f i =\n  match f with\n  | T         -> true\n  | F         -> false\n  | Var x     -> Set.contains x i\n  | Not p     -> not (models p i)\n  | And(p, q) -> models p i && models q i\n  | Or(p, q)  -> models p i || models q i\n\nlet satisfiable f =\n  let rec attempt xs i =\n    match xs with\n    | []      -> models f i\n    | x::rest -> attempt rest i || attempt rest (Set.add x i)\n  attempt (Set.toList (vars f)) Set.empty\n\nlet valid f = not (satisfiable (Not f))\nlet equivalent p q = valid (equiv (p, q))\n\n// negation normal form: Not only in front of variables\nlet rec nnf f =\n  match f with\n  | Not T         -> F\n  | Not F         -> T\n  | Not (Not p)   -> nnf p\n  | Not (And(p, q)) -> Or(nnf (Not p), nnf (Not q))\n  | Not (Or(p, q))  -> And(nnf (Not p), nnf (Not q))\n  | And(p, q)     -> And(nnf p, nnf q)\n  | Or(p, q)      -> Or(nnf p, nnf q)\n  | _             -> f",
     "sig": "implies : PF * PF -> PF\nequiv : PF * PF -> PF\nxor : PF * PF -> PF\nvars : PF -> Set<string>\nmodels : PF -> Set<string> -> bool\nsatisfiable : PF -> bool\nvalid : PF -> bool\nequivalent : PF -> PF -> bool\nnnf : PF -> PF",
     "out": "> valid (Or(Var \"x\", Not (Var \"x\")))\nit: bool = true\n\n> satisfiable (And(Var \"x\", Not (Var \"x\")))\nit: bool = false\n\n> nnf (Not (Or(Var \"x\", Not (Var \"x\"))))\nit: PF = And (Not (Var \"x\"), Var \"x\")\n\n> equivalent (Not (And(Var \"a\", Var \"b\"))) (Or(Not (Var \"a\"), Not (Var \"b\")))\nit: bool = true"
    }
   ]
  },
  {
   "title": "Tail recursion with an accumulator",
   "part": "Efficiency",
   "items": [
    {
     "title": "Factorial with an accumulator",
     "id": "eff-fact",
     "fn": "",
     "for": "Multiply before the recursive call, so nothing waits on the stack.",
     "words": "factorial accumulator tail recursive fakultet halerekursiv",
     "note": [
      "factA (n, acc) = n! * acc. This is the property to state if you must explain why it is correct."
     ],
     "link": [],
     "see": "cmp:eff-accumulator",
     "code": "let fact n =\n  let rec factA (n, acc) =\n    match n with\n    | 0 -> acc\n    | _ -> factA (n - 1, n * acc)\n  factA (n, 1)",
     "sig": "fact : int -> int",
     "out": "> fact 5\nit: int = 120"
    },
    {
     "title": "Reverse a list",
     "id": "eff-rev",
     "fn": "",
     "for": "Linear time. The version with @ takes quadratic time.",
     "words": "reverse rev accumulator baglæns vend halerekursiv",
     "note": [],
     "link": [],
     "see": "cmp:eff-accumulator",
     "code": "let rev xs =\n  let rec revA acc xs =\n    match xs with\n    | []      -> acc\n    | x::tail -> revA (x::acc) tail\n  revA [] xs\n\nlet rec naiveRev xs =            // slow: @ walks through the whole list each time\n  match xs with\n  | []      -> []\n  | x::tail -> naiveRev tail @ [x]",
     "sig": "rev : 'a list -> 'a list\nnaiveRev : 'a list -> 'a list",
     "out": "> rev [1; 2; 3]\nit: int list = [3; 2; 1]\n\n> List.length (rev [1 .. 1000000])\nit: int = 1000000"
    },
    {
     "title": "Map and filter, tail-recursive",
     "id": "eff-map",
     "fn": "",
     "for": "Build the result in reverse order, and turn it around at the end.",
     "words": "map filter tail recursive accumulator reverse halerekursiv append partition",
     "note": [],
     "link": [],
     "see": "exam-dec25-types cmp:eff-accumulator",
     "code": "let rec revA acc xs =\n  match xs with\n  | []      -> acc\n  | x::tail -> revA (x::acc) tail\n\nlet map f xs =\n  let rec go acc xs =\n    match xs with\n    | []      -> revA [] acc\n    | x::tail -> go (f x :: acc) tail\n  go [] xs\n\nlet filter p xs =\n  let rec go acc xs =\n    match xs with\n    | []      -> revA [] acc\n    | x::tail -> go (if p x then x::acc else acc) tail\n  go [] xs\n\nlet append xs ys = revA ys (revA [] xs)",
     "sig": "revA : 'a list -> 'a list -> 'a list\nmap : ('a -> 'b) -> 'a list -> 'b list\nfilter : ('a -> bool) -> 'a list -> 'a list\nappend : 'a list -> 'a list -> 'a list",
     "out": "> map (fun x -> x * x) [1; 2; 3]\nit: int list = [1; 4; 9]\n\n> filter (fun x -> x > 1) [1; 2; 3]\nit: int list = [2; 3]\n\n> append [1; 2] [3; 4]\nit: int list = [1; 2; 3; 4]\n\n> List.length (map (fun x -> x + 1) [1 .. 1000000])\nit: int = 1000000"
    },
    {
     "title": "Fibonacci in linear time",
     "id": "eff-fib",
     "fn": "",
     "for": "Carry the last two numbers along.",
     "words": "fibonacci two accumulators linear fib to akkumulatorer",
     "note": [],
     "link": [],
     "see": "cmp:eff-accumulator",
     "code": "let fib n =\n  let rec go k a b =          // a = fib number, b = the next one\n    if k = 0 then a else go (k - 1) b (a + b)\n  go n 0 1",
     "sig": "fib : int -> int",
     "out": "> fib 40\nit: int = 102334155"
    },
    {
     "title": "Power in logarithmic time",
     "id": "eff-power",
     "fn": "",
     "for": "When n is even, x^n = (x*x)^(n/2).",
     "words": "power fast exponentiation squaring logarithmic potens hurtig",
     "note": [],
     "link": [],
     "see": "cmp:eff-accumulator",
     "code": "let power (x, n) =\n  let rec go (x, n, acc) =\n    match n with\n    | 0                -> acc\n    | _ when n % 2 = 0 -> go (x * x, n / 2, acc)\n    | _                -> go (x, n - 1, acc * x)\n  go (x, n, 1.0)",
     "sig": "power : float * int -> float",
     "out": "> power (5.0, 6)\nit: float = 15625.0\n\n> power (1.0000001, 1000000000)\nit: float = 2.688103843e+43"
    },
    {
     "title": "Several accumulators",
     "id": "eff-several",
     "fn": "",
     "for": "One pass with one extra argument for each thing to remember.",
     "words": "average several accumulators max count flere gennemsnit group consecutive longest",
     "note": [],
     "link": [],
     "see": "cmp:eff-accumulator",
     "code": "let average xs =\n  let rec go sum n xs =\n    match xs with\n    | []      -> if n = 0 then 0.0 else sum / float n\n    | x::tail -> go (sum + x) (n + 1) tail\n  go 0.0 0 xs\n\n// longest run of equal elements: (best so far, current element, its count)\nlet longestRun xs =\n  let rec go best cur n xs =\n    match xs with\n    | []                    -> max best n\n    | x::tail when x = cur  -> go best cur (n + 1) tail\n    | x::tail               -> go (max best n) x 1 tail\n  match xs with\n  | []      -> 0\n  | x::tail -> go 0 x 1 tail",
     "sig": "average : float list -> float\nlongestRun : 'a list -> int when 'a: equality",
     "out": "> average [1.0; 2.0; 6.0]\nit: float = 3.0\n\n> longestRun [1; 1; 2; 2; 2; 1]\nit: int = 3"
    }
   ]
  },
  {
   "title": "Continuations and trees",
   "part": "Efficiency",
   "items": [
    {
     "title": "Sum of a list with a continuation",
     "id": "eff-cps-sum",
     "fn": "",
     "for": "The simplest example. Compare the three versions.",
     "words": "continuation cps sum fortsættelse id heap stack",
     "note": [],
     "link": [],
     "see": "cmp:eff-continuation",
     "code": "let rec sum xs =                       // uses the stack\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum tail\n\nlet rec sumC xs k =                    // tail-recursive, uses the heap\n  match xs with\n  | []      -> k 0\n  | x::tail -> sumC tail (fun v -> k (x + v))\n\nlet rec sumA xs acc =                  // tail-recursive, constant space\n  match xs with\n  | []      -> acc\n  | x::tail -> sumA tail (acc + x)",
     "sig": "sum : int list -> int\nsumC : int list -> (int -> 'a) -> 'a\nsumA : int list -> int -> int",
     "out": "> (sum [1; 2; 3], sumC [1; 2; 3] id, sumA [1; 2; 3] 0)\nit: int * int * int = (6, 6, 6)\n\n> sumC (List.replicate 1000000 1) id\nit: int = 1000000"
    },
    {
     "title": "Rewrite any recursive function to a continuation",
     "id": "eff-cps-recipe",
     "fn": "",
     "for": "The steps: add an argument k, call k on each base case, and move everything around the recursive call into the new continuation.",
     "words": "cps recipe steps transform append map fibonacci opskrift omskriv",
     "note": [],
     "link": [],
     "see": "cmp:eff-continuation",
     "code": "let rec appendC xs ys k =\n  match xs with\n  | []      -> k ys                                  // was: ys\n  | x::tail -> appendC tail ys (fun v -> k (x::v))   // was: x :: append tail ys\n\nlet rec mapC f xs k =\n  match xs with\n  | []      -> k []\n  | x::tail -> mapC f tail (fun v -> k (f x :: v))\n\nlet rec fibC n k =                                   // two recursive calls\n  if n < 2 then k n\n  else fibC (n - 1) (fun a -> fibC (n - 2) (fun b -> k (a + b)))",
     "sig": "appendC : 'a list -> 'a list -> ('a list -> 'b) -> 'b\nmapC : ('a -> 'b) -> 'a list -> ('b list -> 'c) -> 'c\nfibC : int -> (int -> 'a) -> 'a",
     "out": "> appendC [1; 2] [3] id\nit: int list = [1; 2; 3]\n\n> mapC (fun x -> x * 2) [1; 2; 3] id\nit: int list = [2; 4; 6]\n\n> fibC 20 id\nit: int = 6765"
    },
    {
     "title": "Height of a tree with a continuation",
     "id": "eff-cps-depth",
     "fn": "",
     "for": "Two recursive calls: the second one is inside the continuation of the first.",
     "words": "depth height tree continuation cps højde dybde træ size",
     "note": [],
     "link": [],
     "see": "cmp:eff-continuation",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet height t =\n  let rec heightC t k =\n    match t with\n    | Lf          -> k 0\n    | Nd(l, _, r) ->\n        heightC l (fun hl ->\n          heightC r (fun hr -> k (1 + max hl hr)))\n  heightC t id\n\nlet deep = List.fold (fun t x -> Nd(t, x, Lf)) Lf [1 .. 200000]",
     "sig": "height : Tree<'a> -> int",
     "out": "> height (Nd(Nd(Lf, 1, Lf), 2, Lf))\nit: int = 2\n\n> height deep\nit: int = 200000"
    },
    {
     "title": "Tree to list without @",
     "id": "eff-inorder",
     "fn": "",
     "for": "Put the elements in front of an accumulator, from the right to the left. Linear time.",
     "words": "inorder accumulator tree list linear efficient træ",
     "note": [],
     "link": [],
     "see": "eff-treelist cmp:eff-continuation",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet inOrder t =\n  let rec go t acc =\n    match t with\n    | Lf          -> acc\n    | Nd(l, a, r) -> go l (a :: go r acc)      // the inner call is not a tail call\n  go t []\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "inOrder : Tree<'a> -> 'a list",
     "out": "> inOrder t1\nit: int list = [1; 2; 4; 14]"
    },
    {
     "title": "Tail-recursive on a tree: a list of trees to visit",
     "id": "eff-treelist",
     "fn": "",
     "for": "The helper takes the trees that are still waiting, and an accumulator. Every call is a tail call.",
     "words": "worklist todo stack list of trees tail recursive inorder size sum træ halerekursiv",
     "note": [],
     "link": [],
     "see": "exam-may26-7 cmp:eff-continuation",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet size t =\n  let rec go ts acc =\n    match ts with\n    | []                -> acc\n    | Lf::rest          -> go rest acc\n    | Nd(l, _, r)::rest -> go (l::r::rest) (acc + 1)\n  go [t] 0\n\n// inorder: visit the right side first, so the result needs no reversal\nlet inOrder t =\n  let rec go ts acc =\n    match ts with\n    | []                  -> acc\n    | Lf::rest            -> go rest acc\n    | Nd(Lf, a, Lf)::rest -> go rest (a::acc)\n    | Nd(l, a, r)::rest   -> go (r :: Nd(Lf, a, Lf) :: l :: rest) acc\n  go [t] []\n\nlet t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))",
     "sig": "size : Tree<'a> -> int\ninOrder : Tree<'a> -> 'a list",
     "out": "> (size t1, inOrder t1)\nit: int * int list = (4, [1; 2; 4; 14])"
    }
   ]
  },
  {
   "title": "Avoid repeated work",
   "part": "Efficiency",
   "items": [
    {
     "title": "Number of operations: what to write",
     "id": "eff-orders",
     "fn": "",
     "for": "Typical functions with their running time, and the reason in one line.",
     "words": "running time complexity order linear quadratic exponential constant køretid big o multiplications",
     "note": [],
     "link": [],
     "see": "exam-dec26-5 cmp:eff-cost",
     "code": "// constant:    x :: xs,  List.head,  List.tail\n// logarithmic: Map.find, Set.contains, insert in a balanced tree, power by squaring\n// linear:      List.length, List.map, List.fold, List.rev; xs @ ys is linear in xs\n// n log n:     List.sort, merge sort\n// quadratic:   naive reverse, insertion sort, a linear function called for each element\n// exponential: naive Fibonacci, all subsets\n\n// quadratic: summand n costs n multiplications, and there are k of them\n//   0 + 1 + 2 + ... + k = k(k+1)/2\nlet rec power x n = if n = 0 then 1.0 else x * power x (n - 1)\nlet rec poly1 (coeffs: float list) x n =\n  match coeffs with\n  | []      -> 0.0\n  | a::rest -> a * power x n + poly1 rest x (n + 1)\n\n// linear: one multiplication for each coefficient\nlet poly2 (coeffs: float list) x = List.foldBack (fun a acc -> a + x * acc) coeffs 0.0",
     "sig": "power : float -> int -> float\npoly1 : float list -> float -> int -> float\npoly2 : float list -> float -> float",
     "out": "> (poly1 [1.0; 2.0; 3.0] 2.0 0, poly2 [1.0; 2.0; 3.0] 2.0)\nit: float * float = (17.0, 17.0)"
    },
    {
     "title": "Calculate a value once",
     "id": "eff-share",
     "fn": "",
     "for": "Two equal recursive calls take exponential time. Give the result a name with let.",
     "words": "share let duplicate call exponential genbrug beregn once dobbelt",
     "note": [],
     "link": [],
     "see": "cmp:eff-cost",
     "code": "let rec slowMax xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | [x]     -> x\n  | x::tail -> if x > slowMax tail then x else slowMax tail     // two calls\n\nlet rec fastMax xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | [x]     -> x\n  | x::tail ->\n      let m = fastMax tail                                      // one call\n      if x > m then x else m",
     "sig": "slowMax : 'a list -> 'a when 'a: comparison\nfastMax : 'a list -> 'a when 'a: comparison",
     "out": "> fastMax [1 .. 1000]\nit: int = 1000"
    }
   ]
  },
  {
   "title": "Infinite sequences",
   "part": "Sequences",
   "items": [
    {
     "title": "Make a sequence",
     "id": "seq-create",
     "fn": "Seq.initInfinite f        seq { ... }        Seq.unfold f start",
     "for": "Elements are only calculated when they are needed, so a sequence can be infinite.",
     "words": "infinite sequence initInfinite unfold yield lazy uendelig sekvens natural numbers",
     "note": [
      "Seq.toList never stops on an infinite sequence. Use Seq.take first."
     ],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let nat = Seq.initInfinite id\nlet squares = Seq.initInfinite (fun n -> n * n)\n\nlet rec from n =\n  seq { yield n                  // one element\n        yield! from (n + 1) }    // all the elements of another sequence\n\nlet powers = Seq.unfold (fun x -> Some (x, 2 * x)) 1     // (element, next state)",
     "sig": "from : int -> int seq",
     "out": "> nat\nit: int seq = seq [0; 1; 2; 3; ...]\n\n> Seq.toList (Seq.take 5 squares)\nit: int list = [0; 1; 4; 9; 16]\n\n> Seq.toList (Seq.take 5 (from 7))\nit: int list = [7; 8; 9; 10; 11]\n\n> Seq.toList (Seq.take 5 powers)\nit: int list = [1; 2; 4; 8; 16]"
    },
    {
     "title": "The most used Seq functions",
     "id": "seq-overview",
     "fn": "",
     "for": "Most of them work like the functions on lists. They return a new sequence and calculate nothing yet.",
     "words": "seq library take skip item head tail filter map overview bibliotek takewhile",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let nat = Seq.initInfinite id\nlet show s = Seq.toList (Seq.truncate 5 s)",
     "sig": "show : 'a seq -> 'a list",
     "out": "> (Seq.item 3 nat, Seq.head nat)\nit: int * int = (3, 0)\n\n> show (Seq.skip 10 nat)\nit: int list = [10; 11; 12; 13; 14]\n\n> show (Seq.filter (fun n -> n % 2 = 0) nat)\nit: int list = [0; 2; 4; 6; 8]\n\n> show (Seq.map (fun n -> n * n) nat)\nit: int list = [0; 1; 4; 9; 16]\n\n> show (Seq.takeWhile (fun n -> n < 4) nat)\nit: int list = [0; 1; 2; 3]\n\n> show (Seq.skipWhile (fun n -> n * n < 50) nat)\nit: int list = [8; 9; 10; 11; 12]\n\n> show (Seq.append [-2; -1] nat)\nit: int list = [-2; -1; 0; 1; 2]\n\n> show (Seq.zip nat (Seq.tail nat))\nit: (int * int) list = [(0, 1); (1, 2); (2, 3); (3, 4); (4, 5)]\n\n> show (Seq.pairwise nat)\nit: (int * int) list = [(0, 1); (1, 2); (2, 3); (3, 4); (4, 5)]\n\n> (Seq.find (fun n -> n * n > 50) nat, Seq.findIndex (fun n -> n * n > 50) nat)\nit: int * int = (8, 8)\n\n> show (Seq.scan (+) 0 nat)\nit: int list = [0; 0; 1; 3; 6]"
    },
    {
     "title": "Finite sequences",
     "id": "seq-finite",
     "fn": "",
     "for": "End the sequence by yielding nothing more.",
     "words": "finite countdown empty stop endelig if yield",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let rec countdown n =\n  seq { if n >= 0 then\n          yield n\n          yield! countdown (n - 1) }\n\nlet rec collatz n =                 // stops at 1\n  seq { yield n\n        if n <> 1 then\n          yield! collatz (if n % 2 = 0 then n / 2 else 3 * n + 1) }",
     "sig": "countdown : int -> int seq\ncollatz : int -> int seq",
     "out": "> Seq.toList (countdown 3)\nit: int list = [3; 2; 1; 0]\n\n> Seq.toList (collatz 6)\nit: int list = [6; 3; 10; 5; 16; 8; 4; 2; 1]\n\n> Seq.length (collatz 27)\nit: int = 112"
    },
    {
     "title": "First element that is good enough",
     "id": "seq-until",
     "fn": "",
     "for": "Find the first element that satisfies a condition, or where two neighbours are close.",
     "words": "approximation precision converge tolerance first find skipwhile præcision tilnærmelse",
     "note": [],
     "link": [],
     "see": "exam-dec25-11 num-smallest cmp:seq-create",
     "code": "let halves = Seq.unfold (fun x -> Some (x, x / 2.0)) 1.0\n\nlet firstBelow p s = Seq.find (fun x -> x < p) s\nlet firstBelow2 p s = Seq.head (Seq.skipWhile (fun x -> x >= p) s)\n\n// stop when two elements in a row differ by less than p\nlet converge (p: float) s =          // without `: float`, F# chooses int\n  snd (Seq.find (fun (x, y) -> abs (x - y) < p) (Seq.pairwise s))",
     "sig": "firstBelow : 'a -> 'a seq -> 'a when 'a: comparison\nfirstBelow2 : 'a -> 'a seq -> 'a when 'a: comparison\nconverge : float -> float seq -> float",
     "out": "> firstBelow 0.1 halves\nit: float = 0.0625\n\n> firstBelow2 0.1 halves\nit: float = 0.0625\n\n> converge 0.1 halves\nit: float = 0.0625"
    },
    {
     "title": "Fibonacci as a sequence",
     "id": "seq-fib",
     "fn": "",
     "for": "The state has two numbers.",
     "words": "fibonacci sequence unfold state",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let fib = Seq.unfold (fun (a, b) -> Some (a, (b, a + b))) (0, 1)\n\nlet fib2 =\n  let rec go a b = seq { yield a\n                         yield! go b (a + b) }\n  go 0 1",
     "sig": "",
     "out": "> Seq.toList (Seq.take 10 fib)\nit: int list = [0; 1; 1; 2; 3; 5; 8; 13; 21; 34]\n\n> Seq.toList (Seq.take 10 fib2)\nit: int list = [0; 1; 1; 2; 3; 5; 8; 13; 21; 34]"
    },
    {
     "title": "Prime numbers with a sieve",
     "id": "seq-primes",
     "fn": "",
     "for": "Take the first number and remove its multiples from the rest.",
     "words": "primes sieve eratosthenes primtal si cache delay",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let sift a sq = Seq.filter (fun n -> n % a <> 0) sq\n\nlet rec sieve sq =\n  seq { let p = Seq.head sq\n        yield p\n        yield! sieve (sift p (Seq.tail sq)) }\n\nlet primes = Seq.cache (sieve (Seq.initInfinite (fun n -> n + 2)))",
     "sig": "sift : int -> int seq -> int seq\nsieve : int seq -> int seq",
     "out": "> Seq.toList (Seq.take 10 primes)\nit: int list = [2; 3; 5; 7; 11; 13; 17; 19; 23; 29]"
    },
    {
     "title": "Heron and Newton: approximations as a sequence",
     "id": "seq-heron",
     "fn": "",
     "for": "Each approximation is made from the one before.",
     "words": "heron newton square root iteration approximation kvadratrod nulpunkt root",
     "note": [],
     "link": [],
     "see": "tpl-seq exam-dec25-10 exam-dec26-9 cmp:seq-create",
     "code": "let rec iterate f x =\n  seq { yield x\n        yield! iterate f (f x) }\n\nlet heron a = iterate (fun x -> (x + a / x) / 2.0) a\nlet sqrtP a p = Seq.find (fun x -> abs (a - x * x) < p) (heron a)\n\n// Newton for any function f with the derivative df\nlet newton (f: float -> float) (df: float -> float) x0 = iterate (fun x -> x - f x / df x) x0",
     "sig": "iterate : ('a -> 'a) -> 'a -> 'a seq\nheron : float -> float seq\nsqrtP : float -> float -> float\nnewton : (float -> float) -> (float -> float) -> float -> float seq",
     "out": "> Seq.toList (Seq.take 4 (heron 2.0))\nit: float list = [2.0; 1.5; 1.416666667; 1.414215686]\n\n> sqrtP 2.0 0.000001\nit: float = 1.414213562\n\n> Seq.item 6 (newton (fun x -> x * x * x - 8.0) (fun x -> 3.0 * x * x) 1.0)\nit: float = 2.0"
    },
    {
     "title": "Partial sums of a series",
     "id": "seq-series",
     "fn": "",
     "for": "Approximate pi, e or sin x by adding more and more terms.",
     "words": "series sum taylor pi e sin exp partial sums række sum scan",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "// pi = 4 - 4/3 + 4/5 - 4/7 + ...\nlet piTerms = Seq.initInfinite (fun n -> (if n % 2 = 0 then 4.0 else -4.0) / float (2 * n + 1))\nlet piSums = Seq.scan (+) 0.0 piTerms\n\n// sin x: every term is made from the one before\nlet sinTerms x =\n  Seq.unfold (fun (a, n) -> Some (a, (-a * x * x / float ((n + 1) * (n + 2)), n + 2))) (x, 1)\nlet sinApprox x k = Seq.sum (Seq.take k (sinTerms x))",
     "sig": "sinTerms : float -> float seq\nsinApprox : float -> int -> float",
     "out": "> Seq.item 1000 piSums\nit: float = 3.140592654\n\n> (sinApprox 1.0 8, sin 1.0)\nit: float * float = (0.8414709848, 0.8414709848)"
    },
    {
     "title": "All pairs, and other countable sets",
     "id": "seq-pairs",
     "fn": "",
     "for": "Go through an infinite table one diagonal at a time, so every pair is reached.",
     "words": "pairs diagonal dovetail countable integers rationals tællelig par",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let integers =                      // 0, 1, -1, 2, -2, ...\n  Seq.initInfinite (fun n -> if n % 2 = 0 then - (n / 2) else (n + 1) / 2)\n\nlet pairs =                         // (0,0), (0,1), (1,0), (0,2), ...\n  Seq.collect (fun s -> List.init (s + 1) (fun i -> (i, s - i))) (Seq.initInfinite id)",
     "sig": "",
     "out": "> Seq.toList (Seq.take 7 integers)\nit: int list = [0; 1; -1; 2; -2; 3; -3]\n\n> Seq.toList (Seq.take 6 pairs)\nit: (int * int) list = [(0, 0); (0, 1); (1, 0); (0, 2); (1, 1); (2, 0)]"
    },
    {
     "title": "Merge two sorted infinite sequences",
     "id": "seq-merge",
     "fn": "",
     "for": "Always yield the smallest head. Interleave takes turns instead.",
     "words": "merge interleave two sequences flet skiftevis sorted",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let rec merge s1 s2 =\n  seq { let x = Seq.head s1\n        let y = Seq.head s2\n        if x < y then\n          yield x\n          yield! merge (Seq.tail s1) s2\n        elif y < x then\n          yield y\n          yield! merge s1 (Seq.tail s2)\n        else\n          yield x\n          yield! merge (Seq.tail s1) (Seq.tail s2) }\n\nlet multiples n = Seq.initInfinite (fun i -> n * i)",
     "sig": "merge : 'a seq -> 'a seq -> 'a seq when 'a: comparison\nmultiples : int -> int seq",
     "out": "> Seq.toList (Seq.take 8 (merge (multiples 3) (multiples 5)))\nit: int list = [0; 3; 5; 6; 9; 10; 12; 15]"
    },
    {
     "title": "Cache: do not calculate again",
     "id": "seq-cache",
     "fn": "Seq.cache s",
     "for": "Without cache, a sequence is calculated from the start every time you use it.",
     "words": "cache recompute memo gem efficiency genberegn",
     "note": [],
     "link": [],
     "see": "cmp:seq-create",
     "code": "let slow = Seq.initInfinite (fun n -> List.sum [1 .. n])\nlet fast = Seq.cache slow",
     "sig": "",
     "out": "> Seq.item 1000 fast\nit: int = 500500\n\n> Seq.item 1000 fast\nit: int = 500500"
    }
   ]
  },
  {
   "title": "Your own lazy lists",
   "part": "Sequences",
   "items": [
    {
     "title": "Lazy lists with a function as tail",
     "id": "seq-lazylist",
     "fn": "",
     "for": "Delay the evaluation with a function that takes (). Useful if a task defines its own type instead of Seq.",
     "words": "lazy list delay unit thunk doven liste own type lali",
     "note": [],
     "link": [],
     "see": "cmp:seq-lazy",
     "code": "type Lali<'a> =\n  | Ell\n  | Cll of (unit -> 'a * Lali<'a>)\n\nlet rec from n = Cll (fun () -> (n, from (n + 1)))\n\nlet rec take n ll =\n  match ll with\n  | Cll f when n > 0 ->\n      let (x, rest) = f ()\n      x :: take (n - 1) rest\n  | _ -> []\n\nlet rec map f ll =\n  match ll with\n  | Ell   -> Ell\n  | Cll g -> Cll (fun () -> let (x, rest) = g () in (f x, map f rest))\n\nlet rec filter p ll =\n  match ll with\n  | Ell   -> Ell\n  | Cll g ->\n      let (x, rest) = g ()\n      if p x then Cll (fun () -> (x, filter p rest)) else filter p rest\n\nlet nat = from 0",
     "sig": "from : int -> Lali<int>\ntake : int -> Lali<'a> -> 'a list\nmap : ('a -> 'b) -> Lali<'a> -> Lali<'b>\nfilter : ('a -> bool) -> Lali<'a> -> Lali<'a>",
     "out": "> take 5 (from 7)\nit: int list = [7; 8; 9; 10; 11]\n\n> take 5 (filter (fun x -> x % 2 = 0) nat)\nit: int list = [0; 2; 4; 6; 8]\n\n> take 5 (map (fun x -> x * x) nat)\nit: int list = [0; 1; 4; 9; 16]"
    }
   ]
  },
  {
   "title": "Modules and signatures",
   "part": "Modules",
   "items": [
    {
     "title": "A module with a type and functions",
     "id": "mod-simple",
     "fn": "module M = ...",
     "for": "Collect a type and its functions under one name.",
     "words": "module open namespace modul saml functions",
     "note": [],
     "link": [],
     "see": "cmp:mod-signature",
     "code": "module Stack =\n  type Stack<'a> = S of 'a list\n\n  let empty = S []\n  let push x (S xs) = S (x::xs)\n  let pop (S xs) =\n    match xs with\n    | []      -> failwith \"Empty stack\"\n    | x::rest -> (x, S rest)",
     "sig": "",
     "out": "> Stack.push 2 (Stack.push 1 Stack.empty)\nit: Stack.Stack<int> = S [2; 1]\n\n> Stack.pop (Stack.push 2 (Stack.push 1 Stack.empty))\nit: int * Stack.Stack<int> = (2, S [1])\n\n> Stack.pop (Stack.empty: Stack.Stack<int>)\nSystem.Exception: Empty stack"
    },
    {
     "title": "Signature and implementation in two files",
     "id": "mod-signature",
     "fn": "",
     "for": "The signature file (.fsi) says what users can see. The implementation file (.fs) says how it is done.",
     "words": "signature fsi interface hide abstract val signatur skjul grænseflade",
     "note": [
      "`type Vector` without = hides the constructor. Users must then use make and coord.",
      "Everything in the signature must be in the implementation, with the same types."
     ],
     "link": [],
     "see": "cmp:mod-signature",
     "code": "// file: Vector.fsi\nmodule Vector\ntype Vector\nval make    : double * double -> Vector\nval coord   : Vector -> double * double\nval add     : Vector * Vector -> Vector\nval dotprod : Vector * Vector -> double\nval norm    : Vector -> double\n// file: Vector.fs\nmodule Vector\ntype Vector = V of double * double\nlet make (x, y) = V(x, y)\nlet coord (V(x, y)) = (x, y)\nlet add (V(a1, a2), V(b1, b2)) = V(a1 + b1, a2 + b2)\nlet dotprod (V(a1, a2), V(b1, b2)) = a1 * b1 + a2 * b2\nlet norm v = sqrt (dotprod (v, v))\n// file: Program.fsx\nopen Vector\nlet v = add (make (1.0, 2.0), make (2.0, 2.0))",
     "sig": "",
     "out": "> coord v\nit: double * double = (3.0, 4.0)\n\n> norm v\nit: double = 5.0"
    },
    {
     "title": "Operators on your own type",
     "id": "mod-operators",
     "fn": "static member (+) (a: T, b: T) = ...",
     "for": "Overload +, - and * so they work on a type you made.",
     "words": "operator overload static member plus minus times type augmentation sealed overlæsning",
     "note": [
      "In the signature, write [<Sealed>] before a type with members."
     ],
     "link": [],
     "see": "cmp:mod-signature",
     "code": "// file: Vector.fsi\nmodule Vector\n[<Sealed>]\ntype Vector =\n  static member (+) : Vector * Vector -> Vector\n  static member (*) : double * Vector -> Vector\n  static member (*) : Vector * Vector -> double\nval make  : double * double -> Vector\nval coord : Vector -> double * double\n// file: Vector.fs\nmodule Vector\ntype Vector =\n  | V of double * double\n  static member (+) (V(x1, y1), V(x2, y2)) = V(x1 + x2, y1 + y2)\n  static member (*) (a, V(x, y))           = V(a * x, a * y)\n  static member (*) (V(x1, y1), V(x2, y2)) = x1 * x2 + y1 * y2\nlet make (x, y) = V(x, y)\nlet coord (V(x, y)) = (x, y)\n// file: Program.fsx\nlet a = Vector.make (1.0, -2.0)\nlet b = Vector.make (3.0, 4.0)\nlet c = 2.0 * a + b",
     "sig": "",
     "out": "> Vector.coord c\nit: double * double = (5.0, 0.0)\n\n> a * b\nit: double = -5.0"
    },
    {
     "title": "Show a value your own way",
     "id": "mod-tostring",
     "fn": "override t.ToString() = ...",
     "for": "Decides what `string x` gives. Useful when the constructor is hidden.",
     "words": "tostring override string print pretty vis udskriv",
     "note": [],
     "link": [],
     "see": "cmp:mod-signature",
     "code": "type Time =\n  | T of int                          // minutes since midnight\n  override t.ToString() =\n    match t with\n    | T m -> sprintf \"%02d:%02d\" (m / 60) (m % 60)",
     "sig": "",
     "out": "> string (T 545)\nit: string = \"09:05\""
    }
   ]
  },
  {
   "title": "Complete modules",
   "part": "Modules",
   "items": [
    {
     "title": "Fractions that are always shortened",
     "id": "mod-rational",
     "fn": "",
     "for": "The invariant is kept by one function that every result goes through.",
     "words": "rational fraction module invariant brøk forkort unique representation",
     "note": [],
     "link": [],
     "see": "exam-dec25-6 model-fraction cmp:mod-abstract",
     "code": "// file: Rational.fsi\nmodule Rational\n[<Sealed>]\ntype Rational =\n  static member (+) : Rational * Rational -> Rational\n  static member (-) : Rational * Rational -> Rational\n  static member (*) : Rational * Rational -> Rational\n  static member (/) : Rational * Rational -> Rational\nval make   : int * int -> Rational\nval toPair : Rational -> int * int\n// file: Rational.fs\nmodule Rational\nlet rec private gcd a b = if b = 0 then a else gcd b (a % b)\n\n// invariant: the denominator is positive, and gcd is 1\nlet private canc (p, q) =\n  if q = 0 then failwith \"Division by zero\"\n  else\n    let s = if p * q < 0 then -1 else 1\n    let (a, b) = (abs p, abs q)\n    let g = gcd a b\n    (s * a / g, b / g)\n\ntype Rational =\n  | Q of int * int\n  static member (+) (Q(a, b), Q(c, d)) = Q (canc (a * d + c * b, b * d))\n  static member (-) (Q(a, b), Q(c, d)) = Q (canc (a * d - c * b, b * d))\n  static member (*) (Q(a, b), Q(c, d)) = Q (canc (a * c, b * d))\n  static member (/) (Q(a, b), Q(c, d)) = Q (canc (a * d, b * c))\nlet make (a, b) = Q (canc (a, b))\nlet toPair (Q(a, b)) = (a, b)\n// file: Program.fsx\nlet half = Rational.make (1, 2)\nlet third = Rational.make (-2, -6)",
     "sig": "",
     "out": "> Rational.toPair (half - third)\nit: int * int = (1, 6)\n\n> Rational.toPair (half / third)\nit: int * int = (3, 2)\n\n> Rational.make (2, 4) = half\nit: bool = true\n\n> Rational.make (1, 0)\nSystem.Exception: Division by zero"
    },
    {
     "title": "Polynomials without zeros at the end",
     "id": "mod-poly",
     "fn": "",
     "for": "The invariant is that the last coefficient is not 0, so two equal polynomials have the same list.",
     "words": "polynomial module invariant polynomium zeros legal representation",
     "note": [],
     "link": [],
     "see": "model-poly cmp:mod-abstract",
     "code": "// file: Polynomial.fsi\nmodule Polynomial\n[<Sealed>]\ntype Poly =\n  static member (+) : Poly * Poly -> Poly\n  static member (*) : Poly * Poly -> Poly\nval ofList : int list -> Poly\nval toList : Poly -> int list\nval eval   : int -> Poly -> int\n// file: Polynomial.fs\nmodule Polynomial\nlet private prune xs =\n  List.rev (List.skipWhile (fun a -> a = 0) (List.rev xs))\n\nlet rec private add p q =\n  match (p, q) with\n  | ([], _)        -> q\n  | (_, [])        -> p\n  | (a::pt, b::qt) -> (a + b) :: add pt qt\n\nlet rec private mul p q =\n  match p with\n  | []    -> []\n  | a::pt -> add (List.map (fun b -> a * b) q) (0 :: mul pt q)\n\n[<StructuralEquality; NoComparison>]\ntype Poly =\n  | P of int list\n  static member (+) (P p, P q) = P (prune (add p q))\n  static member (*) (P p, P q) = P (prune (mul p q))\nlet ofList xs = P (prune xs)\nlet toList (P p) = p\nlet eval x (P p) = List.foldBack (fun a acc -> a + x * acc) p 0\n// file: Program.fsx\nlet p = Polynomial.ofList [3; 3]\nlet q = Polynomial.ofList [2; -3]",
     "sig": "",
     "out": "> Polynomial.toList (p + q)\nit: int list = [5]\n\n> Polynomial.toList (p * q)\nit: int list = [6; -3; -9]"
    },
    {
     "title": "Queue with two lists",
     "id": "mod-queue",
     "fn": "",
     "for": "Put in at the back and take out at the front, in constant time on average. The representation is hidden.",
     "words": "queue kø fifo enqueue dequeue abstract data type two lists",
     "note": [],
     "link": [],
     "see": "cmp:mod-abstract",
     "code": "// file: Queue.fsi\nmodule Queue\n[<Sealed>]\ntype Queue<'a>\nval empty   : Queue<'a>\nval put     : 'a -> Queue<'a> -> Queue<'a>\nval get     : Queue<'a> -> ('a * Queue<'a>) option\nval toList  : Queue<'a> -> 'a list\n// file: Queue.fs\nmodule Queue\ntype Queue<'a> = Q of 'a list * 'a list      // front, and back in reverse order\nlet empty = Q ([], [])\nlet put x (Q(front, back)) = Q (front, x::back)\nlet rec get q =\n  match q with\n  | Q ([], [])        -> None\n  | Q ([], back)      -> get (Q (List.rev back, []))\n  | Q (x::rest, back) -> Some (x, Q (rest, back))\nlet toList (Q(front, back)) = front @ List.rev back\n// file: Program.fsx\nlet q = Queue.put 3 (Queue.put 2 (Queue.put 1 Queue.empty))",
     "sig": "",
     "out": "> Queue.toList q\nit: int list = [1; 2; 3]\n\n> Option.map fst (Queue.get q)\nit: int option = Some 1"
    },
    {
     "title": "Two representations in one type",
     "id": "mod-tworep",
     "fn": "",
     "for": "One constructor for each representation, and functions that convert only when it is needed.",
     "words": "two representations convert temperature complex polar celsius konverter",
     "note": [],
     "link": [],
     "see": "exam-may26-6 cmp:mod-abstract",
     "code": "type Temp =\n  | Celsius of float\n  | Fahrenheit of float\n\nlet toC t =\n  match t with\n  | Celsius c    -> c\n  | Fahrenheit f -> (f - 32.0) / 1.8\n\nlet average t1 t2 =\n  match (t1, t2) with\n  | (Fahrenheit a, Fahrenheit b) -> Fahrenheit ((a + b) / 2.0)    // same: no conversion\n  | _                            -> Celsius ((toC t1 + toC t2) / 2.0)",
     "sig": "toC : Temp -> float\naverage : Temp -> Temp -> Temp",
     "out": "> average (Fahrenheit 50.0) (Fahrenheit 70.0)\nit: Temp = Fahrenheit 60.0\n\n> average (Celsius 10.0) (Fahrenheit 68.0)\nit: Temp = Celsius 15.0"
    }
   ]
  },
  {
   "title": "Types: derive and explain",
   "part": "Types and proofs",
   "items": [
    {
     "title": "Type derivation: a template you can copy",
     "id": "typ-template",
     "fn": "",
     "for": "The text of a full answer to \"why is this the most general type?\", shown for map.",
     "words": "derive type derivation inference principal most general type explain typeudledning begrund template skabelon",
     "note": [
      "Three parts give the points: a type variable for each argument, a constraint with its reason for each part of the code, and a last line that says no more constraints exist."
     ],
     "link": [],
     "see": "exam-dec26-12 exam-dec25-types exam-may26-types cmp:typ-inference",
     "code": "let rec map f xs =\n  match xs with\n  | []      -> []                     // (1)\n  | x::tail -> f x :: map f tail      // (2)\n\n// Let f : t1, xs : t2 and the result of map f xs : t3, so map : t1 -> t2 -> t3.\n//\n// - In (1), xs is matched with [], so xs is a list: t2 = 'a list, where 'a is new.\n// - In (1), the result is [], so t3 = 'b list, where 'b is new.\n// - In (2), xs : 'a list is matched with x::tail, so x : 'a and tail : 'a list.\n// - f is applied to x, so f is a function: t1 = 'a -> t4, and f x : t4.\n// - map f tail is a recursive call. Its arguments have the types t1 and 'a list,\n//   as required, and its type is t3 = 'b list.\n// - :: requires an element and a list of the same type: f x : 'b, so t4 = 'b.\n// - The result of (2) is then 'b list, the same as in (1).\n//\n// There are no more constraints, so 'a and 'b can be any types. The most general type is\n//   map : ('a -> 'b) -> 'a list -> 'b list",
     "sig": "map : ('a -> 'b) -> 'a list -> 'b list",
     "out": "> map (fun x -> x > 1) [1; 2; 3]\nit: bool list = [false; true; true]"
    },
    {
     "title": "What each piece of code says about the types",
     "id": "typ-rules",
     "fn": "",
     "for": "Look up a construct, and copy the constraint it gives.",
     "words": "rules constraints typing regler typeregler equality comparison overview",
     "note": [],
     "link": [],
     "see": "cmp:typ-inference",
     "code": "// if e0 then e1 else e2     e0 : bool, and e1 and e2 have the same type\n// match e with p1 -> e1 ... e and all patterns have the same type; all results have the same type\n// []                        'a list, with 'a new\n// x::xs                     x : 'a, xs : 'a list, and the whole is 'a list\n// xs @ ys                   both 'a list\n// (e1, e2)                  t1 * t2\n// f x                       f : t1 -> t2, x : t1, and the whole is t2\n// fun x -> e                t1 -> t2, where x : t1 and e : t2\n// a = b, a <> b             same type, and 'a : equality\n// a < b, max a b            same type, and 'a : comparison\n// a + b, a * b              same type; int if nothing else is known\n// a && b, a || b, not a     bool\n// f >> g                    f : 'a -> 'b, g : 'b -> 'c, and the whole is 'a -> 'c\nlet f1 a b c = if a b then b else c\nlet f2 x y z = x (y z)\nlet f3 x ys = List.exists (fun (a, b) -> a = x && b) ys\nlet f4 xs = List.fold (fun acc x -> max acc x) (List.head xs) xs",
     "sig": "f1 : ('a -> bool) -> 'a -> 'a -> 'a\nf2 : ('a -> 'b) -> ('c -> 'a) -> 'c -> 'b\nf3 : 'a -> ('a * bool) list -> bool when 'a: equality\nf4 : 'a list -> 'a when 'a: comparison",
     "out": "> f3 1 [(1, false); (1, true)]\nit: bool = true\n\n> f4 [3; 9; 4]\nit: int = 9"
    },
    {
     "title": "Types of common functions, to practise on",
     "id": "typ-practice",
     "fn": "",
     "for": "Cover the types and work them out yourself, then compare.",
     "words": "practice types øvelse signature infer",
     "note": [],
     "link": [],
     "see": "cmp:typ-inference",
     "code": "let g1 f x = f (f x)\nlet g2 f g x = (f x, g x)\nlet g3 f (x, y) = f y x\nlet rec g4 p xs =\n  match xs with\n  | []                   -> None\n  | (a, b)::_ when p a   -> Some b\n  | _::rest              -> g4 p rest\nlet rec g5 f xs ys =\n  match (xs, ys) with\n  | (x::xt, y::yt) -> f x y :: g5 f xt yt\n  | _              -> []\nlet g6 x = fun y -> [x; y]",
     "sig": "g1 : ('a -> 'a) -> 'a -> 'a\ng2 : ('a -> 'b) -> ('a -> 'c) -> 'a -> 'b * 'c\ng3 : ('a -> 'b -> 'c) -> 'b * 'a -> 'c\ng4 : ('a -> bool) -> ('a * 'b) list -> 'b option\ng5 : ('a -> 'b -> 'c) -> 'a list -> 'b list -> 'c list\ng6 : 'a -> 'a -> 'a list",
     "out": "> g4 (fun n -> n > 1) [(1, \"a\"); (2, \"b\")]\nit: string option = Some \"b\""
    },
    {
     "title": "Find expressions with a given type",
     "id": "typ-instance",
     "fn": "",
     "for": "\"Give e1 and e2 so that f e1 e2 has the type ...\": choose values for the type variables, then write the simplest expression of each type.",
     "words": "instance expressions of type int -> int list find udtryk af type",
     "note": [
      "To get exactly (int -> int) list and not something more general, use an operation that only fits int, such as x + 1."
     ],
     "link": [],
     "see": "cmp:typ-inference",
     "code": "let rec map f xs =\n  match xs with\n  | []      -> []\n  | x::tail -> f x :: map f tail\n\n// wanted: map e1 e2 : (int -> int) list\n// 'b must be int -> int. 'a can be anything; choose int.\nlet e1 = fun a -> (fun x -> x + a)      // int -> int -> int\nlet e2 = [1; 2]                         // int list\nlet result = map e1 e2\n\n// simple expressions of some types\nlet v1 = (fun x -> x + 1)               // int -> int\nlet v2 = [fun x -> x + 1]               // (int -> int) list\nlet v3 = (fun x -> x > 0)               // int -> bool\nlet v4 = Some [(1, \"a\")]                // (int * string) list option\nlet v5 = (fun f -> f 1 + 1)             // (int -> int) -> int",
     "sig": "map : ('a -> 'b) -> 'a list -> 'b list\ne1 : int -> int -> int\nresult : (int -> int) list\nv1 : int -> int\nv2 : (int -> int) list\nv3 : int -> bool\nv5 : (int -> int) -> int",
     "out": "> List.map (fun h -> h 10) result\nit: int list = [11; 12]"
    },
    {
     "title": "Type annotations",
     "id": "typ-annotate",
     "fn": "",
     "for": "Write a type when F# chooses the wrong one, or when the task gives the type.",
     "words": "annotation annotate explicit type float default int constraint when comparison angiv",
     "note": [],
     "link": [],
     "see": "cmp:typ-inference",
     "code": "let square (x: float) = x * x             // the argument\nlet square2 x : float = x * x             // the result\nlet empty : int list = []\n\nlet isLarger<'a when 'a: comparison> (x: 'a) (y: 'a) = x > y\n\nlet withMember (s: string) = s.Length     // needed before .Length",
     "sig": "square : float -> float\nsquare2 : float -> float\nisLarger : 'a -> 'a -> bool when 'a: comparison\nwithMember : string -> int",
     "out": "> square 3.0\nit: float = 9.0\n\n> isLarger \"b\" \"a\"\nit: bool = true"
    }
   ]
  },
  {
   "title": "Proofs and explanations",
   "part": "Types and proofs",
   "items": [
    {
     "title": "Proof by induction on lists: a template",
     "id": "rea-induction",
     "fn": "",
     "for": "Prove that a property holds for all lists. The base case is [], and the step goes from tail to x::tail.",
     "words": "induction proof structural prove bevis induktion hypothesis append length",
     "note": [],
     "link": [],
     "see": "cmp:rea-induction",
     "code": "let rec length xs =\n  match xs with\n  | []      -> 0                    // L1\n  | _::tail -> 1 + length tail      // L2\n\nlet rec append xs ys =\n  match xs with\n  | []      -> ys                   // A1\n  | x::tail -> x :: append tail ys  // A2\n\n// Claim: length (append xs ys) = length xs + length ys, for all lists xs and ys.\n// Proof by structural induction on xs.\n//\n// Base case, xs = []:\n//   length (append [] ys)\n//   = length ys                          (A1)\n//   = 0 + length ys\n//   = length [] + length ys              (L1)\n//\n// Step, xs = x::tail.\n// Induction hypothesis: length (append tail ys) = length tail + length ys.\n//   length (append (x::tail) ys)\n//   = length (x :: append tail ys)       (A2)\n//   = 1 + length (append tail ys)        (L2)\n//   = 1 + length tail + length ys        (induction hypothesis)\n//   = length (x::tail) + length ys       (L2)\n//\n// So the claim holds for all xs.",
     "sig": "length : 'a list -> int\nappend : 'a list -> 'a list -> 'a list",
     "out": "> length (append [1; 2] [3]) = length [1; 2] + length [3]\nit: bool = true"
    },
    {
     "title": "Proof that an accumulator version is correct",
     "id": "rea-accumulator",
     "fn": "",
     "for": "Prove a more general claim, for every value of the accumulator.",
     "words": "accumulator proof correct induction factorial reverse bevis akkumulator equal",
     "note": [],
     "link": [],
     "see": "cmp:rea-induction",
     "code": "let rec fact n = if n = 0 then 1 else n * fact (n - 1)\nlet rec factA (n, acc) = if n = 0 then acc else factA (n - 1, n * acc)\n\n// Claim: factA (n, acc) = fact n * acc, for all n >= 0 and all acc.\n// Proof by induction on n.\n//\n// n = 0:   factA (0, acc) = acc = 1 * acc = fact 0 * acc.\n//\n// n > 0.   Induction hypothesis: factA (n-1, a) = fact (n-1) * a, for all a.\n//   factA (n, acc)\n//   = factA (n-1, n * acc)               (definition)\n//   = fact (n-1) * (n * acc)             (hypothesis with a = n * acc)\n//   = (n * fact (n-1)) * acc\n//   = fact n * acc                       (definition)\n//\n// With acc = 1: factA (n, 1) = fact n.",
     "sig": "fact : int -> int\nfactA : int * int -> int",
     "out": "> List.forall (fun n -> factA (n, 3) = fact n * 3) [0 .. 10]\nit: bool = true"
    },
    {
     "title": "Proof by induction on trees",
     "id": "rea-tree",
     "fn": "",
     "for": "One induction hypothesis for each subtree.",
     "words": "tree induction structural proof mirror size bevis træ",
     "note": [],
     "link": [],
     "see": "cmp:rea-induction",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec size t =\n  match t with\n  | Lf          -> 0                              // S1\n  | Nd(l, _, r) -> size l + 1 + size r            // S2\nlet rec mirror t =\n  match t with\n  | Lf          -> Lf                             // M1\n  | Nd(l, a, r) -> Nd(mirror r, a, mirror l)      // M2\n\n// Claim: size (mirror t) = size t, for all trees t.\n//\n// t = Lf:  size (mirror Lf) = size Lf              (M1)\n//\n// t = Nd(l, a, r).\n// Induction hypotheses: size (mirror l) = size l and size (mirror r) = size r.\n//   size (mirror (Nd(l, a, r)))\n//   = size (Nd(mirror r, a, mirror l))             (M2)\n//   = size (mirror r) + 1 + size (mirror l)        (S2)\n//   = size r + 1 + size l                          (both hypotheses)\n//   = size (Nd(l, a, r))                           (S2)",
     "sig": "size : Tree<'a> -> int\nmirror : Tree<'a> -> Tree<'a>",
     "out": "> size (mirror (Nd(Lf, 1, Nd(Lf, 2, Lf)))) = size (Nd(Lf, 1, Nd(Lf, 2, Lf)))\nit: bool = true"
    },
    {
     "title": "Evaluation step by step",
     "id": "rea-evaluate",
     "fn": "",
     "for": "How to write the steps when a task asks how an expression is evaluated.",
     "words": "evaluation steps trace reduce environment evaluering trin beregning pending",
     "note": [],
     "link": [],
     "see": "cmp:rea-induction",
     "code": "let rec sum xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum tail\n\n// sum [1; 2; 3]\n// = 1 + sum [2; 3]\n// = 1 + (2 + sum [3])\n// = 1 + (2 + (3 + sum []))\n// = 1 + (2 + (3 + 0))           three additions wait on the stack: not tail-recursive\n// = 6\n\nlet rec sumA acc xs =\n  match xs with\n  | []      -> acc\n  | x::tail -> sumA (acc + x) tail\n\n// sumA 0 [1; 2; 3]\n// = sumA 1 [2; 3]\n// = sumA 3 [3]\n// = sumA 6 []                   nothing waits: tail-recursive\n// = 6",
     "sig": "sum : int list -> int\nsumA : int -> int list -> int",
     "out": "> (sum [1; 2; 3], sumA 0 [1; 2; 3])\nit: int * int = (6, 6)"
    },
    {
     "title": "Which calls are tail calls?",
     "id": "rea-tail",
     "fn": "",
     "for": "A call is a tail call when nothing is left to do after it.",
     "words": "is it tail recursive call position halekald explain which begrund not tail recursive",
     "note": [
      "Not in tail position: the argument of a function or a constructor, a side of an operator such as + or ::, the condition of if, and the e in `match e with`."
     ],
     "link": [],
     "see": "cmp:rea-induction",
     "code": "let rec a n = if n = 0 then 0 else a (n - 1)          // yes\nlet rec b n = if n = 0 then 0 else 1 + b (n - 1)      // no: 1 + waits\nlet rec c xs =                                        // no: :: waits\n  match xs with\n  | []      -> []\n  | x::tail -> x :: c tail\nlet rec d p xs =                                      // yes: && and || end with a tail call\n  match xs with\n  | []      -> true\n  | x::tail -> p x && d p tail\nlet rec e n k = if n = 0 then k 0                     // yes: the work is in the continuation\n                else e (n - 1) (fun v -> k (v + 1))",
     "sig": "a : int -> int\nb : int -> int\nc : 'a list -> 'a list\nd : ('a -> bool) -> 'a list -> bool\ne : int -> (int -> 'a) -> 'a",
     "out": "> (a 5, b 5, c [1; 2], d (fun x -> x > 0) [1; 2], e 5 id)\nit: int * int * int list * bool * int = (0, 5, [1; 2], true, 5)"
    },
    {
     "title": "Test a property on many inputs",
     "id": "rea-property",
     "fn": "",
     "for": "Say what must be true for every input, and try it on a lot of them.",
     "words": "property test testing random fscheck afprøvning egenskab",
     "note": [],
     "link": [],
     "see": "cmp:rea-induction",
     "code": "let rec insert x ys =\n  match ys with\n  | []               -> [x]\n  | y::_ when x <= y -> x::ys\n  | y::tail          -> y :: insert x tail\nlet sort xs = List.foldBack insert xs []\n\n// all lists of length n with elements from xs\nlet rec listsOf n xs =\n  if n = 0 then [[]]\n  else List.collect (fun ys -> List.map (fun x -> x::ys) xs) (listsOf (n - 1) xs)\n\nlet isSorted xs = List.forall (fun (a, b) -> a <= b) (List.pairwise xs)\nlet sameElements xs ys = List.countBy id xs |> Set.ofList = (List.countBy id ys |> Set.ofList)\nlet prop xs = isSorted (sort xs) && sameElements xs (sort xs)",
     "sig": "insert : 'a -> 'a list -> 'a list when 'a: comparison\nsort : 'a list -> 'a list when 'a: comparison\nlistsOf : int -> 'a list -> 'a list list\nisSorted : 'a list -> bool when 'a: comparison\nsameElements : 'a list -> 'a list -> bool when 'a: comparison\nprop : 'a list -> bool when 'a: comparison",
     "out": "> List.length (listsOf 4 [1; 2; 3])\nit: int = 81\n\n> List.forall prop (listsOf 4 [1; 2; 3])\nit: bool = true"
    }
   ]
  },
  {
   "title": "Lambda calculus in F#",
   "part": "Types and proofs",
   "items": [
    {
     "title": "Booleans and numbers as functions",
     "id": "lam-church",
     "fn": "",
     "for": "The encodings from the lecture, written so F# can run them.",
     "words": "lambda calculus church encoding boolean number successor kodning beta reduction",
     "note": [],
     "link": [],
     "see": "cmp:rea-lambda",
     "code": "let tru  = fun x y -> x\nlet fls  = fun x y -> y\nlet notC b = fun x y -> b y x\nlet andC b1 b2 = fun x y -> b1 (b2 x y) y\nlet orC b1 b2 = fun x y -> b1 x (b2 x y)\nlet toBool b = b true false\n\n// the number n is \"use f n times\"\nlet zero = fun f x -> x\nlet succ n = fun f x -> f (n f x)\nlet plus m n = fun f x -> m f (n f x)\nlet times m n = fun f x -> m (n f) x\nlet toInt n = n (fun k -> k + 1) 0",
     "sig": "tru : 'a -> 'b -> 'a\nfls : 'a -> 'b -> 'b\nnotC : ('a -> 'b -> 'c) -> 'b -> 'a -> 'c\nandC : ('a -> 'b -> 'c) -> ('d -> 'b -> 'a) -> 'd -> 'b -> 'c\norC : ('a -> 'b -> 'c) -> ('a -> 'd -> 'b) -> 'a -> 'd -> 'c\ntoBool : (bool -> bool -> 'a) -> 'a\nzero : 'a -> 'b -> 'b\nsucc : (('a -> 'b) -> 'c -> 'a) -> ('a -> 'b) -> 'c -> 'b\nplus : ('a -> 'b -> 'c) -> ('a -> 'd -> 'b) -> 'a -> 'd -> 'c\ntimes : ('a -> 'b -> 'c) -> ('d -> 'a) -> 'd -> 'b -> 'c\ntoInt : ((int -> int) -> int -> 'a) -> 'a",
     "out": "> toBool (andC tru (notC fls))\nit: bool = true\n\n> toInt (plus (succ (succ zero)) (succ zero))\nit: int = 3\n\n> toInt (times (succ (succ zero)) (succ (succ (succ zero))))\nit: int = 6"
    },
    {
     "title": "Lambda terms as a data type",
     "id": "lam-terms",
     "fn": "",
     "for": "Free variables, substitution and reduction to normal form.",
     "words": "lambda term beta reduction substitution free variables alpha rename normal form reduktion",
     "note": [],
     "link": [],
     "see": "cmp:rea-lambda",
     "code": "type Term =\n  | Var of string\n  | Lam of string * Term\n  | App of Term * Term\n\nlet rec free t =\n  match t with\n  | Var x      -> Set.singleton x\n  | Lam(x, e)  -> Set.remove x (free e)\n  | App(a, b)  -> Set.union (free a) (free b)\n\nlet rec fresh x used = if Set.contains x used then fresh (x + \"'\") used else x\n\n// t with s in the place of x, renaming where a variable would be captured\nlet rec subst x s t =\n  match t with\n  | Var y              -> if x = y then s else t\n  | App(a, b)          -> App(subst x s a, subst x s b)\n  | Lam(y, _) when x = y -> t\n  | Lam(y, e) ->\n      let z = fresh y (Set.union (free s) (Set.remove y (free e)))\n      Lam(z, subst x s (subst y (Var z) e))\n\n// one step, outermost and leftmost first\nlet rec step t =\n  match t with\n  | App(Lam(x, e), s) -> Some (subst x s e)\n  | App(a, b) ->\n      match step a with\n      | Some a1 -> Some (App(a1, b))\n      | None    -> Option.map (fun b1 -> App(a, b1)) (step b)\n  | Lam(x, e) -> Option.map (fun e1 -> Lam(x, e1)) (step e)\n  | Var _     -> None\n\nlet rec normal t =                      // does not stop when there is no normal form\n  match step t with\n  | None    -> t\n  | Some t1 -> normal t1",
     "sig": "free : Term -> Set<string>\nfresh : string -> Set<string> -> string\nsubst : string -> Term -> Term -> Term\nstep : Term -> Term option\nnormal : Term -> Term",
     "out": "> normal (App(App(Lam(\"x\", Lam(\"y\", Var \"x\")), Var \"a\"), Var \"b\"))\nit: Term = Var \"a\"\n\n> normal (App(Lam(\"x\", Lam(\"y\", App(Var \"x\", Var \"y\"))), Var \"y\"))\nit: Term = Lam (\"y'\", App (Var \"y\", Var \"y'\"))"
    },
    {
     "title": "Recursion without rec",
     "id": "lam-fix",
     "fn": "",
     "for": "The fixed point function turns a function with \"the recursive call as an argument\" into a recursive one.",
     "words": "fixpoint fixed point combinator y recursion rekursion fikspunkt",
     "note": [],
     "link": [],
     "see": "cmp:rea-lambda",
     "code": "let rec fix f x = f (fix f) x\n\nlet fact = fix (fun self n -> if n = 0 then 1 else n * self (n - 1))",
     "sig": "fix : (('a -> 'b) -> 'a -> 'b) -> 'a -> 'b\nfact : (int -> int)",
     "out": "> fact 5\nit: int = 120"
    }
   ]
  },
  {
   "title": "Errors from the compiler",
   "part": "When it goes wrong",
   "items": [
    {
     "title": "int and float mixed",
     "id": "bug-intfloat",
     "fn": "",
     "for": "Both sides of an operator must have the same type.",
     "words": "FS0001 FS0043 type int does not match float blande heltal kommatal",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let half n = 0.5 * n\nlet r = half 3.0 + float (List.length [1; 2])",
     "bad": "let half n = 0.5 * n\nlet r = half 3 + List.length [1; 2]",
     "sig": "half : float -> float",
     "out": "> r\nit: float = 3.5",
     "msg": "error FS0001: The type 'int' does not match the type 'float'"
    },
    {
     "title": "Missing rec",
     "id": "bug-rec",
     "fn": "",
     "for": "A function that calls itself needs `let rec`.",
     "words": "FS0039 not defined rec recursive undefined ikke defineret",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let rec sum xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum tail",
     "bad": "let sum xs =\n  match xs with\n  | []      -> 0\n  | x::tail -> x + sum tail",
     "sig": "sum : int list -> int",
     "out": "> sum [1; 2; 3]\nit: int = 6",
     "msg": "error FS0039: The value or constructor 'sum' is not defined."
    },
    {
     "title": "Incomplete pattern match",
     "id": "bug-incomplete",
     "fn": "",
     "for": "A warning, not an error, but the program stops if the missing case comes up. The message names the missing case.",
     "words": "FS0025 incomplete matches warning advarsel mangler case tilfælde",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let rec last xs =\n  match xs with\n  | []      -> failwith \"Empty list\"\n  | [x]     -> x\n  | _::tail -> last tail",
     "bad": "let rec last xs =\n  match xs with\n  | [x]     -> x\n  | _::tail -> last tail",
     "sig": "last : 'a list -> 'a",
     "out": "> last [1; 2; 3]\nit: int = 3",
     "msg": "warning FS0025: Incomplete pattern matches on this expression. For example, the value '[]' may indicate a case not covered by the pattern(s)."
    },
    {
     "title": "Rule that is never used",
     "id": "bug-unreachable",
     "fn": "",
     "for": "An earlier pattern catches everything. Put the special case first.",
     "words": "FS0026 rule never matched order rækkefølge wildcard variable pattern",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let f n =\n  match n with\n  | 0 -> \"zero\"\n  | _ -> \"other\"",
     "bad": "let f n =\n  match n with\n  | _ -> \"other\"\n  | 0 -> \"zero\"",
     "sig": "f : int -> string",
     "out": "> (f 0, f 5)\nit: string * string = (\"zero\", \"other\")",
     "msg": "warning FS0026: This rule will never be matched"
    },
    {
     "title": "A variable in a pattern does not compare",
     "id": "bug-patternvar",
     "fn": "",
     "for": "A name in a pattern is a new variable that matches everything. Use `when` to compare with a value you have.",
     "words": "shadow pattern variable when compare always first wrong result forkert altid",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let rec remove y xs =\n  match xs with\n  | []                 -> []\n  | x::tail when x = y -> tail\n  | x::tail            -> x :: remove y tail",
     "bad": "let rec remove y xs =\n  match xs with\n  | []      -> []\n  | y::tail -> tail\n  | x::tail -> x :: remove y tail",
     "sig": "remove : 'a -> 'a list -> 'a list when 'a: equality",
     "out": "> remove 2 [1; 2; 3]\nit: int list = [1; 3]",
     "msg": "warning FS0026: This rule will never be matched"
    },
    {
     "title": "Branches with different types",
     "id": "bug-branches",
     "fn": "",
     "for": "All results of an if or a match must have the same type.",
     "words": "FS0001 branches if else match option same type forskellig type",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let find xs =\n  match xs with\n  | []   -> None\n  | x::_ -> Some (x + 1)",
     "bad": "let find xs =\n  match xs with\n  | []   -> None\n  | x::_ -> x + 1",
     "sig": "find : int list -> int option",
     "out": "> find [4]\nit: int option = Some 5",
     "msg": "error FS0043: The type ''a option' does not match the type 'int'"
    },
    {
     "title": "Commas instead of semicolons in a list",
     "id": "bug-comma",
     "fn": "",
     "for": "[1, 2, 3] is a list with one triple in it.",
     "words": "comma semicolon list tuple komma semikolon FS0001",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let xs = [1; 2; 3]\nlet n = List.sum xs",
     "bad": "let xs = [1, 2, 3]\nlet n = List.sum xs",
     "sig": "",
     "out": "> n\nit: int = 6",
     "msg": "error FS0001: Operator '+' cannot be applied to a tuple type. You may have an unintended extra comma creating a tuple, or the operator may not be in scope. Check that you have opened the correct module or namespace."
    },
    {
     "title": "Tuple argument given to a curried function",
     "id": "bug-tuple",
     "fn": "",
     "for": "f (x, y) and f x y are two different things. The call must match the declaration.",
     "words": "curried tuple argument call function not applied FS0001 FS0003 parenteser",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let add x y = x + y\nlet r : int = add 1 2",
     "bad": "let add x y = x + y\nlet r : int = add (1, 2)",
     "sig": "add : int -> int -> int",
     "out": "> r\nit: int = 3",
     "msg": "error FS0001: This expression was expected to have type\n    'int'    \nbut here has type\n    ''a -> 'c'"
    },
    {
     "title": "Missing parentheses around an argument",
     "id": "bug-parens",
     "fn": "",
     "for": "Function application binds stronger than everything else, so f x - 1 is (f x) - 1.",
     "words": "parentheses precedence negative number argument parentes fact n - 1 minus",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let len xs = List.length (List.filter (fun x -> x > 0) xs)\nlet len2 xs = xs |> List.filter (fun x -> x > 0) |> List.length",
     "bad": "let len xs = List.length List.filter (fun x -> x > 0) xs",
     "sig": "len : int list -> int\nlen2 : int list -> int",
     "out": "> (len [1; -2; 3], len2 [1; -2; 3])\nit: int * int = (2, 2)\n\n> abs (-4) + 1\nit: int = 5",
     "msg": "error FS0003: This value is not a function and cannot be applied. It has type 'int', which does not accept arguments."
    },
    {
     "title": "Wrong indentation",
     "id": "bug-indent",
     "fn": "",
     "for": "The code in a function must be indented, and lines in the same block must start in the same column.",
     "words": "FS0058 FS0010 offside indentation indrykning unexpected",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let area r =\n  let pi = 3.14\n  pi * r * r",
     "bad": "let area r =\n  let pi = 3.14\n pi * r * r",
     "sig": "area : float -> float",
     "out": "> area 2.0\nit: float = 12.56",
     "msg": "error FS0588: The block following this 'let' is unfinished. Every code block is an expression and must have a result. 'let' cannot be the final code element in a block. Consider giving this block an explicit result."
    },
    {
     "title": "match inside match",
     "id": "bug-nested",
     "fn": "",
     "for": "The inner match takes all the cases that follow. Indent it more on its own line, or put parentheses around it.",
     "words": "nested match parentheses inner indlejret parentes",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let f a b =\n  match a with\n  | Some x ->\n      match b with\n      | Some y -> x + y\n      | None   -> x\n  | None -> 0",
     "bad": "let f a b =\n  match a with\n  | Some x -> match b with\n              | Some y -> x + y\n              | None   -> x\n              | []     -> 0\n  | None   -> 0",
     "sig": "f : int option -> int option -> int",
     "out": "> f (Some 1) (Some 2)\nit: int = 3",
     "msg": "error FS0001: This expression was expected to have type\n    ''a option'    \nbut here has type\n    ''c list'"
    },
    {
     "title": "Value restriction",
     "id": "bug-value",
     "fn": "",
     "for": "A function made without its last argument cannot be polymorphic. Write the argument.",
     "words": "FS0030 value restriction generic polymorphic partial application værdirestriktion",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let heads xss = List.map List.head xss",
     "bad": "let heads = List.map List.head",
     "sig": "heads : 'a list list -> 'a list",
     "out": "> heads [[1; 2]; [3]]\nit: int list = [1; 3]\n\n> heads [[\"a\"]]\nit: string list = [\"a\"]",
     "msg": "error FS0030: Value restriction: The value 'heads' has an inferred generic function type\n    val heads: ('_a list list -> '_a list)\nHowever, values cannot have generic type variables like '_a in \"let f: '_a\". You should define 'heads' as a function instead by doing one of the following:\n- Add an explicit parameter that is applied instead of using a partial application \"let f param\"\n- Add a unit parameter like \"let f()\"\n- Write explicit type parameters like \"let f<'a>\"\nor if you do not intend for it to be generic, either:\n- Add an explicit type annotation like \"let f : obj -> obj\"\n- Apply arguments of non-generic types to the function value in later code for type inference like \"do f()\".\nThis error is because a let binding without parameters defines a value, not a function. Values cannot be generic because reading a value is assumed to result in the same everywhere but generic type parameters may invalidate this assumption by enabling type-dependent results."
    },
    {
     "title": "Missing type before .Length",
     "id": "bug-member",
     "fn": "",
     "for": "F# reads from left to right, and must know the type before it can look up a member.",
     "words": "FS0072 lookup object indeterminate type annotation string length",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let size (s: string) = s.Length",
     "bad": "let size s = s.Length",
     "sig": "size : string -> int",
     "out": "> size \"abc\"\nit: int = 3",
     "msg": "error FS0072: The type of this expression could not be inferred before accessing its members. Add a type annotation, e.g. (expr: SomeType), to constrain the type before this point."
    },
    {
     "title": "Functions cannot be compared",
     "id": "bug-equality",
     "fn": "",
     "for": "= needs a type with equality, and < needs comparison. Functions have neither, so compare their results on some inputs instead.",
     "words": "FS0001 equality constraint function compare comparison lighed sammenlign",
     "note": [],
     "link": [],
     "see": "cmp:look-syntax",
     "code": "let f x = x + 1\nlet g x = 1 + x\nlet same = List.forall (fun x -> f x = g x) [0 .. 100]",
     "bad": "let f x = x + 1\nlet g x = 1 + x\nlet same = (f = g)",
     "sig": "f : int -> int\ng : int -> int",
     "out": "> same\nit: bool = true",
     "msg": "error FS0001: The type 'int -> int' does not support the 'equality' constraint because it is a function type"
    }
   ]
  },
  {
   "title": "It compiles, but the result is wrong",
   "part": "When it goes wrong",
   "items": [
    {
     "title": "It never stops, or the stack overflows",
     "id": "bug-loop",
     "fn": "",
     "for": "The argument must get closer to the base case in every call. Check negative numbers too.",
     "words": "stack overflow infinite recursion loop never stops uendelig negative terminate",
     "note": [
      "`fact -1` counts down past 0 and never meets the base case. The process ends with a StackOverflowException."
     ],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let rec factBad n = if n = 0 then 1 else n * factBad (n - 1)\n\nlet rec fact n =\n  if n < 0 then failwith \"Negative number\"\n  elif n = 0 then 1\n  else n * fact (n - 1)",
     "sig": "factBad : int -> int\nfact : int -> int",
     "out": "> fact 5\nit: int = 120\n\n> fact -1\nSystem.Exception: Negative number"
    },
    {
     "title": "The list comes out in the wrong order",
     "id": "bug-order",
     "fn": "",
     "for": "An accumulator with :: reverses the order. So does List.fold with ::.",
     "words": "reversed order wrong accumulator fold foldBack rev omvendt rækkefølge",
     "note": [],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let mapBad f xs = List.fold (fun acc x -> f x :: acc) [] xs\n\nlet map1 f xs = List.rev (List.fold (fun acc x -> f x :: acc) [] xs)\nlet map2 f xs = List.foldBack (fun x acc -> f x :: acc) xs []",
     "sig": "mapBad : ('a -> 'b) -> 'a list -> 'b list\nmap1 : ('a -> 'b) -> 'a list -> 'b list\nmap2 : ('a -> 'b) -> 'a list -> 'b list",
     "out": "> mapBad (fun x -> x * 10) [1; 2; 3]\nit: int list = [30; 20; 10]\n\n> map1 (fun x -> x * 10) [1; 2; 3]\nit: int list = [10; 20; 30]\n\n> map2 (fun x -> x * 10) [1; 2; 3]\nit: int list = [10; 20; 30]"
    },
    {
     "title": "Integer division gives 0",
     "id": "bug-division",
     "fn": "",
     "for": "1 / 2 is 0 with integers. Convert before you divide, not after.",
     "words": "integer division zero wrong float heltalsdivision nul",
     "note": [],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let averageBad xs = float (List.sum xs / List.length xs)\nlet average xs = float (List.sum xs) / float (List.length xs)",
     "sig": "averageBad : int list -> float\naverage : int list -> float",
     "out": "> averageBad [1; 2]\nit: float = 1.0\n\n> average [1; 2]\nit: float = 1.5"
    },
    {
     "title": "The number is too large for int",
     "id": "bug-overflow",
     "fn": "",
     "for": "An int has 32 bits and wraps around without an error. Use float, int64 or bigint.",
     "words": "overflow int64 bigint large factorial overløb stort tal negative",
     "note": [],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let rec fact n = if n = 0 then 1 else n * fact (n - 1)\nlet rec factL (n: int64) = if n = 0L then 1L else n * factL (n - 1L)\nlet rec factB n = if n = 0I then 1I else n * factB (n - 1I)",
     "sig": "fact : int -> int\nfactL : int64 -> int64\nfactB : System.Numerics.BigInteger -> System.Numerics.BigInteger",
     "out": "> fact 17\nit: int = -288522240\n\n> factL 17L\nit: int64 = 355687428096000L\n\n> factB 25I\nit: System.Numerics.BigInteger =\n  15511210043330985984000000 {IsEven = true;\n                              IsOne = false;\n                              IsPowerOfTwo = false;\n                              IsZero = false;\n                              Sign = 1;}"
    },
    {
     "title": "Floats are not exact",
     "id": "bug-float",
     "fn": "",
     "for": "Compare floats with a small tolerance, not with =.",
     "words": "float equality tolerance rounding precision afrunding sammenlign",
     "note": [],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let near a b = abs (a - b) < 1e-9",
     "sig": "near : float -> float -> bool",
     "out": "> 0.1 + 0.2 = 0.3\nit: bool = false\n\n> near (0.1 + 0.2) 0.3\nit: bool = true"
    },
    {
     "title": "The old value did not change",
     "id": "bug-immutable",
     "fn": "",
     "for": "Set.add, Map.add and List functions return a new value. The old one is the same as before.",
     "words": "immutable unchanged map add set add uforanderlig ændrer ikke",
     "note": [],
     "link": [],
     "see": "cmp:look-templates",
     "code": "let m = Map.ofList [(\"a\", 1)]\nlet m2 = Map.add \"b\" 2 m",
     "sig": "",
     "out": "> m\nit: Map<string,int> = map [(\"a\", 1)]\n\n> m2\nit: Map<string,int> = map [(\"a\", 1); (\"b\", 2)]"
    }
   ]
  },
  {
   "title": "December 2026",
   "part": "Exams solved",
   "items": [
    {
     "title": "Task 1: payload, recursively",
     "id": "exam-dec26-1",
     "fn": "",
     "for": "One helper for a list of luggage, with the weight of an unknown piece as an argument. No library functions.",
     "words": "payload pax luggage option airline weight passenger exam eksamen",
     "note": [],
     "link": [],
     "see": "err-option-use list-sum cmp:look-templates",
     "code": "type PAX = List<Option<int>> * List<Option<int>>\n\nlet rec luggage unknown items =\n  match items with\n  | []             -> 0\n  | None::rest     -> unknown + luggage unknown rest\n  | Some n::rest   -> n + luggage unknown rest\n\nlet rec payload (paxs: List<PAX>) =\n  match paxs with\n  | []                    -> 0\n  | (carry, checkin)::rest ->\n      85 + luggage 5 carry + luggage 23 checkin + payload rest",
     "sig": "luggage : int -> int option list -> int\npayload : List<PAX> -> int",
     "out": "> payload [([None], [Some 15])]\nit: int = 105\n\n> payload [([None], [Some 15]); ([Some 3; Some 4], [None; None])]\nit: int = 243"
    },
    {
     "title": "Task 2: payload with higher-order functions",
     "id": "exam-dec26-2",
     "fn": "",
     "for": "The same without recursion.",
     "words": "payloadHOL fold sumBy option higher order exam eksamen",
     "note": [],
     "link": [],
     "see": "fold-pairs choose-hol cmp:look-templates",
     "code": "type PAX = List<Option<int>> * List<Option<int>>\n\nlet luggage unknown items =\n  List.fold (fun sum item -> sum + Option.defaultValue unknown item) 0 items\n\nlet payloadHOL (paxs: List<PAX>) =\n  List.fold (fun sum (carry, checkin) ->\n               sum + 85 + luggage 5 carry + luggage 23 checkin) 0 paxs",
     "sig": "luggage : int -> int option list -> int\npayloadHOL : List<PAX> -> int",
     "out": "> payloadHOL [([None], [Some 15]); ([Some 3; Some 4], [None; None])]\nit: int = 243"
    },
    {
     "title": "Task 3: the exponential function, simple version",
     "id": "exam-dec26-3",
     "fn": "",
     "for": "summand x n = x^n / n!, and the sum of the first k + 1 summands.",
     "words": "exponential summand expN factorial power series exam eksamen",
     "note": [],
     "link": [],
     "see": "num-fact seq-series cmp:look-templates",
     "code": "let rec power x n = if n = 0 then 1.0 else x * power x (n - 1)\nlet rec fact n = if n = 0 then 1.0 else float n * fact (n - 1)     // float: int would overflow\n\nlet summand x n = power x n / fact n\n\nlet rec expN x k =\n  if k = 0 then summand x 0\n  else summand x k + expN x (k - 1)",
     "sig": "power : float -> int -> float\nfact : int -> float\nsummand : float -> int -> float\nexpN : float -> int -> float",
     "out": "> summand 2.0 3\nit: float = 1.333333333\n\n> expN 1.0 10\nit: float = 2.718281801"
    },
    {
     "title": "Task 4: smallest k with a small enough error",
     "id": "exam-dec26-4",
     "fn": "",
     "for": "Try k = 0, 1, 2, ... until the difference is below 0.01.",
     "words": "exptest smallest k test difference exam eksamen",
     "note": [],
     "link": [],
     "see": "num-smallest cmp:look-templates",
     "code": "let exptest f =\n  let rec tryFrom k =\n    if abs (System.Math.E - f 1.0 k) < 0.01 then k\n    else tryFrom (k + 1)\n  tryFrom 0\n\n// expN from task 3, here in a short version to test with\nlet expN x k = List.sum (List.scan (fun a n -> a * x / float n) 1.0 [1 .. k])",
     "sig": "exptest : (float -> int -> float) -> int\nexpN : float -> int -> float",
     "out": "> exptest expN\nit: int = 4"
    },
    {
     "title": "Task 5: the exponential function, efficient and tail-recursive",
     "id": "exam-dec26-5",
     "fn": "",
     "for": "Carry the last summand and the sum so far.",
     "words": "exp efficient tail recursive accumulator multiplications linear quadratic exam eksamen",
     "note": [],
     "link": [],
     "see": "eff-several eff-orders cmp:look-templates",
     "code": "let exp x k =\n  let rec go n a sum =           // a = summand n, sum = summand 0 + ... + summand n\n    if n = k then sum\n    else\n      let next = a * x / float (n + 1)\n      go (n + 1) next (sum + next)\n  go 0 1.0 1.0\n\n// Efficiency, counted in multiplications for k summands:\n// expN: summand n uses n multiplications for x^n and n for n!, so the total is\n//       2 * (0 + 1 + ... + k) = k(k+1). Quadratic.\n// exp:  one multiplication (and one division) for each summand. Linear.",
     "sig": "exp : float -> int -> float",
     "out": "> exp 1.0 10\nit: float = 2.718281801\n\n> exp 2.0 30\nit: float = 7.389056099"
    },
    {
     "title": "Tasks 6, 7 and 8: extend an expression type",
     "id": "exam-dec26-8",
     "fn": "",
     "for": "New constructors, their meaning, and how to differentiate them.",
     "words": "fexpr exp log comp composition compute differentiation chain rule exam eksamen",
     "note": [
      "Writing D of Exp fe directly as Mul(Exp fe, D fe) is the chain rule used once."
     ],
     "link": [],
     "see": "expr-diff cmp:look-templates",
     "code": "type Fexpr =\n  | Const of float\n  | X\n  | Add of Fexpr * Fexpr\n  | Sub of Fexpr * Fexpr\n  | Mul of Fexpr * Fexpr\n  | Div of Fexpr * Fexpr\n  | Exp of Fexpr                      // new\n  | Log of Fexpr                      // new\n  | Comp of Fexpr * Fexpr             // new\n\nlet rec compute x fe =\n  match fe with\n  | Const r       -> r\n  | X             -> x\n  | Add(fe1, fe2) -> compute x fe1 + compute x fe2\n  | Sub(fe1, fe2) -> compute x fe1 - compute x fe2\n  | Mul(fe1, fe2) -> compute x fe1 * compute x fe2\n  | Div(fe1, fe2) -> compute x fe1 / compute x fe2\n  | Exp fe1       -> System.Math.Exp (compute x fe1)\n  | Log fe1       -> log (compute x fe1)\n  | Comp(f, g)    -> compute (compute x g) f          // f (g x)\n\nlet rec D fe =\n  match fe with\n  | Const _       -> Const 0.0\n  | X             -> Const 1.0\n  | Add(fe1, fe2) -> Add(D fe1, D fe2)\n  | Sub(fe1, fe2) -> Sub(D fe1, D fe2)\n  | Mul(fe1, fe2) -> Add(Mul(D fe1, fe2), Mul(fe1, D fe2))\n  | Div(fe1, fe2) -> Div(Sub(Mul(D fe1, fe2), Mul(fe1, D fe2)), Mul(fe2, fe2))\n  | Exp fe1       -> Mul(D fe1, Exp fe1)\n  | Log fe1       -> Div(D fe1, fe1)\n  | Comp(f, g)    -> Mul(D g, Comp(D f, g))           // g' * (f' o g)",
     "sig": "compute : float -> Fexpr -> float\nD : Fexpr -> Fexpr",
     "out": "> compute 3.0 (Comp(Mul(X, X), Add(X, Const 1.0)))\nit: float = 16.0\n\n> D (Exp (Mul(X, X)))\nit: Fexpr =\n  Mul (Add (Mul (Const 1.0, X), Mul (X, Const 1.0)), Exp (Mul (X, X)))\n\n> compute 2.0 (D (Log X))\nit: float = 0.5\n\n> compute 1.0 (D (Comp(Exp X, Mul(X, X)))) = compute 1.0 (D (Exp (Mul(X, X))))\nit: bool = true"
    },
    {
     "title": "Task 9: Newton iteration as a sequence",
     "id": "exam-dec26-9",
     "fn": "",
     "for": "Uses compute and D from the tasks before.",
     "words": "newton iteration root infinite sequence exam eksamen",
     "note": [],
     "link": [],
     "see": "seq-heron tpl-seq cmp:look-templates",
     "code": "type Fexpr =                          // from tasks 6 to 8 (only what the test needs)\n  | Const of float\n  | X\n  | Sub of Fexpr * Fexpr\n  | Mul of Fexpr * Fexpr\n  | Add of Fexpr * Fexpr\nlet rec compute x fe =\n  match fe with\n  | Const r  -> r\n  | X        -> x\n  | Sub(f, g) -> compute x f - compute x g\n  | Mul(f, g) -> compute x f * compute x g\n  | Add(f, g) -> compute x f + compute x g\nlet rec D fe =\n  match fe with\n  | Const _  -> Const 0.0\n  | X        -> Const 1.0\n  | Sub(f, g) -> Sub(D f, D g)\n  | Mul(f, g) -> Add(Mul(D f, g), Mul(f, D g))\n  | Add(f, g) -> Add(D f, D g)\n\n// the answer\nlet newton f x0 =\n  let df = D f                        // differentiate once\n  let rec from x =\n    seq { yield x\n          yield! from (x - compute x f / compute x df) }\n  from x0\n\nlet test = Seq.item 5 (newton (Sub(Mul(X, X), Const 2.0)) 1.0)",
     "sig": "compute : float -> Fexpr -> float\nD : Fexpr -> Fexpr\nnewton : Fexpr -> float -> float seq",
     "out": "> test\nit: float = 1.414213562\n\n> Seq.toList (Seq.take 4 (newton (Sub(Mul(X, X), Const 2.0)) 1.0))\nit: float list = [1.0; 1.5; 1.416666667; 1.414215686]"
    },
    {
     "title": "Task 10: Huffman decoder",
     "id": "exam-dec26-10",
     "fn": "",
     "for": "The helper walks down the tree. At a leaf it starts again from the root.",
     "words": "huffman decode bits bool list tree exam eksamen",
     "note": [],
     "link": [],
     "see": "tree-huffman tree-leaf cmp:look-templates",
     "code": "type Huff =\n  | Lf of string\n  | Nd of Huff * Huff\n\nlet decode tree bits =\n  let rec go sub bits =\n    match (sub, bits) with\n    | (Lf s, [])            -> s                       // finished\n    | (Lf s, _)             -> s + go tree bits        // a character; back to the root\n    | (Nd(l, _), false::bs) -> go l bs\n    | (Nd(_, r), true::bs)  -> go r bs\n    | (Nd _, [])            -> failwith \"The code ends in the middle of a character\"\n  if List.isEmpty bits then \"\" else go tree bits\n\nlet testhuff =\n  Nd(Nd(Lf \"r\", Nd(Lf \"u\", Lf \"i\")),\n     Nd(Nd(Nd(Lf \" \", Lf \"s\"), Lf \"q\"), Lf \"e\"))\nlet code = [true; true; true; false; false; true; true; false; true; false; true; false;\n            false; true; true; false; false; true; true]",
     "sig": "decode : Huff -> bool list -> string",
     "out": "> decode testhuff code\nit: string = \"esquire\""
    },
    {
     "title": "Task 11: Huffman encoder",
     "id": "exam-dec26-11",
     "fn": "",
     "for": "Go through the tree with the path so far, and add an entry at each leaf.",
     "words": "huffman encode tree2map map path collect exam eksamen",
     "note": [],
     "link": [],
     "see": "map-update lib-collect cmp:look-templates",
     "code": "type Huff =\n  | Lf of string\n  | Nd of Huff * Huff\n\nlet tree2map tree =\n  let rec go t path m =               // path is in reverse order\n    match t with\n    | Lf s     -> Map.add s (List.rev path) m\n    | Nd(l, r) -> go r (true::path) (go l (false::path) m)\n  go tree [] Map.empty\n\nlet encode m chars = List.collect (fun s -> Map.find s m) chars\n\nlet testhuff =\n  Nd(Nd(Lf \"r\", Nd(Lf \"u\", Lf \"i\")),\n     Nd(Nd(Nd(Lf \" \", Lf \"s\"), Lf \"q\"), Lf \"e\"))",
     "sig": "tree2map : Huff -> Map<string,bool list>\nencode : Map<'a,'b list> -> 'a list -> 'b list when 'a: comparison",
     "out": "> tree2map testhuff\nit: Map<string,bool list> =\n  map\n    [(\" \", [true; false; false; false]); (\"e\", [true; true]);\n     (\"i\", [false; true; true]); (\"q\", [true; false; true]);\n     (\"r\", [false; false]); (\"s\", [true; false; false; true]);\n     (\"u\", [false; true; false])]\n\n> encode (tree2map testhuff) [\"e\"; \"s\"; \"q\"]\nit: bool list = [true; true; true; false; false; true; true; false; true]"
    },
    {
     "title": "Tasks 12 and 13: the type of a tree fold",
     "id": "exam-dec26-12",
     "fn": "",
     "for": "A derivation, and an instance with the type int.",
     "words": "type derivation tree fold ft principal most general exam eksamen",
     "note": [],
     "link": [],
     "see": "typ-template tree-fold cmp:look-templates",
     "code": "type Tree<'a> =\n  | Lf\n  | Nd of Tree<'a> * 'a * Tree<'a>\n\nlet rec ft t e f =\n  match t with\n  | Lf          -> e                            // (1)\n  | Nd(l, a, r) -> f (ft l e f) a (ft r e f)    // (2)\n\n// Task 12. Let t : t1, e : t2, f : t3 and the result : t4, so ft : t1 -> t2 -> t3 -> t4.\n// - t is matched with Lf and Nd(l, a, r), so t1 = Tree<'a> with 'a new,\n//   and then l : Tree<'a>, a : 'a and r : Tree<'a>.\n// - In (1) the result is e, so t4 = t2. Call this type 'b.\n// - The calls ft l e f and ft r e f have arguments of the right types,\n//   Tree<'a>, 'b and t3, and their results have the type 'b.\n// - In (2) f is applied to three arguments of the types 'b, 'a and 'b, and the\n//   result of f is the result of ft, of type 'b. So t3 = 'b -> 'a -> 'b -> 'b.\n// - There are no more constraints, so 'a and 'b can be any types:\n//   ft : Tree<'a> -> 'b -> ('b -> 'a -> 'b -> 'b) -> 'b\n\n// Task 13. 'b must be int, and 'a can be chosen freely.\nlet et = Nd(Lf, 5, Lf)\nlet ee = 0\nlet ef = fun l a r -> l + a + r",
     "sig": "ft : Tree<'a> -> 'b -> ('b -> 'a -> 'b -> 'b) -> 'b\nef : int -> int -> int -> int",
     "out": "> ft et ee ef\nit: int = 5"
    }
   ]
  },
  {
   "title": "May 2026",
   "part": "Exams solved",
   "items": [
    {
     "title": "Tasks 1, 2 and 3: find the best day",
     "id": "exam-may26-3",
     "fn": "",
     "for": "Flatten a list of lists, sort it, and find the element that occurs most often.",
     "words": "avail flatten best0 best doodle schedule calendar most common sorted exam eksamen",
     "note": [],
     "link": [],
     "see": "list-flatten list-runlength lib-countby eff-several cmp:look-templates",
     "code": "type avail = string list list                           // task 1\n\nlet rec flatten (av: avail) =                           // task 2\n  match av with\n  | []         -> []\n  | days::rest -> days @ flatten rest\n\nlet best0 days =                                        // task 3\n  // cur occurred n times in a row; best occurred m times\n  let rec go (best, m) (cur, n) days =\n    let better = if n > m then (cur, n) else (best, m)\n    match days with\n    | []                  -> fst better\n    | d::rest when d = cur -> go (best, m) (cur, n + 1) rest\n    | d::rest             -> go better (d, 1) rest\n  match days with\n  | []      -> failwith \"No days\"\n  | d::rest -> go (d, 0) (d, 1) rest\n\nlet best (av: avail) = best0 (List.sort (flatten av))\n\n// with the library only\nlet best2 (av: avail) = fst (List.maxBy snd (List.countBy id (List.concat av)))\n\nlet example = [[\"mo\"; \"tu\"]; [\"tu\"; \"we\"; \"th\"]; [\"mo\"; \"th\"]; [\"tu\"; \"th\"]]",
     "sig": "flatten : avail -> string list\nbest0 : 'a list -> 'a when 'a: equality\nbest : avail -> string\nbest2 : avail -> string",
     "out": "> flatten example\nit: string list = [\"mo\"; \"tu\"; \"tu\"; \"we\"; \"th\"; \"mo\"; \"th\"; \"tu\"; \"th\"]\n\n> best example\nit: string = \"th\"\n\n> best2 example\nit: string = \"tu\""
    },
    {
     "title": "Tasks 4 and 5: complex numbers",
     "id": "exam-may26-4",
     "fn": "",
     "for": "A type for pairs of numbers, with addition and multiplication.",
     "words": "complex numbers real imaginary Re Im komplekse tal exam eksamen",
     "note": [],
     "link": [],
     "see": "fun-operator model-fraction cmp:look-templates",
     "code": "type complex = double * double\n\nlet Re ((a, _): complex) = a\nlet Im ((_, b): complex) = b\nlet toComplex x : complex = (x, 0.0)\n\nlet add ((a1, b1): complex) ((a2, b2): complex) : complex = (a1 + a2, b1 + b2)\nlet mul ((a1, b1): complex) ((a2, b2): complex) : complex =\n  (a1 * a2 - b1 * b2, a1 * b2 + a2 * b1)",
     "sig": "Re : double * double -> double\nIm : double * double -> double\ntoComplex : double -> complex\nadd : double * double -> double * double -> complex\nmul : double * double -> double * double -> complex",
     "out": "> mul (2.0, 1.0) (3.0, 1.0)\nit: complex = (5.0, 5.0)\n\n> add (toComplex 2.0) (0.0, 1.0)\nit: complex = (2.0, 1.0)"
    },
    {
     "title": "Polar form",
     "id": "exam-may26-polar",
     "fn": "",
     "for": "Convert between standard and polar form, and multiply in polar form (task 6 of the exam).",
     "words": "polar complex atan sqrt cos sin polær exam eksamen",
     "note": [
      "The formula in the exam uses atan (b / a). It gives the wrong angle when a is negative, and nan for (0, 0). The library function atan2 b a handles both."
     ],
     "link": [],
     "see": "cmp:look-templates",
     "code": "type complex = double * double\ntype polar = P of double * double               // r and phi\n\nlet fromPolar (P(r, phi)) : complex = (r * cos phi, r * sin phi)\nlet toPolar ((a, b): complex) = P (sqrt (a * a + b * b), atan (b / a))\nlet toPolar2 ((a, b): complex) = P (sqrt (a * a + b * b), atan2 b a)\nlet mulPolar (P(r1, p1)) (P(r2, p2)) = P (r1 * r2, p1 + p2)",
     "sig": "fromPolar : polar -> complex\ntoPolar : double * double -> polar\ntoPolar2 : double * double -> polar\nmulPolar : polar -> polar -> polar",
     "out": "> fromPolar (P(2.0, System.Math.PI))\nit: complex = (-2.0, 2.449293598e-16)\n\n> toPolar (1.0, 1.0)\nit: polar = P (1.414213562, 0.7853981634)\n\n> toPolar2 (-1.0, 0.0)\nit: polar = P (1.0, 3.141592654)\n\n> mulPolar (P(2.0, System.Math.PI)) (P(3.0, System.Math.PI))\nit: polar = P (6.0, 6.283185307)"
    },
    {
     "title": "The module Complex, with two representations",
     "id": "exam-may26-6",
     "fn": "",
     "for": "One constructor for each form. The operators only convert when the forms differ (part 3 of the exam).",
     "words": "module complex signature sealed static member polar standard exam eksamen",
     "note": [
      "The exam's signature writes Real for the number type. Here it is an abbreviation for double."
     ],
     "link": [],
     "see": "mod-tworep mod-operators cmp:look-templates",
     "code": "// file: Complex.fsi\nmodule Complex\ntype Real = double\n[<Sealed>]\ntype Complex =\n  static member (+) : Complex * Complex -> Complex\n  static member (*) : Complex * Complex -> Complex\n  static member StdComplex : Real * Real -> Complex\n  static member PolarComplex : Real * Real -> Complex\n  static member Re : Complex -> Real\n  static member Im : Complex -> Real\n// file: Complex.fs\nmodule Complex\ntype Real = double\n\nlet private std2polar (a: Real, b: Real) = (sqrt (a * a + b * b), atan2 b a)\nlet private polar2std (r: Real, phi: Real) = (r * cos phi, r * sin phi)\n\ntype Complex =\n  | Std of Real * Real\n  | Polar of Real * Real\n\n  static member private toStd c =\n    match c with\n    | Std(a, b)     -> (a, b)\n    | Polar(r, phi) -> polar2std (r, phi)\n\n  static member private toPolar c =\n    match c with\n    | Std(a, b)     -> std2polar (a, b)\n    | Polar(r, phi) -> (r, phi)\n\n  static member (+) (c1: Complex, c2: Complex) =\n    let (a1, b1) = Complex.toStd c1\n    let (a2, b2) = Complex.toStd c2\n    Std (a1 + a2, b1 + b2)\n\n  static member (*) (c1: Complex, c2: Complex) =\n    match (c1, c2) with\n    | (Std(a1, b1), Std(a2, b2)) -> Std (a1 * a2 - b1 * b2, a1 * b2 + a2 * b1)\n    | _ ->\n        let (r1, p1) = Complex.toPolar c1\n        let (r2, p2) = Complex.toPolar c2\n        Polar (r1 * r2, p1 + p2)\n\n  static member StdComplex (a: Real, b: Real) = Std (a, b)\n  static member PolarComplex (r: Real, phi: Real) = Polar (r, phi)\n  static member Re (c: Complex) = fst (Complex.toStd c)\n  static member Im (c: Complex) = snd (Complex.toStd c)\n// file: Program.fsx\nopen Complex\nlet c1 = Complex.StdComplex (2.0, 1.0)\nlet c2 = Complex.StdComplex (3.0, 1.0)\nlet c3 = Complex.PolarComplex (2.0, System.Math.PI)",
     "sig": "",
     "out": "> (Complex.Re (c1 * c2), Complex.Im (c1 * c2))\nit: Real * Real = (5.0, 5.0)\n\n> (Complex.Re (c1 + c3), Complex.Re (c1 * c3))\nit: Real * Real = (0.0, -4.0)"
    },
    {
     "title": "The type of a filter with an accumulator",
     "id": "exam-may26-types",
     "fn": "",
     "for": "A derivation, and an instance with the type (int -> int) list (part 4 of the exam).",
     "words": "type derivation filter accumulator principal instance int -> int list exam eksamen",
     "note": [],
     "link": [],
     "see": "typ-template typ-instance cmp:look-templates",
     "code": "let rec f a b c =\n  match a with\n  | []    -> c                                // (1)\n  | x::xs -> if b x then f xs b (x::c)        // (2)\n             else f xs b c                    // (3)\n\n// Let a : t1, b : t2, c : t3 and the result : t4, so f : t1 -> t2 -> t3 -> t4.\n// - a is matched with [] and x::xs, so t1 = 'a list with 'a new, x : 'a and xs : 'a list.\n// - In (1) the result is c, so t4 = t3.\n// - b x is the condition of an if, so b x : bool, and t2 = 'a -> bool.\n// - In (2) x::c must be a list with x : 'a in it, so c : 'a list and t3 = 'a list.\n//   x::c has the same type as c, so it is allowed as the third argument of f.\n// - The recursive calls in (2) and (3) have arguments of the types 'a list,\n//   'a -> bool and 'a list, and results of type t4 = 'a list, the same as in (1).\n// - There are no more constraints, so 'a can be any type:\n//   f : 'a list -> ('a -> bool) -> 'a list -> 'a list\n\n// f ea eb ec : (int -> int) list requires 'a = int -> int.\nlet ea = [(fun x -> x + 1); (fun x -> 2 * x)]\nlet eb = fun g -> g 0 = 0\nlet ec = []\nlet result = f ea eb ec",
     "sig": "f : 'a list -> ('a -> bool) -> 'a list -> 'a list\nea : (int -> int) list\neb : (int -> int) -> bool\nresult : (int -> int) list",
     "out": "> List.map (fun g -> g 10) result\nit: int list = [20]"
    },
    {
     "title": "Task 7: check a binary search tree",
     "id": "exam-may26-7",
     "fn": "",
     "for": "The inorder list must be sorted. The second version is tail-recursive.",
     "words": "binary search tree check inorder sorted tail recursive exam eksamen",
     "note": [],
     "link": [],
     "see": "tree-isbst eff-treelist list-sorted cmp:look-templates",
     "code": "type Tree<'a> =\n  | Leaf\n  | Node of (Tree<'a> * 'a * Tree<'a>)\n\nlet rec inorder t =\n  match t with\n  | Leaf          -> []\n  | Node(l, a, r) -> inorder l @ (a :: inorder r)\n\nlet rec sorted xs =                             // < and not <=: no duplicates\n  match xs with\n  | x::y::rest -> x < y && sorted (y::rest)\n  | _          -> true\n\nlet isSearchTree t = sorted (inorder t)\n\n// Tail-recursive: yes. The helper has a list of the trees that are still to visit, and\n// an accumulator. Each call is a tail call. sorted is already tail-recursive.\nlet inorderTR t =\n  let rec go ts acc =\n    match ts with\n    | []                          -> List.rev acc\n    | Leaf::rest                  -> go rest acc\n    | Node(Leaf, a, r)::rest      -> go (r::rest) (a::acc)\n    | Node(l, a, r)::rest         -> go (l :: Node(Leaf, a, r) :: rest) acc\n  go [t] []\n\nlet isSearchTreeTR t = sorted (inorderTR t)\n\nlet node x = Node(Leaf, x, Leaf)\nlet right = Node(node 5, 14, node 57)\nlet t1 = Node(Node(Leaf, 1, node 2), 4, right)\nlet t2 = Node(Node(node 3, 1, node 2), 4, right)",
     "sig": "inorder : Tree<'a> -> 'a list\nsorted : 'a list -> bool when 'a: comparison\nisSearchTree : Tree<'a> -> bool when 'a: comparison\ninorderTR : Tree<'a> -> 'a list\nisSearchTreeTR : Tree<'a> -> bool when 'a: comparison\nnode : 'a -> Tree<'a>",
     "out": "> inorder t2\nit: int list = [3; 1; 2; 4; 5; 14; 57]\n\n> (isSearchTree t1, isSearchTree t2)\nit: bool * bool = (true, false)\n\n> (isSearchTreeTR t1, isSearchTreeTR t2)\nit: bool * bool = (true, false)"
    }
   ]
  },
  {
   "title": "December 2025",
   "part": "Exams solved",
   "items": [
    {
     "title": "Tasks 1 and 2: train price and revenue",
     "id": "exam-dec25-1",
     "fn": "",
     "for": "Find the start, add up to the end, and use two different error messages.",
     "words": "train route price reservation revenue revenueF first class exam eksamen tog",
     "note": [],
     "link": [],
     "see": "model-route fold-idea cmp:look-templates",
     "code": "type Route = (string * int) list\ntype Reservation = int * string * string\n\nlet price ((seat, from, dest): Reservation) (route: Route) =\n  let rec toEnd rest =\n    match rest with\n    | []                      -> failwith \"Invalid end\"\n    | (s, _)::_ when s = dest -> 0\n    | (_, p)::tail            -> p + toEnd tail\n  let rec toStart rest =\n    match rest with\n    | []                         -> failwith \"Invalid start\"\n    | (s, p)::tail when s = from -> p + toEnd tail\n    | _::tail                    -> toStart tail\n  let full = toStart route\n  if seat < 100 then 2 * full else full\n\nlet rec revenue (rs: Reservation list) (route: Route) =\n  match rs with\n  | []      -> 0\n  | r::rest -> price r route + revenue rest route\n\nlet revenueF (rs: Reservation list) (route: Route) =\n  List.fold (fun sum r -> sum + price r route) 0 rs\n\nlet exroute : Route = [(\"København H\", 3); (\"Nørreport\", 2); (\"Østerport\", 5);\n                       (\"Hellerup\", 25); (\"Nivå\", 16); (\"Helsingør\", 0)]\nlet reslist = [(2, \"København H\", \"Hellerup\"); (2, \"Hellerup\", \"Helsingør\");\n               (100, \"København H\", \"Helsingør\"); (104, \"Nørreport\", \"Nivå\")]",
     "sig": "price : int * string * string -> Route -> int\nrevenue : Reservation list -> Route -> int\nrevenueF : Reservation list -> Route -> int",
     "out": "> price (2, \"Hellerup\", \"Helsingør\") exroute\nit: int = 82\n\n> price (2, \"Nivå\", \"Hellerup\") exroute\nSystem.Exception: Invalid end\n\n> (revenue reslist exroute, revenueF reslist exroute)\nit: int * int = (185, 185)"
    },
    {
     "title": "Task 3: seat map",
     "id": "exam-dec25-3",
     "fn": "",
     "for": "Collect the trips of each seat in a map.",
     "words": "seat map tryFind add reservation seatplan exam eksamen",
     "note": [
      "The route is an argument because the task asks for it. It is not used."
     ],
     "link": [],
     "see": "map-group map-update cmp:look-templates",
     "code": "type Route = (string * int) list\ntype Reservation = int * string * string\ntype SeatPlan = (string * string) list\ntype SeatMap = Map<int, SeatPlan>\n\nlet reslist2seatmap (rs: Reservation list) (route: Route) : SeatMap =\n  let rec go rs m =\n    match rs with\n    | [] -> m\n    | (seat, from, dest)::rest ->\n        match Map.tryFind seat m with\n        | None      -> go rest (Map.add seat [(from, dest)] m)\n        | Some plan -> go rest (Map.add seat ((from, dest)::plan) m)\n  go rs Map.empty\n\nlet reslist = [(2, \"København H\", \"Hellerup\"); (2, \"Hellerup\", \"Helsingør\");\n               (100, \"København H\", \"Helsingør\"); (104, \"Nørreport\", \"Nivå\")]",
     "sig": "reslist2seatmap : Reservation list -> Route -> SeatMap",
     "out": "> reslist2seatmap reslist []\nit: SeatMap =\n  map\n    [(2, [(\"Hellerup\", \"Helsing├©r\"); (\"K├©benhavn H\", \"Hellerup\")]);\n     (100, [(\"K├©benhavn H\", \"Helsing├©r\")]); (104, [(\"N├©rreport\", \"Niv├Ñ\")])]"
    },
    {
     "title": "Tasks 4 and 5: fractions as pairs",
     "id": "exam-dec25-5",
     "fn": "",
     "for": "gcd, lcm, addition, multiplication, reciprocal and shortening.",
     "words": "gcd lcm fraction addition reciprocal shorten brøk exam eksamen",
     "note": [],
     "link": [],
     "see": "num-gcd model-fraction cmp:look-templates",
     "code": "let rec gcd a b = if b = 0 then a else gcd b (a % b)\nlet lcm a b = a * b / gcd a b\n\nlet mul (a1, b1) (a2, b2) = (a1 * a2, b1 * b2)\n\nlet add (a1, b1) (a2, b2) =\n  let l = lcm b1 b2\n  (a1 * (l / b1) + a2 * (l / b2), l)\n\nlet reciprocal (a, b) =\n  if a = 0 then failwith \"Zero has no reciprocal\" else (b, a)\n\nlet shorten (a, b) =\n  let g = gcd a b\n  (a / g, b / g)",
     "sig": "gcd : int -> int -> int\nlcm : int -> int -> int\nmul : int * int -> int * int -> int * int\nadd : int * int -> int * int -> int * int\nreciprocal : int * 'a -> 'a * int\nshorten : int * int -> int * int",
     "out": "> (gcd 4 10, lcm 4 10)\nit: int * int = (2, 20)\n\n> add (1, 6) (1, 4)\nit: int * int = (5, 12)\n\n> shorten (mul (2, 3) (3, 4))\nit: int * int = (1, 2)\n\n> reciprocal (0, 4)\nSystem.Exception: Zero has no reciprocal"
    },
    {
     "title": "Task 6: the module Fraction",
     "id": "exam-dec25-6",
     "fn": "",
     "for": "Signature, implementation, and the answer about unique representation.",
     "words": "module fraction sign sealed toFrac toPair toDouble recip unique representation exam eksamen",
     "note": [],
     "link": [],
     "see": "mod-rational mod-operators cmp:look-templates",
     "code": "// file: Fraction.fsi\nmodule Fraction\n[<Sealed>]\ntype Fraction =\n  static member (+) : Fraction * Fraction -> Fraction\n  static member (*) : Fraction * Fraction -> Fraction\n  static member recip : Fraction -> Fraction\n  static member toFrac : int * int -> Fraction\n  static member toPair : Fraction -> int * int\n  static member toDouble : Fraction -> double\n// file: Fraction.fs\nmodule Fraction\nlet rec private gcd a b = if b = 0 then a else gcd b (a % b)\nlet private shorten (a, b) =\n  let g = gcd a b\n  (a / g, b / g)\n\n// from a pair with any signs to the internal form\nlet private norm (a, b) =\n  let s = if (a < 0) <> (b < 0) && a <> 0 then -1 else 1\n  (s, shorten (abs a, abs b))\n\ntype Fraction =\n  | F of (int * (int * int))\n  static member toFrac (a, b) =\n    if b = 0 then failwith \"The denominator is 0\" else F (norm (a, b))\n  static member (+) (F(s1, (a1, b1)), F(s2, (a2, b2))) =\n    let l = b1 * b2 / gcd b1 b2\n    F (norm (s1 * a1 * (l / b1) + s2 * a2 * (l / b2), l))\n  static member (*) (F(s1, (a1, b1)), F(s2, (a2, b2))) =\n    F (norm (s1 * s2 * a1 * a2, b1 * b2))\n  static member recip (F(s, (a, b))) =\n    if a = 0 then failwith \"Zero has no reciprocal\" else F (s, (b, a))\n  static member toPair (F(s, (a, b))) = (s * a, b)\n  static member toDouble (F(s, (a, b))) = double (s * a) / double b\n\n// Is the representation unique? Yes. Every Fraction is made by norm, or by recip from one\n// that was. So a and b are shortened, b > 0, and the sign is only in s. Zero is always\n// F (1, (0, 1)): gcd 0 b = b gives (0, 1), and norm uses the sign 1 when a = 0. Two\n// shortened fractions with the same value have the same a and b, so they are equal. A user\n// of the module cannot make other values, because the signature hides F.\n// file: Program.fsx\nopen Fraction\nlet x = Fraction.toFrac (1, 3) + Fraction.toFrac (2, 5) * Fraction.toFrac (-1, 1)",
     "sig": "",
     "out": "> Fraction.toPair x\nit: int * int = (-1, 15)\n\n> Fraction.toDouble x\nit: double = -0.06666666667\n\n> Fraction.toPair (Fraction.toFrac (2, -3))\nit: int * int = (-2, 3)\n\n> Fraction.toFrac (0, -5) = Fraction.toFrac (0, 1)\nit: bool = true\n\n> Fraction.toFrac (1, 0)\nSystem.Exception: The denominator is 0"
    },
    {
     "title": "Tasks 7 and 8: search tree with heights in the nodes",
     "id": "exam-dec25-7",
     "fn": "",
     "for": "Store the height in each node, so it is not calculated from the whole tree.",
     "words": "height annotated insertT list2tree search tree comparison constraint exam eksamen",
     "note": [],
     "link": [],
     "see": "tree-insert tree-size cmp:look-templates",
     "code": "type Tree<'a> =\n  | Leaf\n  | Node of (Tree<'a> * 'a * int * Tree<'a>)       // the int is the height\n\nlet height t =                                     // constant time\n  match t with\n  | Leaf             -> 0\n  | Node(_, _, h, _) -> h\n\nlet node l a r = Node(l, a, 1 + max (height l) (height r), r)\n\nlet rec insertT t x =\n  match t with\n  | Leaf                       -> node Leaf x Leaf\n  | Node(l, a, _, r) when x < a -> node (insertT l x) a r\n  | Node(l, a, _, r) when x > a -> node l a (insertT r x)\n  | _                          -> t                // already there\n\nlet list2tree xs = List.fold insertT Leaf xs\n\n// Why 'a : comparison? insertT uses < and > on the elements to choose a side, so the\n// elements must have a type with an ordering. Functions, for example, do not have one.\n\nlet t1 = list2tree [4; 1; 14; 57; 2; 4; 5]\nlet t2 = insertT t1 3",
     "sig": "height : Tree<'a> -> int\nnode : Tree<'a> -> 'a -> Tree<'a> -> Tree<'a>\ninsertT : Tree<'a> -> 'a -> Tree<'a> when 'a: comparison\nlist2tree : 'a list -> Tree<'a> when 'a: comparison",
     "out": "> (height t1, height t2)\nit: int * int = (3, 4)\n\n> t1\nit: Tree<int> =\n  Node\n    (Node (Leaf, 1, 2, Node (Leaf, 2, 1, Leaf)), 4, 3,\n     Node (Node (Leaf, 5, 1, Leaf), 14, 2, Node (Leaf, 57, 1, Leaf)))"
    },
    {
     "title": "Task 9: insert, and stop when the tree is out of balance",
     "id": "exam-dec25-9",
     "fn": "",
     "for": "Check the balance of each node that the insertion changes.",
     "words": "balance insertTB avl error unacceptable height exam eksamen",
     "note": [],
     "link": [],
     "see": "tree-balance cmp:look-templates",
     "code": "type Tree<'a> =\n  | Leaf\n  | Node of (Tree<'a> * 'a * int * Tree<'a>)\nlet height t =\n  match t with\n  | Leaf             -> 0\n  | Node(_, _, h, _) -> h\n\n// like node in task 7, but with a check\nlet nodeB l a r =\n  if abs (height r - height l) > 1 then failwith \"The tree is out of balance\"\n  else Node(l, a, 1 + max (height l) (height r), r)\n\nlet rec insertTB t x =\n  match t with\n  | Leaf                        -> nodeB Leaf x Leaf\n  | Node(l, a, _, r) when x < a -> nodeB (insertTB l x) a r\n  | Node(l, a, _, r) when x > a -> nodeB l a (insertTB r x)\n  | _                           -> t\n\nlet t1 = List.fold insertTB Leaf [4; 1; 14; 57; 2; 4; 5]",
     "sig": "height : Tree<'a> -> int\nnodeB : Tree<'a> -> 'a -> Tree<'a> -> Tree<'a>\ninsertTB : Tree<'a> -> 'a -> Tree<'a> when 'a: comparison",
     "out": "> height (insertTB t1 6)\nit: int = 4\n\n> insertTB t1 3\nSystem.Exception: The tree is out of balance"
    },
    {
     "title": "The type of a conditional map, and a tail-recursive version",
     "id": "exam-dec25-types",
     "fn": "",
     "for": "A derivation, an instance with the type (int -> int) list, and the function g (part 4 of the exam).",
     "words": "type derivation conditional map tail recursive reverse accumulator instance exam eksamen",
     "note": [],
     "link": [],
     "see": "typ-template typ-instance eff-map cmp:look-templates",
     "code": "let rec f a b c =\n  match c with\n  | []    -> []                               // (1)\n  | x::xs -> if a x then b x :: f a b xs      // (2)\n             else x :: f a b xs               // (3)\n\n// Let a : t1, b : t2, c : t3 and the result : t4, so f : t1 -> t2 -> t3 -> t4.\n// - c is matched with [] and x::xs, so t3 = 'a list with 'a new, x : 'a and xs : 'a list.\n// - In (1) the result is [], so t4 = 'b list with 'b new.\n// - a x is the condition of an if, so t1 = 'a -> bool.\n// - In (3) x is put in front of a list of type t4 = 'b list, so x : 'b, and 'b = 'a.\n// - In (2) b x is put in front of a list of type 'a list, so b x : 'a and t2 = 'a -> 'a.\n// - The recursive calls have the arguments a, b and xs : 'a list, as required.\n// - There are no more constraints, so 'a can be any type:\n//   f : ('a -> bool) -> ('a -> 'a) -> 'a list -> 'a list\n\n// f ea eb ec : (int -> int) list requires 'a = int -> int.\nlet ea = fun g -> g 0 = 1\nlet eb = fun g -> (fun x -> g x + 1)\nlet ec = [fun x -> x + 1]\nlet result = f ea eb ec\n\n// Tail-recursive: build the list in reverse order, then reverse it with rev.\nlet g a b c =\n  let rec rev acc xs =\n    match xs with\n    | []      -> acc\n    | x::tail -> rev (x::acc) tail\n  let rec go acc c =\n    match c with\n    | []    -> rev [] acc\n    | x::xs -> go ((if a x then b x else x)::acc) xs\n  go [] c",
     "sig": "f : ('a -> bool) -> ('a -> 'a) -> 'a list -> 'a list\nea : (int -> int) -> bool\neb : ('a -> int) -> 'a -> int\nec : (int -> int) list\nresult : (int -> int) list\ng : ('a -> bool) -> ('a -> 'a) -> 'a list -> 'a list",
     "out": "> g (fun x -> x > 2) (fun x -> x * 10) [1; 2; 3; 4]\nit: int list = [1; 2; 30; 40]\n\n> List.map (fun h -> h 5) result\nit: int list = [7]"
    },
    {
     "title": "Tasks 10 and 11: Heron's square root",
     "id": "exam-dec25-10",
     "fn": "",
     "for": "An infinite sequence, and the first element that is precise enough. Written with double, which the task allows.",
     "words": "heron square root sequence sqrtp precision double exam eksamen",
     "note": [],
     "link": [],
     "see": "seq-heron cmp:look-templates",
     "code": "let heron a x0 =\n  let next x = (x + a / x) / 2.0\n  let rec from x =\n    seq { yield x\n          yield! from (next x) }\n  from (next x0)                        // the sequence starts with x1\n\nlet sqrtp a p =\n  Seq.head (Seq.skipWhile (fun x -> abs (a - x * x) >= p) (heron a a))",
     "sig": "heron : float -> float -> float seq\nsqrtp : float -> float -> float",
     "out": "> Seq.toList (Seq.take 3 (heron 2.0 2.0))\nit: float list = [1.5; 1.416666667; 1.414215686]\n\n> sqrtp 2.0 0.000001\nit: float = 1.414213562"
    },
    {
     "title": "Tasks 10 and 11 with the type Fraction",
     "id": "exam-dec25-11",
     "fn": "",
     "for": "Exact fractions instead of double. Uses the module from task 6.",
     "words": "heron fraction exact sequence sqrtp module recip exam eksamen",
     "note": [
      "The numbers grow quickly. With int, x5 does not fit any more, so do not ask for a very small p."
     ],
     "link": [],
     "see": "seq-until exam-dec25-6 cmp:look-templates",
     "code": "let rec gcd a b = if b = 0 then a else gcd b (a % b)\ntype Fraction =                         // a short version of task 6, for positive numbers\n  | F of int * int\n  static member toFrac (a, b) = let g = gcd a b in F (a / g, b / g)\n  static member (+) (F(a, b), F(c, d)) =\n    let l = b / gcd b d * d\n    Fraction.toFrac (a * (l / b) + c * (l / d), l)\n  static member (*) (F(a, b), F(c, d)) = Fraction.toFrac (a * c, b * d)\n  static member recip (F(a, b)) = F (b, a)\n  static member toDouble (F(a, b)) = double a / double b\n\n// the answer\nlet heron (a: Fraction) (x0: Fraction) =\n  let half = Fraction.toFrac (1, 2)\n  let next x = half * (x + a * Fraction.recip x)\n  let rec from x =\n    seq { yield x\n          yield! from (next x) }\n  from (next x0)\n\nlet sqrtp (a: Fraction) (p: double) =\n  let close x = abs (Fraction.toDouble a - Fraction.toDouble x * Fraction.toDouble x) < p\n  Seq.find close (heron a a)\n\nlet two = Fraction.toFrac (2, 1)",
     "sig": "gcd : int -> int -> int\nheron : Fraction -> Fraction -> Fraction seq\nsqrtp : Fraction -> double -> Fraction",
     "out": "> Seq.toList (Seq.take 3 (heron two two))\nit: Fraction list = [F (3, 2); F (17, 12); F (577, 408)]\n\n> sqrtp two 0.0001\nit: Fraction = F (577, 408)"
    }
   ]
  }
 ]
};
