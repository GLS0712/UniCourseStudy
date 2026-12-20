"""
Kinematics: motion in 1D, 2D and 3D (compendium chapter "Kinematics", 10-kin).

Covers spring lectures 1 and 2 (textbook chapters 3 and 4):
  - position, velocity and acceleration; reading v-t and a-t graphs (areas)
  - the four constant-acceleration equations (each solved for any unknown,
    plus a sympy solver that finds whatever is missing)
  - braking distance, two-phase motion, catching up / meeting
  - free fall and vertical throws
  - vectors in 2D: velocity, acceleration, tangential and radial parts
  - projectile motion: x(t), y(t), time of flight from any height, range,
    max height, landing point, speed+angle to hit a point (sympy and fsolve)
  - horizontal launch, the lecture's missile examples
  - circular motion: omega, period, rpm, centripetal acceleration, "how many g"
  - relative velocity: boat in a river, plane in a wind
  - plots of trajectories

Sign convention: y-axis UP, so gravity is a = -g. Angles in degrees are
called theta_deg; numpy's sin/cos always need radians (np.radians).
"""
from constants import *
import numpy as np
import sympy as sp
from scipy.optimize import fsolve
from scipy.integrate import quad
import matplotlib.pyplot as plt


# %% Position, velocity and acceleration (1D)   [compendium: kin-basics, kin-varying-acc]
def average_velocity(dx, dt):
    """Average velocity = displacement / time (slope of the secant on x-t).

    Formula: v_avg = dx/dt
    dx  displacement x_end - x_start (m), signed
    dt  time interval (s)
    Returns v_avg (m/s).
    Example: average_velocity(100.0, 8.0)   # -> 12.5 m/s
    """
    return dx / dt


def average_acceleration(dv, dt):
    """Average acceleration = change of velocity / time (slope of the secant on v-t).

    Formula: a_avg = dv/dt
    dv  change of velocity v_end - v_start (m/s)
    dt  time interval (s)
    Returns a_avg (m/s^2).
    Example: average_acceleration(20.0, 4.0)   # -> 5.0 m/s^2
    """
    return dv / dt


def derivatives_of_position(x_expr, t_value):
    """x(t), v(t) = dx/dt and a(t) = d2x/dt2 from a formula for x(t), using sympy.

    Formula: v = dx/dt, a = dv/dt
    x_expr   position as a text formula in t, e.g. '2*t**3 - 4*t' (SI units)
    t_value  the time where you want the numbers (s)
    Prints the formulas for v(t) and a(t).
    Returns (x, v, a) at t_value (m, m/s, m/s^2).
    Example: derivatives_of_position('2*t**3 - 4*t', 2.0)   # -> (8.0, 20.0, 24.0)
    """
    t = sp.symbols('t')
    x = sp.sympify(x_expr)
    v = sp.diff(x, t)              # velocity is the slope of x(t)
    a = sp.diff(v, t)              # acceleration is the slope of v(t)
    print('x(t) =', x, '   v(t) =', v, '   a(t) =', a)
    return (float(x.subs(t, t_value)), float(v.subs(t, t_value)), float(a.subs(t, t_value)))


def displacement_from_vt_graph(t_points, v_points):
    """Displacement = (signed) area under a v-t graph made of straight pieces.

    Formula: dx = integral of v dt  (numpy trapezoid rule, exact for straight lines)
    t_points  times where the graph has corners (s), e.g. [0, 4, 10]
    v_points  velocities at those times (m/s), e.g. [4, 4, 10]
    Add the start position yourself: x = x0 + dx.
    Returns dx (m).
    Example: displacement_from_vt_graph([0, 4, 10], [4, 4, 10])   # -> 58.0 m
    """
    return np.trapezoid(v_points, t_points)


def velocity_change_from_at_graph(t_points, a_points):
    """Change of velocity = (signed) area under an a-t graph made of straight pieces.

    Formula: dv = integral of a dt  (numpy trapezoid rule)
    t_points  times where the graph has corners (s)
    a_points  accelerations at those times (m/s^2)
    Returns dv (m/s).
    Example: velocity_change_from_at_graph([0, 2, 5, 8], [0, 0, -3, 0])   # -> -9.0 m/s
    """
    return np.trapezoid(a_points, t_points)


def position_from_velocity_function(v_func, t1, t2, x0=0.0):
    """Position at t2 when v(t) is a known function: x = x0 + integral of v dt.

    Formula: x(t2) = x0 + integral_{t1}^{t2} v(t) dt   (scipy quad)
    v_func  Python function v(t) in m/s, e.g. lambda t: 10 + 2.0*t - 0.05*t**2
    t1, t2  start and end time (s)
    x0      position at t1 (m)
    Returns x(t2) (m).
    Example: position_from_velocity_function(lambda t: 10 + 2.0*t - 0.05*t**2, 0, 30)   # -> 750.0 m
    """
    area, error = quad(v_func, t1, t2)
    return x0 + area


def velocity_from_acceleration_function(a_func, t1, t2, v0=0.0):
    """Velocity at t2 when a(t) is a known function: v = v0 + integral of a dt.

    Formula: v(t2) = v0 + integral_{t1}^{t2} a(t) dt   (scipy quad)
    a_func  Python function a(t) in m/s^2, e.g. lambda t: 2.0 - 0.10*t
    t1, t2  start and end time (s)
    v0      velocity at t1 (m/s)
    Returns v(t2) (m/s).
    Example: velocity_from_acceleration_function(lambda t: 2.0 - 0.10*t, 0, 20, v0=10)   # -> 30.0 m/s
    """
    area, error = quad(a_func, t1, t2)
    return v0 + area


# %% Constant acceleration: the four equations   [compendium: kin-const-acc]
def velocity_const_acc(v0, a, t):
    """Velocity after time t with constant acceleration.

    Formula: v = v0 + a*t
    v0  start velocity (m/s)
    a   acceleration (m/s^2)
    t   time (s)
    Returns v (m/s).
    Example: velocity_const_acc(3.0, 2.0, 4.0)   # -> 11.0 m/s
    """
    return v0 + a * t


def position_const_acc(x0, v0, a, t):
    """Position after time t with constant acceleration.

    Formula: x = x0 + v0*t + 1/2*a*t^2
    x0  start position (m)
    v0  start velocity (m/s)
    a   acceleration (m/s^2)
    t   time (s)
    Returns x (m).
    Example: position_const_acc(0, 0, 4.5, 18)   # -> 729.0 m
    """
    return x0 + v0 * t + 0.5 * a * t**2


def velocity_from_distance_const_acc(v0, a, dx):
    """Speed after a displacement dx with constant acceleration (the time-free equation).

    Formula: v^2 = v0^2 + 2*a*dx   ->   v = sqrt(v0^2 + 2*a*dx)
    v0  start velocity (m/s)
    a   acceleration (m/s^2)
    dx  displacement x - x0 (m)
    Returns the speed |v| (m/s). (NaN if the object never gets that far.)
    Example: velocity_from_distance_const_acc(0, 9.82, 20)   # -> 19.82 m/s
    """
    return np.sqrt(v0**2 + 2 * a * dx)


def displacement_avg_velocity(v0, v, t):
    """Displacement from start and end velocity and time (constant acceleration).

    Formula: x - x0 = 1/2*(v0 + v)*t
    v0  start velocity (m/s)
    v   end velocity (m/s)
    t   time (s)
    Returns x - x0 (m).
    Example: displacement_avg_velocity(20.0, 0.0, 5.0)   # -> 50.0 m
    """
    return 0.5 * (v0 + v) * t


