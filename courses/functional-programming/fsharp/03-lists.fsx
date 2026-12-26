// part: Lists

// %% [group] Recursion on lists
// see: cmp:lst-recursion

// %% Sum, length and product
// id: list-sum
// for: One value from a list, without library functions.
// words: sum length product count antal længde
let rec sum xs =
  match xs with
  | []      -> 0
  | x::tail -> x + sum tail

let rec length xs =
  match xs with
  | []      -> 0
  | _::tail -> 1 + length tail

let rec product xs =
  match xs with
  | []      -> 1
  | x::tail -> x * product tail
// --- test
(sum [2; 3; 4], length [2; 3; 4], product [2; 3; 4])

// %% Write map, filter and exists yourself
// id: list-map
// for: The library functions without the library. Rename them if the task needs another name.
// words: map filter exists forall own implementation without library egen
let rec map f xs =
  match xs with
  | []      -> []
  | x::tail -> f x :: map f tail

let rec filter p xs =
  match xs with
  | []      -> []
  | x::tail -> if p x then x :: filter p tail else filter p tail

let rec exists p xs =
  match xs with
  | []      -> false
  | x::tail -> p x || exists p tail

let rec forall p xs =
  match xs with
  | []      -> true
  | x::tail -> p x && forall p tail
// --- test
map (fun x -> x * 10) [1; 2; 3]
filter (fun x -> x > 1) [1; 2; 3]
exists (fun x -> x > 2) [1; 2; 3]
forall (fun x -> x > 2) [1; 2; 3]

// %% Is an element in the list?
// id: list-member
// for: Search a list, count an element, and find its position.
// words: contains member element count position index occurrences forekomster multiplicity
let rec contains y xs =
  match xs with
  | []      -> false
  | x::tail -> x = y || contains y tail

let rec count y xs =
  match xs with
  | []      -> 0
  | x::tail -> (if x = y then 1 else 0) + count y tail

let position y xs =
  let rec from i xs =
    match xs with
    | []                -> None
    | x::_ when x = y   -> Some i
    | _::tail           -> from (i + 1) tail
  from 0 xs
// --- test
contains 3 [1; 3; 3]
count 3 [1; 3; 3]
position 3 [1; 3; 3]

// %% Join two lists
// id: list-append
// for: The operator @, written yourself. The time depends on the length of the first list only.
// words: append concatenate @ join sammensæt
let rec append xs ys =
  match xs with
  | []      -> ys
  | x::tail -> x :: append tail ys
// --- test
append [1; 2] [3; 4]

// %% Flatten a list of lists
// id: list-flatten
// for: Put all the inner lists together in one list.
// words: flatten concat collect list of lists udflad
// see: lib-collect
let rec flatten xss =
  match xss with
  | []       -> []
  | xs::rest -> xs @ flatten rest

let flatten2 xss = List.concat xss
let flatten3 xss = List.foldBack (@) xss []
// --- test
flatten [["mo"; "tu"]; []; ["we"]]
(flatten2 [[1]; [2; 3]], flatten3 [[1]; [2; 3]])

// %% Remove elements
// id: list-remove
// for: Remove every y, only the first y, or the element at an index.
// words: remove delete fjern slet index first
let rec removeAll y xs =
  match xs with
  | []                    -> []
  | x::tail when x = y    -> removeAll y tail
  | x::tail               -> x :: removeAll y tail

let rec removeFirst y xs =
  match xs with
  | []                    -> []
  | x::tail when x = y    -> tail
  | x::tail               -> x :: removeFirst y tail

let rec removeAt i xs =
  match (i, xs) with
  | (_, [])      -> []
  | (0, _::tail) -> tail
  | (_, x::tail) -> x :: removeAt (i - 1) tail
// --- test
removeAll 2 [1; 2; 3; 2]
removeFirst 2 [1; 2; 3; 2]
removeAt 0 [1; 2; 3; 2]

