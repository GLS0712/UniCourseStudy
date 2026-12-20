"""
Rotation and energy storage (compendium chapters "Rotation", 17-rot, and
"Energy storage and flywheels", 18-store; spring lectures 11, 12 and 13).

Covers: angular kinematics with constant alpha, linear <-> angular quantities,
moments of inertia (table, point masses, parallel-axis theorem, composite bodies),
rotational kinetic energy, rolling without slipping (speed and acceleration on a
slope for each shape), torque (r F sin phi and the 2D cross product), Newton's 2nd
law for rotation (pulley with mass, cable drum), physical pendulum, static
equilibrium, the sliding bowling ball, angular momentum (rigid body and particle),
conservation of angular momentum (discs, skater, bullet into a cylinder, person
grabbing a rod), work and power of a torque, the swing bearing force, and the
flywheel lecture: flywheel energy, stress/strain, hoop stress sigma = rho R^2 omega^2,
maximum energy per volume and per mass, and the carbon-fibre rod thickness.

The moment-of-inertia functions are written so they also work with sympy symbols,
e.g.  m, L = sp.symbols('m L');  I_rod_end(m, L)  ->  L**2*m/3.
Rotation <-> translation: theta~x, omega~v, alpha~a, I~m, tau~F, L~p.
"""
from constants import *
import numpy as np
import sympy as sp
from sympy import symbols, Eq, solve, Rational
from scipy.integrate import solve_ivp
import matplotlib.pyplot as plt


# %% Angular kinematics (constant angular acceleration)   [compendium: rot-kinematics]
def angular_velocity_const_alpha(omega0, alpha, t):
    """Angular velocity after time t with constant angular acceleration.

    Formula: omega = omega0 + alpha t
    omega0  start angular velocity (rad/s)
    alpha   angular acceleration (rad/s^2)
    t       time (s)
    Returns omega (rad/s).
    Example: angular_velocity_const_alpha(0, 25, 3.0)   # -> 75.0 rad/s
    """
    return omega0 + alpha * t


def angle_const_alpha(omega0, alpha, t, theta0=0):
    """Angle turned with constant angular acceleration.

    Formula: theta = theta0 + omega0 t + 1/2 alpha t^2
    omega0  start angular velocity (rad/s)
    alpha   angular acceleration (rad/s^2)
    t       time (s)
    theta0  start angle (rad)
    Returns theta (rad). Divide by 2 pi for turns.
    Example: angle_const_alpha(31.416, -3.1416, 10)   # -> 157.08 rad (25 turns)
    """
    return theta0 + omega0 * t + 0.5 * alpha * t**2


def angular_velocity_from_angle(omega0, alpha, dtheta):
    """Angular velocity after turning dtheta with constant alpha (no time needed).

    Formula: omega^2 = omega0^2 + 2 alpha dtheta
    omega0  start angular velocity (rad/s)
    alpha   angular acceleration (rad/s^2)
    dtheta  angle turned (rad)
    Returns omega (rad/s).
    Example: angular_velocity_from_angle(0, 6.0, 2.0/0.060)   # -> 20.0 rad/s
    """
    return np.sqrt(omega0**2 + 2 * alpha * dtheta)


def angular_acceleration_from_change(omega0, omega, t):
    """Constant angular acceleration that changes omega0 to omega in time t.

    Formula: alpha = (omega - omega0) / t
    omega0, omega  start and end angular velocity (rad/s)
    t              time (s)
    Returns alpha (rad/s^2).
    Example: angular_acceleration_from_change(rpm_to_rad_s(300), 0, 10)   # -> -3.14 rad/s^2
    """
    return (omega - omega0) / t


def turns_from_angle(theta):
    """Number of revolutions in an angle given in radians.

    Formula: N = theta / (2 pi)
    theta  angle (rad)
    Returns N (turns).
    Example: turns_from_angle(157.08)   # -> 25.0 turns
    """
    return theta / (2 * np.pi)


# %% Linear and angular quantities for a point at radius r   [compendium: rot-linear]
def linear_speed_rotation(r, omega):
    """Speed of a point at radius r on a rotating body (omega in rad/s!).

    Formula: v = r omega
    r      distance from the axis (m)
    omega  angular velocity (rad/s)
    Returns v (m/s).
    Example: linear_speed_rotation(0.20, 10)   # -> 2.0 m/s
    """
    return r * omega


def tangential_acceleration_rotation(r, alpha):
    """Tangential acceleration of a point at radius r.

    Formula: a_tan = r alpha
    r      distance from the axis (m)
    alpha  angular acceleration (rad/s^2)
    Returns a_tan (m/s^2).
    Example: tangential_acceleration_rotation(0.20, 4.0)   # -> 0.8 m/s^2
    """
    return r * alpha


def radial_acceleration_rotation(r, omega):
    """Radial (centripetal) acceleration of a point at radius r.

    Formula: a_rad = omega^2 r = v^2 / r
    r      distance from the axis (m)
    omega  angular velocity (rad/s)
    Returns a_rad (m/s^2).
    Example: radial_acceleration_rotation(0.20, 10)   # -> 20.0 m/s^2
    """
    return omega**2 * r


def total_acceleration_rotation(r, omega, alpha):
    """Total acceleration of a point at radius r (tangential and radial parts are perpendicular).

    Formula: a = sqrt(a_tan^2 + a_rad^2) = sqrt((r alpha)^2 + (omega^2 r)^2)
    r      distance from the axis (m)
    omega  angular velocity (rad/s)
    alpha  angular acceleration (rad/s^2)
    Returns a (m/s^2).
    Example: total_acceleration_rotation(0.20, 10, 4.0)   # -> 20.02 m/s^2
    """
    return np.sqrt((r * alpha)**2 + (omega**2 * r)**2)


# %% Moment of inertia (also works with sympy symbols)   [compendium: rot-inertia, rot-parallel]
def I_point(m, r):
    """Moment of inertia of a point mass at distance r from the axis.

    Formula: I = m r^2
    m  mass (kg)
    r  perpendicular distance to the axis (m)
    Returns I (kg m^2).
    Example: I_point(0.01, 0.05)   # -> 2.5e-05 kg m^2
    """
    return m * r**2


def I_point_masses(masses, distances):
    """Moment of inertia of several point masses about the same axis.

    Formula: I = sum m_i r_i^2
    masses     list of masses (kg)
    distances  list of perpendicular distances to the axis (m)
    Returns I (kg m^2).
    Example: I_point_masses([1, 1], [0.2, 0.8])   # -> 0.68 kg m^2
    """
    return sum(m * r**2 for m, r in zip(masses, distances))


def I_rod_centre(M, L):
    """Thin rod, axis through the centre, perpendicular to the rod.

    Formula: I = 1/12 M L^2
    M  mass (kg)
    L  length (m)
    Returns I (kg m^2).
    Example: I_rod_centre(1.2, 1.0)   # -> 0.1 kg m^2
    """
    return M * L**2 / 12


def I_rod_end(M, L):
    """Thin rod, axis through one end, perpendicular to the rod.

    Formula: I = 1/3 M L^2
    M  mass (kg)
    L  length (m)
    Returns I (kg m^2).
    Example: I_rod_end(3.0, 1.0)   # -> 1.0 kg m^2
    """
    return M * L**2 / 3


def I_rod_axis_at(M, L, h):
    """Thin rod with the axis a distance h from one end (perpendicular to the rod).

    Formula: I = M (L^2/3 - L h + h^2)    (h = 0: end, h = L/2: centre)
    M  mass (kg)
    L  length (m)
    h  distance from one end to the axis (m)
    Returns I (kg m^2).
    Example: I_rod_axis_at(3.0, 1.0, 0.5)   # -> 0.25 kg m^2
    """
    return M * (L**2 / 3 - L * h + h**2)


def I_disc(M, R):
    """Solid cylinder or disc about its symmetry axis.

    Formula: I = 1/2 M R^2
    M  mass (kg)
    R  radius (m)
    Returns I (kg m^2).
    Example: I_disc(1000, 0.05)   # -> 1.25 kg m^2
    """
    return M * R**2 / 2


