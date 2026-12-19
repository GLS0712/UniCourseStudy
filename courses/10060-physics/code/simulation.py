"""
Equations of motion solved numerically (compendium chapter "Equations of motion", 14-eom).

Covers spring lecture 7 (textbook ch. 15) and the course's "Simulation notebook" and
"Simulation Problems Solutions":
  - Newton's 2nd law as first-order equations: dx/dt = v, dv/dt = F(t, x, v)/m
  - Euler's method and Euler-Cromer (why plain Euler blows up oscillations)
  - scipy solve_ivp wrapper for x'' = a(t, x, v), with rtol = atol = 1e-8
  - events: maxima, zero crossings, terminal events (hit the ground)
  - period from event times with mean, std and SDOM as a ufloat
  - mass-spring, non-linear spring, damped and forced oscillator, resonance curve
  - vertical throw with linear drag (top point), fall time with drag + power-law fit
  - projectile with quadratic drag (lecture ball, tennis ball, shuttlecock) with landing event
  - tunnel through the Earth, Lennard-Jones (dimensionless)
  - non-linear pendulum period (Exam December 2024 Q4: ruler pendulum)
  - plot helpers (time plot and phase plane)

Recipe: (1) draw the forces, (2) write m a = sum F, (3) choose the state
(positions and velocities), (4) one first-order equation per state variable,
(5) code f(t, z) returning the derivatives in the same order as z.
"""
from constants import *
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import curve_fit
from scipy.special import ellipk
from uncertainties import ufloat
import matplotlib.pyplot as plt


# %% Euler and Euler-Cromer   [compendium: eom-euler, eom-why]
def euler_method(acc, x0, v0, t1, t2, N):
    """Plain Euler's method for x'' = acc(t, x, v). (Amplitude of oscillations GROWS!)

    Formula: x[i+1] = x[i] + v[i] h,   v[i+1] = v[i] + a(t[i], x[i], v[i]) h,   h = (t2-t1)/N
    acc     function acc(t, x, v) returning the acceleration (m/s^2)
    x0, v0  initial position (m) and velocity (m/s)
    t1, t2  start and end time (s)
    N       number of steps
    Returns (t, x, v) numpy arrays with N+1 points.
    Example: euler_method(lambda t, x, v: -10.0 * x, 0.1, 0.0, 0, 10, 1000)[1][-1]   # -> 0.162 m (exact solution: 0.098 m)
    """
    t = np.linspace(t1, t2, N + 1)
    h = (t2 - t1) / N
    x = np.zeros(N + 1)
    v = np.zeros(N + 1)
    x[0], v[0] = x0, v0
    for i in range(N):
        v[i + 1] = v[i] + acc(t[i], x[i], v[i]) * h   # both updates use the OLD values
        x[i + 1] = x[i] + v[i] * h
    return (t, x, v)


def euler_cromer_method(acc, x0, v0, t1, t2, N):
    """Euler-Cromer (modified Euler): update v first, then use the NEW v for x. Keeps the energy bounded.

    Formula: v[i+1] = v[i] + a(t[i], x[i], v[i]) h,   x[i+1] = x[i] + v[i+1] h
    acc     function acc(t, x, v) (m/s^2)
    x0, v0  initial position (m) and velocity (m/s)
    t1, t2  start and end time (s)
    N       number of steps
    Returns (t, x, v) numpy arrays.
    Example: np.max(euler_cromer_method(lambda t, x, v: -10.0 * x, 0.1, 0.0, 0, 10, 1000)[1])   # -> 0.100 m
    """
    t = np.linspace(t1, t2, N + 1)
    h = (t2 - t1) / N
    x = np.zeros(N + 1)
    v = np.zeros(N + 1)
    x[0], v[0] = x0, v0
    for i in range(N):
        v[i + 1] = v[i] + acc(t[i], x[i], v[i]) * h
        x[i + 1] = x[i] + v[i + 1] * h               # the only change from plain Euler
    return (t, x, v)


