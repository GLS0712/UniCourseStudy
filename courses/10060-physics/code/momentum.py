"""
Momentum and collisions (compendium chapter "Momentum and collisions", 16-mom; spring lecture 10).

Covers: momentum p = m v and K = p^2/(2m), impulse and average force (1D and 2D),
conservation of momentum, recoil / explosions / a spring pushing two bodies apart
(how the kinetic energy is shared), completely inelastic collisions (common velocity,
kinetic energy lost), the ballistic pendulum, elastic 1D collisions (formula and the
centre-of-mass "reflection" shortcut), 2D collisions with vectors, centre of mass of
point masses, centre-of-mass velocity and acceleration, and a sympy collision solver.

Rule of thumb: short impact or explosion -> momentum, always.
Something happens after the impact (swing, slide) -> energy for that part.
Danish "impuls" = momentum; English "impulse" = "kraftens impuls" = Delta p.
"""
from constants import *
import numpy as np
import sympy as sp
from sympy import symbols, Eq, solve, Rational
from scipy.integrate import trapezoid


# %% Momentum   [compendium: mom-momentum]
def linear_momentum(m, v):
    """Momentum of a body (works for a number or a vector [vx, vy]).

    Formula: p = m v
    m  mass (kg)
    v  velocity (m/s), number or list
    Returns p (kg m/s), number or numpy array.
    Example: linear_momentum(4, 6)   # -> 24 kg m/s
    """
    return m * np.asarray(v) if np.ndim(v) else m * v


def kinetic_energy_from_momentum(p, m):
    """Kinetic energy from the size of the momentum (same p: lighter body gets more K).

    Formula: K = p^2 / (2m)
    p  momentum (kg m/s)
    m  mass (kg)
    Returns K (J).
    Example: kinetic_energy_from_momentum(1.5, 0.005)   # -> 225.0 J
    """
    return p**2 / (2 * m)


def momentum_from_kinetic_energy(K, m):
    """Size of the momentum from the kinetic energy.

    Formula: p = sqrt(2 m K)
    K  kinetic energy (J)
    m  mass (kg)
    Returns p (kg m/s).
    Example: momentum_from_kinetic_energy(225, 0.005)   # -> 1.5 kg m/s
    """
    return np.sqrt(2 * m * K)


def velocity_vector_2d(speed, angle_deg):
    """Velocity vector from a speed and a direction (angle from the +x axis, counter-clockwise).

    Formula: v = (v cos(angle), v sin(angle))
    speed      size of the velocity (m/s)
    angle_deg  direction (degrees), e.g. 180 = along -x, 210 = down to the left at 30 degrees
    Returns numpy array [vx, vy] (m/s).
    Example: velocity_vector_2d(30, 45)   # -> [21.21, 21.21] m/s
    """
    a = deg_to_rad(angle_deg)
    return np.array([speed * np.cos(a), speed * np.sin(a)])


# %% Impulse and average force   [compendium: mom-impulse]
def impulse_1d(m, v1, v2):
    """Impulse = change of momentum in 1D. GIVE THE VELOCITIES SIGNS (a bounce changes sign).

    Formula: J = Delta p = m (v2 - v1)
    m   mass (kg)
    v1  velocity before (m/s, with sign)
    v2  velocity after (m/s, with sign)
    Returns J (N s = kg m/s).
    Example: impulse_1d(0.40, -30, 20)   # -> 20.0 N s
    """
    return m * (v2 - v1)


def average_force_1d(m, v1, v2, dt):
    """Average force during a short impact (1D).

    Formula: F_av dt = m (v2 - v1)  ->  F_av = m (v2 - v1) / dt
    m   mass (kg)
    v1  velocity before (m/s, with sign)
    v2  velocity after (m/s, with sign)
    dt  contact time (s)
    Returns F_av (N), with sign.
    Example: average_force_1d(0.40, -30, 20, 0.01)   # -> 2000.0 N
    """
    return m * (v2 - v1) / dt


def average_force_2d(m, v1_vec, v2_vec, dt):
    """Average force during an impact in 2D, component by component.

    Formula: F = m (v2 - v1) / dt  for x and y separately
    m       mass (kg)
    v1_vec  velocity before [vx, vy] (m/s)
    v2_vec  velocity after [vx, vy] (m/s)
    dt      contact time (s)
    Returns (Fx, Fy, F_size, angle_deg from +x).
    Example: average_force_2d(0.40, [-20, 0], velocity_vector_2d(30, 45), 0.01)   # -> (1649, 849, 1854, 27.2)
    """
    dv = np.asarray(v2_vec, dtype=float) - np.asarray(v1_vec, dtype=float)
    F = m * dv / dt
    return float(F[0]), float(F[1]), float(np.linalg.norm(F)), float(np.degrees(np.arctan2(F[1], F[0])))