def displacement_from_velocities_const_acc(v0, v, a):
    """Displacement needed to go from v0 to v with constant acceleration a.

    Formula: x - x0 = (v^2 - v0^2) / (2a)
    v0  start velocity (m/s)
    v   end velocity (m/s)
    a   acceleration (m/s^2)
    Returns x - x0 (m).
    Example: displacement_from_velocities_const_acc(25, 0, -5.0)   # -> 62.5 m
    """
    return (v**2 - v0**2) / (2 * a)


def acceleration_from_velocities_time(v0, v, t):
    """Constant acceleration from start/end velocity and time.

    Formula: a = (v - v0)/t
    v0  start velocity (m/s)
    v   end velocity (m/s)
    t   time (s)
    Returns a (m/s^2).
    Example: acceleration_from_velocities_time(0, 27.8, 10)   # -> 2.78 m/s^2
    """
    return (v - v0) / t


def acceleration_from_velocities_distance(v0, v, dx):
    """Constant acceleration from start/end velocity and distance (time-free equation).

    Formula: a = (v^2 - v0^2) / (2*dx)
    v0  start velocity (m/s)
    v   end velocity (m/s)
    dx  displacement (m)
    Returns a (m/s^2).
    Example: acceleration_from_velocities_distance(2.8, 0, 1.0)   # -> -3.92 m/s^2
    """
    return (v**2 - v0**2) / (2 * dx)


def acceleration_from_distance_time(dx, t, v0=0.0):
    """Constant acceleration from displacement and time (x = v0 t + 1/2 a t^2).

    Formula: a = 2*(dx - v0*t) / t^2
    dx  displacement (m)
    t   time (s)
    v0  start velocity (m/s), default 0 (from rest)
    Returns a (m/s^2).
    Example: acceleration_from_distance_time(1.80, 0.87)   # -> 4.756 m/s^2
    """
    return 2 * (dx - v0 * t) / t**2


def time_from_velocities_const_acc(v0, v, a):
    """Time to go from v0 to v with constant acceleration.

    Formula: t = (v - v0)/a
    v0  start velocity (m/s)
    v   end velocity (m/s)
    a   acceleration (m/s^2)
    Returns t (s).
    Example: time_from_velocities_const_acc(25, 0, -5.0)   # -> 5.0 s
    """
    return (v - v0) / a


def time_from_displacement_const_acc(dx, v0, a):
    """Time to cover displacement dx with constant acceleration (solves the quadratic).

    Formula: dx = v0*t + 1/2*a*t^2  ->  t = (-v0 + sqrt(v0^2 + 2*a*dx)) / a
    dx  displacement x - x0 (m)
    v0  start velocity (m/s)
    a   acceleration (m/s^2); if a = 0 then t = dx/v0
    Returns the smallest positive t (s).
    Example: time_from_displacement_const_acc(-1.60, 4.20, -9.82)   # -> 1.141 s
    """
    if a == 0:
        return dx / v0
    roots = np.roots([0.5 * a, v0, -dx])          # 1/2 a t^2 + v0 t - dx = 0
    roots = roots[np.isreal(roots)].real
    positive = roots[roots > 1e-12]
    return float(np.min(positive))


def solve_const_acc_symbolic(dx=None, v0=None, v=None, a=None, t=None):
    """Solve the constant-acceleration equations for whatever is NOT given (sympy).

    Formula: v = v0 + a t,  dx = v0 t + 1/2 a t^2  (the other two follow from these)
    Give any three of: dx (m), v0 (m/s), v (m/s), a (m/s^2), t (s) as numbers.
    Prints the equations and all solutions (check which one is physical!).
    Returns a list of dicts {symbol: value}.
    Example: solve_const_acc_symbolic(v0=25, v=0, a=-5.0)   # -> [{dx: 62.5, t: 5.0}]
    """
    DX, V0, V, A, T = sp.symbols('dx v0 v a t')
    eq1 = sp.Eq(V, V0 + A * T)
    eq2 = sp.Eq(DX, V0 * T + sp.Rational(1, 2) * A * T**2)
    print('Equations:')
    print('  ', eq1)
    print('  ', eq2)
    known = {}
    for sym, val in [(DX, dx), (V0, v0), (V, v), (A, a), (T, t)]:
        if val is not None:
            known[sym] = val
    unknowns = [s for s in [DX, V0, V, A, T] if s not in known]
    sol = sp.solve([eq1.subs(known), eq2.subs(known)], unknowns, dict=True)
    print('Solution(s):')
    for s in sol:
        print('  ', {k: float(val) if val.is_real else val for k, val in s.items()})
    return sol


# %% Braking and two-phase motion   [compendium: kin-braking, kin-two-phase]
def braking_distance(v0, a_brake):
    """Braking distance from speed v0 to rest with constant deceleration.

    Formula: d = v0^2 / (2*a)
    v0       start speed (m/s)  (km/h: use kmh_to_ms first!)
    a_brake  size of the deceleration (m/s^2), a positive number
    Returns d (m).
    Example: braking_distance(25, 5.0)   # -> 62.5 m
    """
    return v0**2 / (2 * a_brake)


def braking_distance_from_time(v0, t_brake):
    """Braking distance when the braking time is given (average speed is v0/2).

    Formula: d = 1/2 * v0 * t
    v0       start speed (m/s)
    t_brake  time until stop (s)
    Returns d (m).
    Example: braking_distance_from_time(kmh_to_ms(220), 4.60)   # -> 140.6 m
    """
    return 0.5 * v0 * t_brake


def braking_deceleration(v0, d):
    """Deceleration needed to stop from v0 within distance d.

    Formula: a = v0^2 / (2d)
    v0  start speed (m/s)
    d   stopping distance (m)
    Returns a (m/s^2), positive number.
    Example: braking_deceleration(25, 62.5)   # -> 5.0 m/s^2
    """
    return v0**2 / (2 * d)


def stopping_distance_with_reaction(v0, t_reaction, a_brake):
    """Total stopping distance = reaction distance (constant speed) + braking distance.

    Formula: d = v0*t_r + v0^2/(2a)
    v0          start speed (m/s)
    t_reaction  reaction time (s)
    a_brake     size of the deceleration (m/s^2)
    Returns d (m).
    Example: stopping_distance_with_reaction(25, 1.0, 5.0)   # -> 87.5 m
    """
    return v0 * t_reaction + v0**2 / (2 * a_brake)


def accelerate_then_brake(a1, a2, T_total):
    """Start from rest, accelerate with a1, brake with a2 to rest; whole trip takes T.

    Formula: v_max = a1 t1 = a2 t2, t1 + t2 = T  ->  t1 = a2 T/(a1+a2);
             distance = area of the v-t triangle = 1/2 * T * v_max
    a1       acceleration in phase 1 (m/s^2)
    a2       size of the braking deceleration (m/s^2)
    T_total  total time (s)
    Returns dict with t1, t2 (s), v_max (m/s), distance (m).
    Example: accelerate_then_brake(1.0, 2.0, 3.0)['distance']   # -> 3.0 m (= a T^2/3)
    """
    t1 = a2 * T_total / (a1 + a2)     # time speeding up
    t2 = T_total - t1                  # time braking
    v_max = a1 * t1                    # top speed at the switch
    distance = 0.5 * T_total * v_max   # triangle area
    return {'t1': t1, 't2': t2, 'v_max': v_max, 'distance': distance}


