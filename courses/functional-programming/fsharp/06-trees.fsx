// part: Trees and expressions

// %% [group] Binary trees
// see: cmp:tre-binary

// %% Size, height and sum of a tree
// id: tree-size
// for: One value from a tree. The height of a leaf is 0.
// words: tree size height depth count nodes leaves træ højde dybde antal blade
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec size t =
  match t with
  | Lf          -> 0
  | Nd(l, _, r) -> size l + 1 + size r

let rec height t =
  match t with
  | Lf          -> 0
  | Nd(l, _, r) -> 1 + max (height l) (height r)

let rec sum t =
  match t with
  | Lf          -> 0
  | Nd(l, a, r) -> sum l + a + sum r

let rec leaves t =
  match t with
  | Lf          -> 1
  | Nd(l, _, r) -> leaves l + leaves r

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
(size t1, height t1, sum t1, leaves t1)

// %% Traversals: tree to list
// id: tree-traverse
// for: Inorder, preorder and postorder. Inorder of a search tree is sorted.
// words: inorder preorder postorder traversal gennemløb tolist
// see: eff-inorder
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec inOrder t =
  match t with
  | Lf          -> []
  | Nd(l, a, r) -> inOrder l @ [a] @ inOrder r

let rec preOrder t =
  match t with
  | Lf          -> []
  | Nd(l, a, r) -> a :: (preOrder l @ preOrder r)

let rec postOrder t =
  match t with
  | Lf          -> []
  | Nd(l, a, r) -> postOrder l @ postOrder r @ [a]

// one level at a time, from the root
let levels t =
  let rec go ts =
    match ts with
    | []                -> []
    | Lf::rest          -> go rest
    | Nd(l, a, r)::rest -> a :: go (rest @ [l; r])
  go [t]

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
inOrder t1
preOrder t1
postOrder t1
levels t1

// %% Map, filter and search in any tree
// id: tree-map
// for: Change every value, mirror the tree, or look for a value when the tree is not sorted.
// words: map mirror exists contains spejl søg path
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec map f t =
  match t with
  | Lf          -> Lf
  | Nd(l, a, r) -> Nd(map f l, f a, map f r)

let rec mirror t =
  match t with
  | Lf          -> Lf
  | Nd(l, a, r) -> Nd(mirror r, a, mirror l)

let rec exists p t =
  match t with
  | Lf          -> false
  | Nd(l, a, r) -> p a || exists p l || exists p r

// the way to x: false = left, true = right
let rec path x t =
  match t with
  | Lf                       -> None
  | Nd(_, a, _) when a = x   -> Some []
  | Nd(l, _, r) ->
      match path x l with
      | Some p -> Some (false::p)
      | None   -> Option.map (fun p -> true::p) (path x r)

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
map (fun x -> x * 10) t1
mirror t1
exists (fun x -> x > 10) t1
(path 2 t1, path 5 t1)

// %% Fold on a tree
// id: tree-fold
// for: One function that all the others can be written with. f gets the left result, the value and the right result.
// words: fold tree higher order foldback træ
// see: exam-dec26-12
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec foldT f e t =
  match t with
  | Lf          -> e
  | Nd(l, a, r) -> f (foldT f e l) a (foldT f e r)

let size t    = foldT (fun l _ r -> l + 1 + r) 0 t
let height t  = foldT (fun l _ r -> 1 + max l r) 0 t
let inOrder t = foldT (fun l a r -> l @ [a] @ r) [] t
let mirror t  = foldT (fun l a r -> Nd(r, a, l)) Lf t

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
(size t1, height t1, inOrder t1)
mirror t1

// %% [group] Binary search trees
// see: cmp:tre-search

// %% Insert, search and build a search tree
// id: tree-insert
// for: Smaller values go to the left, larger to the right. An equal value changes nothing.
// words: binary search tree bst insert contains member list2tree build søgetræ indsæt
// see: exam-dec25-7
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec insert x t =
  match t with
  | Lf                      -> Nd(Lf, x, Lf)
  | Nd(l, a, r) when x < a  -> Nd(insert x l, a, r)
  | Nd(l, a, r) when x > a  -> Nd(l, a, insert x r)
  | _                       -> t

