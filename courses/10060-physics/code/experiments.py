"""
Experiments and data analysis: fitting, residuals, power laws, natural scales and dimensional analysis
(compendium chapter "Experiments and scales", spring lecture 4; Data analysis, Experiments, Graphs and
Numpy notebooks).

Covers:
  - straight-line regression y = A + Bx from the sum formulas, and with scipy's curve_fit
  - fits with individual y-uncertainties (sigma, absolute_sigma) and with x- and y-uncertainties
  - polynomial A + Bx + Cx^2, any model with curve_fit, residual standard deviation (ddof = #parameters)
  - power law from a log-log fit, exponential from ln y
  - plots: data with error bars + fit, residuals
  - reading data columns from a CSV file (pandas)
  - natural scales: dimension of a combination, checking candidate scales, the dimension matrix solver,
    dimensionless groups, and the dimensionless-variables experiment (pi_1 = A + B pi_2)

Dimensions are written as (M, L, T) exponents, e.g. a force is (1, 1, -2).
"""
from constants import *
import io
import numpy as np
import sympy as sp
import matplotlib.pyplot as plt
from scipy.optimize import curve_fit
from uncertainties import ufloat


# %% Straight-line fit from the formulas (least squares by hand)   [compendium: exp-regression]
def linear_regression_formulas(x, y):
    """Least-squares line y = A + Bx from the sum formulas, with uncertainties (equal dy, no dx).

    Formula: Delta = N*sum(x^2) - (sum x)^2
             A = (sum(x^2)*sum(y) - sum(x)*sum(xy)) / Delta,  B = (N*sum(xy) - sum(x)*sum(y)) / Delta
             dy = sqrt(sum((y - A - Bx)^2)/(N-2)),  dA = dy*sqrt(sum(x^2)/Delta),  dB = dy*sqrt(N/Delta)
    x, y  data (lists or arrays)
    Returns dict with A, B, dA, dB, dy (also prints the sums).
    Example: linear_regression_formulas([0, 1, 2, 3], [1.1, 2.9, 5.2, 6.8])   # -> A = 1.09 ± 0.17, B = 1.94 ± 0.09
    """
    x = np.array(x, dtype=float)
    y = np.array(y, dtype=float)
    N = np.size(x)
    Sx, Sy, Sxx, Sxy = np.sum(x), np.sum(y), np.sum(x**2), np.sum(x * y)
    Delta = N * Sxx - Sx**2
    A = (Sxx * Sy - Sx * Sxy) / Delta
    B = (N * Sxy - Sx * Sy) / Delta
    dy = np.sqrt(np.sum((y - A - B * x)**2) / (N - 2))   # N-2: two parameters from the data
    dA = dy * np.sqrt(Sxx / Delta)
    dB = dy * np.sqrt(N / Delta)
    print(f'N = {N}, sum x = {Sx:.4g}, sum x^2 = {Sxx:.4g}, sum y = {Sy:.4g}, sum xy = {Sxy:.4g}, Delta = {Delta:.4g}')
    print(f'A = {A:.4g} ± {dA:.2g},  B = {B:.4g} ± {dB:.2g},  dy = {dy:.2g}')
    return {'A': A, 'B': B, 'dA': dA, 'dB': dB, 'dy': dy}


# %% Fitting with curve_fit   [compendium: exp-regression, exp-residuals]
def line_model(x, A, B):
    """The straight-line model used by the fit functions.

    Formula: y = A + B*x
    x  independent variable
    A  intercept
    B  slope
    Returns y.
    Example: line_model(2.0, 1.0, 3.0)   # -> 7.0
    """
    return A + B * x