def accelerate_then_brake_symbolic():
    """Exam August 2017 Q1 done with sympy: accelerate a, brake 2a, total time T.

    Formula: a t1 = 2a t2, t1 + t2 = T, d = 1/2 a t1^2 + a t1 t2 - 1/2 (2a) t2^2
    Edit the equations inside for a new version of the problem.
    Returns the distance as a sympy expression.
    Example: accelerate_then_brake_symbolic()   # -> a*T**2/3
    """
    a, T, t1, t2 = sp.symbols('a T t1 t2', positive=True)
    eq1 = sp.Eq(a * t1, 2 * a * t2)        # same top speed at the switch
    eq2 = sp.Eq(t1 + t2, T)                # total time
    print('Equations:', eq1, ',', eq2)
    sol = sp.solve([eq1, eq2], [t1, t2], dict=True)[0]
    v_max = a * sol[t1]
    d = sp.simplify(sp.Rational(1, 2) * a * sol[t1]**2 + v_max * sol[t2]
                    - sp.Rational(1, 2) * 2 * a * sol[t2]**2)
    print('t1 =', sol[t1], ', t2 =', sol[t2], ', distance =', d)
    return d


# %% Meeting and catching up   [compendium: kin-chase, kin-meet]
def meeting_time_1d(x0_1, v0_1, a_1, x0_2, v0_2, a_2):
    """When do two objects with constant accelerations meet? (same axis)

    Formula: x0_1 + v0_1 t + 1/2 a_1 t^2 = x0_2 + v0_2 t + 1/2 a_2 t^2
    x0_i, v0_i, a_i  start position (m), velocity (m/s), acceleration (m/s^2) of object i
    For two balls in the air use a_1 = a_2 = -g (then g cancels).
    Returns the first time t > 0 (s) (NaN if they never meet).
    Example: meeting_time_1d(0, 15, 0, 0, 0, 3.0)   # -> 10.0 s (motorcycle catches car)
    """
    A = 0.5 * (a_1 - a_2)
    B = v0_1 - v0_2
    C = x0_1 - x0_2
    if abs(A) < 1e-15:                      # same acceleration: linear equation
        roots = np.array([-C / B]) if B != 0 else np.array([])
    else:
        roots = np.roots([A, B, C])
        roots = roots[np.isreal(roots)].real
    positive = roots[roots > 1e-12]
    return float(np.min(positive)) if len(positive) > 0 else np.nan


# %% Free fall and vertical throws   [compendium: kin-free-fall]
def free_fall_time(h, g=g):
    """Time to fall height h from rest (no air resistance).

    Formula: h = 1/2 g t^2  ->  t = sqrt(2h/g)
    h  height (m)
    Returns t (s).
    Example: free_fall_time(10.0)   # -> 1.427 s
    """
    return np.sqrt(2 * h / g)


def free_fall_speed(h, g=g):
    """Speed after falling height h from rest.

    Formula: v = sqrt(2 g h)
    h  height (m)
    Returns v (m/s).
    Example: free_fall_speed(20.0)   # -> 19.82 m/s
    """
    return np.sqrt(2 * g * h)


def gravity_from_drop(h, t):
    """Surface gravity measured by dropping a stone: g = 2h/t^2.

    Formula: h = 1/2 g t^2  ->  g = 2h/t^2
    h  drop height (m)
    t  fall time (s)
    Returns g (m/s^2).
    Example: gravity_from_drop(1.80, 0.87)   # -> 4.756 m/s^2
    """
    return 2 * h / t**2


def vertical_throw_time_to_top(v0, g=g):
    """Time for a ball thrown straight up with v0 to reach the top (v = 0 there).

    Formula: t_top = v0/g
    v0  start speed upwards (m/s)
    Returns t_top (s).
    Example: vertical_throw_time_to_top(15)   # -> 1.527 s
    """
    return v0 / g


def vertical_throw_max_height(v0, g=g):
    """Height above the launch point reached by a ball thrown straight up.

    Formula: h_max = v0^2 / (2g)
    v0  start speed upwards (m/s)
    Returns h_max (m).
    Example: vertical_throw_max_height(15)   # -> 11.46 m
    """
    return v0**2 / (2 * g)


def vertical_throw_landing_time(v0, h0, g=g):
    """Time until a ball thrown up with v0 from height h0 hits the ground (y = 0).

    Formula: 0 = h0 + v0 t - 1/2 g t^2  ->  t = (v0 + sqrt(v0^2 + 2 g h0))/g
    v0  start velocity, positive upwards (m/s) (negative = thrown down)
    h0  start height above the ground (m)
    Returns t (s).
    Example: vertical_throw_landing_time(4.20, 1.60)   # -> 1.141 s
    """
    return (v0 + np.sqrt(v0**2 + 2 * g * h0)) / g


def vertical_position(y0, v0, t, g=g):
    """Height at time t for vertical motion under gravity (y up).

    Formula: y = y0 + v0 t - 1/2 g t^2
    y0  start height (m)
    v0  start velocity, positive upwards (m/s)
    t   time (s)
    Returns y (m).
    Example: vertical_position(100, 0, 2.0)   # -> 80.36 m
    """
    return y0 + v0 * t - 0.5 * g * t**2


def vertical_velocity(v0, t, g=g):
    """Vertical velocity at time t under gravity (y up).

    Formula: v_y = v0 - g t
    v0  start velocity, positive upwards (m/s)
    t   time (s)
    Returns v_y (m/s), negative means moving down.
    Example: vertical_velocity(15, 3.0)   # -> -14.46 m/s
    """
    return v0 - g * t


# %% Vectors in 2D: velocity, acceleration, tangential and radial parts   [compendium: kin-2d]
def speed_from_components(vx, vy, vz=0.0):
    """Speed = length of the velocity vector.

    Formula: |v| = sqrt(vx^2 + vy^2 + vz^2)
    vx, vy, vz  velocity components (m/s)
    Returns |v| (m/s).
    Example: speed_from_components(3.0, 4.0)   # -> 5.0 m/s
    """
    return np.sqrt(vx**2 + vy**2 + vz**2)


def vector_angle_deg(vx, vy):
    """Direction of a 2D vector, measured from the +x axis (counter-clockwise).

    Formula: angle = atan2(vy, vx)
    vx, vy  components
    Returns angle (degrees, between -180 and 180).
    Example: vector_angle_deg(1.0, 1.0)   # -> 45.0 degrees
    """
    return np.degrees(np.arctan2(vy, vx))


def motion_2d_symbolic(x_expr, y_expr, t_value):
    """Velocity and acceleration vectors from r(t) = (x(t), y(t)), using sympy Matrix.

    Formula: v = dr/dt, a = dv/dt (differentiate each component)
    x_expr, y_expr  text formulas in t, e.g. '10*t', '20*t - 4.91*t**2' (SI)
    t_value         time where you want numbers (s)
    Prints r(t), v(t), a(t).
    Returns dict with r, v, a (numpy arrays) and speed at t_value.
    Example: motion_2d_symbolic('3*t', '4*t - 4.91*t**2', 0.0)['speed']   # -> 5.0 m/s
    """
    t = sp.symbols('t')
    r = sp.Matrix([sp.sympify(x_expr), sp.sympify(y_expr)])
    v = r.diff(t)
    a = v.diff(t)
    print('r(t) =', list(r), '  v(t) =', list(v), '  a(t) =', list(a))
    r_num = np.array([float(c.subs(t, t_value)) for c in r])
    v_num = np.array([float(c.subs(t, t_value)) for c in v])
    a_num = np.array([float(c.subs(t, t_value)) for c in a])
    return {'r': r_num, 'v': v_num, 'a': a_num, 'speed': float(np.linalg.norm(v_num))}


