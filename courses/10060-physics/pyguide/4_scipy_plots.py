# The NumPy & SymPy guide, part 4: the other packages the course uses next to them.
# part: SciPy, plots and ±

# %% [group] SciPy: fits, integrals and simulation

# %% curve_fit
# id: sc-curve-fit
# fn: param, cov = curve_fit(f, x, y, p0=None, sigma=dy, absolute_sigma=True)
# for: Fit your own formula to data. The first input of f must be x, and the rest are the constants to find.
# words: regression fit model parameters konstanter tilpasning covariance sigma weighted
# note: sigma=dy uses the uncertainty of each point. absolute_sigma=True says that they are real uncertainties and not just weights.
# see: line-fit any-fit np-diag cmp:exp-fit-check
# expect: g = 9.8
import numpy as np
from scipy.optimize import curve_fit

h = np.array([0.50, 1.00, 1.50, 2.00])           # m
t = np.array([0.320, 0.450, 0.554, 0.637])       # s
dt = np.full(4, 0.005)

def f(h, g):
    return np.sqrt(2*h/g)

param, cov = curve_fit(f, h, t, p0=[10], sigma=dt, absolute_sigma=True)
print(f'g = {param[0]:.2f} ± {np.sqrt(cov[0, 0]):.2f} m/s^2')

# %% trapezoid
# id: sc-trapezoid
# fn: trapezoid(y, x)
# for: Area under data points.
# words: area integral numerical areal trapz work p V
# note: y first, then x. If x goes down (a gas being compressed), the area is negative, which is right for W.
# see: area-table sc-cumtrapz np-trapezoid
# expect: W = 300.0 J
import numpy as np
from scipy.integrate import trapezoid

V = np.array([1.0, 2.0, 3.0]) * 1e-3          # L -> m^3
p = np.array([2.0, 1.5, 1.0]) * 1e5           # Pa
print('W =', round(trapezoid(p, V), 3), 'J')

# %% cumulative_trapezoid
# id: sc-cumtrapz
# fn: cumulative_trapezoid(y, x, initial=0)
# for: The area so far at every point: from a table of a(t) to v(t), and once more to x(t).
# words: running integral velocity from acceleration position from velocity a(t) v(t) x(t) kumuleret stamfunktion sensor data
# note: initial=0 makes the result as long as the list. Then add the start value.
# see: area-table slope-table np-sum
# expect: v = [5. 7. 9. 9. 5.]
import numpy as np
from scipy.integrate import cumulative_trapezoid

t = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
a = np.array([2.0, 2.0, 2.0, -2.0, -6.0])
v = 5.0 + cumulative_trapezoid(a, t, initial=0)       # v0 = 5 m/s
x = 0.0 + cumulative_trapezoid(v, t, initial=0)
print('v =', v)
print('x =', x)

# %% quad
# id: sc-quad
# fn: value, error = quad(f, a, b)
# for: The integral of a formula, as a number, when SymPy can't do it.
# words: integral numerical definite bestemt integral pendulum period
# note: You get two numbers. The second is how far off it may be.
# see: sp-integrate
# expect: 1.7
import numpy as np
from scipy.integrate import quad

# Exact period of a pendulum: L = 0.70 m, let go at 45 degrees
L, g, th0 = 0.70, 9.82, np.radians(45)
k = np.sin(th0 / 2)
value, error = quad(lambda u: 1 / np.sqrt(1 - k**2 * np.sin(u)**2), 0, np.pi/2)
print('T =', round(4 * np.sqrt(L/g) * value, 3), 's')
print('small angles:', round(2*np.pi * np.sqrt(L/g), 3), 's')

# %% solve_ivp
# id: sc-solve-ivp
# fn: sol = solve_ivp(f, [t0, t1], start, t_eval=..., events=...)
# for: Simulate a motion step by step. sol.t is the times and sol.y has one row per variable.
# words: simulate differential equation ode event stop land hits ground bevægelse simulering terminal
# note: An event is a function that is 0 when something happens, here when y = 0. With terminal = True the simulation stops there.
# note: Projectile with drag: the list is [x, y, vx, vy], and f gives [vx, vy, ax, ay].
# see: simulate sp-dsolve cmp:eom-events code:simulation.py:projectile_quadratic_drag
# expect: lands at t = 
import numpy as np
from scipy.integrate import solve_ivp

g, k = 9.82, 0.02                       # k = D/m in 1/m
def f(t, s):
    x, y, vx, vy = s
    v = np.hypot(vx, vy)
    return [vx, vy, -k*v*vx, -g - k*v*vy]

def ground(t, s):
    return s[1]                         # the height y
ground.terminal, ground.direction = True, -1

start = [0, 0, 20*np.cos(np.radians(45)), 20*np.sin(np.radians(45))]
sol = solve_ivp(f, [0, 10], start, events=ground, max_step=0.01)
print('lands at t =', round(sol.t[-1], 2), 's, x =', round(sol.y[0, -1], 1), 'm')
print('without drag: x =', round(20**2 / g, 1), 'm')