def euler_amplitude_growth(omega, dt, N):
    """How much plain Euler multiplies the amplitude of a harmonic oscillator after N steps.

    Formula: energy x (1 + (omega dt)^2) per step  ->  amplitude factor (1 + (omega dt)^2)^(N/2)
    omega  angular frequency sqrt(k/m) (rad/s)
    dt     time step (s)
    N      number of steps
    Returns the amplitude factor.
    Example: euler_amplitude_growth(np.sqrt(10), 0.01, 1000)   # -> 1.649
    """
    return (1 + (omega * dt)**2)**(N / 2)


# %% solve_ivp: general wrapper and events   [compendium: eom-solve-ivp, eom-events]
def make_event(component, direction=0, terminal=False, value=0.0):
    """Make an event function for solve_ivp: fires when state[component] crosses value.

    Formula: event(t, z) = z[component] - value
    component  index in the state: for [x, v]: 0 = position, 1 = velocity;
               for [x, y, vx, vy]: 1 = height y, 3 = vy (top point)
    direction  -1: only + to - (a maximum when component = velocity; landing when height),
               +1: only - to +, 0: both
    terminal   True stops the simulation at the first event
    value      level to detect (default 0)
    Returns the event function.
    Example: make_event(1, direction=-1).direction   # -> -1
    """
    def event(t, z):
        return z[component] - value
    event.direction = direction
    event.terminal = terminal
    return event


def solve_motion_1d(acc, x0, v0, t_end, events=None, n_points=1000, t_start=0.0):
    """Solve x'' = acc(t, x, v) with solve_ivp (RK45, rtol = atol = 1e-8, like the notebooks).

    Formula: dx/dt = v,  dv/dt = acc(t, x, v)
    acc       function acc(t, x, v) returning the acceleration (m/s^2)
    x0, v0    initial position and velocity
    t_end     end time (s)
    events    list of event functions (see make_event), or None
    n_points  number of points in sol.t
    Returns the solve_ivp solution: sol.t, sol.y[0] = x, sol.y[1] = v,
            sol.t_events[i] and sol.y_events[i] for event i.
    Example: solve_motion_1d(lambda t, x, v: -10.0 * x, 0.1, 0.0, 10).y[0][-1]   # -> 0.0979 m (= 0.1 cos(sqrt(10)*10))
    """
    def f(t, z):
        x, v = z
        return [v, acc(t, x, v)]
    t_eval = np.linspace(t_start, t_end, n_points)
    return solve_ivp(f, [t_start, t_end], [x0, v0], t_eval=t_eval, events=events,
                     rtol=1e-8, atol=1e-8)


def period_from_event_times(times):
    """Period from a list of event times (e.g. all maxima): mean of the differences +- SDOM.

    Formula: DT = T[1:] - T[:-1];  mean;  std (ddof=1);  sdom = std/sqrt(n)
    times  event times (s), e.g. sol.t_events[0]
    Returns ufloat(mean, sdom) (s). (With only one difference the uncertainty is 0.)
    Example: period_from_event_times([1.224, 6.122, 11.019, 15.917])   # -> 4.8977+/-0.0003 s
    """
    times = np.asarray(times)
    DT = times[1:] - times[:-1]
    DTm = np.mean(DT)
    if len(DT) < 2:
        return ufloat(DTm, 0.0)
    DTstd = np.std(DT, ddof=1)
    DTsdom = DTstd / np.sqrt(np.size(DT))
    return ufloat(DTm, DTsdom)


# %% Oscillators: mass-spring, non-linear spring, damping, forcing, resonance   [compendium: eom-osc]
def spring_period_analytic(m, k):
    """Period of a linear mass-spring oscillator.

    Formula: omega0 = sqrt(k/m),  T = 2 pi sqrt(m/k)
    m  mass (kg)
    k  spring constant (N/m)
    Returns T (s).
    Example: spring_period_analytic(0.25, 0.4)   # -> 4.967 s
    """
    return 2 * np.pi * np.sqrt(m / k)


