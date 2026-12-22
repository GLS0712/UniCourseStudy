# The NumPy & SymPy guide, part 2: NumPy, for numbers and lists of numbers.
# part: NumPy

# %% [group] NumPy: make arrays

# %% np.array
# id: np-array
# fn: np.array([1.2, 1.5, 2.2])
# for: Turn a list of numbers into an array, so you can calculate with all of them at once.
# words: list data input values liste tal import numpy
# note: Decimal point, not comma: 1.5. The comma separates the numbers.
# note: 4.2·10⁻³ is written 4.2e-3.
# see: formula-on-list np-asarray err-comma
# expect: [2.4 3.  4.4]
import numpy as np

k = np.array([1.2, 1.5, 2.2])
print(k * 2)
print(k**2)
print(1 / k)

# %% np.linspace
# id: np-linspace
# fn: np.linspace(start, stop, number)
# for: Evenly spaced numbers when you know how many you want. Used for smooth curves in a plot.
# words: range evenly spaced points interval jævnt fordelt
# note: Both ends are included. 11 points give 10 steps.
# see: np-arange plt-plot
# expect: [0.  0.5 1.  1.5 2. ]
import numpy as np

t = np.linspace(0, 2, 5)
print(t)
print(3 + 9.82 * t)

# %% np.arange
# id: np-arange
# fn: np.arange(start, stop, step)
# for: Evenly spaced numbers when you know the step.
# words: range step steps interval skridt
# note: The stop value is not included. Go a bit past it if you want it with.
# see: np-linspace
# expect: [ 0 15 30 45 60 75 90]
import numpy as np

print(np.arange(0, 1, 0.25))
print(np.arange(0, 91, 15))

# %% np.zeros, np.ones, np.full
# id: np-zeros
# fn: np.zeros(n), np.ones(n), np.full(n, value)
# for: An array of a fixed length to fill in later, or the same uncertainty for every point.
# words: empty start fill constant nul ens
# see: np-array
# expect: [0.02 0.02 0.02 0.02]
import numpy as np

print(np.zeros(3))
print(np.ones(3))
print(np.full(4, 0.02))

# %% Number of values: np.size, len, shape
# id: np-size
# fn: np.size(x), len(x), A.shape
# for: How many measurements N there are, or how many rows and columns a table has.
# words: count length number N antal længde rows columns
# expect: 4 4
import numpy as np

x = np.array([2.1, 2.3, 2.2, 2.4])
print(np.size(x), len(x))
A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.shape)          # (rows, columns)

# %% Turn text or a list into numbers
# id: np-asarray
# fn: np.array(text.split(), dtype=float)
# for: Numbers copied from the exam paper or a file as text, maybe with Danish commas.
# words: convert string text paste copy comma komma dansk decimal split float astype
# see: np-genfromtxt err-comma
# expect: [1.2 1.5 2.2 2.4]
import numpy as np

text = '1,2 1,5 2,2 2,4'
x = np.array(text.replace(',', '.').split(), dtype=float)
print(x)

# %% Join arrays or add values: np.append, np.concatenate
# id: np-append
# fn: np.append(x, value), np.concatenate([x, y])
# for: Add one more measurement, or put two series together.
# words: join combine add extend tilføj sæt sammen
# note: x itself doesn't change. Save the result: x = np.append(x, 5).
# expect: [1. 2. 3.]
import numpy as np

x = np.array([1.0, 2.0])
print(np.append(x, 3.0))
print(np.concatenate([x, [7.0, 8.0]]))

# %% Columns side by side: np.column_stack
# id: np-column-stack
# fn: np.column_stack([x, y])
# for: Put lists next to each other as a table, for printing or saving.
# words: table columns tabel kolonner
# see: result-table np-savetxt
# expect: [[ 1.  2.]
import numpy as np

t = np.array([1.0, 2.0, 3.0])
x = np.array([2.0, 8.0, 18.0])
print(np.column_stack([t, x]))

# %% [group] NumPy: pick values