// %% Remove duplicates
// id: list-distinct
// for: Keep each element once.
// words: distinct duplicates unique dubletter gentagelser set
let rec distinct xs =
  match xs with
  | []      -> []
  | x::tail -> x :: distinct (List.filter (fun y -> y <> x) tail)

let distinct2 xs = List.distinct xs             // the library
let distinct3 xs = Set.toList (Set.ofList xs)   // also sorts
// --- test
distinct [3; 1; 3; 2; 1]
distinct3 [3; 1; 3; 2; 1]

// %% First n elements, and the rest
// id: list-take
// for: Take, drop and split, also when the list is too short.
// words: take drop skip split splitAt truncate første
// note: List.take and List.skip fail when the list is too short. List.truncate does not.
let rec take n xs =
  match xs with
  | x::tail when n > 0 -> x :: take (n - 1) tail
  | _                  -> []

let rec drop n xs =
  match xs with
  | _::tail when n > 0 -> drop (n - 1) tail
  | _                  -> xs
// --- test
take 2 [1; 2; 3; 4]
drop 2 [1; 2; 3; 4]
take 9 [1; 2]
List.splitAt 1 [1; 2; 3]

// %% Take while a condition holds
// id: list-takewhile
// for: Split a list at the first element that breaks the condition.
// words: takewhile skipwhile dropwhile span prefix så længe
let rec takeWhile p xs =
  match xs with
  | x::tail when p x -> x :: takeWhile p tail
  | _                -> []

let rec dropWhile p xs =
  match xs with
  | x::tail when p x -> dropWhile p tail
  | _                -> xs
// --- test
takeWhile (fun x -> x < 5) [1; 3; 7; 2]
dropWhile (fun x -> x < 5) [1; 3; 7; 2]
List.takeWhile (fun x -> x < 5) [1; 3; 7; 2]

// %% Last element, and element number i
// id: list-last
// for: Two patterns that look at more than the head.
// words: last nth item index sidste nummer
let rec last xs =
  match xs with
  | []      -> failwith "Empty list"
  | [x]     -> x
  | _::tail -> last tail

let rec nth i xs =
  match xs with
  | []      -> failwith "Index too large"
  | x::tail -> if i = 0 then x else nth (i - 1) tail
// --- test
last [1; 2; 3]
nth 1 [1; 2; 3]
last ([]: int list)
(List.last [1; 2; 3], List.item 1 [1; 2; 3])

// %% Largest element
// id: list-max
// for: Three versions: stop on the empty list, carry the best so far, or fold.
// words: max maximum largest smallest min største mindste
// see: lib-maxby err-option
let rec maxOf xs =
  match xs with
  | []      -> failwith "Empty list"
  | [x]     -> x
  | x::tail -> max x (maxOf tail)

let maxOf2 xs =
  match xs with
  | []      -> failwith "Empty list"
  | x::tail -> List.fold max x tail
// --- test
maxOf [3; 9; 4]
maxOf2 [3; 9; 4]

// %% Zip and unzip
// id: list-zip
// for: Two lists to a list of pairs, and back.
// words: zip unzip pairs par to lister
// note: List.zip fails when the lengths differ. This zip stops at the shorter list.
let rec zip xs ys =
  match (xs, ys) with
  | (x::xt, y::yt) -> (x, y) :: zip xt yt
  | _              -> []

let rec unzip ps =
  match ps with
  | []           -> ([], [])
  | (x, y)::tail ->
      let (xs, ys) = unzip tail
      (x::xs, y::ys)
// --- test
zip [1; 2; 3] ["a"; "b"]
unzip [(1, "a"); (2, "b")]

// %% Split a list in two by a condition
// id: list-partition
// for: Return two lists from one recursion. The recursive call gives a pair.
// words: partition split two results to resultater pair
let rec partition p xs =
  match xs with
  | []      -> ([], [])
  | x::tail ->
      let (yes, no) = partition p tail
      if p x then (x::yes, no) else (yes, x::no)