def nonlinear_spring_period(m, k1, k3, x0, v0, t_end=20.0):
    """Period of a mass on a non-linear spring F = -k1 x - k3 x^3 (lecture 7), from maxima events.

    Formula: dx/dt = v,  dv/dt = -(k1 x + k3 x^3)/m;  event v = 0 with direction -1 (maxima)
    m       mass (kg)
    k1      linear spring constant (N/m)
    k3      cubic constant (N/m^3); > 0 stiffening, < 0 softening
            (the Simulation notebook's -k1 x + k3 x^3 is k3 -> -k3 here)
    x0, v0  initial conditions
    t_end   simulation time (s), must contain several periods
    Returns dict: T (ufloat, s), amplitude (m), t_max (times of maxima), sol.
    Example: nonlinear_spring_period(0.25, 0.4, 0.1, 0.0, 0.5)['amplitude']   # -> 0.392 m
    """
    maxima = make_event(1, direction=-1)
    sol = solve_motion_1d(lambda t, x, v: -(k1 * x + k3 * x**3) / m, x0, v0, t_end, events=[maxima])
    t_max = sol.t_events[0]
    return {'T': period_from_event_times(t_max), 'amplitude': sol.y_events[0][0, 0],
            't_max': t_max, 'sol': sol}


def damped_forced_oscillator(m, k, b, A, omega, x0, v0, t_end, n_points=2000, t_start=0.0):
    """Mass-spring with damping -b v and driving force A sin(omega t).

    Formula: m x'' + b x' + k x = A sin(omega t)  ->  dv/dt = (A sin(omega t) - k x - b v)/m
    m, k, b   mass (kg), spring constant (N/m), damping (kg/s)
    A, omega  driving amplitude (N) and angular frequency (rad/s); A = 0: free oscillation
    x0, v0    initial conditions
    t_end     end time (s)
    Returns the solve_ivp solution (sol.t, sol.y[0] = x, sol.y[1] = v).
    Example: damped_forced_oscillator(0.5, 10.0, 0.5, 0.0, 2.0, 0.01, 0.0, 10).y[0][-1]   # -> 6.4e-05 m (almost damped out)
    """
    return solve_motion_1d(lambda t, x, v: (A * np.sin(omega * t) - k * x - b * v) / m,
                           x0, v0, t_end, n_points=n_points, t_start=t_start)


def resonance_curve(m, k, b, A, omegas, transient=100.0, duration=20.0):
    """Steady-state amplitude vs driving frequency (lecture 7 resonance loop).

    Formula: for each omega solve m x'' + b x' + k x = A sin(omega t) from rest,
             throw away t < transient, amplitude = max(x) afterwards
    m, k, b, A  oscillator parameters (SI)
    omegas      array of driving angular frequencies (rad/s)
    transient   time skipped before measuring (s)
    duration    time measured (s)
    Returns (omegas, amplitudes) numpy arrays.
    Example: resonance_curve(0.5, 10.0, 0.1, 0.1, [np.sqrt(20)], 60, 10)[1][0]   # -> 0.224 m
    """
    t_eval = np.linspace(transient, transient + duration, 500)
    amps = []
    for omega in omegas:
        def f(t, z):
            x, v = z
            return [v, (A * np.sin(omega * t) - k * x - b * v) / m]
        sol = solve_ivp(f, [0, transient + duration], [0, 0], t_eval=t_eval, rtol=1e-8, atol=1e-8)
        amps.append(np.max(sol.y[0]))
    return (np.array(omegas), np.array(amps))


def resonance_peak_estimate(m, k, b, A):
    """Where the resonance peak is and how tall it is (light damping).

    Formula: omega0 = sqrt(k/m),  amplitude at resonance ~ A / (b omega0)
    m, k, b, A  oscillator parameters (SI)
    Returns (omega0 (rad/s), amplitude (m)).
    Example: resonance_peak_estimate(0.5, 10.0, 0.1, 0.1)   # -> (4.472, 0.2236)
    """
    omega0 = np.sqrt(k / m)
    return (omega0, A / (b * omega0))


# %% Vertical motion with air resistance   [compendium: eom-drag]
def vertical_throw_linear_drag_top(m, k, y0, v0, g=g):
    """Highest point of a ball thrown up with linear drag -k v (terminal event on v = 0).

    Formula: dy/dt = v,  dv/dt = (-k v - m g)/m;  event v = 0, direction -1, terminal
    m   mass (kg)
    k   linear drag constant (kg/s)
    y0  start height (m)
    v0  start velocity up (m/s)
    Returns (t_top (s), y_top (m)).
    Example: vertical_throw_linear_drag_top(0.200, 0.3, 2.0, 10.0)   # -> (0.618, 4.620)
    """
    top = make_event(1, direction=-1, terminal=True)
    sol = solve_motion_1d(lambda t, y, v: (-k * v - m * g) / m, y0, v0, 100.0, events=[top])
    return (sol.t_events[0][0], sol.y_events[0][0, 0])


