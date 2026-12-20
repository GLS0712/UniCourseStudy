"""
Work and energy (compendium chapter "Work and energy", 15-work; spring lectures 8 and 9).

Covers: work by a constant force (scalar and vector dot product), work by gravity,
work by a varying force F(x) (trapezoid integration), work along a path (sympy line
integral, like the "Work and Energy" notebook), kinetic energy and the work-energy
theorem, springs (work, energy, max compression, hanging spring, finding k),
power, potential energy, force from potential F = -dU/dx and equilibrium points,
the Lennard-Jones potential, conservation of mechanical energy, the extended
energy theorem K1 + U1 + W_other = K2 + U2 (heat from friction / drag),
bungee jump energies, pumped hydro storage and the Betz limit for wind turbines.

Rule of thumb: asked for a speed at a position, a height or a heat -> energy.
Asked for a time or an acceleration -> forces (Newton).
"""
from constants import *
import numpy as np
import sympy as sp
from sympy import symbols, Matrix, Eq, solve, Rational, integrate
from scipy.integrate import trapezoid, solve_ivp
from scipy.optimize import fsolve
import matplotlib.pyplot as plt


# %% Work done by a constant force   [compendium: work-def]
def work_constant_force(F, s, phi_deg=0):
    """Work done by a constant force F along a straight displacement s.

    Formula: W = F*s*cos(phi)
    F        size of the force (N)
    s        length of the displacement (m)
    phi_deg  angle between force and displacement (degrees). 0: helps, 90: no work, 180: against
    Returns W (J).
    Example: work_constant_force(5000, 20, 36.9)   # -> 79968 J (the sled's rope, about 80.0 kJ)
    """
    phi = deg_to_rad(phi_deg)          # numpy wants radians
    return F * s * np.cos(phi)


def work_vector(F_vec, dr_vec):
    """Work done by a constant force vector over a displacement vector (dot product).

    Formula: W = F . dr = Fx*dx + Fy*dy (+ Fz*dz)
    F_vec   force as a list, e.g. [Fx, Fy] (N)
    dr_vec  displacement as a list, e.g. [dx, dy] (m)
    Returns W (J).
    Example: work_vector([0, -0.45*9.82], [3.0, 2.5])   # -> -11.05 J
    """
    return float(np.dot(F_vec, dr_vec))


def work_gravity_vector_symbolic(m_val=0.45, L_val=3.0, H_val=2.5, g_val=g):
    """Work by gravity when an object moves L to the right and H up, with sympy vectors (notebook).

    Formula: W = F . dr,  F = (0, -m g),  dr = (L, H)  ->  W = -m g H
    m_val  mass (kg),  L_val  horizontal move (m),  H_val  vertical move (m),  g_val (m/s^2)
    Prints the vectors and the symbolic work. Change F or dr below for another force.
    Returns W (J) as a float.
    Example: work_gravity_vector_symbolic(0.45, 3.0, 2.5)   # -> -11.05 J
    """
    L, H, m, g_s = symbols('L H m g')
    dr = Matrix([L, H])                # displacement vector
    F = Matrix([0, -m * g_s])          # force of gravity
    W = F.dot(dr)                      # work = dot product
    print('dr =', dr.T, '  F =', F.T, '  W =', W)
    W_val = float(W.subs({L: L_val, H: H_val, m: m_val, g_s: g_val}))
    print(f'Work = {W_val:.2f} J')
    return W_val


def work_gravity(m, y1, y2, g=g):
    """Work done by gravity when an object goes from height y1 to y2 (any path).

    Formula: W_grav = -m*g*(y2 - y1)
    m   mass (kg)
    y1  start height (m)
    y2  end height (m)
    Returns W (J): positive when it moves down, negative when it moves up.
    Example: work_gravity(2.0, 5.0, 0.0)   # -> 98.2 J
    """
    return -m * g * (y2 - y1)


# %% Work done by a varying force   [compendium: work-var]
def work_from_force_function(F_func, x1, x2, n=10001):
    """Work done by a position-dependent force F(x) from x1 to x2 (area under F-x curve).

    Formula: W = integral_{x1}^{x2} F(x) dx   (trapezoid rule like the notebook)
    F_func  a Python function F(x) in N (may use if/else, it is vectorized here)
    x1, x2  start and end position (m)
    n       number of points
    Returns W (J).
    Example: work_from_force_function(lambda x: 3*x, 0, 2)   # -> 6.0 J
    """
    x = np.linspace(x1, x2, n)
    F = np.vectorize(F_func)(x)        # vectorize so if/else works on arrays
    return trapezoid(F, x)


def work_from_data(F_values, x_values):
    """Work from measured (x, F) points: area under the F-x graph by trapezoids.

    Formula: W = sum of trapezoids = trapezoid(F, x)
    F_values  forces (N)
    x_values  positions (m)
    Returns W (J).
    Example: work_from_data([0, 6, 6, 0], [0, 6, 8, 10])   # -> 36.0 J
    """
    return trapezoid(F_values, x_values)


def notebook_piecewise_force(x):
    """The notebook's piecewise linear force F(x): rises, flat, falls.

    Formula: F = x for x < 6;  F = 6 for 6 <= x < 8;  F = 6 - 3(x - 8) for x >= 8
    x  position (m)
    Returns F (N).
    Example: notebook_piecewise_force(9)   # -> 3 N
    """
    if x < 6:
        return x
    elif x < 8:
        return 6
    else:
        return 6 - 3 * (x - 8)


def work_along_path_symbolic(x_t, y_t, Fx, Fy, t0=0, t1=1, values=None):
    """Work along a curved path (line integral) with sympy, like the notebook.

    Formula: W = integral F . dr = integral_{t0}^{t1} F(r(t)) . v(t) dt,  v = dr/dt
    x_t, y_t  the path as strings in the parameter t, e.g. '10*t', '20*t'
    Fx, Fy    force components as strings (may use x, y, t, m, g, ...), e.g. '0', '-m*g'
    t0, t1    parameter interval
    values    optional dict of numbers to insert, e.g. {'m': 0.45, 'g': 9.82}
    Returns W as a sympy expression (or a number if values are given).
    Example: work_along_path_symbolic('t', '2*t**2', '0', '-m*g')   # -> -2*g*m
    """
    t, x, y = symbols('t x y')
    x_expr = sp.sympify(x_t)
    y_expr = sp.sympify(y_t)
    r = Matrix([x_expr, y_expr])                       # position vector along path
    v = r.diff(t)                                      # velocity dr/dt
    F = Matrix([sp.sympify(Fx), sp.sympify(Fy)]).subs({x: x_expr, y: y_expr})  # force on the path
    W = integrate(F.dot(v), (t, t0, t1))               # work as integral of F . v dt
    print('r(t) =', r.T, '  v(t) =', v.T, '  F =', F.T, '  W =', sp.simplify(W))
    if values:
        W = W.subs({symbols(k): val for k, val in values.items()})
    return sp.simplify(W)


