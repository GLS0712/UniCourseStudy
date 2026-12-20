"""
Forces and Newton's laws (compendium chapter "Forces and Newton's laws", 13-force).

Covers spring lectures 5 and 6 (textbook chapters 5 and 6):
  - weight, net force from components
  - inclined plane with and without friction (acceleration, normal force,
    static friction needed, angle where sliding starts)
  - bodies connected by strings: Atwood machine, block on a table + hanging
    mass, movable pulleys, boxes pushed together, rope between two trees
  - elevators: apparent weight and cable tension
  - static and kinetic friction, pulling boxes with an angled rope
  - Hooke's law (spring force)
  - air drag f = D v^2, D = 1/2 rho C A, Stokes drag, terminal velocity
  - dynamics of circular motion: conical pendulum, car in a curve, banked
    curve, rotor, string force in a vertical circle
  - stacked blocks (centre of mass, does the top block slip?)
  - sympy helpers in the style of the Newton's laws notebook (*_symbolic)
    and a general solve_newton_symbolic(equations, unknowns)

Method (lecture 5): free-body diagram for each body -> choose axes ->
N2 in x and y for each body -> add constraints (same string = same a) ->
solve symbolically -> check units and limits.
"""
from constants import *
import numpy as np
import sympy as sp


# %% Newton's laws: weight and net force   [compendium: force-newton, force-five, force-components]
def weight(m, g=g):
    """Weight (gravity force) on a mass m.

    Formula: w = m g
    m  mass (kg)
    Returns w (N).
    Example: weight(10)   # -> 98.2 N
    """
    return m * g


def net_force_components(forces):
    """Add forces given as (size, angle) pairs; angle from +x axis, counter-clockwise.

    Formula: Fx = sum F cos(angle), Fy = sum F sin(angle), |F| = sqrt(Fx^2 + Fy^2)
    forces  list of (F in N, angle_deg) tuples, e.g. [(10, 0), (10, 90)]
    Returns (Fx, Fy, F_size, angle_deg).
    Example: net_force_components([(10, 0), (10, 90)])   # -> (10.0, 10.0, 14.14, 45.0)
    """
    Fx = sum(F * np.cos(np.radians(ang)) for F, ang in forces)
    Fy = sum(F * np.sin(np.radians(ang)) for F, ang in forces)
    return (float(Fx), float(Fy), float(np.hypot(Fx, Fy)), float(np.degrees(np.arctan2(Fy, Fx))))


def acceleration_from_forces(F_net, m):
    """Newton's 2nd law solved for the acceleration.

    Formula: a = F_net / m
    F_net  net force (N)
    m      mass (kg)
    Returns a (m/s^2).
    Example: acceleration_from_forces(100, 40)   # -> 2.5 m/s^2
    """
    return F_net / m


def solve_newton_symbolic(equations, unknowns, values=None):
    """Solve a set of Newton's-law equations with sympy, printing equations and solution.

    Formula: whatever you write, e.g. Eq(M*a, M*g - T), Eq(m*a, T - m*g)
    equations  list of sympy Eq(...) (make symbols with sp.symbols('M m a T g'))
    unknowns   list of the symbols to solve for
    values     optional dict {symbol: number} substituted into the solution
    Returns dict {unknown: expression} (or numbers if values given).
    Example: solve_newton_symbolic([sp.Eq(sp.Symbol('m')*sp.Symbol('a'), sp.Symbol('F'))], [sp.Symbol('a')])   # -> {a: F/m}
    """
    print('Equations:')
    for eq in equations:
        print('  ', eq)
    sol = sp.solve(equations, unknowns, dict=True)
    if len(sol) == 0:
        print('No solution found')
        return {}
    if len(sol) > 1:
        print(len(sol), 'solutions found, showing all, returning the first:')
        for s in sol:
            print('  ', s)
    sol = {k: sp.simplify(v) for k, v in sol[0].items()}
    print('Solution:')
    for k, v in sol.items():
        print('  ', k, '=', v)
    if values is not None:
        sol = {k: v.subs(values) for k, v in sol.items()}
        print('With numbers:')
        for k, v in sol.items():
            print('  ', k, '=', float(v) if v.is_number else v)
    return sol


# %% Inclined plane   [compendium: force-incline, force-method]
def normal_force_incline(m, theta_deg, g=g):
    """Normal force on a body on a slope (no other force perpendicular to the slope).

    Formula: n = m g cos(theta)
    m          mass (kg)
    theta_deg  slope angle (degrees)
    Returns n (N).
    Example: normal_force_incline(10, 25)   # -> 89.0 N
    """
    return m * g * np.cos(np.radians(theta_deg))


def gravity_along_incline(m, theta_deg, g=g):
    """Component of gravity along the slope (down the slope).

    Formula: F = m g sin(theta)
    m          mass (kg)
    theta_deg  slope angle (degrees)
    Returns F (N). At rest, static friction must equal exactly this.
    Example: gravity_along_incline(10, 25)   # -> 41.5 N
    """
    return m * g * np.sin(np.radians(theta_deg))


def incline_acceleration(theta_deg, mu_k=0.0, moving='down', g=g):
    """Acceleration along a slope, with kinetic friction (mass cancels).

    Formula: sliding down: a = g (sin(theta) - mu_k cos(theta))   (positive = down the slope)
             moving up:    a = -g (sin(theta) + mu_k cos(theta))  (slowing down)
    theta_deg  slope angle (degrees)
    mu_k       kinetic friction coefficient (0 = smooth)
    moving     'down' or 'up' (direction of the velocity)
    Returns a (m/s^2), positive down the slope.
    Example: incline_acceleration(30, 0.2)   # -> 3.209 m/s^2
    """
    theta = np.radians(theta_deg)
    if moving == 'down':
        return g * (np.sin(theta) - mu_k * np.cos(theta))
    return -g * (np.sin(theta) + mu_k * np.cos(theta))


def incline_stays_at_rest(theta_deg, mu_s):
    """Does a block stay at rest on a slope? Needs m g sin(theta) <= mu_s m g cos(theta).

    Formula: at rest if tan(theta) <= mu_s
    theta_deg  slope angle (degrees)
    mu_s       static friction coefficient
    Returns True / False.
    Example: incline_stays_at_rest(20, 0.40)   # -> True
    """
    return bool(np.tan(np.radians(theta_deg)) <= mu_s)


def incline_max_angle(mu_s):
    """Largest slope angle where a block can rest (sliding starts above it).

    Formula: tan(theta_max) = mu_s
    mu_s  static friction coefficient
    Returns theta_max (degrees).
    Example: incline_max_angle(0.40)   # -> 21.8 degrees
    """
    return np.degrees(np.arctan(mu_s))