// --- test
partition (fun x -> x % 2 = 0) [1; 2; 3; 4]

// %% Every second element
// id: list-alternate
// for: Patterns that take two elements at a time.
// words: alternate every second odd even index skiftevis hver anden alternating sum
let rec everySecond xs =
  match xs with
  | x::_::tail -> x :: everySecond tail
  | _          -> xs                      // [] or [x]

// x0 - x1 + x2 - x3 ...
let rec altSum xs =
  match xs with
  | []      -> 0
  | x::tail -> x - altSum tail
// --- test
everySecond [1; 2; 3; 4; 5]
altSum [10; 3; 5; 1]

// %% Compare neighbours: is a list sorted?
// id: list-sorted
// for: Look at two elements at a time, and put the second one back.
// words: sorted ascending sorteret ordered neighbours pairwise naboer
// see: tree-isbst
let rec isSorted xs =
  match xs with
  | x::y::tail -> x <= y && isSorted (y::tail)
  | _          -> true

let isSorted2 xs = List.forall (fun (x, y) -> x <= y) (List.pairwise xs)
// --- test
isSorted [1; 2; 2; 5]
isSorted [1; 3; 2]
List.pairwise [1; 3; 2]

// %% Is one list the start of another, or inside it?
// id: list-prefix
// for: Recursion on two lists at once.
// words: prefix sublist infix substring præfiks delliste
let rec isPrefix xs ys =
  match (xs, ys) with
  | ([], _)        -> true
  | (_, [])        -> false
  | (x::xt, y::yt) -> x = y && isPrefix xt yt

let rec isSublist xs ys =
  match ys with
  | []      -> xs = []
  | _::tail -> isPrefix xs ys || isSublist xs tail
// --- test
isPrefix [1; 2] [1; 2; 3]
isSublist [2; 3] [1; 2; 3]
isSublist [3; 2] [1; 2; 3]

// %% Insert an element, also between all the others
// id: list-insert
// for: Insert at an index, or put a separator between the elements.
// words: insert insertAt intersperse separator indsæt
let rec insertAt i y xs =
  match (i, xs) with
  | (0, _)       -> y::xs
  | (_, [])      -> [y]
  | (_, x::tail) -> x :: insertAt (i - 1) y tail

let rec intersperse sep xs =
  match xs with
  | x::y::tail -> x :: sep :: intersperse sep (y::tail)
  | _          -> xs
// --- test
insertAt 1 99 [1; 2; 3]
intersperse 0 [1; 2; 3]

// %% Merge equal neighbours: run-length encoding
// id: list-runlength
// for: Count how many times in a row each element occurs. On a sorted list this counts every element.
// words: run length encoding compress count groups neighbours tæl grupper
// see: exam-may26-3 lib-countby
let rec encode xs =
  match xs with
  | []      -> []
  | x::tail ->
      match encode tail with
      | (y, n)::rest when x = y -> (y, n + 1)::rest
      | rest                    -> (x, 1)::rest

let decode ps = List.collect (fun (x, n) -> List.replicate n x) ps
// --- test
encode ["a"; "a"; "b"; "a"]
decode [("a", 2); ("b", 1)]

// %% Split a list into blocks
// id: list-chunks
// for: Blocks of n elements. The last block can be shorter.
// words: chunk blocks split matrix rows windowed blokke rækker
let rec chunks n xs =
  match xs with
  | [] -> []
  | _  -> List.truncate n xs :: chunks n (if List.length xs > n then List.skip n xs else [])
// --- test
chunks 2 [1; 2; 3; 4; 5]
List.chunkBySize 2 [1; 2; 3; 4; 5]
List.windowed 2 [1; 2; 3; 4]

// %% [group] Sorting
// see: cmp:lst-recursion

