"""
Uncertainty: writing, rounding and propagating uncertainties (compendium chapter "Uncertainty",
spring lecture 3, and the standard score from lecture 4).

Covers:
  - ufloat basics (the python package `uncertainties`, as in the Uncertainties notebook)
  - the course rounding rule (1 significant digit, 2 if it starts with 1, 2 or 3) and x ± dx
  - sums/differences and products/quotients/powers, independent and dependent
  - the general error propagation law, done with sympy (formula + numbers) and with ufloat
  - the contribution of each input (which measurement to improve)
  - mean, standard deviation (ddof=1) and SDOM of a measurement series
  - normal distribution, instrument resolution (rectangular / triangular), random + systematic
  - standard score against a reference value and between two measurements

Quick recipe at the exam (all inputs independent):
    t = propagate_ufloat(lambda h, v0, g: (v0 + (v0**2 + 2*g*h)**0.5) / g,
                         {'h': 1.60, 'v0': 4.20, 'g': 9.82}, {'h': 0.05, 'v0': 0.05, 'g': 0.01})
or the same with propagate_symbolic('(v0 + sqrt(v0**2 + 2*g*h))/g', values, uncertainties).
"""
from constants import *
import numpy as np
import sympy as sp
import matplotlib.pyplot as plt
from math import erf
from decimal import Decimal, ROUND_HALF_UP
from uncertainties import ufloat, ufloat_fromstr
from uncertainties import umath


# %% Writing and rounding uncertainties   [compendium: unc-notation]
def round_half_up(x, decimals):
    """Round like on paper (5 rounds up), unlike python's round() which rounds 1125 -> 1120.

    Formula: x rounded to `decimals` decimals, halves away from zero (negative decimals: tens, hundreds)
    x         number to round
    decimals  number of decimals (may be negative)
    Returns the rounded float.
    Example: round_half_up(1125, -1)   # -> 1130.0
    """
    step = Decimal(1).scaleb(-decimals)               # 10^(-decimals), e.g. 0.001 or 10
    return float(Decimal(repr(float(x))).quantize(step, rounding=ROUND_HALF_UP))


def round_uncertainty(dx):
    """Round an uncertainty by the course rule: 1 significant digit, 2 if the first digit is 1, 2 or 3.

    Formula: 0.44566 -> 0.4,  0.14327 -> 0.14,  0.0109 -> 0.011,  2081 -> 2100
    dx  the unrounded uncertainty (any unit, > 0)
    Returns the rounded uncertainty (same unit).
    Example: round_uncertainty(0.14327)   # -> 0.14
    """
    decimals = uncertainty_decimals(dx)
    return round_half_up(dx, decimals)


def uncertainty_decimals(dx):
    """Number of decimals to show for a result whose uncertainty is dx (course rounding rule).

    Formula: exponent = floor(log10(dx)); keep 2 significant digits if the first digit is 1, 2 or 3,
             else 1; decimals = (digits kept - 1) - exponent.  Negative means round to tens, hundreds, ...
    dx  the unrounded uncertainty (> 0)
    Returns an int: the number of decimals (use as round(x, decimals)).
    Example: uncertainty_decimals(0.0109)   # -> 3   (so 1.141 ± 0.011)
    """
    exponent = int(np.floor(np.log10(dx)))       # 0.0109 -> -2
    first_digit = int(dx / 10**exponent)          # 0.0109 -> 1
    digits = 2 if first_digit in (1, 2, 3) else 1
    decimals = digits - 1 - exponent
    # rounding may push 0.0096 up to 0.010, which then has another first digit; recheck once
    if round_half_up(dx, decimals) >= 10**(exponent + 1) and digits == 1:
        decimals = 2 - 1 - (exponent + 1)         # 0.0096 -> 0.010 (starts with 1: two digits)
    return decimals


def format_result(x, dx, unit=''):
    """Write a result as 'x ± dx unit' with the course rounding (round dx first, x to the same place).

    Formula: dx rounded to 1 significant digit (2 if it starts with 1, 2, 3); x to the same decimal place
    x     best estimate
    dx    uncertainty (same unit as x)
    unit  unit text added at the end (optional)
    Returns a string.
    Example: format_result(1.14104, 0.01089, 's')   # -> '1.141 ± 0.011 s'
    """
    decimals = uncertainty_decimals(dx)
    if decimals > 0:
        text = f'{round_half_up(x, decimals):.{decimals}f} ± {round_half_up(dx, decimals):.{decimals}f}'
    else:
        # uncertainty of 10 or more: round to tens/hundreds and print whole numbers
        text = f'{round_half_up(x, decimals):.0f} ± {round_half_up(dx, decimals):.0f}'
    return (text + ' ' + unit).strip()