let rec contains x t =
  match t with
  | Lf                      -> false
  | Nd(l, a, _) when x < a  -> contains x l
  | Nd(_, a, r) when x > a  -> contains x r
  | _                       -> true

let ofList xs = List.fold (fun t x -> insert x t) Lf xs
// --- test
ofList [4; 1; 14; 2; 4]
contains 14 (ofList [4; 1; 14; 2])

// %% Delete from a search tree
// id: tree-delete
// for: With two subtrees, the smallest value on the right takes the place of the deleted one.
// words: delete remove minimum smallest largest slet fjern mindste
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec minimum t =
  match t with
  | Lf           -> failwith "Empty tree"
  | Nd(Lf, a, _) -> a
  | Nd(l, _, _)  -> minimum l

let rec delete x t =
  match t with
  | Lf                      -> Lf
  | Nd(l, a, r) when x < a  -> Nd(delete x l, a, r)
  | Nd(l, a, r) when x > a  -> Nd(l, a, delete x r)
  | Nd(Lf, _, r)            -> r
  | Nd(l, _, Lf)            -> l
  | Nd(l, _, r) ->
      let m = minimum r
      Nd(l, m, delete m r)

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
delete 4 t1
delete 1 t1

// %% Is it a binary search tree?
// id: tree-isbst
// for: Check that the inorder list is strictly increasing, or carry the limits down the tree.
// words: check bst valid search tree property invariant sorted
// see: exam-may26-7
// note: It is not enough to compare each node with its two children. A value deeper down can still be wrong.
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let isBST t =
  let rec ok lo hi t =                 // all values must be between lo and hi
    match t with
    | Lf          -> true
    | Nd(l, a, r) ->
        Option.forall (fun x -> x < a) lo
        && Option.forall (fun x -> a < x) hi
        && ok lo (Some a) l
        && ok (Some a) hi r
  ok None None t
// --- test
isBST (Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf)))
isBST (Nd(Nd(Lf, 1, Nd(Lf, 9, Lf)), 4, Nd(Lf, 14, Lf)))

// %% Values between two limits
// id: tree-range
// for: Skip the subtrees that cannot have values in the interval.
// words: range query interval between mellem smallest largest
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec between lo hi t =
  match t with
  | Lf                       -> []
  | Nd(_, a, r) when a < lo  -> between lo hi r
  | Nd(l, a, _) when a > hi  -> between lo hi l
  | Nd(l, a, r)              -> between lo hi l @ [a] @ between lo hi r

let t1 = Nd(Nd(Lf, 1, Nd(Lf, 2, Lf)), 4, Nd(Lf, 14, Lf))
// --- test
between 2 10 t1

// %% Search tree with keys and values
// id: tree-keyvalue
// for: A map built as a tree. Each node has a key and a value, and maybe extra data such as a count.
// words: key value map tree lookup dictionary shelf count duplicates nøgle
type KTree<'k, 'v> =
  | Lf
  | Nd of KTree<'k, 'v> * 'k * 'v * KTree<'k, 'v>

let rec add k v t =
  match t with
  | Lf                          -> Nd(Lf, k, v, Lf)
  | Nd(l, k1, v1, r) when k < k1 -> Nd(add k v l, k1, v1, r)
  | Nd(l, k1, v1, r) when k > k1 -> Nd(l, k1, v1, add k v r)
  | Nd(l, k1, _, r)             -> Nd(l, k1, v, r)

let rec tryFind k t =
  match t with
  | Lf                          -> None
  | Nd(l, k1, _, _) when k < k1 -> tryFind k l
  | Nd(_, k1, _, r) when k > k1 -> tryFind k r
  | Nd(_, _, v, _)              -> Some v

let t = add "b" 20 (add "a" 1 (add "b" 2 Lf))
// --- test
t
(tryFind "b" t, tryFind "c" t)