def I_hoop(M, R):
    """Thin ring / hoop / thin-walled cylinder about its symmetry axis.

    Formula: I = M R^2
    M  mass (kg)
    R  radius (m)
    Returns I (kg m^2).
    Example: I_hoop(2.0, 0.5)   # -> 0.5 kg m^2
    """
    return M * R**2


def I_thick_cylinder(M, R1, R2):
    """Thick-walled hollow cylinder about its symmetry axis (e.g. centrifuge rotor).

    Formula: I = 1/2 M (R1^2 + R2^2)
    M       mass (kg)
    R1, R2  inner and outer radius (m)
    Returns I (kg m^2).
    Example: I_thick_cylinder(1, 0.05, 0.06)   # -> 0.00305 kg m^2
    """
    return M * (R1**2 + R2**2) / 2


def I_cylinder_perpendicular(M, R, L):
    """Solid cylinder about an axis through its centre, perpendicular to its own axis.

    Formula: I = 1/4 M R^2 + 1/12 M L^2
    M  mass (kg),  R  radius (m),  L  length (m)
    Returns I (kg m^2).
    Example: I_cylinder_perpendicular(12, 0.1, 1.0)   # -> 1.03 kg m^2
    """
    return M * R**2 / 4 + M * L**2 / 12


def I_solid_sphere(M, R):
    """Solid sphere about a diameter.

    Formula: I = 2/5 M R^2
    M  mass (kg)
    R  radius (m)
    Returns I (kg m^2).
    Example: I_solid_sphere(7.0, 0.11)   # -> 0.0339 kg m^2
    """
    return 2 * M * R**2 / 5


def I_hollow_sphere(M, R):
    """Thin spherical shell about a diameter.

    Formula: I = 2/3 M R^2
    M  mass (kg)
    R  radius (m)
    Returns I (kg m^2).
    Example: I_hollow_sphere(3.0, 0.5)   # -> 0.5 kg m^2
    """
    return 2 * M * R**2 / 3


def I_hoop_diameter(M, R):
    """Thin hoop about a diameter.

    Formula: I = 1/2 M R^2
    M  mass (kg)
    R  radius (m)
    Returns I (kg m^2).
    Example: I_hoop_diameter(2.0, 0.5)   # -> 0.25 kg m^2
    """
    return M * R**2 / 2


def I_plate(M, a, b):
    """Thin rectangular plate, axis perpendicular through the centre.

    Formula: I = 1/12 M (a^2 + b^2)
    M     mass (kg)
    a, b  side lengths (m)
    Returns I (kg m^2).
    Example: I_plate(12, 0.3, 0.4)   # -> 0.25 kg m^2
    """
    return M * (a**2 + b**2) / 12


def parallel_axis(I_cm, M, d):
    """Parallel-axis theorem: I about an axis a distance d from the centre-of-mass axis.

    Formula: I = I_cm + M d^2
    I_cm  moment of inertia about the parallel axis through the centre of mass (kg m^2)
    M     mass of the body (kg)
    d     distance between the two axes (m)
    Returns I (kg m^2).
    Example: parallel_axis(I_rod_centre(1.2, 1.0), 1.2, 0.5)   # -> 0.4 kg m^2 (= rod about end)
    """
    return I_cm + M * d**2


ROLLING_SHAPE_FACTORS = {
    'sliding block': 0,          # no rotation (frictionless sliding)
    'solid sphere': 2 / 5,
    'solid cylinder': 1 / 2,     # also a disc
    'hollow sphere': 2 / 3,
    'hollow cylinder': 1,        # thin-walled, also a hoop / ring
}


def rolling_shape_factor(shape):
    """Shape factor c in I_cm = c M R^2 (looked up in ROLLING_SHAPE_FACTORS).

    Formula: c = I_cm / (M R^2)
    shape  'sliding block', 'solid sphere', 'solid cylinder', 'hollow sphere', 'hollow cylinder'
    Returns c.
    Example: rolling_shape_factor('solid sphere')   # -> 0.4
    """
    return ROLLING_SHAPE_FACTORS[shape]


# %% Centre of mass of composite bodies   [compendium: rot-parallel]
def pivot_to_cm_distance(masses, distances):
    """Distance from a pivot to the centre of mass of several parts (along one line).

    Formula: d = sum m_i d_i / sum m_i
    masses     list of the parts' masses (kg)
    distances  list of each part's centre-of-mass distance from the pivot (m)
    Returns d (m). Works with sympy symbols.
    Example: pivot_to_cm_distance([1, 1], [0.5, 1.0])   # -> 0.75 m (T-pendulum, L = 1)
    """
    return sum(m * d for m, d in zip(masses, distances)) / sum(masses)


# %% Rotational kinetic energy and energy conservation   [compendium: rot-energy, rot-rolling]
def rotational_kinetic_energy(I, omega):
    """Kinetic energy of a rotating body.

    Formula: K_rot = 1/2 I omega^2
    I      moment of inertia (kg m^2)
    omega  angular velocity (rad/s)
    Returns K (J).
    Example: rotational_kinetic_energy(0.90, rpm_to_rad_s(3000))   # -> 44413 J
    """
    return I * omega**2 / 2


def rolling_kinetic_energy(M, v, c):
    """Kinetic energy of a body rolling without slipping (translation + rotation).

    Formula: K = 1/2 M v^2 + 1/2 I_cm omega^2 = 1/2 (1 + c) M v^2,  I_cm = c M R^2, omega = v/R
    M  mass (kg)
    v  centre-of-mass speed (m/s)
    c  shape factor (2/5 solid sphere, 1/2 solid cylinder, 1 hoop)
    Returns K (J).
    Example: rolling_kinetic_energy(1.0, 2.0, 1/2)   # -> 3.0 J
    """
    return (1 + c) * M * v**2 / 2


def rolling_speed_after_height(h, c, g=g):
    """Speed of a body rolling (no slipping) from rest down a height h.

    Formula: M g h = 1/2 (1 + c) M v^2  ->  v = sqrt(2 g h / (1 + c))
    h  height dropped (m)
    c  shape factor (0 sliding block, 2/5 solid sphere, 1/2 solid cylinder, 1 hollow cylinder)
    Returns v (m/s). Mass and radius cancel.
    Example: rolling_speed_after_height(1.0, 2/5)   # -> 3.75 m/s
    """
    return np.sqrt(2 * g * h / (1 + c))


def rolling_acceleration_slope(theta_deg, c, g=g):
    """Acceleration of a body rolling without slipping down a slope.

    Formula: a = g sin(theta) / (1 + c)
    theta_deg  slope angle (degrees)
    c          shape factor
    Returns a (m/s^2).
    Example: rolling_acceleration_slope(30, 1/2)   # -> 3.27 m/s^2
    """
    return g * np.sin(deg_to_rad(theta_deg)) / (1 + c)


def rolling_friction_force(M, theta_deg, c, g=g):
    """Static friction needed for rolling without slipping down a slope.

    Formula: f = c/(1 + c) M g sin(theta)
    M          mass (kg)
    theta_deg  slope angle (degrees)
    c          shape factor
    Returns f (N), pointing up the slope.
    Example: rolling_friction_force(2.0, 30, 1/2)   # -> 3.27 N
    """
    return c / (1 + c) * M * g * np.sin(deg_to_rad(theta_deg))


def rolling_race_table(h=1.0, theta_deg=30, g=g):
    """Print and return v after height h and a on a slope for each shape (the "race").

    Formula: v = sqrt(2 g h/(1 + c)),  a = g sin(theta)/(1 + c)
    h          height (m)
    theta_deg  slope (degrees)
    Returns dict shape -> (c, v, a).
    Example: rolling_race_table(1.0, 30)['solid sphere']   # -> (0.4, 3.75, 3.51)
    """
    table = {}
    for shape, c in ROLLING_SHAPE_FACTORS.items():
        v = rolling_speed_after_height(h, c, g)
        a = rolling_acceleration_slope(theta_deg, c, g)
        table[shape] = (c, round(float(v), 2), round(float(a), 2))
        print(f'{shape:16s} c = {c:.3f}   v = {v:.2f} m/s   a = {a:.2f} m/s^2')
    return table