# %% Pick values: x[0], x[-1], x[1:4]
# id: np-index
# fn: x[0], x[-1], x[a:b], x[::-1]
# for: First, last, a part of the list, or the list backwards.
# words: index slice first last part element udvælg første sidste reverse omvendt
# note: Counting starts at 0, so the third value is x[2].
# note: x[1:4] gives numbers 1, 2 and 3. The end is not included.
# see: np-table-index np-mask err-index
# expect: [20 30 40]
import numpy as np

x = np.array([10, 20, 30, 40, 50])
print(x[0], x[-1])
print(x[1:4])
print(x[::-1])

# %% Pick a row or a column: A[:, 0]
# id: np-table-index
# fn: A[:, column], A[row, :], A[row, column]
# for: Get one column out of a table of data, for example t and v from a file.
# words: table column row kolonne række matrix 2d data
# see: np-genfromtxt np-index
# expect: t = [0. 1. 2.]
import numpy as np

A = np.array([[0.0, 3.1], [1.0, 4.9], [2.0, 7.0]])
t = A[:, 0]
v = A[:, 1]
print('t =', t)
print('v =', v)
print('row 1:', A[1, :], ' one number:', A[1, 1])

# %% Pick the values that fit a condition
# id: np-mask
# fn: x[x > limit], x[(x > a) & (x < b)]
# for: Keep only part of the data: the time after the collision, or without a bad point.
# words: filter mask condition where boolean betingelse filtrer select remove outlier
# note: Use & for "and", | for "or", and brackets round each condition.
# see: np-where np-index err-truth
# expect: [2 3 4]
import numpy as np

t = np.array([0, 1, 2, 3, 4, 5])
v = np.array([0.0, 2.1, 4.0, 6.2, 7.9, 3.0])
part = (t >= 2) & (t < 5)
print(t[part])
print(v[part])

# %% np.where
# id: np-where
# fn: np.where(condition, value_if_true, value_if_false)
# for: A formula with two cases, such as one acceleration before t = 4 s and another after. With only a condition it gives the places.
# words: if else piecewise two cases stykvis funktion betingelse
# note: np.where(x > 3)[0] gives the index numbers where the condition is true.
# see: np-mask np-piecewise-graph
# expect: [ 2.5  2.5  2.5 -5.  -5. ]
import numpy as np

t = np.array([0, 2, 4, 6, 8])
print(np.where(t <= 4, 2.5, -5.0))
print('places with t > 4:', np.where(t > 4)[0])

# %% Largest and smallest: np.max, np.argmax
# id: np-argmax
# fn: np.max(x), np.min(x), np.argmax(x), np.argmin(x)
# for: The largest value, and where it is. Use the place to look up the time that goes with it.
# words: maximum minimum top peak største mindste index place hvor
# see: when-value max-min
# expect: 8.9 at t = 2.0
import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0])
h = np.array([1.5, 6.2, 8.9, 7.1])
print(np.max(h), 'at t =', t[np.argmax(h)])

# %% The value nearest to a number
# id: np-nearest
# fn: np.argmin(np.abs(x - value))
# for: Find the row in the data that is closest to, say, t = 2.5 s.
# words: closest nearest nærmest lookup row find
# see: np-interp np-argmax
# expect: 7.1
import numpy as np

t = np.array([0.0, 0.9, 2.1, 2.9, 4.2])
v = np.array([3.0, 4.9, 7.1, 8.8, 11.4])
i = np.argmin(np.abs(t - 2.4))
print('closest t:', t[i], ' v there:', v[i])

# %% Sort: np.sort, np.argsort
# id: np-sort
# fn: np.sort(x), np.argsort(x)
# for: Put values in order, or rank the options from smallest to largest. argsort gives the order, so you can sort another list the same way.
# words: order rank sorter rækkefølge smallest largest
# note: Backwards: np.sort(x)[::-1].
# expect: ['B' 'C' 'A']
import numpy as np