def plot_work_vs_x(F_func, x1, x2, n=1000):
    """Plot F(x) and the accumulated work W(x) = integral from x1 to x (notebook figure).

    Formula: W(x) = integral_{x1}^{x} F dx
    F_func  force function F(x) (N)
    x1, x2  interval (m)
    Returns None (shows two figures).
    Example: plot_work_vs_x(notebook_piecewise_force, 0, 10)   # -> None (plots)
    """
    x = np.linspace(x1, x2, n)
    F = np.vectorize(F_func)(x)
    W = [trapezoid(F[0:i + 1], x[0:i + 1]) for i in range(len(x))]
    plt.figure()
    plt.plot(x, F, 'r-')
    plt.xlabel('$x$ (m)'); plt.ylabel('$F$ (N)'); plt.grid()
    plt.show()
    plt.figure()
    plt.plot(x, W, 'b-')
    plt.xlabel('$x$ (m)'); plt.ylabel('$W$ (J)'); plt.grid()
    plt.show()


# %% Kinetic energy and the work-energy theorem   [compendium: work-theorem]
def kinetic_energy(m, v):
    """Kinetic energy of a body.

    Formula: K = 1/2 m v^2
    m  mass (kg)
    v  speed (m/s)
    Returns K (J).
    Example: kinetic_energy(95.3, 28.0)   # -> 37357.6 J
    """
    return 0.5 * m * v**2


def speed_from_kinetic_energy(m, K):
    """Speed from kinetic energy.

    Formula: v = sqrt(2K/m)
    m  mass (kg)
    K  kinetic energy (J)
    Returns v (m/s).
    Example: speed_from_kinetic_energy(0.45, 36.0)   # -> 12.65 m/s
    """
    return np.sqrt(2 * K / m)


def speed_after_work(m, v1, W_total):
    """Speed after a total work W_total has been done (work-energy theorem).

    Formula: W_tot = 1/2 m v2^2 - 1/2 m v1^2  ->  v2 = sqrt(v1^2 + 2 W_tot/m)
    m        mass (kg)
    v1       start speed (m/s)
    W_total  work of ALL forces together (J)
    Returns v2 (m/s).
    Example: speed_after_work(0.45, 0.0, 36.0)   # -> 12.65 m/s
    """
    return np.sqrt(v1**2 + 2 * W_total / m)


def speed_from_work_fsolve(m, W, v_guess=1.0):
    """Speed from W = 1/2 m v^2 solved numerically with fsolve (notebook style).

    Formula: f(v) = 1/2 m v^2 - W = 0
    m        mass (kg)
    W        work done from rest (J)
    v_guess  start guess for fsolve (m/s)
    Returns v (m/s). Edit f(v) for other energy equations.
    Example: speed_from_work_fsolve(0.45, 36.0)   # -> 12.65 m/s
    """
    def f(v):
        return 1 / 2 * m * v**2 - W
    v = fsolve(f, v_guess)
    return float(v[0])


def pulley_boxes_total_work(m_table, m_hang, d, mu_k=0.0, g=g):
    """Total work on each box of a table box tied over a pulley to a hanging box.

    Formula: a = (m_hang - mu_k m_table) g / (m_table + m_hang),  W_i = m_i a d (= Delta K_i)
    m_table  box on the table (kg)
    m_hang   hanging box (kg)
    d        distance moved (m)
    mu_k     friction coefficient on the table
    Returns (W_table, W_hang) in J.
    Example: pulley_boxes_total_work(8.0, 6.0, 2.0)   # -> (67.3, 50.5) J
    """
    a = (m_hang - mu_k * m_table) * g / (m_table + m_hang)   # common acceleration
    return m_table * a * d, m_hang * a * d                  # total work = m a d on each


# %% Springs   [compendium: work-spring, work-osc-energy]
def spring_force(k, x):
    """Hooke's law: the force from a spring stretched x from its natural length.

    Formula: F = -k x
    k  spring constant (N/m)
    x  stretch (+) or compression (-) from natural length (m)
    Returns F (N), always back towards x = 0.
    Example: spring_force(10.0, 0.2)   # -> -2.0 N
    """
    return -k * x


def spring_force_stretched_both_ends(k, dx_A, dx_B):
    """Force on each end of a spring when A moves dx_A out and B moves dx_B out.

    Formula: F = k (dx_A + dx_B)   (only the TOTAL stretch matters, same force on both ends)
    k     spring constant (N/m)
    dx_A  how far end A moved outwards (m)
    dx_B  how far end B moved outwards (m)
    Returns F (N) on each end (A pulled towards B and B towards A).
    Example: spring_force_stretched_both_ends(100, 0.1, 0.2)   # -> 30.0 N
    """
    return k * (dx_A + dx_B)


def spring_work(k, x1, x2):
    """Work done BY the spring when its stretch changes from x1 to x2.

    Formula: W_spring = 1/2 k x1^2 - 1/2 k x2^2
    k   spring constant (N/m)
    x1  start stretch (m)
    x2  end stretch (m)
    Returns W (J). Positive when the spring relaxes.
    Example: spring_work(1460, -0.0435, 0)   # -> 1.381 J
    """
    return 0.5 * k * x1**2 - 0.5 * k * x2**2


def spring_potential_energy(k, x):
    """Elastic potential energy stored in a spring.

    Formula: U = 1/2 k x^2
    k  spring constant (N/m)
    x  stretch or compression (m)
    Returns U (J).
    Example: spring_potential_energy(800, 0.05)   # -> 1.0 J
    """
    return 0.5 * k * x**2


def spring_launch_speed(k, x, m):
    """Speed of a mass shot out by a compressed spring (horizontal, no friction).

    Formula: 1/2 k x^2 = 1/2 m v^2  ->  v = x sqrt(k/m)
    k  spring constant (N/m)
    x  compression (m)
    m  mass (kg)
    Returns v (m/s).
    Example: spring_launch_speed(1460, 0.0435, 0.075)   # -> 6.07 m/s
    """
    return x * np.sqrt(k / m)


def spring_launch_height(k, x, m, g=g):
    """Height a ball reaches when shot straight up by a spring (from compressed position).

    Formula: 1/2 k x^2 = m g h  ->  h = k x^2 / (2 m g)
    k  spring constant (N/m)
    x  compression (m)
    m  mass (kg)
    Returns h (m).
    Example: spring_launch_height(800, 0.050, 0.20)   # -> 0.509 m
    """
    return k * x**2 / (2 * m * g)