# %% brentq
# id: sc-brentq
# fn: brentq(f, a, b)
# for: The number x between a and b where f(x) = 0. Safe and quick, when you know roughly where it is.
# words: root zero find numerical nulpunkt crossing intersection equation
# note: f(a) and f(b) must have different signs. If not: "f(a) and f(b) must have different signs", so try other limits.
# note: To solve left = right, use f(x) = left − right.
# see: solve-numeric sp-nsolve
# expect: 0.7391
import numpy as np
from scipy.optimize import brentq

print(round(brentq(lambda x: np.cos(x) - x, 0, 1), 4))

# %% fsolve
# id: sc-fsolve
# fn: fsolve(f, guess)
# for: Like brentq but from a guess, and it can handle several unknowns at once.
# words: root equations system numerical ligninger nulpunkt several unknowns
# note: Put the answer back into the equations and check. fsolve can stop at something that isn't a solution.
# see: sc-brentq solve-system
# expect: [60. 11.]
import numpy as np
from scipy.optimize import fsolve

# A throw lands after 1.9405 s, 10.6728 m away: which angle and speed?
def f(s):
    angle, v = s
    a = np.radians(angle)
    return [v*np.cos(a)*1.9405 - 10.6728, 2*v*np.sin(a)/9.82 - 1.9405]

print(np.round(fsolve(f, [50, 10]), 2))

# %% minimize_scalar
# id: sc-minimize
# fn: minimize_scalar(f, bounds=(a, b), method='bounded')
# for: The x that makes f smallest. For the largest, use −f.
# words: optimum maximum minimum best angle optimise største mindste
# see: max-min
# expect: 40.3
import numpy as np
from scipy.optimize import minimize_scalar

# Best angle for a throw from 2 m above the ground, 10 m/s
def R(angle):
    a, v, h, g = np.radians(angle), 10, 2, 9.82
    return v*np.cos(a) * (v*np.sin(a) + np.sqrt((v*np.sin(a))**2 + 2*g*h)) / g

best = minimize_scalar(lambda angle: -R(angle), bounds=(0, 90), method='bounded')
print('best angle:', round(best.x, 1), 'degrees, range:', round(R(best.x), 2), 'm')

# %% Physical constants: scipy.constants
# id: sc-constants
# fn: from scipy import constants as c
# for: Constants with many digits. In the exam, use the values from the exam paper if it gives them.
# words: constants G k_B e epsilon0 mu0 R avogadro electron mass konstanter naturkonstanter
# note: c.g is 9.80665, not the 9.82 the course uses.
# see: code:constants.py
# expect: 8.854e-12
from scipy import constants as c

print(f'G = {c.G:.4g}, R = {c.R:.4g}, k_B = {c.k:.4g}')
print(f'e = {c.e:.4g}, eps0 = {c.epsilon_0:.4g}, mu0 = {c.mu_0:.4g}')
print(f'm_e = {c.m_e:.4g}, m_p = {c.m_p:.4g}, N_A = {c.N_A:.4g}')

# %% [group] Plots with matplotlib

# %% plt.plot
# id: plt-plot
# fn: plt.plot(x, y, 'o'), plt.plot(x, y, '-')
# for: Points for data ('o'), a line for a formula ('-').
# words: graph draw figure curve tegn graf plot axis label legend akser xlabel ylabel grid
# note: Use many points (np.linspace) for the formula, so that the curve is smooth.
# note: To save the picture, write plt.savefig('plot.png') before plt.show().
# see: np-linspace plt-errorbar
import numpy as np
import matplotlib.pyplot as plt

t = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
v = np.array([3.1, 4.9, 7.0, 9.1, 10.9])
a, v0 = np.polyfit(t, v, 1)
tt = np.linspace(0, 4, 100)

plt.plot(t, v, 'o', label='data')
plt.plot(tt, v0 + a*tt, '-', label='fit')
plt.xlabel('$t$ (s)')
plt.ylabel('$v$ (m/s)')
plt.legend()
plt.grid()
plt.show()

# %% plt.errorbar
# id: plt-errorbar
# fn: plt.errorbar(x, y, yerr=dy, xerr=dx, fmt='o', capsize=4)
# for: Data points with their uncertainty.
# words: error bars uncertainty usikkerhed fejlbjælker plot
# note: A good fit goes through about two thirds of the bars.
# see: plt-plot line-fit cmp:exp-fit-check
import numpy as np
import matplotlib.pyplot as plt

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.1, 3.9, 6.3, 7.8])
plt.errorbar(x, y, yerr=0.3, fmt='o', capsize=4)
plt.plot(x, 2*x, '--')
plt.xlabel('$x$ (m)')
plt.ylabel('$F$ (N)')
plt.show()