names = np.array(['A', 'B', 'C'])
force = np.array([3.2, 0.8, 1.9])
print(np.sort(force))
print(names[np.argsort(force)])

# %% [group] NumPy: maths

# %% Square root, exponential, absolute value
# id: np-math
# fn: np.sqrt(x), np.exp(x), np.abs(x), x**2, np.cbrt(x)
# for: Everyday maths on one number or a whole array.
# words: square root kvadratrod exponential eksponentiel power potens absolute numerisk pi cube
# note: Powers are ** and not ^. e^x is np.exp(x).
# note: 1/2*m*v**2 is fine, but 1/2*m means (1/2)·m. For "divide by 2m", write 1/(2*m).
# see: np-log np-sin err-caret
# expect: 6.27
import numpy as np

print(round(np.sqrt(2 * 9.82 * 2.0), 2))
print(round(np.exp(-1), 4))
print(np.abs(-3.5), np.cbrt(27.0), 2**10, np.pi)

# %% Logarithms: np.log (ln), np.log10
# id: np-log
# fn: np.log(x), np.log10(x)
# for: np.log is the natural logarithm, ln. np.log10 is the one with base 10.
# words: ln natural logarithm logaritme log10 naturlig entropy power law
# note: np.log(x) is ln, even though it is called log. np.ln doesn't exist.
# note: The number must be positive. log(0) gives -inf and log of a negative number gives nan.
# see: power-law np-math err-nan
# expect: ln 2 = 0.6931
import numpy as np

print('ln 2 =', round(np.log(2), 4))
print('log10 1000 =', np.log10(1000))
# Entropy change when 0.5 mol gas doubles its volume at constant T
print('dS =', round(0.5 * 8.314 * np.log(2), 2), 'J/K')

# %% Sine, cosine, tangent
# id: np-sin
# fn: np.sin(np.radians(angle)), np.cos(...), np.tan(...)
# for: Parts of forces and velocities. The angle must be in radians.
# words: sinus cosinus tangens angle degrees vinkel grader radianer trigonometry components komposant
# note: np.sin(30) is −0.988, not 0.5, because it reads 30 as radians. Always wrap degrees in np.radians.
# see: np-radians np-arctan2 cmp:force
# expect: 0.5
import numpy as np

print(round(np.sin(np.radians(30)), 3))
m, g, angle = 2.0, 9.82, np.radians(25)
print('along the slope:', round(m*g*np.sin(angle), 2), 'N')
print('normal force:   ', round(m*g*np.cos(angle), 2), 'N')

# %% Degrees and radians
# id: np-radians
# fn: np.radians(degrees), np.degrees(radians)
# for: Change between degrees and radians.
# words: degrees radians grader radianer convert omregn deg2rad rpm
# see: np-sin
# expect: 57.3
import numpy as np

print(round(np.radians(180), 4))
print(round(np.degrees(1.0), 1))
print('3000 rpm =', round(3000 * 2*np.pi / 60, 1), 'rad/s')

# %% Angle from sides: np.arctan2, np.arcsin, np.arccos
# id: np-arctan2
# fn: np.degrees(np.arctan2(y, x))
# for: The direction of a vector from its x and y parts. arctan2 gets the right quadrant by itself.
# words: inverse angle direction tan-1 sin-1 cos-1 arcsin arccos arctan vinkel retning
# note: y comes first. np.arctan(y/x) gives the wrong direction when x is negative.
# note: arcsin and arccos give nan when the number is outside −1 to 1. That often means the thing can't happen.
# see: np-sin vectors
# expect: 126.9
import numpy as np

vx, vy = -3.0, 4.0
print('arctan2:', round(np.degrees(np.arctan2(vy, vx)), 1), 'degrees')
print('arctan: ', round(np.degrees(np.arctan(vy / vx)), 1), 'degrees (wrong quadrant)')
print('arcsin: ', round(np.degrees(np.arcsin(0.5)), 1), 'degrees')