def mu_from_incline_angle(theta_deg):
    """Friction coefficient from the angle where sliding starts (mu_s) or where the
    block slides at constant velocity (mu_k).

    Formula: mu = tan(theta)
    theta_deg  angle (degrees)
    Returns mu.
    Example: mu_from_incline_angle(21.8)   # -> 0.400
    """
    return np.tan(np.radians(theta_deg))


def incline_constant_velocity_extra_force(m, theta_deg, mu_k, g=g):
    """Extra force up the slope (e.g. air drag on a skier) when sliding DOWN at constant velocity.

    Formula: 0 = m g sin(theta) - mu_k m g cos(theta) - F   ->   F = m g (sin - mu_k cos)
    m          mass (kg)
    theta_deg  slope angle (degrees)
    mu_k       kinetic friction coefficient
    Returns F (N).
    Example: incline_constant_velocity_extra_force(100, 21.3, 0.100, g=9.81)   # -> 265.0 N
    """
    theta = np.radians(theta_deg)
    return m * g * (np.sin(theta) - mu_k * np.cos(theta))


def incline_pull_force(m, theta_deg, mu_k=0.0, a=0.0, g=g):
    """Force PARALLEL to the slope needed to pull a block UP with acceleration a.

    Formula: F - m g sin(theta) - mu_k m g cos(theta) = m a
    m          mass (kg)
    theta_deg  slope angle (degrees)
    mu_k       kinetic friction coefficient
    a          acceleration up the slope (m/s^2), 0 = constant velocity
    Returns F (N).
    Example: incline_pull_force(10, 30, 0.2)   # -> 66.1 N
    """
    theta = np.radians(theta_deg)
    return m * a + m * g * np.sin(theta) + mu_k * m * g * np.cos(theta)


def stacked_boxes_incline_rope(m_top, m_bottom, theta_deg, g=g):
    """Box A on box B on a smooth slope; B held by a rope parallel to the slope (lecture 5).

    Formula: n_BA = m_A g cos(theta),  f_on_A = m_A g sin(theta),
             T = (m_A + m_B) g sin(theta)
    m_top, m_bottom  masses (kg)
    theta_deg        slope angle (degrees)
    Returns dict: n_on_top, friction_on_top, rope_tension (N).
    Example: stacked_boxes_incline_rope(2.0, 5.0, 30)['rope_tension']   # -> 34.37 N
    """
    theta = np.radians(theta_deg)
    return {'n_on_top': m_top * g * np.cos(theta),
            'friction_on_top': m_top * g * np.sin(theta),
            'rope_tension': (m_top + m_bottom) * g * np.sin(theta)}


def incline_symbolic(case='slide'):
    """Inclined plane with sympy, as in the Newton's laws notebook.

    Formula: slide: m a = m g sin(theta) - mu_k n,  n - m g cos(theta) = 0
             rest:  m g sin(theta) - f_s = 0,  n - m g cos(theta) = 0,  f_s <= mu_s n
    case  'slide' (find a and n) or 'rest' (find n, f_s and the condition on mu_s)
    Returns the solution dict.
    Example: incline_symbolic('slide')   # -> {a: g*(sin(theta) - mu_k*cos(theta)), n: g*m*cos(theta)}
    """
    m, a, gs, muk, mus, theta, n, fs = sp.symbols('m a g mu_k mu_s theta n f_s', positive=True)
    if case == 'slide':
        eq1 = sp.Eq(m * a, m * gs * sp.sin(theta) - muk * n)
        eq2 = sp.Eq(n - m * gs * sp.cos(theta), 0)
        return solve_newton_symbolic([eq1, eq2], [a, n])
    eq1 = sp.Eq(m * gs * sp.sin(theta) - fs, 0)
    eq2 = sp.Eq(n - m * gs * sp.cos(theta), 0)
    sol = solve_newton_symbolic([eq1, eq2], [n, fs])
    condition = sp.simplify(sol[fs] / sol[n])
    print('At rest requires f_s <= mu_s n, i.e. mu_s >=', condition)
    sol[mus] = condition
    return sol


def incline_push_matrix_symbolic():
    """Horizontal push F on a block on a smooth slope, with vectors (Work and Energy notebook style).

    Formula: forces as sympy Matrix vectors; N2 along e_parallel and along e_normal:
             m a = (F + w + n).e_par,   0 = (F + w + n).e_norm
    Edit the force vectors inside for another problem (e.g. add friction -mu*N*e_par).
    Returns dict {a, N}.
    Example: incline_push_matrix_symbolic()   # -> {a: F*cos(theta)/m - g*sin(theta), N: ...}
    """
    m, gs, F, a, N, theta = sp.symbols('m g F a N theta', positive=True)
    e_par = sp.Matrix([sp.cos(theta), sp.sin(theta)])      # up the slope
    e_norm = sp.Matrix([-sp.sin(theta), sp.cos(theta)])    # out of the slope
    Push = sp.Matrix([F, 0])
    Weight = sp.Matrix([0, -m * gs])
    Normal = N * e_norm
    Sum_F = Push + Weight + Normal
    eq_par = sp.Eq(m * a, Sum_F.dot(e_par))
    eq_norm = sp.Eq(Sum_F.dot(e_norm), 0)
    return solve_newton_symbolic([eq_par, eq_norm], [a, N])


# %% Bodies connected by strings and pulleys   [compendium: force-atwood, force-cm]
def atwood_acceleration(m_light, m_heavy, g=g):
    """Acceleration of an Atwood machine (two masses over a massless pulley).

    Formula: a = (M - m) g / (M + m)
    m_light  the lighter mass m (kg), goes up
    m_heavy  the heavier mass M (kg), goes down
    Returns a (m/s^2).
    Example: atwood_acceleration(1.0, 1.5)   # -> 1.964 m/s^2
    """
    return (m_heavy - m_light) * g / (m_heavy + m_light)


def atwood_tension(m_light, m_heavy, g=g):
    """String tension in an Atwood machine (between the two weights).

    Formula: T = 2 m M g / (M + m)
    m_light, m_heavy  masses (kg)
    Returns T (N).
    Example: atwood_tension(1.0, 1.5)   # -> 11.78 N
    """
    return 2 * m_light * m_heavy * g / (m_heavy + m_light)


