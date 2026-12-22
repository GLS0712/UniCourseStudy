# The NumPy & SymPy guide, part 5: error messages and answers that look wrong.
# `# error` marks an example that is meant to fail; its error message is shown. The fixed code follows under `# --- fix`.
# part: When it goes wrong

# %% [group] Error messages and wrong answers

# %% NameError: name 'x' is not defined
# id: err-name
# for: Python doesn't know the name yet. Either the import line or the sp.symbols line is missing, or the cell with it hasn't been run.
# words: nameerror not defined import missing np fejl
# error: NameError
# see: sp-symbols
import sympy as sp
K = m * v**2 / 2
# --- fix
import sympy as sp
m, v = sp.symbols('m v')
K = m * v**2 / 2
print(K)

# %% TypeError: unsupported operand type(s) for ^
# id: err-caret
# for: ^ is not "to the power of" in Python. Use **.
# words: typeerror power caret hat potens fejl unsupported operand float int
# error: TypeError
# see: np-math
v = 3.0
print(v^2)
# --- fix
v = 3.0
print(v**2)

# %% Decimal comma: 1,5 becomes two numbers
# id: err-comma
# for: With a comma you get two numbers, (1, 5), and strange results or errors later. Use a point.
# words: comma komma decimal tuple dansk fejl typeerror can't multiply sequence
# error: TypeError
# see: np-asarray
m = 1,5
print(m * 9.82)
# --- fix
m = 1.5
print(m * 9.82)

# %% TypeError: loop of ufunc does not support argument 0 of type Symbol
# id: err-ufunc
# for: You used np.sin (or np.sqrt, np.exp ...) on a SymPy letter. Use sp.sin on letters and np.sin on numbers.
# words: typeerror ufunc symbol has no callable sin method numpy sympy mix fejl
# error: TypeError
# see: sp-functions sp-lambdify
import numpy as np
import sympy as sp
x = sp.symbols('x')
print(np.sin(x))
# --- fix
import sympy as sp
x = sp.symbols('x')
print(sp.sin(x))

# %% TypeError: Cannot convert expression to float
# id: err-float
# for: There is still a letter in the formula. Put a number in for every letter first.
# words: typeerror convert expression float letters left fejl bogstav
# error: TypeError
# see: sp-subs sp-evalf
import sympy as sp
m, v = sp.symbols('m v')
K = m * v**2 / 2
print(float(K.subs(v, 3)))
# --- fix
import sympy as sp
m, v = sp.symbols('m v')
K = m * v**2 / 2
print((K.subs(v, 3)).free_symbols, 'is still missing')
print(float(K.subs({v: 3, m: 2})))

# %% ValueError: operands could not be broadcast together
# id: err-shape
# for: The two arrays don't have the same number of values. Check with np.size. Often one number was left out when typing, or np.diff made the list one shorter.
# words: valueerror broadcast shape shapes length different længde forskellig fejl
# error: ValueError
# see: np-size np-diff
import numpy as np
t = np.array([0, 1, 2, 3])
v = np.array([3.1, 4.9, 7.0])
print(v * t)
# --- fix
import numpy as np
t = np.array([0, 1, 2, 3])
v = np.array([3.1, 4.9, 7.0])
print(np.size(t), np.size(v))
print(v * t[:3])

# %% ValueError: The truth value of an array is ambiguous
# id: err-truth
# for: "if" needs one True or False, and an array gives many. Use np.where or a condition in square brackets, and & instead of "and".
# words: valueerror truth value array ambiguous if any all fejl
# error: ValueError
# see: np-where np-mask
import numpy as np
x = np.array([1, 5, 9])
if x > 3:
    print(x)
# --- fix
import numpy as np
x = np.array([1, 5, 9])
print(x[x > 3])
print(np.where(x > 3, x, 0))

# %% IndexError: index 3 is out of bounds
# id: err-index
# for: Counting starts at 0, so a list of 3 numbers has the places 0, 1 and 2. The last one is always x[-1]. After sp.solve it means that the list is shorter than you think.
# words: indexerror out of bounds range list index fejl
# error: IndexError
# see: np-index sp-solve
import numpy as np
x = np.array([2.1, 2.3, 2.2])
print(x[3])
# --- fix
import numpy as np
x = np.array([2.1, 2.3, 2.2])
print(x[2], x[-1])

# %% AttributeError: module 'numpy' has no attribute 'ln'
# id: err-attribute
# for: That name doesn't exist in NumPy. The natural logarithm is np.log. In other cases it is a spelling mistake, or the name is different in your version, like np.trapz and np.trapezoid.
# words: attributeerror no attribute module numpy ln trapz version fejl
# error: AttributeError
# see: np-log np-trapezoid
import numpy as np
print(np.ln(2))
# --- fix
import numpy as np
print(np.log(2))

# %% The answer is nan or inf
# id: err-nan
# for: nan means "not a number": the square root or logarithm of something negative, arcsin of more than 1, or an empty cell in the data. inf means that you divided by 0.
# words: nan inf runtimewarning invalid value divide by zero not a number empty cell ikke et tal nanmean
# note: np.nanmean and np.nanstd skip empty values. x[~np.isnan(x)] removes them.
# see: np-log np-arctan2 np-mask
# expect: without empty values: 2.2
import numpy as np

x = np.array([2.1, np.nan, 2.3])
print('mean:', np.mean(x))
print('without empty values:', round(np.nanmean(x), 2))
print('cleaned:', x[~np.isnan(x)])

# %% sp.solve gives an empty list []
# id: err-empty
# for: SymPy found no solution that fits. Usually the answer is negative and the letter was declared positive=True.
# words: empty list no solution tom liste ingen løsning positive fejl
# see: sp-solve sp-symbols
# expect: without positive: [-20]
import sympy as sp

a = sp.symbols('a', positive=True)
print('with positive:', sp.solve(sp.Eq(0, 20 + a), a))

a = sp.symbols('a')
print('without positive:', sp.solve(sp.Eq(0, 20 + a), a))      # braking: a is negative

# %% The number is wildly wrong
# id: err-units
# for: No error, but the answer can't be right. Check these: degrees in np.sin, km/h, grams, cm, litres, °C in a gas law, and 1/2*m where you meant 1/(2*m).
# words: wrong answer units degrees celsius kelvin km/h forkert svar enheder too big too small brackets parentes
# see: np-sin np-radians np-math
# expect: right:
import numpy as np

print('wrong: sin(30) =', round(np.sin(30), 3), '   right:', round(np.sin(np.radians(30)), 3))
print('90 km/h =', 90 / 3.6, 'm/s')
print('20 °C =', 20 + 273.15, 'K')
print('5 L =', 5e-3, 'm^3,  3 cm^2 =', 3e-4, 'm^2,  250 g =', 0.250, 'kg')