# %% Rounding: np.round
# id: np-round
# fn: np.round(x, decimals), f'{x:.3g}'
# for: Round for the answer, not on the way.
# words: decimals significant figures afrund betydende cifre digits
# note: f'{x:.3g}' gives 3 significant figures. f'{x:.2f}' gives 2 decimals.
# see: np-print
# expect: 0.00457
import numpy as np

x = np.array([1.23456, 45.6789])
print(np.round(x, 2))
print(f'{0.00456789:.3g}')

# %% Sum and running sum
# id: np-sum
# fn: np.sum(x), np.cumsum(x), np.prod(x)
# for: Add everything up, or get the total so far after each value.
# words: sum total add cumulative samlet læg sammen running centre of mass
# see: sc-cumtrapz
# expect: 0.7
import numpy as np

m = np.array([1.0, 2.0, 2.0])        # kg
x = np.array([0.0, 0.5, 1.25])       # m
print('centre of mass:', np.sum(m*x) / np.sum(m), 'm')
print(np.cumsum(m))

# %% [group] NumPy: statistics

# %% np.mean
# id: np-mean
# fn: np.mean(x), np.average(x, weights=w)
# for: The average. With weights, some values count more: w = 1/δx² for measurements with different uncertainties.
# words: average middelværdi gennemsnit mean weighted vægtet median
# see: series np-std
# expect: 2.2
import numpy as np

x = np.array([2.1, 2.3, 2.2])
dx = np.array([0.1, 0.1, 0.05])
print(round(np.mean(x), 3))
print('weighted:', round(np.average(x, weights=1/dx**2), 3))

# %% np.std
# id: np-std
# fn: np.std(x, ddof=1)
# for: The standard deviation: how far one measurement usually is from the mean.
# words: standard deviation spread spredning standardafvigelse variance varians ddof
# note: Always write ddof=1 for measurements. Without it NumPy divides by N, and the result is too small.
# note: For what is left after a fit, ddof is the number of constants you fitted: 2 for a straight line.
# see: series residuals cmp:unc-n-minus-1
# expect: 0.1291
import numpy as np

x = np.array([2.1, 2.3, 2.2, 2.4])
print('ddof=1:', round(np.std(x, ddof=1), 4), ' <- use this one')
print('ddof=0:', round(np.std(x), 4))

# %% np.histogram
# id: np-histogram
# fn: counts, edges = np.histogram(x, bins=n)
# for: Count how many measurements fall in each interval. To draw it, use plt.hist.
# words: distribution fordeling bins count interval histogram
# see: plt-hist
# expect: [2 3 3]
import numpy as np

x = np.array([1.9, 2.0, 2.1, 2.1, 2.15, 2.18, 2.25, 2.3])
counts, edges = np.histogram(x, bins=3, range=(1.875, 2.325))
print(counts)
print(np.round(edges, 3))

# %% Random numbers: np.random.default_rng
# id: np-random
# fn: rng = np.random.default_rng(1); rng.normal(mean, s, n)
# for: Make test data with noise, or work out an uncertainty by trying many random inputs.
# words: random noise monte carlo tilfældig støj normal distribution normalfordeling uniform simulate
# note: The number in default_rng(1) makes you get the same random numbers every time.
# see: np-std propagation
# expect: 20.4
import numpy as np

rng = np.random.default_rng(1)
m = rng.normal(1.7, 0.1, 100000)
a = rng.normal(12, 1, 100000)
F = m * a
print(f'F = {np.mean(F):.1f} ± {np.std(F):.1f} kN')

# %% [group] NumPy: fits and calculus on data

# %% np.polyfit
# id: np-polyfit
# fn: a, b = np.polyfit(x, y, 1)
# for: Straight line (degree 1) or parabola (degree 2) through data. The quickest fit there is.
# words: regression linear fit polynomial line parabola hældning tendenslinje slope intercept
# note: The highest power comes first: slope, then intercept. curve_fit gives them in the order you wrote in f.
# note: np.polyfit(x, y, 1, cov=True) also gives the covariance matrix, for the uncertainties.
# see: np-polyval line-fit power-law
# expect: a = 1.98
import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
v = np.array([3.1, 4.9, 7.0, 9.1, 10.9])
a, v0 = np.polyfit(t, v, 1)
print('a =', round(a, 3), ' v0 =', round(v0, 3))