def block_pulls_rolling_cylinder(m_block, m_cyl, d, theta_deg, c=1 / 2, g=g):
    """Hanging block pulls a rolling cylinder UP a slope (rope over a massless pulley): speed.

    Formula: m_b g d - m_c g d sin(theta) = 1/2 m_b v^2 + 1/2 (1 + c) m_c v^2
    m_block    hanging mass (kg)
    m_cyl      cylinder mass (kg)
    d          distance the block has fallen (m)
    theta_deg  slope angle (degrees)
    c          cylinder shape factor (1/2 for a solid cylinder)
    Returns v (m/s). The radius cancels.
    Example: block_pulls_rolling_cylinder(1.00, 1.00, 0.10, 30, g=9.81)   # -> 0.626 m/s
    """
    dU = m_block * g * d - m_cyl * g * d * np.sin(deg_to_rad(theta_deg))   # net PE lost
    return np.sqrt(2 * dU / (m_block + (1 + c) * m_cyl))


def cable_unwound_from_drum(F, s, M, R, c=1 / 2):
    """Pull a cable with force F until a length s has come off a drum on a fixed axle.

    Formula: W = F s = 1/2 I omega^2,  I = c M R^2,  v = R omega
    F  pulling force (N)
    s  cable length pulled off (m)
    M  drum mass (kg)
    R  drum RADIUS (m), not diameter
    c  shape factor (1/2 solid cylinder)
    Returns (omega (rad/s), v (m/s)).
    Example: cable_unwound_from_drum(9.0, 2.0, 50, 0.060)   # -> (20.0, 1.2)
    """
    I = c * M * R**2
    omega = np.sqrt(2 * F * s / I)
    return float(omega), float(R * omega)


def pulley_hanging_mass(m, M, h=None, c=1 / 2, g=g):
    """Weight m on a string wound round a pulley (mass M, I = c M R^2): a, tension, speed.

    Formula: m g - T = m a ;  T R = I alpha ;  a = R alpha
             -> a = m g / (m + c M),  T = c M a,  v = sqrt(2 a h)
    m  hanging mass (kg)
    M  pulley mass (kg)
    h  height fallen (m), optional
    c  pulley shape factor (1/2 for a solid disc)
    Returns (a, T) or (a, T, v) if h is given.
    Example: pulley_hanging_mass(2.0, 4.0, 1.5)   # -> (4.91, 9.82, 3.84)
    """
    a = m * g / (m + c * M)
    T = c * M * a
    if h is None:
        return a, T
    return a, T, float(np.sqrt(2 * a * h))


def pulley_omega_vs_drop(y, r, m, M, c=1 / 2, g=g):
    """Angular velocity of a pulley as a function of how far the box has fallen.

    Formula: v^2 = 2 a y,  omega = v / r = sqrt(2 a y) / r   (a square-root curve in y)
    y     distance fallen (m), number or array
    r     pulley radius (m)
    m, M  box and pulley mass (kg)
    c     pulley shape factor
    Returns omega (rad/s).
    Example: pulley_omega_vs_drop(1.5, 0.10, 2.0, 4.0)   # -> 38.4 rad/s
    """
    a = m * g / (m + c * M)
    return np.sqrt(2 * a * np.asarray(y, dtype=float)) / r


def plot_pulley_omega_vs_y(r=0.10, m=2.0, M=4.0, y_max=2.0, c=1 / 2, g=g):
    """Plot omega(y) (square root shape) and omega(t) (straight line) for the falling box.

    Formula: omega = sqrt(2 a y)/r ;  omega = a t / r
    r, m, M  pulley radius (m), box mass, pulley mass (kg)
    y_max    largest drop (m)
    Returns None (shows a figure).
    Example: plot_pulley_omega_vs_y()   # -> None (plots)
    """
    y = np.linspace(0, y_max, 300)
    a = m * g / (m + c * M)
    t = np.linspace(0, np.sqrt(2 * y_max / a), 300)
    fig, ax = plt.subplots(1, 2, figsize=(9, 3.5))
    ax[0].plot(y, pulley_omega_vs_drop(y, r, m, M, c, g)); ax[0].set_xlabel('$y$ (m)')
    ax[0].set_ylabel(r'$\omega$ (rad/s)'); ax[0].set_title(r'$\omega(y)\propto\sqrt{y}$'); ax[0].grid()
    ax[1].plot(t, a * t / r); ax[1].set_xlabel('$t$ (s)'); ax[1].set_title(r'$\omega(t)$ linear'); ax[1].grid()
    plt.show()


# %% Torque and Newton's 2nd law for rotation   [compendium: rot-torque, rot-newton2]
def torque_magnitude(r, F, phi_deg=90):
    """Torque of a force F acting at distance r from the axis.

    Formula: tau = r F sin(phi) = F * lever arm
    r        distance from the axis to where the force acts (m)
    F        force (N)
    phi_deg  angle between r and F (degrees); 90 = perpendicular
    Returns tau (N m).
    Example: torque_magnitude(0.060, 9.0)   # -> 0.54 N m
    """
    return r * F * np.sin(deg_to_rad(phi_deg))


def torque_2d(r_vec, F_vec):
    """z-component of the torque r x F in a plane (counter-clockwise positive).

    Formula: tau_z = x F_y - y F_x
    r_vec  [x, y] from the axis to the point of action (m)
    F_vec  [F_x, F_y] (N)
    Returns tau_z (N m).
    Example: torque_2d([0.5, 0], [0, -9.82])   # -> -4.91 N m (clockwise)
    """
    return r_vec[0] * F_vec[1] - r_vec[1] * F_vec[0]


def angular_acceleration_from_torque(tau, I):
    """Newton's 2nd law for rotation.

    Formula: sum tau = I alpha  ->  alpha = tau / I
    tau  net torque (N m)
    I    moment of inertia about the same axis (kg m^2)
    Returns alpha (rad/s^2).
    Example: angular_acceleration_from_torque(0.50, 0.020)   # -> 25.0 rad/s^2
    """
    return tau / I


def rod_angular_acceleration(L, theta_deg, g=g):
    """Angular acceleration of a uniform rod swinging about one end (angle from vertical).

    Formula: alpha = (m g L/2 sin th) / (1/3 m L^2) = 3 g sin(theta) / (2 L)
    L          rod length (m)
    theta_deg  angle from the vertical (degrees): from the upward vertical for a falling stick
    Returns alpha (rad/s^2), in the direction that increases theta.
    Example: rod_angular_acceleration(1.0, 90)   # -> 14.73 rad/s^2
    """
    return 3 * g * np.sin(deg_to_rad(theta_deg)) / (2 * L)


def yoyo_critical_angle(r_axle, R_outer):
    """String angle where a yo-yo on a table does not roll (line of action through contact point).

    Formula: cos(phi) = r / R
    r_axle   axle radius (m)
    R_outer  outer radius (m)
    Returns phi (degrees above the horizontal). Flatter pull: rolls towards you.
    Example: yoyo_critical_angle(0.01, 0.03)   # -> 70.5 degrees
    """
    return np.degrees(np.arccos(r_axle / R_outer))


# %% Static equilibrium   [compendium: rot-newton2]
def finger_force_tilted_stick(m, theta_deg, g=g):
    """Horizontal force at the top that holds a uniform stick tilted theta from the vertical.

    Formula: torques about the bottom bearing: F L cos(th) = m g (L/2) sin(th)  ->  F = 1/2 m g tan(th)
    m          stick mass (kg)
    theta_deg  angle from the vertical (degrees)
    Returns F (N). (L cancels.)
    Example: finger_force_tilted_stick(1.0, 30)   # -> 2.835 N
    """
    return 0.5 * m * g * np.tan(deg_to_rad(theta_deg))


