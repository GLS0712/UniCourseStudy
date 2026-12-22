# The NumPy & SymPy guide, part 3: SymPy, for calculating with letters.
# part: SymPy

# %% [group] SymPy: letters and numbers

# %% sp.symbols
# id: sp-symbols
# fn: m, v = sp.symbols('m v', positive=True)
# for: Tell Python which names are letters. This is always the first step in SymPy.
# words: variables letters define bogstaver variable symboler positive real assumption
# note: Without this line you get NameError.
# note: positive=True is a good habit for masses, lengths and times: sqrt(x**2) becomes x. Leave it out for things that can be negative, such as a speed after a collision.
# note: Don't write m = 3 afterwards: that replaces the letter with a number. Put numbers in with subs.
# see: sp-subs sp-eq err-name
# expect: K = m*v**2/2
import sympy as sp

m, v = sp.symbols('m v', positive=True)
K = m * v**2 / 2
print('K =', K)
print(sp.sqrt(v**2))

alpha, w0 = sp.symbols('alpha omega_0')      # Greek letters and indices by name
print(alpha * w0)

# %% Fractions: sp.Rational
# id: sp-rational
# fn: sp.Rational(1, 2)
# for: Keep a fraction exact, so the answer is 1/2 and not 0.5.
# words: fraction brøk exact half decimal nsimplify
# note: 1/2*m gives 0.5*m. m/2 is exact, because m is a letter.
# note: sp.nsimplify(0.7083333333, rational=True, tolerance=1e-6) turns a decimal back into a fraction.
# see: sp-evalf
# expect: 17/18
import sympy as sp

print(sp.Rational(1, 3) + sp.Rational(1, 2))
print(sp.nsimplify(0.9444444444, rational=True, tolerance=1e-6))

# %% Put numbers in: subs
# id: sp-subs
# fn: expr.subs({m: 2, v: 3})
# for: Replace letters with numbers, or with other letters or formulas.
# words: insert values substitute indsæt værdier replace numbers tal
# note: The formula itself is not changed. Save the result if you need it: E2 = E.subs(...).
# note: The { } need the letters themselves, not their names in quotes.
# see: sp-evalf sp-lambdify
# expect: 9
import sympy as sp

m, v, p = sp.symbols('m v p', positive=True)
K = m * v**2 / 2
print(K.subs({m: 2, v: 3}))
print(K.subs(v, p/m))

# %% Get a decimal number: evalf, float
# id: sp-evalf
# fn: expr.evalf(3), float(expr)
# for: Turn an exact answer such as sqrt(2)·π/3 into a decimal number.
# words: decimal number numerical N approximate decimaltal kommatal round significant
# note: evalf(3) means 3 significant figures, not 3 decimals.
# note: float() only works when there are no letters left.
# see: sp-subs np-round err-float
# expect: 1.48
import sympy as sp

x = sp.sqrt(2) * sp.pi / 3
print(x)
print(x.evalf(3))
print(float(x))

# %% Functions and constants in SymPy
# id: sp-functions
# fn: sp.sin, sp.sqrt, sp.exp, sp.log, sp.pi, sp.oo
# for: With letters, use SymPy's own versions: sp.sin and not np.sin.
# words: sin cos tan sqrt exp log ln pi infinity uendelig degrees rad funktioner asin atan2 abs
# note: sp.log is ln. Angles are in radians: sp.rad(30) turns degrees into radians.
# note: sp.oo (two small o's) is infinity.
# see: sp-symbols err-ufunc np-sin
# expect: sqrt(3)/2
import sympy as sp

x = sp.symbols('x')
print(sp.sin(sp.rad(60)), sp.cos(sp.pi/3), sp.exp(1), sp.log(sp.E))
print(sp.deg(sp.asin(sp.Rational(1, 2))), 'degrees')
print(sp.sqrt(12), sp.sin(x)**2)