def tangential_radial_acceleration(v_vec, a_vec):
    """Split the acceleration into a part along v (changes speed) and perpendicular (turns).

    Formula: a_par = a.v/|v|,   a_perp = sqrt(|a|^2 - a_par^2)
    v_vec  velocity vector, e.g. [vx, vy] (m/s)
    a_vec  acceleration vector (m/s^2)
    a_par > 0: speeding up; < 0: braking. a_perp > 0: the path curves.
    Returns (a_par, a_perp) (m/s^2).
    Example: tangential_radial_acceleration([0, 10], [-3, 4])   # -> (4.0, 3.0)
    """
    v_vec = np.array(v_vec, dtype=float)
    a_vec = np.array(a_vec, dtype=float)
    a_par = np.dot(a_vec, v_vec) / np.linalg.norm(v_vec)
    a_perp = np.sqrt(max(np.dot(a_vec, a_vec) - a_par**2, 0.0))
    return (float(a_par), float(a_perp))


# %% Projectile motion   [compendium: kin-projectile]
def projectile_position(v0, theta_deg, t, x0=0.0, y0=0.0, g=g):
    """Position of a projectile at time t (no air resistance, y up).

    Formula: x = x0 + v0 cos(theta) t,   y = y0 + v0 sin(theta) t - 1/2 g t^2
    v0         launch speed (m/s)
    theta_deg  launch angle above horizontal (degrees)
    t          time (s), may be a numpy array
    x0, y0     launch point (m)
    Returns (x, y) (m).
    Example: projectile_position(20, 30, 1.0)   # -> (17.32, 5.09)
    """
    theta = np.radians(theta_deg)
    x = x0 + v0 * np.cos(theta) * t
    y = y0 + v0 * np.sin(theta) * t - 0.5 * g * t**2
    return (x, y)


def projectile_velocity(v0, theta_deg, t, g=g):
    """Velocity components of a projectile at time t.

    Formula: vx = v0 cos(theta) (constant),   vy = v0 sin(theta) - g t
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    t          time (s)
    Returns (vx, vy) (m/s).
    Example: projectile_velocity(20, 30, 1.0)   # -> (17.32, 0.18)
    """
    theta = np.radians(theta_deg)
    vx = v0 * np.cos(theta)
    vy = v0 * np.sin(theta) - g * t
    return (vx, vy)


def projectile_time_to_top(v0, theta_deg, g=g):
    """Time from launch to the highest point (vy = 0).

    Formula: t_top = v0 sin(theta)/g
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    Returns t_top (s).
    Example: projectile_time_to_top(18, 35)   # -> 1.051 s
    """
    return v0 * np.sin(np.radians(theta_deg)) / g


def projectile_max_height(v0, theta_deg, g=g):
    """Maximum height ABOVE THE LAUNCH POINT.

    Formula: H = (v0 sin(theta))^2 / (2g)
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    Returns H (m). Add y0 for the height above the ground.
    Example: projectile_max_height(18, 35)   # -> 5.43 m
    """
    return (v0 * np.sin(np.radians(theta_deg)))**2 / (2 * g)


def projectile_range(v0, theta_deg, g=g):
    """Range on LEVEL ground (launch and landing at the same height).

    Formula: R = v0^2 sin(2 theta) / g
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    Returns R (m). Max at 45 degrees; 30/60 give the same R.
    Example: projectile_range(18, 35)   # -> 31.00 m
    """
    return v0**2 * np.sin(2 * np.radians(theta_deg)) / g


def projectile_time_of_flight(v0, theta_deg, y0=0.0, y_land=0.0, g=g):
    """Time of flight from launch height y0 to landing height y_land (any heights).

    Formula: y_land = y0 + v0 sin(theta) t - 1/2 g t^2  (take the later, positive root)
             level ground: T = 2 v0 sin(theta)/g
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees), negative = thrown downwards
    y0         launch height (m)
    y_land     landing height (m)
    Returns T (s).
    Example: projectile_time_of_flight(18, 35)   # -> 2.103 s
    """
    v0y = v0 * np.sin(np.radians(theta_deg))
    # 1/2 g t^2 - v0y t + (y_land - y0) = 0, larger root
    return (v0y + np.sqrt(v0y**2 + 2 * g * (y0 - y_land))) / g


def projectile_landing(v0, theta_deg, y0=0.0, y_land=0.0, g=g):
    """Where, when and how fast a projectile lands at height y_land.

    Formula: T from y(T) = y_land;  x = v0 cos(theta) T;  vy = v0 sin(theta) - g T
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    y0         launch height (m)
    y_land     landing height (m)
    Returns dict: t (s), x (m), vx, vy, speed (m/s), angle_deg (below horizontal is negative).
    Example: projectile_landing(15, 0, y0=20)['x']   # -> 30.27 m
    """
    T = projectile_time_of_flight(v0, theta_deg, y0, y_land, g)
    vx, vy = projectile_velocity(v0, theta_deg, T, g)
    x = vx * T
    return {'t': T, 'x': x, 'vx': vx, 'vy': vy,
            'speed': np.sqrt(vx**2 + vy**2), 'angle_deg': np.degrees(np.arctan2(vy, vx))}


def projectile_y_of_x(v0, theta_deg, x, y0=0.0, g=g):
    """Height of the path at horizontal distance x (the trajectory parabola).

    Formula: y = y0 + tan(theta) x - g x^2 / (2 v0^2 cos^2(theta))
    v0         launch speed (m/s)
    theta_deg  launch angle (degrees)
    x          horizontal distance from launch (m)
    y0         launch height (m)
    Returns y (m).
    Example: projectile_y_of_x(15, 45, 10)   # -> 5.636 m
    """
    theta = np.radians(theta_deg)
    return y0 + np.tan(theta) * x - g * x**2 / (2 * v0**2 * np.cos(theta)**2)


def projectile_speed_to_hit(theta_deg, x_target, y_target, g=g):
    """Launch speed needed at a given angle to pass through the point (x, y).

    Formula: from y = tan(theta) x - g x^2/(2 v0^2 cos^2 theta):
             v0 = sqrt( g x^2 / (2 cos^2(theta) (x tan(theta) - y)) )
    theta_deg  launch angle (degrees)
    x_target   horizontal distance (m)
    y_target   height relative to the launch point (m), negative = lower
    Returns v0 (m/s).
    Example: projectile_speed_to_hit(30, 20, -3)   # -> 13.41 m/s (motorcycle jump)
    """
    theta = np.radians(theta_deg)
    return np.sqrt(g * x_target**2 / (2 * np.cos(theta)**2 * (x_target * np.tan(theta) - y_target)))


def projectile_angles_to_hit(v0, x_target, y_target, g=g):
    """The two launch angles (flat and steep) that hit (x, y) with speed v0.

    Formula: tan(theta) = (v0^2 +- sqrt(v0^4 - g (g x^2 + 2 y v0^2))) / (g x)
    v0        launch speed (m/s)
    x_target  horizontal distance (m)
    y_target  height relative to launch (m)
    Returns (theta_low_deg, theta_high_deg); NaN if the point cannot be reached.
    Example: projectile_angles_to_hit(15, 20, 0)   # -> (30.4, 59.6) degrees
    """
    disc = v0**4 - g * (g * x_target**2 + 2 * y_target * v0**2)
    if disc < 0:
        return (np.nan, np.nan)
    low = np.degrees(np.arctan((v0**2 - np.sqrt(disc)) / (g * x_target)))
    high = np.degrees(np.arctan((v0**2 + np.sqrt(disc)) / (g * x_target)))
    return (low, high)