def spring_max_compression(m, v, k):
    """Maximum compression when a mass with speed v runs into a spring (no friction).

    Formula: 1/2 m v^2 = 1/2 k x^2  ->  x = v sqrt(m/k)
    m  mass (kg)
    v  speed before hitting the spring (m/s)
    k  spring constant (N/m)
    Returns x (m).
    Example: spring_max_compression(0.45, 5.0, 10.0)   # -> 1.061 m
    """
    return v * np.sqrt(m / k)


def spring_max_compression_symbolic():
    """Max compression with sympy, exactly like the notebook (work-energy theorem).

    Formula: W_spring = 0 - 1/2 k x^2 = 0 - 1/2 m v^2
    No inputs: edit the equation for a new problem.
    Returns the sympy solution for x.
    Example: spring_max_compression_symbolic()   # -> sqrt(m)*v/sqrt(k)
    """
    m, k, v, x = sp.symbols('m k v x', positive=True)
    eq = Eq(0 - Rational(1, 2) * k * x**2, 0 - Rational(1, 2) * m * v**2)
    print(eq)
    sol = solve(eq, x)
    print('x =', sol[0])
    return sol[0]


def spring_oscillator_max_speed(k, m, A):
    """Largest speed of a mass on a spring with amplitude A (at the equilibrium).

    Formula: 1/2 k A^2 = 1/2 m v_max^2  ->  v_max = A sqrt(k/m)
    k  spring constant (N/m)
    m  mass (kg)
    A  amplitude (m)
    Returns v_max (m/s).
    Example: spring_oscillator_max_speed(10.0, 0.45, 0.30)   # -> 1.414 m/s
    """
    return A * np.sqrt(k / m)


def hanging_spring_lowest_point(m, k, g=g):
    """A mass hung on an unstretched spring and released from rest: how far it drops.

    Formula: m g h - 1/2 k h^2 = 0  ->  h_lowest = 2 m g / k   (equilibrium at m g / k)
    m  mass (kg)
    k  spring constant (N/m)
    Returns (h_lowest, h_equilibrium) in m below the start.
    Example: hanging_spring_lowest_point(0.345, 10.5)   # -> (0.645, 0.323) m
    """
    h_lowest = 2 * m * g / k       # turning point: all of m g h stored in the spring
    h_eq = m * g / k               # where k h = m g (oscillates around this)
    return h_lowest, h_eq


def hanging_spring_symbolic():
    """Lowest point of a hanging spring with sympy (notebook): W_grav + W_spring = 0.

    Formula: m g h - 1/2 k h^2 = 0
    No inputs: edit the equation for a new problem.
    Returns the list of sympy solutions for h ([0, 2*g*m/k]).
    Example: hanging_spring_symbolic()   # -> [0, 2*g*m/k]
    """
    m, g_s, k, h = sp.symbols('m g k h')
    eq = Eq(m * g_s * h - Rational(1, 2) * k * h**2, 0)
    print(eq)
    sol = solve(eq, h)
    print('h =', sol)
    return sol


def plot_hanging_spring_motion(m=0.345, k=10.5, t_end=10, g=g):
    """Plot y(t) for a mass released on an unstretched hanging spring (notebook, solve_ivp).

    Formula: m y'' = -m g - k y,  y(0) = 0, v(0) = 0
    m      mass (kg)
    k      spring constant (N/m)
    t_end  simulation time (s)
    Returns the lowest y (m), about -2 m g / k.
    Example: plot_hanging_spring_motion(0.345, 10.5)   # -> -0.645 m
    """
    def f(t, z):
        y, v = z
        return [v, (-m * g - k * y) / m]
    t = np.linspace(0, t_end, 1000)
    sol = solve_ivp(f, [t[0], t[-1]], y0=[0, 0], t_eval=t, atol=1e-8, rtol=1e-8)
    plt.figure()
    plt.plot(t, sol.y[0], 'k-')
    plt.plot([t[0], t[-1]], [0, 0], 'r--')
    plt.plot([t[0], t[-1]], [-m * g / k, -m * g / k], 'b--', label='equilibrium')
    plt.plot([t[0], t[-1]], [-2 * m * g / k, -2 * m * g / k], 'r--', label='lowest point')
    plt.xlabel('$t$ (s)'); plt.ylabel('$y$ (m)'); plt.legend(); plt.grid()
    plt.show()
    return float(sol.y[0].min())


def spring_constant_from_drop(m, h, d, g=g):
    """Box dropped from height h onto a spring, compresses it d: speed at impact and k (notebook).

    Formula: m g h = 1/2 m v^2 ;  1/2 m v^2 + m g d = 1/2 k d^2  ->  k = 2 m g (h + d) / d^2
    m  mass of box (kg)
    h  height above the top of the spring (m)
    d  largest compression (m)
    Returns (v, k): v (m/s) just before hitting the spring, k (N/m).
    Example: spring_constant_from_drop(2.0, 0.50, 0.10)   # -> (3.13, 2357) m/s, N/m
    """
    v = np.sqrt(2 * g * h)                 # free fall
    k = 2 * m * g * (h + d) / d**2         # all lost m g (h + d) goes into the spring
    return float(v), float(k)


def spring_constant_from_drop_symbolic():
    """Notebook's sympy solution of the box dropped onto a spring.

    Formula: m g h = 1/2 m v^2 ;  1/2 m v^2 + m g d = 1/2 k d^2
    No inputs: edit the equations for a new problem.
    Returns the sympy solution list [(v, k)].
    Example: spring_constant_from_drop_symbolic()   # -> [(sqrt(2)*sqrt(g)*sqrt(h), 2*g*m*(d + h)/d**2)]
    """
    m, g_s, h, d, k, v = symbols('m g h d k v', positive=True)
    eq1 = Eq(m * g_s * h, Rational(1, 2) * m * v**2)
    eq2 = Eq(Rational(1, 2) * m * v**2 + m * g_s * d, Rational(1, 2) * k * d**2)
    print(eq1); print(eq2)
    sol = solve([eq1, eq2], [v, k])
    sol = [tuple(sp.factor(s) for s in s_) for s_ in sol]
    print('(v, k) =', sol)
    return sol


# %% Power   [compendium: work-power]
def power_force_velocity(F, v, phi_deg=0):
    """Instantaneous power delivered by a force.

    Formula: P = F . v = F v cos(phi)
    F        force (N)
    v        speed (m/s)
    phi_deg  angle between force and velocity (degrees)
    Returns P (W).
    Example: power_force_velocity(500, 25)   # -> 12500.0 W
    """
    return F * v * np.cos(deg_to_rad(phi_deg))