// %% Insertion sort
// id: sort-insertion
// for: Insert into a sorted list, and use it to sort. Quadratic time.
// words: sort insert insertion sorter indsæt ordered
let rec insert x ys =
  match ys with
  | []                 -> [x]
  | y::_ when x <= y   -> x::ys
  | y::tail            -> y :: insert x tail

let rec sort xs =
  match xs with
  | []      -> []
  | x::tail -> insert x (sort tail)
// --- test
insert 3 [1; 2; 5]
sort [4; 1; 3; 1]

// %% Merge sort
// id: sort-merge
// for: Split in two halves, sort each, and merge. Time n log n.
// words: merge mergesort sort flet halvdele split
let rec merge xs ys =
  match (xs, ys) with
  | ([], _) -> ys
  | (_, []) -> xs
  | (x::xt, y::yt) ->
      if x <= y then x :: merge xt ys
      else y :: merge xs yt

let rec split xs =
  match xs with
  | x::y::tail ->
      let (a, b) = split tail
      (x::a, y::b)
  | _ -> (xs, [])

let rec mergeSort xs =
  match xs with
  | [] | [_] -> xs            // both base cases are needed
  | _ ->
      let (a, b) = split xs
      merge (mergeSort a) (mergeSort b)
// --- test
merge [1; 4] [2; 3; 9]
mergeSort [5; 2; 9; 1; 2]

// %% Quicksort
// id: sort-quick
// for: The first element divides the rest into smaller and larger ones.
// words: quicksort sort pivot
let rec quickSort xs =
  match xs with
  | []      -> []
  | p::tail ->
      let (small, large) = List.partition (fun x -> x < p) tail
      quickSort small @ [p] @ quickSort large
// --- test
quickSort [5; 2; 9; 1; 2]

// %% Sort by something else
// id: sort-by
// fn: List.sortBy f xs        List.sortWith cmp xs
// for: Sort by a key, from the largest, or by two keys.
// words: sort sortBy descending key order sorter faldende compare
let people = [("Bo", 25); ("Ann", 21); ("Cy", 25)]
// --- test
List.sortBy snd people
List.sortByDescending snd people
List.sortBy (fun (name, age) -> (-age, name)) people
List.sortWith (fun (_, a) (_, b) -> compare b a) people
List.sortDescending [3; 1; 2]

// %% [group] Combinations and larger list problems
// see: cmp:lst-recursion

// %% All sublists (power set)
// id: comb-powerset
// for: Each element is either in the sublist or not, so there are 2^n of them.
// words: powerset subsets sublists delmængder all combinations
let rec powerset xs =
  match xs with
  | []      -> [[]]
  | x::tail ->
      let ps = powerset tail
      ps @ List.map (fun p -> x::p) ps
// --- test
powerset [1; 2; 3]

// %% Choose k elements
// id: comb-choose
// for: All ways to choose k elements when the order does not matter.
// words: combinations choose binomial kombinationer udvælg
let rec choose k xs =
  match (k, xs) with
  | (0, _)       -> [[]]
  | (_, [])      -> []
  | (_, x::tail) ->
      List.map (fun ys -> x::ys) (choose (k - 1) tail) @ choose k tail
// --- test
choose 2 ["a"; "b"; "c"]

// %% All orders (permutations)
// id: comb-permutations
// for: Insert the first element at every position in every permutation of the rest.
// words: permutations orders permutationer rækkefølge
let rec insertions x ys =
  match ys with
  | []      -> [[x]]
  | y::tail -> (x::ys) :: List.map (fun zs -> y::zs) (insertions x tail)

let rec permutations xs =
  match xs with
  | []      -> [[]]
  | x::tail -> List.collect (insertions x) (permutations tail)
// --- test
insertions 0 [1; 2]
permutations [1; 2; 3]

// %% All pairs from two lists
// id: comb-pairs
// for: The Cartesian product.
// words: cartesian product pairs allPairs kombiner par krydsprodukt
let rec pairs xs ys =
  match xs with
  | []      -> []
  | x::tail -> List.map (fun y -> (x, y)) ys @ pairs tail ys