def atwood_symbolic(values=None):
    """Atwood machine with sympy, exactly as in the Newton's laws notebook.

    Formula: M a = M g - T,   m a = T - m g   (M down positive, m up positive)
    values  optional dict of numbers, e.g. {'M': 1.0, 'm': 0.1, 'g': 9.82}
    Returns dict {a, T}.
    Example: atwood_symbolic({'M': 1.0, 'm': 0.1, 'g': 9.82})   # -> {a: 8.035, T: 1.785}
    """
    M, m, a, T, gs = sp.symbols('M m a T g')
    eq1 = sp.Eq(M * a, M * gs - T)
    eq2 = sp.Eq(m * a, T - m * gs)
    subs = None if values is None else {sp.Symbol(k): v for k, v in values.items()}
    return solve_newton_symbolic([eq1, eq2], [a, T], subs)


def boxes_pushed_together(M, m, F, mu_k=0.0, g=g):
    """Two boxes side by side on a floor, the first (M) pushed with horizontal force F.

    Formula: (M + m) a = F - mu_k (M + m) g,   contact force on m: N = m a + mu_k m g
    M     mass of the pushed box (kg)
    m     mass of the front box (kg)
    F     push (N)
    mu_k  kinetic friction (same for both), 0 = smooth
    Returns (a (m/s^2), contact force N (N)).
    Example: boxes_pushed_together(3.0, 1.0, 20.0)   # -> (5.0, 5.0)
    """
    a = (F - mu_k * (M + m) * g) / (M + m)
    contact = m * a + mu_k * m * g
    return (a, contact)


def boxes_pushed_symbolic(values=None):
    """Two boxes pushed on a smooth floor, sympy (Newton's laws notebook).

    Formula: M a = F - N_mM,   m a = N_Mm,   N_Mm = N_mM (Newton's 3rd law)
    values  optional dict, e.g. {'M': 3.0, 'm': 1.0, 'F': 20}
    Returns dict {a, N_Mm, N_mM}.
    Example: boxes_pushed_symbolic({'M': 3.0, 'm': 1.0, 'F': 20})   # -> {a: 5, N_Mm: 5, N_mM: 5}
    """
    M, m, a, F, NMm, NmM = sp.symbols('M m a F N_Mm N_mM')
    eqs = [sp.Eq(M * a, F - NmM), sp.Eq(m * a, NMm), sp.Eq(NMm, NmM)]
    subs = None if values is None else {sp.Symbol(k): v for k, v in values.items()}
    return solve_newton_symbolic(eqs, [a, NMm, NmM], subs)


def table_and_hanging_mass(m_table, m_hang, mu_k=0.0, hanging_moving='down', g=g):
    """Block on a table tied over a pulley to a hanging mass (with kinetic friction on the table).

    Formula: hanging mass moving down:  a = (m2 g - mu_k m1 g)/(m1 + m2)
             hanging mass moving up:    a = (m2 g + mu_k m1 g)/(m1 + m2), slowing down
             tension from the hanging mass: T = m2 (g - a)  (a counted down)
    m_table         block on the table m1 (kg)
    m_hang          hanging mass m2 (kg)
    mu_k            kinetic friction between block and table
    hanging_moving  'down' or 'up' (direction of the velocity of the hanging mass)
    Returns (a, T): a positive = hanging mass accelerates downward (m/s^2), T (N).
    Example: table_and_hanging_mass(2.0, 1.0, 0.2)   # -> (1.964, 7.856)
    """
    friction = mu_k * m_table * g
    if hanging_moving == 'down':
        a = (m_hang * g - friction) / (m_table + m_hang)     # friction pulls back toward the table
    else:
        a = (m_hang * g + friction) / (m_table + m_hang)     # friction now also pulls the same way
    T = m_hang * (g - a)
    return (a, T)


def movable_pulley_acceleration(m_table, m_hang, g=g):
    """Box on a smooth table, string over a fixed pulley down around a MOVABLE pulley carrying m2.

    Formula: a2 = a1/2,  T = m1 a1,  m2 g - 2T = m2 a2  ->  a1 = 2 m2 g / (4 m1 + m2)
    m_table  box on the table m1 (kg)
    m_hang   mass on the movable pulley m2 (kg)
    Returns (a1, a2) (m/s^2).
    Example: movable_pulley_acceleration(1.0, 1.0)   # -> (3.928, 1.964)
    """
    a1 = 2 * m_hang * g / (4 * m_table + m_hang)
    return (a1, a1 / 2)


def mu_from_movable_pulley_constant_velocity(m_hang, M_box):
    """Two boxes M on rough tables, rope down around a movable pulley with mass m;
    m sinks at constant velocity (training exam Dec 2024, Q9).

    Formula: 2T = m g,  T = mu M g   ->   mu = m / (2M)
    m_hang  mass on the movable pulley (kg)
    M_box   mass of each box (kg)
    Returns mu.
    Example: mu_from_movable_pulley_constant_velocity(2.0, 10)   # -> 0.10
    """
    return m_hang / (2 * M_box)


def rope_tension_hanging_middle(m, angle_deg, g=g):
    """Tension in a rope with a mass hanging at its middle, each half at angle to the horizontal.

    Formula: 2 T sin(angle) = m g  ->  T = m g / (2 sin(angle))
    m          hanging mass (kg)
    angle_deg  angle of each rope half ABOVE THE HORIZONTAL (degrees)
    Returns T (N).
    Example: rope_tension_hanging_middle(20, 22)   # -> 262.1 N
    """
    return m * g / (2 * np.sin(np.radians(angle_deg)))


# %% Elevators and apparent weight   [compendium: force-elevator]
def elevator_apparent_weight(m, a, g=g):
    """Normal force / scale reading / rope force for a mass in an accelerating elevator.

    Formula: n - m g = m a   ->   n = m (g + a)
    m  mass (kg)
    a  acceleration, POSITIVE UPWARDS (m/s^2) (braking on the way down is upwards!)
    Returns n (N).
    Example: elevator_apparent_weight(75, 1.5)   # -> 849.0 N
    """
    return m * (g + a)


def elevator_acceleration_from_scale(reading, m, g=g):
    """Elevator acceleration from a scale reading (the direction of motion stays unknown).

    Formula: a = n/m - g   (positive = upwards)
    reading  scale/rope force (N)
    m        mass (kg)
    Returns a (m/s^2).
    Example: elevator_acceleration_from_scale(127, 10)   # -> 2.88 m/s^2
    """
    return reading / m - g


def elevator_cable_tension(M, a, n_people=0, m_person=0.0, g=g):
    """Cable tension for an elevator of mass M with n people of mass m, accelerating a (up +).

    Formula: T - (M + n m) g = (M + n m) a   ->   T = (M + n m)(g + a)
    M         elevator mass (kg)
    a         acceleration, positive upwards (m/s^2)
    n_people  number of people
    m_person  mass per person (kg)
    Returns T (N). One extra person adds m (g + a).
    Example: elevator_cable_tension(500, 1.5, 2, 75)   # -> 7358.0 N
    """
    return (M + n_people * m_person) * (g + a)


