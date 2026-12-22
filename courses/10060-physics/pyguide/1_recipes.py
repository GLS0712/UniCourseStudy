# The NumPy & SymPy guide, part 1: recipes, sorted by what a question asks for.
# The format of these files is explained at the top of scripts/build-pyguide.py. After editing, run `npm run build-pyguide`.
# part: Recipes

# %% [group] Data from a table or a file

# %% Find the exponent of a power law, y = A·xᵅ
# id: power-law
# fn: np.polyfit(np.log(x), np.log(y), 1)
# for: "T is proportional to k to the power α. What is α?" Take the logarithm of both lists; the slope is the exponent.
# words: alpha exponent proportional power law potens eksponent proportionalitet loglog oscillation time svingningstid k T june 2025 q3 log slope
# note: Why it works: ln y = α·ln x + ln A is a straight line with slope α.
# note: Use np.log for both lists. The base doesn't matter for the slope, but use np.exp to get A back when you used np.log.
# see: np-polyfit np-log plt-loglog cmp:exp-powerlaw code:data_files.py:fit_relation
# link: solver/curve-fit Solver: type in the numbers instead
# expect: -0.50
import numpy as np

k = np.array([1.2, 1.5, 2.2, 2.4, 3.4])
T = np.array([2.56, 2.29, 1.89, 1.81, 1.52])

alpha, lnA = np.polyfit(np.log(k), np.log(T), 1)
print(f'alpha = {alpha:.2f}')
print(f'A = {np.exp(lnA):.2f}')

# %% Use a formula on a whole list of values
# id: formula-on-list
# fn: result = formula written with arrays
# for: The question gives many values of one variable. Put them in np.array and write the formula once; you get one result per value.
# words: array list many values table column calculate each liste værdier tabel beregn formel for every value vectorized
# note: A normal Python list doesn't work: [1, 2]*2 gives [1, 2, 1, 2]. Turn it into np.array first.
# note: Use np.sin, np.sqrt and so on, not math.sin. The math versions only take one number.
# see: np-array np-column-stack np-math py-files code:data_files.py:solve_rows
# expect: 41.67
import numpy as np

m = 1200                                  # kg, the same every time
v = np.array([10, 20, 30, 50]) / 3.6      # km/h -> m/s
mu, g = 0.7, 9.82

K = 0.5 * m * v**2                        # J, one for each speed
d = v**2 / (2 * mu * g)                   # m, braking distance
print('K (kJ) =', np.round(K / 1000, 2))
print('d (m)  =', np.round(d, 2))
print('K at 30 km/h =', round(K[2] / 1000, 2), 'kJ')

# %% Straight line through data: slope and intercept with ±
# id: line-fit
# fn: param, cov = curve_fit(f, x, y)
# for: Find a and v₀ from measured t and v (or any straight line y = A + B·x), with uncertainties.
# words: regression linear fit slope intercept hældning skæring lineær acceleration start velocity best line usikkerhed trend
# note: np.sqrt(np.diag(cov)) gives the uncertainties, in the same order as the parameters.
# note: If every point has a known uncertainty dy, add sigma=dy, absolute_sigma=True.
# see: sc-curve-fit np-polyfit residuals plt-errorbar cmp:exp-regression code:experiments.py:fit_line
# expect: a  = 1.98
import numpy as np
from scipy.optimize import curve_fit

t = np.array([0.0, 1.0, 2.0, 3.0, 4.0])        # s
v = np.array([3.1, 4.9, 7.0, 9.1, 10.9])       # m/s

def f(t, v0, a):
    return v0 + a*t

param, cov = curve_fit(f, t, v)
dparam = np.sqrt(np.diag(cov))
print(f'v0 = {param[0]:.2f} ± {dparam[0]:.2f} m/s')
print(f'a  = {param[1]:.2f} ± {dparam[1]:.2f} m/s^2')