p, cov = np.polyfit(t, v, 1, cov=True)
print('uncertainties:', np.round(np.sqrt(np.diag(cov)), 3))

# %% np.polyval
# id: np-polyval
# fn: np.polyval([a, b], x)
# for: Put x into the polynomial you just fitted, to predict a value or draw the line.
# words: evaluate predict polynomial line value beregn
# see: np-polyfit residuals
# expect: 13.0
import numpy as np

p = np.polyfit([0, 1, 2, 3], [3.0, 5.0, 7.0, 9.0], 1)
print(round(np.polyval(p, 5), 3))

# %% np.roots
# id: np-roots
# fn: np.roots([a, b, c])
# for: Solve a·x² + b·x + c = 0, or a higher power, with numbers.
# words: quadratic second degree andengradsligning rødder polynomial solve nulpunkt
# note: The numbers go from the highest power down. Write 0 for a power that is missing.
# note: Answers with a j in them are complex: the equation has no real solution.
# see: sp-solve
# expect: 2.2
import numpy as np

# 0 = 2 + 10t - 4.91t^2: when does it land?
t = np.roots([-4.91, 10, 2])
print(np.round(t, 3))
print('lands at', round(t.max(), 3), 's')

# %% Residuals: is the model good?
# id: residuals
# fn: r = y - f(x, *param)
# for: Data minus fit. They should jump around 0. A curve or a slope in them means the formula is wrong.
# words: residual model check good fit afvigelse r2 goodness forklaringsgrad
# see: line-fit np-std cmp:exp-residuals code:experiments.py:plot_residuals
# expect: spread
import numpy as np

x = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
y = np.array([3.1, 4.9, 7.0, 9.1, 10.9])
p = np.polyfit(x, y, 1)
r = y - np.polyval(p, x)
print('residuals =', np.round(r, 2))
print('spread    =', round(np.std(r, ddof=2), 3))
print('R^2       =', round(1 - np.sum(r**2) / np.sum((y - np.mean(y))**2), 4))

# %% np.interp
# id: np-interp
# fn: np.interp(x_new, x, y)
# for: Read a value between two points of a table, on the straight line between them.
# words: interpolate between table steam aflæs mellem interpolation lookup
# note: x must go upwards. Outside the table it just gives the first or last value, with no warning.
# see: when-value np-nearest
# expect: 6.05
import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0])
v = np.array([3.0, 5.0, 7.1, 9.0])
print(round(np.interp(1.5, t, v), 3))

# %% A graph made of straight pieces
# id: np-piecewise-graph
# fn: np.interp(t, t_corners, v_corners)
# for: Type in only the corners of the graph from the exam paper, and get v at any time, the slope and the area.
# words: piecewise graph corners straight lines stykvis lineær graf knæk v(t)
# see: area-table np-interp sc-cumtrapz
# expect: x at t = 7: 66.0
import numpy as np
from scipy.integrate import trapezoid

tc = np.array([0.0, 4.0, 10.0])        # corners
vc = np.array([0.0, 12.0, 12.0])
t = np.linspace(0, 7, 7001)            # many points, up to the time asked for
v = np.interp(t, tc, vc)
print('v at t = 2:', np.interp(2, tc, vc))
print('slopes a =', np.diff(vc) / np.diff(tc))
print('x at t = 7:', round(trapezoid(v, t), 2) + 6)       # started at x = 6

# %% np.gradient
# id: np-gradient
# fn: np.gradient(y, x)
# for: Slope at every point of the data.
# words: derivative slope differentiate afledt hældning numerical
# note: y first, then x. Without x it assumes that the points are 1 apart.
# see: slope-table np-diff
# expect: [-0.2 -0.2  0.   0.2  0.2]
import numpy as np