# %% plt.loglog, plt.semilogy
# id: plt-loglog
# fn: plt.loglog(x, y, 'o'), plt.semilogy(x, y, 'o')
# for: Which kind of formula is it? A straight line in loglog means a power law. A straight line in semilogy means an exponential.
# words: logarithmic axis power law exponential logaritmisk akse potens eksponentiel straight line
# see: power-law any-fit cmp:exp-powerlaw
import numpy as np
import matplotlib.pyplot as plt

k = np.array([1.2, 1.5, 2.2, 2.4, 3.4])
T = np.array([2.56, 2.29, 1.89, 1.81, 1.52])
kk = np.linspace(1.1, 3.6, 50)
plt.loglog(k, T, 'o')
plt.loglog(kk, 2.80 * kk**-0.5, '-')
plt.xlabel('$k$')
plt.ylabel('$T$')
plt.show()

# %% plt.hist
# id: plt-hist
# fn: plt.hist(x, bins=20)
# for: See how repeated measurements are spread out.
# words: histogram distribution fordeling normal spredning
# see: np-histogram np-std cmp:unc-normal
import numpy as np
import matplotlib.pyplot as plt

x = np.random.default_rng(1).normal(9.82, 0.05, 500)
plt.hist(x, bins=20, edgecolor='white')
plt.xlabel('$g$ (m/s$^2$)')
plt.ylabel('number')
plt.show()

# %% Several graphs above each other: plt.subplots
# id: plt-subplots
# fn: fig, ax = plt.subplots(2, 1, sharex=True)
# for: x(t), v(t) and a(t) with the same time axis, to match graphs in a question.
# words: several graphs subplot x(t) v(t) a(t) flere grafer figure match
# note: On ax the names are ax.set_xlabel and ax.set_ylabel, with set_ in front.
# see: plt-plot sc-cumtrapz
import numpy as np
import matplotlib.pyplot as plt

t = np.linspace(0, 6, 200)
v = np.where(t < 4, 3*t, 12.0)
a = np.where(t < 4, 3.0, 0.0)
fig, ax = plt.subplots(2, 1, sharex=True)
ax[0].plot(t, v)
ax[0].set_ylabel('$v$ (m/s)')
ax[1].plot(t, a)
ax[1].set_ylabel('$a$ (m/s$^2$)')
ax[1].set_xlabel('$t$ (s)')
plt.show()

# %% [group] uncertainties: numbers with ±

# %% ufloat
# id: un-ufloat
# fn: x = ufloat(3.0, 0.1); x.nominal_value, x.std_dev
# for: A number with an uncertainty that follows along in every calculation.
# words: uncertainty plus minus usikkerhed nominal std_dev propagate
# note: '{:.1u}'.format(x) shows the uncertainty with 1 digit, .2u with 2.
# see: propagation-quick propagation un-arrays
# expect: 0.0+/-0
from uncertainties import ufloat

x = ufloat(3.0, 0.1)
g = ufloat(9.82, 0.01)
E = x**2 * g
print(E)
print('{:.2u}'.format(E))
print(E.nominal_value, E.std_dev)
print(x - x)                # the same measurement: it knows that this is exactly 0

# %% A whole list with ±: unumpy
# id: un-arrays
# fn: unp.uarray(values, uncertainties)
# for: The same as ufloat, for an array.
# words: array list uncertainties usikkerhed unumpy uarray many values
# note: Use unp.sqrt, unp.sin and unp.log on these, not np.sqrt.
# see: un-ufloat formula-on-list
# expect: dK = [0.3  0.45 1.2 ]
import numpy as np
from uncertainties import unumpy as unp

v = unp.uarray([2.0, 3.0, 4.0], [0.1, 0.1, 0.2])
K = 0.5 * 1.5 * v**2
print('K  =', np.round(unp.nominal_values(K), 2), 'J')
print('dK =', np.round(unp.std_devs(K), 2), 'J')

# %% Read Excel and other files
# id: py-files
# fn: pd.read_excel('data.xlsx'), pd.read_csv('data.csv', sep=';', decimal=',')
# for: Data given as a file. pandas reads it into a table, and to_numpy() gives you the array.
# words: excel xlsx csv file pandas read import data fil indlæs regneark read_excel
# note: The file must be in the same folder as your notebook, or you need the whole path.
# note: Look at df.head() first, so you know the column names.
# see: np-genfromtxt formula-on-list code:data_template.py code:data_files.py:read_table
# expect: ['t (s)', 'v (m/s)']
import io
import pandas as pd

# io.StringIO plays the part of a file here. With a real file, write its name instead
file = io.StringIO('t (s);v (m/s)\n0,0;3,1\n1,0;4,9\n2,0;7,0')
df = pd.read_csv(file, sep=';', decimal=',')
print(list(df.columns))
t = df['t (s)'].to_numpy()
v = df.iloc[:, 1].to_numpy()         # or by number: the second column
print(t, v)