# %% Fit any formula to data
# id: any-fit
# fn: curve_fit(f, x, y, p0=[guesses])
# for: Find the constants in a formula of any shape, here T = T_room + D·e^(−t/τ) for something that cools.
# words: curve fit model exponential cooling decay time constant tau newton afkøling eksponentiel henfald nonlinear parameters
# note: Give rough guesses in p0. Without them every guess is 1, and the fit often fails ("Optimal parameters not found") or lands on nonsense.
# note: Check the fit by plotting it on top of the points.
# see: sc-curve-fit np-math residuals code:experiments.py:fit_curve
# expect: tau    = 10.
import numpy as np
from scipy.optimize import curve_fit

t = np.array([0, 5, 10, 15, 20, 30])                       # min
T = np.array([80.0, 56.5, 42.1, 33.5, 28.0, 23.1])         # °C

def f(t, T_room, D, tau):
    return T_room + D * np.exp(-t / tau)

param, cov = curve_fit(f, t, T, p0=[20, 60, 8])
d = np.sqrt(np.diag(cov))
print(f'T_room = {param[0]:.1f} ± {d[0]:.1f} °C')
print(f'D      = {param[1]:.1f} ± {d[1]:.1f} °C')
print(f'tau    = {param[2]:.1f} ± {d[2]:.1f} min')

# %% Mean, spread and uncertainty of the mean
# id: series
# fn: np.mean(x), np.std(x, ddof=1), np.std(x, ddof=1)/np.sqrt(np.size(x))
# for: The same thing is measured many times. Give the result as mean ± uncertainty of the mean.
# words: average middelværdi gennemsnit standard deviation spredning standardafvigelse sdom measurement series måleserie usikkerhed
# note: ddof=1 is needed: NumPy divides by N without it, and the course divides by N − 1.
# note: The spread s says how much one measurement varies. s/√N says how well you know the mean.
# see: np-std new-sample cmp:unc-series code:uncertainty.py:mean_std_sdom
# expect: 2.032 ± 0.006
import numpy as np

T = np.array([2.03, 2.01, 2.05, 2.04, 2.02, 2.04])     # s
mean = np.mean(T)
s = np.std(T, ddof=1)              # spread of one measurement
sdom = s / np.sqrt(np.size(T))     # uncertainty of the mean
print(f's = {s:.4f} s')
print(f'T = {mean:.3f} ± {sdom:.3f} s')

# %% Does a new measurement fit the series?
# id: new-sample
# fn: z = abs(new - mean) / s
# for: Count how many standard deviations the new value is from the mean. Below 2 is normal; above 3 it doesn't belong.
# words: standard score z outlier sample fit series passer måling afvigelse compare reference june 2025 q2
# note: For one new measurement, divide by s. To compare the mean with a table value, divide by s/√N.
# see: series np-std cmp:exp-compare code:uncertainty.py:standard_score
# expect: z = 1.
import numpy as np

x = np.array([12.1, 12.4, 11.9, 12.2, 12.3, 12.0])
new = 12.5
z = abs(new - np.mean(x)) / np.std(x, ddof=1)
print(f'z = {z:.1f}')
print('fits the series' if z < 2 else 'does not fit')

# %% Distance from a table of speeds (area under the graph)
# id: area-table
# fn: trapezoid(y, x)
# for: Area under measured points: v(t) gives distance, a(t) gives Δv, F(x) gives work, p(V) gives work, F(t) gives impulse, P(t) gives energy.
# words: integrate area under curve graph areal distance strækning work arbejde impulse integral numerical trapez data points
# note: y comes first, then x.
# note: The area between straight pieces is exact. For a curve it is an estimate that gets better with more points.
# see: sc-trapezoid sc-cumtrapz slope-table sp-integrate cmp:kin-graphs
# expect: 68.0 m
import numpy as np
from scipy.integrate import trapezoid

# v(t) made of straight pieces: only the corners are needed
t = np.array([0, 4, 10])          # s
v = np.array([10, 10, 0])         # m/s
x0 = -2                           # m, start position

print('distance =', trapezoid(v, t), 'm')
print('position =', x0 + trapezoid(v, t), 'm')

