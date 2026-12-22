"""
Many values at once: read a table from a file, fit a relation, calculate for every row
(compendium chapter "Experiments and scales"; Data analysis and Uncertainties notebooks).

Covers:
  - reading Excel, CSV, text, JSON, .npy/.npz and MATLAB files into columns (Danish decimal commas too)
  - fitting y to x: straight line, proportional, power law, exponential, logarithm, parabola
  - comparing those relations, when the question does not say which one it is
  - calculating y for a new x, or x for a given y, from the fit
  - any equation, solved for its unknown in every row; mean, standard deviation and SDOM of a column
  - area under and slope of measured points (work from F and x, acceleration from v and t, ...)
  - saving the results as a file

For a file you have to change a lot, start from data_template.py instead: the same steps as plain code,
with the lines to change at the top. It works on its own, without the other files.

Packages: numpy, scipy, sympy, matplotlib, uncertainties; pandas for files; openpyxl for .xlsx (xlrd for
old .xls). Install them while you have internet:
    pip install numpy scipy sympy matplotlib uncertainties pandas openpyxl xlrd
"""
from constants import *
from experiments import fit_line, fit_curve, plot_data_with_fit
from uncertainties import ufloat
import io
import os
import numpy as np


# %% Check the packages (run this before the exam)
def check_packages():
    """Print which packages are installed and which are missing. Run it in your own Jupyter or VS Code.

    Returns a list of the missing packages.
    Example: check_packages()   # -> [] when everything is installed
    """
    import importlib.util
    used_for = {'numpy': 'everything', 'scipy': 'fits', 'sympy': 'equations', 'matplotlib': 'plots',
                'uncertainties': '± values', 'pandas': 'all data files', 'openpyxl': 'Excel .xlsx',
                'xlrd': 'old Excel .xls'}
    missing = [name for name in used_for if importlib.util.find_spec(name) is None]
    for name, use in used_for.items():
        print(f'{"MISSING" if name in missing else "ok":8} {name:14} ({use})')
    if missing:
        print('Install with internet on:  pip install ' + ' '.join(missing))
    return missing


# %% Read a table from a file
def to_number(value):
    """One cell as a number: 2.5, '2,5' (Danish), '1.234,5' and '1.2e-3' work. Text becomes nan.

    A single comma is a decimal comma, so '1,234' becomes 1.234.
    value  a number or a string
    Returns a float.
    Example: to_number('2,56')   # -> 2.56
    """
    text = str(value).strip().replace('\u2212', '-').replace('\xa0', '')
    if ',' in text:
        if text.rfind(',') > text.rfind('.'):
            text = text.replace('.', '').replace(',', '.')   # 1.234,5 -> 1234.5
        else:
            text = text.replace(',', '')                     # 1,234.5 -> 1234.5
    try:
        return float(text)
    except ValueError:
        return np.nan


def split_text(text):
    """Split the text of a .csv or .txt file into rows of cells. Finds the separator itself.

    Tries tab, semicolon, comma and spaces, in that order, and takes the first one that gives
    the same number (2 or more) of cells in most lines. Lines starting with # are left out.
    text  the content of the file
    Returns a list of rows (lists of strings).
    Example: split_text('t;v\\n0,0;3,00\\n0,1;3,02')   # -> [['t', 'v'], ['0,0', '3,00'], ['0,1', '3,02']]
    """
    lines = [line for line in text.splitlines() if line.strip() and not line.lstrip().startswith('#')]
    for separator in ['\t', ';', ',', None]:         # None = any number of spaces
        rows = [[cell.strip().strip('"') for cell in line.split(separator)] for line in lines]
        widths = [len(row) for row in rows]
        common = max(set(widths), key=widths.count) if widths else 0
        if common >= 2 and widths.count(common) > len(rows) / 2:
            return rows
    return [[line.strip()] for line in lines]        # one column