# %% From SymPy to NumPy: sp.lambdify
# id: sp-lambdify
# fn: f = sp.lambdify(x, expr, 'numpy')
# for: Turn a formula with letters into a function that takes a whole array, to calculate many values or plot it.
# words: convert function array plot many values list funktion numpy lambdify
# note: Several inputs: sp.lambdify([x, y], expr, 'numpy').
# note: Put the other letters in with subs first, so only x is left.
# see: sp-subs formula-on-list plt-plot
# expect: [0.    1.003 1.418]
import numpy as np
import sympy as sp

L, g = sp.symbols('L g', positive=True)
T = 2 * sp.pi * sp.sqrt(L/g)
f = sp.lambdify(L, T.subs(g, 9.82), 'numpy')
print(np.round(f(np.array([0.0, 0.25, 0.50])), 3))

# %% Pretty output: sp.pprint, display
# id: sp-pprint
# fn: display(expr), sp.pprint(expr), sp.latex(expr)
# for: Show a formula with real fractions and roots, so it's easier to compare with the options.
# words: print show formula display nice latex vis pænt jupyter
# note: display(expr) only works in Jupyter, and looks best. sp.pprint works everywhere.
# see: compare-options
# expect: 2
import sympy as sp

m, v, r = sp.symbols('m v r', positive=True)
sp.pprint(m * v**2 / r, use_unicode=True)
print(sp.latex(m * v**2 / r))

# %% [group] SymPy: rewrite a formula

# %% sp.simplify
# id: sp-simplify
# fn: sp.simplify(expr)
# for: Make a long answer shorter. Also the way to check that two formulas are the same: the difference becomes 0.
# words: reduce shorten forenkl reducer reduktion simplify trigsimp
# see: compare-options sp-factor sp-expand
# expect: 1
import sympy as sp

x, m, g, L = sp.symbols('x m g L', positive=True)
print(sp.simplify(sp.sin(x)**2 + sp.cos(x)**2))
print(sp.simplify((m*g*L + 3*m*g*L) / (2*m*L)))

# %% sp.expand
# id: sp-expand
# fn: sp.expand(expr)
# for: Multiply out brackets.
# words: multiply out brackets gang ud parentes
# see: sp-factor
# expect: a**2*t**2 + 2*a*t*v0 + v0**2
import sympy as sp

v0, a, t = sp.symbols('v0 a t')
print(sp.expand((v0 + a*t)**2))

# %% sp.factor
# id: sp-factor
# fn: sp.factor(expr)
# for: Put common factors outside brackets, the way answers in the exam are usually written.
# words: factorise common factor faktoriser sæt uden for parentes
# see: sp-expand sp-collect
# expect: g*m*(L + h)
import sympy as sp

m, g, h, L = sp.symbols('m g h L')
print(sp.factor(m*g*h + m*g*L))

# %% sp.collect, sp.together, sp.apart
# id: sp-collect
# fn: sp.collect(expr, x), sp.together(expr)
# for: Gather everything with x in it, or put fractions over one denominator.
# words: collect terms common denominator fællesnævner saml led fraction brøk apart
# see: sp-factor
# expect: (R1 + R2)/(R1*R2)
import sympy as sp

x, a, b, R1, R2 = sp.symbols('x a b R1 R2')
print(sp.collect(a*x + b*x + a, x))
print(sp.together(1/R1 + 1/R2))

# %% Left and right side of an equation
# id: sp-lhs
# fn: eq.lhs, eq.rhs
# for: Take one side out of an equation, for example the solution from dsolve.
# words: side equation left right venstre højre
# see: sp-eq sp-dsolve
# expect: a*m
import sympy as sp

F, m, a = sp.symbols('F m a')
eq = sp.Eq(F, m*a)
print(eq.lhs, ' and ', eq.rhs)

# %% [group] SymPy: solve equations

# %% sp.Eq
# id: sp-eq
# fn: sp.Eq(left, right)
# for: Write an equation. One = gives a name to something, so it can't be used for "is equal to".
# words: equation equals ligning lig med
# note: sp.solve also takes an expression without Eq, and then sets it equal to 0.
# see: sp-solve
# expect: [F/m]
import sympy as sp