def average_power(W, dt):
    """Average power: work (or energy) per time.

    Formula: P_av = W / dt
    W   work or energy (J)
    dt  time (s)
    Returns P (W).
    Example: average_power(1.5e6, 1.5*3600)   # -> 277.8 W
    """
    return W / dt


def power_climb(m, h, t, g=g):
    """Average power just to lift a mass m a height h in time t (e.g. a cyclist).

    Formula: P = m g h / t
    m  mass (kg)
    h  height gained (m)
    t  time (s)
    Returns P (W).
    Example: power_climb(80, 1930, 1.5*3600)   # -> 280.8 W
    """
    return m * g * h / t


def energy_kWh_to_J(E_kWh):
    """Kilowatt-hours to joule: 1 kWh = 1000 W * 3600 s = 3.6e6 J.

    Formula: E_J = E_kWh * 3.6e6
    E_kWh  energy (kWh)
    Returns E (J).
    Example: energy_kWh_to_J(1)   # -> 3600000.0 J
    """
    return E_kWh * 3.6e6


# %% Potential energy and conservative forces   [compendium: work-conservative, work-force-potential]
def potential_energy_mgh(m, y, g=g):
    """Gravitational potential energy near the ground (zero at y = 0, you choose where).

    Formula: U = m g y
    m  mass (kg)
    y  height above the chosen zero (m)
    Returns U (J).
    Example: potential_energy_mgh(95.3, 130, g=9.81)   # -> 121536 J
    """
    return m * g * y


def force_from_potential_symbolic(U_expr, var='x'):
    """Force from a potential energy: F = -dU/dx (sympy).

    Formula: F_x = -dU/dx
    U_expr  potential energy as a string, e.g. '1/2*k*x**2' or 'm*g*y'
    var     the coordinate name (string)
    Returns F as a sympy expression (and prints it).
    Example: force_from_potential_symbolic('k*x**2/2')   # -> -k*x
    """
    x = symbols(var)
    U = sp.sympify(U_expr)
    F = -sp.diff(U, x)
    print('U =', U, '   F = -dU/d' + var + ' =', sp.simplify(F))
    return sp.simplify(F)


def equilibrium_points_symbolic(U_expr, var='x', positive=False):
    """Equilibrium points of a potential U(x) and whether they are stable (sympy).

    Formula: dU/dx = 0;  d2U/dx2 > 0: stable (minimum), < 0: unstable (maximum)
    U_expr  potential energy as a string, e.g. 'x**3 - 3*x'
    var     coordinate name
    positive  True if only x > 0 makes sense (e.g. a distance between atoms)
    Returns a list of (x_eq, 'stable'/'unstable'/'?').
    Example: equilibrium_points_symbolic('x**3 - 3*x')   # -> [(-1, 'unstable'), (1, 'stable')]
    """
    x = symbols(var, positive=True) if positive else symbols(var, real=True)
    U = sp.sympify(U_expr, locals={var: x})
    dU = sp.diff(U, x)
    d2U = sp.diff(U, x, 2)
    result = []
    for x_eq in solve(Eq(dU, 0), x):
        curv = d2U.subs(x, x_eq)
        if curv.is_positive:
            kind = 'stable'
        elif curv.is_negative:
            kind = 'unstable'
        else:
            kind = '?'
        result.append((x_eq, kind))
    print('dU/dx =', dU, '  equilibria:', result)
    return result


def lennard_jones_potential(x, U0=1.70e-21, x0=0.34e-9):
    """Lennard-Jones potential energy of two neutral atoms (default: argon).

    Formula: U(x) = 4 U0 [ (x0/x)^12 - (x0/x)^6 ]
    x   distance between atoms (m)
    U0  depth of the well (J)
    x0  distance where U = 0 (m)
    Returns U (J).
    Example: lennard_jones_potential(0.38e-9)   # -> -1.699e-21 J
    """
    return 4 * U0 * ((x0 / x)**12 - (x0 / x)**6)


def lennard_jones_force(x, U0=1.70e-21, x0=0.34e-9):
    """Force between two atoms from the Lennard-Jones potential, F = -dU/dx.

    Formula: F(x) = 4 U0 [ 12 x0^12 / x^13 - 6 x0^6 / x^7 ]   (+: repulsion)
    x   distance (m)
    U0  well depth (J)
    x0  distance where U = 0 (m)
    Returns F (N).
    Example: lennard_jones_force(0.34e-9)   # -> 1.2e-10 N
    """
    return 4 * U0 * (12 * x0**12 / x**13 - 6 * x0**6 / x**7)


def lennard_jones_equilibrium(U0=1.70e-21, x0=0.34e-9):
    """Equilibrium distance, energy and effective spring constant of the Lennard-Jones well.

    Formula: x_min = 2^(1/6) x0,  U(x_min) = -U0,  k = U''(x_min) = 72 U0 / x_min^2
    U0  well depth (J)
    x0  distance where U = 0 (m)
    Returns (x_min (m), U_min (J), k (N/m)).
    Example: lennard_jones_equilibrium()   # -> (3.816e-10 m, -1.7e-21 J, 0.84 N/m)
    """
    x_min = 2**(1 / 6) * x0
    U_min = lennard_jones_potential(x_min, U0, x0)
    k = 72 * U0 / x_min**2          # near the minimum it acts like a spring
    return x_min, U_min, k


def plot_potential_energy(U_func, x1, x2, n=1000):
    """Plot a potential energy curve U(x) and the force F = -dU/dx (numerical slope).

    Formula: F = -dU/dx
    U_func  function U(x) (J)
    x1, x2  range (m)
    Returns None (shows a figure).
    Example: plot_potential_energy(lennard_jones_potential, 0.33e-9, 0.8e-9)   # -> None (plots)
    """
    x = np.linspace(x1, x2, n)
    U = U_func(x)
    F = -np.gradient(U, x)
    fig, ax = plt.subplots(2, 1, sharex=True)
    ax[0].plot(x, U, 'b-'); ax[0].set_ylabel('$U$ (J)'); ax[0].grid()
    ax[1].plot(x, F, 'r-'); ax[1].set_ylabel('$F=-dU/dx$ (N)'); ax[1].set_xlabel('$x$ (m)'); ax[1].grid()
    plt.show()