def read_table(file, sheet=0, transpose=False):
    """Read a data file into a pandas table, and print its columns with their numbers.

    Finds the first row of numbers itself: titles above it are skipped, and a row with names
    (and one with units) becomes the column names. Check the printed table against the file.
    file       file name, e.g. 'data.xlsx'. Works with .xlsx .xls .csv .txt .dat .tsv .json .npy .npz .mat
    sheet      for Excel: the sheet's number (0 = first) or name, e.g. 'Sheet2'
    transpose  True when each quantity is a row instead of a column
    Returns a pandas DataFrame; get the arrays with get_columns.
    Example: read_table(io.StringIO('k;T\\n1,2;2,56\\n1,5;2,29\\n2,2;1,89'))   # -> table with the columns k and T
    """
    import pandas as pd                    # imported here so the module also loads without pandas
    if isinstance(file, (str, os.PathLike)):
        ending = os.path.splitext(file)[1].lower()
        if not os.path.exists(file):
            raise FileNotFoundError(f'{file} is not in {os.getcwd()}. Put the file there, or write the whole '
                                    r"path with r in front: r'C:\Users\you\Downloads\data.xlsx'")
    else:
        ending = '.txt'                    # an io.StringIO text

    if ending in ('.xlsx', '.xlsm', '.xls'):
        names = pd.ExcelFile(file).sheet_names
        print('sheets:', names, ' reading:', sheet)
        raw = pd.read_excel(file, sheet_name=sheet, header=None)
    elif ending == '.json':
        table = pd.read_json(file)
        raw = pd.DataFrame([list(table.columns)] + table.values.tolist())
    elif ending == '.npy':
        data = np.load(file)
        raw = pd.DataFrame(data.reshape(len(data), -1))
    elif ending in ('.npz', '.mat'):
        if ending == '.npz':
            content = dict(np.load(file))
        else:
            from scipy.io import loadmat
            content = {k: v for k, v in loadmat(file).items() if not k.startswith('__')}
        series = {k: pd.Series(np.ravel(v)) for k, v in content.items()}
        table = pd.DataFrame(series)
        raw = pd.DataFrame([list(table.columns)] + table.values.tolist())
    else:
        if hasattr(file, 'read'):
            text = file.read()
        else:
            data = open(file, 'rb').read()
            try:
                text = data.decode('utf-16' if data[:2] in (b'\xff\xfe', b'\xfe\xff') else 'utf-8-sig')
            except UnicodeDecodeError:
                text = data.decode('cp1252')          # older Danish Windows files
        raw = pd.DataFrame(split_text(text))

    raw = raw.replace(r'^\s*$', np.nan, regex=True).dropna(how='all').dropna(how='all', axis=1)
    if transpose:
        raw = raw.T
    numbers = np.array([[to_number(cell) for cell in row] for row in raw.values], dtype=float)
    filled = raw.notna().values

    # the data start at the first row where at least half of the filled cells are numbers
    n_numbers = np.isfinite(numbers).sum(axis=1)
    data_rows = np.flatnonzero((n_numbers > 0) & (2 * n_numbers >= filled.sum(axis=1)))
    if len(data_rows) == 0:
        raise ValueError('No numbers found. Is it the right sheet?')
    start = data_rows[0]
    # rows with text in more than one column just above the data: names, and maybe units
    n_columns = raw.shape[1]
    heads = [i for i in range(start) if filled[i].sum() >= min(2, n_columns)][-2:]
    names = []
    for j in range(n_columns):
        parts = [str(raw.iat[i, j]).strip() for i in heads if filled[i, j]]
        names.append(' '.join(parts) or f'column{j}')

    table = pd.DataFrame({}, index=range(raw.shape[0] - start))
    for j, name in enumerate(names):
        if name in table.columns:
            name = f'{name} ({j})'
        column = numbers[start:, j]
        table[name] = column if np.isfinite(column).any() else raw.iloc[start:, j].values
    print(f'{len(table)} rows.  Columns: ' + ',  '.join(f'{j} = {name}' for j, name in enumerate(table.columns)))
    print(table.head())
    if n_columns > 2 and not heads and not np.isfinite(numbers[:, 0]).any():
        print('The first column is text. If each quantity is a row, use read_table(..., transpose=True).')
    return table


def get_columns(table, *columns):
    """Columns of a table as numpy arrays, without the rows where one of them is empty or text.

    table    from read_table (or any pandas DataFrame)
    columns  numbers (0 = first) or names; the start of a name is enough ('T' finds 'T (s)')
    Returns one array per column.
    Example: k, T = get_columns(read_table('example_data/oscillation.xlsx'), 'k', 'T')   # -> two arrays with 5 values each
    """
    names = [str(name) for name in table.columns]
    arrays = []
    for column in columns:
        if isinstance(column, str):
            matches = [j for j, n in enumerate(names) if n == column]
            matches = matches or [j for j, n in enumerate(names) if n.startswith(column)]
            matches = matches or [j for j, n in enumerate(names) if n.lower().startswith(column.lower())]
            matches = matches or [j for j, n in enumerate(names) if column in n.split()]
            if len(matches) != 1:
                raise KeyError(f'{len(matches)} columns match {column!r}. Use a number or a longer name: '
                               + ', '.join(f'{j} = {n}' for j, n in enumerate(names)))
            column = matches[0]
        arrays.append(np.array([to_number(v) for v in table.iloc[:, column]]))
    keep = np.all(np.isfinite(arrays), axis=0)
    if not keep.all():
        print(f'left out {np.sum(~keep)} rows without a number')
    arrays = [a[keep] for a in arrays]
    return arrays[0] if len(arrays) == 1 else arrays