def fall_time_linear_drag(h, m, k, g=g):
    """Time to fall height h from rest with linear drag -k v (terminal event on y = 0).

    Formula: dy/dt = v,  dv/dt = -g - k v/m   (k = 0: t = sqrt(2h/g))
    h  height (m)
    m  mass (kg)
    k  linear drag constant (kg/s)
    Returns t (s).
    Example: fall_time_linear_drag(10, 0.25, 0.4)   # -> 2.237 s
    """
    ground = make_event(0, direction=-1, terminal=True)
    sol = solve_motion_1d(lambda t, y, v: -g - k * v / m, h, 0.0, 1000.0, events=[ground])
    return sol.t_events[0][0]


def fit_fall_time_power_law(heights, m, k, g=g):
    """Simulate fall times from many heights and fit t = A h^B (lecture 7, curve_fit).

    Formula: t = A h^B;  no drag gives A = sqrt(2/g), B = 1/2
    heights  array of drop heights (m)
    m, k     mass (kg) and linear drag constant (kg/s)
    Returns (A, B) as ufloats (value +- standard error from the fit).
    Example: fit_fall_time_power_law(np.arange(1, 21), 0.25, 0.0)[1]   # -> 0.5000+/-0.0000
    """
    times = np.array([fall_time_linear_drag(h, m, k, g) for h in heights])
    def model(h, A, B):
        return A * h**B
    p, cov = curve_fit(model, heights, times, p0=[0.5, 0.5])
    err = np.sqrt(np.diag(cov))
    return (ufloat(p[0], err[0]), ufloat(p[1], err[1]))


# %% Projectile with quadratic air resistance   [compendium: eom-drag]
def projectile_quadratic_drag(m, D, v0, theta_deg, y0=0.0, g=g, t_end=100.0):
    """Projectile with drag f = D v^2 (opposite to the velocity), apex and landing events.

    Formula: x' = vx, y' = vy, vx' = -D v vx/m, vy' = -g - D v vy/m,  v = sqrt(vx^2 + vy^2)
             apex: event vy = 0;  landing: event y = 0, direction -1, terminal
    m          mass (kg)
    D          drag constant (kg/m) = 1/2 rho C A
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    y0         launch height (m)
    Returns dict: t_top, x_top, y_top, t_land, x_land, v_land, and sol.
    Example: projectile_quadratic_drag(0.2, 0.002, 15, 57)['x_land']   # -> 17.66 m
    """
    theta = np.radians(theta_deg)
    def f(t, z):
        x, y, vx, vy = z
        v = np.sqrt(vx**2 + vy**2)
        return [vx, vy, -D * v * vx / m, -g - D * v * vy / m]
    top = make_event(3, direction=-1)                    # vy = 0
    ground = make_event(1, direction=-1, terminal=True)  # y = 0
    sol = solve_ivp(f, [0, t_end], [0, y0, v0 * np.cos(theta), v0 * np.sin(theta)],
                    events=[top, ground], dense_output=True, rtol=1e-9, atol=1e-9)
    res = {'t_land': sol.t_events[1][0], 'x_land': sol.y_events[1][0, 0],
           'v_land': float(np.hypot(sol.y_events[1][0, 2], sol.y_events[1][0, 3])), 'sol': sol}
    if len(sol.t_events[0]) > 0:
        res.update({'t_top': sol.t_events[0][0], 'x_top': sol.y_events[0][0, 0],
                    'y_top': sol.y_events[0][0, 1]})
    return res


def ball_with_air_resistance(m, r, C, v0, theta_deg, y0=0.0, rho=rho_air, g=g):
    """Ball (tennis ball, shuttlecock ...) of radius r with quadratic drag (Simulation Problems 2).

    Formula: D = 1/2 rho C A,  A = pi r^2; then as projectile_quadratic_drag
    m          mass (kg)
    r          radius (m)
    C          drag (form) coefficient
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    y0         launch height (m)
    Returns the same dict as projectile_quadratic_drag (x_land = range).
    Example: ball_with_air_resistance(0.0580, 0.033, 0.50, 15, 45)['x_land']   # -> 17.62 m (tennis ball)
    """
    A = np.pi * r**2
    D = 0.5 * rho * C * A
    return projectile_quadratic_drag(m, D, v0, theta_deg, y0, g)