def finger_force_tilted_stick_symbolic():
    """Static equilibrium of the tilted stick with sympy (edit the torques for a new problem).

    Formula: sum of torques about the bearing A = 0:  F L cos(th) - m g (L/2) sin(th) = 0
    No inputs.
    Returns F as a sympy expression.
    Example: finger_force_tilted_stick_symbolic()   # -> g*m*tan(theta)/2
    """
    F, L, m, g_s, th = symbols('F L m g theta', positive=True)
    tau_finger = F * L * sp.cos(th)                 # horizontal force at the top, arm L cos(th)
    tau_gravity = -m * g_s * L / 2 * sp.sin(th)     # weight at the middle, arm L/2 sin(th)
    eq = Eq(tau_finger + tau_gravity, 0)
    print(eq)
    sol = sp.simplify(solve(eq, F)[0])
    print('F =', sol)
    return sol


def net_torque_2d(points, forces, pivot=(0, 0)):
    """Net torque about a pivot from several forces (to check or solve static equilibrium).

    Formula: tau = sum (x_i - x_p) F_yi - (y_i - y_p) F_xi
    points  list of [x, y] where each force acts (m)
    forces  list of [F_x, F_y] (N)
    pivot   [x, y] of the chosen rotation point (pick one where an unknown force acts)
    Returns tau (N m), counter-clockwise positive.
    Example: net_torque_2d([[0.5, 0], [1.0, 0]], [[0, -9.82], [0, 4.91]])   # -> 0.0 N m
    """
    tau = 0.0
    for (x, y), (Fx, Fy) in zip(points, forces):
        tau += (x - pivot[0]) * Fy - (y - pivot[1]) * Fx
    return tau


# %% Physical pendulum   [compendium: rot-pendulum]
def physical_pendulum_period(I, M, d, g=g):
    """Small-angle period of a rigid body swinging about a pivot (works with sympy symbols).

    Formula: T = 2 pi sqrt(I / (M g d))
    I  moment of inertia about the pivot (kg m^2)
    M  total mass (kg)
    d  distance pivot -> centre of mass (m)
    Returns T (s).
    Example: physical_pendulum_period(1/3*1.0*1.0**2, 1.0, 0.5)   # -> 1.637 s (1 m ruler)
    """
    if isinstance(I, sp.Basic) or isinstance(M, sp.Basic) or isinstance(d, sp.Basic):
        return 2 * sp.pi * sp.sqrt(I / (M * g * d))
    return 2 * np.pi * np.sqrt(I / (M * g * d))


def physical_pendulum_period_large_angle(I, M, d, theta0_deg, g=g):
    """Period of a physical pendulum at a LARGE amplitude, solved with solve_ivp.

    Formula: I theta'' = -M g d sin(theta);  start theta0, omega = 0;  T = 4 * time to theta = 0
    I           moment of inertia about the pivot (kg m^2)
    M           mass (kg)
    d           pivot -> centre of mass (m)
    theta0_deg  amplitude (degrees)
    Returns T (s).
    Example: physical_pendulum_period_large_angle(1/3, 1.0, 0.5, 45)   # -> 1.703 s
    """
    def f(t, z):
        theta, omega = z
        return [omega, -M * g * d / I * np.sin(theta)]

    def hits_bottom(t, z):
        return z[0]
    hits_bottom.terminal = True
    hits_bottom.direction = -1
    sol = solve_ivp(f, [0, 100], [deg_to_rad(theta0_deg), 0], events=hits_bottom,
                    rtol=1e-8, atol=1e-8)
    return 4 * sol.t_events[0][0]          # quarter period from the top to the bottom


# %% Sliding before rolling: the bowling ball   [compendium: rot-sliding]
def bowling_ball_slide(v0, mu_k, c=2 / 5, g=g):
    """Ball thrown with speed v0 and no spin: time and distance until it rolls, final speed.

    Formula: v = v0 - mu g t ;  R omega = (mu g / c) t ;  rolling when v = R omega
             -> t = c v0 / (mu g (1 + c)),  v_roll = v0 / (1 + c)   (= 5/7 v0 for a solid sphere)
    v0    start speed (m/s)
    mu_k  kinetic friction coefficient
    c     shape factor (2/5 solid sphere)
    Returns (t (s), v_roll (m/s), distance (m)).
    Example: bowling_ball_slide(7.0, 0.20)   # -> (1.02, 5.0, 6.11)
    """
    t = c * v0 / (mu_k * g * (1 + c))
    v_roll = v0 / (1 + c)
    s = (v0**2 - v_roll**2) / (2 * mu_k * g)      # constant deceleration mu g
    return t, v_roll, s


# %% Angular momentum   [compendium: rot-angmom]
def angular_momentum_rigid(I, omega):
    """Angular momentum of a rigid body rotating about a fixed (symmetry) axis.

    Formula: L = I omega
    I      moment of inertia (kg m^2)
    omega  angular velocity (rad/s)
    Returns L (kg m^2/s).
    Example: angular_momentum_rigid(4.0, 2.0)   # -> 8.0 kg m^2/s
    """
    return I * omega


def angular_momentum_particle(m, v, r, phi_deg=90):
    """Angular momentum of a particle about an origin.

    Formula: L = m v r sin(phi) = m v r_perp
    m        mass (kg)
    v        speed (m/s)
    r        distance from the origin (m)
    phi_deg  angle between r and v (degrees); 90 = tangential, 0 = moving straight away
    Returns L (kg m^2/s).
    Example: angular_momentum_particle(0.0020, 500, 0.50)   # -> 0.5 kg m^2/s
    """
    return m * v * r * np.sin(deg_to_rad(phi_deg))


def angular_momentum_particle_2d(m, r_vec, v_vec):
    """z-component of L = r x m v for a particle in the plane (counter-clockwise positive).

    Formula: L_z = m (x v_y - y v_x)
    m      mass (kg)
    r_vec  position [x, y] relative to the origin (m)
    v_vec  velocity [v_x, v_y] (m/s)
    Returns L_z (kg m^2/s). Works with sympy symbols.
    Example: angular_momentum_particle_2d(1, [1, -1], [2**0.5, 2**0.5])   # -> 2.83 (= 2 sqrt(2) m u)
    """
    return m * (r_vec[0] * v_vec[1] - r_vec[1] * v_vec[0])


def kinetic_energy_from_angular_momentum(L, I):
    """Rotational kinetic energy from the angular momentum.

    Formula: K = L^2 / (2 I)
    L  angular momentum (kg m^2/s)
    I  moment of inertia (kg m^2)
    Returns K (J).
    Example: kinetic_energy_from_angular_momentum(8.0, 1.6)   # -> 20.0 J
    """
    return L**2 / (2 * I)


# %% Conservation of angular momentum   [compendium: rot-conservation]
def omega_after_inertia_change(I1, omega1, I2):
    """New angular velocity when I changes with no external torque (skater pulls in arms).

    Formula: I1 omega1 = I2 omega2  ->  omega2 = I1 omega1 / I2
    I1      moment of inertia before (kg m^2)
    omega1  angular velocity before (rad/s)
    I2      moment of inertia after (kg m^2)
    Returns omega2 (rad/s).
    Example: omega_after_inertia_change(4.0, 2.0, 1.6)   # -> 5.0 rad/s
    """
    return I1 * omega1 / I2


def discs_coupled(I1, omega1, I2, omega2=0):
    """Two discs are pushed together and end up turning together (rotational sticking collision).

    Formula: I1 w1 + I2 w2 = (I1 + I2) w ;  K is NOT conserved
    I1, omega1  first disc (kg m^2, rad/s)
    I2, omega2  second disc (kg m^2, rad/s), usually not spinning
    Returns dict: 'omega', 'K1', 'K2', 'K_lost' (J).
    Example: discs_coupled(0.40, 12, 0.20)['omega']   # -> 8.0 rad/s
    """
    w = (I1 * omega1 + I2 * omega2) / (I1 + I2)
    K1 = I1 * omega1**2 / 2 + I2 * omega2**2 / 2
    K2 = (I1 + I2) * w**2 / 2
    return {'omega': w, 'K1': K1, 'K2': K2, 'K_lost': K1 - K2}