def fit_line(x, y, dy=None):
    """Fit y = A + Bx with curve_fit; returns A and B as ufloats (Data analysis notebook).

    Formula: least squares; with dy given: weighted by 1/dy^2 (sigma=dy, absolute_sigma=True)
    x, y  data arrays
    dy    None (uncertainty estimated from the scatter) or the y-uncertainties (number or array)
    Returns (A, B) as ufloats.
    Example: fit_line([0, 1, 2, 3], [1.1, 2.9, 5.2, 6.8])   # -> (1.09+/-0.17, 1.94+/-0.09)
    """
    x = np.array(x, dtype=float)
    y = np.array(y, dtype=float)
    if dy is None:
        param, cov = curve_fit(line_model, x, y)
    else:
        dy = dy * np.ones(np.size(y))   # a single number becomes an array
        param, cov = curve_fit(line_model, x, y, sigma=dy, absolute_sigma=True)
    errors = np.sqrt(np.diag(cov))
    A = ufloat(param[0], errors[0])
    B = ufloat(param[1], errors[1])
    return A, B


def fit_line_xy_errors(x, y, dx, dy, iterations=3):
    """Fit y = A + Bx when both x and y have uncertainties (iterate the modified dy).

    Formula: dy_modified = sqrt(dy^2 + B^2 dx^2), refit with sigma = dy_modified, repeat
    x, y        data arrays
    dx, dy      their uncertainties (numbers or arrays)
    iterations  number of refits (3 is plenty)
    Returns (A, B) as ufloats.
    Example: fit_line_xy_errors([0, 1, 2, 3], [1.1, 2.9, 5.2, 6.8], 0.05, 0.2)   # -> (1.1+/-0.2, 1.94+/-0.10)
    """
    x = np.array(x, dtype=float)
    y = np.array(y, dtype=float)
    dx = dx * np.ones(np.size(x))
    dy_original = dy * np.ones(np.size(y))
    A, B = fit_line(x, y)                                     # first guess for B without weights
    for i in range(iterations):
        dy_modified = np.sqrt(dy_original**2 + B.n**2 * dx**2)  # x-error moved into y
        A, B = fit_line(x, y, dy_modified)
    return A, B


def fit_curve(model, x, y, p0=None, dy=None):
    """Fit any model y = model(x, *params) with curve_fit; returns the parameters as ufloats.

    Formula: least squares (weighted by 1/dy^2 if dy is given)
    model  python function f(x, A, B, ...) returning y
    x, y   data arrays
    p0     start guess list [A0, B0, ...] (needed for non-linear models such as A*x**B)
    dy     None or the y-uncertainties
    Returns a list of ufloats, one per parameter.
    Example: fit_curve(lambda x, A, B: A * x**B, [1, 2, 3, 4], [2.0, 2.83, 3.46, 4.0], p0=[1, 1])   # -> [2.0+/-0.0, 0.5+/-0.0]
    """
    x = np.array(x, dtype=float)
    y = np.array(y, dtype=float)
    if dy is None:
        param, cov = curve_fit(model, x, y, p0=p0)
    else:
        param, cov = curve_fit(model, x, y, p0=p0, sigma=dy * np.ones(np.size(y)), absolute_sigma=True)
    errors = np.sqrt(np.diag(cov))
    return [ufloat(p, dp) for p, dp in zip(param, errors)]


def fit_polynomial2(x, y):
    """Fit y = A + Bx + Cx^2 (e.g. position x = x0 + v0 t + a t^2/2, so a = 2C).

    Formula: least squares with model A + B*x + C*x^2
    x, y  data arrays
    Returns (A, B, C) as ufloats.
    Example: fit_polynomial2([0, 1, 2, 3, 4], [0.5, 2.25, 5.5, 10.25, 16.5])   # -> (0.5, 1.0, 0.75)
    """
    def model(x, A, B, C):
        return A + B * x + C * x**2
    A, B, C = fit_curve(model, x, y)
    return A, B, C


def residual_std(y, y_model, n_params):
    """Uncertainty of the y-values from the scatter around a fit (residual standard deviation).

    Formula: dy = sqrt( sum (y_i - f(x_i))^2 / (N - n_params) )   (np.std with ddof = n_params)
    y         measured values
    y_model   model values f(x_i) at the same points
    n_params  number of fitted parameters (2 for a line, 3 for A + Bx + Cx^2)
    Returns dy.
    Example: residual_std(np.array([1.1, 2.9, 5.2, 6.8]), 1.09 + 1.94 * np.arange(4), 2)   # -> 0.20
    """
    residuals = np.array(y, dtype=float) - np.array(y_model, dtype=float)
    return np.std(residuals, ddof=n_params)