# %% Friction   [compendium: force-friction]
def kinetic_friction(mu_k, n):
    """Kinetic (sliding) friction, directed against the sliding velocity.

    Formula: f_k = mu_k n
    mu_k  kinetic friction coefficient
    n     normal force (N)
    Returns f_k (N).
    Example: kinetic_friction(0.30, 2.0 * 9.82)   # -> 5.892 N
    """
    return mu_k * n


def max_static_friction(mu_s, n):
    """Largest possible static friction; the actual f_s is only what N1/N2 needs.

    Formula: f_s <= mu_s n
    mu_s  static friction coefficient
    n     normal force (N)
    Returns f_s_max (N).
    Example: max_static_friction(0.80, 9.82)   # -> 7.856 N
    """
    return mu_s * n


def push_with_friction_acceleration(F, m, mu_k, g=g):
    """Box pushed horizontally across a floor with kinetic friction.

    Formula: a = (F - mu_k m g) / m
    F     horizontal push (N)
    m     mass (kg)
    mu_k  kinetic friction coefficient
    Returns a (m/s^2).
    Example: push_with_friction_acceleration(10, 2.0, 0.30)   # -> 2.054 m/s^2
    """
    return (F - mu_k * m * g) / m


def pull_angled_rope_acceleration(F, angle_deg, m, mu_k, g=g):
    """Box pulled by a rope at angle above horizontal, with kinetic friction.

    Formula: n = m g - F sin(angle),   a = (F cos(angle) - mu_k n)/m
    F          pull (N)
    angle_deg  rope angle above the horizontal (degrees)
    m          mass (kg)
    mu_k       kinetic friction coefficient
    Returns (a (m/s^2), n (N)).
    Example: pull_angled_rope_acceleration(105, 30, 20, 0.1)   # -> (3.827, 143.9)
    """
    ang = np.radians(angle_deg)
    n = m * g - F * np.sin(ang)       # the rope lifts the box a little
    a = (F * np.cos(ang) - mu_k * n) / m
    return (a, n)


def max_boxes_pulled(F, angle_deg, m_box, mu_k, g=g):
    """How many boxes in a row can be pulled by an angled rope on the first box? (Exam May 2017 Q4)

    Formula: first box: f1 = mu_k (m g - F sin(angle)); every other box: f = mu_k m g;
             possible while F cos(angle) >= f1 + (N-1) f
    F          pull (N)
    angle_deg  rope angle above horizontal (degrees)
    m_box      mass of each box (kg)
    mu_k       kinetic friction coefficient
    Prints the table of total friction. Returns the largest number N.
    Example: max_boxes_pulled(105, 30, 20, 0.1)   # -> 4
    """
    ang = np.radians(angle_deg)
    F_x = F * np.cos(ang)
    f_first = mu_k * (m_box * g - F * np.sin(ang))
    f_other = mu_k * m_box * g
    print('Horizontal pull F cos = {:.1f} N'.format(F_x))
    N = 0
    while True:
        total = f_first + N * f_other          # friction with N+1 boxes
        print('  {} boxes: total friction {:.1f} N'.format(N + 1, total))
        if total > F_x:
            return N
        N += 1


def mu_k_from_stopping(v0, L, g=g):
    """Kinetic friction coefficient for a body sliding to rest from v0 in distance L.

    Formula: 0 = v0^2 - 2 mu_k g L   ->   mu_k = v0^2 / (2 g L)
    v0  start speed (m/s)
    L   sliding distance (m)
    Returns mu_k.
    Example: mu_k_from_stopping(2.8, 1.0)   # -> 0.399
    """
    return v0**2 / (2 * g * L)


def mu_k_from_deceleration(a, g=g):
    """Kinetic friction coefficient from the deceleration of a freely sliding body (slope of v-t).

    Formula: mu_k m g = m |a|   ->   mu_k = |a|/g
    a  deceleration (m/s^2), sign ignored  (e.g. dv/dt read off a v-t graph)
    Returns mu_k.
    Example: mu_k_from_deceleration(2.0 / (24.7 - 5))   # -> 0.0103
    """
    return abs(a) / g


def stacked_blocks_pull_top(m_top, m_bottom, F, mu_s, mu_k, floor_mu_k=0.0, g=g):
    """Two stacked blocks, horizontal force F on the TOP block. Do they slip? (Exam June 2025 Q8)

    Formula: a_cm = (F - floor friction)/(m1 + m2)  (inter-block friction is internal);
             together: bottom needs f = m2 a_cm (+ floor friction); slips if f > mu_s m1 g;
             slipping: a_top = (F - mu_k m1 g)/m1,  a_bottom = (mu_k m1 g - f_floor)/m2
    m_top, m_bottom  masses (kg)
    F                horizontal pull on the top block (N)
    mu_s, mu_k       friction between the blocks
    floor_mu_k       kinetic friction with the floor (0 = smooth)
    Returns dict: a_cm, slips (bool), a_top, a_bottom (m/s^2).
    Example: stacked_blocks_pull_top(1.0, 1.0, 20, 0.80, 0.50)['a_cm']   # -> 10.0 m/s^2
    """
    M = m_top + m_bottom
    f_floor = floor_mu_k * M * g
    a_together = (F - f_floor) / M
    f_needed = m_bottom * a_together + f_floor      # friction the top block must give the bottom one
    slips = f_needed > mu_s * m_top * g
    if not slips:
        return {'a_cm': a_together, 'slips': False, 'a_top': a_together, 'a_bottom': a_together}
    f_k = mu_k * m_top * g
    a_top = (F - f_k) / m_top
    a_bottom = (f_k - f_floor) / m_bottom
    a_cm = (m_top * a_top + m_bottom * a_bottom) / M
    return {'a_cm': a_cm, 'slips': True, 'a_top': a_top, 'a_bottom': a_bottom}


# %% Hooke's law   [compendium: force-hooke]
def hooke_force(k, x, x0=0.0):
    """Spring force (Hooke's law); the sign says it points back towards x0.

    Formula: F = -k (x - x0)
    k   spring constant (N/m)
    x   position / length (m)
    x0  natural length / equilibrium position (m)
    Returns F (N).
    Example: hooke_force(200, 0.05)   # -> -10.0 N
    """
    return -k * (x - x0)


def hooke_spring_constant(F, dx):
    """Spring constant from a force and the stretch it causes.

    Formula: k = F / dx
    F   force (N) (e.g. weight m g of a hanging mass)
    dx  stretch or compression (m)
    Returns k (N/m).
    Example: hooke_spring_constant(0.5 * 9.82, 0.10)   # -> 49.1 N/m
    """
    return F / dx


