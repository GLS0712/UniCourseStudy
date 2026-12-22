"""
Template for a question with a lot of data: change step 1, 2 and 3, then run the whole file.

It is plain code in the style of the Data analysis notebook and does not need the other files, so you can
copy it into a notebook or change anything in it. As it stands it solves exam June 2025, Q3 (alpha = -0.50).

Packages: numpy, scipy, matplotlib; pandas for files; openpyxl for .xlsx (xlrd for old .xls).
"""
import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import curve_fit

# %% STEP 1: where the numbers come from   <-- CHANGE
SOURCE = 'typed'      # 'typed', 'excel' or 'text' (.csv, .txt, .dat)

# for 'typed': paste the arrays here
x = np.array([1.2, 1.5, 2.2, 2.4, 3.4])            # k
y = np.array([2.56, 2.29, 1.89, 1.81, 1.52])       # T

# for 'excel' and 'text': the file and where the numbers are in it
FILE = 'example_data/oscillation.xlsx'   # next to this file, or the whole path: r'C:\Users\you\Downloads\data.xlsx'
SHEET = 0             # excel: 0 = first sheet, or its name 'Sheet1'
SKIP_ROWS = 0         # number of lines above the first line you need (titles)
X_COLUMN = 0          # 0 = first column, 1 = second, ...
Y_COLUMN = 1
SEPARATOR = ';'       # text: ';'  or  ','  or  '\t' (tab)  or  r'\s+' (spaces)
DECIMAL = ','         # text: ',' in Danish files (2,56), '.' in English ones (2.56)

if SOURCE != 'typed':
    import os
    import pandas as pd
    print('looking in the folder:', os.getcwd())
    if SOURCE == 'excel':
        df = pd.read_excel(FILE, sheet_name=SHEET, skiprows=SKIP_ROWS, header=None)
    else:
        df = pd.read_csv(FILE, sep=SEPARATOR, decimal=DECIMAL, skiprows=SKIP_ROWS, header=None)
    print(df.head(8))                                                # check: are these the right columns?
    if SOURCE == 'text' and DECIMAL == ',':
        df = df.replace(',', '.', regex=True)                        # columns with a name on top are still text
    x = pd.to_numeric(df.iloc[:, X_COLUMN], errors='coerce').to_numpy()   # names and units become nan
    y = pd.to_numeric(df.iloc[:, Y_COLUMN], errors='coerce').to_numpy()
    ok = np.isfinite(x) & np.isfinite(y)                             # leave out rows without numbers
    x, y = x[ok], y[ok]
# Each quantity is a row instead of a column? Add  df = df.T  after the read line.
# Only some of the rows?  x, y = x[0:20], y[0:20]   or   ok = x > 0.5;  x, y = x[ok], y[ok]

# %% STEP 2: units and names   <-- CHANGE
x = x * 1             # to SI: cm -> * 1e-2, g -> * 1e-3, ms -> * 1e-3, km/h -> / 3.6, Celsius -> + 273.15
y = y * 1
XLABEL = '$k$'
YLABEL = '$T$'
print(len(x), 'points')
print('x =', x)
print('y =', y)

# %% STEP 3: what to find   <-- CHANGE
FIND = 'power'        # 'power'        y = C x^alpha      "y is proportional to x^alpha"
#                       'line'         y = A + B x        slope B and intercept A
#                       'exponential'  y = A e^(B x)      decay, growth
#                       'own'          your own formula in f below
#                       'none'         no fit, only calculate for each value (step 4)


def f(x, A, B):       # for 'own': any formula, with the unknowns after x (add C, D, ... if you need more)
    return A * np.sqrt(x) + B


GUESS = [1, 1]        # for 'own': a rough guess for each unknown, in the same order

if FIND == 'power':                       # ln y = ln C + alpha ln x: a straight line in the logarithms
    alpha, lnC = np.polyfit(np.log(x), np.log(y), 1)
    C = np.exp(lnC)
    y_fit = lambda x: C * x**alpha
    print(f'alpha = {alpha:.3f},  C = {C:.4g}')
if FIND == 'line':
    B, A = np.polyfit(x, y, 1)
    y_fit = lambda x: A + B * x
    print(f'slope B = {B:.4g},  intercept A = {A:.4g}')
if FIND == 'exponential':                 # ln y = ln A + B x
    B, lnA = np.polyfit(x, np.log(y), 1)
    A = np.exp(lnA)
    y_fit = lambda x: A * np.exp(B * x)
    print(f'A = {A:.4g},  B = {B:.4g}')
if FIND == 'own':
    param, cov = curve_fit(f, x, y, p0=GUESS)
    y_fit = lambda x: f(x, *param)
    print('parameters   ', param)
    print('uncertainties', np.sqrt(np.diag(cov)))

# %% STEP 4: calculate more, one value per row   <-- CHANGE (remove the # in front of the lines you need)
# z = 2 * np.pi / y                       # a formula on the whole column, here omega = 2 pi/T
# print('z =', z)
# print('mean', np.mean(z), ' standard deviation', np.std(z, ddof=1), ' of the mean', np.std(z, ddof=1)/np.sqrt(len(z)))
# print('largest y', np.max(y), 'at x =', x[np.argmax(y)])
# print('area under the curve', np.sum((y[1:] + y[:-1])/2*np.diff(x)))   # work from F(x), distance from v(t)
# print('slope at each point', np.gradient(y, x))                       # a from v(t)
# print('y at x = 3.0:', y_fit(3.0))                                    # from the fit

# %% Plot: the curve should go through the points
plt.figure()
plt.plot(x, y, 'bo', label='data')
if FIND != 'none':
    x_values = np.linspace(np.min(x), np.max(x), 200)
    plt.plot(x_values, y_fit(x_values), 'r--', label='fit')
plt.xlabel(XLABEL)
plt.ylabel(YLABEL)
plt.grid()
plt.legend()
plt.show()