# %% Conservation of mechanical energy   [compendium: work-conservation]
def mechanical_energy(m, v, y, k=0, x=0, g=g):
    """Total mechanical energy E = K + U_grav + U_spring.

    Formula: E = 1/2 m v^2 + m g y + 1/2 k x^2
    m  mass (kg),  v  speed (m/s),  y  height (m)
    k  spring constant (N/m),  x  spring stretch (m)
    Returns E (J).
    Example: mechanical_energy(0.20, 0, 0, k=800, x=0.05)   # -> 1.0 J
    """
    return 0.5 * m * v**2 + m * g * y + 0.5 * k * x**2


def speed_after_drop(h, v0=0, g=g):
    """Speed after dropping a height h (free fall, frictionless slide or any frictionless path).

    Formula: 1/2 m v0^2 + m g h = 1/2 m v^2  ->  v = sqrt(v0^2 + 2 g h)
    h   height dropped (m)
    v0  start speed (m/s)
    Returns v (m/s). Independent of mass and the shape of the hill.
    Example: speed_after_drop(1.0)   # -> 4.43 m/s
    """
    return np.sqrt(v0**2 + 2 * g * h)


def height_reached(v, v_top=0, g=g):
    """Height gained when a speed v is turned into potential energy.

    Formula: 1/2 m v^2 = 1/2 m v_top^2 + m g h  ->  h = (v^2 - v_top^2) / (2 g)
    v      start speed (m/s)
    v_top  speed left at the top (m/s), 0 for a vertical throw
    Returns h (m).
    Example: height_reached(10.0)   # -> 5.09 m
    """
    return (v**2 - v_top**2) / (2 * g)


def pendulum_speed_at_bottom(L, theta_deg, g=g):
    """Speed at the lowest point of a pendulum released from rest at angle theta.

    Formula: h = L (1 - cos theta),  v = sqrt(2 g h)
    L          string length (m)
    theta_deg  release angle from the vertical (degrees)
    Returns v (m/s).
    Example: pendulum_speed_at_bottom(1.0, 30)   # -> 1.62 m/s
    """
    h = L * (1 - np.cos(deg_to_rad(theta_deg)))
    return np.sqrt(2 * g * h)


def string_force_swinging_pendulum(m, R, v_bottom, theta_deg, g=g):
    """String force on a pendulum at angle theta from the bottom, given its speed at the bottom.

    Formula: v^2 = v_bottom^2 - 2 g R (1 - cos th);  T = m v^2 / R + m g cos th
    m          mass (kg)
    R          string length (m)
    v_bottom   speed at the lowest point (m/s)
    theta_deg  angle from the downward vertical (degrees); 90 = string horizontal
    Returns (T (N), v (m/s)).
    Example: string_force_swinging_pendulum(1.00, 1.00, 10.0, 90)   # -> (80.36, 8.96) N, m/s
    """
    th = deg_to_rad(theta_deg)
    v2 = v_bottom**2 - 2 * g * R * (1 - np.cos(th))   # energy conservation
    T = m * v2 / R + m * g * np.cos(th)               # radial Newton: T - m g cos th = m v^2/R
    return float(T), float(np.sqrt(v2))


def energy_equation_symbolic(lhs, rhs, unknown, values=None):
    """Solve any energy equation  lhs = rhs  for one unknown with sympy.

    Formula: e.g. K1 + U1 + W_other = K2 + U2, written as strings
    lhs, rhs  strings like 'm*g*h' and 'm*v**2/2 + k*x**2/2'
    unknown   the symbol to solve for, e.g. 'v'
    values    optional dict of numbers, e.g. {'m': 2, 'g': 9.82, 'h': 1.5}
    Returns the list of solutions (symbolic, or numbers if values are given).
    Example: energy_equation_symbolic('m*g*h', 'm*v**2/2', 'v', {'g': 9.82, 'h': 1.0})   # -> [4.43]
    """
    names = sp.sympify(lhs).free_symbols | sp.sympify(rhs).free_symbols
    pos = {s.name: symbols(s.name, positive=True) for s in names}   # positive: drops minus roots
    eq = Eq(sp.sympify(lhs, locals=pos), sp.sympify(rhs, locals=pos))
    print(eq)
    sol = solve(eq, pos[unknown])
    print(unknown, '=', sol)
    if values:
        sol = [float(s.subs({pos[k]: v for k, v in values.items()})) for s in sol]
        print(unknown, '=', sol)
    return sol


def torricelli_speed(h, g=g):
    """Speed of water out of a hole a depth h below the surface (Torricelli).

    Energy conservation for a bit of water from the still surface to the jet
    (Bernoulli with the same air pressure at both ends): m g h = 1/2 m v^2.
    Formula: v = sqrt(2 g h)
    h  water height above the hole (m)
    Returns v (m/s).
    Example: torricelli_speed(0.845)   # -> 4.07 m/s
    """
    return np.sqrt(2 * g * h)


def torricelli_equilibrium_height(Q_in, r_hole, g=g):
    """Water height where the outflow through a round hole equals the inflow Q_in.

    Out: Q = A v = pi r^2 sqrt(2 g h). Set equal to Q_in and solve for h.
    Formula: h = (Q_in / A)^2 / (2 g),  A = pi r^2
    Q_in    inflow (m^3/s)
    r_hole  RADIUS of the hole (m), not the diameter
    Returns h (m).
    Example: torricelli_equilibrium_height(3.2e-4, 0.0050)   # -> 0.845 m
    """
    A = np.pi * r_hole**2
    v = Q_in / A
    return v**2 / (2 * g)


# %% Non-conservative forces: the extended energy theorem   [compendium: work-extended]
def work_other_from_energies(m, v1, y1, v2, y2, g=g):
    """Work of non-conservative forces (friction, drag, motor) from the energy before and after.

    Formula: K1 + U1 + W_other = K2 + U2  ->  W_other = (K2 + U2) - (K1 + U1)
    m       mass (kg)
    v1, y1  speed (m/s) and height (m) at the start
    v2, y2  speed and height at the end
    Returns W_other (J). Negative for friction; the heat made is -W_other.
    Example: work_other_from_energies(95.3, 0, 130, 28.0, 0, g=9.81)   # -> -84178 J
    """
    E1 = 0.5 * m * v1**2 + m * g * y1
    E2 = 0.5 * m * v2**2 + m * g * y2
    return E2 - E1


def thermal_energy_produced(m, h, v1, v2, g=g):
    """Heat made by friction/drag when a body drops a height h and goes from speed v1 to v2.

    Formula: E_th = m g h + 1/2 m v1^2 - 1/2 m v2^2   (lost mechanical energy)
    m   mass (kg)
    h   height dropped (m)
    v1  start speed (m/s)
    v2  end speed (m/s)
    Returns E_th (J).
    Example: thermal_energy_produced(95.3, 130, 0, 28.0, g=9.81)   # -> 84178 J
    """
    return m * g * h + 0.5 * m * v1**2 - 0.5 * m * v2**2