// %% Balanced tree from a sorted list, and a balance check
// id: tree-balance
// for: The middle element becomes the root. The check returns the height, or None when a node is out of balance.
// words: balanced balance avl height middle balanceret midterste
// see: exam-dec25-9
type Tree<'a> =
  | Lf
  | Nd of Tree<'a> * 'a * Tree<'a>

let rec build xs =
  match xs with
  | [] -> Lf
  | _  ->
      let (left, right) = List.splitAt (List.length xs / 2) xs
      Nd(build left, List.head right, build (List.tail right))

let rec balancedHeight t =
  match t with
  | Lf          -> Some 0
  | Nd(l, _, r) ->
      match (balancedHeight l, balancedHeight r) with
      | (Some hl, Some hr) when abs (hl - hr) <= 1 -> Some (1 + max hl hr)
      | _                                          -> None
// --- test
build [1; 2; 3; 4; 5]
balancedHeight (build [1 .. 100])
balancedHeight (Nd(Lf, 1, Nd(Lf, 2, Nd(Lf, 3, Lf))))

// %% [group] Other trees
// see: cmp:tre-general

// %% Trees with any number of subtrees
// id: tree-list
// for: Each node has a list of subtrees. Use List.map on the list, or a helper that takes a list of trees.
// words: list tree rose tree general n-ary children variable subtrees depth first børn family
type ListTree<'a> = Node of 'a * ListTree<'a> list

let rec size (Node(_, ts)) = 1 + List.sumBy size ts

let rec height (Node(_, ts)) = 1 + List.fold (fun m t -> max m (height t)) 0 ts

let rec map f (Node(x, ts)) = Node(f x, List.map (map f) ts)

let rec toList (Node(x, ts)) = x :: List.collect toList ts

// the same traversal with a list of trees as argument
let depthFirst t =
  let rec go ts =
    match ts with
    | []                -> []
    | Node(x, us)::rest -> x :: go (us @ rest)
  go [t]

let t = Node(1, [Node(2, [Node(5, [])]); Node(3, []); Node(4, [Node(6, []); Node(7, [])])])
// --- test
(size t, height t)
toList t
depthFirst t

// %% Trees with values in the leaves
// id: tree-leaf
// for: The values are in the leaves, and the inner nodes only divide.
// words: leaf tree leaves values blade huffman
// see: tree-huffman
type LTree<'a> =
  | Leaf of 'a
  | Branch of LTree<'a> * LTree<'a>

let rec leaves t =
  match t with
  | Leaf a       -> [a]
  | Branch(l, r) -> leaves l @ leaves r

let rec maxLeaf t =
  match t with
  | Leaf a       -> a
  | Branch(l, r) -> max (maxLeaf l) (maxLeaf r)
// --- test
leaves (Branch(Leaf 3, Branch(Leaf 8, Leaf 1)))
maxLeaf (Branch(Leaf 3, Branch(Leaf 8, Leaf 1)))

// %% Build a Huffman tree from a text
// id: tree-huffman
// for: Combine the two trees with the lowest frequency until one is left.
// words: huffman compression code frequency komprimering build
// see: exam-dec26-10 exam-dec26-11
type Huff =
  | Lf of string
  | Nd of Huff * Huff

let frequencies text =
  List.ofSeq text |> List.countBy id |> List.map (fun (c, n) -> (n, Lf (string c)))

let rec combine ts =
  match List.sortBy fst ts with
  | []                      -> failwith "Empty text"
  | [(_, t)]                -> t
  | (n1, t1)::(n2, t2)::rest -> combine ((n1 + n2, Nd(t1, t2))::rest)

let build text = combine (frequencies text)
// --- test
build "aaaabbc"

// %% [group] Expressions as trees
// see: cmp:tre-expr

// %% Evaluate an expression
// id: expr-eval
// for: An expression with variables, and a map that gives each variable a value.
// words: expression evaluate interpreter environment sem udtryk beregn variabel state
// see: cmp:int-let
type Exp =
  | C of int
  | V of string
  | Add of Exp * Exp
  | Sub of Exp * Exp
  | Mul of Exp * Exp
  | Minus of Exp
  | Let of string * Exp * Exp           // let x = e1 in e2