F, m, a = sp.symbols('F m a', positive=True)
newton2 = sp.Eq(F, m*a)
print(newton2)
print(sp.solve(newton2, a))

# %% sp.solve
# id: sp-solve
# fn: sp.solve(equation, x), sp.solve([eq1, eq2], [x, y], dict=True)
# for: Find an unknown, in letters or numbers.
# words: isolate unknown equation solve løs ligning isoler ubekendt quadratic root
# note: You get a list. An empty list [] means no solution, often because positive=True ruled it out.
# note: If it takes forever, put the numbers in first or use sp.nsolve.
# see: solve-letter solve-system sp-nsolve err-empty
# expect: [2, 3]
import sympy as sp

x = sp.symbols('x')
print(sp.solve(x**2 - 5*x + 6, x))

v, r, G, M, m = sp.symbols('v r G M m', positive=True)
print(sp.solve(sp.Eq(G*M*m/r**2, m*v**2/r), v))      # speed in a circular orbit

# %% sp.nsolve
# id: sp-nsolve
# fn: sp.nsolve(equation, x, guess)
# for: Search for the number when sp.solve can't do it.
# words: numerical root guess numerisk nulpunkt transcendental
# note: Another guess can give another solution.
# note: For two unknowns: sp.nsolve([eq1, eq2], [x, y], [1, 1]).
# see: solve-numeric sc-brentq
# expect: 0.739
import sympy as sp

x = sp.symbols('x')
print(round(sp.nsolve(sp.cos(x) - x, x, 1), 4))

# %% sp.linsolve
# id: sp-linsolve
# fn: sp.linsolve([eq1, eq2], x, y)
# for: Linear equations with letters, such as the currents in a circuit.
# words: linear system circuit kirchhoff currents kredsløb strøm lineær
# see: solve-system np-linalg-solve
# expect: U/(R1 + R2)
import sympy as sp

U, R1, R2 = sp.symbols('U R1 R2', positive=True)
I, U2 = sp.symbols('I U2')
answer = sp.linsolve([sp.Eq(U, R1*I + U2), sp.Eq(U2, R2*I)], I, U2)
print(list(answer)[0])

# %% Remove an unknown you don't need
# id: sp-eliminate
# fn: sp.solve([eq1, eq2], [wanted, not_needed], dict=True)
# for: You know p and not v, or T isn't given. Solve for both and read off only the one you want.
# words: eliminate combine formulas eliminer unknown without time uden tid derive formula
# see: solve-system
# expect: x = (v - v0)*(v + v0)/(2*a)
import sympy as sp

x, t = sp.symbols('x t')
v, v0, a = sp.symbols('v v0 a', positive=True)
sol = sp.solve([sp.Eq(v, v0 + a*t), sp.Eq(x, v0*t + a*t**2/2)], [x, t], dict=True)[0]
print('x =', sp.simplify(sol[x]))

# %% [group] SymPy: calculus

# %% sp.diff
# id: sp-diff
# fn: sp.diff(f, x), sp.diff(f, x, 2)
# for: Differentiate: v = dx/dt, a = d²x/dt², F = −dU/dx, emf = −dΦ/dt, and ∂f/∂x in error propagation.
# words: derivative differentiate slope differentier afledt partial induced voltage force from potential
# note: The last number says how many times: sp.diff(x, t, 2) is the acceleration.
# see: propagation max-min slope-table
# expect: v = 6*t**2 - 4*t
import sympy as sp

t = sp.symbols('t')
x = 2*t**3 - 2*t**2 + 5
print('v =', sp.diff(x, t))
print('a =', sp.diff(x, t, 2))
print('v at t = 3:', sp.diff(x, t).subs(t, 3))

B0, A, w = sp.symbols('B_0 A omega')
print('emf =', -sp.diff(B0*A*sp.cos(w*t), t))