def friction_stop_distance_energy(v, mu_k, g=g):
    """Distance a body slides on a flat rough floor before friction stops it.

    Formula: 1/2 m v^2 = mu_k m g d  ->  d = v^2 / (2 mu_k g)
    v     start speed (m/s)
    mu_k  kinetic friction coefficient
    Returns d (m).
    Example: friction_stop_distance_energy(2.0, 0.30)   # -> 0.679 m
    """
    return v**2 / (2 * mu_k * g)


def spring_then_friction_distance(k, x0, mu_k, m, g=g):
    """A spring compressed x0 pushes a block onto a rough floor: how far it slides.

    Formula: 1/2 k x0^2 = mu_k m g dx  ->  dx = k x0^2 / (2 mu_k m g)
    k     spring constant (N/m)
    x0    compression (m)
    mu_k  friction coefficient after the spring
    m     mass (kg)
    Returns dx (m).
    Example: spring_then_friction_distance(200, 0.10, 0.30, 0.50)   # -> 0.679 m
    """
    return k * x0**2 / (2 * mu_k * m * g)


def drag_force_constant_speed_slope(m, theta_deg, mu_k, g=g):
    """Air drag on a body sliding at CONSTANT speed down a slope with friction.

    Formula: per metre: m g sin th = mu_k m g cos th + F_drag  (no change in K)
    m          mass (kg)
    theta_deg  slope angle (degrees)
    mu_k       kinetic friction coefficient
    Returns F_drag (N).
    Example: drag_force_constant_speed_slope(100, 21.3, 0.100, g=9.81)   # -> 265.0 N
    """
    th = deg_to_rad(theta_deg)
    return m * g * np.sin(th) - mu_k * m * g * np.cos(th)


def mu_from_constant_speed_pulley(m_hang, M_box, n_boxes=2):
    """Friction coefficient when a mass on a movable pulley sinks at constant speed pulling boxes.

    Formula: energy per step: m g s = n_boxes * mu M g s  ->  mu = m / (n_boxes M)
             (forces: 2T = m g, T = mu M g)
    m_hang   hanging mass on the movable pulley (kg)
    M_box    mass of each box (kg)
    n_boxes  number of boxes being dragged (2 in the training exam)
    Returns mu.
    Example: mu_from_constant_speed_pulley(2.0, 10)   # -> 0.1
    """
    return m_hang / (n_boxes * M_box)


def temperature_rise_from_work(W, m, c=c_water):
    """Temperature rise when work W (from friction or drag) all becomes heat in a mass m.

    Formula: Q = W = m c dT  ->  dT = W / (m c)
    W  heat made (J), e.g. drag force * distance
    m  mass that is heated (kg)
    c  specific heat (J/(kg K))
    Returns dT (K).
    Example: temperature_rise_from_work(1.4e-4*1000, 8.0e-6)   # -> 4.18 K
    """
    return W / (m * c)


# %% Bungee jump   [compendium: work-conservation]
def bungee_energies(x, m, l, k, g=g, x_zero_U=0):
    """Energies of a bungee jumper after falling a distance x (rope of slack length l).

    Formula: U_g = -m g (x - x_zero_U);  U_e = 1/2 k (x - l)^2 for x > l else 0;
             K = E - U_g - U_e  with E = U_g(0) (start from rest)
    x         distance fallen (m), number or array
    m         mass (kg),  l  free-fall length (m),  k  rope constant (N/m)
    x_zero_U  where gravitational PE is zero (m)
    Returns dict with 'U_g', 'U_e', 'K', 'E' (J).
    Example: bungee_energies(25, 500/9.82, 20, 100, x_zero_U=20)['K']   # -> 11250.0 J
    """
    x = np.asarray(x, dtype=float)
    E = m * g * x_zero_U                                 # U_g at the start, K = 0
    U_g = -m * g * (x - x_zero_U)
    U_e = np.where(x > l, 0.5 * k * (x - l)**2, 0.0)     # rope only stretches after x = l
    K = E - U_g - U_e
    return {'U_g': U_g, 'U_e': U_e, 'K': K, 'E': E + 0 * x}


def bungee_lowest_point(m, l, k, g=g):
    """Lowest point of a bungee jump (distance fallen when the speed is zero again).

    Formula: m g x = 1/2 k (x - l)^2   (solved for x > l)
    m  mass (kg),  l  free-fall length (m),  k  rope constant (N/m)
    Returns x_low (m).
    Example: bungee_lowest_point(500/9.82, 20, 100)   # -> 40.0 m
    """
    # 1/2 k x^2 - (k l + m g) x + 1/2 k l^2 = 0, take the larger root
    a, b, c_ = 0.5 * k, -(k * l + m * g), 0.5 * k * l**2
    return (-b + np.sqrt(b**2 - 4 * a * c_)) / (2 * a)


def plot_bungee_energies(m, l, k, g=g, x_zero_U=0):
    """Plot U_g, U_e, K and E against the fallen distance for a bungee jump.

    Formula: see bungee_energies
    m, l, k   mass (kg), free-fall length (m), rope constant (N/m)
    Returns the lowest point x (m).
    Example: plot_bungee_energies(500/9.82, 20, 100, x_zero_U=20)   # -> 40.0 m
    """
    x_low = bungee_lowest_point(m, l, k, g)
    x = np.linspace(0, x_low, 500)
    E = bungee_energies(x, m, l, k, g, x_zero_U)
    plt.figure()
    for name in ['U_g', 'U_e', 'K', 'E']:
        plt.plot(x, E[name] / 1000, label=name)
    plt.xlabel('fallen distance $x$ (m)'); plt.ylabel('energy (kJ)'); plt.legend(); plt.grid()
    plt.show()
    return x_low


# %% Energy applications: pumped hydro and wind (Betz limit)   [compendium: work-hydro-wind]
def pumped_hydro_energy(V, h, efficiency=1.0, rho=rho_water, g=g):
    """Energy stored by pumping a volume V of water up a height h.

    Formula: E = eta * rho V g h
    V           volume (m^3)
    h           height (m)
    efficiency  round-trip efficiency (about 0.7)
    Returns E (J).
    Example: pumped_hydro_energy(1.0, 100)   # -> 982000.0 J
    """
    return efficiency * rho * V * g * h