# %% Power laws and exponentials: fit in logarithms   [compendium: exp-powerlaw]
def fit_power_law(x, y):
    """Exponent of a power law y = C x^alpha from a straight-line fit in (ln x, ln y).

    Formula: ln y = alpha * ln x + ln C   (slope = exponent)
    x, y  data arrays (positive)
    Returns (alpha, C) as ufloats; also prints slope and intercept.
    Example: fit_power_law([1.2, 1.5, 2.2, 2.4, 3.4], [2.56, 2.29, 1.89, 1.81, 1.52])   # -> alpha = -0.501
    """
    ln_x = np.log(np.array(x, dtype=float))
    ln_y = np.log(np.array(y, dtype=float))
    lnC, alpha = fit_line(ln_x, ln_y)          # intercept ln C, slope alpha
    C = ufloat(np.exp(lnC.n), np.exp(lnC.n) * lnC.s)
    print(f'slope (exponent) alpha = {alpha.n:.3f} ± {alpha.s:.2g}, intercept ln C = {lnC.n:.3f}, C = {C.n:.3f}')
    return alpha, C


def fit_exponential(x, y):
    """Fit y = A e^(Bx) as a straight line in (x, ln y).

    Formula: ln y = ln A + B x
    x, y  data arrays (y positive)
    Returns (A, B) as ufloats.
    Example: fit_exponential([0, 1, 2, 3], [2.0, 2.443, 2.984, 3.644])   # -> (2.0, 0.2)
    """
    lnA, B = fit_line(x, np.log(np.array(y, dtype=float)))
    A = ufloat(np.exp(lnA.n), np.exp(lnA.n) * lnA.s)
    return A, B


def g_from_fall_time_fit(A):
    """g from the coefficient of a fit T = A h^B to fall times (B should be 0.5).

    Formula: h = g T^2 / 2  ->  T = sqrt(2/g) sqrt(h), so A = sqrt(2/g) and g = 2 / A^2
    A  fitted coefficient (s/m^0.5), float or ufloat
    Returns g (m/s^2).
    Example: g_from_fall_time_fit(0.4513)   # -> 9.82 m/s^2
    """
    return 2 / A**2


# %% Plots: data with error bars, fit and residuals
def plot_data_with_fit(x, y, model, params, dy=None, dx=None, xlabel='x', ylabel='y'):
    """Plot data (with error bars if given) and the fitted model curve (Graphs notebook style).

    Formula: curve y = model(x, *params)
    x, y     data
    model    fitted function f(x, A, B, ...)
    params   the fitted parameters (floats or ufloats)
    dy, dx   uncertainties for the error bars (None to leave out)
    xlabel, ylabel  axis labels with units, e.g. '$t$ (s)'
    Returns None (shows the plot).
    Example: plot_data_with_fit([0, 1, 2, 3], [1.1, 2.9, 5.2, 6.8], line_model, [1.09, 1.94], dy=0.2)   # -> None (plot)
    """
    values = [getattr(p, 'nominal_value', p) for p in params]   # ufloat -> its value
    x = np.array(x, dtype=float)
    x_values = np.linspace(np.min(x), np.max(x), 200)
    plt.figure()
    plt.errorbar(x, y, xerr=dx, yerr=dy, fmt='o', capsize=4, label='data')
    plt.plot(x_values, model(x_values, *values), 'r--', label='fit')
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)
    plt.grid()
    plt.legend()
    plt.show()