# %% Speed and acceleration from a table of positions (slope)
# id: slope-table
# fn: np.gradient(x, t)
# for: Slope of measured points: x(t) gives v, v(t) gives a, Φ(t) gives the induced voltage, U(x) gives −F.
# words: derivative differentiate slope hældning velocity acceleration hastighed numerical data differentier emf
# note: np.gradient gives one value per point. np.diff(x)/np.diff(t) gives the average speed between points, so one value fewer.
# note: Noise in the data gets much worse in a derivative. With noisy data, fit a curve first and use its slope.
# see: np-gradient np-diff area-table sp-diff
# expect: [ 2.  4.  8. 12. 14.]
import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0, 4.0])       # s
x = np.array([0.0, 2.0, 8.0, 18.0, 32.0])     # m
v = np.gradient(x, t)
print('v at the points =', v)
print('v between them  =', np.diff(x) / np.diff(t))

# %% When does it reach a value? Where is it largest?
# id: when-value
# fn: np.interp(value, y, x), np.argmax(y), x[y > value]
# for: Read a time or a place off a table: between two rows, at the top, or the first time a limit is passed.
# words: find time crossing threshold maximum top highest between points interpolate aflæs største hvornår limit first
# note: np.interp needs its second input to go up all the way. Here that is the speed. For a falling list, turn both around: np.interp(5, y[::-1], x[::-1]).
# see: np-interp np-argmax np-mask
# expect: 1.75 s
import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0, 4.0])        # s
v = np.array([0.0, 6.0, 10.0, 13.0, 15.0])     # m/s
print('v = 9 at t =', np.interp(9, v, t), 's')

h = np.array([1.5, 6.2, 8.9, 7.1, 1.0])        # m
i = np.argmax(h)
print('highest point:', h[i], 'm at t =', t[i], 's')
print('first time above 6 m:', t[h > 6][0], 's')

# %% Results as a table
# id: result-table
# fn: for a, b in zip(x, y): print(f'{a:8.2f} {b:8.2f}')
# for: Print inputs and results next to each other, so you can find the row a question asks for.
# words: print table columns format rows tabel udskriv zip loop
# see: np-print formula-on-list
# expect: 0.50     1.42
import numpy as np

L = np.array([0.25, 0.50, 1.00, 2.00])     # m
T = 2 * np.pi * np.sqrt(L / 9.82)          # s
print('   L (m)    T (s)')
for a, b in zip(L, T):
    print(f'{a:8.2f} {b:8.2f}')

# %% [group] Equations and answers with letters

# %% Solve a formula for any letter
# id: solve-letter
# fn: sp.solve(sp.Eq(left, right), letter)
# for: Turn a formula around, or put the numbers in and get the unknown.
# words: isolate rearrange unknown isoler ubekendt ligning equation solve one
# note: sp.solve always gives a list, because there can be more than one answer. Take [0], or pick the one that makes sense.
# note: positive=True on the letters removes negative answers and makes square roots simpler.
# see: sp-solve sp-symbols sp-subs
# expect: sqrt(2)*sqrt(h)/sqrt(g)
import sympy as sp

h, g, t = sp.symbols('h g t', positive=True)
formula = sp.Eq(h, sp.Rational(1, 2) * g * t**2)
answer = sp.solve(formula, t)[0]
print('t =', answer)
print('t =', answer.subs({h: 20, g: 9.82}).evalf(3), 's')

# %% Several equations with several unknowns
# id: solve-system
# fn: sp.solve([eq1, eq2], [x, y], dict=True)
# for: Two or more unknowns need as many equations. Here: two masses on a rope over a pulley, a and S in letters.
# words: system simultaneous two unknowns to ligninger ubekendte atwood pulley rope tension snor trisse newton
# note: dict=True gives a list of answers where you look each one up by its letter: sol[0][a].
# see: sp-solve sp-linsolve np-linalg-solve cmp:force-n2
# expect: a = -g*(m1 - m2)/(m1 + m2)
import sympy as sp

m1, m2, g = sp.symbols('m1 m2 g', positive=True)
a, S = sp.symbols('a S')
eq1 = sp.Eq(S - m1*g, m1*a)       # m1 goes up
eq2 = sp.Eq(m2*g - S, m2*a)       # m2 goes down