let rec eval env e =
  match e with
  | C n          -> n
  | V x ->
      match Map.tryFind x env with
      | Some n -> n
      | None   -> failwith ("Unknown variable " + x)
  | Add(e1, e2)  -> eval env e1 + eval env e2
  | Sub(e1, e2)  -> eval env e1 - eval env e2
  | Mul(e1, e2)  -> eval env e1 * eval env e2
  | Minus e1     -> - (eval env e1)
  | Let(x, e1, e2) ->
      let v = eval env e1
      eval (Map.add x v env) e2

let e1 = Mul(V "a", Add(Minus(C 3), Let("x", C 5, Add(V "x", V "a"))))
// --- test
eval (Map.ofList [("a", -7)]) e1
eval Map.empty (V "b")

// %% Expression to text, with few parentheses
// id: expr-print
// for: Every operator gets a precedence. Parentheses are only needed when the inner one is lower.
// words: tostring print pretty parentheses precedence vis udskriv parenteser string
type Exp =
  | C of int
  | V of string
  | Add of Exp * Exp
  | Sub of Exp * Exp
  | Mul of Exp * Exp

// the simple version: parentheses around everything
let rec show e =
  match e with
  | C n         -> string n
  | V x         -> x
  | Add(e1, e2) -> "(" + show e1 + " + " + show e2 + ")"
  | Sub(e1, e2) -> "(" + show e1 + " - " + show e2 + ")"
  | Mul(e1, e2) -> "(" + show e1 + " * " + show e2 + ")"

// p is the precedence of the operator outside e
let pretty e =
  let paren need s = if need then "(" + s + ")" else s
  let rec go p e =
    match e with
    | C n         -> string n
    | V x         -> x
    | Add(e1, e2) -> paren (p > 1) (go 1 e1 + " + " + go 1 e2)
    | Sub(e1, e2) -> paren (p > 1) (go 1 e1 + " - " + go 2 e2)
    | Mul(e1, e2) -> paren (p > 2) (go 2 e1 + " * " + go 2 e2)
  go 0 e
// --- test
show (Mul(C 3, Sub(V "x", Add(C 1, V "y"))))
pretty (Mul(C 3, Sub(V "x", Add(C 1, V "y"))))
pretty (Add(Mul(C 3, V "x"), C 1))

// %% Variables, substitution and size
// id: expr-vars
// for: Find all the variables, or put an expression in the place of a variable.
// words: variables free substitute substitution replace indsæt erstat vars
type Exp =
  | C of int
  | V of string
  | Add of Exp * Exp
  | Mul of Exp * Exp

let rec vars e =
  match e with
  | C _                       -> Set.empty
  | V x                       -> Set.singleton x
  | Add(e1, e2) | Mul(e1, e2) -> Set.union (vars e1) (vars e2)

let rec subst x e0 e =
  match e with
  | C _              -> e
  | V y              -> if x = y then e0 else e
  | Add(e1, e2)      -> Add(subst x e0 e1, subst x e0 e2)
  | Mul(e1, e2)      -> Mul(subst x e0 e1, subst x e0 e2)
// --- test
vars (Add(V "x", Mul(V "y", V "x")))
subst "x" (Add(V "z", C 1)) (Mul(C 2, V "x"))

// %% Simplify an expression
// id: expr-simplify
// for: Simplify the parts first, then look at the result. This finds all the reductions in one pass.
// words: simplify reduce optimize constant propagation reducer forenkle red
// see: cmp:int-reduce
type Exp =
  | C of int
  | V of string
  | Add of Exp * Exp
  | Mul of Exp * Exp
  | Minus of Exp