def plot_residuals(x, y, model, params, dy=None, xlabel='x'):
    """Plot the residuals y - f(x). Random scatter around 0 = good model; a pattern = wrong model.

    Formula: residual_i = y_i - model(x_i, *params)
    x, y     data
    model    fitted function f(x, A, B, ...)
    params   fitted parameters (floats or ufloats)
    dy       error bars on the residuals (optional)
    xlabel   axis label
    Returns the residuals array (and shows the plot).
    Example: plot_residuals([0, 1, 2, 3], [1.1, 2.9, 5.2, 6.8], line_model, [1.09, 1.94])   # -> [0.01, -0.13, 0.23, -0.11]
    """
    values = [getattr(p, 'nominal_value', p) for p in params]
    x = np.array(x, dtype=float)
    residuals = np.array(y, dtype=float) - model(x, *values)
    plt.figure()
    plt.errorbar(x, residuals, yerr=dy, fmt='o', capsize=4)
    plt.axhline(0, color='k', linestyle='--')
    plt.xlabel(xlabel)
    plt.ylabel('residual')
    plt.grid()
    plt.show()
    return residuals


# %% Reading data from a file
def read_csv_columns(filename, columns):
    r"""Read some columns of a CSV file (e.g. from a data logger) into numpy arrays with pandas.

    Formula: pd.read_csv(filename, usecols=columns); one array per column (in file order)
    filename  path to the .csv file (use pd.read_excel for .xlsx), or a text buffer io.StringIO(...)
    columns   list of column numbers (0 = first) or names, e.g. [3, 5]
    Returns a list of numpy arrays, e.g. t, T = read_csv_columns('data.csv', [3, 5]).
    Example: read_csv_columns(io.StringIO('t,v\n0.0,3.00\n0.1,3.02\n'), [0, 1])   # -> [array([0., 0.1]), array([3., 3.02])]
    """
    import pandas as pd                      # imported here so the module also loads without pandas
    df = pd.read_csv(filename, usecols=columns)
    print(df.head())
    return [df.iloc[:, i].to_numpy() for i in range(df.shape[1])]


# %% Natural scales and dimensional analysis   [compendium: exp-scales, exp-dim-matrix]
# Dimensions as (M, L, T) exponents. Add your own: e.g. 'pressure': (1, -1, -2).
DIMENSIONS_MLT = {
    'mass': (1, 0, 0), 'length': (0, 1, 0), 'time': (0, 0, 1),
    'speed': (0, 1, -1), 'acceleration': (0, 1, -2), 'force': (1, 1, -2),
    'energy': (1, 2, -2), 'power': (1, 2, -3), 'momentum': (1, 1, -1),
    'pressure': (1, -1, -2), 'density': (1, -3, 0), 'frequency': (0, 0, -1),
    'spring_constant': (1, 0, -2),          # k in F = -kx, N/m
    'linear_drag': (1, 0, -1),               # k in F = kv, kg/s
    'quadratic_drag': (1, -1, 0),            # D in F = Dv^2, kg/m
    'area': (0, 2, 0), 'volume': (0, 3, 0), 'dimensionless': (0, 0, 0),
}


def dimension_name(dims):
    """Name of a dimension given as (M, L, T) exponents, e.g. (0, 1, 0) -> 'length'.

    Formula: lookup in DIMENSIONS_MLT, else written as M^a L^b T^c
    dims  tuple of exponents (M, L, T)
    Returns a string.
    Example: dimension_name((0, 1, -2))   # -> 'acceleration'
    """
    dims = tuple(sp.nsimplify(d) for d in dims)
    for name, value in DIMENSIONS_MLT.items():
        if tuple(value) == dims:
            return name
    return f'M^{dims[0]} L^{dims[1]} T^{dims[2]}'