def projectile_drag_landing_angle_scan(m, D, v0, angles_deg, y0=0.0, g=g):
    """Range with quadratic drag for several angles: find the best angle ("cheap optimisation").

    Formula: run projectile_quadratic_drag for each angle, keep x_land
    m, D, v0    mass (kg), drag constant (kg/m), launch speed (m/s)
    angles_deg  list/array of launch angles (degrees)
    Returns (best_angle_deg, best_range, ranges array).
    Example: projectile_drag_landing_angle_scan(0.2, 0.002, 15, np.arange(30, 61, 1))[0]   # -> 44.0 degrees
    """
    ranges = np.array([projectile_quadratic_drag(m, D, v0, a, y0, g)['x_land'] for a in angles_deg])
    i = int(np.argmax(ranges))
    return (float(np.asarray(angles_deg)[i]), float(ranges[i]), ranges)


# %% Tunnel through the Earth and Lennard-Jones   [compendium: work-lj]
def tunnel_through_earth(R=R_earth, g=g, alpha=0.0, t_end=20000.0):
    """Stone dropped into a tunnel through the Earth (Simulation Problems 1).

    Formula: dx/dt = v,  dv/dt = -g x/R - alpha |v| v   (gravity grows linearly with x inside)
             without drag: time to centre = (pi/2) sqrt(R/g), to the other side = pi sqrt(R/g)
    R      Earth radius (m)
    alpha  quadratic drag per mass (1/m), 0 = no air
    Returns dict: t_centre (s, first x = 0), t_other_side (s, first v = 0 after start), sol.
    Example: tunnel_through_earth()['t_centre'] / 60   # -> 21.09 min
    """
    centre = make_event(0, direction=-1)
    turn = make_event(1, direction=1)          # v goes from negative to 0 on the far side
    def f(t, z):
        x, v = z
        return [v, -g * x / R - alpha * np.abs(v) * v]
    sol = solve_ivp(f, [0, t_end], [R, 0.0], events=[centre, turn],
                    t_eval=np.linspace(0, t_end, 2000), rtol=1e-8, atol=1e-8)
    return {'t_centre': sol.t_events[0][0], 't_other_side': sol.t_events[1][0], 'sol': sol}


def lennard_jones_force_dimensionless(R):
    """Dimensionless Lennard-Jones force between two atoms (r = sigma R, t = sqrt(m sigma^2/(24 eps)) T).

    Formula: F(R) = 2/R^13 - 1/R^7   (zero at R = 2^(1/6) = 1.1225, the equilibrium)
    R  dimensionless distance r/sigma
    Returns F (dimensionless).
    Example: lennard_jones_force_dimensionless(2**(1/6))   # -> 0.0
    """
    return 2 / R**13 - 1 / R**7


def lennard_jones_motion(R0, V0=0.0, T_end=100.0, n_points=1000):
    """Motion of one atom next to a fixed atom in the dimensionless Lennard-Jones model.

    Formula: dR/dT = V,  dV/dT = 2/R^13 - 1/R^7
    R0, V0    initial distance and velocity (dimensionless)
    T_end     end time (dimensionless)
    Returns the solve_ivp solution (sol.t, sol.y[0] = R, sol.y[1] = V).
    Example: lennard_jones_motion(2.0).y[0].min()   # -> 1.0 (turns around at the wall)
    """
    return solve_motion_1d(lambda t, R, V: lennard_jones_force_dimensionless(R), R0, V0, T_end,
                           n_points=n_points)