# %% Find the relation between two columns   [compendium: exp-regression, exp-powerlaw]
# name: (formula, model, names of the parameters)
RELATIONS = {
    'linear': ('y = A + B x', lambda x, A, B: A + B * x, ['A', 'B']),
    'proportional': ('y = B x', lambda x, B: B * x, ['B']),
    'power': ('y = C x^alpha', lambda x, C, alpha: C * x**alpha, ['C', 'alpha']),
    'exponential': ('y = A e^(B x)', lambda x, A, B: A * np.exp(B * x), ['A', 'B']),
    'logarithm': ('y = A + B ln(x)', lambda x, A, B: A + B * np.log(x), ['A', 'B']),
    'parabola': ('y = A + B x + C x^2', lambda x, A, B, C: A + B * x + C * x**2, ['A', 'B', 'C']),
}


def fit_relation(x, y, relation='linear', dy=None, plot=False, xlabel='x', ylabel='y'):
    """Fit one of RELATIONS to two arrays and print its parameters with uncertainties.

    Formula: 'linear' y = A + B x        'proportional' y = B x           'power' y = C x^alpha
             'exponential' y = A e^(B x)  'logarithm' y = A + B ln(x)      'parabola' y = A + B x + C x^2
             power and exponential are straight-line fits in the logarithms
    x, y      arrays of the same length
    relation  a name from the list
    dy        uncertainty of y, a number or an array (None: estimated from the scatter)
    plot      True to show the points with the curve
    Returns a dict {parameter name: ufloat}; .n is the value and .s the uncertainty.
    Example: fit_relation([1.2, 1.5, 2.2, 2.4, 3.4], [2.56, 2.29, 1.89, 1.81, 1.52], 'power')   # -> alpha = -0.50
    """
    x, y = np.array(x, dtype=float), np.array(y, dtype=float)
    if len(x) != len(y):
        raise ValueError(f'x has {len(x)} values and y has {len(y)}: they need the same number')
    formula, model, names = RELATIONS[relation]
    if relation in ('power', 'logarithm') and np.any(x <= 0):
        raise ValueError('ln(x) needs x > 0: leave out the points with x <= 0')
    if relation in ('power', 'exponential') and np.any(y <= 0):
        raise ValueError('ln(y) needs y > 0: leave out the points with y <= 0')
    if relation in ('power', 'exponential'):               # straight line in (ln x, ln y) or (x, ln y)
        ln_x = np.log(x) if relation == 'power' else x
        lnC, slope = fit_line(ln_x, np.log(y), None if dy is None else dy / y)   # d(ln y) = dy/y
        values = [ufloat(np.exp(lnC.n), np.exp(lnC.n) * lnC.s), slope]
    elif relation == 'logarithm':
        values = fit_line(np.log(x), y, dy)
    else:
        values = fit_curve(model, x, y, dy=dy)
    params = dict(zip(names, values))
    print(f'{formula}:  ' + ',  '.join(f'{n} = {v.n:.4g} ± {v.s:.2g}' for n, v in params.items())
          + f'   (R^2 = {r_squared(y, model(x, *[v.n for v in values])):.5f})')
    if plot:
        plot_data_with_fit(x, y, model, values, dy=dy, xlabel=xlabel, ylabel=ylabel)
    return params


def r_squared(y, y_model):
    """How well a model describes the data: 1 is perfect, 0 is no better than the mean of y.

    Formula: R^2 = 1 - sum (y - y_model)^2 / sum (y - mean(y))^2
    y, y_model  measured and calculated values
    Returns R^2.
    Example: r_squared([1.1, 2.9, 5.2, 6.8], [1.09, 3.03, 4.97, 6.91])   # -> 0.995
    """
    y, y_model = np.array(y, dtype=float), np.array(y_model, dtype=float)
    return 1 - np.sum((y - y_model)**2) / np.sum((y - np.mean(y))**2)