def projectile_hit_point_symbolic(x_target, y_target, T, g=g):
    """Speed and angle that hit (x, y) after time T, solved with sympy (Kinematics 2D notebook).

    Formula: v cos(theta) T = x,   v sin(theta) T - 1/2 g T^2 = y
    x_target, y_target  point to hit, relative to launch (m)
    T                   flight time (s)
    Prints equations and every solution; returns (v, theta_deg) of the solution with v > 0.
    Example: projectile_hit_point_symbolic(40, 5, 2.35)   # -> (21.83, 38.76)
    """
    v, theta = sp.symbols('v theta')
    eq1 = sp.Eq(v * sp.cos(theta) * T, x_target)
    eq2 = sp.Eq(v * sp.sin(theta) * T - sp.Rational(1, 2) * g * T**2, y_target)
    print('Equations:')
    print('  ', eq1)
    print('  ', eq2)
    sol = sp.solve([eq1, eq2], [v, theta], dict=True)
    print(len(sol), 'solution(s):')
    best = None
    for s in sol:
        vv, th = float(s[v]), float(s[theta])
        print('   v = {:.4f} m/s, theta = {:.4f} rad = {:.2f} deg'.format(vv, th, np.degrees(th)))
        if vv > 0:
            best = (vv, float(np.degrees(th)))
    return best


def projectile_hit_point_fsolve(x_target, y_target, T, guess=(10, 1), g=g):
    """Same as projectile_hit_point_symbolic, but purely numerically with scipy fsolve.

    Formula: v cos(theta) T - x = 0,   v sin(theta) T - 1/2 g T^2 - y = 0
    x_target, y_target  point to hit (m)
    T                   flight time (s)
    guess               starting guess (v in m/s, theta in rad)
    Returns (v, theta_deg).
    Example: projectile_hit_point_fsolve(40, 5, 2.35)   # -> (21.83, 38.76)
    """
    def equations(unknowns):
        v, theta = unknowns
        return (v * np.cos(theta) * T - x_target,
                v * np.sin(theta) * T - 0.5 * g * T**2 - y_target)
    v, theta = fsolve(equations, guess)
    print('residuals (should be ~0):', [float(r) for r in equations((v, theta))])
    return (float(v), float(np.degrees(theta)))


def projectile_symmetric_symbolic():
    """Derive H, R and T for level-ground projectile motion with sympy (Kinematics 2D notebook).

    Formula: v cos(theta) T = R,  v sin(theta) T - 1/2 g T^2 = 0,
             v sin(theta) T/2 - 1/2 g (T/2)^2 = H
    Prints the equations and the (non-trivial) solution.
    Returns dict {H, R, T} of sympy expressions.
    Example: projectile_symmetric_symbolic()   # -> {H: v**2 sin^2/(2g), R: ..., T: 2 v sin/g}
    """
    H, R, gs, theta, v, T = sp.symbols('H R g theta v T')
    eq1 = sp.Eq(v * sp.cos(theta) * T, R)
    eq2 = sp.Eq(v * sp.sin(theta) * T - sp.Rational(1, 2) * gs * T**2, 0)
    eq3 = sp.Eq(v * sp.sin(theta) * T / 2 - sp.Rational(1, 2) * gs * (T / 2)**2, H)
    print('Equations:')
    for eq in [eq1, eq2, eq3]:
        print('  ', eq)
    sols = sp.solve([eq1, eq2, eq3], [H, R, T], dict=True)
    sol = [s for s in sols if s[T] != 0][0]       # drop the trivial T = 0 solution
    print('Solution:')
    for k in [H, R, T]:
        print('  ', k, '=', sp.simplify(sol[k]))
    return sol


def projectile_with_height_limit(L, h_top, y0=0.0, g=g):
    """Launch speed/angle to reach distance L with the top of the path at height h_top.

    (Lecture 2 missile.) Target at height 0, launch at height y0, top at h_top
    (all heights above the target).
    Formula: v0y = sqrt(2 g (h_top - y0)),  t_up = v0y/g,  t_down = sqrt(2 h_top/g),
             T = t_up + t_down,  v0x = L/T
    L      horizontal distance (m)
    h_top  height of the top point above the target (m)
    y0     launch height above the target (m)
    Returns dict: v0 (m/s), theta_deg, T (s), v0x, v0y (m/s).
    Example: projectile_with_height_limit(30000, 1000, g=9.8)['theta_deg']   # -> 7.6 degrees
    """
    v0y = np.sqrt(2 * g * (h_top - y0))   # rise from launch to the top
    t_up = v0y / g
    t_down = np.sqrt(2 * h_top / g)        # free fall from the top to the target
    T = t_up + t_down
    v0x = L / T
    return {'v0': np.sqrt(v0x**2 + v0y**2), 'theta_deg': np.degrees(np.arctan2(v0y, v0x)),
            'T': T, 'v0x': v0x, 'v0y': v0y}


def projectile_height_limit_symbolic(L, h_top, y0, g=g):
    """The lecture-2 missile solved with sympy, exactly as on the slide.

    Formula: L = v0x T,  0 = y0 + v0y T - 1/2 g T^2,  v0y = g t,
             y0 + v0y t - 1/2 g t^2 = h_top,  tan(theta) = v0y/v0x
    L, h_top, y0  distance, top height, launch height (m)
    Prints equations and all solutions; returns the physical one (all positive) as a dict.
    Example: projectile_height_limit_symbolic(30000, 1000, 500, g=9.8)['T']   # -> 24.4 s
    """
    v0x, v0y, T, t, theta = sp.symbols('v0x v0y T t theta')
    eqs = [sp.Eq(L, v0x * T),
           sp.Eq(0, y0 + v0y * T - sp.Rational(1, 2) * g * T**2),
           sp.Eq(v0y, g * t),
           sp.Eq(y0 + v0y * t - sp.Rational(1, 2) * g * t**2, h_top),
           sp.Eq(sp.tan(theta), v0y / v0x)]
    print('Equations:')
    for eq in eqs:
        print('  ', eq)
    sols = sp.solve(eqs, [v0x, v0y, T, t, theta], dict=True)
    good = None
    for s in sols:
        vals = {str(k): float(val) for k, val in s.items()}
        print('  ', {k: round(val, 4) for k, val in vals.items()})
        if vals['v0x'] > 0 and vals['v0y'] > 0 and vals['T'] > 0 and good is None:
            good = vals
    good['theta_deg'] = np.degrees(np.arctan2(good['v0y'], good['v0x']))
    good['v0'] = np.hypot(good['v0x'], good['v0y'])
    return good


def horizontal_launch(v, h, g=g):
    """Object launched horizontally with speed v from height h (e.g. dropped from a plane).

    Formula: t = sqrt(2h/g),  d = v t,  v_impact = sqrt(v^2 + 2 g h)
    v  horizontal speed (m/s)
    h  height (m)
    Returns dict: t (s), d (m), speed (m/s), angle_deg (below horizontal).
    Example: horizontal_launch(100, 500)['d']   # -> 1009.1 m
    """
    t = np.sqrt(2 * h / g)          # vertical motion is a free fall from rest
    d = v * t                       # horizontal motion at constant speed
    vy = g * t
    return {'t': t, 'd': d, 'speed': np.sqrt(v**2 + vy**2), 'angle_deg': np.degrees(np.arctan(vy / v))}