def format_ufloat(z, unit=''):
    """Write a ufloat with the course rounding rule (same as format_result(z.n, z.s)).

    Formula: see format_result.  (The notebook way is '{:.2u}'.format(z) for two digits.)
    z     a ufloat, e.g. ufloat(4.984, 0.0743)
    unit  unit text (optional)
    Returns a string.
    Example: format_ufloat(ufloat(4.984, 0.0743), 'm/s^2')   # -> '4.98 ± 0.07 m/s^2'
    """
    return format_result(z.nominal_value, z.std_dev, unit)


def relative_uncertainty(x, dx):
    """Relative uncertainty dx/|x| (multiply by 100 for percent).

    Formula: relative = dx / |x|
    x   best estimate
    dx  absolute uncertainty
    Returns dx/|x| (no unit).
    Example: relative_uncertainty(1.34, 0.05)   # -> 0.0373 (3.7 %)
    """
    return dx / abs(x)


def rounding_error_percent(dx, dx_rounded):
    """How much (in %) rounding changed an uncertainty: why 1, 2, 3 keep two digits (lecture 3 quiz).

    Formula: change = |dx - dx_rounded| / dx * 100 %
    dx          unrounded uncertainty
    dx_rounded  rounded uncertainty
    Returns the change in percent.
    Example: rounding_error_percent(0.14327, 0.1)   # -> 30.2 %
    """
    return abs(dx - dx_rounded) / dx * 100


# %% Sums and differences   [compendium: unc-sum]
def uncertainty_sum_independent(*dxs):
    """Uncertainty of z = x + y - ... for INDEPENDENT uncertainties: add in quadrature.

    Formula: dz = sqrt(dx^2 + dy^2 + ...)   (same rule for plus and minus)
    dxs  the absolute uncertainties of the terms
    Returns dz.
    Example: uncertainty_sum_independent(0.4, 0.4)   # -> 0.566
    """
    return np.sqrt(sum(dx**2 for dx in dxs))


def uncertainty_sum_dependent(*dxs):
    """Uncertainty of z = x + y - ... for DEPENDENT uncertainties (shared error source): add linearly.

    Formula: dz = dx + dy + ...   (also the worst case)
    dxs  the absolute uncertainties of the terms
    Returns dz.
    Example: uncertainty_sum_dependent(0.4, 0.4)   # -> 0.8
    """
    return sum(dxs)


# %% Products, quotients and powers   [compendium: unc-product]
def uncertainty_product(z, values, uncertainties, dependent=False):
    """Uncertainty of a product/quotient z = x*y/w... from the relative uncertainties.

    Formula: independent: dz/|z| = sqrt((dx/x)^2 + (dy/y)^2 + ...)
             dependent:   dz/|z| = |dx/x| + |dy/y| + ...
    z              the computed result (x*y, x/y, ...)
    values         list of the factors [x, y, ...] (divisors too)
    uncertainties  list of their uncertainties [dx, dy, ...]
    dependent      True to add the relative uncertainties linearly
    Returns dz (same unit as z).
    Example: uncertainty_product(0.2652, [0.51, 0.52], [0.01, 0.05])   # -> 0.026 m^2
    """
    relative = [abs(dx / x) for x, dx in zip(values, uncertainties)]
    if dependent:
        rel_z = sum(relative)
    else:
        rel_z = np.sqrt(sum(r**2 for r in relative))
    return abs(z) * rel_z


def uncertainty_power(x, dx, n):
    """Value and uncertainty of a power z = x^n (one quantity times itself: fully dependent).

    Formula: z = x^n,  dz/|z| = |n| * dx/|x|
    x   base value
    dx  its uncertainty
    n   the exponent (may be negative or a fraction, e.g. 0.5 for a square root)
    Returns (z, dz).
    Example: uncertainty_power(2.0, 0.1, 3)   # -> (8.0, 1.2)
    """
    z = x**n
    dz = abs(z) * abs(n) * dx / abs(x)
    return z, dz