sol = sp.solve([eq1, eq2], [a, S], dict=True)[0]
print('a =', sp.factor(sol[a]))
print('S =', sp.simplify(sol[S]))
print('a =', sol[a].subs({m1: 1.0, m2: 1.5, g: 9.82}).evalf(3), 'm/s^2')

# %% Which option is the same as my answer?
# id: compare-options
# fn: sp.simplify(mine - option) == 0
# for: The answer is a formula and the options look different from yours. If the difference is 0, they are the same.
# words: multiple choice options equal same expression svarmulighed ens compare check letters formula answer
# note: No SymPy at hand: put the same easy numbers in both (m = 1, L = 2, g = 10) and compare.
# note: mine == option only checks if they are written the same way, so it often says False for equal formulas.
# see: sp-simplify sp-subs
# expect: B is the same: True
import sympy as sp

m, M, u = sp.symbols('m M u', positive=True)
mine = sp.Rational(1, 2) * (m + M) * (m*u / (m + M))**2
options = {
    'A': m*M*u**2 / (2*(m + M)),
    'B': m**2 * u**2 / (2*(m + M)),
    'C': m*u**2 / 2,
}
for name, option in options.items():
    print(name, 'is the same:', sp.simplify(mine - option) == 0)

# %% Largest or smallest value of a formula
# id: max-min
# fn: sp.solve(sp.diff(f, x), x)
# for: At a top or a bottom the slope is 0. Differentiate, set equal to 0 and solve.
# words: maximum minimum optimise extremum toppunkt største mindste optimum highest lowest derivative zero
# note: The ends of the interval can be larger than the point where the slope is 0. Check them too.
# see: sp-diff sp-solve np-argmax sc-minimize
# expect: angle = 45.0 degrees
import sympy as sp

v0, g, th = sp.symbols('v0 g theta', positive=True)
R = v0**2 * sp.sin(2*th) / g                 # range of a throw
top = sp.solve(sp.diff(R, th), th)[0]
print('angle =', top, 'rad')
print('angle =', float(sp.deg(top)), 'degrees')
print('R_max =', R.subs(th, top))

# %% An equation you can't solve by hand
# id: solve-numeric
# fn: sp.nsolve(equation, x, guess), brentq(f, a, b)
# for: Equations with x both inside and outside a sine, an exponential and so on. The computer searches for the number.
# words: numerical root find zero transcendental numerisk nulpunkt fsolve brentq nsolve guess drag
# note: Make a plot or try a few numbers first, so your guess is near the answer you want. There can be more than one.
# see: sp-nsolve sc-brentq sc-fsolve
# expect: 2.4
import numpy as np
import sympy as sp
from scipy.optimize import brentq

# Fall with air drag: h = vt*t - vt**2/g*(1 - e^(-g*t/vt)). When is h = 20 m?
g, vt, h = 9.82, 20.0, 20.0
def f(t):
    return vt*t - vt**2/g * (1 - np.exp(-g*t/vt)) - h

print('brentq:', round(brentq(f, 0.1, 10), 3), 's')      # f changes sign between 0.1 and 10

t = sp.symbols('t')
eq = vt*t - vt**2/g * (1 - sp.exp(-g*t/vt)) - h
print('nsolve:', round(float(sp.nsolve(eq, t, 2)), 3), 's')

# %% Throw: time in the air and how far
# id: throw
# fn: sp.solve(y(t), t) and then x(t)
# for: Solve the height equation for t, and put that t into the horizontal one. The same way works when the start is above the ground.
# words: projectile kast range flight time skråt kast landing height vandret nedslag
# note: Two answers for t: take the positive one. Declaring t positive does that for you.
# see: solve-letter np-radians code:kinematics.py cmp:kin-projectile
# expect: R = 24.3 m
import sympy as sp

t = sp.symbols('t', positive=True)
v0, angle, y0, g = 15, sp.rad(45), 1.5, 9.82
x = v0 * sp.cos(angle) * t
y = y0 + v0 * sp.sin(angle) * t - g * t**2 / 2

t_land = sp.solve(y, t)[0]
print('t =', t_land.evalf(3), 's')
print('R =', x.subs(t, t_land).evalf(3), 'm')