def dimension_of_expression(expr, quantities):
    """(M, L, T) exponents of a combination such as 'v**2/g' or 'sqrt(m*L/F)'.

    Formula: replace every quantity by M^a L^b T^c and collect the exponents
    expr        the combination as a string (sympy syntax: ** for powers, sqrt(...))
    quantities  dict {name: (M, L, T)} or {name: 'speed'} (a key of DIMENSIONS_MLT)
    Returns a tuple (M, L, T) of exponents (sympy numbers, may be fractions).
    Example: dimension_of_expression('v**2/g', {'v': 'speed', 'g': 'acceleration'})   # -> (0, 1, 0) (a length)
    """
    Mb, Lb, Tb = sp.symbols('M_dim L_dim T_dim', positive=True)
    symbols = {name: sp.Symbol(name, positive=True) for name in quantities}
    f = sp.sympify(expr, locals=symbols)
    subs = {}
    for name, dims in quantities.items():
        if isinstance(dims, str):
            dims = DIMENSIONS_MLT[dims]
        subs[symbols[name]] = Mb**dims[0] * Lb**dims[1] * Tb**dims[2]
    log_f = sp.expand_log(sp.log(f.subs(subs)), force=True)   # = a log M + b log L + c log T + const
    return tuple(sp.nsimplify(log_f.coeff(sp.log(base))) for base in (Mb, Lb, Tb))


def check_natural_scales(candidates, quantities, wanted=('length', 'time')):
    """Check candidate natural scales: prints each one's dimension and whether it is a wanted scale.

    Formula: dimension of each candidate from dimension_of_expression
    candidates  list of strings, e.g. ['v', 'L', 'v*L', 'v**2/g', 'L/g', 'L/v', 'v/L', 'sqrt(m*L/F)']
    quantities  dict {name: (M, L, T) or dimension name}
    wanted      tuple of dimension names that count as a scale
    Returns dict {candidate: dimension name}.
    Example: check_natural_scales(['v/g', 'v**2/g', 'g/v'], {'v': 'speed', 'g': 'acceleration'})   # -> {'v/g': 'time', 'v**2/g': 'length', 'g/v': 'frequency'}
    """
    result = {}
    for candidate in candidates:
        dims = dimension_of_expression(candidate, quantities)
        name = dimension_name(dims)
        mark = '  <-- natural ' + name + ' scale' if name in wanted else ''
        print(f'{candidate:>14}: M^{dims[0]} L^{dims[1]} T^{dims[2]}  ({name}){mark}')
        result[candidate] = name
    return result


def natural_scales_solver(quantities, target, n_show=3):
    """Dimension matrix method: all products q1^a q2^b ... with a given dimension (e.g. a time scale).

    Formula: dimension matrix D (rows M, L, T; one column per quantity), solve D * p = target
             for the exponent vector p; lists the n_show simplest solutions
    quantities   dict {name: (M, L, T) or dimension name}, e.g. {'m': 'mass', 'g': 'acceleration', ...}
    target       wanted dimension, (M, L, T) or a name: 'mass', 'length', 'time', 'dimensionless'
    n_show       how many scales to list (simplest first)
    Returns a list of sympy expressions (the scales); also prints the matrix and general solution.
    Example: natural_scales_solver({'m': 'mass', 'g': 'acceleration', 'h': 'length', 'k': 'linear_drag'}, 'time')   # -> [m/k, h*k/(g*m), g*m**3/(h*k**3)]
    """
    if isinstance(target, str):
        target = DIMENSIONS_MLT[target]
    names = list(quantities)
    columns = []
    for name in names:
        dims = quantities[name]
        columns.append(DIMENSIONS_MLT[dims] if isinstance(dims, str) else dims)
    D = sp.Matrix(columns).T                  # 3 x n: rows M, L, T
    p = sp.symbols('p_' + ' p_'.join(names))  # one exponent per quantity
    p = p if isinstance(p, tuple) else (p,)
    solution = list(sp.linsolve((D, sp.Matrix(target)), p))
    print('dimension matrix (rows M, L, T; columns', names, '):')
    print(np.array(D.tolist()))
    if not solution:
        print('no combination has this dimension')
        return []
    general = solution[0]
    free = sorted(set().union(*[sp.sympify(e).free_symbols for e in general]), key=str)
    print('general solution for the exponents:', dict(zip(names, general)), ' free:', free)

    # search simple exponents (whole and half numbers from -3 to 3) that solve D * p = target,
    # and list the simplest ones: whole-number exponents first, then smallest sum of |exponents|
    import itertools
    step = 0.5 if len(names) <= 5 else 1.0
    grid = np.arange(-3, 3 + step, step)
    D_num = np.array(D.tolist(), dtype=float)
    solutions = []
    for exponents in itertools.product(grid, repeat=len(names)):
        if np.allclose(D_num @ np.array(exponents), target):
            n_halves = sum(1 for a in exponents if a != int(a))
            solutions.append((n_halves, sum(abs(a) for a in exponents), exponents))
    solutions.sort(key=lambda item: (item[0], item[1]))
    scales = []
    q_symbols = [sp.Symbol(name, positive=True) for name in names]
    for n_halves, size, exponents in solutions[:n_show]:
        scale = sp.Mul(*[q**sp.nsimplify(a) for q, a in zip(q_symbols, exponents)])
        if scale != 1:
            scales.append(scale)
    print(f'scales with dimension {dimension_name(target)}:', scales)
    return scales