let rec simplify e =
  match e with
  | C _ | V _ -> e
  | Add(e1, e2) ->
      match (simplify e1, simplify e2) with
      | (C i, C j) -> C (i + j)
      | (C 0, s)   -> s
      | (s, C 0)   -> s
      | (s1, s2)   -> Add(s1, s2)
  | Mul(e1, e2) ->
      match (simplify e1, simplify e2) with
      | (C i, C j)          -> C (i * j)
      | (C 0, _) | (_, C 0) -> C 0
      | (C 1, s)            -> s
      | (s, C 1)            -> s
      | (s1, s2)            -> Mul(s1, s2)
  | Minus e1 ->
      match simplify e1 with
      | C i     -> C (-i)
      | Minus s -> s
      | s       -> Minus s
// --- test
simplify (Add(Mul(C 1, V "x"), Mul(C 0, V "y")))
simplify (Minus(Minus(Add(C 2, C 3))))

// %% Differentiate an expression
// id: expr-diff
// for: Symbolic differentiation with sum, product, power, sine and exponential.
// words: differentiate derivative symbolic differentier afledt D chain rule sin exp
// see: exam-dec26-8
type Fexpr =
  | Const of float
  | X
  | Add of Fexpr * Fexpr
  | Mul of Fexpr * Fexpr
  | Pow of Fexpr * int
  | Sin of Fexpr
  | Cos of Fexpr
  | Exp of Fexpr

let rec compute x e =
  match e with
  | Const r   -> r
  | X         -> x
  | Add(f, g) -> compute x f + compute x g
  | Mul(f, g) -> compute x f * compute x g
  | Pow(f, n) -> compute x f ** float n
  | Sin f     -> sin (compute x f)
  | Cos f     -> cos (compute x f)
  | Exp f     -> exp (compute x f)

let rec D e =
  match e with
  | Const _   -> Const 0.0
  | X         -> Const 1.0
  | Add(f, g) -> Add(D f, D g)
  | Mul(f, g) -> Add(Mul(D f, g), Mul(f, D g))
  | Pow(f, n) -> Mul(Mul(Const (float n), Pow(f, n - 1)), D f)
  | Sin f     -> Mul(Cos f, D f)
  | Cos f     -> Mul(Mul(Const -1.0, Sin f), D f)
  | Exp f     -> Mul(Exp f, D f)
// --- test
D (Mul(Const 3.0, X))
compute 2.0 (D (Pow(X, 3)))
compute 0.0 (D (Sin (Mul(Const 2.0, X))))

// %% Compile to a stack machine
// id: expr-compile
// for: Translate to postfix instructions, and run them on a stack.
// words: compile compiler stack machine instruction postfix oversæt stak push exec
// see: cmp:int-compile
type Exp =
  | C of int
  | V of string
  | Add of Exp * Exp
  | Sub of Exp * Exp
  | Minus of Exp
  | Abs of Exp

type Instruction = ADD | SUB | SIGN | ABS | PUSH of int

// the top of the stack is the head of the list
let execOne instr stack =
  match (instr, stack) with
  | (ADD, a::b::rest) -> (b + a)::rest
  | (SUB, a::b::rest) -> (b - a)::rest
  | (SIGN, a::rest)   -> (-a)::rest
  | (ABS, a::rest)    -> (abs a)::rest
  | (PUSH r, _)       -> r::stack
  | _                 -> failwith "Too few values on the stack"

let exec instrs =
  match List.fold (fun stack i -> execOne i stack) [] instrs with
  | top::_ -> top
  | []     -> failwith "Empty stack"

let rec compile env e =
  match e with
  | C n         -> [PUSH n]
  | V x         -> [PUSH (Map.find x env)]
  | Add(e1, e2) -> compile env e1 @ compile env e2 @ [ADD]
  | Sub(e1, e2) -> compile env e1 @ compile env e2 @ [SUB]
  | Minus e1    -> compile env e1 @ [SIGN]
  | Abs e1      -> compile env e1 @ [ABS]

let env = Map.ofList [("x", 3); ("y", -3)]
let example = Add(Abs(Minus(C 7)), Sub(V "x", Minus(Add(C 2, V "y"))))
// --- test
compile env example
exec (compile env example)