# %% Air resistance and terminal velocity   [compendium: force-drag]
def drag_constant(rho, C_D, A):
    """Constant D in the quadratic drag law f = D v^2.

    Formula: D = 1/2 rho C_D A
    rho  density of the air/fluid (kg/m^3), air 1.2
    C_D  drag coefficient (sphere ~0.5, car ~0.3, cyclist ~0.9)
    A    cross-section area facing the flow (m^2) (circle: pi r^2)
    Returns D (kg/m).
    Example: drag_constant(1.2, 0.9, 0.5)   # -> 0.27 kg/m
    """
    return 0.5 * rho * C_D * A


def drag_force_quadratic(D, v):
    """Quadratic air drag, opposite to the velocity.

    Formula: f = D v^2
    D  drag constant (kg/m)
    v  speed (m/s)
    Returns f (N).
    Example: drag_force_quadratic(0.25, 20)   # -> 100.0 N
    """
    return D * v**2


def stokes_drag_force(r, eta, v):
    """Linear (Stokes) drag on a small sphere in a viscous fluid.

    Formula: F = 6 pi r eta v
    r    sphere radius (m)
    eta  viscosity (Pa s), water ~1.0e-3
    v    speed (m/s)
    Returns F (N).
    Example: stokes_drag_force(1e-3, 1.0e-3, 0.1)   # -> 1.885e-06 N
    """
    return 6 * np.pi * r * eta * v


def terminal_velocity_quadratic(m, D, g=g):
    """Terminal velocity with quadratic drag (drag = weight).

    Formula: D v_t^2 = m g  ->  v_t = sqrt(m g / D)
    m  mass (kg)
    D  drag constant (kg/m)
    Returns v_t (m/s).
    Example: terminal_velocity_quadratic(70, 0.25)   # -> 52.4 m/s
    """
    return np.sqrt(m * g / D)


def terminal_velocity_linear(m, b, g=g):
    """Terminal velocity with linear drag F = b v.

    Formula: b v_t = m g  ->  v_t = m g / b
    m  mass (kg)
    b  linear drag constant (kg/s) (Stokes: b = 6 pi r eta)
    Returns v_t (m/s).
    Example: terminal_velocity_linear(0.25, 0.4)   # -> 6.14 m/s
    """
    return m * g / b


def terminal_velocity_scaled(v_t1, m1, m2):
    """Terminal velocity for another mass with the same drag constant (v_t ~ sqrt(m)).

    Formula: v_t2 = v_t1 sqrt(m2/m1)
    v_t1    known terminal velocity (m/s)
    m1, m2  the two masses (kg)
    Returns v_t2 (m/s).
    Example: terminal_velocity_scaled(15, 70, 90)   # -> 17.0 m/s
    """
    return v_t1 * np.sqrt(m2 / m1)


def terminal_velocity_incline(m, theta_deg, D, g=g):
    """Top speed rolling/sliding down a slope with quadratic drag (no rolling friction).

    Formula: D v^2 = m g sin(theta)
    m          mass (kg)
    theta_deg  slope angle (degrees) (a gradient of 10 % is arctan(0.10))
    D          drag constant (kg/m)
    Returns v (m/s).
    Example: terminal_velocity_incline(80, np.degrees(np.arctan(0.10)), 0.27)   # -> 17.0 m/s
    """
    return np.sqrt(m * g * np.sin(np.radians(theta_deg)) / D)


# %% Dynamics of circular motion   [compendium: force-circ]
def centripetal_force(m, v, r):
    """Net inward force needed for circular motion (it is tension, friction, normal force ...).

    Formula: F_c = m v^2 / r
    m  mass (kg)
    v  speed (m/s)
    r  radius (m)
    Returns F_c (N).
    Example: centripetal_force(1000, 20, 50)   # -> 8000.0 N
    """
    return m * v**2 / r


def conical_pendulum_period(L, beta_deg, g=g):
    """Period of a conical pendulum (string length L at angle beta to the vertical).

    Formula: T = 2 pi sqrt(L cos(beta) / g)   (independent of the mass)
    L         string length (m)
    beta_deg  angle between string and vertical (degrees)
    Returns T (s).
    Example: conical_pendulum_period(1.0, 30)   # -> 1.867 s
    """
    return 2 * np.pi * np.sqrt(L * np.cos(np.radians(beta_deg)) / g)


def conical_pendulum_speed(L, beta_deg, g=g):
    """Speed of a conical pendulum.

    Formula: tan(beta) = v^2/(g R), R = L sin(beta)  ->  v = sqrt(g L sin(beta) tan(beta))
    L         string length (m)
    beta_deg  angle to the vertical (degrees)
    Returns v (m/s).
    Example: conical_pendulum_speed(1.0, 30)   # -> 1.684 m/s
    """
    beta = np.radians(beta_deg)
    return np.sqrt(g * L * np.sin(beta) * np.tan(beta))


def conical_pendulum_tension(m, beta_deg, g=g):
    """String tension in a conical pendulum (from the vertical balance).

    Formula: T cos(beta) = m g  ->  T = m g / cos(beta)
    m         mass (kg)
    beta_deg  angle to the vertical (degrees)
    Returns T (N).
    Example: conical_pendulum_tension(0.1, 60)   # -> 1.964 N
    """
    return m * g / np.cos(np.radians(beta_deg))


def conical_pendulum_angle_from_tension(m, v, T, L):
    """Angle to the vertical from speed and tension (Exam May 2017 Q5); radius is L sin(A).

    Formula: T sin(A) = m v^2 / (L sin(A))  ->  sin^2(A) = m v^2 / (T L)
    m  mass (kg)
    v  speed (m/s)
    T  string tension (N)
    L  string length (m)
    Returns A (degrees).
    Example: conical_pendulum_angle_from_tension(0.100, 5.5, 2.4, 1.5)   # -> 66.4 degrees
    """
    return np.degrees(np.arcsin(np.sqrt(m * v**2 / (T * L))))


def flat_curve_max_speed(r, mu_s, g=g):
    """Largest speed in a flat curve, held by static friction.

    Formula: mu_s m g = m v^2 / r  ->  v = sqrt(mu_s g r)
    r     curve radius (m)
    mu_s  static friction coefficient tyre/road
    Returns v_max (m/s).
    Example: flat_curve_max_speed(50, 0.8)   # -> 19.8 m/s
    """
    return np.sqrt(mu_s * g * r)


def banked_curve_speed(r, bank_deg, g=g):
    """Design speed for a banked curve WITHOUT friction (normal force alone turns the car).

    Formula: tan(beta) = v^2 / (g r)  ->  v = sqrt(g r tan(beta))
    r         radius (m)
    bank_deg  banking angle (degrees)
    Returns v (m/s).
    Example: banked_curve_speed(100, 15)   # -> 16.2 m/s
    """
    return np.sqrt(g * r * np.tan(np.radians(bank_deg)))