def impulse_from_force_data(F_values, t_values):
    """Impulse as the area under a force-time curve (trapezoid rule).

    Formula: J = integral F(t) dt
    F_values  forces (N)
    t_values  times (s)
    Returns J (N s).
    Example: impulse_from_force_data([0, 2000, 0], [0, 0.005, 0.010])   # -> 10.0 N s
    """
    return trapezoid(F_values, t_values)


# %% Conservation of momentum: recoil, explosions, springs pushing apart   [compendium: mom-conservation]
def recoil_velocity(m_A, m_B, v_B):
    """Velocity of A when A and B start at rest and push apart (recoil, explosion, spring).

    Formula: 0 = m_A v_A + m_B v_B  ->  v_A = -m_B v_B / m_A
    m_A  mass of A (kg)
    m_B  mass of B (kg)
    v_B  velocity of B after (m/s)
    Returns v_A (m/s), opposite sign to v_B.
    Example: recoil_velocity(3.00, 0.00500, 300)   # -> -0.5 m/s
    """
    return -m_B * v_B / m_A


def explosion_energy_sharing(m_A, m_B, K_total=None):
    """How the kinetic energy is shared when two bodies fly apart from rest.

    Formula: same |p|, K = p^2/(2m)  ->  K_A/K_B = m_B/m_A,  K_A = m_B/(m_A + m_B) * K_total
    m_A, m_B  masses (any unit, only the ratio matters)
    K_total   total kinetic energy released (optional)
    Returns (fraction_A, fraction_B) or, with K_total, (K_A, K_B).
    Example: explosion_energy_sharing(4, 1, 17.6)   # -> (3.52, 14.08) MeV (helium 20 %, neutron 80 %)
    """
    f_A = m_B / (m_A + m_B)        # the LIGHT body gets the large share
    f_B = m_A / (m_A + m_B)
    if K_total is None:
        return f_A, f_B
    return f_A * K_total, f_B * K_total


def spring_push_apart(m_A, m_B, E_spring):
    """Velocities when a compressed spring with energy E_spring pushes A and B apart from rest.

    Formula: m_A v_A + m_B v_B = 0 ;  1/2 m_A v_A^2 + 1/2 m_B v_B^2 = E_spring
    m_A, m_B  masses (kg)
    E_spring  stored spring energy (J)
    Returns (v_A, v_B) in m/s (A negative, B positive).
    Example: spring_push_apart(2.00, 6.00, 12.0)   # -> (-3.0, 1.0) m/s
    """
    K_A, K_B = explosion_energy_sharing(m_A, m_B, E_spring)
    return -float(np.sqrt(2 * K_A / m_A)), float(np.sqrt(2 * K_B / m_B))


# %% Completely inelastic collisions (they stick)   [compendium: mom-inelastic, mom-collisions]
def inelastic_collision_velocity(m_A, v_A1, m_B, v_B1):
    """Common velocity after a completely inelastic collision (the bodies stick).

    Formula: m_A v_A1 + m_B v_B1 = (m_A + m_B) v  (= velocity of the centre of mass)
    m_A, v_A1  mass (kg) and velocity (m/s, with sign) of A before
    m_B, v_B1  mass and velocity of B before
    Returns v (same unit as the velocities; km/h in -> km/h out).
    Example: inelastic_collision_velocity(7500, 10, 30000, 0)   # -> 2.0 km/h
    """
    return (m_A * v_A1 + m_B * v_B1) / (m_A + m_B)