def I2_from_omega_ratio(I1, ratio):
    """Moment of inertia of a dropped (non-spinning) disc from the final omega2/omega1.

    Formula: I1 omega1 = (I1 + I2) ratio omega1  ->  I2 = I1 (1/ratio - 1)
    I1     moment of inertia of the spinning disc (kg m^2), may be a sympy symbol
    ratio  omega2 / omega1, e.g. Rational(3, 5) or 0.6
    Returns I2.
    Example: I2_from_omega_ratio(1.0, 0.6)   # -> 0.667 (= 2/3 I1)
    """
    return I1 * (1 / ratio - 1)


def bullet_into_disc_omega(m_bullet, v, M, R, c=1 / 2):
    """Bullet hits the rim of a disc/cylinder tangentially and sticks: angular velocity after.

    Formula: m v R = (c M R^2 + m R^2) omega   (angular momentum about the axis)
    m_bullet  bullet mass (kg)
    v         bullet speed (m/s)
    M, R      disc mass (kg) and radius (m)
    c         shape factor of the disc (1/2 solid)
    Returns omega (rad/s).
    Example: bullet_into_disc_omega(0.0020, 500, 3.2, 0.50)   # -> 1.248 rad/s
    """
    I = c * M * R**2 + m_bullet * R**2
    return m_bullet * v * R / I


def bullet_speed_from_omega(m_bullet, M, R, omega0, c=1 / 2):
    """Bullet speed from the angular velocity of the cylinder (with bullet) right after impact.

    Formula: m v R = (c M R^2 + m R^2) omega0  ->  v = I omega0 / (m R)
    m_bullet  bullet mass (kg)
    M, R      cylinder mass (kg) and radius (m)
    omega0    angular velocity just after (rad/s)
    c         shape factor (1/2 solid cylinder; 1 gives the "ring" trap answer)
    Returns v (m/s).
    Example: bullet_speed_from_omega(0.01, 1000, 0.05, 0.12)   # -> 300.0 m/s
    """
    I = c * M * R**2 + m_bullet * R**2
    return I * omega0 / (m_bullet * R)


def max_angle_mass_on_rim(I, omega0, m_rim, R, g=g):
    """Highest angle (from the bottom) a small mass on the rim reaches after the impact.

    Formula: 1/2 I omega0^2 = m g R (1 - cos theta)   (cylinder's own centre of mass does not move)
    I       total moment of inertia (kg m^2)
    omega0  angular velocity at the bottom (rad/s)
    m_rim   mass sitting on the rim (kg)
    R       radius (m)
    Returns theta (degrees). (nan if it goes all the way round.)
    Example: max_angle_mass_on_rim(1.250025, 0.12, 0.01, 0.05)   # -> 146.4 degrees
    """
    cos_th = 1 - 0.5 * I * omega0**2 / (m_rim * g * R)
    return np.degrees(np.arccos(cos_th))


def angular_acceleration_mass_on_rim(m_cyl, m_rim, R, theta_deg, c=1 / 2, g=g):
    """Angular acceleration when a mass on the rim of a cylinder is at angle theta from the bottom.

    Formula: alpha = -m g R sin(th) / ((c M + m) R^2) = -m g sin(th) / (R (c M + m))
    m_cyl      cylinder mass (kg)
    m_rim      mass on the rim (kg)
    R          radius (m)
    theta_deg  angle from the bottom (degrees), positive the way it was turned
    Returns alpha (rad/s^2), negative = turning back.
    Example: angular_acceleration_mass_on_rim(1000, 0.01, 0.05, 146.4)   # -> -0.00217 rad/s^2
    """
    tau = -m_rim * g * R * np.sin(deg_to_rad(theta_deg))
    I = c * m_cyl * R**2 + m_rim * R**2
    return tau / I


def person_grabs_rod(m, v0, H, M, l, g=g):
    """Person jumps horizontally (v0), falls H, grabs the bottom of a hanging rod; how high do they swing?

    Formula: v = sqrt(v0^2 + 2 g H);  L = m v0 l (only horizontal velocity has a lever arm);
             m v0 l = (1/3 M l^2 + m l^2) omega0;
             1/2 I omega0^2 = m g h + M g h/2  ->  h = I omega0^2 / ((2m + M) g)
    m, v0  person's mass (kg) and horizontal jump speed (m/s)
    H      height fallen before grabbing (m)
    M, l   rod mass (kg) and length (m)
    Returns dict: 'v', 'L', 'I', 'omega0', 'h'.
    Example: person_grabs_rod(60, 3.0, 2.0, 30, 4.0)['h']   # -> 0.31 m
    """
    v = np.sqrt(v0**2 + 2 * g * H)
    L = m * v0 * l
    I = M * l**2 / 3 + m * l**2
    omega0 = L / I
    h = I * omega0**2 / ((2 * m + M) * g)
    return {'v': v, 'L': L, 'I': I, 'omega0': omega0, 'h': h}


# %% Work and power of a torque   [compendium: rot-work-power]
def work_torque(tau, dtheta):
    """Work done by a constant torque turning an angle dtheta.

    Formula: W = tau * dtheta
    tau     torque (N m)
    dtheta  angle (rad)
    Returns W (J).
    Example: work_torque(0.54, 2.0/0.060)   # -> 18.0 J
    """
    return tau * dtheta


def power_torque(tau, omega):
    """Power delivered by a torque.

    Formula: P = tau * omega
    tau    torque (N m)
    omega  angular velocity (rad/s)
    Returns P (W).
    Example: power_torque(100, rpm_to_rad_s(3000))   # -> 31416 W
    """
    return tau * omega


# %% Force on the bearing of a swing   [compendium: rot-energy]
def swing_bearing_force(M, h, I_O, r_cm, g=g):
    """Force on the bearing at the lowest point of a swinging rigid body (works with sympy).

    Formula: M g h = 1/2 I_O omega^2 ;  F - M g = M omega^2 r_cm
    M     mass (kg)
    h     height the centre of mass dropped (m)
    I_O   moment of inertia about the bearing (kg m^2)
    r_cm  distance bearing -> centre of mass (m)
    Returns F (N).
    Example: swing_bearing_force(30, 0.5, 19/27*30*2.0**2, 5/6*2.0)   # -> 469.0 N
    """
    omega2 = 2 * M * g * h / I_O          # energy conservation
    return M * g + M * omega2 * r_cm      # weight + centripetal force on the centre of mass


# %% Flywheels: energy storage   [compendium: store-flywheel, store-why, store-world, store-real]
def flywheel_energy_disc(M, R, rpm):
    """Energy stored in a solid-disc flywheel spinning at a given rpm.

    Formula: E = 1/2 I omega^2 = 1/4 M R^2 omega^2,  omega = 2 pi rpm/60
    M    mass (kg)
    R    radius (m)
    rpm  revolutions per minute
    Returns E (J).
    Example: flywheel_energy_disc(20, 0.30, 3000)   # -> 44413 J
    """
    omega = rpm_to_rad_s(rpm)
    return M * R**2 * omega**2 / 4


def flywheel_energy_delivered(I, omega1, omega2):
    """Energy a flywheel gives off while it slows from omega1 to omega2.

    Formula: E = 1/2 I (omega1^2 - omega2^2)    (NOT 1/2 I (omega1 - omega2)^2)
    I       moment of inertia (kg m^2)
    omega1  start angular velocity (rad/s)
    omega2  end angular velocity (rad/s)
    Returns E (J).
    Example: flywheel_energy_delivered(50, 600, 300)   # -> 6750000.0 J
    """
    return 0.5 * I * (omega1**2 - omega2**2)


def flywheel_I_from_energy(E, omega):
    """Moment of inertia needed to store an energy E at angular velocity omega.

    Formula: I = 2 E / omega^2
    E      stored energy (J)
    omega  angular velocity (rad/s)
    Returns I (kg m^2).
    Example: flywheel_I_from_energy(3.75e9, rpm_to_rad_s(225))   # -> 1.35e7 kg m^2
    """
    return 2 * E / omega**2