def banked_curve_bank_angle(v, r, g=g):
    """Banking angle so that a car at speed v needs no friction.

    Formula: tan(beta) = v^2 / (g r)
    v  speed (m/s)
    r  radius (m)
    Returns beta (degrees).
    Example: banked_curve_bank_angle(25, 230)   # -> 15.5 degrees
    """
    return np.degrees(np.arctan(v**2 / (g * r)))


def banked_curve_max_speed(r, bank_deg, mu_s, g=g):
    """Largest speed in a banked curve WITH friction (friction points down the bank).

    Formula: v_max^2 = g r (sin(b) + mu cos(b)) / (cos(b) - mu sin(b))
    r         radius (m)
    bank_deg  banking angle (degrees)
    mu_s      static friction coefficient
    Returns v_max (m/s) (inf if no limit).
    Example: banked_curve_max_speed(100, 15, 0.5)   # -> 29.5 m/s
    """
    b = np.radians(bank_deg)
    den = np.cos(b) - mu_s * np.sin(b)
    if den <= 0:
        return np.inf
    return np.sqrt(g * r * (np.sin(b) + mu_s * np.cos(b)) / den)


def rotor_min_speed(R, mu_s, g=g):
    """Minimum wall speed so a person sticks to the wall of a rotor (floor removed).

    Formula: N = m v^2/R,  m g <= mu_s N   ->   v_min = sqrt(g R / mu_s)
    R     radius (m)
    mu_s  static friction coefficient person/wall
    Returns v_min (m/s).
    Example: rotor_min_speed(2.5, 0.40)   # -> 7.83 m/s
    """
    return np.sqrt(g * R / mu_s)


def vertical_circle_speed(v_bottom, R, angle_deg, g=g):
    """Speed at angle phi from the bottom in a vertical circle (energy conservation, string/track).

    Formula: v^2 = v_bottom^2 - 2 g R (1 - cos(phi))   (phi = 90: string horizontal, 180: top)
    v_bottom   speed at the bottom (m/s)
    R          radius (m)
    angle_deg  angle phi from the lowest point (degrees)
    Returns v (m/s) (NaN if it never gets there).
    Example: vertical_circle_speed(10.0, 1.00, 90)   # -> 8.964 m/s
    """
    return np.sqrt(v_bottom**2 - 2 * g * R * (1 - np.cos(np.radians(angle_deg))))


def vertical_circle_tension(m, v, R, angle_deg, g=g):
    """String force at angle phi from the bottom of a vertical circle, given the speed THERE.

    Formula: T - m g cos(phi) = m v^2 / R  ->  T = m v^2/R + m g cos(phi)
             bottom (phi=0): T = m v^2/R + m g;  horizontal (90): T = m v^2/R;  top (180): m v^2/R - m g
    m          mass (kg)
    v          speed at that point (m/s)
    R          radius (m)
    angle_deg  angle from the lowest point (degrees)
    Returns T (N) (negative = string goes slack).
    Example: vertical_circle_tension(1.00, vertical_circle_speed(10.0, 1.00, 90), 1.00, 90)   # -> 80.36 N
    """
    return m * v**2 / R + m * g * np.cos(np.radians(angle_deg))


def vertical_circle_min_speed_top(R, g=g):
    """Smallest speed at the top of a vertical circle/loop (string just slack, gravity alone).

    Formula: m g = m v^2 / R  ->  v = sqrt(g R)
    R  radius (m)
    Returns v_min (m/s).
    Example: vertical_circle_min_speed_top(1.0)   # -> 3.134 m/s
    """
    return np.sqrt(g * R)


# %% More pulling and pushing set-ups (chapter 5-6 problems)   [compendium: force-atwood, force-incline, force-friction, force-circ]
def blocks_in_a_row(F, masses, mu=0.0, angle_deg=0.0):
    """Blocks tied in a row by ropes, the first one pulled by F (on a floor, up a slope, or lifted).

    Formula: (sum m) a = F - (sum m) g (sin(phi) + mu cos(phi));
             rope behind block i: T = F * (mass behind it) / (sum m)   (the same for any mu and phi)
    F          pull on the first block (N)
    masses     list of masses, the pulled one first (kg)
    mu         kinetic friction, the same for all (0 for a smooth surface)
    angle_deg  direction of motion above horizontal: 0 floor, slope angle, 90 lifted straight up
    Returns (a, [tensions between block 1-2, 2-3, ...]).
    Example: blocks_in_a_row(30.0, [3.0, 2.0], angle_deg=90)   # -> (-3.82 m/s^2, [12.0 N])
    """
    M = sum(masses)
    phi = np.radians(angle_deg)
    a = F / M - g * (np.sin(phi) + mu * np.cos(phi))
    tensions = [F * sum(masses[i + 1:]) / M for i in range(len(masses) - 1)]
    return a, tensions


def horizontal_push_on_slope(m, F, theta_deg, mu=0.0):
    """Block on a slope pushed by a HORIZONTAL force F (towards the slope), moving up the slope.

    Formula: n = m g cos(theta) + F sin(theta);  m a = F cos(theta) - m g sin(theta) - mu n
             (holding it still on a smooth slope: F = m g tan(theta))
    m mass (kg), F horizontal push (N), theta slope angle (deg), mu kinetic friction (0 smooth)
    Returns (a up the slope (m/s^2), n (N)).
    Example: horizontal_push_on_slope(2.0, 20.0, 30, mu=0.1)   # -> (2.40 m/s^2, 27.0 N)
    """
    th = np.radians(theta_deg)
    n = m * g * np.cos(th) + F * np.sin(th)
    a = (F * np.cos(th) - m * g * np.sin(th) - mu * n) / m
    return a, n


def slope_and_hanging_mass(M, m, theta_deg, mu=0.0):
    """Block M on a slope, rope over a pulley at the top to a hanging block m.

    Formula: M slides down: (M + m) a = M g sin(theta) - m g - mu M g cos(theta),  T = m (g + a)
             m falls:       (M + m) a = m g - M g sin(theta) - mu M g cos(theta),  T = m (g - a)
    Only the case with a > 0 happens; if both are negative nothing moves.
    M block on the slope (kg), m hanging (kg), theta (deg), mu kinetic friction on the slope
    Returns (direction, a (m/s^2), T (N)); direction 'M down', 'm down' or 'at rest'.
    Example: slope_and_hanging_mass(5.0, 1.0, 30, mu=0.1)   # -> ('M down', 1.75 m/s^2, 11.6 N)
    """
    th = np.radians(theta_deg)
    a_down = (M * g * np.sin(th) - m * g - mu * M * g * np.cos(th)) / (M + m)
    a_up = (m * g - M * g * np.sin(th) - mu * M * g * np.cos(th)) / (M + m)
    if a_down > 0:
        return 'M down', a_down, m * (g + a_down)
    if a_up > 0:
        return 'm down', a_up, m * (g - a_up)
    return 'at rest', 0.0, m * g