t = np.linspace(0, 0.4, 5)                       # s
flux = np.array([0.0, 0.02, 0.04, 0.02, 0.0])    # Wb
print('emf =', np.round(-np.gradient(flux, t), 3) + 0.0, 'V')

# %% np.diff
# id: np-diff
# fn: np.diff(x)
# for: The change from each value to the next. np.diff(x)/np.diff(t) is the average speed in each interval.
# words: difference delta change forskel ændring interval average velocity
# note: The result has one value fewer than the list.
# see: np-gradient slope-table
# expect: [2. 6. 4.]
import numpy as np

x = np.array([0.0, 2.0, 8.0, 12.0])
print(np.diff(x))

# %% np.trapezoid
# id: np-trapezoid
# fn: np.trapezoid(y, x)
# for: Area under data, the same as SciPy's trapezoid.
# words: trapz integrate area areal integral numerical
# note: It is called np.trapz in NumPy before version 2, and np.trapezoid from version 2. SciPy's trapezoid works with both, so use that one if you are unsure.
# see: sc-trapezoid area-table err-attribute
# expect: 70.0
import numpy as np

print(np.trapezoid([10, 10, 0], [0, 4, 10]))

# %% [group] NumPy: vectors and matrices

# %% Length of a vector: np.linalg.norm
# id: np-norm
# fn: np.linalg.norm(a)
# for: The size of a vector: speed from vx and vy, or a distance between two points.
# words: magnitude length size længde størrelse pythagoras distance speed hypot unit vector enhedsvektor
# note: a/np.linalg.norm(a) is the unit vector, which only gives the direction.
# see: vectors
# expect: 5.0
import numpy as np

v = np.array([3.0, 4.0])
print(np.linalg.norm(v))
print('unit vector:', v / np.linalg.norm(v))
A, B = np.array([1.0, 2.0]), np.array([4.0, 6.0])
print('distance:', np.linalg.norm(B - A))

# %% np.dot
# id: np-dot
# fn: np.dot(a, b) or a @ b
# for: Dot product: work W = F·s, flux Φ = B·A, and angles between vectors.
# words: dot scalar product prikprodukt skalarprodukt work flux
# note: a*b multiplies one by one and gives an array. That is not the dot product.
# see: vectors np-cross
# expect: 26.0
import numpy as np

F = np.array([3.0, 4.0, 0.0])
s = np.array([2.0, 5.0, 1.0])
print(np.dot(F, s))

# %% np.cross
# id: np-cross
# fn: np.cross(a, b)
# for: Cross product: τ = r×F, L = r×p, F = q·v×B, F = I·L×B.
# words: cross vector product krydsprodukt torque kraftmoment angular momentum impulsmoment magnetic lorentz
# note: Give both vectors three numbers, with 0 for z when everything is in the plane.
# see: vectors sp-matrix
# expect: [ 0.  0. 10.]
import numpy as np

r = np.array([2.0, 0.0, 0.0])      # m
F = np.array([1.0, 5.0, 0.0])      # N
print('torque =', np.cross(r, F), 'N m  (+z: anticlockwise)')

# %% Field from several point charges
# id: point-charges
# fn: E = sum of k·q·r/|r|³ over the charges
# for: Add up vectors in a loop: E-field, gravity, or force from several sources.
# words: superposition loop electric field point charge coulomb elektrisk felt ladning punktladning gravitation sum vector
# see: np-norm cmp:efield code:electric.py
# expect: E = [
import numpy as np

k = 8.99e9
charges = [(2e-9, [0.0, 0.0]), (-2e-9, [0.10, 0.0])]     # (q, place)
P = np.array([0.05, 0.05])

E = np.zeros(2)
for q, place in charges:
    r = P - np.array(place)                 # from the charge to P
    E += k * q * r / np.linalg.norm(r)**3
print('E =', np.round(E), 'V/m, size', round(np.linalg.norm(E)), 'V/m')

