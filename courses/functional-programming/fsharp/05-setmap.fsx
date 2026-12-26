// part: Sets and maps

// %% [group] Set
// see: cmp:col-set

// %% The most used Set functions
// id: set-overview
// for: A set has no order and no duplicates. All functions return a new set.
// words: set mængde union intersect difference foreningsmængde fællesmængde subset
let a = Set.ofList [3; 1; 2; 3]
let b = set [2; 3; 4]
// --- test
a
(Set.add 9 a, Set.remove 1 a, Set.contains 2 a, Set.count a)
(Set.union a b, Set.intersect a b, Set.difference a b)
(a + b, a - b)
(Set.isSubset (set [1; 2]) a, Set.isEmpty a, Set.minElement a)
(Set.map (fun x -> x % 2) a, Set.filter (fun x -> x > 1) a)
(Set.toList a, Set.fold (+) 0 a)
Set.unionMany [set [1]; set [2; 3]; set [3]]

// %% Collect elements into a set
// id: set-collect
// for: Find all the different values in a list or a structure, with fold or a recursive function.
// words: collect set fold distinct variables names samle
let allDays availability =
  List.fold (fun acc days -> Set.union acc (Set.ofList days)) Set.empty availability

// the days that everybody can
let commonDays availability =
  match availability with
  | []         -> Set.empty
  | days::rest -> List.fold (fun acc ds -> Set.intersect acc (Set.ofList ds)) (Set.ofList days) rest
// --- test
allDays [["mo"; "tu"]; ["tu"; "we"]]
commonDays [["mo"; "tu"]; ["tu"; "we"]]

// %% Relations as sets of pairs
// id: set-relation
// for: The elements related to x, the composition of two relations, and the transitive closure.
// words: relation pairs transitive closure composition relationer par
let image x r = Set.map snd (Set.filter (fun (a, _) -> a = x) r)

let compose r s =
  Set.fold (fun acc (a, b) -> Set.union acc (Set.map (fun c -> (a, c)) (image b s))) Set.empty r

let rec closure r =                 // repeat until nothing new is added
  let r2 = Set.union r (compose r r)
  if r2 = r then r else closure r2
// --- test
image 1 (set [(1, 2); (1, 3); (2, 4)])
closure (set [(1, 2); (2, 3); (3, 4)])

// %% Power set of a set
// id: set-powerset
// for: All subsets, as a set of sets.
// words: powerset subsets delmængder potensmængde
let powerset s =
  Set.fold (fun acc x -> Set.union acc (Set.map (Set.add x) acc)) (set [Set.empty]) s
// --- test
powerset (set [1; 2; 3])

// %% [group] Map
// see: cmp:col-map

// %% The most used Map functions
// id: map-overview
// for: A map connects each key with one value. All functions return a new map.
// words: map key value dictionary nøgle værdi lookup opslag tabel
// note: Map.find fails when the key is missing. Map.tryFind gives an option.
let m = Map.ofList [("x", 3); ("y", 5)]
// --- test
m
(Map.find "x" m, Map.tryFind "z" m, Map.containsKey "y" m)
Map.add "z" 7 m
Map.add "x" 100 m
Map.remove "x" m
(Map.toList m, Map.keys m |> List.ofSeq, Map.values m |> List.ofSeq)
(Map.count m, Map.isEmpty Map.empty<string, int>)
Map.map (fun key v -> v * 10) m
Map.filter (fun key v -> v > 3) m
Map.exists (fun key v -> v > 4) m
Map.fold (fun acc key v -> acc + v) 0 m
Map.foldBack (fun key v acc -> key::acc) m []
Map.find "z" m

// %% Add to the value of a key
// id: map-update
// for: Change the value if the key is there, and insert a start value if it is not. This is the pattern in most map tasks.
// words: update insert tryFind add count opdater tæl indsæt frequency histogram
// see: map-group exam-dec25-3
let addTo key n m =
  match Map.tryFind key m with
  | Some old -> Map.add key (old + n) m
  | None     -> Map.add key n m

let count xs = List.fold (fun m x -> addTo x 1 m) Map.empty xs
// --- test
addTo "a" 5 (Map.ofList [("a", 1)])
count ["mo"; "tu"; "tu"]