def min_pull_force(m, mu):
    """Smallest rope force that pulls a box at constant speed on a rough floor, and its angle.

    Formula: F (cos(a) + mu sin(a)) = mu m g  is smallest for tan(a) = mu:  F_min = mu m g / sqrt(1 + mu^2)
    m mass (kg), mu kinetic friction
    Returns (angle above horizontal (deg), F_min (N)).
    Example: min_pull_force(20.0, 0.5)   # -> (26.6 deg, 87.8 N)
    """
    return np.degrees(np.arctan(mu)), mu * m * g / np.sqrt(1 + mu**2)


def spring_circle_unstretched_length(m, k, R, T):
    """A mass on a spring going round in a horizontal circle: the spring's unstretched length.

    Formula: k (R - L0) = m omega^2 R,  omega = 2 pi / T   =>  L0 = R - m omega^2 R / k
    m mass (kg), k spring constant (N/m), R radius of the circle (m), T period (s)
    Returns L0 (m).
    Example: spring_circle_unstretched_length(0.200, 5.0, 1.0, 3.14)   # -> 0.840 m
    """
    omega = 2 * np.pi / T
    return R - m * omega**2 * R / k


def turntable_slip_period(mu_s, r):
    """Shortest period of a turntable before a coin at distance r starts to slide.

    Formula: m omega^2 r = mu_s m g  =>  T = 2 pi sqrt(r / (mu_s g))
    mu_s static friction, r distance from the axis (m)
    Returns T (s).
    Example: turntable_slip_period(0.5, 0.10)   # -> 0.897 s
    """
    return 2 * np.pi * np.sqrt(r / (mu_s * g))