# %% Collision: both speeds after an elastic hit
# id: collision
# fn: sp.solve([momentum, energy], [v1, v2])
# for: Momentum and kinetic energy give two equations. SymPy finds both answers; one of them is "nothing happened".
# words: elastic momentum kinetic energy stød elastisk impuls bevægelsesmængde before after
# note: The answer where the speeds are the same as before is the solution without a hit. Take the other one.
# see: solve-system cmp:mom
# expect: (-3*u/5, 2*u/5)
import sympy as sp

u = sp.symbols('u', positive=True)
v1, v2 = sp.symbols('v1 v2')
m1, m2 = 1, 4                        # m hits 4m, which is at rest
momentum = sp.Eq(m1*u, m1*v1 + m2*v2)
energy = sp.Eq(m1*u**2, m1*v1**2 + m2*v2**2)
for answer in sp.solve([momentum, energy], [v1, v2]):
    print(answer)

# %% Moment of inertia, work and other integrals with letters
# id: letter-integral
# fn: sp.integrate(f, (x, a, b))
# for: Integrals where the answer is a formula: I = ∫r² dm, W = ∫F dx, W = ∫p dV, Δx = ∫v dt.
# words: integral moment of inertia inertimoment work spring fjeder isothermal gas arbejde entropy
# note: Declare lengths, masses and volumes positive. Otherwise you get long answers with conditions (Piecewise).
# see: sp-integrate area-table
# expect: I = L**2*m/3
import sympy as sp

m, L, x = sp.symbols('m L x', positive=True)
I = sp.integrate(x**2 * m/L, (x, 0, L))            # rod about its end, dm = m/L dx
print('I =', I)

n, R, T, V, V1, V2 = sp.symbols('n R T V V1 V2', positive=True)
W = sp.integrate(n*R*T/V, (V, V1, V2))             # isothermal gas
print('W =', sp.factor(W))

# %% [group] Uncertainty

# %% Uncertainty of a result, from any formula
# id: propagation
# fn: dy = sqrt(Σ (∂f/∂x · δx)²)
# for: Every input has a ± and you need the ± of the answer. Works for any formula.
# words: error propagation usikkerhed ophobningsloven fejlophobning plus minus partial derivative
# note: This is for independent inputs. If two inputs come from the same measurement, write the formula with that one measurement first.
# see: propagation-quick contributions sp-diff cmp:unc-general code:uncertainty.py:propagate_symbolic
# expect: F = 20.40 ± 2.08 kN
import sympy as sp

m, a = sp.symbols('m a')
F = m * a                                      # the formula
value = {m: 1.7, a: 12}                        # tonnes, m/s^2 -> kN
delta = {m: 0.1, a: 1}                         # the uncertainties

dF = sp.sqrt(sum((sp.diff(F, x) * delta[x])**2 for x in value))
print(f'F = {float(F.subs(value)):.2f} ± {float(dF.subs(value)):.2f} kN')

# %% Uncertainty of a result, the quick way
# id: propagation-quick
# fn: ufloat(value, uncertainty)
# for: Write each number with its ± and calculate as usual. The uncertainties package keeps track of the rest.
# words: uncertainties ufloat error propagation usikkerhed quick umath plus minus
# note: sin, sqrt and so on must come from uncertainties.umath, not from NumPy or math.
# note: It also handles inputs that are used twice (dependent uncertainties) correctly.
# see: un-ufloat propagation cmp:unc-general
# expect: 1.141+/-0.011
from uncertainties import ufloat
from uncertainties.umath import sqrt

# Stone thrown up from height h: time until it hits the ground
h, v0, g = ufloat(1.60, 0.05), ufloat(4.20, 0.05), ufloat(9.82, 0.01)
t = (v0 + sqrt(v0**2 + 2*g*h)) / g
print('t =', t, 's')
print('value:', round(t.nominal_value, 4), ' uncertainty:', round(t.std_dev, 4))