# %% Non-linear pendulum (Exam December 2024 Q4)   [compendium: eom-pendulum]
def pendulum_period_numeric(theta0_deg, omega0_squared, t_end=None):
    """Period of a pendulum at large amplitude: d theta/dt = w, d w/dt = -omega0^2 sin(theta).

    Formula: start at theta0 with w = 0; event w = 0 with direction +1 fires once per period
             (simple pendulum: omega0^2 = g/L; ruler about its end: omega0^2 = 3g/(2L))
    theta0_deg      amplitude (degrees)
    omega0_squared  omega0^2 (1/s^2)
    Returns dict: T (s), event_times (s), sol.
    Example: pendulum_period_numeric(45, 3 * 9.82 / (2 * 1.00))['T']   # -> 1.703 s
    """
    omega0 = np.sqrt(omega0_squared)
    if t_end is None:
        t_end = 3.5 * 2 * np.pi / omega0 * 1.5      # a bit more than three periods
    turn = make_event(1, direction=1)
    def f(t, z):
        theta, w = z
        return [w, -omega0_squared * np.sin(theta)]
    sol = solve_ivp(f, [0, t_end], [np.radians(theta0_deg), 0.0], events=[turn],
                    t_eval=np.linspace(0, t_end, 1000), rtol=1e-8, atol=1e-8)
    times = sol.t_events[0]
    return {'T': times[1] - times[0], 'event_times': times, 'sol': sol}


def ruler_pendulum_period(L, theta0_deg, g=g):
    """Period of a uniform ruler/rod swinging about one end at amplitude theta0 (Exam Dec 2024 Q4).

    Formula: d theta/dt = w,  d w/dt = -(3 g / (2 L)) sin(theta)  (tau = I alpha, I = m L^2/3)
    L           rod length (m)
    theta0_deg  amplitude (degrees)
    Returns T (s).
    Example: ruler_pendulum_period(1.00, 45.0)   # -> 1.703 s
    """
    return pendulum_period_numeric(theta0_deg, 3 * g / (2 * L))['T']


def pendulum_period_small_angle(omega0_squared):
    """Small-angle period (sin(theta) ~ theta), the trap answer at large amplitude.

    Formula: T0 = 2 pi / omega0
    omega0_squared  omega0^2 (1/s^2), e.g. g/L or 3g/(2L)
    Returns T0 (s).
    Example: pendulum_period_small_angle(3 * 9.82 / 2)   # -> 1.637 s
    """
    return 2 * np.pi / np.sqrt(omega0_squared)


def pendulum_period_exact(theta0_deg, omega0_squared):
    """Exact large-amplitude pendulum period with the complete elliptic integral (check of the simulation).

    Formula: T = (4/omega0) K(k^2),  k = sin(theta0/2)   (scipy ellipk takes m = k^2)
    theta0_deg      amplitude (degrees)
    omega0_squared  omega0^2 (1/s^2)
    Returns T (s).
    Example: pendulum_period_exact(45, 3 * 9.82 / 2)   # -> 1.7026 s
    """
    k = np.sin(np.radians(theta0_deg) / 2)
    return 4 / np.sqrt(omega0_squared) * ellipk(k**2)


# %% Plot helpers
def plot_time_series(sol, component=0, label='$x$ (m)', events=None):
    """Plot one state variable against time, optionally marking the events with 'x'.

    Formula: plots sol.t vs sol.y[component]
    sol        a solve_ivp solution
    component  which state variable (0 = position, 1 = velocity ...)
    label      y-axis label
    events     index of the event list to mark (e.g. 0), or None
    Returns None (shows a plot).
    Example: plot_time_series(solve_motion_1d(lambda t, x, v: -10 * x, 0.1, 0, 10))   # -> shows x(t)
    """
    plt.figure()
    plt.plot(sol.t, sol.y[component], 'r-')
    if events is not None and len(sol.t_events[events]) > 0:
        plt.plot(sol.t_events[events], sol.y_events[events][:, component], 'kx')
    plt.xlabel('Time $t$ (s)')
    plt.ylabel(label)
    plt.grid()
    plt.show()


def plot_phase_plane(sol, ix=0, iv=1):
    """Phase-plane plot v against x (ellipse = harmonic, spiral = damped).

    Formula: plots sol.y[ix] vs sol.y[iv]
    sol     a solve_ivp solution
    ix, iv  indices of position and velocity in the state
    Returns None (shows a plot).
    Example: plot_phase_plane(solve_motion_1d(lambda t, x, v: -10 * x - 0.5 * v, 0.1, 0, 10))   # -> shows a spiral
    """
    plt.figure()
    plt.plot(sol.y[ix], sol.y[iv], 'k-')
    plt.xlabel('Position $x$ (m)')
    plt.ylabel('Velocity $v$ (m/s)')
    plt.grid()
    plt.show()