def compare_relations(x, y):
    """Try every relation in RELATIONS and list them, best fit first.

    A parabola has one parameter more, so it fits well without being the right relation: prefer
    a simpler one with nearly the same R^2, and the one the theory gives.
    x, y  arrays of the same length
    Returns a list of (R^2, relation).
    Example: compare_relations([1, 2, 3, 4], [2.0, 2.83, 3.46, 4.0])   # -> 'power' first
    """
    import contextlib
    x, y = np.array(x, dtype=float), np.array(y, dtype=float)
    results = []
    for name, (formula, model, names) in RELATIONS.items():
        if len(x) <= len(names):
            continue                                       # too few points
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                params = fit_relation(x, y, name)
        except ValueError:
            continue                                       # ln of a negative number
        results.append((r_squared(y, model(x, *[v.n for v in params.values()])), name))
    results.sort(reverse=True)
    for r2, name in results:
        print(f'{name:13} R^2 = {r2:.5f}   {RELATIONS[name][0]}')
    return results


# %% Use the fit: y for a new x, or x for a given y
def predict_y(params, relation, x):
    """y at new x-values, from the result of fit_relation.

    params    the dict from fit_relation
    relation  the same relation
    x         a number or an array
    Returns y.
    Example: predict_y({'A': 3.0, 'B': 0.2}, 'linear', 10)   # -> 5.0
    """
    values = [getattr(v, 'nominal_value', v) for v in params.values()]
    x = np.array(x, dtype=float) if np.ndim(x) else float(x)
    return RELATIONS[relation][1](x, *values)


def find_x(params, relation, y, x_min, x_max):
    """The x that gives a wanted y, from the result of fit_relation.

    Formula: solve model(x) = y with x between x_min and x_max (brentq)
    params, relation  as in predict_y
    y                 the wanted value
    x_min, x_max      where to search; model(x) - y must change sign between them
    Returns x.
    Example: find_x({'A': 3.0, 'B': 0.2}, 'linear', 5.0, 0, 100)   # -> 10.0
    """
    from scipy.optimize import brentq
    return brentq(lambda x: predict_y(params, relation, x) - y, x_min, x_max)


# %% A value for every row: any equation, and statistics
def solve_rows(equation, unknown, **values):
    """Solve an equation for one unknown, for arrays of values: one answer per row.

    equation  text with one =, in Python notation, e.g. 'T = 2*pi*sqrt(m/k)' (pi, sqrt, sin, exp, log work)
    unknown   the letter to find, e.g. 'm'
    values    all the other letters, numbers or arrays, in SI units: T=T, k=k, or m=0.20
    Returns an array (a list of arrays if there is more than one solution, e.g. +v and -v).
    Example: solve_rows('K = 1/2*m*v**2', 'K', m=0.20, v=np.array([1.0, 2.0, 3.0]))   # -> [0.1 0.4 0.9]
    """
    import sympy as sp
    names = list(values)
    unknown_symbol = sp.Symbol(unknown, real=True)
    # letters with only positive values are declared positive, so sympy can simplify the roots
    symbols = {n: sp.Symbol(n, positive=True) if np.all(np.array(values[n]) > 0) else sp.Symbol(n, real=True)
               for n in names}
    symbols[unknown] = unknown_symbol
    left, right = [sp.sympify(side.replace('^', '**'), locals=symbols) for side in equation.split('=')]
    forgotten = (left - right).free_symbols - set(symbols.values())
    if forgotten:
        raise ValueError(f'no value for {", ".join(sorted(map(str, forgotten)))}')
    solutions = sp.solve(left - right, unknown_symbol)
    if not solutions:
        raise ValueError(f'could not solve {equation} for {unknown}')
    arrays = []
    for solution in solutions:
        print(f'{unknown} = {solution}')
        answer = sp.lambdify([symbols[n] for n in names], solution, 'numpy')(
            *[np.array(values[n], dtype=float) for n in names])
        arrays.append(answer)
    return arrays[0] if len(arrays) == 1 else arrays


def column_statistics(values):
    """Mean, standard deviation and standard deviation of the mean (SDOM) of a column.

    Formula: s = np.std(values, ddof=1),  SDOM = s / sqrt(N)
    values  an array
    Returns (mean, standard deviation, SDOM).
    Example: column_statistics([9.7, 9.9, 9.8, 10.0])   # -> (9.85, 0.129, 0.065)
    """
    values = np.array(values, dtype=float)
    mean, std = np.mean(values), np.std(values, ddof=1)
    sdom = std / np.sqrt(len(values))
    print(f'N = {len(values)},  mean = {mean:.5g},  s = {std:.3g},  SDOM = {sdom:.3g},  '
          f'min = {np.min(values):.5g},  max = {np.max(values):.5g}')
    return mean, std, sdom


