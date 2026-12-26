// Flashcards for Functional programming. Format: see courses/README.md, "Flashcards".
// Each card: [source, question, [correct, wrong, wrong, wrong], explanation, {extras}]
// Card ids are topic + position, so only ever append to a list: saved progress depends on it.
DECKS['functional-programming'] = {
  values: ["Values, types and functions", [
    ["B", "What does a `let` declaration do in F#?", ["Evaluates the expression and binds the name to the value", "Reserves a variable that can be assigned again later", "Stores the unevaluated expression until it is used", "Declares only the type of a name, without any value"], "Bindings do not change. A later let with the same name shadows the earlier one."],
    ["B", "What is the value of `r`?", ["1", "10", "0", "A compile error"], "addA uses the `a` that was in scope where it was declared (static binding).", {c: "let demo () =\n    let a = 1\n    let addA x = x + a\n    let a = 10\n    addA 0\nlet r = demo ()"}],
    ["B", "What is the value of `7 / 2 + 7 % 2`?", ["4", "4.5", "3", "5"], "Integer division gives 3 and the remainder is 1."],
    ["B", "What is the value of `-7 / 2`?", ["-3", "-4", "-3.5", "3"], "Integer division truncates towards zero. `-7 % 2` is -1."],
    ["B", "What happens with `let x = 1 + 2.5`?", ["It is rejected with a type error", "x becomes the float value 3.5", "x is rounded down to the integer 3", "x is rounded up to the integer 4"], "F# has no implicit conversion from int to float. Write `float 1 + 2.5`."],
    ["B", "What is the type of `let square x = x * x`?", ["int -> int", "float -> float", "'a -> 'a", "int * int -> int"], "An overloaded operator defaults to int when nothing else decides the type."],
    ["B", "What is the type of `half`?", ["float -> float", "int -> int", "int -> float", "'a -> float"], "Dividing by the float 2.0 forces x to be a float.", {c: "let half x = x / 2.0"}],
    ["B", "How is `square 3 + 1` read?", ["(square 3) + 1", "square (3 + 1)", "square (3) (+1)", "(square + 1) 3"], "Function application binds tighter than any operator, so the result is 10."],
    ["B", "Why does `square - 3` (with spaces) fail to type check?", ["It is read as the function square minus 3", "Negative literals do not exist in F#", "Functions cannot take negative numbers", "The argument is read as a string value"], "To pass minus three, write `square (-3)`."],
    ["B", "What is needed for a function to call itself?", ["The keyword `rec` after `let`", "The keyword `and` after `let`", "A return type annotation", "A `match` expression in the body"], "Without rec the name is not in scope inside its own body."],
    ["B", "What happens when `fact (-1)` is evaluated?", ["The recursion never reaches the base case and the stack overflows", "It returns 1 at once, because the base case catches it", "It returns -1 after a single recursive step is made", "The compiler rejects the negative argument to fact"], "-1, -2, -3, ... never hits 0. Guard against negative arguments.", {c: "let rec fact n =\n    match n with\n    | 0 -> 1\n    | _ -> n * fact (n - 1)"}],
    ["B", "What is `function | 0 -> 1 | n -> n` short for?", ["fun x -> match x with | 0 -> 1 | n -> n", "let rec x = match x with | 0 -> 1 | n -> n", "fun 0 -> 1 | fun n -> n", "match 0 with | n -> fun x -> n"], "`function` takes one argument and matches on it at once."],
    ["B", "F# uses eager evaluation. What does that mean for `f (g 2)`?", ["g 2 is evaluated to a value before the body of f runs", "g 2 is evaluated only if f uses its parameter", "The body of f runs first, then g 2", "g 2 is evaluated once for every use inside f"], "This is call by value."],
  ]],
  lists: ["Tuples, records, lists and patterns", [
    ["B", "What is the type of `(1, \"a\", true)`?", ["int * string * bool", "(int, string, bool) list", "int -> string -> bool", "int * (string -> bool)"], "A tuple has a product type written with `*`."],
    ["B", "What is the type of `swap`?", ["'a * 'b -> 'b * 'a", "'a * 'a -> 'a * 'a", "'a -> 'b -> 'b * 'a", "'a * 'b -> 'a * 'b"], "The two parts are independent, so they get different type variables.", {c: "let swap (x, y) = (y, x)"}],
    ["B", "What are the values of `s.Points` and `t.Points` afterwards?", ["7 and 10", "10 and 10", "7 and 7", "10 and 7"], "`{ s with ... }` creates a new record. s is unchanged.", {c: "type P = { Name: string; Points: int }\nlet s = { Name = \"Bo\"; Points = 7 }\nlet t = { s with Points = 10 }"}],
    ["B", "When are two record values of the same type equal?", ["When all corresponding fields are equal", "When they are the same object in memory", "When their first fields are equal", "Records cannot be compared with ="], "Records, tuples, lists and unions have structural equality."],
    ["B", "What is the value of `0 :: [1; 2]`?", ["[0; 1; 2]", "[1; 2; 0]", "[[0]; 1; 2]", "A type error"], "Cons puts an element in front of a list."],
    ["B", "Which expression is a type error?", ["[1; 2] :: 3", "1 :: 2 :: []", "[1; 2] @ [3]", "[1] :: [[2]]"], "The right side of :: must be a list of the left side's type."],
    ["B", "What is `List.length [1, 2, 3]`?", ["1", "3", "A type error", "0"], "Commas make one tuple, so the list has a single element (1, 2, 3)."],
    ["B", "What is the value of `[0 .. 2 .. 7]`?", ["[0; 2; 4; 6]", "[0; 2; 4; 6; 7]", "[2; 4; 6]", "[0; 2; 7]"], "Start, step, end. The end is only included if the steps hit it."],
    ["B", "Which pattern matches exactly the lists with at least two elements?", ["x :: y :: rest", "[x; y]", "x :: [y]", "x :: rest"], "`[x; y]` and `x :: [y]` match exactly two elements."],
    ["B", "What does `f [5; 6; 7]` return?", ["2", "0", "1", "3"], "`[x]` does not match a three-element list, but `_ :: _ :: _` does.", {c: "let f = function\n    | []          -> 0\n    | [x]         -> 1\n    | _ :: _ :: _ -> 2"}],
    ["B", "What is wrong with this definition?", ["A name may not be bound twice in one pattern", "The cases are in the wrong order", "A list pattern cannot contain two names", "The function must be declared with rec"], "Use a guard instead: `x :: y :: _ when x = y`.", {c: "let startsTwice = function\n    | x :: x :: _ -> true\n    | _           -> false"}],
    ["B", "What does `isLimit 5` return?", ["true", "false", "A MatchFailureException", "A compile error"], "The name `limit` in the pattern binds a new variable, which matches anything.", {c: "let limit = 10\nlet isLimit n =\n    match n with\n    | limit -> true"}],
    ["B", "What does `mystery [3; 1; 4]` return?", ["8", "3", "0", "[4; 1; 3]"], "It adds the head to the result for the tail: 3 + 1 + 4.", {c: "let rec mystery = function\n    | []      -> 0\n    | x :: xs -> x + mystery xs"}],
    ["B", "What does `g [1; 2; 3; 4; 5]` return?", ["[1; 3; 5]", "[2; 4]", "[1; 2; 3]", "[1; 3]"], "It keeps one element and skips the next. A single last element is kept.", {c: "let rec g = function\n    | x :: _ :: rest -> x :: g rest\n    | xs             -> xs"}],
    ["B", "What is the result of `insert 3 [1; 4; 6]`?", ["[1; 3; 4; 6]", "[3; 1; 4; 6]", "[1; 4; 6; 3]", "[1; 4; 3; 6]"], "Elements smaller than 3 are passed, then 3 is placed before the first larger one.", {c: "let rec insert x = function\n    | []                  -> [x]\n    | y :: ys when x <= y -> x :: y :: ys\n    | y :: ys             -> y :: insert x ys"}],
  ]],
  types: ["Unions, polymorphism and type inference", [
    ["B", "What is a constructor such as `Circle` in `type Shape = Circle of float | ...`?", ["A way to build a value and to take it apart in a pattern", "A method that changes the fields of an existing value", "A subclass of Shape that has its own mutable fields", "A type abbreviation that is another name for float"], "`Circle 2.0` has type Shape."],
    ["B", "Given `type Colour = Red | Green | Blue`, what is `Red < Blue`?", ["true", "false", "A type error", "A run-time exception"], "Constructors are ordered as declared (not alphabetically)."],
    ["B", "What is the type of `Some 3`?", ["int option", "int", "Some<int>", "int * bool"], "The option type has the two constructors None and Some."],
    ["B", "Why return `'a option` instead of failing when nothing is found?", ["The type forces the caller to handle the missing case", "It makes the search run in constant time on any list", "It lets the function return several matches at once", "It removes the need for recursion in the search"], "Forgetting the None case gives an incomplete match warning."],
    ["B", "What is the value of `r`?", ["-1", "0", "An unhandled exception", "None"], "The exception raised by failwith is caught by the wildcard case.", {c: "let r =\n    try failwith \"bad\" with\n    | _ -> -1"}],
    ["B", "What is the type of this function?", ["'a list -> int", "int list -> int", "'a -> int", "'a list -> 'a"], "The elements are never inspected.", {c: "let rec len = function\n    | []      -> 0\n    | _ :: xs -> 1 + len xs"}],
    ["B", "Which constraint does this function get on `'a`?", ["equality", "comparison", "none", "numeric"], "It only uses `=`.", {c: "let rec contains x = function\n    | []      -> false\n    | y :: ys -> x = y || contains x ys"}],
    ["B", "Which of these values can NOT be compared with `=`?", ["fun x -> x + 1", "[ (1, \"a\") ]", "Some [ 2.0 ]", "set [ 1; 2 ]"], "Functions support neither equality nor ordering."],
    ["B", "What is the type of `twice`?", ["('a -> 'a) -> 'a -> 'a", "('a -> 'b) -> 'a -> 'b", "'a -> 'a -> 'a", "('a -> 'a) -> 'a"], "f is applied to its own result, so argument and result types of f are equal.", {c: "let twice f x = f (f x)"}],
    ["B", "What is the type of `compose`?", ["('a -> 'b) -> ('b -> 'c) -> 'a -> 'c", "('a -> 'b) -> ('a -> 'c) -> 'a -> 'c", "('b -> 'c) -> ('a -> 'b) -> 'a -> 'c", "('a -> 'a) -> ('a -> 'a) -> 'a -> 'a"], "x goes into f, and the result of f into g.", {c: "let compose f g x = g (f x)"}],
    ["B", "What is the type of `h`?", ["('a -> bool) -> 'a -> 'a -> 'a", "('a -> 'a) -> 'a -> 'a -> 'a", "('a -> bool) -> 'a -> 'b -> 'a", "bool -> 'a -> 'a -> 'a"], "p is a condition on x. The two branches x and y must have the same type.", {c: "let h p x y = if p x then x else y"}],
    ["B", "What does `int -> int -> int` mean?", ["int -> (int -> int)", "(int -> int) -> int", "int * int -> int", "(int * int) -> (int * int)"], "The arrow associates to the right: a function returning a function."],
    ["B", "Why is `let g = List.map id` rejected on its own?", ["The value restriction: g is not a function declaration", "List.map cannot be applied to only one argument", "id is only defined for lists of integers", "g must be declared with the keyword rec first"], "Write `let g xs = List.map id xs`, which can be generalised to 'a list -> 'a list."],
    ["B", "A payment is EITHER cash OR a card with a number. Which type models this best?", ["type P = Cash | Card of string", "type P = { Cash: bool; Card: string }", "type P = bool * string", "type P = string list"], "A union allows exactly one alternative; the others allow meaningless combinations."],
  ]],
  hof: ["Higher-order functions", [
    ["B", "What is the value of `v`?", ["7", "5", "10", "A function"], "add5 is a closure that remembers n = 5.", {c: "let adder n = fun x -> x + n\nlet add5 = adder 5\nlet v = add5 2"}],
    ["B", "What is the type of `let add x y = x + y`?", ["int -> int -> int", "int * int -> int", "(int -> int) -> int", "int -> int * int"], "A curried function takes one argument at a time."],
    ["B", "What is the value of `((-) 10) 3`?", ["7", "-7", "13", "A type error"], "`(-) a b` is a - b, so this is 10 - 3."],
    ["B", "What does `List.map ((+) 1) [1; 2; 3]` give?", ["[2; 3; 4]", "[1; 2; 3; 1]", "7", "[1; 1; 1]"], "`(+) 1` is the function that adds 1."],
    ["B", "What is `(f >> g) x`?", ["g (f x)", "f (g x)", "(f x) (g x)", "g x (f x)"], "`>>` applies the left function first."],
    ["B", "What is the value of the expression?", ["20", "12", "40", "[4; 16]"], "Keep 2 and 4, square to 4 and 16, sum to 20.", {c: "[1 .. 4]\n|> List.filter (fun x -> x % 2 = 0)\n|> List.map (fun x -> x * x)\n|> List.sum"}],
    ["B", "What is the type of `List.map`?", ["('a -> 'b) -> 'a list -> 'b list", "('a -> 'a) -> 'a list -> 'a", "('a -> bool) -> 'a list -> 'a list", "('a -> 'b) -> 'a -> 'b list"], "The result type of the function decides the element type of the result."],
    ["B", "What does `List.collect (fun x -> [x; -x]) [1; 2]` give?", ["[1; -1; 2; -2]", "[[1; -1]; [2; -2]]", "[1; 2; -1; -2]", "[1; -2]"], "collect maps and then concatenates."],
    ["B", "What is `List.forall (fun x -> x > 0) []`?", ["true", "false", "An exception", "None"], "No element violates the condition."],
    ["B", "Which function keeps the values under `Some` and drops every `None`?", ["List.choose", "List.filter", "List.collect", "List.tryFind"], "List.choose id removes the None values and the Some wrappers."],
    ["B", "What is `List.fold (-) 10 [1; 2; 3]`?", ["4", "-8", "8", "-4"], "((10 - 1) - 2) - 3 = 4."],
    ["B", "What is `List.foldBack (-) [1; 2; 3] 10`?", ["-8", "4", "8", "-4"], "1 - (2 - (3 - 10)) = -8."],
    ["B", "What does `List.fold (fun acc x -> x :: acc) [] [1; 2; 3]` return?", ["[3; 2; 1]", "[1; 2; 3]", "[3]", "6"], "Each new element is put in front of the accumulator, which reverses the list."],
    ["B", "What does this function compute?", ["The number of elements", "The sum of the elements", "The last element", "A copy of the list"], "One is added for every element, whatever its value.", {c: "let q xs = List.foldBack (fun _ n -> n + 1) xs 0"}],
  ]],
  collections: ["Sets and maps", [
    ["B", "What is `Set.ofList [3; 1; 3; 2]`?", ["set [1; 2; 3]", "set [3; 1; 3; 2]", "set [3; 1; 2]", "set [1; 2; 3; 3]"], "Duplicates vanish and the elements are kept in order."],
    ["B", "What is `Set.difference (set [1; 2; 3]) (set [2; 4])`?", ["set [1; 3]", "set [4]", "set [1; 3; 4]", "set [2]"], "The elements of the first set that are not in the second."],
    ["B", "What is `Set.map (fun x -> x % 2) (set [1; 2; 3; 4])`?", ["set [0; 1]", "set [1; 0; 1; 0]", "[1; 0; 1; 0]", "set [1; 2; 3; 4]"], "Equal results are merged, so a mapped set can be smaller."],
    ["B", "What does a type need in order to be used in a Set or as a Map key?", ["Comparison", "Only equality", "Mutability", "A hash code only"], "They are stored as balanced search trees."],
    ["B", "What is the value of `v`?", ["10", "1", "[1; 10]", "An exception"], "Adding an existing key replaces its value.", {c: "let m = Map.ofList [(\"a\", 1)]\nlet v = Map.find \"a\" (Map.add \"a\" 10 m)"}],
    ["B", "What is the value of `n`?", ["1", "2", "0", "3"], "Map.add returns a new map; m itself is unchanged.", {c: "let m = Map.ofList [(\"a\", 1)]\nlet m2 = Map.add \"b\" 2 m\nlet n = Map.count m"}],
    ["B", "How do `Map.find` and `Map.tryFind` differ on a missing key?", ["find raises an exception, tryFind returns None", "find returns None, tryFind raises an exception", "find returns 0, tryFind returns false", "find adds the key, tryFind does not"], "tryFind has the result type 'b option."],
    ["B", "In which order does `Set.fold` visit the elements?", ["From the smallest to the largest", "In the order they were added", "From the largest to the smallest", "In an unspecified order"], "Sets are ordered. Set.foldBack starts from the largest."],
    ["B", "What is the value of `r`?", ["\"abc\"", "\"cab\"", "\"cba\"", "\"bac\""], "Map.fold goes through the keys in ascending order.", {c: "let m = Map.ofList [(3, \"c\"); (1, \"a\"); (2, \"b\")]\nlet r = Map.fold (fun acc _ v -> acc + v) \"\" m"}],
    ["B", "You need to look up the price of a product by its number. What fits best?", ["Map<int, float>", "Set<int * float>", "(int * float) list", "int list * float list"], "A map gives one value per key and logarithmic lookup."],
  ]],
  trees: ["Finite trees", [
    ["B", "How many cases does a function on `type Tree = Leaf | Node of Tree * int * Tree` normally have, and how many recursive calls in the Node case?", ["Two cases, two recursive calls", "Two cases, one recursive call", "Three cases, two recursive calls", "One case, three recursive calls"], "One case per constructor, one recursive call per subtree."],
    ["B", "With `Leaf` of height 0, what does `height` compute in the `Node` case?", ["1 + max (height l) (height r)", "1 + height l + height r", "max (height l) (height r)", "1 + min (height l) (height r)"], "The longer of the two branches decides the height. Adding both would count nodes."],
    ["B", "What does `f` compute?", ["The sum of all values in the tree", "The number of nodes in the tree", "The height of the tree", "The largest value in the tree"], "Each node adds its own value x to the sums of both subtrees.", {c: "type Tree = Leaf | Node of Tree * int * Tree\nlet rec f = function\n    | Leaf           -> 0\n    | Node (l, x, r) -> f l + x + f r"}],
    ["B", "What is the in-order list of this tree?", ["[1; 2; 3]", "[2; 1; 3]", "[1; 3; 2]", "[3; 2; 1]"], "Left subtree, node, right subtree. Pre-order would be [2; 1; 3].", {c: "let t =\n    Node (Node (Leaf, 1, Leaf), 2,\n          Node (Leaf, 3, Leaf))"}],
    ["B", "Which traversal visits the node AFTER both subtrees?", ["Post-order", "Pre-order", "In-order", "Level-order"], "Post means after."],
    ["B", "What does an in-order traversal of a binary search tree give?", ["The values in ascending order", "The values in insertion order", "The values level by level", "The values in descending order"], "All smaller values are to the left of each node."],
    ["B", "The numbers 1, 2, 3, ..., n are inserted in that order into an unbalanced search tree. What is its height?", ["n", "log₂ n", "n / 2", "2n"], "Every new element goes to the right, so the tree is a chain."],
    ["B", "What does `eval` give for `Mul (Add (Num 1, Num 2), Num 4)`?", ["12", "9", "7", "16"], "The tree fixes the grouping: (1 + 2) * 4."],
    ["B", "What does `count` return for this tree?", ["4", "3", "2", "5"], "The root, a, b under a, and c.", {c: "type F = Item of string * F list\nlet rec count (Item (_, cs)) =\n    1 + List.sumBy count cs\nlet fs =\n    Item (\"r\", [Item (\"a\", [Item (\"b\", [])])\n                Item (\"c\", [])])"}],
    ["B", "How are two types that refer to each other declared?", ["type A = ... and B = ...", "type A = ... then B = ...", "type rec A = ... B = ...", "type A with B = ..."], "Mutually recursive functions use `let rec ... and ...` in the same way."],
  ]],
  efficiency: ["Cost, tail recursion and continuations", [
    ["B", "How long does `xs @ ys` take?", ["Proportional to the length of xs", "Proportional to the length of ys", "Constant time", "Proportional to the product of the lengths"], "xs is copied; ys is shared."],
    ["B", "What is the running time of this reverse on a list of length n?", ["O(n²)", "O(n)", "O(n log n)", "O(2ⁿ)"], "The append at depth k costs k steps: 0 + 1 + ... + (n-1).", {c: "let rec rev = function\n    | []      -> []\n    | x :: xs -> rev xs @ [x]"}],
    ["B", "Why is the naive recursive Fibonacci function slow?", ["It computes the same values again and again", "It builds up a very long list in memory", "Integer addition is slow for large values", "F# cannot optimise a double recursion"], "The number of calls grows exponentially with n."],
    ["B", "Why can `length` written as `1 + length xs` fail on a very long list?", ["Every element needs a stack frame", "The list is copied on every call", "The integer result is too large", "Pattern matching has a size limit"], "The addition is still pending when the recursive call is made."],
    ["B", "When is a call in tail position?", ["When nothing remains to be done after it returns", "When it is the last function declared in the file", "When it is applied to the tail of a list", "When it appears in the base case"], "Then the current stack frame can be reused."],
    ["B", "Which function is tail recursive?", ["f (n, acc) = if n = 0 then acc else f (n-1, acc*n)", "f n = if n = 0 then 1 else n * f (n-1)", "f xs = match xs with [] -> [] | x::r -> 2*x :: f r", "f n = if n < 2 then n else f (n-1) + f (n-2)"], "Only there is the recursive call the whole result."],
    ["B", "What does `loop [] [1; 2; 3]` return?", ["[3; 2; 1]", "[1; 2; 3]", "[]", "6"], "The head is moved onto the accumulator, so the order is reversed.", {c: "let rec loop acc = function\n    | []      -> acc\n    | y :: ys -> loop (y :: acc) ys"}],
    ["B", "In continuation-passing style, what is the argument `k`?", ["A function that receives the result and does the rest", "A counter of the recursive calls that remain", "The stack frame of the function that called", "A cache holding the results computed earlier"], "The pending work is stored in k instead of on the stack."],
    ["B", "What is the value of `sumC [1; 2; 3] (fun r -> r * 10)`?", ["60", "6", "51", "33"], "The continuation receives the sum 6 and multiplies it by 10.", {c: "let rec sumC xs k =\n    match xs with\n    | []      -> k 0\n    | x :: r  -> sumC r (fun s -> k (x + s))"}],
    ["B", "Why are continuations useful for recursion on trees?", ["They make both recursive calls tail calls", "They make the running time logarithmic", "They remove the need for a base case", "They let the tree be updated in place"], "A single accumulator cannot turn both calls of a tree recursion into tail calls."],
  ]],
  sequences: ["Sequences and lazy evaluation", [
    ["B", "How can an expression `e` be delayed in F#?", ["fun () -> e", "let x = e", "(e : unit)", "[ e ]"], "The body of a function is not evaluated until it is applied."],
    ["B", "What is printed by this program?", ["\"hi\" once", "\"hi\" twice", "Nothing", "A compile error"], "A lazy value is computed at the first Force and then remembered.", {c: "let v = lazy (printfn \"hi\"; 1)\nlet a = v.Force() + v.Force()"}],
    ["B", "How does a sequence differ from a list?", ["Its elements are computed only when requested", "It may contain elements of different types", "It gives constant time access to any element", "It can be changed after it is created"], "That is why a sequence can be infinite."],
    ["B", "What is the value of the expression?", ["[0; 2; 4]", "[2; 4; 6]", "[0; 1; 2]", "It never terminates"], "Only three elements of the infinite sequence are computed.", {c: "Seq.initInfinite (fun i -> 2 * i)\n|> Seq.take 3\n|> Seq.toList"}],
    ["B", "Which of these never finishes on an infinite sequence `s`?", ["Seq.length s", "Seq.head s", "Seq.take 5 s", "Seq.map id s"], "length must visit every element. The others stop or stay lazy."],
    ["B", "What does `yield!` do in a sequence expression?", ["Includes all elements of another sequence", "Includes the sequence as one single element", "Stops the sequence immediately", "Forces all elements to be computed"], "`yield` gives one element, `yield!` gives many."],
    ["B", "What is `calls` at the end?", ["6", "3", "0", "9"], "An uncached sequence is recomputed on each traversal.", {c: "let mutable calls = 0\nlet s = Seq.init 3 (fun i -> calls <- calls + 1; i)\nlet a = Seq.sum s\nlet b = Seq.sum s"}],
    ["B", "What does `Seq.cache` do?", ["Stores computed elements so they are computed once", "Computes all the elements immediately", "Sorts the sequence to make lookup faster", "Limits the sequence to a fixed maximum length"], "It stays lazy, so it also works on infinite sequences."],
    ["B", "In the sieve, what happens to the rest of the sequence after the prime p is yielded?", ["Multiples of p are filtered away before recursing", "All numbers below p are added again", "The sequence is reversed and searched", "The next number is yielded without any test"], "The next head is the smallest number not divisible by any earlier prime."],
  ]],
  modules: ["Modules and signatures", [
    ["B", "What does `open Temperature` do?", ["Makes the module's names usable without the prefix", "Loads the source file of the module and runs it", "Makes the module's private definitions public", "Copies the definitions of the module into a type"], "Without open you write Temperature.toFahrenheit."],
    ["B", "What is a signature file (`.fsi`) for?", ["It states which types and values a module exports", "It holds the function bodies that a module runs", "It lists the test cases that a module must pass", "It signs the compiled program of the module"], "Whatever is not listed is private to the implementation."],
    ["B", "In which order must the two files be given to the compiler?", ["Signature first, then implementation", "Implementation first, then signature", "The order does not matter", "Only the implementation is given"], "For example `#load \"Queue.fsi\" \"Queue.fs\"`."],
    ["B", "The signature only says `type Queue<'a>`. What can a user of the module do?", ["Use only the operations listed in the signature", "Read the fields of the underlying record", "Build queues directly with record syntax", "Pattern match on the representation"], "The type is abstract, so its representation can be changed freely."],
    ["B", "Why is the representation of an abstract type hidden?", ["So its invariant cannot be broken and it can be changed", "So that programs using it run in constant time", "So that the type cannot be polymorphic", "So that values of the type can be mutated"], "Users depend on the signature, not on the implementation."],
    ["B", "A queue is stored as a front list and a reversed rear list. What is the amortised cost of put and get?", ["O(1)", "O(n)", "O(log n)", "O(n²)"], "Each element is consed, reversed and removed once."],
  ]],
  reasoning: ["Proofs, testing and lambda calculus", [
    ["B", "What characterises a pure function?", ["Same result for the same argument, and no side effects", "It is declared with let but without the keyword rec", "It only takes immutable lists as its arguments", "It never gives rise to any compiler warnings"], "Then equals can be replaced by equals."],
    ["B", "What must be shown in the step of induction on lists?", ["P(x :: xs), assuming P(xs)", "P(xs), assuming P(x :: xs)", "P([]), assuming P(x :: xs)", "P(x), for every element x"], "The base case P([]) is shown separately."],
    ["B", "How many induction hypotheses are there in the `Node (l, x, r)` case for binary trees?", ["Two: one for l and one for r", "One: for the left subtree only", "Three: for l, x and r", "None: it is a base case"], "One for each subtree of the same type."],
    ["B", "What does a failing property-based test give you?", ["A counterexample input", "A proof that the code is wrong for all inputs", "The line that contains the bug", "A corrected version of the function"], "A passing run is evidence, not a proof."],
    ["B", "Which property is TRUE for all integer lists xs?", ["List.rev (List.rev xs) = xs", "List.rev xs = xs", "List.sort xs = xs", "List.distinct xs = xs"], "The others only hold for special lists."],
    ["B", "What does (λx. x x) y reduce to?", ["y y", "x x", "y", "λy. y y"], "Both occurrences of x are replaced by y."],
    ["B", "What is the normal form of (λx. λy. x) a b?", ["a", "b", "a b", "λy. a"], "Application groups to the left: first (λx. λy. x) a gives λy. a, which applied to b gives a."],
    ["B", "Which variable is free in λx. x y?", ["y", "x", "Both x and y", "Neither of them"], "x is bound by the λ; y is not."],
    ["B", "What is (λx. λy. x) y, avoiding capture?", ["λz. y", "λy. y", "λy. x", "y"], "Rename the bound y before substituting, so the free y is not captured."],
    ["B", "Which strategy always finds a normal form if one exists?", ["Normal order (leftmost outermost)", "Applicative order (arguments first)", "Rightmost innermost", "Any order, they all terminate"], "Applicative order may loop on an argument that is never used."],
  ]],
  xread: ["Exam: what does the code do?", [
    ["L5, E2612 Q1", "`PAX` is (carry-on, checked). What is `r`?", ["105", "20", "190", "100"], "85 for the person + 5 for the unknown carry-on bag + 15 for the weighed checked bag. An unknown checked bag would count 23.", {c: `let rec items def = function
    | [] -> 0
    | None :: rest -> def + items def rest
    | Some n :: rest -> n + items def rest

let rec payload = function
    | [] -> 0
    | (co, ch) :: rest -> 85 + items 5 co + items 23 ch + payload rest

let r = payload [ ([None], [Some 15]) ]`}],
    ["L4, E2612 Q2", "What is `r`?", ["36", "31", "13", "8"], "The fold adds n for Some n and the default 5 for None: 0 + 5 = 5, + 8 = 13, then `defaultArg None 5` = 5 and `defaultArg (Some 18) 5` = 18, so 13 + 5 + 18 = 36.", {c: `let weight d items =
    List.fold (fun s o -> s + defaultArg o d) 0 items

let r = weight 5 [None; Some 8; None; Some 18]`}],
    ["E2612 Q4", "What is `r`?", ["4", "3", "5", "0"], "The partial sums of 1/n! are 1, 2, 2.5, 2.667, 2.708. The first one closer to e = 2.71828 than 0.01 is 2.708, at k = 4.", {c: `let rec fact n = if n = 0 then 1.0 else float n * fact (n - 1)
let expN x k = List.sum [ for n in 0 .. k -> pown x n / fact n ]

let exptest (f: float -> int -> float) =
    let rec find k =
        if abs (System.Math.E - f 1.0 k) < 0.01 then k else find (k + 1)
    find 0

let r = exptest expN`}],
    ["L11, E2612 Q5", "What does `g 2.0 3` return?", ["About 6.333", "About 7.389", "About 5.0", "8.0"], "`term` runs through 1, 2, 2, 4/3 and `sum` adds them: 1 + 2 + 2 + 1.333 = 6.333. This is the tail-recursive, linear-time version of the exponential series.", {c: `let g x k =
    let rec aux n term sum =
        if n = k then sum + term
        else aux (n + 1) (term * x / float (n + 1)) (sum + term)
    aux 0 1.0 0.0`}],
    ["L4", "What does `q [3; 8; 1; 8]` return?", ["(8, 2)", "(8, 1)", "(20, 4)", "(3, 4)"], "The state is (largest so far, how many times it was seen). It starts at the head and folds over the tail.", {c: `let q (x :: xs) =
    List.fold (fun (m, c) y ->
        if y > m then (y, 1)
        elif y = m then (m, c + 1)
        else (m, c)) (x, 1) xs`}],
    ["E2605 Q2", "What is `r`?", ["[2; 3; 1]", "[1; 2; 3]", "[3; 2; 1]", "[[1]; [3; 2]]"], "`flat` appends each inner list in order: [] @ ... gives [2] @ ([3] @ ([1] @ [])). Nothing is sorted or reversed.", {c: `let rec flat = function
    | [] -> []
    | xs :: rest -> xs @ flat rest

let r = flat [[2]; [3]; []; [1]]`}],
    ["E2605 Q3", "`best0` gets a sorted list. What is `r`?", ["\"th\"", "\"mo\"", "\"we\"", "(\"th\", 3)"], "It walks through runs of equal days. `cur`/`n` is the current run, `best`/`m` the longest so far. \"th\" occurs 3 times.", {c: `let best0 (d :: ds) =
    let rec run cur n best m = function
        | [] -> best
        | x :: xs when x = cur ->
            if n + 1 > m then run cur (n + 1) cur (n + 1) xs
            else run cur (n + 1) best m xs
        | x :: xs -> run x 1 best m xs
    run d 1 d 1 ds

let r = best0 ["mo"; "mo"; "th"; "th"; "th"; "we"]`}],
    ["L5, E2605 Q3", "What does `h` return for `[\"tu\"; \"mo\"; \"tu\"; \"we\"]`?", ["\"tu\"", "(\"tu\", 2)", "\"mo\"", "2"], "`List.countBy id` gives (day, count) pairs, `List.maxBy snd` picks the pair with the largest count, and `fst` takes the day.", {c: `let h days =
    days |> List.countBy id |> List.maxBy snd |> fst`}],
    ["E2605 Q5", "A complex number is a pair. What is `mul (2.0, 1.0) (3.0, 1.0)`?", ["(5.0, 5.0)", "(6.0, 1.0)", "(7.0, 5.0)", "(5.0, 2.0)"], "Real part a1·a2 − b1·b2 = 6 − 1 = 5. Imaginary part a1·b2 + a2·b1 = 2 + 3 = 5.", {c: `let mul (a1, b1) (a2, b2) =
    (a1 * a2 - b1 * b2, a1 * b2 + a2 * b1)`}],
    ["E2512 Q1", "What is `r`?", ["41", "82", "30", "16"], "`skipWhile` drops stops before Hellerup, `takeWhile` keeps stops until the end station (not included): 25 + 16 = 41. The first-class doubling is not part of this function.", {c: `let route = [("A",3); ("Hellerup",25); ("Nivå",16); ("Helsingør",0)]

let fare a b =
    route
    |> List.skipWhile (fun (s, _) -> s <> a)
    |> List.takeWhile (fun (s, _) -> s <> b)
    |> List.sumBy snd

let r = fare "Hellerup" "Helsingør"`}],
    ["L5, E2512 Q3", "What is `Map.find 2 m`?", ["[(\"C\", \"D\"); (\"A\", \"B\")]", "[(\"A\", \"B\"); (\"C\", \"D\")]", "[(\"C\", \"D\")]", "[(\"A\", \"B\")]"], "The fold handles reservations from the left and puts each new trip in FRONT of the list already stored for that seat.", {c: `let add m (seat, a, b) =
    let plan = defaultArg (Map.tryFind seat m) []
    Map.add seat ((a, b) :: plan) m

let m = List.fold add Map.empty
            [ (2,"A","B"); (7,"A","C"); (2,"C","D") ]`}],
    ["L2, E2512 Q4", "What is `gcd 4 10`?", ["2", "4", "20", "0"], "gcd 4 10 → gcd 10 4 → gcd 4 2 → gcd 2 0 = 2. The first step just swaps the arguments, since 4 % 10 = 4.", {c: `let rec gcd a b =
    if b = 0 then a else gcd b (a % b)`}],
    ["E2512 Q5", "Fractions are pairs. What is `add (1, 4) (1, 6)`?", ["(5, 12)", "(10, 24)", "(2, 10)", "(2, 24)"], "lcm(4,6) = 12, so 1·3 + 1·2 = 5 over 12. Without shortening, the lcm still keeps the denominator small.", {c: `let rec gcd a b = if b = 0 then a else gcd b (a % b)
let lcm a b = a * b / gcd a b
let add (a1, b1) (a2, b2) =
    let l = lcm b1 b2
    (a1 * (l / b1) + a2 * (l / b2), l)`}],
    ["L9, E2512 Q6", "What is `r`?", ["F (-1, (2, 3))", "F (1, (-2, 3))", "F (-1, (4, 6))", "F (1, (2, 3))"], "`sign (a * b)` carries the sign, the pair holds absolute values, and both are divided by the gcd: 4/−6 becomes −2/3.", {c: `type Fraction = F of (int * (int * int))
let rec gcd a b = if b = 0 then a else gcd b (a % b)

let toFrac (a, b) =
    let a', b' = abs a, abs b
    let g = gcd a' b'
    F ((if a * b < 0 then -1 else 1), (a' / g, b' / g))

let r = toFrac (4, -6)`}],
    ["L7, E2512 Q7", "Each node stores its height. What is the height stored in the root of `t`?", ["3", "2", "4", "1"], "`foldBack` inserts from the right: 3, then 1, then 2. Root 3, 1 to its left, 2 to the right of 1: three levels.", {c: `type Tree = Leaf | Node of Tree * int * Tree * int
let height = function Leaf -> 0 | Node (_, _, _, h) -> h
let node (l, v, r) = Node (l, v, r, 1 + max (height l) (height r))

let rec insert x = function
    | Leaf -> node (Leaf, x, Leaf)
    | Node (l, v, r, h) as t ->
        if x < v then node (insert x l, v, r)
        elif x > v then node (l, v, insert x r)
        else t

let t = List.foldBack insert [2; 1; 3] Leaf`}],
    ["L7, E2605 Q7", "What does `f` return for a binary search tree?", ["Its values as a list in ascending order", "Its values in descending order", "Its values in pre-order (root first)", "Its values level by level"], "`acc` holds everything to the right of the current subtree: first r is put on acc, then v, then l in front. The result is the inorder list, with no `@`.", {c: `let rec f t acc =
    match t with
    | Leaf -> acc
    | Node (l, v, r) -> f l (v :: f r acc)`}],
    ["L7, E2612 Q7", "What is `compute 2.0 (Comp (Mul (X, X), Add (X, Const 1.0)))`?", ["9.0", "5.0", "6.0", "4.0"], "Comp (f, g) is f(g(x)): first g = x + 1 = 3, then f at 3 is 3·3 = 9.", {c: `let rec compute x = function
    | Const r     -> r
    | X           -> x
    | Add (a, b)  -> compute x a + compute x b
    | Mul (a, b)  -> compute x a * compute x b
    | Comp (f, g) -> compute (compute x g) f`}],
    ["L7, E2612 Q8", "What does `D (Mul (X, X))` return?", ["Add (Mul (Const 1.0, X), Mul (X, Const 1.0))", "Mul (Const 1.0, Const 1.0)", "Add (X, X)", "Mul (Const 2.0, X)"], "The product rule builds the tree literally. Nothing is simplified unless a separate `simplify` function does it.", {c: `let rec D = function
    | Const _    -> Const 0.0
    | X          -> Const 1.0
    | Add (a, b) -> Add (D a, D b)
    | Mul (a, b) -> Add (Mul (D a, b), Mul (a, D b))`}],
    ["L12, E2612 Q9", "What are the first three elements of `s`?", ["2.0, 1.5, then about 1.4167", "1.5, about 1.4167, then about 1.4142", "2.0, 2.0, then 2.0", "2.0, 1.0, then 0.5"], "`Seq.unfold` returns the current x as the element (so x0 = 2.0 is included) and the Newton step for x² − 2 as the next state.", {c: `let s =
    2.0 |> Seq.unfold (fun x ->
        Some (x, x - (x * x - 2.0) / (2.0 * x)))`}],
    ["L4, E2612 Q10", "What is `decode t [true; false; false; false; true; true]`?", ["\"sqe\"", "\"esq\"", "\"ees\"", "\"se\""], "true,false → \"s\"; false,false → \"q\"; true,true → \"e\". `go` keeps the subtree reached so far and restarts at the root after a leaf.", {c: `type Huff = Lf of string | Nd of Huff * Huff
let t = Nd (Nd (Lf "q", Lf "r"),
            Nd (Lf "s", Lf "e"))

let decode (t: Huff) bs =
    let rec go node bs =
        match node, bs with
        | Lf s, [] -> s
        | Lf s, _ -> s + go t bs
        | Nd (l, r), b :: rest -> go (if b then r else l) rest
        | Nd _, [] -> ""
    go t bs`}],
    ["L5, E2612 Q11", "What is `m`?", ["map [(\"a\", [false]); (\"b\", [true; false]); (\"c\", [true; true])]", "map [(\"a\", [false]); (\"b\", [false; true]); (\"c\", [true; true])]", "map [(\"a\", []); (\"b\", [true]); (\"c\", [true; true])]", "map [(\"a\", [false]); (\"b\", [false]); (\"c\", [true])]"], "`path` is built backwards on the way down (cheap `::`) and reversed once at the leaf.", {c: `type Huff = Lf of string | Nd of Huff * Huff

let tree2map t =
    let rec walk path m = function
        | Lf s -> Map.add s (List.rev path) m
        | Nd (l, r) -> walk (true :: path) (walk (false :: path) m l) r
    walk [] Map.empty t

let m = tree2map (Nd (Lf "a", Nd (Lf "b", Lf "c")))`}],
    ["L4, E2612 Q12", "What does `ft t 0 (fun l a r -> max l r + 1)` compute?", ["The height of the tree", "The number of nodes", "The sum of the values", "The number of leaves"], "`ft` is the fold for trees: `e` replaces every leaf and `f` replaces every node. Each node gives 1 + the larger subtree result.", {c: `type Tree<'a> = Lf | Nd of Tree<'a> * 'a * Tree<'a>

let rec ft t e f =
    match t with
    | Lf -> e
    | Nd (l, a, r) -> f (ft l e f) a (ft r e f)`}],
    ["L4, E2612 Q13", "What does `ft t [] (fun l a r -> r @ [a] @ l)` give for a binary search tree?", ["The values in descending order", "The values in ascending order", "The values in pre-order", "Only the values on the right spine"], "Right subtree first, then the node, then left: inorder backwards.", {c: `let rec ft t e f =
    match t with
    | Lf -> e
    | Nd (l, a, r) -> f (ft l e f) a (ft r e f)`}],
    ["L4, E2605 Q9", "What is `f [1; 2; 3; 4] (fun x -> x % 2 = 0) []`?", ["[4; 2]", "[2; 4]", "[4; 3; 2; 1]", "[]"], "It is a tail-recursive filter into the accumulator c. Elements that pass are put in front, so the order is reversed.", {c: `let rec f a b c =
    match a with
    | [] -> c
    | x :: xs -> if b x then f xs b (x :: c)
                 else f xs b c`}],
    ["L4, E2512 Q12", "What is `f (fun x -> x > 2) (fun x -> x * 10) [1; 3; 5]`?", ["[1; 30; 50]", "[30; 50]", "[10; 3; 5]", "[10; 30; 50]"], "Elements where `a x` holds are replaced by `b x`; the others are kept. It equals `List.map (fun x -> if a x then b x else x)`.", {c: `let rec f a b c =
    match c with
    | [] -> []
    | x :: xs -> if a x then b x :: f a b xs
                 else x :: f a b xs`}],
    ["L12, E2512 Q10", "What is `Seq.toList (Seq.take 3 s)`?", ["[1.5; 1.416666...; 1.414215...]", "[2.0; 1.5; 1.416666...]", "[1.5; 1.5; 1.5]", "[2.0; 2.0; 2.0]"], "The state x is updated FIRST and the new value is yielded, so x0 = 2.0 is not in the sequence.", {c: `let heron a x0 =
    Seq.unfold (fun x ->
        let y = (x + a / x) / 2.0
        Some (y, y)) x0

let s = heron 2.0 2.0`}],
    ["L12, E2512 Q11", "What is `r`?", ["16", "9", "10", "4"], "`skipWhile` drops the squares below 10 and `head` takes the first one that is left. Only as much of the infinite sequence as needed is computed.", {c: `let squares = Seq.initInfinite (fun i -> i * i)
let r = squares |> Seq.skipWhile (fun x -> x < 10) |> Seq.head`}],
    ["L12", "What is `Seq.toList (Seq.take 5 s)`?", ["[0; 1; 1; 2; 3]", "[1; 1; 2; 3; 5]", "[0; 1; 2; 3; 4]", "It never terminates"], "A recursive sequence expression: yield the first number, then continue with the next pair. `yield!` in tail position is safe and lazy.", {c: `let rec fibs a b = seq {
    yield a
    yield! fibs b (a + b) }

let s = fibs 0 1`}],
    ["L12", "What does this print?", ["ab ab 6", "ab 6", "a b 6", "6 ab ab"], "`v` is a function, so each call `v ()` runs the body again. A `lazy` value would print once.", {c: `let v () =
    printf "ab "
    3

let r = v () + v ()
printf "%d" r`}],
    ["L11", "What does `h [2; 3; 4] id` return?", ["24", "9", "[4; 3; 2]", "A function"], "Continuation-passing product: at the end k gets 1, and each stored step multiplies by one element.", {c: `let rec h xs k =
    match xs with
    | [] -> k 1
    | x :: rest -> h rest (fun p -> k (x * p))`}],
    ["L11", "What is `h [1; 2; 3] id`?", ["[1; 2; 3]", "[3; 2; 1]", "6", "[]"], "Each continuation puts its x in front of the result for the rest, then passes it on: a tail-recursive copy that keeps the order.", {c: `let rec h xs k =
    match xs with
    | [] -> k []
    | x :: rest -> h rest (fun r -> k (x :: r))`}],
    ["L11, E2512 Q14", "What does `g (fun x -> x < 3) (fun x -> 0) [1; 5; 2] []` return?", ["[0; 5; 0]", "[0; 0; 5]", "[0; 5; 2]", "[5]"], "The accumulator collects results in reverse; the base case `List.rev` restores the order.", {c: `let rec g a b c acc =
    match c with
    | [] -> List.rev acc
    | x :: xs -> g a b xs ((if a x then b x else x) :: acc)`}],
    ["L3", "What is `r`?", ["13", "23", "22", "12"], "`f` captured `k = 10` when it was declared (static binding), so f 3 = 13. The later `k = 20` does not change it.", {c: `let demo () =
    let k = 10
    let f x = x + k
    let k = 20
    f 3
let r = demo ()`}],
    ["L8", "What is `eval e Map.empty`?", ["9", "6", "7", "It fails: x is unbound"], "`Let` evaluates the first expression, binds the value in a new environment and evaluates the body there: x = 3, 3 · 3 = 9.", {c: `type E =
    | Num of int | Id of string
    | Prod of E * E | Let of string * E * E

let rec eval t env =
    match t with
    | Num n -> n
    | Id s -> Map.find s env
    | Prod (a, b) -> eval a env * eval b env
    | Let (s, a, b) -> eval b (Map.add s (eval a env) env)

let e = Let ("x", Num 3, Prod (Id "x", Id "x"))`}],
    ["L10", "`I` is an interpretation as the set of true variables. What does `models` return for `e` with `I = set [\"a\"]`?", ["false", "true", "A KeyNotFoundException", "set [\"a\"]"], "a ∧ ¬a is never true: `Var` is true when the name is in the set, `Not` negates, `And` needs both.", {c: `type PF = Var of string | Not of PF | And of PF * PF

let rec models i = function
    | Var x -> Set.contains x i
    | Not p -> not (models i p)
    | And (p, q) -> models i p && models i q

let e = And (Var "a", Not (Var "a"))`}],
    ["L9", "What does `h2 \"a\" [(\"a\", 2); (\"b\", 5); (\"a\", 3)]` return?", ["5", "10", "2", "[2; 3]"], "The fold adds t only for pairs whose key equals a. One pass over the list, no intermediate lists.", {c: `let h2 a xs =
    List.fold (fun s (k, t) -> if a = k then s + t else s) 0 xs`}],
  ]],
  xbugs: ["Exam: what is wrong with the code?", [
    ["L4, E2612 Q1", "What is wrong with `sum`?", ["The pattern x :: xs misses the empty list, so it always ends in a MatchFailureException", "It is not tail recursive, so it can never return a result", "`function` cannot be used together with `rec`", "The + operator forces the list to hold floats"], "The recursion always reaches [] and no case matches it. Add `| [] -> 0`.", {c: `let rec sum = function
    | x :: xs -> x + sum xs`}],
    ["E2612 Q1", "The task says each person weighs 85 kg. What is wrong?", ["The 85 is added only once, in the base case, not once per passenger", "Unknown bags are counted with the wrong default weights", "The recursion skips every second passenger", "`items` is applied to the wrong component of the pair"], "Put `85 +` in the passenger case and return 0 for the empty list. `defaultArg o 5` turns None into 5.", {c: `let items def xs = List.sumBy (fun o -> defaultArg o def) xs

let rec payload = function
    | [] -> 85
    | (co, ch) :: rest ->
        items 5 co + items 23 ch + payload rest`}],
    ["L1, E2612 Q3", "Why does this not type check?", ["`pown x n` is a float and `fact n` an int, and F# does not convert between them", "The function has to be declared with rec", "`pown` does not exist for floats", "A float cannot be returned from a function with an int argument"], "`fact n` is an int here, and float / int is a type error. Write `float (fact n)`, or let fact return float.", {c: `let rec fact n = if n = 0 then 1 else n * fact (n - 1)
let summand (x: float) n = pown x n / fact n`}],
    ["L1, E2612 Q3", "What goes wrong with this exponential series when k is large, e.g. 20?", ["The int factorial overflows, so the terms become wrong", "The recursion in fact is too deep for the stack", "pown returns an int for a large exponent", "List.sum cannot add more than 16 floats"], "13! no longer fits in a 32-bit int. Compute the factorial as a float, or compute each term from the previous one.", {c: `let rec fact n = if n = 0 then 1 else n * fact (n - 1)
let expN x k =
    List.sum [ for n in 0 .. k -> pown x n / float (fact n) ]`}],
    ["L12, E2612 Q4", "What is wrong with `exptest`?", ["Without abs a very negative difference also counts as close, so it can stop too early", "It can never terminate, because k only grows", "The recursive function needs two arguments", "`System.Math.E` is an int and cannot be subtracted"], "\"The difference is smaller than 0.01\" means `abs (E - f 1.0 k) < 0.01`. For a function that overshoots e, this version stops at once.", {c: `let exptest (f: float -> int -> float) =
    let rec find k =
        if System.Math.E - f 1.0 k < 0.01 then k
        else find (k + 1)
    find 0`}],
    ["L11, E2612 Q5", "The task asks for a tail-recursive function. Why is this not one?", ["The addition term + ... is still pending after the recursive call returns", "The function has too many parameters to be tail recursive", "It uses if instead of match", "The base case returns 0.0 and not an accumulator"], "A call is a tail call only if it is the whole result. Carry the sum as a parameter: `aux (n+1) next (sum + term)`.", {c: `let rec aux x k n term =
    if n > k then 0.0
    else term + aux x k (n + 1) (term * x / float (n + 1))`}],
    ["L11", "What is wrong with this tail-recursive factorial?", ["The accumulator starts at 0, so every result is 0", "The recursive call is not in tail position", "The accumulator must be the first parameter", "The pattern n is not exhaustive"], "The accumulator starts at the neutral element of the operation: 1 for *, 0 for +, [] for lists.", {c: `let fact n =
    let rec loop n acc =
        match n with
        | 0 -> acc
        | n -> loop (n - 1) (n * acc)
    loop n 0`}],
    ["L11, E2512 Q14", "This should work like `map`. What is wrong?", ["The result comes out reversed; the base case must return List.rev acc", "It is not tail recursive because of ::", "`acc` gets the wrong type from the empty list", "`f` is applied twice to every element"], "Each element is put in front of acc, so the first element ends up last.", {c: `let rec mapTR f xs acc =
    match xs with
    | [] -> acc
    | x :: rest -> mapTR f rest (f x :: acc)`}],
    ["L4, E2512 Q2", "`revenue` should add up all prices. What is wrong with this fold?", ["The function ignores the accumulator, so only the last price is returned", "List.fold needs the list before the start value", "The start value must be the first reservation", "fold cannot call another function inside its lambda"], "It must be `fun acc r -> acc + price r route`.", {c: `let revenueF rs route =
    List.fold (fun acc r -> price r route) 0 rs`}],
    ["L2, E2512 Q1", "The exam wants an error when the start station is unknown. What happens here?", ["A missing station silently gives 0 instead of failing with \"Invalid start\"", "It does not compile, since the base case must be a failwith", "It loops forever on an unknown station", "It charges the price of the whole route"], "Fail in the base case: `| [] -> failwith \"Invalid start\"`.", {c: `let rec fromStart a = function
    | [] -> []
    | (s, p) :: rest when s = a -> (s, p) :: rest
    | _ :: rest -> fromStart a rest

let price a route = fromStart a route |> List.sumBy snd`}],
    ["L5, E2512 Q3", "This should build the seat map. What is wrong?", ["Map.add replaces the seat's old trips, so only the last one is kept", "Map.add changes m in place, which is not allowed", "Map.empty needs an explicit type annotation here", "The fold has its two arguments in the wrong order"], "First read what is there: `match Map.tryFind seat m with Some plan -> ... | None -> ...`, then add the extended list.", {c: `let seatmap rs =
    List.fold (fun m (seat, a, b) ->
        Map.add seat [ (a, b) ] m) Map.empty rs`}],
    ["L5", "What is wrong with this function?", ["The result of Map.add is thrown away, so the returned map never changes", "Map.add requires the key to be present already", "Maps cannot be passed as arguments", "Map.add must be declared with rec"], "Maps are immutable. Return the new map: `Map.add k v m`.", {c: `let register k v (m: Map<string, int>) =
    Map.add k v m |> ignore
    m`}],
    ["L5, E2512 Q1", "What is wrong with using `Map.find` here?", ["A missing name raises an exception; use Map.tryFind and handle None", "Map.find returns an option, so + does not type check", "Map.find only works on int keys", "Map.find removes the entry from the map"], "`Map.tryFind` gives Some v or None, so the missing case must be handled.", {c: `let total names (prices: Map<string, int>) =
    List.sumBy (fun n -> Map.find n prices) names`}],
    ["L7, E2512 Q7", "This should insert into a binary search tree. What is wrong?", ["The recursive result replaces the whole node: v and the other subtree are lost", "The comparison should use <= and >=", "The Leaf case must call insert again", "Trees cannot be built inside a match"], "Rebuild the node around the recursive call: `Node (insert x l, v, r)`.", {c: `type Tree = Leaf | Node of Tree * int * Tree

let rec insert x = function
    | Leaf -> Node (Leaf, x, Leaf)
    | Node (l, v, r) as t ->
        if x < v then insert x l
        elif x > v then insert x r
        else t`}],
    ["L7, E2605 Q7", "This should check the search tree property. What is wrong?", ["It only compares a node with its direct children, not with whole subtrees", "It does not handle the Leaf case", "The two recursive calls cannot be joined with &&", "It only works on balanced trees"], "In root 5 → left 3 → right 9, every parent/child pair is fine, but 9 is in the left subtree of 5. Check that the inorder list is strictly increasing.", {c: `let rec isBST = function
    | Leaf -> true
    | Node (l, v, r) ->
        let below = match l with Node (_, a, _) -> a < v | Leaf -> true
        let above = match r with Node (_, b, _) -> v < b | Leaf -> true
        below && above && isBST l && isBST r`}],
    ["L7, E2512 Q7", "Each node stores its height. What is wrong after an insert?", ["The old height h is reused, so it is wrong when the tree grows", "A node cannot hold both a value and a height", "The height should be the sum of the subtree heights", "Insertion into the right subtree is never possible"], "Recompute it from the new subtrees: `1 + max (height l') (height r)`.", {c: `// Node of left * value * right * height
let rec insert x = function
    | Leaf -> Node (Leaf, x, Leaf, 1)
    | Node (l, v, r, h) when x < v -> Node (insert x l, v, r, h)
    | Node (l, v, r, h) when x > v -> Node (l, v, insert x r, h)
    | t -> t`}],
    ["L2", "Why is the last case never used?", ["y in the first pattern is a new name that matches anything", "A match cannot have two cases with tuples", "The guard is missing a default", "The compiler reorders the cases"], "A name in a pattern binds, it does not compare with an existing value. Use a guard: `| (a, _) when a = y`.", {c: `let y = 0
let isY pair =
    match pair with
    | (y, _) -> true
    | _ -> false`}],
    ["L2, E2612 Q1", "The compiler warns about this match. What is missing?", ["The case Some n with n <= 0 is not covered", "The case None is written twice", "A guard cannot be used on option values", "Nothing, the match is complete"], "Guards do not count towards completeness. Add `| Some _ -> ...` for the rest.", {c: `let kind w =
    match w with
    | None -> "unknown"
    | Some n when n > 0 -> "weighed"`}],
    ["L3", "Why does `avg` not type check?", ["List.length gives an int, and a float cannot be divided by an int", "List.sum cannot add floats", "The / operator only works on integers", "A function on lists must use rec"], "Write `List.sum xs / float (List.length xs)`, or simply `List.average xs`.", {c: `let avg (xs: float list) =
    List.sum xs / List.length xs`}],
    ["L2", "What is wrong with `count`?", ["Without rec, count is not defined inside its own body", "The base case must come last", "xs is not allowed as a pattern name", "1 + cannot be applied to a recursive call"], "`let rec count = function ...`.", {c: `let count = function
    | [] -> 0
    | _ :: xs -> 1 + count xs`}],
    ["L3", "Why does this not type check?", ["f xs :: ... is wrong here: [x] is a list, so :: would need a list of lists on the right", "The function needs two parameters to build a list", "`::` can only be used in patterns", "The empty list must be written as null"], "`::` takes an element and a list. Write `x :: dup xs` or `[x; x] @ dup xs`.", {c: `let rec dup = function
    | [] -> []
    | x :: xs -> [x] :: x :: dup xs`}],
    ["L4", "`sub [1; 2]` should compute (0 − 1) − 2 = −3, but gives −1. Why?", ["foldBack groups from the right, so it computes 1 − (2 − 0); use List.fold", "foldBack visits the elements from left to right, so it computes 2 − 1", "foldBack cannot take an operator as its function", "The start value 0 is ignored by foldBack"], "`List.foldBack f [a; b] e` is f a (f b e). `List.fold f e [a; b]` is f (f e a) b.", {c: `let sub xs = List.foldBack (-) xs 0`}],
    ["L12", "What happens when `nats 0` is evaluated?", ["It recurses forever before returning anything, because Seq.append's argument is evaluated eagerly", "It returns the infinite sequence 0, 1, 2, ...", "It returns an empty sequence", "It does not compile, since sequences cannot be recursive"], "Delay the recursive call: use `seq { yield n; yield! nats (n + 1) }`, or wrap the body in `Seq.delay`.", {c: `let rec nats n =
    Seq.append (Seq.singleton n) (nats (n + 1))`}],
    ["L12, E2512 Q11", "Why can this never return?", ["Seq.filter keeps searching and List conversion needs the whole infinite sequence first", "Seq.filter cannot be used on infinite sequences at all", "Seq.head must come before Seq.filter", "The lambda must be declared with rec"], "`Seq.toList` needs the end of the sequence. Use `Seq.find` or `Seq.filter ... |> Seq.head`.", {c: `let r =
    Seq.initInfinite id
    |> Seq.filter (fun x -> x * x > 50)
    |> Seq.toList
    |> List.head`}],
    ["L12, E2512 Q10", "What is wrong with this Heron sequence?", ["The state is never updated, so every element is the same number", "Seq.unfold can only produce finite sequences", "The state and the element must have different types", "Some cannot be used with a pair of equal values"], "The second part of the pair is the next state. It must be the new value: `Some (y, y)`.", {c: `let heron a x0 =
    Seq.unfold (fun x ->
        let y = (x + a / x) / 2.0
        Some (y, x)) x0`}],
    ["L7, E2612 Q8", "What is wrong with the chain rule here?", ["The outer derivative must be composed with g: Mul (D g, Comp (D f, g))", "The two factors of Mul are in the wrong order", "D cannot be applied to a part of the expression", "The result should be Add, not Mul"], "(f∘g)' = g'·(f'∘g). `D f` alone is f'(x), not f'(g(x)).", {c: `    | Comp (f, g) -> Mul (D g, D f)`}],
    ["L7, E2612 Q7", "What is wrong with this case of `compute`?", ["It applies the functions in the wrong order: g must be applied first", "compute cannot call itself twice in one case", "Comp should multiply the two results", "x cannot be replaced by another float"], "f(g(x)) is `compute (compute x g) f`.", {c: `    | Comp (f, g) -> compute (compute x f) g`}],
    ["L4, E2612 Q10", "This decoder returns only the first character. What is wrong?", ["At a leaf it stops, instead of restarting at the root with the remaining bits", "It goes left on true instead of right", "The helper needs to be declared outside decode", "Booleans cannot be matched in a list pattern"], "At a leaf with bits left: `s + go t bs`, where t is the whole tree.", {c: `let decode t bs =
    let rec go node bs =
        match node, bs with
        | Lf s, _ -> s
        | Nd (l, r), b :: rest -> go (if b then r else l) rest
        | _, [] -> ""
    go t bs`}],
    ["L6, E2605 Q6", "What is wrong with this polar conversion?", ["atan (b / a) gives the wrong angle when a is negative", "r should be a + b, not a square root", "The result must be a float and not a pair", "sqrt cannot take a sum as its argument"], "For (−1, 0) it gives angle 0, which is (1, 0). `atan2 b a` handles all four quadrants.", {c: `let toPolar (a: float, b: float) =
    (sqrt (a * a + b * b), atan (b / a))`}],
    ["L9, E2512 Q6", "What is wrong with this `toFrac`?", ["(1, 2), (2, 4) and (-1, -2) give different representations of the same number", "It fails for every negative numerator", "A constructor cannot take a nested tuple", "b = 0 is rejected too late to matter"], "Keep the sign separate, take absolute values and divide by the gcd. That also answers the uniqueness question.", {c: `let toFrac (a, b) =
    if b = 0 then failwith "zero denominator"
    else F (1, (a, b))`}],
    ["L9, E2512 Q6", "Fractions are stored as `F (sign, (a, b))` and always shortened. Which number can still have two representations if nothing more is done?", ["Zero: F (1, (0, 1)) and F (-1, (0, 1))", "One: F (1, (1, 1)) and F (-1, (-1, 1))", "A half: F (1, (1, 2)) and F (1, (2, 4))", "No number can, shortening is enough"], "Force the sign of 0 to 1, e.g. `if a = 0 then 1 else ...`. Then structural equality is correct.", {}],
    ["L9, E2605 Q8", "The signature says `type Complex` with `[<Sealed>]`, and the user writes `match z with Std (a, b) -> a`. What happens?", ["It does not compile: the signature hides the constructors", "It works, since union constructors are always public", "It compiles but fails at run time", "It works only if z was made with StdComplex"], "Only what the signature lists is visible. Offer functions such as Re and Im.", {}],
    ["L8", "What is wrong with the `Let` case?", ["The body is evaluated in the old environment, so the new name is not found", "Map.add changes the old environment permanently", "The value must be added before it is evaluated", "Let cannot be nested inside another Let"], "Use the extended environment: `eval body (Map.add s v env)`.", {c: `    | Let (s, a, body) ->
        let env1 = Map.add s (eval a env) env
        eval body env`}],
    ["L4", "What is wrong with this `filter`?", ["The elements that fail the test drop the rest of the list too", "It is missing the rec keyword", "The guard cannot call a function", "The result is returned in reverse order"], "The last case must continue: `| _ :: xs -> filter p xs`.", {c: `let rec filter p = function
    | [] -> []
    | x :: xs when p x -> x :: filter p xs
    | _ -> []`}],
    ["L9", "What is the main problem with this function, if the list is long?", ["It builds two intermediate lists where one pass is enough", "It gives the wrong sum for repeated keys", "List.filter changes the input list", "The annotation t: int is a type error"], "The result is right, but a single fold or `List.sumBy` with an if does it in one pass.", {c: `let h a xs =
    let xs1 = List.filter (fun (k, t) -> a = k) xs
    let xs2 = List.map (fun (k, t: int) -> t) xs1
    List.sum xs2`}],
    ["E2612 Q9", "A solution uses `let mutable` and a `while` loop and gives correct results. What is the problem in this exam?", ["Imperative features are not allowed, so write it with recursion or Seq", "Mutable variables cannot hold floats", "A while loop cannot be used in F#", "Nothing, any correct F# gets full marks"], "The exam sheet bans assignments, arrays and so on. Use recursion, List functions or `Seq.unfold`.", {}],
  ]],
  xtypes: ["Exam: types and derivations", [
    ["L4, E2612 Q12", "What is the type of `ft`?", ["Tree<'a> -> 'b -> ('b -> 'a -> 'b -> 'b) -> 'b", "Tree<'a> -> 'a -> ('a -> 'a -> 'a -> 'a) -> 'a", "Tree<'a> -> 'b -> ('a -> 'b) -> 'b", "Tree<'a> -> 'b -> ('b -> 'b -> 'b) -> 'b"], "`t` is matched with Lf/Nd, so it is a Tree<'a>. `e` is returned in one case: the result type 'b. `f` gets (recursive result, a, recursive result) and returns the result.", {c: `let rec ft t e f =
    match t with
    | Lf -> e
    | Nd (l, a, r) -> f (ft l e f) a (ft r e f)`}],
    ["L9, E2612 Q12", "In a derivation for `ft`, why may the type of the node value `a` stay a free variable 'a?", ["No operation is applied to it: it is only passed on to f", "Values in trees are always generic in F#", "It is bound by a pattern, and patterns never restrict types", "Because ft is declared with rec"], "The argument for \"most general\": every constraint comes from the code, and nothing else forces 'a or 'b to be anything special (no =, <, +).", {}],
    ["L9, E2612 Q12", "What is the first step of a type derivation on the exam?", ["Give a fresh type variable to the function, each parameter and the result, then collect constraints line by line", "Run the function on an example and read off the types of the values", "Assume all parameters are int and generalise afterwards", "Write the type annotations into the code and compile it"], "Then solve the constraints, and end with: no other constraints exist, so this is the most general type.", {}],
    ["L4, E2612 Q13", "Which arguments make `ft et ee ef` have type int?", ["et = Nd (Lf, 1, Lf), ee = 0, ef = fun l a r -> l + a + r", "et = Nd (1, Lf, Lf), ee = 0, ef = fun l a r -> l + a + r", "et = Lf, ee = Lf, ef = fun l a r -> a", "et = Nd (Lf, 1, Lf), ee = 0, ef = fun a b -> a + b"], "The constructor order is left, value, right; ef takes three arguments; ee and the result of ef are int.", {}],
    ["L9, E2512 Q12", "What is the principal type of `f`?", ["('a -> bool) -> ('a -> 'a) -> 'a list -> 'a list", "('a -> bool) -> ('a -> 'b) -> 'a list -> 'b list", "('a -> bool) -> ('a -> 'a) -> 'a list -> 'a", "('a -> 'b) -> ('a -> 'b) -> 'a list -> 'b list"], "`b x` and `x` are both consed onto the same list, so b must return the same type as x.", {c: `let rec f a b c =
    match c with
    | [] -> []
    | x :: xs -> if a x then b x :: f a b xs
                 else x :: f a b xs`}],
    ["L4, E2512 Q13", "Which arguments make `f ea eb ec` have type (int -> int) list?", ["ea = (fun g -> g 0 = 0), eb = id, ec = [ (fun x -> x + 1) ]", "ea = (fun x -> x > 0), eb = (fun x -> x + 1), ec = [ 1; 2 ]", "ea = (fun g -> true), eb = (fun g -> g 1), ec = [ (fun x -> x) ]", "ea = id, eb = id, ec = [ (fun x -> x) ]"], "'a must be int -> int: ec is a list of such functions, ea takes one and gives bool, eb maps one to one.", {c: `// f : ('a -> bool) -> ('a -> 'a) -> 'a list -> 'a list`}],
    ["L9, E2605 Q9", "What is the principal type of `f`?", ["'a list -> ('a -> bool) -> 'a list -> 'a list", "'a list -> ('a -> bool) -> 'b list -> 'b list", "'a list -> ('b -> bool) -> 'a list -> 'a list", "'a list -> ('a -> 'a) -> 'a list -> 'a list"], "`x` comes from a, is tested by b and is consed onto c, so all three share the element type.", {c: `let rec f a b c =
    match a with
    | [] -> c
    | x :: xs -> if b x then f xs b (x :: c)
                 else f xs b c`}],
    ["L9", "What is the type of `g`?", ["('a -> 'b list) -> 'a list -> 'b list", "('a -> 'b) -> 'a list -> 'b list", "('a -> 'a list) -> 'a -> 'a list", "('a list -> 'b) -> 'a list -> 'b"], "`f x` is an operand of @, so f returns a list. x is an element of the second argument.", {c: `let rec g f = function
    | [] -> []
    | x :: xs -> f x @ g f xs`}],
    ["L9", "What is the type of `h`?", ["('a -> 'b option) -> 'a list -> 'b option", "('a -> bool) -> 'a list -> 'a option", "('a -> 'b) -> 'a list -> 'b option", "('a -> 'a option) -> 'a list -> 'a"], "`f x` is matched with Some/None, so it is an option, and `Some y` is returned as it is.", {c: `let rec h f = function
    | [] -> None
    | x :: xs ->
        match f x with
        | None -> h f xs
        | r -> r`}],
    ["L9", "What is the type of `k`?", ["('a -> 'b -> 'c) -> 'a * 'b -> 'c", "('a * 'b -> 'c) -> 'a -> 'b -> 'c", "('a -> 'b) -> 'a * 'a -> 'b", "('a -> 'a -> 'a) -> 'a * 'a -> 'a"], "The second argument is a pair pattern, and f takes the two parts one at a time: this is uncurrying.", {c: `let k f (x, y) = f x y`}],
    ["L9", "What is the type of `m`?", ["('a -> bool) -> 'a list -> 'a list * 'a list", "('a -> bool) -> 'a list -> bool * 'a list", "('a -> 'a) -> 'a list -> 'a list * 'a list", "('a -> bool) -> 'a -> 'a * 'a"], "The base case returns a pair of empty lists and each step conses x onto one of them.", {c: `let rec m p = function
    | [] -> ([], [])
    | x :: xs ->
        let (ys, ns) = m p xs
        if p x then (x :: ys, ns) else (ys, x :: ns)`}],
    ["L3", "What is the type of `n`?", ["'a -> 'a list -> bool when 'a: equality", "'a -> 'a list -> bool when 'a: comparison", "'a -> 'b list -> bool", "int -> int list -> bool"], "`=` gives the equality constraint; `<` or `>` would give comparison.", {c: `let rec n x = function
    | [] -> false
    | y :: ys -> y = x || n x ys`}],
    ["L7, E2512 Q7", "Why does `insertT` have the constraint `'a : comparison`?", ["The values are compared with < and > to choose the subtree", "All generic types in F# have this constraint", "The tree type is recursive", "Heights are integers, and integers are comparable"], "The constraint comes from the operations on the values of type 'a, not from the height.", {}],
    ["L3", "What is the type of `s`?", ["int -> int list -> int", "'a -> 'a list -> 'a when 'a: (+)", "int -> int -> int", "'a -> 'b list -> 'a"], "Nothing else fixes the type of +, so it defaults to int. F# has no generic '+' in such a function.", {c: `let s start xs = List.fold (+) start xs`}],
    ["L9", "Why does this not type check?", ["g would need the two types int -> ... and bool -> ... at the same time", "A tuple cannot hold the result of two calls", "g is missing the rec keyword", "true and 1 cannot appear in the same file"], "A parameter gets one type inside the body. Only let-bound names are generalised.", {c: `let f g = (g 1, g true)`}],
    ["L2", "What is the type of `p`?", ["(int -> int) -> int -> int", "int -> int -> int", "('a -> 'a) -> 'a -> 'a", "(int -> 'a) -> int -> 'a"], "`f x + 1`: f x must be an int because 1 is, and `x > 0` makes x an int.", {c: `let p f x = if x > 0 then f x + 1 else x`}],
    ["L12", "What is the type of `u`?", ["('a -> bool) -> ('a -> 'a) -> 'a -> seq<'a>", "('a -> bool) -> ('a -> 'b) -> 'a -> seq<'b>", "(bool -> 'a) -> 'a -> seq<'a>", "('a -> bool) -> ('a -> 'a) -> 'a -> 'a list"], "x is tested by p, passed to f, and the result is used as the next x, so f : 'a -> 'a.", {c: `let rec u p f x = seq {
    if p x then
        yield x
        yield! u p f (f x) }`}],
    ["L11", "What are the most general types of `k` and `sumC`?", ["k : int -> 'a, and sumC : int list -> (int -> 'a) -> 'a", "k : int -> int only, and sumC : int list -> int", "k : 'a -> 'a, and sumC : 'a list -> 'a", "k : int list -> 'a, and sumC : int -> 'a"], "The continuation may return any type, for example a string: `sumC [1;2] string`.", {c: `let rec sumC xs k =
    match xs with
    | [] -> k 0
    | x :: r -> sumC r (fun s -> k (x + s))`}],
    ["L9", "What is the type of `pipe`?", ["('a -> 'b) list -> 'a -> 'b", "('a -> 'a) list -> 'a -> 'a", "'a list -> ('a -> 'a) -> 'a", "('a -> 'a) -> 'a list -> 'a list"], "The fold keeps the state type through every step, so each function must map 'a to 'a.", {c: `let pipe fs x = List.fold (fun v f -> f v) x fs`}],
  ]],
  xwrite: ["Exam: solving the tasks", [
    ["L4, E2612 Q2", "The task says: no recursion, use higher-order list functions, and sum something over a list. Which fits?", ["List.fold (or List.sumBy) with the sum as the state", "List.map, returning the sum from the lambda", "List.filter followed by List.head", "A recursive helper inside the function"], "`List.fold (fun acc x -> acc + cost x) 0 xs` or `List.sumBy cost xs`.", {}],
    ["E2612 Q1", "The task says the function \"must not use any library functions\". Which solution is allowed?", ["Your own recursion with pattern matching, using +, :: and @", "List.sumBy with a lambda", "List.fold with a start value", "List.map followed by your own sum"], "Write one small recursive function per list you walk through.", {}],
    ["L11, E2612 Q5", "How do you make `exp x k` tail recursive and linear in multiplications?", ["Pass the index, the current term and the sum as parameters, and update the term by x / (n+1)", "Call pown and a factorial function inside an accumulator loop", "Cache the factorials in an array", "Use List.map to build all terms with pown, then add them"], "Each step: one multiplication and one division for the next term, one addition. The naive version does 0 + 1 + ... + k multiplications twice: quadratic.", {}],
    ["E2612 Q5", "How many multiplications does the naive `expN x k` need, with `pown x n / fact n` for every n?", ["Quadratic in k", "Linear in k", "Constant", "Exponential in k"], "Term n costs about n multiplications for the power and n for the factorial: 0 + 1 + ... + k is about k²/2.", {}],
    ["L7, E2612 Q6", "How is the data type extended with exp, log and composition?", ["| Exp of Fexpr | Log of Fexpr | Comp of Fexpr * Fexpr", "| Exp of float | Log of float | Comp of float * float", "| Exp | Log | Comp", "| Exp of Fexpr * float | Log of Fexpr * float | Comp of Fexpr list"], "Each constructor takes its subexpressions, of the type itself.", {}],
    ["L7, E2612 Q8", "What is D(Log f), when f is any expression?", ["Div (D f, f)", "Div (Const 1.0, f)", "Div (Const 1.0, D f)", "Log (D f)"], "Chain rule: (ln f)' = f'/f. For f = X this gives 1/X.", {}],
    ["L7, E2612 Q8", "What is D(Exp f)?", ["Mul (D f, Exp f)", "Exp (D f)", "Exp f", "Mul (f, Exp (D f))"], "Chain rule: (e^f)' = f'·e^f.", {}],
    ["L12, E2612 Q9", "Which library function is the shortest way to make the sequence x0, x1, x2, ... where each element is computed from the previous one?", ["Seq.unfold", "Seq.map", "Seq.fold", "Seq.filter"], "`x0 |> Seq.unfold (fun x -> Some (x, step x))`. Or `seq { yield x; yield! loop (step x) }`.", {}],
    ["L12, E2612 Q9", "How do you test a Newton iteration for the square root of 2 in one expression?", ["Seq.item 10 (newton (Sub (Mul (X, X), Const 2.0)) 1.0)", "Seq.toList (newton (Sub (Mul (X, X), Const 2.0)) 1.0)", "Seq.last (newton (Sub (Mul (X, X), Const 2.0)) 1.0)", "Seq.length (newton (Sub (Mul (X, X), Const 2.0)) 1.0)"], "The sequence is infinite, so only take a finite part: Seq.item, Seq.take or Seq.find.", {}],
    ["L4, E2612 Q10", "What should the helper in the Huffman decoder take as arguments?", ["The subtree reached so far and the remaining booleans", "The whole tree only", "The decoded string and the number of bits read", "A map from paths to strings and the booleans"], "The outer function keeps the whole tree in scope, so the helper can restart there after a leaf.", {}],
    ["L5, E2612 Q11", "You have `m : Map<string, bool list>` and a list of strings. Which gives the encoded bool list?", ["List.collect (fun s -> Map.find s m) strings", "List.map (fun s -> Map.find s m) strings", "List.choose (fun s -> Map.find s m) strings", "Map.filter (fun s _ -> List.contains s strings) m"], "`map` would give a list of lists. `collect` concatenates them.", {}],
    ["L4, E2605 Q1", "Which type for availability lets `[[\"mo\";\"tu\"]; [\"th\"]]` be written directly?", ["type avail = string list list", "type avail = string * string list", "type avail = A of string", "type avail = Map<string, string>"], "A type abbreviation is enough; a union constructor would have to be written in front of the value.", {}],
    ["L2, E2605 Q2", "Without library functions, how do you flatten a list of lists?", ["Match [] -> [] and xs :: rest -> xs @ flatten rest", "Match [] -> [] and xs :: rest -> xs :: flatten rest", "Match [] -> [] and [x] :: rest -> x :: flatten rest", "Use List.concat"], "`::` would keep the nesting. `@` is an operator the task allows.", {}],
    ["L4, E2512 Q2", "Revenue with `List.fold` and no recursion. Which is right?", ["List.fold (fun acc r -> acc + price r route) 0 reservations", "List.fold (fun r -> price r route) 0 reservations", "List.fold (+) 0 (price route reservations)", "List.fold (fun acc r -> price r route :: acc) 0 reservations"], "The lambda takes the state first, then the element.", {}],
    ["L5, E2512 Q3", "Which is the standard way to add `x` to the list stored under key `k` in a map?", ["match Map.tryFind k m with Some l -> Map.add k (x :: l) m | None -> Map.add k [x] m", "Map.add k x m", "(Map.find k m) <- x :: Map.find k m", "Map.map (fun _ l -> x :: l) m"], "Look up, extend, add back. `Map.change` does the same in one call.", {}],
    ["L2, E2512 Q4", "How is lcm computed from gcd without overflow for larger numbers?", ["a / gcd a b * b", "a * b * gcd a b", "gcd a b / (a * b)", "a % b * gcd a b"], "Divide first: the division is exact, and the intermediate result stays small.", {}],
    ["L9, E2512 Q6", "Which declaration adds `+` to the type Fraction?", ["static member (+) (x: Fraction, y: Fraction) = add x y", "let (+) x y = add x y inside the union declaration", "member (+) y = add this y", "override (+) (x, y) = add x y"], "A type augmentation: `type Fraction with static member (+) (x, y) = ...` or write the members indented under the union cases.", {}],
    ["L9, E2605 Q8", "What does `[<Sealed>] type Complex` with `static member ...` lines in a signature give?", ["An abstract type whose listed operators and functions are all a user can use", "A type that nobody can create values of", "A type whose constructors are public", "A class that can be inherited from"], "The implementation file then declares the union and the same members.", {}],
    ["L9, E2512 Q6", "In a module implementation, which order makes `toFrac (1,3) + toFrac (2,5) * toFrac (-1,1)` easy?", ["Type with its members after the helper functions gcd, lcm, add and mul on pairs", "The members first, then the helper functions", "One big match inside toPair", "Separate types for positive and negative fractions"], "F# reads top to bottom: a function must be declared before it is used.", {}],
    ["L9, E2605 Q8", "Complex numbers may be stored as Std or Polar. How is `+` implemented?", ["Convert both to standard form with a helper, then add the components", "Add r and phi of the two numbers", "Only allow + when both are Std", "Multiply in polar form and convert back"], "Write `toStd` and `toPolar` helpers once; every member then starts by converting.", {}],
    ["L7, E2512 Q7", "What is the case for inserting `x` into `Node (l, v, r, h)` when x < v?", ["let l' = insert x l in node (l', v, r), where node computes the height", "node (insert x l, x, r)", "insert x l", "Node (l, v, r, h + 1)"], "A smart constructor `node` that computes `1 + max (height l) (height r)` keeps the height right everywhere.", {}],
    ["L4, E2512 Q8", "Which line builds a search tree from a list with `insertT`?", ["List.fold insertT Leaf xs", "List.map insertT xs", "List.fold insertT xs Leaf", "List.iter (insertT Leaf) xs"], "insertT : Tree -> 'a -> Tree has exactly the shape fold needs: state, then element.", {}],
    ["L7, E2512 Q9", "How is \"stop with an error if the tree becomes unbalanced\" added to insert?", ["Compute the difference of the two new subtree heights in each node and failwith if its absolute value is over 1", "Check only the height of the root afterwards", "Count the nodes on each side of the root", "Catch the StackOverflowException"], "Do the check where the node is rebuilt, so every node on the insertion path is tested.", {}],
    ["L11, E2512 Q14", "Which is the recipe for a tail-recursive version of a function that builds a list?", ["An accumulator that collects in reverse, and List.rev (or your own tail-recursive reverse) in the base case", "Append each new element with acc @ [x]", "Use two recursive calls", "Replace :: with @"], "`::` and one reverse are linear; `acc @ [x]` is quadratic. If no library is allowed, write `rev` with its own accumulator.", {}],
    ["L12, E2512 Q11", "Which expression finds the first Heron value x with |a − x²| < p?", ["Seq.find (fun x -> abs (a - x * x) < p) (heron a a)", "Seq.filter (fun x -> abs (a - x * x) < p) (heron a a)", "List.find (fun x -> a - x * x < p) (Seq.toList (heron a a))", "Seq.takeWhile (fun x -> abs (a - x * x) < p) (heron a a)"], "`find` returns the element; `filter` returns another (infinite) sequence; toList never ends.", {}],
    ["L7, E2605 Q7", "The inorder list of a tree is in hand. How do you test that it is strictly increasing?", ["xs |> List.pairwise |> List.forall (fun (a, b) -> a < b)", "xs = List.rev xs", "List.sum xs > 0", "xs |> List.exists (fun a -> a < List.head xs)"], "`List.sort xs = xs` also works for checking the order, but it allows duplicates.", {}],
    ["L11", "An accumulator alone cannot make this tree function tail recursive. Which technique can?", ["Continuations: pass the rest of the work as a function", "Adding a second accumulator for the right subtree value", "Using `when` guards", "Declaring it with `and`"], "Two recursive calls: the second goes inside the continuation of the first. An explicit list of trees still to visit also works.", {c: `let rec depth t =
    match t with
    | Leaf -> 0
    | Node (l, _, r) -> 1 + max (depth l) (depth r)`}],
    ["L11", "Which is the tail-recursive version of `depth`?", ["depthC l (fun vl -> depthC r (fun vr -> k (1 + max vl vr)))", "k (1 + max (depthC l k) (depthC r k))", "depthC r (depthC l (fun v -> k (v + 1)))", "1 + max (depthC l k) (depthC r k)"], "Every call to depthC and to k is in tail position. The base case is `k 0`, and you start with `id`.", {}],
    ["L8", "How does an interpreter handle `while b do S` on a state?", ["If b is true in s, execute S and then the while again on the new state; otherwise return s", "Execute S once and test b afterwards", "Loop with a mutable state variable", "Evaluate b once and repeat S that many times"], "`I (While (b, st)) s = if B b s then I (While (b, st)) (I st s) else s`.", {}],
    ["L10", "How do you test that a propositional formula is valid, given a satisfiability test?", ["It is valid if its negation is not satisfiable", "It is valid if it is satisfiable", "It is valid if its negation is satisfiable", "It is valid if it contains no variables"], "Equivalence follows: φ and ψ are equivalent when φ ↔ ψ is valid.", {}],
    ["L6", "What is `(λx. x x) (λx. x x)` in lambda calculus?", ["A term with no normal form: it reduces to itself", "A normal form", "It reduces to λx. x", "A type error that F# accepts"], "β-reduction gives the same term again, forever.", {}],
    ["L6, L12", "Which evaluates `(fun x y -> x) 1 (loop ())` without looping, when `loop` never returns?", ["Call by name / lazy evaluation, not F#'s eager evaluation", "F#'s eager evaluation", "Both", "Neither"], "F# evaluates arguments before the body. Wrap in `fun () -> ...` to delay.", {}],
  ]],
};