# %% The general error propagation law (sympy, as in the Uncertainties notebook)   [compendium: unc-general]
def propagate_symbolic(expr, values, uncertainties, dependent=False):
    """General error propagation with sympy: prints the formula for dz, the number, and each contribution.

    Formula: independent: dz = sqrt( sum_i (df/dx_i * dx_i)^2 )
             dependent:   dz = sum_i |df/dx_i| * dx_i
    expr           the formula as a string (e.g. 'g*sin(theta)') or a sympy expression
    values         dict {name: value} for every variable in expr (angles in radians!)
    uncertainties  dict {name: uncertainty}; variables left out are taken as exact
    dependent      True for the linear (dependent / worst case) sum
    Returns (z, dz, contributions) where contributions = {name: |df/dx|*dx}.
    Example: propagate_symbolic('m*v', {'m': 10.0, 'v': 15.0}, {'m': 0.3, 'v': 1.5})   # -> (150.0, 15.66, {...})
    """
    # make one sympy symbol per variable name (so names like E, S, N, I are not sympy constants)
    symbols = {name: sp.Symbol(name) for name in values}
    if isinstance(expr, str):
        f = sp.sympify(expr, locals=symbols)
    else:
        f = expr
        symbols = {s.name: s for s in f.free_symbols}
    subs = {symbols[name]: values[name] for name in values}

    # one term df/dx * dx per uncertain variable
    terms = []
    contributions = {}
    for name, dx in uncertainties.items():
        x = symbols[name]
        dx_sym = sp.Symbol('d' + name)
        terms.append(f.diff(x) * dx_sym)
        contributions[name] = abs(float(f.diff(x).subs(subs))) * dx
    if dependent:
        dz_formula = sum(sp.Abs(term) for term in terms)
        dz = sum(contributions.values())
    else:
        dz_formula = sp.sqrt(sum(term**2 for term in terms))
        dz = float(np.sqrt(sum(c**2 for c in contributions.values())))
    z = float(f.subs(subs))

    print('z  =', f)
    print('dz =', dz_formula)
    for name, contribution in contributions.items():
        print(f'   contribution from {name}: |dz/d{name}|*d{name} = {contribution:.4g}')
    print(f'z = {z:.6g},  dz = {dz:.4g}   ->  {format_result(z, dz)}')
    return z, dz, contributions


# %% Propagation with ufloat (the uncertainties package)   [compendium: unc-general, unc-summary]
def propagate_ufloat(func, values, uncertainties):
    """Error propagation with the uncertainties package; prints each input's contribution.

    Formula: same law as propagate_symbolic (independent inputs), derivatives done by the package
    func           a python function of the variables, e.g. lambda m, a: m*a
                   (use umath.sin, umath.sqrt or **0.5 inside, not np.sin / np.sqrt)
    values         dict {name: value}, names = func's argument names
    uncertainties  dict {name: uncertainty}; variables left out are exact
    Returns z as a ufloat (z.n value, z.s uncertainty).
    Example: propagate_ufloat(lambda m, a: m*a, {'m': 1700, 'a': 12}, {'m': 100, 'a': 1})   # -> 20400+/-2100
    """
    args = {}
    for name, x in values.items():
        args[name] = ufloat(x, uncertainties.get(name, 0.0), tag=name)
    z = func(**args)
    for name, contribution in uncertainty_contributions(z).items():
        print(f'   contribution from {name}: {contribution:.4g}')
    print('result:', format_ufloat(z))
    return z


def uncertainty_contributions(z):
    """Contribution of each input to the uncertainty of a ufloat result (Exam summer 2024 Q2).

    Formula: contribution_i = |dz/dx_i| * dx_i   (z.error_components())
    z  a ufloat computed from ufloats created with a tag, e.g. ufloat(1.60, 0.05, tag='h')
    Returns a dict {tag: contribution}, largest first.
    Example: uncertainty_contributions(2*ufloat(1.0, 0.1, tag='x') + ufloat(3.0, 0.05, tag='y'))   # -> {'x': 0.2, 'y': 0.05}
    """
    contributions = {}
    for variable, contribution in z.error_components().items():
        name = variable.tag if variable.tag is not None else str(variable)
        contributions[name] = abs(contribution)
    return dict(sorted(contributions.items(), key=lambda item: -item[1]))