# %% Stress and strain   [compendium: store-stress]
FLYWHEEL_MATERIALS = {               # (sigma_max in Pa, density in kg/m^3), lecture 13 values
    'structural steel': (250e6, 7800),
    'high-strength steel': (690e6, 7800),
    'aluminium 2014-T6': (414e6, 2800),
    'carbon fibre': (1600e6, 1750),
}


def mechanical_stress(F, A):
    """Stress: force per cross-section area.

    Formula: sigma = F / A
    F  force (N)
    A  cross-section area (m^2)
    Returns sigma (Pa = N/m^2). 1 MPa = 1e6 Pa = 1 N/mm^2.
    Example: mechanical_stress(1600, 1e-6)   # -> 1.6e9 Pa
    """
    return F / A


def mechanical_strain(dL, L0):
    """Strain: relative stretch.

    Formula: epsilon = dL / L0
    dL  change in length (m)
    L0  original length (m)
    Returns epsilon (dimensionless).
    Example: mechanical_strain(0.001, 1.0)   # -> 0.001
    """
    return dL / L0


def youngs_modulus(sigma, epsilon):
    """Young's modulus from stress and strain (elastic region, sigma = Y epsilon).

    Formula: Y = sigma / epsilon
    sigma    stress (Pa)
    epsilon  strain
    Returns Y (Pa).
    Example: youngs_modulus(200e6, 0.001)   # -> 2e11 Pa
    """
    return sigma / epsilon


def rod_min_diameter_centripetal(m, v, R, sigma_max):
    """Smallest diameter of a rod that holds a mass m going round in a circle at speed v.

    Formula: F = m v^2 / R,  A = F / sigma_max = pi d^2 / 4  ->  d = sqrt(4 m v^2 / (pi R sigma_max))
    m          mass on the rod (kg)
    v          speed (m/s)
    R          circle radius / rod length (m)
    sigma_max  breaking stress (Pa) -- MPa times 1e6!
    Returns d (m).
    Example: rod_min_diameter_centripetal(50, 100, 1.0, 1600e6)   # -> 0.0199 m
    """
    F = m * v**2 / R                 # centripetal force the rod must carry
    A = F / sigma_max                # smallest allowed area
    return np.sqrt(4 * A / np.pi)    # A = pi d^2 / 4


# %% Stress in a spinning hoop and the energy limit   [compendium: store-hoop, store-density]
def hoop_stress(rho, R, omega):
    """Stress in a thin spinning hoop (independent of the cross-section).

    Formula: sigma = rho R^2 omega^2 = rho v^2
    rho    density (kg/m^3)
    R      radius (m)
    omega  angular velocity (rad/s)
    Returns sigma (Pa).
    Example: hoop_stress(7800, 0.50, 358)   # -> 2.499e8 Pa
    """
    return rho * R**2 * omega**2


def hoop_tension(m, R, omega):
    """Tension in the material of a spinning hoop (each cut carries T).

    Formula: T = m R omega^2 / (2 pi)
    m      hoop mass (kg)
    R      radius (m)
    omega  angular velocity (rad/s)
    Returns T (N).
    Example: hoop_tension(245, 0.50, 358)   # -> 2.5e6 N
    """
    return m * R * omega**2 / (2 * np.pi)


def hoop_max_speed(sigma_max, rho, R=None):
    """Largest rim speed (and angular velocity) of a hoop before it breaks.

    Formula: v_max = sqrt(sigma_max / rho),  omega_max = v_max / R
    sigma_max  maximum stress (Pa)
    rho        density (kg/m^3)
    R          radius (m), optional
    Returns v_max (m/s), or (v_max, omega_max (rad/s), rpm_max) if R is given.
    Example: hoop_max_speed(250e6, 7800, 0.50)   # -> (179.0, 358.0, 3419)
    """
    v_max = np.sqrt(sigma_max / rho)
    if R is None:
        return v_max
    omega_max = v_max / R
    return float(v_max), float(omega_max), float(omega_max * 60 / (2 * np.pi))


def hoop_mass_and_energy(rho, R, A, omega):
    """Mass and kinetic energy of a thin hoop (all mass at radius R).

    Formula: m = rho 2 pi R A,  E = 1/2 m (R omega)^2
    rho    density (kg/m^3)
    R      radius (m)
    A      cross-section area (m^2)
    omega  angular velocity (rad/s)
    Returns (m (kg), E (J)).
    Example: hoop_mass_and_energy(7800, 0.50, 0.010, 358)   # -> (245.0, 3.93e6)
    """
    m = rho * 2 * np.pi * R * A
    E = 0.5 * m * (R * omega)**2
    return m, E


def flywheel_max_energy_density(sigma_max, rho):
    """Best possible energy per volume and per mass of a flywheel (hoop) of a material.

    Formula: E/V <= sigma_max / 2,  E/m <= sigma_max / (2 rho) = 1/2 v_max^2
    sigma_max  maximum stress (Pa)
    rho        density (kg/m^3)
    Returns (E/V (J/m^3), E/m (J/kg)). 1 J/g = 1000 J/kg.
    Example: flywheel_max_energy_density(1600e6, 1750)   # -> (8e8 J/m^3, 457143 J/kg)
    """
    return sigma_max / 2, sigma_max / (2 * rho)


def flywheel_materials_table():
    """Print E/V, E/m and v_max for the materials of lecture 13.

    Formula: E/V = sigma/2,  E/m = sigma/(2 rho),  v_max = sqrt(sigma/rho)
    No inputs (edit FLYWHEEL_MATERIALS to add a material).
    Returns dict name -> (E/V in MJ/m^3, E/m in J/g, v_max in m/s).
    Example: flywheel_materials_table()['structural steel']   # -> (125.0, 16.0, 179.0)
    """
    out = {}
    for name, (sigma, rho) in FLYWHEEL_MATERIALS.items():
        EV, Em = flywheel_max_energy_density(sigma, rho)
        v = hoop_max_speed(sigma, rho)
        out[name] = (round(EV / 1e6, 0), round(Em / 1000, 0), round(float(v), 0))
        print(f'{name:20s} E/V = {EV/1e6:5.0f} MJ/m^3   E/m = {Em/1000:4.0f} J/g   v_max = {v:4.0f} m/s')
    return out


# %% A rod turning about one end; pulling a rolling body   [compendium: rot-energy, rot-conservation, rot-rolling]
def rod_swing_down(M, L, theta_deg):
    """Thin rod pivoted at one end, released from rest horizontally: speed at angle theta from the vertical.

    Formula: I = M L^2/3;  (1/2) I omega^2 = M g (L/2) cos(theta)  =>  omega^2 = 3 g cos(theta)/L
             v_cm = omega L/2,  v_end = omega L
    M mass (kg), L length (m), theta angle from the vertical (deg; 0 = hanging straight down)
    Returns (omega (rad/s), v_cm (m/s)).
    Example: rod_swing_down(6.0, 2.0, 0)   # -> (3.84 rad/s, 3.84 m/s)
    """
    omega = np.sqrt(3 * g * np.cos(np.radians(theta_deg)) / L)
    return omega, omega * L / 2


def rod_hits_block(M, L, m, omega1):
    """Rod (pivot at one end) hits a small block with its free end, and the block sticks.

    Formula: angular momentum about the pivot: (M L^2/3) omega1 = (M L^2/3 + m L^2) omega2
    M rod mass (kg), L length (m), m block (kg), omega1 just before (rad/s)
    Returns omega2 (rad/s).
    Example: rod_hits_block(6.0, 1.0, 1.0, 5.43)   # -> 3.62 rad/s
    """
    I = M * L**2 / 3
    return I * omega1 / (I + m * L**2)