# %% np.linalg.solve
# id: np-linalg-solve
# fn: np.linalg.solve(A, b)
# for: Several linear equations with numbers: circuits with Kirchhoff's laws, force balance, natural scales.
# words: linear equations system matrix ligningssystem kirchhoff circuit kredsløb unknowns lineær
# note: One row per equation, one column per unknown, and the right-hand sides in b.
# note: "Singular matrix" means two of the equations say the same thing.
# see: solve-system sp-linsolve dimensions
# expect: [1.2 0.8 0.4]
import numpy as np

# I1 = I2 + I3,  8 = 4*I1 + 4*I2,  0 = 4*I2 - 8*I3
A = np.array([[1, -1, -1],
              [4,  4,  0],
              [0,  4, -8]])
b = np.array([0, 8, 0])
print(np.round(np.linalg.solve(A, b), 3), 'A')

# %% np.diag
# id: np-diag
# fn: np.sqrt(np.diag(cov))
# for: The numbers on the diagonal of a matrix. After curve_fit this gives the uncertainty of each constant.
# words: diagonal covariance kovarians uncertainty curve_fit
# see: line-fit sc-curve-fit
# expect: [0.1 0.2]
import numpy as np

cov = np.array([[0.01, 0.003], [0.003, 0.04]])
print(np.sqrt(np.diag(cov)))

# %% [group] NumPy: files and printing

# %% Read a text or CSV file: np.genfromtxt
# id: np-genfromtxt
# fn: np.genfromtxt('data.csv', delimiter=',', skip_header=1)
# for: Get columns of numbers out of a file. The file must be in the same folder as your code.
# words: load file csv txt import data read indlæs fil loadtxt semicolon
# note: Danish files often use ; between columns and , as decimal: use delimiter=';', and decimal comma as in the second example.
# note: Lots of nan in the result means the wrong delimiter, or text in the column.
# note: Excel files need pandas: pd.read_excel('data.xlsx').
# see: np-table-index np-asarray py-files code:data_files.py:read_table
# expect: v = [3.1 4.9 7. ]
import io
import numpy as np

# io.StringIO plays the part of a file here. With a real file, write its name instead: 'data.csv'
file = io.StringIO('t,v\n0,3.1\n1,4.9\n2,7.0')
data = np.genfromtxt(file, delimiter=',', skip_header=1)
t, v = data[:, 0], data[:, 1]
print('v =', v)

danish = 't;v\n0,5;3,1\n1,5;4,9'          # with a real file: open('data.csv').read()
data = np.genfromtxt(io.StringIO(danish.replace(',', '.')), delimiter=';', skip_header=1)
print(data)

# %% Save to a file: np.savetxt
# id: np-savetxt
# fn: np.savetxt('out.csv', table, delimiter=',', header='t,v')
# for: Save your results as a file that Excel can open.
# words: write export save gem file csv fil
# see: np-column-stack
# expect: t,v
import io
import numpy as np

table = np.column_stack([[0.0, 1.0], [3.1, 4.9]])
out = io.StringIO()                        # a real file: 'out.csv'
np.savetxt(out, table, delimiter=',', header='t,v', comments='', fmt='%.3f')
print(out.getvalue())

# %% Print numbers nicely
# id: np-print
# fn: print(f'{x:.2f}'), print(f'{x:.3e}')
# for: Choose decimals, powers of ten or significant figures in the output.
# words: format f-string decimals scientific notation udskriv print tierpotens significant figures cifre set_printoptions
# note: .2f gives 2 decimals, .3e gives powers of ten, .3g gives 3 significant figures.
# note: Output such as np.float64(2.5) is just the number 2.5. Use print() or float() to get rid of it.
# see: np-round result-table
# expect: 2.71e+05
import numpy as np

x = 271234.567
print(f'{x:.2f}')
print(f'{x:.2e}')
print(f'{x:.3g}')
np.set_printoptions(precision=3, suppress=True)      # for all arrays from here on
print(np.array([0.000123456, 1.23456, 123.456]))