def inelastic_collision_energy(m_A, v_A1, m_B, v_B1):
    """Velocity and kinetic energy before/after a completely inelastic collision.

    Formula: v = (m_A v_A1 + m_B v_B1)/(m_A + m_B);  K1 = sum 1/2 m v^2;  K2 = 1/2 (m_A + m_B) v^2
    m_A, v_A1  mass (kg) and velocity (m/s) of A
    m_B, v_B1  mass and velocity of B
    Returns dict: 'v', 'K1', 'K2', 'K_lost', 'K2/K1'.
    Example: inelastic_collision_energy(1.0, 4.0, 3.0, 0)['K_lost']   # -> 6.0 J
    """
    v = inelastic_collision_velocity(m_A, v_A1, m_B, v_B1)
    K1 = 0.5 * m_A * v_A1**2 + 0.5 * m_B * v_B1**2
    K2 = 0.5 * (m_A + m_B) * v**2
    return {'v': v, 'K1': K1, 'K2': K2, 'K_lost': K1 - K2, 'K2/K1': K2 / K1}


# %% Ballistic pendulum   [compendium: mom-inelastic]
def ballistic_pendulum_speed(m_bullet, m_block, h, g=g):
    """Bullet speed from how high a ballistic pendulum swings.

    Formula: step 1 (collision, momentum): m v1 = (m + M) v2
             step 2 (swing, energy): v2 = sqrt(2 g h)  ->  v1 = (m + M)/m * sqrt(2 g h)
    m_bullet  bullet mass (kg)
    m_block   block mass (kg)
    h         height the block rises (m)
    Returns (v1 bullet speed, v2 block speed just after) in m/s.
    Example: ballistic_pendulum_speed(0.00500, 2.00, 0.0300)   # -> (307.8, 0.768) m/s
    """
    v2 = np.sqrt(2 * g * h)                         # energy during the swing
    v1 = (m_bullet + m_block) / m_bullet * v2       # momentum during the impact
    return float(v1), float(v2)


def ballistic_pendulum_height(m_bullet, m_block, v_bullet, g=g):
    """How high a ballistic pendulum swings for a given bullet speed.

    Formula: v2 = m v / (m + M);  h = v2^2 / (2 g)
    m_bullet  bullet mass (kg)
    m_block   block mass (kg)
    v_bullet  bullet speed (m/s)
    Returns h (m).
    Example: ballistic_pendulum_height(0.00500, 2.00, 308)   # -> 0.0300 m
    """
    v2 = m_bullet * v_bullet / (m_bullet + m_block)
    return v2**2 / (2 * g)


# %% Elastic collisions in 1D   [compendium: mom-elastic]
def elastic_collision_1d(m_A, v_A1, m_B, v_B1):
    """Velocities after a 1D elastic collision (momentum AND kinetic energy conserved).

    Formula: v_A2 = ((m_A - m_B) v_A1 + 2 m_B v_B1) / (m_A + m_B)
             v_B2 = ((m_B - m_A) v_B1 + 2 m_A v_A1) / (m_A + m_B)
    m_A, v_A1  mass (kg) and velocity (m/s, with sign) of A
    m_B, v_B1  mass and velocity of B
    Returns (v_A2, v_B2) in m/s.
    Example: elastic_collision_1d(1, 1, 4, -1)   # -> (-2.2, -0.2)  i.e. -11u/5, -u/5
    """
    v_A2 = ((m_A - m_B) * v_A1 + 2 * m_B * v_B1) / (m_A + m_B)
    v_B2 = ((m_B - m_A) * v_B1 + 2 * m_A * v_A1) / (m_A + m_B)
    return v_A2, v_B2


def elastic_collision_cm(m_A, v_A1, m_B, v_B1):
    """Elastic 1D collision by the centre-of-mass shortcut: reflect each velocity around v_cm.

    Formula: v_cm = (m_A v_A1 + m_B v_B1)/(m_A + m_B);  v2 = 2 v_cm - v1  for each body
    m_A, v_A1  mass and velocity of A
    m_B, v_B1  mass and velocity of B
    Returns (v_A2, v_B2, v_cm). Works with sympy symbols too.
    Example: elastic_collision_cm(1, 1, 4, -1)   # -> (-2.2, -0.2, -0.6)
    """
    v_cm = (m_A * v_A1 + m_B * v_B1) / (m_A + m_B)
    return 2 * v_cm - v_A1, 2 * v_cm - v_B1, v_cm