# %% Analysing a series of measurements   [compendium: unc-series, unc-random-systematic]
def mean_std_sdom(data):
    """Mean, standard deviation (ddof=1) and standard deviation of the mean (SDOM) of a series.

    Formula: mean = sum(x)/N,  s = sqrt(sum((x - mean)^2)/(N-1)),  sdom = s/sqrt(N)
    data  list/array of the N measurements
    Returns (mean, s, sdom).  Use s as the uncertainty of ONE measurement, sdom for the mean.
    Example: mean_std_sdom([1.2, 1.3, 1.4, 1.15, 1.3])   # -> (1.27, 0.097, 0.044)
    """
    x = np.array(data, dtype=float)
    mean = np.mean(x)
    s = np.std(x, ddof=1)            # ddof=1: divide by N-1 (one parameter, the mean, came from the data)
    sdom = s / np.sqrt(np.size(x))   # uncertainty of the mean
    return mean, s, sdom


def sdom_from_std(s, N):
    """Uncertainty of the mean of N measurements with standard deviation s.

    Formula: sdom = s / sqrt(N)
    s  standard deviation of single measurements
    N  number of measurements
    Returns sdom.
    Example: sdom_from_std(0.40, 5)   # -> 0.179 s
    """
    return s / np.sqrt(N)


def combine_random_systematic(d_random, d_systematic):
    """Total uncertainty from an independent random and systematic part (quadrature).

    Formula: dx = sqrt(dx_random^2 + dx_systematic^2)
    d_random      random part (e.g. the SDOM)
    d_systematic  systematic part (calibration, scale error)
    Returns dx.
    Example: combine_random_systematic(0.015, 0.069)   # -> 0.0706
    """
    return np.sqrt(d_random**2 + d_systematic**2)


# %% Distributions as models for measurements   [compendium: unc-distributions]
def normal_pdf(x, mu, sigma):
    """Normal (Gaussian) distribution density.

    Formula: f(x) = 1/(sqrt(2 pi) sigma) * exp(-(x - mu)^2 / (2 sigma^2))
    x      value(s)
    mu     mean
    sigma  standard deviation
    Returns f(x).
    Example: normal_pdf(0.0, 0.0, 1.0)   # -> 0.399
    """
    return 1 / (np.sqrt(2 * np.pi) * sigma) * np.exp(-(x - mu)**2 / (2 * sigma**2))


def normal_fraction_within(k_sigma):
    """Share of normally distributed measurements within mu ± k*sigma.

    Formula: P = erf(k / sqrt(2))   (k=1: 68 %, k=2: 95 %, k=3: 99.7 %)
    k_sigma  half-width of the band in standard deviations
    Returns P (0..1).
    Example: normal_fraction_within(2)   # -> 0.954
    """
    return erf(k_sigma / np.sqrt(2))


def resolution_uncertainty_rectangular(width):
    """Uncertainty of a digital reading: true value equally likely in the last-digit interval.

    Formula: dx = w / sqrt(12)
    width  interval width w (e.g. 0.1 degC for a display showing 36.5)
    Returns dx.
    Example: resolution_uncertainty_rectangular(0.1)   # -> 0.029 degC
    """
    return width / np.sqrt(12)


def resolution_uncertainty_triangular(width):
    """Uncertainty of an analog scale reading (ruler): triangular distribution over the interval.

    Formula: dx = w / sqrt(24)
    width  interval width w
    Returns dx.
    Example: resolution_uncertainty_triangular(1.0)   # -> 0.204
    """
    return width / np.sqrt(24)


def plot_histogram_with_normal(data, bins=20, xlabel='x'):
    """Histogram of a measurement series with the normal curve (mean, s from the data) on top.

    Formula: curve = N * bin_width * normal_pdf(x, mean, s)   (scaled to counts)
    data    the measurements
    bins    number of bins
    xlabel  axis label
    Returns None (shows the plot).
    Example: plot_histogram_with_normal(np.random.default_rng(1).normal(26.0, 0.5, 1000))   # -> None (plot)
    """
    x = np.array(data, dtype=float)
    mean, s, sdom = mean_std_sdom(x)
    plt.figure()
    counts, edges, patches = plt.hist(x, bins=bins, label='data')
    bin_width = edges[1] - edges[0]
    x_values = np.linspace(edges[0], edges[-1], 200)
    plt.plot(x_values, np.size(x) * bin_width * normal_pdf(x_values, mean, s), 'r-',
             label=f'normal, mean = {mean:.3g}, s = {s:.2g}')
    plt.xlabel(xlabel)
    plt.ylabel('count')
    plt.legend()
    plt.show()