# %% sp.integrate
# id: sp-integrate
# fn: sp.integrate(f, x), sp.integrate(f, (x, a, b))
# for: Integrate, with or without limits: Δx = ∫v dt, W = ∫F dx, W = ∫p dV.
# words: integral area antiderivative stamfunktion integrer limits grænser arbejde
# note: Without limits SymPy leaves out the + C. Add your start value yourself.
# see: letter-integral area-table sc-quad
# expect: k*x1**2/2
import sympy as sp

k, x, x1 = sp.symbols('k x x1', positive=True)
print('W =', sp.integrate(k*x, (x, 0, x1)))

t = sp.symbols('t')
v = 3*t**2 + 2
print('without limits:', sp.integrate(v, t))
print('from 0 to 2:   ', sp.integrate(v, (t, 0, 2)))

# %% sp.dsolve
# id: sp-dsolve
# fn: sp.dsolve(equation, v(t), ics={v(0): v0})
# for: Find a formula for the motion from a differential equation, for example drag proportional to v.
# words: differential equation ode differentialligning drag exponential spring oscillation initial conditions begyndelsesbetingelse
# note: The unknown is a function: v = sp.Function('v'), and then v(t).
# note: If it can't be solved with a formula, use solve_ivp.
# see: simulate sc-solve-ivp sp-lhs
# expect: exp(-k*t/m)
import sympy as sp

t, m, g, k = sp.symbols('t m g k', positive=True)
v = sp.Function('v')
eq = sp.Eq(m * v(t).diff(t), m*g - k*v(t))
sol = sp.dsolve(eq, v(t), ics={v(0): 0})
print('v(t) =', sp.simplify(sol.rhs))

# %% sp.limit
# id: sp-limit
# fn: sp.limit(f, x, sp.oo)
# for: What happens after a long time, far away, or when a mass is very large? Good for checking an answer.
# words: limit infinity long time grænseværdi uendelig extreme case check terminal velocity
# see: sp-dsolve sp-series
# expect: g*m/k
import sympy as sp

t, m, g, k = sp.symbols('t m g k', positive=True)
v = m*g/k * (1 - sp.exp(-k*t/m))
print('top speed:', sp.limit(v, t, sp.oo))

# %% sp.series
# id: sp-series
# fn: sp.series(f, x, 0, n)
# for: A simple formula that is good for small x, such as sin θ ≈ θ for a pendulum.
# words: taylor approximation small angle tilnærmelse små vinkler rækkeudvikling
# note: .removeO() takes away the O(x**4) at the end, so you can calculate with the rest.
# see: sp-limit
# expect: x - x**3/6 + O(x**4)
import sympy as sp

x = sp.symbols('x')
print(sp.series(sp.sin(x), x, 0, 4))
print(sp.series(sp.sqrt(1 + x), x, 0, 2).removeO())

# %% Formulas with several cases: sp.Piecewise
# id: sp-piecewise
# fn: sp.Piecewise((f1, x < a), (f2, True))
# for: A force or acceleration that is different in two intervals.
# words: piecewise two cases stykvis interval if
# see: np-where
# expect: 28
import sympy as sp

t = sp.symbols('t')
v = sp.Piecewise((2*t, t < 4), (8 - 2*(t - 4), True))      # up to 8 m/s, then braking
print('distance:', sp.integrate(v, (t, 0, 6)), 'm')

# %% [group] SymPy: vectors

# %% sp.Matrix
# id: sp-matrix
# fn: a = sp.Matrix([x, y, z]); a.dot(b), a.cross(b), a.norm()
# for: Vectors with letters: torque, magnetic force and work as formulas.
# words: vector matrix cross dot norm krydsprodukt prikprodukt vektor component
# see: np-cross vectors
# expect: Matrix([[0], [-B*q*v], [0]])
import sympy as sp

q, v, B = sp.symbols('q v B', positive=True)
velocity = sp.Matrix([v, 0, 0])
field = sp.Matrix([0, 0, B])
F = q * velocity.cross(field)
print(F)
print('size:', F.norm())
print('dot:', velocity.dot(field))