def dimensionless_groups(quantities):
    """Independent dimensionless groups of a set of quantities (null space of the dimension matrix).

    Formula: D * p = 0;  number of groups = number of quantities - rank(D)
    quantities  dict {name: (M, L, T) or dimension name}, include the output variable too
    Returns a list of sympy expressions (one per group).
    Example: dimensionless_groups({'t': 'time', 'm': 'mass', 'g': 'acceleration', 'h': 'length', 'k': 'linear_drag'})   # -> 2 groups, e.g. t*k/m and g*m**2/(h*k**2)
    """
    names = list(quantities)
    columns = [DIMENSIONS_MLT[d] if isinstance(d, str) else d for d in quantities.values()]
    D = sp.Matrix(columns).T
    groups = []
    for vector in D.nullspace():
        # scale to whole-number exponents
        denominators = [sp.fraction(sp.nsimplify(v))[1] for v in vector]
        vector = vector * sp.ilcm(*denominators)
        groups.append(sp.Mul(*[sp.Symbol(n, positive=True)**a for n, a in zip(names, vector)]))
    print(f'{len(names)} quantities - rank {D.rank()} = {len(groups)} dimensionless groups:', groups)
    return groups


# %% Worked example: the dimensionless-variables experiment (Experiments notebook)   [compendium: exp-kin-example, exp-types]
def dimensionless_fall_experiment(seed=523572346764, plot=False):
    """Experiments notebook: discover y = h - g t^2/2 from noisy data via pi_1 = y/h and pi_2 = g t^2/h.

    Formula: model y = f(h, g, t); scales lambda = h, tau = t  ->  pi_1 = y/h = A + B * pi_2, pi_2 = g t^2/h
             expect A = 1, B = -1/2  (so y = h - g t^2/2)
    seed  random seed (the notebook's seed by default)
    plot  True to show data and fit
    Returns (A, B) as ufloats.
    Example: dimensionless_fall_experiment()   # -> A ≈ 1.0, B ≈ -0.50
    """
    rng = np.random.default_rng(seed)
    t = rng.uniform(low=0.2, high=0.8, size=10)            # random times 0.2 - 0.8 s
    h = rng.uniform(low=2.0, high=5.0, size=np.size(t))    # random start heights 2 - 5 m
    y = h - 1 / 2 * g * t**2 + rng.normal(loc=0.0, scale=0.05, size=np.size(t))  # "measured" heights
    pi_2 = g * t**2 / h       # dimensionless variables
    pi_1 = y / h
    A, B = fit_line(pi_2, pi_1)
    print(f'A = {A},  B = {B}')
    print(f'standard score A vs 1: {abs(A.n - 1) / A.s:.2f},  B vs -1/2: {abs(B.n + 0.5) / B.s:.2f}')
    if plot:
        plot_data_with_fit(pi_2, pi_1, line_model, [A, B], xlabel=r'$\pi_2$', ylabel=r'$\pi_1$')
    return A, B