// --- test
pairs [1; 2] ["a"; "b"]
List.allPairs [1; 2] ["a"; "b"]

// %% Ways to pay an amount
// id: comb-coins
// for: Use the first coin or never use it again. The same idea solves many search problems.
// words: coins change payment knapsack mønter byttepenge backtracking
let rec ways coins amount =
  match coins with
  | _ when amount = 0      -> [[]]
  | []                     -> []
  | c::rest when c > amount -> ways rest amount
  | c::rest                ->
      List.map (fun w -> c::w) (ways coins (amount - c)) @ ways rest amount
// --- test
ways [5; 2; 1] 6
List.length (ways [20; 10; 5; 2; 1] 50)

// %% Matrix as a list of rows
// id: comb-matrix
// for: Transpose, add and multiply matrices without arrays.
// words: matrix transpose multiply rows columns matrice transponer
let transpose m = List.transpose m

let rec transpose2 m =              // without the library function
  match m with
  | [] | []::_ -> []
  | _          -> List.map List.head m :: transpose2 (List.map List.tail m)

let add m1 m2 = List.map2 (List.map2 (+)) m1 m2
let dot xs ys = List.sum (List.map2 (*) xs ys)
let mul m1 m2 =
  let columns = transpose m2
  List.map (fun row -> List.map (dot row) columns) m1
// --- test
transpose2 [[1; 2; 3]; [4; 5; 6]]
add [[1; 2]; [3; 4]] [[10; 20]; [30; 40]]
mul [[1; 2]; [3; 4]] [[0; 1]; [1; 0]]

// %% Queens on a chessboard
// id: comb-queens
// for: Backtracking: build the solution one row at a time, and keep only the legal ones.
// words: queens backtracking search dronninger solution puzzle
let safe col queens =
  List.forall (fun (i, c) -> c <> col && abs (c - col) <> i)
              (List.mapi (fun i c -> (i + 1, c)) queens)

// all ways to place queens in the first k rows of an n x n board
let rec place n k =
  if k = 0 then [[]]
  else
    place n (k - 1)
    |> List.collect (fun queens ->
         [1 .. n]
         |> List.filter (fun col -> safe col queens)
         |> List.map (fun col -> col::queens))
// --- test
place 4 4
List.length (place 6 6)

// %% [group] Library functions on lists
// see: cmp:hof-mapfilter

// %% The most used List functions
// id: lib-overview
// for: A quick overview with one line for each function.
// words: library list overview oversigt bibliotek functions
let xs = [4; 1; 3; 1]
// --- test
(List.length xs, List.isEmpty xs, List.head xs, List.tail xs)
(List.rev xs, List.sort xs, List.distinct xs)
(List.sum xs, List.max xs, List.min xs, List.averageBy float xs)
(List.map (fun x -> 2 * x) xs, List.filter (fun x -> x > 1) xs)
(List.exists (fun x -> x > 3) xs, List.forall (fun x -> x > 3) xs, List.contains 3 xs)
(List.find (fun x -> x > 2) xs, List.tryFind (fun x -> x > 9) xs)
(List.findIndex (fun x -> x = 3) xs, List.tryFindIndex (fun x -> x = 9) xs)
(List.append xs [9], List.concat [[1]; [2; 3]], List.replicate 3 "a")

// %% Make a list
// id: lib-init
// fn: [a .. b]        [a .. step .. b]        List.init n f
// for: Numbers in a range, or f 0, f 1, ..., f (n-1).
// words: range init interval create opret liste
let squares = List.init 5 (fun i -> i * i)
// --- test
[1 .. 5]
[10 .. -3 .. 0]
['a' .. 'e']
[0.0 .. 0.5 .. 2.0]
squares