def collision_1d_symbolic(m_A='m', v_A1='u', m_B='4*m', v_B1='-u', elastic=True):
    """Solve a 1D collision with sympy (edit the equations for a new problem).

    Formula: momentum: m_A v_A1 + m_B v_B1 = m_A v_A2 + m_B v_B2
             elastic:  1/2 m_A v_A1^2 + 1/2 m_B v_B1^2 = 1/2 m_A v_A2^2 + 1/2 m_B v_B2^2
             sticking: v_A2 = v_B2
    m_A, v_A1, m_B, v_B1  strings or numbers, e.g. 'm', 'u', '4*m', '-u'
    elastic               True: elastic, False: completely inelastic
    Returns dict {v_A2: ..., v_B2: ...} and prints the equations and K_after/K_before.
    Example: collision_1d_symbolic('m', 'u', '4*m', '-u', elastic=False)   # -> {v_A2: -3*u/5, v_B2: -3*u/5}
    """
    mA, vA1, mB, vB1 = [sp.sympify(q) for q in (m_A, v_A1, m_B, v_B1)]
    vA2, vB2 = symbols('v_A2 v_B2')
    eq_p = Eq(mA * vA1 + mB * vB1, mA * vA2 + mB * vB2)
    if elastic:
        eq2 = Eq(Rational(1, 2) * mA * vA1**2 + Rational(1, 2) * mB * vB1**2,
                 Rational(1, 2) * mA * vA2**2 + Rational(1, 2) * mB * vB2**2)
    else:
        eq2 = Eq(vA2, vB2)
    print(eq_p); print(eq2)
    sols = solve([eq_p, eq2], [vA2, vB2], dict=True)
    # elastic has a "nothing happened" solution v_A2 = v_A1; drop it
    sols = [s for s in sols if sp.simplify(s[vA2] - vA1) != 0] or sols
    sol = {k: sp.simplify(v) for k, v in sols[0].items()}
    K1 = Rational(1, 2) * mA * vA1**2 + Rational(1, 2) * mB * vB1**2
    K2 = Rational(1, 2) * mA * sol[vA2]**2 + Rational(1, 2) * mB * sol[vB2]**2
    print('solution:', sol, '   K_after/K_before =', sp.simplify(K2 / K1))
    return sol


# %% Collisions in 2D   [compendium: mom-billiards]
def collision_2d_unknown_velocity(m_A, vA1, m_B, vB1, vA2):
    """Find B's velocity after a 2D collision from momentum conservation (vectors).

    Formula: m_A vA1 + m_B vB1 = m_A vA2 + m_B vB2  ->  vB2 = (m_A vA1 + m_B vB1 - m_A vA2)/m_B
    m_A, m_B  masses (kg)
    vA1, vB1  velocities before, [vx, vy] (m/s)
    vA2       velocity of A after, [vx, vy] (m/s)
    Returns vB2 as numpy array [vx, vy].
    Example: collision_2d_unknown_velocity(1, [1, -1], 1, [1, 1], [1, 1])   # -> [1, -1] (down-right)
    """
    P = m_A * np.asarray(vA1, dtype=float) + m_B * np.asarray(vB1, dtype=float)   # total momentum
    return (P - m_A * np.asarray(vA2, dtype=float)) / m_B


def inelastic_collision_2d(m_A, vA1, m_B, vB1):
    """Two bodies stick in 2D: common velocity vector, its speed and direction.

    Formula: v = (m_A vA1 + m_B vB1)/(m_A + m_B)  (each component)
    m_A, m_B  masses (kg)
    vA1, vB1  velocities before, [vx, vy] (m/s)
    Returns (v_vec, speed, angle_deg).
    Example: inelastic_collision_2d(1000, [20, 0], 2000, [0, 10])   # -> ([6.67, 6.67], 9.43, 45.0)
    """
    v = (m_A * np.asarray(vA1, dtype=float) + m_B * np.asarray(vB1, dtype=float)) / (m_A + m_B)
    return v, float(np.linalg.norm(v)), float(np.degrees(np.arctan2(v[1], v[0])))


def total_kinetic_energy(masses, velocities):
    """Total kinetic energy of several bodies (velocities may be numbers or vectors).

    Formula: K = sum 1/2 m_i |v_i|^2
    masses      list of masses (kg)
    velocities  list of velocities (numbers or [vx, vy]) (m/s)
    Returns K (J). Use it to check if a collision is elastic.
    Example: total_kinetic_energy([1, 4], [-2.2, -0.2])   # -> 2.5 J
    """
    return sum(0.5 * m * np.sum(np.asarray(v, dtype=float)**2) for m, v in zip(masses, velocities))