# %% Worked examples
if __name__ == "__main__":
    print('--- Lecture 5 quiz: man (80 kg) pushes dog (40 kg) with 100 N ---')
    print(f'dog a = {acceleration_from_forces(100, 40):.2f} m/s^2, man a = {acceleration_from_forces(100, 80):.2f} m/s^2'
          '   (compendium: 2.5 and 1.25 m/s^2; both feel 100 N)')

    print('\n--- Box (10 kg) at rest on a 25 degree slope ---')
    print(f'n = {normal_force_incline(10, 25):.1f} N, friction needed = {gravity_along_incline(10, 25):.1f} N'
          '   (compendium: 89.0 N, 41.5 N)')

    print('\n--- Lecture 5: box A (2.0 kg) on box B (5.0 kg) on a 30 degree slope, rope on B ---')
    r = stacked_boxes_incline_rope(2.0, 5.0, 30)
    print(f"n_BA = {r['n_on_top']:.1f} N, friction on A = {r['friction_on_top']:.2f} N, T = {r['rope_tension']:.1f} N"
          '   (compendium: 17.0 N, 9.82 N, 34.4 N)')

    print('\n--- Newton\'s laws notebook: incline, sliding and at rest ---')
    incline_symbolic('slide')
    incline_symbolic('rest')
    print('--- Work and Energy notebook: horizontal push on a smooth slope (vectors) ---')
    incline_push_matrix_symbolic()

    print('\n--- Lecture 5 quiz: 10 kg on a spring scale reading 127 N in an elevator ---')
    print(f'a = {elevator_acceleration_from_scale(127, 10):.2f} m/s^2 upwards   (compendium: 2.88 m/s^2)')

    print('\n--- Exam December 2024, Q6: elevator, T2 - T1 for one extra person ---')
    Ms, ms, a_s, gs = sp.symbols('M m a g')
    T1 = elevator_cable_tension(Ms, a_s, 1, ms, g=gs)
    T2 = elevator_cable_tension(Ms, a_s, 2, ms, g=gs)
    print('T2 - T1 =', sp.factor(T2 - T1), '   numbers m = 75 kg, a = 1.5:',
          f'{elevator_apparent_weight(75, 1.5):.0f} N   (compendium: m(a + g), 849 N)')

    print('\n--- Lecture 5: Atwood machine m = 1.0 kg, M = 1.5 kg ---')
    print(f'a = {atwood_acceleration(1.0, 1.5):.2f} m/s^2, T = {atwood_tension(1.0, 1.5):.1f} N'
          '   (compendium: 1.96 m/s^2, 11.8 N)')
    print('--- Newton\'s laws notebook: Atwood with M = 1.0 kg, m = 0.10 kg ---')
    atwood_symbolic({'M': 1.0, 'm': 0.10, 'g': 9.82})
    print('--- Exam August 2017, Q4: Atwood free-body diagrams: mg < T < Mg ---')
    print(f'm g = {weight(1.0):.2f} N < T = {atwood_tension(1.0, 1.5):.2f} N < M g = {weight(1.5):.2f} N  -> answer C')

    print('\n--- Newton\'s laws notebook: two boxes pushed on a smooth floor ---')
    boxes_pushed_symbolic()

    print('\n--- Lecture 5: box on a table pulled via a movable pulley, m1 = m2 = 1.0 kg ---')
    a1, a2 = movable_pulley_acceleration(1.0, 1.0)
    print(f'a1 = {a1:.2f} m/s^2, a2 = {a2:.2f} m/s^2   (compendium: 3.93, 1.96 m/s^2)')

    print('\n--- Training exam December 2024, Q9: mu from a movable pulley at constant velocity ---')
    print(f'mu = {mu_from_movable_pulley_constant_velocity(2.0, 10):.2f}   (compendium: 0.10)')

    print('\n--- Lecture 5: food bag 20 kg between two trees, rope at 22 degrees ---')
    print(f'T = {rope_tension_hanging_middle(20, 22):.0f} N   (compendium: 262 N)')

    print('\n--- Exam December 2024, Q5: block on rough table, hanging mass on the LEFT (right = +) ---')
    # Example numbers m1 = m2 = 1 kg, mu_k = 1/3. Block moving right = hanging mass moving up.
    a_right, _ = table_and_hanging_mass(1.0, 1.0, 1 / 3, hanging_moving='up')
    a_left, _ = table_and_hanging_mass(1.0, 1.0, 1 / 3, hanging_moving='down')
    print(f'block moving right: a = {-a_right:.2f} m/s^2; moving left: a = {-a_left:.2f} m/s^2'
          '  -> negative throughout, large then small (compendium: answer D)')

    print('\n--- Lecture 6: box 2.0 kg pushed with 10 N, mu_k = 0.30 ---')
    print(f'a = {push_with_friction_acceleration(10, 2.0, 0.30):.2f} m/s^2   (compendium: 2.05 m/s^2)')

    print('\n--- Lecture 5: bottle slides 1.0 m from 2.8 m/s ---')
    print(f'mu_k = {mu_k_from_stopping(2.8, 1.0):.2f}, f = {0.45 * 2.8**2 / 2:.2f} N   (compendium: 0.40, 1.76 N)')

    print('\n--- Lecture 6: block starts to slide when tan(theta) = mu_s = 0.40 ---')
    print(f'theta_max = {incline_max_angle(0.40):.1f} deg   (compendium: 21.8 deg)')

    print('\n--- Training exam December 2024, Q8: air drag on a skier at constant velocity (g = 9.81) ---')
    print(f'F_air = {incline_constant_velocity_extra_force(100, 21.3, 0.100, g=9.81):.0f} N   (compendium: 265 N)')

    print('\n--- Exam May 2017, Q4: how many 20 kg boxes with 105 N at 30 deg, mu_k = 0.1? ---')
    print(f'N = {max_boxes_pulled(105, 30, 20, 0.1)}   (compendium: 4 boxes)')

    print('\n--- Exam June 2025, Q8: two stacked 1.0 kg blocks, 20 N on the top one ---')
    r = stacked_blocks_pull_top(1.0, 1.0, 20, 0.80, 0.50)
    print(f"a_cm = {r['a_cm']:.1f} m/s^2, slips: {r['slips']}, a_top = {r['a_top']:.2f}, a_bottom = {r['a_bottom']:.2f}"
          '   (compendium: 10 m/s^2; 15.1 and 4.91)')

    print('\n--- Exam June 2025, Q9: curling stone, 2.0 m/s to 0 from t = 5 s to 24.7 s ---')
    print(f'mu_k = {mu_k_from_deceleration(2.0 / (24.7 - 5)):.3f}   (compendium: about 0.01)')

    print('\n--- Exam December 2024, Q7: spring held by two people, stretched dxA + dxB ---')
    k, dxA, dxB = sp.symbols('k Delta_x_A Delta_x_B', positive=True)
    print('force on each end:', -hooke_force(k, dxA + dxB), '   (compendium: k(dxA + dxB) on both)')

    print('\n--- Lecture 6: skydiver 70 kg, D = 0.25 kg/m ---')
    print(f'v_t = {terminal_velocity_quadratic(70, 0.25):.0f} m/s   (compendium: 52 m/s)')
    print('--- Lecture 6 quiz: 90 kg friend with the 70 kg parachutist\'s parachute (15 m/s) ---')
    print(f'v_t = {terminal_velocity_scaled(15, 70, 90):.1f} m/s   (compendium: 17.0 m/s)')
    print('--- Lecture 6: cyclist down a 10 % gradient, m = 80 kg, C = 0.9, A = 0.5 m^2 ---')
    D = drag_constant(1.2, 0.9, 0.5)
    v = terminal_velocity_incline(80, np.degrees(np.arctan(0.10)), D)
    print(f'D = {D:.2f} kg/m, v = {v:.1f} m/s = {ms_to_kmh(v):.0f} km/h   (compendium: 0.27, 17.0 m/s, 61 km/h)')

    print('\n--- Lecture 6: conical pendulum L = 1.0 m, beta = 30 deg ---')
    print(f'T = {conical_pendulum_period(1.0, 30):.2f} s   (compendium: 1.87 s)')
    print('--- Exam May 2017, Q5: 100 g on 1.5 m string, 5.5 m/s, tension 2.4 N ---')
    print(f'A = {conical_pendulum_angle_from_tension(0.100, 5.5, 2.4, 1.5):.1f} deg   (compendium: 66 deg)')

    print('\n--- Lecture 6: rotor R = 2.5 m, mu_s = 0.40 ---')
    print(f'v_min = {rotor_min_speed(2.5, 0.40):.1f} m/s   (compendium: 7.8 m/s)')

    print('\n--- Exam June 2025, Q10: string force when horizontal, 1.00 kg, 1.00 m, 10.0 m/s at bottom ---')
    v = vertical_circle_speed(10.0, 1.00, 90)
    print(f'v^2 = {v**2:.2f}, T = {vertical_circle_tension(1.00, v, 1.00, 90):.1f} N   (compendium: 80.36, 80.4 N);'
          f' at the bottom T = {vertical_circle_tension(1.00, 10.0, 1.00, 0):.1f} N (109.8)')

    print('\n--- Exam August 2017, Q6: pearl in a cup, wall leaning out at theta ---')
    m, gs, v, R, n1, n2, th = sp.symbols('m g v R n_1 n_2 theta', positive=True)
    eq_vertical = sp.Eq(n1 + n2 * sp.sin(th) - m * gs, 0)            # C
    eq_radial = sp.Eq(n2 * sp.cos(th), m * v**2 / R)                 # G
    solve_newton_symbolic([eq_vertical, eq_radial], [n1, n2])
    print('   (compendium: C and G are the two equations above)')

    print('\n--- Chapter 5, problem 2: F = 30.0 N lifts m_A = 3.00 kg with m_B = 2.00 kg hanging below ---')
    a, (T,) = blocks_in_a_row(30.0, [3.0, 2.0], angle_deg=90)
    print(f'a = {a:.2f} m/s^2 (negative: F < (m_A + m_B) g, so it cannot lift them), T = {T:.1f} N')
    print('Chapter 5, problem 6: three blocks on a smooth floor, e.g. F = 30 N, 3, 2 and 1 kg:')
    a, (T_AB, T_BC) = blocks_in_a_row(30.0, [3.0, 2.0, 1.0])
    print(f'a = {a:.2f} m/s^2, T_AB = {T_AB:.1f} N, T_BC = {T_BC:.1f} N')

    print('\n--- Chapter 6, problem 6: 200 g on a spring (k = 5.0 N/m) going round, T = 3.14 s, R = 1.0 m ---')
    print(f'L0 = {spring_circle_unstretched_length(0.200, 5.0, 1.0, 3.14):.2f} m   (answer C: 0.84 m)')

    print('\n--- Chapter 6, problem 1: smallest pull at constant speed, e.g. m = 20 kg, mu_k = 0.5 ---')
    ang, F = min_pull_force(20.0, 0.5)
    print(f'tan(theta) = mu: theta = {ang:.1f} deg, F_min = {F:.1f} N')