// %% Map and filter in one: choose
// id: lib-choose
// fn: List.choose f xs
// for: f gives Some y to keep y, and None to leave the element out.
// words: choose option filter map some none
let known = List.choose (fun w -> w) [Some 5; None; Some 8]
let halves = List.choose (fun x -> if x % 2 = 0 then Some (x / 2) else None) [1; 2; 6]
// --- test
known
halves

// %% Each element gives several elements: collect
// id: lib-collect
// fn: List.collect f xs
// for: Map with a function that returns a list, then join the results.
// words: collect flatmap concat flatten
List.collect (fun n -> [n; 10 * n]) [1; 2; 3]
// --- test
List.collect (fun (name, days) -> List.map (fun d -> (d, name)) days) [("Ann", ["mo"; "tu"]); ("Bo", ["tu"])]

// %% Use the index: mapi and indexed
// id: lib-mapi
// fn: List.mapi (fun i x -> e) xs
// for: The function also gets the position, starting from 0.
// words: index mapi indexed position nummer
List.mapi (fun i x -> i * x) [5; 6; 7]
// --- test
List.indexed ["a"; "b"; "c"]
List.sum (List.mapi (fun i a -> a * pown 2 i) [1; 0; 1])

// %% Group elements by a key
// id: lib-groupby
// fn: List.groupBy key xs
// for: Gives a list of (key, the elements with that key).
// words: group groupBy category grupper kategori
// see: map-group
let sales = [("fruit", 10); ("bread", 25); ("fruit", 5)]

let totals =
  sales
  |> List.groupBy fst
  |> List.map (fun (kind, items) -> (kind, List.sumBy snd items))
// --- test
List.groupBy fst sales
totals

// %% Count how often each element occurs
// id: lib-countby
// fn: List.countBy id xs
// for: Gives a list of (element, count).
// words: count frequency occurrences countBy hyppighed antal histogram most common
let counts = List.countBy id ["mo"; "tu"; "tu"; "th"]
let mostCommon xs = fst (List.maxBy snd (List.countBy id xs))
// --- test
counts
mostCommon ["mo"; "tu"; "tu"; "th"]

// %% Element with the largest value: maxBy
// id: lib-maxby
// fn: List.maxBy f xs        List.sumBy f xs
// for: Gives the element itself, not the value of f.
// words: maxBy minBy sumBy largest best største bedste
let people = [("Bo", 25); ("Ann", 21)]
// --- test
List.maxBy snd people
List.minBy snd people
List.sumBy snd people

// %% Work on two lists: map2, zip and forall2
// id: lib-map2
// fn: List.map2 f xs ys
// for: Combine element number i of one list with element number i of the other. The lengths must be equal.
// words: map2 zip two lists fold2 forall2 pairwise to lister
List.map2 (fun x y -> x * y) [1; 2; 3] [10; 20; 30]
// --- test
List.zip [1; 2] ["a"; "b"]
List.unzip [(1, "a"); (2, "b")]
List.forall2 (fun x y -> x <= y) [1; 2] [1; 5]
List.fold2 (fun acc x y -> acc + x * y) 0 [1; 2; 3] [4; 5; 6]

// %% [group] Folding: fold and foldBack
// see: cmp:hof-fold

// %% How fold works
// id: fold-idea
// fn: List.fold f start xs        List.foldBack f xs start
// for: fold goes from the left, and f gets (accumulator, element). foldBack goes from the right, and f gets (element, accumulator).
// words: fold foldBack accumulator order arguments rækkefølge reduce
// note: fold f e [a; b; c] = f (f (f e a) b) c. It is tail-recursive.
// note: foldBack f [a; b; c] e = f a (f b (f c e)). Use it with :: to keep the order.
let rec fold f acc xs =              // how List.fold is written
  match xs with
  | []      -> acc
  | x::tail -> fold f (f acc x) tail

let rec foldBack f xs e =            // how List.foldBack is written
  match xs with
  | []      -> e
  | x::tail -> f x (foldBack f tail e)