# %% Centre of mass   [compendium: mom-cm]
def centre_of_mass(masses, positions):
    """Centre of mass of point masses (1D numbers or 2D/3D points).

    Formula: r_cm = sum m_i r_i / sum m_i
    masses     list of masses (kg)
    positions  list of positions: numbers (1D) or [x, y] (m)
    Returns x_cm (number) or r_cm (numpy array).
    Example: centre_of_mass([1.0, 3.0], [0, 2.0])   # -> 1.5 m
    """
    m = np.asarray(masses, dtype=float)
    r = np.asarray(positions, dtype=float)
    if r.ndim == 1:
        return float(np.sum(m * r) / np.sum(m))
    return (m[:, None] * r).sum(axis=0) / m.sum()


def centre_of_mass_velocity(masses, velocities):
    """Velocity of the centre of mass = total momentum / total mass (unchanged by collisions).

    Formula: v_cm = sum m_i v_i / sum m_i = P / M
    masses      list of masses (kg)
    velocities  list of velocities, numbers or [vx, vy] (m/s)
    Returns v_cm.
    Example: centre_of_mass_velocity([1, 4], [1, -1])   # -> -0.6 m/s
    """
    return centre_of_mass(masses, velocities)


def centre_of_mass_acceleration(F_ext_total, M_total):
    """Acceleration of the centre of mass: only EXTERNAL forces count (internal friction cancels).

    Formula: M a_cm = sum F_ext
    F_ext_total  sum of external forces (N), number or vector
    M_total      total mass (kg)
    Returns a_cm (m/s^2).
    Example: centre_of_mass_acceleration(20, 2.0)   # -> 10.0 m/s^2
    """
    return np.asarray(F_ext_total) / M_total if np.ndim(F_ext_total) else F_ext_total / M_total


def stacked_blocks_pulled(m_top, m_bottom, F, mu_s, mu_k, g=g):
    """Two stacked blocks on a frictionless floor, force F on the top block: do they slip?

    Formula: together: a = F/(m_top + m_bottom), needs friction m_bottom a <= mu_s m_top g;
             slipping: a_top = (F - mu_k m_top g)/m_top, a_bottom = mu_k m_top g / m_bottom
    m_top, m_bottom  masses (kg)
    F                pull on the top block (N)
    mu_s, mu_k       friction coefficients between the blocks
    Returns dict: 'a_cm', 'slip', 'a_top', 'a_bottom' (m/s^2).
    Example: stacked_blocks_pulled(1.0, 1.0, 20, 0.80, 0.50)['a_cm']   # -> 10.0 m/s^2
    """
    M = m_top + m_bottom
    a_cm = F / M                                   # always: only F is external and horizontal
    slip = m_bottom * a_cm > mu_s * m_top * g      # needed friction larger than possible?
    if slip:
        f = mu_k * m_top * g
        a_top, a_bottom = (F - f) / m_top, f / m_bottom
    else:
        a_top = a_bottom = a_cm
    return {'a_cm': a_cm, 'slip': bool(slip), 'a_top': a_top, 'a_bottom': a_bottom}