def projectile_range_table(speeds, angles_deg, g=g):
    """Print range R and top height H for every speed/angle combination (level ground).

    Formula: R = v0^2 sin(2 theta)/g,  H = (v0 sin theta)^2/(2g)
    speeds      list of launch speeds (m/s)
    angles_deg  list of angles (degrees)
    Returns a 2D numpy array of ranges, rows = speeds, columns = angles.
    Example: projectile_range_table([10, 11, 12], [40, 50, 60])[1, 2]   # -> 10.67 m
    """
    table = np.zeros((len(speeds), len(angles_deg)))
    print('v0 (m/s) | ' + ' | '.join('{:>5.0f} deg: R, H'.format(a) for a in angles_deg))
    for i, v0 in enumerate(speeds):
        row = []
        for j, ang in enumerate(angles_deg):
            table[i, j] = projectile_range(v0, ang, g)
            row.append('{:6.2f}, {:5.2f}'.format(table[i, j], projectile_max_height(v0, ang, g)))
        print('{:8.2f} | '.format(v0) + ' | '.join(row))
    return table


def plot_projectile(v0, theta_deg, y0=0.0, y_land=0.0, g=g, label=None):
    """Plot the path y(x) of one projectile until it lands at y_land.

    Formula: x = v0 cos(theta) t, y = y0 + v0 sin(theta) t - 1/2 g t^2
    v0, theta_deg, y0, y_land as in projectile_landing.
    Returns None (shows a plot).
    Example: plot_projectile(15, 45)   # -> shows the parabola
    """
    T = projectile_time_of_flight(v0, theta_deg, y0, y_land, g)
    t = np.linspace(0, T, 300)
    x, y = projectile_position(v0, theta_deg, t, 0.0, y0, g)
    plt.figure()
    plt.plot(x, y, 'b-', label=label or 'v0 = {} m/s, {} deg'.format(v0, theta_deg))
    plt.xlabel('$x$ (m)')
    plt.ylabel('$y$ (m)')
    plt.grid(color='k', linestyle='--', linewidth=0.5)
    plt.legend()
    plt.show()


def plot_projectiles(speeds, angles_deg, g=g):
    """Plot a family of trajectories (all speed/angle combinations) from the origin.

    Formula: x = v0 cos(theta) t, y = v0 sin(theta) t - 1/2 g t^2
    speeds      list of launch speeds (m/s)
    angles_deg  list of angles (degrees)
    Returns None (shows a plot).
    Example: plot_projectiles([10, 11, 12], [40, 50, 60])   # -> shows 9 curves
    """
    plt.figure()
    for v0 in speeds:
        for ang in angles_deg:
            T = projectile_time_of_flight(v0, ang, 0, 0, g)
            t = np.linspace(0, T, 200)
            x, y = projectile_position(v0, ang, t, 0, 0, g)
            plt.plot(x, y, label='{} m/s, {} deg'.format(v0, ang))
    plt.xlabel('$x$ (m)')
    plt.ylabel('$y$ (m)')
    plt.grid()
    plt.legend(fontsize=7)
    plt.show()


# %% Circular motion   [compendium: kin-circ]
def angular_velocity_from_period(T):
    """Angular velocity from the period (time for one turn).

    Formula: omega = 2 pi / T
    T  period (s)
    Returns omega (rad/s).
    Example: angular_velocity_from_period(2.0)   # -> 3.1416 rad/s
    """
    return 2 * np.pi / T


def period_from_angular_velocity(omega):
    """Period from angular velocity.

    Formula: T = 2 pi / omega
    omega  angular velocity (rad/s)
    Returns T (s).
    Example: period_from_angular_velocity(np.pi)   # -> 2.0 s
    """
    return 2 * np.pi / omega


def rpm_from_angular_velocity(omega):
    """Revolutions per minute from angular velocity (inverse of rpm_to_rad_s).

    Formula: rpm = 60 omega / (2 pi)
    omega  angular velocity (rad/s)
    Returns rpm (1/min).
    Example: rpm_from_angular_velocity(1200)   # -> 11459 rpm
    """
    return 60 * omega / (2 * np.pi)


def circular_speed(r, T):
    """Speed in uniform circular motion from radius and period.

    Formula: v = 2 pi r / T = r omega
    r  radius (m)
    T  period (s)
    Returns v (m/s).
    Example: circular_speed(13.26, 30)   # -> 2.777 m/s
    """
    return 2 * np.pi * r / T


def centripetal_acceleration(v, r):
    """Centripetal (radial) acceleration from speed and radius; points to the centre.

    Formula: a_c = v^2 / r
    v  speed (m/s)
    r  radius (m)
    Returns a_c (m/s^2).
    Example: centripetal_acceleration(10, 5)   # -> 20.0 m/s^2
    """
    return v**2 / r


def centripetal_acceleration_omega(omega, r):
    """Centripetal acceleration from angular velocity and radius.

    Formula: a_c = omega^2 r
    omega  angular velocity (rad/s)  (rpm: use rpm_to_rad_s first)
    r      radius (m)
    Returns a_c (m/s^2).
    Example: centripetal_acceleration_omega(rpm_to_rad_s(10000), 0.0761)   # -> 83450 m/s^2
    """
    return omega**2 * r


def centripetal_acceleration_period(v, T):
    """Centripetal acceleration from speed and period (radius not needed).

    Formula: a_c = v omega = 2 pi v / T
    v  speed (m/s)
    T  period (s)
    Returns a_c (m/s^2).
    Example: centripetal_acceleration_period(10 / 3.6, 30)   # -> 0.5818 m/s^2
    """
    return 2 * np.pi * v / T


def radius_from_centripetal(a_c, omega):
    """Radius from centripetal acceleration and angular velocity (centrifuge).

    Formula: r = a_c / omega^2
    a_c    centripetal acceleration (m/s^2)  ("8500 g" -> 8500*g)
    omega  angular velocity (rad/s)
    Returns r (m).
    Example: radius_from_centripetal(8500 * 9.82, rpm_to_rad_s(10000))   # -> 0.0761 m
    """
    return a_c / omega**2


def acceleration_in_g(a, g=g):
    """Express an acceleration in units of g ("how many g").

    Formula: n = a / g
    a  acceleration (m/s^2)
    Returns n (dimensionless).
    Example: acceleration_in_g(0.5818, g=9.8)   # -> 0.0594
    """
    return a / g


def total_acceleration_circular(v, r, a_t):
    """Total acceleration in non-uniform circular motion (speed changing).

    Formula: a_c = v^2/r,  a = sqrt(a_c^2 + a_t^2),  angle between a and the radius = atan(a_t/a_c)
    v    speed (m/s)
    r    radius (m)
    a_t  tangential acceleration dv/dt = r alpha (m/s^2)
    Returns (a_total (m/s^2), angle_deg from the inward radius).
    Example: total_acceleration_circular(4.0, 2.0, 6.0)   # -> (10.0, 36.87)
    """
    a_c = v**2 / r
    return (np.sqrt(a_c**2 + a_t**2), np.degrees(np.arctan2(a_t, a_c)))