# %% Standard score: measurement vs reference, and two measurements   [compendium: exp-compare]
def standard_score(x, dx, x_ref):
    """Standard score: how many uncertainties a measurement lies from a reference value.

    Formula: stdscore = |x - x_ref| / dx   (< 2 agree, 2-3 grey zone, > 3 reject)
    x      measured value
    dx     its uncertainty (sdom for a mean, s for a single new value vs a series)
    x_ref  reference / predicted value
    Returns the standard score.
    Example: standard_score(9.70, 0.05, 9.82)   # -> 2.4
    """
    return abs(x - x_ref) / dx


def standard_score_verdict(score):
    """Text conclusion for a standard score (course rule).

    Formula: < 2 agreement, 2 - 3 grey zone, > 3 reject
    score  the standard score
    Returns a string.
    Example: standard_score_verdict(2.4)   # -> 'grey zone: maybe a real difference, more data needed'
    """
    if score < 2:
        return 'agreement: the difference can easily be random'
    elif score <= 3:
        return 'grey zone: maybe a real difference, more data needed'
    else:
        return 'reject: the difference is taken to be real'


def compare_to_reference(x, dx, x_ref):
    """Test a measurement x ± dx against a reference value; prints score and verdict.

    Formula: stdscore = |x - x_ref| / dx
    x, dx  measurement and uncertainty
    x_ref  reference value
    Returns the standard score.
    Example: compare_to_reference(9.70, 0.05, 9.82)   # -> 2.4
    """
    score = standard_score(x, dx, x_ref)
    print(f'stdscore = |{x:.4g} - {x_ref:.4g}| / {dx:.3g} = {score:.2f}  ->  {standard_score_verdict(score)}')
    return score


def compare_two_measurements(x, dx, y, dy):
    """Do two independent measurements x ± dx and y ± dy agree? Prints score and verdict.

    Formula: z = x - y,  dz = sqrt(dx^2 + dy^2),  stdscore = |z| / dz
    x, dx  first measurement
    y, dy  second measurement
    Returns the standard score.
    Example: compare_two_measurements(9.79, 0.03, 9.85, 0.04)   # -> 1.2
    """
    z = x - y
    dz = np.sqrt(dx**2 + dy**2)     # independent: quadrature
    score = abs(z) / dz
    print(f'z = {z:.4g}, dz = {dz:.4g}, stdscore = {score:.2f}  ->  {standard_score_verdict(score)}')
    return score