def plot_trajectory_with_vacuum(result, v0, theta_deg, y0=0.0, g=g):
    """Plot a drag trajectory (from projectile_quadratic_drag) together with the vacuum parabola.

    Formula: vacuum: x = v0 cos(theta) t,  y = y0 + v0 sin(theta) t - 1/2 g t^2  (kept where y >= 0)
    result     dict returned by projectile_quadratic_drag / ball_with_air_resistance
    v0, theta_deg, y0  launch values used
    Returns None (shows a plot).
    Example: plot_trajectory_with_vacuum(projectile_quadratic_drag(0.2, 0.002, 15, 57), 15, 57)   # -> shows both paths
    """
    sol = result['sol']
    t = np.linspace(0, result['t_land'], 300)
    x, y = sol.sol(t)[0], sol.sol(t)[1]
    th = np.radians(theta_deg)
    tv = np.linspace(0, 3 * result['t_land'], 1000)
    xv = v0 * np.cos(th) * tv
    yv = y0 + v0 * np.sin(th) * tv - 0.5 * g * tv**2
    keep = yv >= 0
    plt.figure()
    plt.plot(x, y, 'b-', label='with air resistance')
    plt.plot(xv[keep], yv[keep], 'k--', label='no air resistance')
    plt.xlabel('$x$ (m)')
    plt.ylabel('$y$ (m)')
    plt.legend()
    plt.grid()
    plt.show()