// %% Collect values for each key
// id: map-group
// for: From a list of (key, value) to a map from each key to a list of values.
// words: group multimap list of values samle grupper pr. nøgle
let insert (key, v) m =
  let old = Option.defaultValue [] (Map.tryFind key m)
  Map.add key (v::old) m

let group pairs = List.foldBack insert pairs Map.empty

// with recursion instead of foldBack
let rec group2 pairs =
  match pairs with
  | []      -> Map.empty
  | p::rest -> insert p (group2 rest)
// --- test
group [("ATL", "bag1"); ("BRU", "bag1"); ("ATL", "bag2")]

// %% Turn a map around
// id: map-invert
// for: From key to value, to value to keys. Two keys can have the same value, so the result has sets.
// words: invert reverse map omvendt vend values keys
let invert m =
  Map.fold (fun acc key v ->
              let old = Option.defaultValue Set.empty (Map.tryFind v acc)
              Map.add v (Set.add key old) acc)
           Map.empty m
// --- test
invert (Map.ofList [("Ann", "DK"); ("Bo", "SE"); ("Cy", "DK")])

// %% Combine two maps
// id: map-merge
// for: Add the values when a key is in both.
// words: merge union two maps combine kombiner læg sammen
let merge m1 m2 =
  Map.fold (fun acc key v ->
              match Map.tryFind key acc with
              | Some old -> Map.add key (old + v) acc
              | None     -> Map.add key v acc)
           m1 m2
// --- test
merge (Map.ofList [("a", 1); ("b", 2)]) (Map.ofList [("b", 10); ("c", 20)])

// %% Key with the largest value
// id: map-best
// for: Go through the entries and keep the best one, or use the library.
// words: maximum best key most common største hyppigst winner vinder
let best m =
  match Map.toList m with
  | []   -> None
  | kvs  -> Some (List.maxBy snd kvs)
// --- test
best (Map.ofList [("mo", 2); ("tu", 3); ("we", 1)])

// %% Multisets: elements with a count
// id: map-multiset
// for: A map from element to how many there are. No entry has the count 0.
// words: multiset bag count multimængde inventory lager stock
type MSet<'a when 'a: comparison> = Map<'a, int>

let times x ms = Option.defaultValue 0 (Map.tryFind x ms)
let insert x ms = Map.add x (times x ms + 1) ms
let delete x ms =
  match times x ms with
  | 0 -> ms
  | 1 -> Map.remove x ms                 // keep the invariant: no zeros
  | n -> Map.add x (n - 1) ms
let ofList xs = List.fold (fun ms x -> insert x ms) Map.empty xs
let union ms1 ms2 = Map.fold (fun acc x n -> Map.add x (times x acc + n) acc) ms1 ms2
let isSub ms1 ms2 = Map.forall (fun x n -> n <= times x ms2) ms1
// --- test
ofList [1; 1; 2]
delete 2 (ofList [1; 1; 2])
isSub (ofList [1]) (ofList [1; 1; 2])

// %% Graphs: find everything you can reach
// id: map-graph
// for: A map from each node to its neighbours. The visited set makes the search stop in cycles.
// words: graph reachable path neighbours depth first search dfs bfs graf knude vej cycle
type Graph = Map<string, string list>

let neighbours g n = Option.defaultValue [] (Map.tryFind n g)

let reachable g start =
  let rec visit seen todo =
    match todo with
    | []                                -> seen
    | n::rest when Set.contains n seen  -> visit seen rest
    | n::rest                           -> visit (Set.add n seen) (neighbours g n @ rest)
  visit Set.empty [start]

// all paths without repeated nodes
let paths g a b =
  let rec go seen n =
    if n = b then [[b]]
    else
      neighbours g n
      |> List.filter (fun k -> not (Set.contains k seen))
      |> List.collect (fun k -> List.map (fun p -> n::p) (go (Set.add k seen) k))
  go (set [a]) a

let g = Map.ofList [("a", ["b"; "c"]); ("b", ["d"]); ("c", ["d"]); ("d", ["a"]); ("e", ["a"])]
// --- test
reachable g "a"
paths g "a" "d"