// %% Interpreter for a small while language
// id: expr-while
// for: Statements change a state, which is a map from variables to numbers.
// words: while language statement interpreter assign sequence program loop state sprog sætning
// see: cmp:int-while
type AExp =
  | N of int
  | V of string
  | Add of AExp * AExp
  | Sub of AExp * AExp
  | Mul of AExp * AExp

type BExp =
  | TT
  | FF
  | Eq of AExp * AExp
  | Lt of AExp * AExp
  | Neg of BExp
  | Con of BExp * BExp

type Stm =
  | Skip
  | Assign of string * AExp
  | Seq of Stm list
  | ITE of BExp * Stm * Stm
  | While of BExp * Stm

let rec A a s =
  match a with
  | N n         -> n
  | V x         -> Map.find x s
  | Add(a1, a2) -> A a1 s + A a2 s
  | Sub(a1, a2) -> A a1 s - A a2 s
  | Mul(a1, a2) -> A a1 s * A a2 s

let rec B b s =
  match b with
  | TT          -> true
  | FF          -> false
  | Eq(a1, a2)  -> A a1 s = A a2 s
  | Lt(a1, a2)  -> A a1 s < A a2 s
  | Neg b1      -> not (B b1 s)
  | Con(b1, b2) -> B b1 s && B b2 s

let rec I stm s =
  match stm with
  | Skip           -> s
  | Assign(x, a)   -> Map.add x (A a s) s
  | Seq stms       -> List.fold (fun st c -> I c st) s stms
  | ITE(b, c1, c2) -> if B b s then I c1 s else I c2 s
  | While(b, c)    -> if B b s then I stm (I c s) else s

// y := 1; while not (x = 0) do (y := y * x; x := x - 1)
let fac = Seq [Assign("y", N 1);
               While(Neg(Eq(V "x", N 0)),
                     Seq [Assign("y", Mul(V "y", V "x"));
                          Assign("x", Sub(V "x", N 1))])]
// --- test
I fac (Map.ofList [("x", 4)])

// %% Logic: formulas, models and satisfiability
// id: expr-logic
// for: Evaluate a formula, try all assignments, and move negations inwards.
// words: propositional logic formula satisfiable valid tautology sat negation normal form nnf logik udsagn truth table
type PF =
  | T
  | F
  | Var of string
  | Not of PF
  | And of PF * PF
  | Or of PF * PF

let implies (p, q) = Or(Not p, q)
let equiv (p, q) = And(implies (p, q), implies (q, p))
let xor (p, q) = Not (equiv (p, q))

let rec vars f =
  match f with
  | T | F              -> Set.empty
  | Var x              -> Set.singleton x
  | Not p              -> vars p
  | And(p, q) | Or(p, q) -> Set.union (vars p) (vars q)

// the set i has the variables that are true
let rec models f i =
  match f with
  | T         -> true
  | F         -> false
  | Var x     -> Set.contains x i
  | Not p     -> not (models p i)
  | And(p, q) -> models p i && models q i
  | Or(p, q)  -> models p i || models q i

let satisfiable f =
  let rec attempt xs i =
    match xs with
    | []      -> models f i
    | x::rest -> attempt rest i || attempt rest (Set.add x i)
  attempt (Set.toList (vars f)) Set.empty

let valid f = not (satisfiable (Not f))
let equivalent p q = valid (equiv (p, q))

// negation normal form: Not only in front of variables
let rec nnf f =
  match f with
  | Not T         -> F
  | Not F         -> T
  | Not (Not p)   -> nnf p
  | Not (And(p, q)) -> Or(nnf (Not p), nnf (Not q))
  | Not (Or(p, q))  -> And(nnf (Not p), nnf (Not q))
  | And(p, q)     -> And(nnf p, nnf q)
  | Or(p, q)      -> Or(nnf p, nnf q)
  | _             -> f
// --- test
valid (Or(Var "x", Not (Var "x")))
satisfiable (And(Var "x", Not (Var "x")))
nnf (Not (Or(Var "x", Not (Var "x"))))
equivalent (Not (And(Var "a", Var "b"))) (Or(Not (Var "a"), Not (Var "b")))