# %% Which input gives most of the uncertainty?
# id: contributions
# fn: abs(sp.diff(f, x)) * dx, for one input at a time
# for: Work out |∂f/∂x|·δx for each input. The largest one matters most.
# words: contribution most uncertainty bidrag størst may 2024 q2 input which
# see: propagation cmp:unc-contrib code:uncertainty.py:uncertainty_contributions
# expect: T 0.0495
import sympy as sp

L, T = sp.symbols('L T', positive=True)
g = 4 * sp.pi**2 * L / T**2                    # g from a pendulum
value = {L: 0.98, T: 1.985}
delta = {L: 0.001, T: 0.005}
for x in value:
    part = abs(sp.diff(g, x)) * delta[x]
    print(x, round(float(part.subs(value)), 4))

# %% [group] Motion, vectors and units

# %% Motion with drag or a spring (simulate it)
# id: simulate
# fn: solve_ivp(f, [t0, t1], [x0, v0])
# for: The force changes on the way (drag, spring, pendulum), so the four equations for constant acceleration don't work.
# words: differential equation ode simulation drag luftmodstand differentialligning bevægelsesligning spring numerical solve_ivp
# note: f gives back the derivatives in the same order as the list: [x, v] → [v, a].
# note: Set max_step or t_eval for a smooth curve. Otherwise you only get the few points it needed.
# see: sc-solve-ivp sp-dsolve cmp:eom-solve-ivp code:simulation.py:solve_motion_1d
# expect: top speed
import numpy as np
from scipy.integrate import solve_ivp

m, g, D = 80.0, 9.82, 0.25              # kg, m/s^2, drag = D*v^2

def f(t, s):
    x, v = s
    return [v, g - D/m * v * abs(v)]    # x' = v, v' = a

sol = solve_ivp(f, [0, 30], [0, 0], max_step=0.1)
x, v = sol.y
print('after 30 s: v =', round(v[-1], 1), 'm/s, fallen', round(x[-1]), 'm')
print('top speed from the formula:', round(np.sqrt(m*g/D), 1), 'm/s')

# %% Vectors: size, angle, dot and cross product
# id: vectors
# fn: np.linalg.norm(a), np.dot(a, b), np.cross(a, b)
# for: Magnetic force F = q·v×B, torque τ = r×F, work W = F·s, and the angle between two vectors.
# words: vector cross product krydsprodukt prikprodukt length længde angle vinkel right hand rule magnetic force torque direction
# note: The order matters: np.cross(a, b) = −np.cross(b, a). For an electron q is negative, which turns the force around.
# see: np-cross np-dot np-norm np-arctan2 cmp:magforce
# expect: size = 1.6e-14 N
import numpy as np

q = -1.6e-19                          # C, electron
v = np.array([2e5, 0, 0])             # m/s, along +x
B = np.array([0, 0, 0.5])             # T, along +z
F = q * np.cross(v, B)
print('F =', F + 0.0, 'N')
print(f'size = {np.linalg.norm(F):.3g} N')

force, s = np.array([3.0, 4.0]), np.array([5.0, 0.0])
W = np.dot(force, s)
angle = np.degrees(np.arccos(W / (np.linalg.norm(force) * np.linalg.norm(s))))
print('W =', W, 'J, angle =', round(angle, 1), 'degrees')

# %% Natural scale: which powers give a length or a time?
# id: dimensions
# fn: np.linalg.solve(matrix, wanted)
# for: Combine quantities into something with the unit m or s. Each unit gives one equation for the powers.
# words: dimensional analysis natural scale unit dimension enheder dimensionsanalyse naturlig skala exponent matrix
# note: One column per quantity, one row per unit. The matrix must be square: as many quantities as units.
# see: np-linalg-solve cmp:exp-dim-matrix code:experiments.py:natural_scales_solver
# expect: v^1 * g^-1
import numpy as np

#              v   g
A = np.array([[1,  1],      # metres:  v has m^1, g has m^1
              [-1, -2]])    # seconds: v has s^-1, g has s^-2
length, time = [1, 0], [0, 1]
for name, wanted in [('length', length), ('time', time)]:
    a, b = np.linalg.solve(A, wanted)
    print(f'{name}: v^{a:.0f} * g^{b:.0f}')