if __name__ == "__main__":
    print('--- Lecture 10: ball against a wall, average force ---')
    print(f'Delta p = {impulse_1d(0.40, -30, 20):.0f} kg m/s, F_av = {average_force_1d(0.40, -30, 20, 0.01):.0f} N'
          '   (compendium: 20 kg m/s, 2000 N)')
    print(f'card: F = {abs(average_force_1d(0.16, 30, -25, 0.0020)):.0f} N   (compendium: 4400 N)')

    print('\n--- Lecture 10: football kick (2D) ---')
    Fx, Fy, F, ang = average_force_2d(0.40, [-20, 0], velocity_vector_2d(30, 45), 0.01)
    print(f'Fx = {Fx:.0f} N, Fy = {Fy:.0f} N, F = {F:.0f} N at {ang:.1f} deg   (compendium: 1649, 849, 1854 N, 27.2 deg)')

    print('\n--- Lecture 10 quiz: Wozniacki return ---')
    Fx, Fy, F, ang = average_force_2d(0.058, velocity_vector_2d(16, 210), [24, 0], 0.004)
    print(f'Fx = {Fx:.0f} N, Fy = {Fy:.0f} N   (compendium: 549 N, 116 N, option A)')

    print('\n--- Lecture 10 quiz: rifle recoil ---')
    vR = recoil_velocity(3.00, 0.00500, 300)
    print(f'v_R = {vR:.3f} m/s, K_B = {0.5*0.005*300**2:.0f} J, K_R = {0.5*3.00*vR**2:.3f} J'
          '   (compendium: -0.500 m/s, 225 J, 0.375 J)')

    print('\n--- Exam May 2017, Q6: spring between M and 2M ---')
    fM, f2M = explosion_energy_sharing(1, 2)
    print(f'same |p|; K_M/K_2M = {fM/f2M:.1f}   (compendium: M gets twice the K, answer A and E)')

    print('\n--- Exam June 2025, Q11: spring pushes blocks 2.00 kg and 6.00 kg apart ---')
    print(f'v_A = {recoil_velocity(2.00, 6.00, 1.00):.2f} m/s   (compendium: 3.00 m/s to the left, option D)')
    vA, vB = spring_push_apart(2.00, 6.00, 12.0)
    print(f'(check with spring energy 12 J: v_A = {vA:.2f}, v_B = {vB:.2f} m/s; K_A = 9 J, K_B = 3 J)')

    print('\n--- Exam June 2025, Q12: fusion energy shared between He (4m) and n (m) ---')
    fHe, fn = explosion_energy_sharing(4, 1)
    KHe, Kn = explosion_energy_sharing(4, 1, 17.6)
    print(f'He {fHe*100:.0f} %, n {fn*100:.0f} %  ({KHe:.2f} MeV, {Kn:.2f} MeV)   (compendium: 20 %, 80 %, option D)')

    print('\n--- Exam December 2024, Q8: spaceship docking ---')
    print(f'v = {inelastic_collision_velocity(7500, 10, 30000, 0):.1f} km/h   (compendium: 2.0 km/h, option E)')

    print('\n--- Lecture 10 card: carts stick ---')
    r = inelastic_collision_energy(1.0, 4.0, 3.0, 0)
    print(f'v = {r["v"]:.1f} m/s, K1 = {r["K1"]:.1f} J, K2 = {r["K2"]:.1f} J, lost {r["K_lost"]:.1f} J'
          '   (compendium: 1.0 m/s, 8.0, 2.0, 6.0 J)')

    print('\n--- Exam May 2017, Q7: m at u hits 4m at -u, they stick ---')
    r = inelastic_collision_energy(1, 1, 4, -1)          # m = 1, u = 1
    print(f'v = {r["v"]:.2f} u, K_f/K_i = {r["K2/K1"]:.2f} = 9/25   (compendium: 9/25, option B)')
    collision_1d_symbolic('m', 'u', '4*m', '-u', elastic=False)

    print('\n--- Lecture 10: ballistic pendulum ---')
    v1, v2 = ballistic_pendulum_speed(0.00500, 2.00, 0.0300)
    print(f'v2 = {v2:.3f} m/s, v1 = {v1:.0f} m/s   (compendium: 0.768 m/s, 308 m/s)')

    print('\n--- Exam August 2017, Q8: elastic collision, m at u and 4m at -u ---')
    vA2, vB2, vcm = elastic_collision_cm(1, 1, 4, -1)
    print(f'v_cm = {vcm:.2f} u, v_A = {vA2:.2f} u, v_B = {vB2:.2f} u   (compendium: -11u/5, -u/5, option A)')
    print(f'K before = {total_kinetic_energy([1, 4], [1, -1]):.2f}, after = {total_kinetic_energy([1, 4], [vA2, vB2]):.2f} (m u^2)')
    collision_1d_symbolic('m', 'u', '4*m', '-u', elastic=True)

    print('\n--- Exam summer 2024, Q11: 2D collision of equal masses ---')
    vB2 = collision_2d_unknown_velocity(1, [1, -1], 1, [1, 1], [1, 1])
    print(f"v_B' = {vB2}  -> down-right, same length   (compendium: option B)")

    print('\n--- Lecture 10: centre of mass of two masses ---')
    print(f'x_cm = {centre_of_mass([1.0, 3.0], [0, 2.0]):.1f} m   (compendium: 1.5 m)')

    print('\n--- Exam June 2025, Q8: centre-of-mass acceleration of two stacked blocks ---')
    r = stacked_blocks_pulled(1.0, 1.0, 20, 0.80, 0.50)
    print(f'a_cm = {r["a_cm"]:.1f} m/s^2 (slip: {r["slip"]}, a_top = {r["a_top"]:.2f}, a_bottom = {r["a_bottom"]:.2f})'
          '   (compendium: 10 m/s^2, option D; 15.1 and 4.91)')