def gymnast_catches_bar(L, h):
    """Horizontal rod (gymnast) falls h and catches a bar with one end: spin just after, and the rise.

    Formula: v^2 = 2 g h;  about the bar: M v (L/2) = (M L^2/3) omega  =>  omega = 3 v / (2 L)
             then (1/2)(M L^2/3) omega^2 = M g dy  =>  dy = L^2 omega^2/(6 g) = 3 h / 4
             Handstand (cm from the bar level to L/2 above it): dy = L/2  =>  h = 2L/3
    L length (m), h fall height (m)
    Returns (omega (rad/s), dy rise of the centre of mass above the bar (m)).
    Example: gymnast_catches_bar(2.0, 2.0 * 2 / 3)   # -> (3.84 rad/s, 1.00 m = L/2: a handstand)
    """
    v = np.sqrt(2 * g * h)
    omega = 3 * v / (2 * L)
    return omega, L**2 * omega**2 / (6 * g)


def pull_rolling_body(F, M, R, y=0.0, c=0.5):
    """Horizontal force F on a body that rolls without slipping, applied y above the centre.

    Formula: F - f = M a,  F y + f R = c M R a   =>  a = F (1 + y/R) / (M (1 + c)),  f = F - M a
    F force (N), M mass (kg), R radius (m)
    y  height of the force above the centre (0 at the axle, R at the top) (m)
    c  shape factor, I = c M R^2 (0.5 solid cylinder)
    Returns (a (m/s^2), f (N), friction pointing backwards if positive).
    Example: pull_rolling_body(10.0, 2.0, 0.10, y=0.10)   # -> (6.67 m/s^2, -3.33 N: forwards)
    """
    a = F * (1 + y / R) / (M * (1 + c))
    return a, F - M * a