# %% Worked examples
if __name__ == "__main__":
    print('--- Lecture 7: plain Euler on a spring, m = 1, k = 10, x0 = 0.1 m, dt = 0.01 s ---')
    t, x, v = euler_method(lambda t, x, v: -10.0 * x, 0.1, 0.0, 0, 10, 1000)
    print(f'max |x| in the last second = {np.max(np.abs(x[-100:])):.3f} m, '
          f'predicted growth factor {euler_amplitude_growth(np.sqrt(10), 0.01, 1000):.3f}'
          '   (compendium: about 0.16 m, simulation 0.162 m; factor ~1.65)')
    t, x, v = euler_cromer_method(lambda t, x, v: -10.0 * x, 0.1, 0.0, 0, 10, 1000)
    print(f'Euler-Cromer: max |x| in the last second = {np.max(np.abs(x[-100:])):.3f} m   (compendium: stays 0.10 m)')

    print('\n--- Lecture 7: stiffening spring m = 0.25, k1 = 0.4, k3 = 0.1, x0 = 0, v0 = 0.5 m/s ---')
    r = nonlinear_spring_period(0.25, 0.4, 0.1, 0.0, 0.5)
    print('maxima at t =', np.round(r['t_max'], 3), f"amplitude {r['amplitude']:.3f} m")
    print(f"T = {r['T'].n:.3f} s, linear spring: {spring_period_analytic(0.25, 0.4):.2f} s"
          '   (compendium: 1.224, 6.122, 11.019, 15.917 s; T = 4.897 s; 0.392 m; linear 4.97 s)')

    print('\n--- Lecture 7: resonance, m = 0.50, k = 10, b = 0.1, A = 0.1 ---')
    om, amps = resonance_curve(0.5, 10.0, 0.1, 0.1, np.linspace(4.0, 5.0, 21), transient=100, duration=20)
    i = np.argmax(amps)
    w0, a0 = resonance_peak_estimate(0.5, 10.0, 0.1, 0.1)
    print(f'peak at omega = {om[i]:.2f} rad/s, amplitude {amps[i]:.3f} m; estimate {w0:.2f} rad/s, {a0:.2f} m'
          '   (compendium: 4.47 rad/s, 0.22 m)')

    print('\n--- Simulation notebook: top point of a throw with linear drag (m = 0.2, k = 0.3, y0 = 2, v0 = 10) ---')
    t_top, y_top = vertical_throw_linear_drag_top(0.200, 0.3, 2.0, 10.0)
    print(f't_top = {t_top:.3f} s, y_top = {y_top:.3f} m   (no-drag: {2 + 10**2 / (2 * g):.3f} m)')
    print('   note: the notebook cell writes dv/dt = -m*g - k*v (forgets /m); here dv/dt = (-k v - m g)/m')

    print('\n--- Lecture 7: fall time vs height, m = 0.25 kg ---')
    h = np.arange(1, 21)
    A0, B0 = fit_fall_time_power_law(h, 0.25, 0.0)
    print(f'no drag: A = {A0.n:.4f}, B = {B0.n:.4f}   (compendium: A = 0.4513 = sqrt(2/g), B = 0.5000)')
    print(f'with k = 0.4 kg/s from 10 m: t = {fall_time_linear_drag(10, 0.25, 0.4):.3f} s '
          f'(no drag {np.sqrt(2 * 10 / g):.3f} s)   (compendium: 2.237 s vs 1.427 s)')
    A1, B1 = fit_fall_time_power_law(h, 0.25, 0.4)
    print(f'with drag: A = {A1}, B = {B1}   (compendium: A = 0.411 +- 0.011, B = 0.744 +- 0.010)')

    print('\n--- Lecture 7: ball m = 0.2 kg, k = 0.002 kg/m, 15 m/s at 57 deg ---')
    r = projectile_quadratic_drag(0.2, 0.002, 15, 57)
    print(f"apex t = {r['t_top']:.3f} s, x = {r['x_top']:.2f} m, y = {r['y_top']:.2f} m; "
          f"lands t = {r['t_land']:.3f} s, x = {r['x_land']:.2f} m")
    print('   (compendium: apex 1.195 s, 9.12 m, 7.30 m; lands 2.438 s, 17.66 m; no drag 20.9 m, 8.06 m)')

    print('\n--- Simulation Problems 2: tennis ball and shuttlecock, 15 m/s at 45 deg ---')
    tb = ball_with_air_resistance(0.0580, 0.033, 0.50, 15, 45)
    sc = ball_with_air_resistance(0.00500, 0.030, 0.55, 15, 45)
    print(f"tennis ball range {tb['x_land']:.2f} m, shuttlecock range {sc['x_land']:.2f} m, "
          f"vacuum {15**2 / g:.2f} m")
    print('   note: the notebook writes vy\' = -g - ...*vx*v/m (typo, should be vy); the correct form is used here')
    sc2 = ball_with_air_resistance(0.00500, 0.030, 0.55, 18.20, 24.3, y0=1.0)
    t_fine = np.linspace(0, sc2['t_land'], 2000)
    x_fine, y_fine = sc2['sol'].sol(t_fine)[0], sc2['sol'].sol(t_fine)[1]
    print(f"shuttlecock serve 18.20 m/s at 24.3 deg from 1 m: height above the net at x = 2 m: "
          f"{np.interp(2.0, x_fine, y_fine):.2f} m (net 1.55 m), lands at x = {sc2['x_land']:.2f} m")

    print('\n--- Simulation Problems 1: tunnel through the Earth ---')
    r = tunnel_through_earth()
    print(f"to the centre: {r['t_centre']:.0f} s = {r['t_centre'] / 60:.1f} min; to the other side: "
          f"{r['t_other_side'] / 60:.1f} min   (analytic {np.pi / 2 * np.sqrt(R_earth / g) / 60:.1f} and "
          f"{np.pi * np.sqrt(R_earth / g) / 60:.1f} min)")

    print('\n--- Simulation Problems 3: Lennard-Jones, dimensionless ---')
    print(f'force at R0 = 2^(1/6): {lennard_jones_force_dimensionless(2**(1 / 6)):.2e} (equilibrium)')
    sol = lennard_jones_motion(2.0)
    print(f'R0 = 2.0: oscillates between R = {sol.y[0].min():.3f} and {sol.y[0].max():.3f}')

    print('\n--- Exam December 2024, Q4: ruler pendulum, l = 1.00 m, amplitude 45.0 deg ---')
    w2 = 3 * g / (2 * 1.00)
    r = pendulum_period_numeric(45.0, w2)
    print('omega = 0 events (direction +1) at t =', np.round(r['event_times'], 3))
    print(f"T = {r['T']:.3f} s, exact (elliptic) {pendulum_period_exact(45.0, w2):.4f} s, "
          f"small-angle {pendulum_period_small_angle(w2):.2f} s"
          '   (compendium: 0.851, 2.554, 4.256 s; T = 1.70 s (G); small-angle 1.64 s (E, trap))')