def dimensionless_kinematics_experiment(seed=2024, plot=False):
    """Lecture 4: find v2^2 = v1^2 + 2ax from simulated data with pi_1 = v2/v1 and pi_2 = a x / v1^2.

    Formula: first try pi_1 = A + B pi_2 (residuals show a curve: wrong model),
             then pi_1 = sqrt(A + B pi_2): expect A = 1, B = 2
    seed  random seed for the simulated data
    plot  True to show the residuals of the straight-line model
    Returns (A, B) of the square-root model as ufloats.
    Example: dimensionless_kinematics_experiment()   # -> A ≈ 1.0, B ≈ 2.0
    """
    rng = np.random.default_rng(seed)
    v1 = rng.uniform(1.0, 5.0, size=20)        # start speed (m/s)
    a = rng.uniform(0.5, 3.0, size=20)         # acceleration (m/s^2)
    x = rng.uniform(0.5, 5.0, size=20)         # distance (m)
    v2 = np.sqrt(v1**2 + 2 * a * x) * (1 + 0.005 * rng.normal(size=20))   # "measured" end speed
    pi_1 = v2 / v1
    pi_2 = a * x / v1**2
    A_line, B_line = fit_line(pi_2, pi_1)
    print(f'straight line: A = {A_line}, B = {B_line}  (look at the residuals: systematic curve)')
    if plot:
        plot_residuals(pi_2, pi_1, line_model, [A_line, B_line], xlabel=r'$\pi_2$')
    A, B = fit_curve(lambda p2, A, B: np.sqrt(A + B * p2), pi_2, pi_1, p0=[1, 1])
    print(f'square-root model: A = {A}, B = {B};  scores vs 1 and 2: '
          f'{abs(A.n - 1) / A.s:.1f}, {abs(B.n - 2) / B.s:.1f}')
    return A, B