if __name__ == "__main__":
    m, L, u = symbols('m L u', positive=True)

    print('--- Rotation kinematics: fan at 300 rpm stops in 10 s ---')
    w0 = rpm_to_rad_s(300)
    al = angular_acceleration_from_change(w0, 0, 10)
    th = angle_const_alpha(w0, al, 10)
    print(f'alpha = {al:.2f} rad/s^2, theta = {th:.1f} rad = {turns_from_angle(th):.0f} turns   (compendium: 157 rad, 25 turns)')

    print('\n--- Point on a wheel: r = 0.20 m, omega = 10 rad/s, alpha = 4.0 rad/s^2 ---')
    print(f'a = {total_acceleration_rotation(0.20, 10, 4.0):.2f} m/s^2   (compendium: 20.0 m/s^2)')

    print('\n--- Lecture 11 quizzes: moments of inertia ---')
    print('dumbbell 2L apart:', I_point_masses([m, m], [L, L]), '  (compendium: 2mL^2)')
    print('rod + shell ball, R = L/5:', sp.nsimplify(I_rod_end(m, L) + parallel_axis(I_hollow_sphere(m, L/5), m, Rational(6, 5)*L)),
          f'= {float(1/3 + 2/3/25 + 1.44):.2f} mL^2   (compendium: 1.8 mL^2, option B)')

    print('\n--- Exam May 2017, Q8: moment of inertia of the T-pendulum ---')
    I_T = I_rod_end(m, L) + parallel_axis(I_rod_centre(m, L), m, L)
    print('I_A =', sp.simplify(I_T), '  (compendium: 17mL^2/12, option C)')

    print('\n--- Exam May 2017, Q9: period of the T-pendulum ---')
    g_s = symbols('g', positive=True)
    d_T = pivot_to_cm_distance([m, m], [L / 2, L])
    T_T = physical_pendulum_period(I_T, 2 * m, d_T, g=g_s)
    print('d =', d_T, '   T =', sp.simplify(T_T), '=', '2 pi sqrt(', sp.simplify((T_T / (2 * sp.pi))**2 * g_s / L), '* L/g)', '  (compendium: 2 pi sqrt(17L/(18g)), option B)')

    print('\n--- Exam December 2024, Q4: 1.00 m ruler pendulum at 45 degrees ---')
    T0 = physical_pendulum_period(1 / 3, 1.0, 0.5)
    T45 = physical_pendulum_period_large_angle(1 / 3, 1.0, 0.5, 45)
    print(f'small angle T = {T0:.2f} s, at 45 deg T = {T45:.2f} s   (compendium: 1.64 s and 1.70 s, option G)')

    print('\n--- Lecture 11: centrifuge rotor and flywheel energy ---')
    I_c = I_thick_cylinder(1, 0.05, 0.06)
    print(f'I = {I_c:.3g} kg m^2, K = {rotational_kinetic_energy(I_c, 2*np.pi*500):.3g} J   (compendium: 3.05e-3, 1.51e4 J)')
    print(f'flywheel K = {flywheel_energy_disc(20, 0.30, 3000)/1e3:.1f} kJ   (compendium: 44.4 kJ)')

    print('\n--- Lecture 11/12: cable unwound from a drum ---')
    w_d, v_d = cable_unwound_from_drum(9.0, 2.0, 50, 0.060)
    alpha_d = angular_acceleration_from_torque(torque_magnitude(0.060, 9.0), I_disc(50, 0.060))
    print(f'omega = {w_d:.1f} rad/s, v = {v_d:.2f} m/s, alpha = {alpha_d:.1f} rad/s^2   (compendium: 20 rad/s, 1.2 m/s, 6.0 rad/s^2)')

    print('\n--- Lecture 11/12: weight on a pulley with mass ---')
    a_p, T_p, v_p = pulley_hanging_mass(2.0, 4.0, 1.5)
    print(f'a = {a_p:.2f} m/s^2, T = {T_p:.2f} N, v = {v_p:.2f} m/s   (compendium: 4.91, 9.82, 3.84)')

    print('\n--- Exam summer 2024, Q12: omega of the pulley against y ---')
    ys = np.array([0, 0.25, 0.5, 1.0, 2.0])
    print('omega(y) =', np.round(pulley_omega_vs_drop(ys, 0.10, 2.0, 4.0), 1), ' ~ sqrt(y): option C')

    print('\n--- Lecture 12 card: torque on a wheel ---')
    print(f'omega = {angular_velocity_const_alpha(0, angular_acceleration_from_torque(0.50, 0.020), 3.0):.0f} rad/s   (compendium: 75 rad/s)')

    print('\n--- Exam August 2017, Q9: force on the bearing of a swing ---')
    M_s, h_s = symbols('M h', positive=True)
    I_O = parallel_axis(I_rod_centre(M_s, L / 3), M_s, Rational(5, 6) * L)
    F_s = swing_bearing_force(M_s, h_s, I_O, Rational(5, 6) * L, g=g_s)
    print('I_O =', sp.simplify(I_O), '   F =', sp.factor(sp.simplify(F_s)), '  (compendium: Mg(1 + 45h/(19L)), option D)')

    print('\n--- Exam August 2017, Q10: stick held up by a finger ---')
    finger_force_tilted_stick_symbolic()
    print('(compendium: F = 1/2 mg tan(theta), option D)')

    print('\n--- Exam August 2017, Q11: angular acceleration of the falling stick ---')
    for th_deg in [45, 90, 180, 270]:
        print(f'theta = {th_deg:3d} deg: alpha = {rod_angular_acceleration(1.0, th_deg):6.2f} rad/s^2 (L = 1 m)')
    print('alpha = 3g sin(theta)/(2L): +sin curve, option A')

    print('\n--- Rolling race: v after h = 1.00 m and a on a 30 degree slope ---')
    rolling_race_table(1.0, 30)

    print('\n--- Training exam December 2024, Q11: block pulls a rolling cylinder up a slope (g = 9.81) ---')
    print(f'v = {block_pulls_rolling_cylinder(1.00, 1.00, 0.10, 30, g=9.81):.2f} m/s   (compendium: 0.63 m/s, option C)')

    print('\n--- Bowling ball: v0 = 7.0 m/s, mu_k = 0.20 ---')
    t_b, v_b, s_b = bowling_ball_slide(7.0, 0.20)
    print(f't = {t_b:.2f} s, v = {v_b:.1f} m/s, sliding distance {s_b:.2f} m   (compendium: 1.02 s, 5.0 m/s)')

    print('\n--- Exam June 2025, Q13: bowling ball just released (moving right, no spin) ---')
    print('friction f_k points left: a = -f_k/m < 0 (B); its torque about the centre is clockwise,')
    print('which is POSITIVE in the exam figure: alpha > 0 (C); sliding -> kinetic friction (F); omega = 0 so v != r omega (I)')
    print('(compendium: B, C, F, I. Always check the little rotation arrow in the figure: here it is clockwise.)')

    print('\n--- Exam December 2024, Q10: angular momentum of four particles (m = 1, u = 1) ---')
    s2 = sp.sqrt(2)
    L_A = angular_momentum_particle_2d(m, [-1, 1], [0, u])
    L_B = angular_momentum_particle_2d(m, [1, 1], [2 * u, 0])
    L_C = angular_momentum_particle_2d(m, [-1, -1], [-s2 * u, -s2 * u])
    L_D = angular_momentum_particle_2d(m, [1, -1], [s2 * u, s2 * u])
    print(f'|L_A| = {abs(L_A)}, |L_B| = {abs(L_B)}, |L_C| = {abs(L_C)}, |L_D| = {abs(L_D)}')
    print('L_C = 0 < L_A < L_B < L_D   (compendium: B, C, F, G, J, L)')

    print('\n--- Lecture 12: skater pulls in the arms ---')
    w2 = omega_after_inertia_change(4.0, 2.0, 1.6)
    print(f'omega2 = {w2:.1f} rad/s, K1 = {rotational_kinetic_energy(4.0, 2.0):.1f} J, K2 = {rotational_kinetic_energy(1.6, w2):.1f} J'
          '   (compendium: 5.0 rad/s, 8.0 J, 20 J)')

    print('\n--- Lecture 12 card: disc dropped onto a spinning disc ---')
    r = discs_coupled(0.40, 12, 0.20)
    print(f'omega = {r["omega"]:.1f} rad/s, K1 = {r["K1"]:.1f} J, K2 = {r["K2"]:.1f} J   (compendium: 8.0 rad/s, 28.8 J, 19.2 J)')

    print('\n--- Exam summer 2024, Q13 / Training exam December 2024, Q12: I2 from omega2 = 3/5 omega1 ---')
    I1 = symbols('I_1', positive=True)
    print('I2 =', I2_from_omega_ratio(I1, Rational(3, 5)), '  (compendium: 2/3 I1, option D)')

    print('\n--- Lecture 12: bullet into the edge of a disc ---')
    print(f'omega = {bullet_into_disc_omega(0.0020, 500, 3.2, 0.50):.2f} rad/s   (compendium: 1.25 rad/s)')

    print('\n--- Exam May 2017, Q10: bullet into a cylinder ---')
    v_bul = bullet_speed_from_omega(0.01, 1000, 0.05, 0.12)
    print(f'v = {v_bul:.0f} m/s   (compendium: 300 m/s, option B; a ring would give {bullet_speed_from_omega(0.01, 1000, 0.05, 0.12, c=1):.0f} m/s)')

    print('\n--- Exam May 2017, Q11: highest angle after the collision ---')
    I_cyl = I_disc(1000, 0.05) + I_point(0.01, 0.05)
    th_max = max_angle_mass_on_rim(I_cyl, 0.12, 0.01, 0.05)
    print(f'K = {rotational_kinetic_energy(I_cyl, 0.12)*1e3:.2f} mJ, theta = {th_max:.1f} deg (g = 9.81: '
          f'{max_angle_mass_on_rim(I_cyl, 0.12, 0.01, 0.05, g=9.81):.1f} deg)   (compendium: 146-147 deg, option C)')

    print('\n--- Exam May 2017, Q12: angular acceleration at the highest point ---')
    print(f'alpha = {angular_acceleration_mass_on_rim(1000, 0.01, 0.05, th_max):.2e} rad/s^2'
          '   = -m2 g sin(theta)/(R(m1/2 + m2))   (compendium: -2.2e-3 rad/s^2, option A)')

    print('\n--- Lecture 12: person grabs a hanging rod ---')
    r = person_grabs_rod(60, 3.0, 2.0, 30, 4.0)
    print(f'v = {r["v"]:.2f} m/s, L = {r["L"]:.0f}, I = {r["I"]:.0f}, omega0 = {r["omega0"]:.3f} rad/s, h = {r["h"]:.2f} m'
          '   (compendium: 6.95, 720, 1120, 0.643, 0.31)')

    print('\n--- Lecture 13: flywheel slows from 600 to 300 rad/s (I = 50 kg m^2) ---')
    print(f'E = {flywheel_energy_delivered(50, 600, 300)/1e6:.2f} MJ   (compendium: 6.75 MJ)')

    print('\n--- Lecture 13: JET flywheels (3.75 GJ at 225 rpm, 775 t, 400 MW) ---')
    I_jet = flywheel_I_from_energy(3.75e9, rpm_to_rad_s(225))
    print(f'I = {I_jet:.3g} kg m^2, empties in {3.75e9/4e8:.1f} s, {3.75e9/7.75e5/1000:.1f} J/g'
          '   (compendium: 1.35e7, 9.4 s, 4.8 J/g)')

    print('\n--- Exam summer 2024, Q14: how thick must the carbon fibre be? ---')
    d_rod = rod_min_diameter_centripetal(50, 100, 1.0, 1600e6)
    print(f'd = {d_rod*100:.2f} cm   (compendium: 2.0 cm, option A)')

    print('\n--- Lecture 13: steel hoop, R = 0.50 m, 10 cm x 10 cm ---')
    v_max, w_max, rpm_max = hoop_max_speed(250e6, 7800, 0.50)
    m_h, E_h = hoop_mass_and_energy(7800, 0.50, 0.010, w_max)
    print(f'v_max = {v_max:.0f} m/s, omega_max = {w_max:.0f} rad/s = {rpm_max:.0f} rpm, m = {m_h:.0f} kg, E = {E_h/1e6:.1f} MJ'
          '   (compendium: 179 m/s, 358 rad/s, 3420 rpm, 245 kg, 3.9 MJ)')
    print(f'check: T = sigma A = {250e6*0.010:.2e} N, m R omega^2/(2 pi) = {hoop_tension(m_h, 0.50, w_max):.2e} N')

    print('\n--- Lecture 13: maximum energy density of flywheel materials ---')
    flywheel_materials_table()
    print('(compendium: steel 125 MJ/m^3, 16 J/g, 179 m/s; carbon fibre 800 MJ/m^3, 460 J/g, 956 m/s)')

    print('\n--- Chapter 10, problem 3: rod 6M, length 2L, pivot at one end, released horizontally (M = 1 kg, L = 1 m) ---')
    w1, vcm1 = rod_swing_down(6.0, 2.0, 0)
    print(f'omega_1 = {w1:.2f} rad/s = sqrt(3g/(2L)); at 60 deg: v_cm = {rod_swing_down(6.0, 2.0, 60)[1]:.2f} m/s')

    print('\n--- Chapter 11, problem 5: rod 6m, length L, hits a block m at the bottom (m = 1 kg, L = 1 m) ---')
    w1 = rod_swing_down(6.0, 1.0, 0)[0]
    print(f'omega_1 = {w1:.2f} rad/s = sqrt(3g/L), omega_2 = {rod_hits_block(6.0, 1.0, 1.0, w1):.2f} rad/s = (2/3) omega_1')

    print('\n--- Chapter 11, problem 6: gymnast (rod L) falls h, catches the bar with the hands ---')
    L_g = 2.0
    w, dy = gymnast_catches_bar(L_g, 2 * L_g / 3)
    print(f'h = 2L/3: omega = 3 sqrt(2gh)/(2L) = {w:.2f} rad/s, rises {dy:.2f} m = L/2 (handstand)')

    print('\n--- Chapter 10, problem 5: cylinder pulled at the axle vs at the top (F = 10 N, M = 2 kg, R = 0.1 m, L = 1 m) ---')
    for y in (0.0, 0.10):
        a, f = pull_rolling_body(10.0, 2.0, 0.10, y=y)
        print(f'y = {y:.2f} m: a = {a:.2f} m/s^2, f = {f:+.2f} N, omega after 1 m = {np.sqrt(2 * a * 1.0) / 0.10:.1f} rad/s')