// --- test
List.fold (fun acc x -> acc - x) 0 [1; 2; 3]
List.foldBack (fun x acc -> x - acc) [1; 2; 3] 0
List.fold (fun s x -> "(" + s + "+" + x + ")") "0" ["a"; "b"; "c"]
List.foldBack (fun x s -> "(" + x + "+" + s + ")") ["a"; "b"; "c"] "0"

// %% List functions written with fold
// id: fold-list
// for: Used when a task says "only List.fold" or "without recursion".
// words: fold length reverse map filter max exists append without recursion uden rekursion
let length xs   = List.fold (fun n _ -> n + 1) 0 xs
let rev xs      = List.fold (fun acc x -> x::acc) [] xs
let exists p xs = List.fold (fun b x -> b || p x) false xs
let forall p xs = List.fold (fun b x -> b && p x) true xs
let count y xs  = List.fold (fun n x -> if x = y then n + 1 else n) 0 xs

let map f xs    = List.foldBack (fun x acc -> f x :: acc) xs []
let filter p xs = List.foldBack (fun x acc -> if p x then x::acc else acc) xs []
let append xs ys = List.foldBack (fun x acc -> x::acc) xs ys
let concat xss  = List.foldBack (fun xs acc -> xs @ acc) xss []
// --- test
(length [5; 6], rev [1; 2; 3], count 2 [2; 1; 2])
(exists (fun x -> x > 2) [1; 3], forall (fun x -> x > 2) [1; 3])
(map (fun x -> x * x) [1; 2; 3], filter (fun x -> x <> 2) [1; 2; 3])
(append [1; 2] [3], concat [[1]; []; [2; 3]])

// %% Fold with a pair as accumulator
// id: fold-tuple
// for: Calculate several things in one pass through the list.
// words: fold tuple pair average minimum maximum several flere resultater gennemsnit
let sumAndCount xs =
  List.fold (fun (s, n) x -> (s + x, n + 1)) (0, 0) xs

let average xs =
  let (s, n) = sumAndCount xs
  float s / float n

let minMax xs =
  match xs with
  | []      -> failwith "Empty list"
  | x::tail -> List.fold (fun (lo, hi) y -> (min lo y, max hi y)) (x, x) tail
// --- test
sumAndCount [4; 1; 3]
average [4; 1; 3]
minMax [4; 1; 3]

// %% Fold over a list of pairs
// id: fold-pairs
// for: Take the pair apart in the function's pattern.
// words: fold pairs total order lines pris antal
// see: exam-dec26-2
let order = [("milk", 2, 10); ("bread", 1, 25)]

let total items = List.fold (fun acc (_, n, price) -> acc + n * price) 0 items
let priceOf name items =
  List.fold (fun acc (item, _, price) -> if item = name then Some price else acc) None items
// --- test
total order
priceOf "bread" order

// %% All the steps of a fold: scan
// id: fold-scan
// fn: List.scan f start xs
// for: Running totals. The result also contains the start value.
// words: scan running total balance cumulative løbende saldo mapFold
let balances start changes = List.scan (+) start changes

// written with recursion
let rec running acc xs =
  match xs with
  | []      -> [acc]
  | x::tail -> acc :: running (acc + x) tail
// --- test
balances 100 [-30; 50; -20]
running 100 [-30; 50; -20]
List.reduce (fun a b -> a * b) [2; 3; 4]

// %% Combine a list of functions
// id: fold-functions
// for: Functions are values, so a list of them can be folded or mapped.
// words: function list compose higher order pipeline funktioner
let applyAll fs x = List.fold (fun acc f -> f acc) x fs
let composeAll fs = List.foldBack (<<) fs id
let results fs x = List.map (fun f -> f x) fs

let fs = [(fun x -> x + 1); (fun x -> x * 2)]
// --- test
applyAll fs 5
composeAll fs 5
results fs 5