if __name__ == "__main__":
    print('--- Lecture 4: four-point straight-line fit by hand, x = 0..3, y = 1.1, 2.9, 5.2, 6.8 ---')
    x4 = np.array([0, 1, 2, 3])
    y4 = np.array([1.1, 2.9, 5.2, 6.8])
    r = linear_regression_formulas(x4, y4)
    print('   (compendium: y = (1.09 ± 0.17) + (1.94 ± 0.09) x, dy = 0.20)')
    A, B = fit_line(x4, y4)
    print(f'curve_fit: A = {A:.2u}, B = {B:.1u}')
    print(f'residual dy (ddof=2) = {residual_std(y4, line_model(x4, A.n, B.n), 2):.2f}')

    print('\n--- Data analysis notebook: v = v0 + a t with noise, then individual y-uncertainties ---')
    rng = np.random.default_rng(5987495749)
    t = np.linspace(0, 2, 20)
    v = 3.0 + 0.20 * t + 0.02 * rng.normal(size=np.size(t))
    A, B = fit_line(t, v)
    print(f'v0 = {A}, a = {B}   (true 3.0 and 0.20), dv = {residual_std(v, line_model(t, A.n, B.n), 2):.4f}')
    rng = np.random.default_rng(46286846238)
    dv = 0.02 + 0.005 * rng.normal(size=np.size(t))
    A, B = fit_line(t, v, dv)
    print(f'with sigma=dv, absolute_sigma=True: v0 = {A}, a = {B}')
    rng = np.random.default_rng(123747463)
    dt = 0.05 + 0.02 * rng.normal(size=np.size(t))
    A, B = fit_line_xy_errors(t, v, dt, dv)
    print(f'with x- and y-uncertainties: v0 = {A}, a = {B}')

    print('\n--- Data analysis notebook: x = x0 + v0 t + a t^2/2, fit A + Bt + Ct^2 ---')
    rng = np.random.default_rng(1)
    t = np.linspace(0, 5, 20)
    xpos = 0.5 + 1.0 * t + 0.5 * 1.50 * t**2 + rng.normal(scale=0.5, size=np.size(t))
    A, B, C = fit_polynomial2(t, xpos)
    print(f'x0 = {A}, v0 = {B}, a = 2C = {2 * C}   (true 0.5, 1.0, 1.50)')
    print(f'dx (ddof=3) = {residual_std(xpos, A.n + B.n * t + C.n * t**2, 3):.2f}   (true noise 0.5)')

    print('\n--- Exam June 2025, Q3: exponent of T ∝ k^alpha ---')
    alpha, Cpow = fit_power_law([1.2, 1.5, 2.2, 2.4, 3.4], [2.56, 2.29, 1.89, 1.81, 1.52])
    print(f'alpha = {alpha.n:.2f}   (compendium: slope -0.501, intercept 1.031 -> alpha = -0.50, answer E)')
    print('np.polyfit check:', np.round(np.polyfit(np.log([1.2, 1.5, 2.2, 2.4, 3.4]),
                                                    np.log([2.56, 2.29, 1.89, 1.81, 1.52]), 1), 3))

    print('\n--- Data analysis notebook: exponential y = 2.0 e^(0.2 x) via ln y ---')
    xe = np.linspace(0, 10, 11)
    A, B = fit_exponential(xe, 2.0 * np.exp(0.2 * xe))
    print(f'A = {A.n:.3f}, B = {B.n:.3f}   (true 2.0 and 0.2)')

    print('\n--- Lecture 4: g from fall times, fit T = A h^B (data without air resistance) ---')
    h = np.linspace(1, 20, 12)
    T = np.sqrt(2 * h / 9.82)
    A, B = fit_curve(lambda h, A, B: A * h**B, h, T, p0=[0.5, 0.5])
    print(f'A = {A.n:.4f}, B = {B.n:.3f}, g = 2/A^2 = {g_from_fall_time_fit(A.n):.2f} m/s^2'
          '   (compendium: A = 0.4513, B = 0.500, g = 9.82)')

    print('\n--- Exam summer 2024, Q6: natural scales for a = f(m, v, L, g, F) ---')
    quantities = {'m': 'mass', 'v': 'speed', 'L': 'length', 'g': 'acceleration', 'F': 'force'}
    check_natural_scales(['v', 'L', 'v*L', 'v**2/g', 'L/g', 'L/v', 'v/L', 'sqrt(m*L/F)'], quantities)
    print('   (compendium: B L, D v^2/g, F L/v, H sqrt(mL/F))')

    print('\n--- Exam December 2024, Q3: natural scales from v and g ---')
    check_natural_scales(['1/(v*g)', 'g/v', 'g**2/v', 'v/g', 'g*v', 'v*g**2', 'g*v**2', 'v**2/g'],
                         {'v': 'speed', 'g': 'acceleration'})
    print('   (compendium: D v/g (time) and H v^2/g (length))')

    print('\n--- Lecture 4: pendulum T = f(m, g, l, A): the natural time scale ---')
    natural_scales_solver({'g': 'acceleration', 'l': 'length'}, 'time')
    print('   (compendium: tau = sqrt(l/g))')

    print('\n--- Lecture 4: dimension matrix for the fall with linear air resistance, t = f(m, g, h, k) ---')
    fall = {'m': 'mass', 'g': 'acceleration', 'h': 'length', 'k': 'linear_drag'}
    for target in ('mass', 'length', 'time'):
        natural_scales_solver(fall, target)
    print('   (compendium: mu = m, hk^2/(mg), m^3 g/(hk^2); lambda = h, m^2 g/k^2, h^2k^2/(m^2 g);'
          ' tau = m/k, hk/(mg), m^3 g/(hk^3))')
    dimensionless_groups({'t': 'time', **fall})
    print('   (compendium: tk/m and m^2 g/(hk^2), 5 - 3 = 2 groups; h/(g t^2) times (tk/m)^2 is m^2 g/(hk^2) inverted,')
    print('    so any two independent groups describe the same law)')

    print('\n--- Experiments notebook: pi_1 = y/h against pi_2 = g t^2/h ---')
    dimensionless_fall_experiment()
    print('   (expected A = 1, B = -1/2  ->  y = h - g t^2/2)')

    print('\n--- Lecture 4: kinematics from data, pi_1 = v2/v1, pi_2 = a x / v1^2 (simulated data) ---')
    dimensionless_kinematics_experiment()
    print('   (compendium with lecture data: A = 1.009 ± 0.009, B = 2.009 ± 0.028  ->  v2^2 = v1^2 + 2ax)')