# %% Relative motion   [compendium: kin-relative]
def relative_velocity(v_P_rel_S2, v_S2_rel_S):
    """Galilean velocity addition: v(P/S) = v(P/S') + v(S'/S), as vectors.

    Formula: v_PS = v_PS' + v_S'S   (read the subscripts like fractions)
    v_P_rel_S2  velocity of P relative to the moving frame S', e.g. [vx, vy] (m/s)
    v_S2_rel_S  velocity of S' relative to S (e.g. the water or the wind) (m/s)
    Returns (vector as numpy array, its size).
    Example: relative_velocity([0, 4.0], [3.0, 0])   # -> (array([3., 4.]), 5.0)
    """
    v = np.array(v_P_rel_S2, dtype=float) + np.array(v_S2_rel_S, dtype=float)
    return (v, float(np.linalg.norm(v)))


def heading_against_crosswind(v_rel_medium, v_crosswind):
    """Heading to travel straight across a side current/wind, and the resulting ground speed.

    Formula: sin(beta) = v_wind / v_rel,   v_ground = sqrt(v_rel^2 - v_wind^2)
    v_rel_medium  speed relative to air/water (any unit)
    v_crosswind   wind/current speed perpendicular to the wanted direction (same unit)
    Returns (beta_deg: angle to steer INTO the wind, v_ground in the same unit).
    Example: heading_against_crosswind(240, 100)   # -> (24.6, 218.2)
    """
    beta = np.degrees(np.arcsin(v_crosswind / v_rel_medium))
    return (beta, np.sqrt(v_rel_medium**2 - v_crosswind**2))


def boat_crossing_river(v_boat, v_river, width):
    """Boat crossing a river: (1) pointing straight across, (2) aiming to land straight opposite.

    Formula: (1) t = w/v_boat, drift = v_river t, ground speed sqrt(v_b^2 + v_r^2)
             (2) sin(beta) = v_river/v_boat, t = w / sqrt(v_b^2 - v_r^2)
    v_boat   boat speed relative to the water (m/s)
    v_river  river speed (m/s)
    width    river width (m)
    Returns dict with t_straight, drift, v_ground_straight, beta_deg, t_aimed.
    Example: boat_crossing_river(4.0, 3.0, 100)['drift']   # -> 75.0 m
    """
    t1 = width / v_boat
    result = {'t_straight': t1, 'drift': v_river * t1,
              'v_ground_straight': np.hypot(v_boat, v_river)}
    if v_river < v_boat:
        result['beta_deg'] = np.degrees(np.arcsin(v_river / v_boat))
        result['t_aimed'] = width / np.sqrt(v_boat**2 - v_river**2)
    return result


def boat_speed_from_up_down_times(T_down, T_up):
    """Boat speed relative to water, in units of the river speed v0, from trip times.

    Formula: (v + v0) T_down = L = (v - v0) T_up  ->  v/v0 = (T_up + T_down)/(T_up - T_down)
    T_down  time downstream (s)
    T_up    time upstream (s), longer
    Returns v/v0 (dimensionless).
    Example: boat_speed_from_up_down_times(1.0, 2.0)   # -> 3.0 (v = 3 v0)
    """
    return (T_up + T_down) / (T_up - T_down)


# %% Braking towards an obstacle, and accelerate-cruise-brake   [compendium: kin-braking, kin-two-phase]
def speed_at_obstacle(v0, t_r, a_brake, D):
    """Speed when the car reaches an obstacle D ahead (reaction time first, then braking).

    Formula: v^2 = v0^2 - 2 a (D - v0 t_r)   (0 if the car stops before the obstacle)
    v0       speed before braking (m/s)
    t_r      reaction time (s)
    a_brake  braking deceleration, size (m/s^2)
    D        distance to the obstacle when the driver sees it (m)
    Returns v (m/s) at the obstacle; 0 if it stops in time (it also prints where it stops).
    Example: speed_at_obstacle(95 / 3.6, 1.5, 8.0, 60)   # -> 19.2 m/s (69 km/h)
    """
    s_brake = D - v0 * t_r                      # distance left for braking
    if s_brake <= 0:
        return v0                               # hits it before braking starts
    v2 = v0**2 - 2 * a_brake * s_brake
    if v2 <= 0:
        print(f'stops {s_brake - v0**2 / (2 * a_brake):.2f} m before the obstacle')
        return 0.0
    return np.sqrt(v2)


def accelerate_cruise_brake(D, a1, a2, v_max):
    """Fastest way over a distance D from rest to rest with a top speed (trapezoid v-t graph).

    Formula: t1 = v_max/a1, d1 = v_max^2/(2 a1);  t3 = v_max/a2, d3 = v_max^2/(2 a2);
             d2 = D - d1 - d3 at top speed, t2 = d2/v_max;  T = D/v_max + v_max/(2 a1) + v_max/(2 a2)
    If d2 < 0 the top speed is never reached: then it is a triangle (see accelerate_then_brake).
    D distance (m), a1 acceleration (m/s^2), a2 braking (size, m/s^2), v_max top speed (m/s)
    Returns dict with t1, t2, t3, d1, d2, d3, T.
    Example: accelerate_cruise_brake(500, 1.0, 2.0, 10)['T']   # -> 57.5 s
    """
    t1, d1 = v_max / a1, v_max**2 / (2 * a1)
    t3, d3 = v_max / a2, v_max**2 / (2 * a2)
    d2 = D - d1 - d3
    if d2 < 0:
        print('top speed is never reached: use accelerate_then_brake (triangle)')
    t2 = d2 / v_max
    return {'t1': t1, 't2': t2, 't3': t3, 'd1': d1, 'd2': d2, 'd3': d3, 'T': t1 + t2 + t3}