# %% Area and slope from measured points
def area_under(x, y):
    """Area under measured points (trapezoids), for an integral without a formula.

    Formula: sum of (y_i + y_(i+1))/2 * (x_(i+1) - x_i)
             F(x) -> work, F(t) -> impulse, v(t) -> displacement, P(t) -> energy, p(V) -> work by the gas
    x, y  arrays, x in order
    Returns the area.
    Example: area_under([0, 1, 2, 3], [0, 10, 20, 30])   # -> 45.0
    """
    x, y = np.array(x, dtype=float), np.array(y, dtype=float)
    return np.sum((y[1:] + y[:-1]) / 2 * np.diff(x))


def slope_of(x, y):
    """Slope dy/dx at every measured point.

    Formula: np.gradient(y, x): x(t) -> v, v(t) -> a, -U(x) -> F, -flux(t) -> emf
    x, y  arrays, x in order
    Returns an array with one slope per point.
    Example: slope_of([0, 1, 2, 3], [0, 2, 4, 6])   # -> [2. 2. 2. 2.]
    """
    return np.gradient(np.array(y, dtype=float), np.array(x, dtype=float))


# %% Save the results
def save_table(filename, **columns):
    """Save arrays as the columns of a .xlsx or .csv file (a file with that name is replaced).

    filename  'result.xlsx' or 'result.csv' (semicolons and decimal commas, as Danish Excel wants)
    columns   name=array, e.g. k=k, T=T
    Returns the table.
    Example: save_table('result.csv', k=[1.2, 1.5], T=[2.56, 2.29])   # -> writes result.csv
    """
    import pandas as pd
    table = pd.DataFrame(columns)
    if filename.lower().endswith('.xlsx'):
        table.to_excel(filename, index=False)
    else:
        table.to_csv(filename, index=False, sep=';', decimal=',', encoding='utf-8-sig')
    print('saved', os.path.abspath(filename))
    return table


if __name__ == "__main__":
    k = np.array([1.2, 1.5, 2.2, 2.4, 3.4])
    T = np.array([2.56, 2.29, 1.89, 1.81, 1.52])

    print('--- Exam June 2025, Q3: T is proportional to k^alpha, find alpha ---')
    fit = fit_relation(k, T, 'power')
    print(f'alpha = {fit["alpha"].n:.2f}   (compendium: -0.50, answer E)')

    print('\n--- The same data when the relation is not given: compare them ---')
    compare_relations(k, T)

    print('\n--- Use the fit: T at k = 3.0, and the k that gives T = 2.00 ---')
    print(f'T = {predict_y(fit, "power", 3.0):.2f},  k = {find_x(fit, "power", 2.00, 0.1, 10):.2f}')

    print('\n--- Mass on a spring: T = 2 pi sqrt(m/k), so C = 2 pi sqrt(m) and m = (C/(2 pi))^2 ---')
    print(f'm = {((fit["C"] / (2 * np.pi))**2).n:.3f} kg   (when T is in s and k in N/m)')

    print('\n--- The same data from a Danish file: title, names, units, semicolons, decimal commas ---')
    text = 'Svingning;\nk;T\n(N/m);(s)\n1,2;2,56\n1,5;2,29\n2,2;1,89\n2,4;1,81\n3,4;1,52\n'
    table = read_table(io.StringIO(text))              # for a real file: read_table('data.xlsx')
    k, T = get_columns(table, 'k', 'T')
    fit_relation(k, T, 'power')

    print('\n--- One answer per row: the mass from each pair (k, T), then the mean ---')
    m = solve_rows('T = 2*pi*sqrt(m/k)', 'm', T=T, k=k)
    print('m =', np.round(m, 4), 'kg')
    column_statistics(m)

    print('\n--- A formula for every row: kinetic energy for m = 0.20 kg and a list of speeds ---')
    v = np.array([1.0, 2.0, 3.0])
    print('K =', 1 / 2 * 0.20 * v**2, 'J   (0.1, 0.4, 0.9)')

    print('\n--- Work from measured F(x) = 10 x: the area is 45 J ---')
    print('W =', area_under([0, 1, 2, 3], [0, 10, 20, 30]), 'J')