if __name__ == "__main__":
    print('--- Lecture 3: ufloat basics (Uncertainties notebook) ---')
    x = ufloat(3.0, 0.3)
    g_meas = ufloat_fromstr("9.82+/-0.01")
    print('x =', x, ' g =', g_meas, ' x**2*g =', x**2 * g_meas)
    print('notebook printing: {:.1u}  {:.2u}'.format(g_meas, g_meas))
    print('relative uncertainty of 1.34 ± 0.05 m:', f'{relative_uncertainty(1.34, 0.05)*100:.1f} %')

    print('\n--- Lecture 3 quiz: rounding error ---')
    print('0.44566 ->', round_uncertainty(0.44566), f'({rounding_error_percent(0.44566, 0.4):.0f} % change)')
    print('0.14327 -> 0.1 would be', f'{rounding_error_percent(0.14327, 0.1):.0f} % off, so',
          round_uncertainty(0.14327))

    print('\n--- Lecture 3 (python): x + y, independent vs dependent, x = 10.3 ± 0.4 ---')
    print('independent:', format_result(20.6, uncertainty_sum_independent(0.4, 0.4)), '  (compendium: 20.6 ± 0.6)')
    print('dependent:  ', format_result(20.6, uncertainty_sum_dependent(0.4, 0.4)), '  (compendium: 20.6 ± 0.8)')
    xu = ufloat(10.3, 0.4)
    yu = ufloat(10.3, 0.4)
    print('ufloat: x + y =', xu + yu, '   x + x =', xu + xu)

    print('\n--- Lecture 3 quiz: area of a rectangle, b = 51 ± 1 cm, d = 52 ± 5 cm ---')
    A = 0.51 * 0.52
    dA = uncertainty_product(A, [0.51, 0.52], [0.01, 0.05])
    print('A =', format_result(A, dA, 'm^2'), '  (compendium: 0.265 ± 0.026 m^2)')

    print('\n--- Training exam December 2024 (2025), Q1: F = m a, m = (1.7 ± 0.1)e3 kg, a = 12 ± 1 m/s^2 ---')
    F = 1.7e3 * 12
    dF = uncertainty_product(F, [1.7e3, 12], [0.1e3, 1])
    print('F =', format_result(F / 1000, dF / 1000, 'kN'), '  (compendium: 20.4 ± 2.1 kN, answer H)')
    dF_wrong = uncertainty_product(F, [1.7e3, 12], [0.1e3, 1], dependent=True)
    print(f'(dependent rule would give {dF_wrong/1000:.1f} kN: the planted wrong answer)')
    propagate_ufloat(lambda m, a: m * a, {'m': 1.7e3, 'a': 12}, {'m': 0.1e3, 'a': 1})

    print('\n--- Uncertainties notebook: momentum and kinetic energy, m = 10.0 ± 0.3, v = 15.0 ± 1.5 ---')
    propagate_symbolic('m*v', {'m': 10.0, 'v': 15.0}, {'m': 0.3, 'v': 1.5})
    propagate_symbolic('m*v**2/2', {'m': 10.0, 'v': 15.0}, {'m': 0.3, 'v': 1.5})

    print('\n--- Lecture 3: car on a slope, a = g sin(theta), theta = 30.5 ± 0.5 deg, g = 9.82 ± 0.01 ---')
    a, da, parts = propagate_symbolic('g*sin(theta)', {'g': 9.82, 'theta': deg_to_rad(30.5)},
                                      {'g': 0.01, 'theta': deg_to_rad(0.5)})
    print('a =', format_result(a, da, 'm/s^2'), '  (compendium: 4.98 ± 0.07 m/s^2; angle dominates 0.074 vs 0.005)')

    print('\n--- Exam summer 2024, Q1: stone thrown up, h = 1.60 ± 0.05 m, v0 = 4.20 ± 0.05 m/s, g = 9.82 ± 0.01 ---')
    values = {'h': 1.60, 'v0': 4.20, 'g': 9.82}
    uncs = {'h': 0.05, 'v0': 0.05, 'g': 0.01}
    t, dt, parts = propagate_symbolic('(v0 + sqrt(v0**2 + 2*g*h))/g', values, uncs)
    print('t =', format_result(t, dt, 's'), '  (compendium: 1.141 ± 0.011 s, answer I)')
    print('same with ufloat:')
    t_u = propagate_ufloat(lambda h, v0, g: (v0 + umath.sqrt(v0**2 + 2 * g * h)) / g, values, uncs)

    print('\n--- Exam summer 2024, Q2: which input contributes most? ---')
    c = uncertainty_contributions(t_u)
    print(f"dt(h) = {c['h']:.4f} s, dt(v) = {c['v0']:.4f} s, dt(g) = {c['g']:.4f} s"
          '   (compendium: 0.0071, 0.0081, 0.0009)')
    print('dt(h) < dt(v):', c['h'] < c['v0'], ' dt(h) > dt(g):', c['h'] > c['g'],
          ' dt(v) > dt(g):', c['v0'] > c['g'], '  -> answers B, C, E')

    print('\n--- Exam December 2024, Q2: average speed over the same L = 10.00 ± 0.10 m, t = 2 s and 5 s ---')
    v, dv, parts = propagate_symbolic('(L/t1 + L/t2)/2', {'L': 10.00, 't1': 2, 't2': 5}, {'L': 0.10})
    print(f'dv = {dv:.3f} m/s   (compendium: 0.035 m/s, answer F)')
    wrong = 0.5 * uncertainty_sum_independent(0.10 / 2, 0.10 / 5)
    print(f'(treating the two speeds as independent would wrongly give {wrong:.3f} m/s)')

    print('\n--- Lecture 3 (python): measurement series x = [1.2, 1.3, 1.4, 1.15, 1.3] ---')
    mean, s, sdom = mean_std_sdom([1.2, 1.3, 1.4, 1.15, 1.3])
    print(f'mean = {mean:.3f}, s = {s:.3f}, sdom = {sdom:.3f}')
    print('single measurement:', format_result(1.2, s), '  mean:', format_result(mean, sdom),
          '  (compendium: 1.20 ± 0.10; 1.27 ± 0.04)')

    print('\n--- Lecture 3: five time measurements with s = 0.40 s ---')
    print(f'uncertainty of the mean = {sdom_from_std(0.40, 5):.2f} s   (compendium: 0.18 s)')

    print('\n--- Lecture 3: is a new value 270 normal? series [250, 200, 150, 100, 50] ---')
    mean, s, sdom = mean_std_sdom([250, 200, 150, 100, 50])
    score = standard_score(270, s, mean)
    print(f'mean = {mean:.0f}, s = {s:.0f}, score = {score:.1f}  ->  {standard_score_verdict(score)}'
          '   (compendium: 1.5 sigma, normal)')

    print('\n--- Normal distribution and instrument resolution ---')
    for k in (1, 2, 3):
        print(f'within ±{k} sigma: {normal_fraction_within(k)*100:.1f} %')
    print(f'digital thermometer, w = 0.1 degC: dx = {resolution_uncertainty_rectangular(0.1):.3f} degC  (compendium: 0.029)')
    print(f'ruler, w = 1 mm: dx = {resolution_uncertainty_triangular(1.0):.2f} mm')

    print('\n--- Lecture 3: resistance R = U/I, random + 2 % systematic on each meter ---')
    U = np.array([11.2, 13.4, 15.1, 17.7])
    I = np.array([4.67, 5.46, 6.28, 7.22])
    R_mean, R_s, R_sdom = mean_std_sdom(U / I)
    R_sys = R_mean * np.sqrt(0.02**2 + 0.02**2)
    R_total = combine_random_systematic(R_sdom, R_sys)
    print(f'R = U/I = {np.round(U / I, 3)}, mean {R_mean:.3f}, sdom {R_sdom:.3f}, systematic {R_sys:.3f}')
    print('R =', format_result(R_mean, R_total, 'ohm'), '  (compendium: 2.43 ± 0.07 ohm)')

    print('\n--- Exam June 2025, Q2: does a new sample of 20.6 g fit [20.1, 20.2, 20.5, 19.8] g? ---')
    mean, s, sdom = mean_std_sdom([20.1, 20.2, 20.5, 19.8])
    score = standard_score(20.6, s, mean)
    print(f'mean = {mean:.2f} g, s = {s:.3f} g, stdscore = {score:.2f}  ->  {standard_score_verdict(score)}')
    print('   (compendium: 1.56 -> answer A, yes)')
    print(f'(wrong: using sdom = {sdom:.3f} g gives {standard_score(20.6, sdom, mean):.1f})')

    print('\n--- Lecture 4: measured g = 9.70 ± 0.05 vs 9.82 ---')
    compare_to_reference(9.70, 0.05, 9.82)
    print('   (compendium: 2.4, grey zone)')
    print('notebook: g = 9.820 ± 0.005 vs 9.81, std_score =', ufloat(9.82, 0.005).std_score(9.81))

    print('\n--- Lecture 4: two groups measure g, 9.79 ± 0.03 and 9.85 ± 0.04 ---')
    compare_two_measurements(9.79, 0.03, 9.85, 0.04)
    print('   (compendium: 1.2, agree)')

    print('\n--- Lecture 4: k = a t^2 / l from an inclined plane, test k = 2 ---')
    a_inc = np.array([0.37, 0.56, 0.89, 1.4])
    l_inc = np.array([0.30, 0.50, 0.90, 1.0])
    t_inc = np.array([1.29, 1.31, 1.41, 1.23])
    k_values = a_inc * t_inc**2 / l_inc
    k_mean, k_s, k_sdom = mean_std_sdom(k_values)
    print('k values:', np.round(k_values, 2), ' k =', format_result(k_mean, k_sdom))
    compare_to_reference(k_mean, k_sdom, 2.0)
    print('   (compendium: k = 2.01 ± 0.04, score 0.33, consistent with k = 2)')