# %% Worked examples
if __name__ == "__main__":
    print('--- Lecture 1: braking distance from 25 m/s at 5.0 m/s^2 ---')
    print(f'd = {braking_distance(25, 5.0):.1f} m   (compendium: 62.5 m)')
    solve_const_acc_symbolic(v0=25, v=0, a=-5.0)

    print('\n--- Training exam December 2024, Q2 (= training exam 2025): car in a soft field ---')
    d = braking_distance_from_time(kmh_to_ms(220), 4.60)
    print(f'v0 = {kmh_to_ms(220):.1f} m/s, d = {d:.0f} m   (compendium: 141 m)')

    print('\n--- Lecture 1: aeroplane taking off, a = 4.5 m/s^2 for 18 s ---')
    print(f'v = {velocity_const_acc(0, 4.5, 18):.0f} m/s, runway = {position_const_acc(0, 0, 4.5, 18):.0f} m'
          '   (compendium: 81 m/s, 729 m)')

    print('\n--- Lecture 1: motorcycle catches a car at 15 m/s with a = 3.0 m/s^2 ---')
    t = meeting_time_1d(0, 15, 0, 0, 0, 3.0)
    print(f't = {t:.1f} s, x = {15 * t:.0f} m   (compendium: 10 s, 150 m)')

    print('\n--- Exam August 2017, Q1: accelerate a, brake 2a, total time T ---')
    accelerate_then_brake_symbolic()
    print('numbers a = 1, T = 3:', accelerate_then_brake(1.0, 2.0, 3.0), '  (compendium: d = aT^2/3 = 3)')

    print('\n--- Lecture 1: ball thrown up at 15 m/s ---')
    print(f't_top = {vertical_throw_time_to_top(15):.2f} s, h_max = {vertical_throw_max_height(15):.1f} m'
          '   (compendium: 1.53 s, 11.5 m)')

    print('\n--- Exam June 2025, Q4: two balls meet in the air ---')
    t = meeting_time_1d(0, 50, -g, 100, 0, -g)
    print(f't = {t:.1f} s, height = {vertical_position(100, 0, t):.1f} m   (compendium: 2.0 s, 80.4 m)')

    print('\n--- Exam summer 2024, Q1: stone thrown up 4.20 m/s from 1.60 m (value only) ---')
    print(f't = {vertical_throw_landing_time(4.20, 1.60):.4f} s   (compendium: 1.141 s; uncertainty: see uncertainty.py)')

    print('\n--- Exam May 2017, Q3: g on a planet from a drop (R part: gravitation) ---')
    g_p = gravity_from_drop(1.80, 0.87)
    print(f'g_p = {g_p:.3f} m/s^2, R = sqrt(GM/g_p) = {np.sqrt(G * 1.07e24 / g_p):.3g} m   (compendium: 4.756, 3.87e6 m)')

    print('\n--- Exam summer 2024, Q3 (= training exam Dec 2024, Q3): x(10 s) from v-t graph ---')
    x10 = 10.0 + displacement_from_vt_graph([0, 4, 10], [4, 4, 10])
    print(f'x(10) = {x10:.1f} m   (compendium: 68.0 m)')

    print('\n--- Exam December 2024, Q1: velocity before braking from a-t graph ---')
    dv = velocity_change_from_at_graph([0, 2, 5, 8], [0, 0, -3, 0])
    print(f'dv = {dv:.1f} m/s, so v(0) = {-dv:.1f} m/s   (compendium: 9 m/s)')

    print('\n--- Lecture 1: v(t) from a(t) = 2.0 - 0.10 t, v0 = 10 m/s ---')
    print(f'v(20) = {velocity_from_acceleration_function(lambda t: 2.0 - 0.10 * t, 0, 20, 10):.1f} m/s, '
          f'x(30) = {position_from_velocity_function(lambda t: 10 + 2.0 * t - 0.05 * t**2, 0, 30):.0f} m'
          '   (compendium: 30 m/s, 750 m)')

    print('\n--- Exam summer 2024, Q4: which accelerations turn the car? (v up) ---')
    for name, a_vec in [('A fwd', [0, 1]), ('B back', [0, -1]), ('C left', [-1, 0]), ('D right', [1, 0]),
                        ('E fwd-left', [-1, 1]), ('F back-left', [-1, -1])]:
        a_par, a_perp = tangential_radial_acceleration([0, 1], a_vec)
        print(f'   {name:12s} a_par = {a_par:+.2f}, a_perp = {a_perp:.2f} -> turns: {a_perp > 1e-9}')
    print('   (compendium: C, D, E, F)')

    print('\n--- Lecture 2: kicked ball 18 m/s at 35 degrees ---')
    print(f'R = {projectile_range(18, 35):.1f} m, T = {projectile_time_of_flight(18, 35):.2f} s, '
          f'H = {projectile_max_height(18, 35):.2f} m   (compendium: 31.0 m, 2.10 s, 5.43 m)')
    projectile_symmetric_symbolic()

    print('\n--- Exam summer 2024, Q5 / training exam Dec 2024, Q4: which throw lands at 10.7 m? ---')
    projectile_range_table([10, 11, 12], [40, 50, 60])
    print('   (compendium: 11 m/s at 60 deg -> 10.67 m)')

    print('\n--- Exam August 2017, Q3: object dropped from a plane, v = 100 m/s, h = 500 m ---')
    print(f"d = {horizontal_launch(100, 500)['d']:.0f} m   (compendium: 1009 m)")

    print('\n--- Kinematics 2D notebook: hit (40 m, 5 m) after 2.35 s ---')
    print('sympy :', projectile_hit_point_symbolic(40, 5, 2.35))
    print('fsolve:', projectile_hit_point_fsolve(40, 5, 2.35))
    print('   (notebook: v = 21.83 m/s, theta = 0.6765 rad = 38.76 deg)')

    print('\n--- Lecture 2: missile, L = 30 km, top below 1 km (g = 9.8) ---')
    m1 = projectile_with_height_limit(30000, 1000, 0, g=9.8)
    print(f"v0 = {m1['v0']:.0f} m/s, theta = {m1['theta_deg']:.1f} deg, T = {m1['T']:.1f} s"
          '   (compendium: 1059 m/s, 7.6 deg, 28.6 s)')
    print('--- Lecture 2: same missile from a 500 m mountain ---')
    m2 = projectile_height_limit_symbolic(30000, 1000, 500, g=9.8)
    print(f"v0 = {m2['v0']:.0f} m/s, theta = {m2['theta_deg']:.1f} deg, T = {m2['T']:.1f} s"
          '   (compendium: 1234 m/s (slide 1230), 4.6 deg, 24.4 s)')

    print('\n--- Lecture 2: motorcycle jump, 30 deg, lands 20 m away and 3 m lower ---')
    v0 = projectile_speed_to_hit(30, 20, -3)
    print(f'v0 = {v0:.1f} m/s, flight = {projectile_time_of_flight(v0, 30, 3, 0):.2f} s   (compendium: 13.4 m/s, 1.72 s)')

    print('\n--- Lecture 2 quiz: cyclist once around in 30 s at 10 km/h (g = 9.8) ---')
    a = centripetal_acceleration_period(kmh_to_ms(10), 30)
    print(f'a = {a:.2f} m/s^2 = {acceleration_in_g(a, g=9.8):.3f} g   (compendium: 0.58 m/s^2, 0.059 g)')

    print('\n--- Lecture 2: centrifuge a_t = 8 m/s^2 for 15 s, r = 10 cm ---')
    v = velocity_const_acc(0, 8, 15)
    print(f'v = {v:.0f} m/s, rpm = {rpm_from_angular_velocity(v / 0.10):.0f}   (compendium: 120 m/s, about 11 500 rpm)')

    print('\n--- Exam June 2025, Q7: centrifuge 10000 rpm, 8500 g ---')
    r = radius_from_centripetal(8500 * g, rpm_to_rad_s(10000))
    print(f'r = {r * 100:.2f} cm   (compendium: 7.6 cm)')

    print('\n--- Lecture 2: plane 240 km/h in a 100 km/h side wind, must fly north ---')
    beta, vg = heading_against_crosswind(240, 100)
    print(f'heading {beta:.1f} deg west of north, ground speed {vg:.0f} km/h   (compendium: 24.6 deg, 218 km/h)')

    print('\n--- Exam June 2025, Q5: boat L downstream in T, upstream in 2T ---')
    print(f'v = {boat_speed_from_up_down_times(1.0, 2.0):.1f} v0   (compendium: v = 3 v0)')

    print('\n--- Chapter 3, problem 6: 95 km/h, reaction 1.5 s, brakes 8.0 m/s^2, pedestrian 60 m ahead ---')
    v = speed_at_obstacle(95 / 3.6, 1.5, 8.0, 60)
    print(f'v = {v:.1f} m/s = {v * 3.6:.0f} km/h when it reaches the pedestrian   (answer B: 69 km/h)')

    print('\n--- Chapter 3, problem 9: RC car, 500 m, a = 1.00 and -2.00 m/s^2, v_max = 10 m/s ---')
    r = accelerate_cruise_brake(500, 1.0, 2.0, 10)
    print(f"t1 = {r['t1']:.1f} s, t2 = {r['t2']:.1f} s, t3 = {r['t3']:.1f} s, T = {r['T']:.1f} s")