def wind_power_available(v, A, rho=rho_air):
    """Kinetic energy per second flowing through a rotor area A at wind speed v.

    Formula: P = 1/2 rho A v^3
    v    wind speed (m/s)
    A    rotor area (m^2), pi R^2
    rho  air density (kg/m^3)
    Returns P (W).
    Example: wind_power_available(10, np.pi*50**2)   # -> 4.712e6 W
    """
    return 0.5 * rho * A * v**3


def betz_power_coefficient(b):
    """Fraction of the wind's kinetic energy a turbine extracts if it slows the wind to b*v.

    Formula: C_P = 1/2 (1 + b)(1 - b^2),  max 16/27 = 0.593 at b = 1/3
    b  v_after / v_before
    Returns C_P.
    Example: betz_power_coefficient(1/3)   # -> 0.5926
    """
    return 0.5 * (1 + b) * (1 - b**2)


def wind_turbine_power_betz(v, R_rotor, efficiency=16 / 27, rho=rho_air):
    """Power of a wind turbine at the Betz limit (or at another efficiency).

    Formula: P = C_P * 1/2 rho (pi R^2) v^3,  C_P <= 16/27
    v           wind speed (m/s)
    R_rotor     blade length / rotor radius (m)
    efficiency  C_P (default the Betz limit 16/27)
    Returns P (W).
    Example: wind_turbine_power_betz(10, 50)   # -> 2.793e6 W
    """
    A = np.pi * R_rotor**2
    return efficiency * 0.5 * rho * A * v**3


# %% Loop-the-loop, falling off a round track, pendulum and nail   [compendium: work-conservation, force-circ]
def loop_speed_and_normal_force(H, R, theta_deg, m=1.0):
    """Block released from rest at height H above the bottom of a smooth circular loop of radius R.

    Formula: v^2 = 2 g (H - R (1 - cos(theta)));  n = m v^2/R + m g cos(theta)
    theta is measured from the bottom of the loop (0 bottom, 90 side, 180 top).
    Also a pendulum (H = L(1 - cos(theta0)), R = L): n is then the string tension.
    H start height (m), R radius (m), theta (deg), m mass (kg)
    Returns (v (m/s), n (N)); n < 0 means it has already lost contact.
    Example: loop_speed_and_normal_force(1.0, 0.5, 90, m=0.1)   # -> (3.13 m/s, 1.96 N)
    """
    th = np.radians(theta_deg)
    v2 = 2 * g * (H - R * (1 - np.cos(th)))
    n = m * v2 / R + m * g * np.cos(th)
    return np.sqrt(max(v2, 0.0)), n


def loop_lose_contact_angle(H, R):
    """Angle (from the bottom) where a block on the inside of a smooth loop loses contact.

    Formula: n = 0:  v^2 = -g R cos(theta)  with  v^2 = 2 g (H - R + R cos(theta))
             =>  cos(theta_c) = (2 - 2 H/R) / 3     (only for R < H < 2.5 R)
    H start height above the bottom (from rest) (m), R radius (m)
    Returns theta_c (deg), or None if it gets round (H >= 2.5 R) or never passes the side (H <= R).
    Example: loop_lose_contact_angle(1.0, 0.5)   # -> 131.8 deg (H = 2R)
    """
    if H >= 2.5 * R or H <= R:
        return None
    return np.degrees(np.arccos((2 - 2 * H / R) / 3))


def pendulum_nail_min_distance(L, theta0_deg=90.0):
    """Smallest distance d below the pivot a nail must be for the pendulum to go all the way round it.

    Formula: radius round the nail r = L - d; it needs H >= 2.5 r with H = L (1 - cos(theta0))
             =>  d_min = L - L (1 - cos(theta0)) / 2.5      (= 3L/5 when released horizontally)
    L string length (m), theta0 release angle from the vertical (deg)
    Returns d_min (m).
    Example: pendulum_nail_min_distance(1.0)   # -> 0.600 m
    """
    H = L * (1 - np.cos(np.radians(theta0_deg)))
    return L - H / 2.5


if __name__ == "__main__":
    print('--- Exam August 2017, Q5: water barrel with a hole (Torricelli) ---')
    h1 = torricelli_equilibrium_height(3.2e-4, 0.0050)
    print(f'v = {3.2e-4 / (np.pi * 0.0050**2):.2f} m/s, h1 = {h1:.3f} m   (compendium: 4.07 m/s, 0.845 m, option A)')
    print()
    print('--- Lecture 8: sled of firewood, work of several forces ---')
    W_T = work_constant_force(5000, 20, 36.9)
    W_f = work_constant_force(3500, 20, 180)
    print(f'W_T = {W_T/1000:.1f} kJ, W_f = {W_f/1000:.1f} kJ, W_tot = {(W_T+W_f)/1000:.1f} kJ'
          '   (compendium: 80.0, -70.0, 10.0 kJ)')

    print('\n--- Notebook: work by gravity as a dot product ---')
    work_gravity_vector_symbolic(0.45, 3.0, 2.5)

    print('\n--- Lecture 8 quiz: 8.00 kg and 6.00 kg boxes over a pulley, 2.00 m ---')
    W8, W6 = pulley_boxes_total_work(8.0, 6.0, 2.0)
    print(f'W_8 = {W8:.1f} J, W_6 = {W6:.1f} J   (compendium: 67.3 J and 50.5 J)')

    print('\n--- Notebook: piecewise force F(x) from 0 to 10 m, then the speed of 0.45 kg ---')
    W = work_from_force_function(notebook_piecewise_force, 0, 10)
    print(f'W = {W:.2f} J (areas: 18 + 12 + 6 = 36 J),  v = {speed_from_work_fsolve(0.45, W):.2f} m/s')

    print('\n--- Notebook: work by gravity along a straight line and a parabola ---')
    print('straight line (10t, 20t):', work_along_path_symbolic('10*t', '20*t', '0', '-m*g'))
    print('parabola (t, 2t^2):     ', work_along_path_symbolic('t', '2*t**2', '0', '-m*g'))

    print('\n--- Lecture 8 quiz: steel ball shot by a spring ---')
    print(f'v = {spring_launch_speed(1460, 0.0435, 0.075):.2f} m/s   (compendium: 6.07 m/s)')

    print('\n--- Notebook: max compression (m = 0.45 kg, v = 5.0 m/s, k = 10 N/m) ---')
    spring_max_compression_symbolic()
    print(f'x = {spring_max_compression(0.45, 5.0, 10.0):.3f} m')

    print('\n--- Notebook: hanging spring released from rest ---')
    hanging_spring_symbolic()
    h_low, h_eq = hanging_spring_lowest_point(0.345, 10.5)
    print(f'lowest point {h_low:.3f} m below start, equilibrium {h_eq:.3f} m')

    print('\n--- Notebook: box dropped onto a spring (symbolic) ---')
    spring_constant_from_drop_symbolic()

    print('\n--- Exam December 2024, Q7: spring held by two people ---')
    F_sp = spring_force_stretched_both_ends(100, 0.1, 0.2)
    print(f'F on each end = k(dx_A + dx_B), e.g. k = 100 N/m, 0.1 m + 0.2 m: {F_sp:.1f} N   (answer E and F)')

    print('\n--- Lecture 8: power at constant speed; Stelvio climb ---')
    print(f'P = {power_force_velocity(500, 25):.0f} W   (compendium: 12 500 W)')
    print(f'P = {power_climb(80, 1930, 1.5*3600):.0f} W   (compendium: about 280 W)')

    print('\n--- Lennard-Jones potential for argon ---')
    x_min, U_min, k_LJ = lennard_jones_equilibrium()
    print(f'x_min = {x_min*1e9:.2f} nm, U_min = {U_min:.2e} J, k = {k_LJ:.2f} N/m'
          '   (compendium: 0.38 nm, -U0, 0.84 N/m)')
    print('Same with sympy (U0 = 1, x0 = 1, so x_min = 2^(1/6) = 1.122):')
    equilibrium_points_symbolic('4*((1/x)**12 - (1/x)**6)', positive=True)

    print('\n--- Lecture 9: pendulum 1 m released at 30 degrees ---')
    print(f'v = {pendulum_speed_at_bottom(1.0, 30):.2f} m/s   (compendium: 1.62 m/s)')

    print('\n--- Lecture 9: tranquiliser gun and spring shooting a ball up ---')
    print(f'v = {spring_launch_speed(2000, 0.10, 0.050):.1f} m/s   (compendium: 20 m/s)')
    print(f'h = {spring_launch_height(800, 0.050, 0.20):.3f} m   (compendium: 0.509 m)')

    print('\n--- Lecture 9: spring pushes a block onto a rough floor ---')
    print(f'dx = {spring_then_friction_distance(200, 0.10, 0.30, 0.50):.2f} m   (compendium: 0.68 m)')

    print('\n--- Training exam December 2024, Q6: thermal energy of a ski jumper (g = 9.81) ---')
    E_th = thermal_energy_produced(95.3, 130, 0, 28.0, g=9.81)
    print(f'mgh = {potential_energy_mgh(95.3, 130, g=9.81)/1e3:.1f} kJ, K = {kinetic_energy(95.3, 28.0)/1e3:.1f} kJ,'
          f' E_th = {E_th/1e3:.1f} kJ   (compendium: 84.2 kJ, option C)')

    print('\n--- Training exam December 2024, Q7: bungee energies (l = 20 m, lowest point 40 m) ---')
    # Read off the graph: U_g falls linearly 10 kJ -> -10 kJ over 40 m, so m g = 500 N; U_e(40) = 20 kJ, so k = 100 N/m
    m_b, k_b = 500 / 9.82, 100
    print(f'lowest point = {bungee_lowest_point(m_b, 20, k_b):.1f} m')
    for xx in [0, 20, 25, 40]:
        En = bungee_energies(xx, m_b, 20, k_b, x_zero_U=20)
        print(f'x = {xx:2d} m: U_g = {En["U_g"]/1e3:6.2f}, U_e = {En["U_e"]/1e3:5.2f}, K = {En["K"]/1e3:5.2f}, E = {En["E"]/1e3:5.2f} kJ')
    print('(i) straight line = U_g, (ii) parabola after 20 m = U_e, (iii) peak ~11 kJ at 25 m = K, (iv) constant = E'
          '   (answer A, E, H, L)')

    print('\n--- Training exam December 2024, Q8: air drag on a skier at constant speed (g = 9.81) ---')
    print(f'F_drag = {drag_force_constant_speed_slope(100, 21.3, 0.100, g=9.81):.0f} N   (compendium: 265 N, option D)')

    print('\n--- Training exam December 2024, Q9: friction coefficient, constant speed ---')
    print(f'mu = {mu_from_constant_speed_pulley(2.0, 10):.2f}   (compendium: 0.10, option G)')

    print('\n--- Training exam December 2024, Q13: raindrop warmed by drag ---')
    dT = temperature_rise_from_work(1.4e-4 * 1000, 8.0e-6, c=4190)
    print(f'Q = {1.4e-4*1000:.2f} J, dT = {dT:.2f} K   (compendium: 4.2 K, option F)')

    print('\n--- Exam June 2025, Q10: string force when the string is horizontal ---')
    T_s, v_s = string_force_swinging_pendulum(1.00, 1.00, 10.0, 90)
    print(f'v = {v_s:.2f} m/s, T = {T_s:.1f} N   (compendium: 80.4 N, option F)')

    print('\n--- Lecture 13: 1 m^3 water pumped 100 m; Betz limit ---')
    print(f'E = {pumped_hydro_energy(1.0, 100):.3g} J = {pumped_hydro_energy(1.0, 100)/3.6e6:.2f} kWh'
          '   (compendium: 9.8e5 J, 0.27 kWh)')
    print(f'C_P max = {betz_power_coefficient(1/3):.4f} = 16/27')

    print('\n--- Symbolic energy helper: speed after 1.5 m drop with friction work -5 J (m = 2 kg) ---')
    energy_equation_symbolic('m*g*h + W', 'm*v**2/2', 'v', {'m': 2.0, 'g': 9.82, 'h': 1.5, 'W': -5})

    print('\n--- Chapter 8, problem 4: released from the height of the top of the loop (H = 2R) ---')
    R_loop = 0.50
    print(f'theta_c = {loop_lose_contact_angle(2 * R_loop, R_loop):.1f} deg from the bottom '
          f'(cos(theta_c) = -2/3: it falls off before the top)')
    v, n = loop_speed_and_normal_force(2 * R_loop, R_loop, 90, m=0.1)
    print(f'at theta = 90 deg: v = {v:.2f} m/s, n = {n:.2f} N')

    print('\n--- Chapter 8, problem 7: tension at the bottom of a pendulum released at 60 deg (m = 1 kg, L = 1 m) ---')
    v, T = loop_speed_and_normal_force(1.0 * (1 - np.cos(np.radians(60))), 1.0, 0, m=1.0)
    print(f'v = {v:.2f} m/s, T = {T:.2f} N = m g (3 - 2 cos(theta)) = {g * (3 - 2 * 0.5):.2f} N')

    print('\n--- Chapter 8, problem 8: nail below the pivot, released horizontally ---')
    print(f'd_min = {pendulum_nail_min_distance(1.0):.2f} L   (= 3L/5)')
