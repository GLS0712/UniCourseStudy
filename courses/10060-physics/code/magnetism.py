"""
Magnetic forces and magnetic fields from currents
(compendium chapters 28-magforce and 29-magfield, fall lectures 9, 10 and 11).

Covers:
  - Lorentz force F = q (E + v x B) as a numpy vector, and its size q v B sin(theta)
  - circular motion in a uniform field: radius, angular frequency, period, helix pitch,
    where an ion leaves a field region (half circle)
  - force on a current-carrying wire, floating a wire
  - current loop: dipole moment mu = N I A, torque, potential energy
  - Hall voltage, velocity selector v = E/B, mass spectrometer
  - Biot-Savart numerically for any wire path (numpy)
  - long straight wire (size, and vector sum of several wires), force between parallel wires,
    force on a rectangular loop next to a long wire
  - circular loop (centre and on the axis), two coaxial coils, solenoid, toroid
  - exam set-up: current loop hanging from pulleys

Coordinates: x right, y up, z OUT of the page. So "into the page" (x) is -z, "out of the page" is +z.
mu_0 = 4 pi 1e-7 T m/A comes from constants.py.  mu_0/(2 pi) = 2e-7,  mu_0/(4 pi) = 1e-7.
"""
from constants import *
import numpy as np


# Unit vectors, handy for cross products: np.cross(x_hat, -z_hat) etc.
x_hat = np.array([1.0, 0.0, 0.0])
y_hat = np.array([0.0, 1.0, 0.0])
z_hat = np.array([0.0, 0.0, 1.0])     # out of the page; into the page is -z_hat


# %% Magnetic force on a moving charge (Lorentz force)   [compendium: magforce-charge, magforce-cross]
def lorentz_force_vector(q, v, B, E=(0, 0, 0)):
    """Full Lorentz force vector on a moving charge (3D vectors).

    Formula: F = q (E + v x B)
    q  charge with sign (C)
    v  velocity vector [vx, vy, vz] (m/s)
    B  magnetic field vector [Bx, By, Bz] (T)  (into the page = [0, 0, -B])
    E  electric field vector (N/C), default zero
    Returns F as a numpy array (N).
    Example: lorentz_force_vector(3.2e-19, [5.0e4, 0, 0], [0, 0, 1.5])   # -> [0, -2.4e-14, 0] N
    """
    v = np.array(v, dtype=float)
    B = np.array(B, dtype=float)
    E = np.array(E, dtype=float)
    F = q * (E + np.cross(v, B))
    return F


def magnetic_force_on_charge(q, v, B, theta_deg=90):
    """Size of the magnetic force on a moving charge.

    Formula: F = |q| v B sin(theta)
    q          charge (C)
    v          speed (m/s)
    B          field (T)
    theta_deg  angle between v and B (degrees)
    Returns F (N). Direction: right-hand rule v x B, reversed for negative q.
    Example: magnetic_force_on_charge(3.2e-19, 5.0e4, 1.5)   # -> 2.4e-14 N
    """
    F = abs(q) * v * B * np.sin(np.radians(theta_deg))
    return F


def direction_name(vec):
    """Describe a vector in words with x right, y up, z out of the page.

    Formula: picks the largest component(s)
    vec  3D vector
    Returns a string like 'up (+y)' or 'into the page (-z)'.
    Example: direction_name([0, 0, -2.0])   # -> 'into the page (-z)'
    """
    names = {(0, 1): 'right (+x)', (0, -1): 'left (-x)', (1, 1): 'up (+y)', (1, -1): 'down (-y)',
             (2, 1): 'out of the page (+z)', (2, -1): 'into the page (-z)'}
    vec = np.array(vec, dtype=float)
    if np.max(np.abs(vec)) == 0:
        return 'zero'
    big = np.abs(vec) > 1e-6 * np.max(np.abs(vec))
    parts = [names[(i, int(np.sign(vec[i])))] for i in range(3) if big[i]]
    return ' and '.join(parts)


# %% Circular motion in a uniform field   [compendium: magforce-circle]
def cyclotron_radius(m, v, q, B):
    """Radius of the circle of a charge moving perpendicular to a uniform B.

    Formula: |q| v B = m v^2 / r  =>  r = m v / (|q| B)   (use v_perp = v sin(theta) for a helix)
    m mass (kg), v speed perpendicular to B (m/s), q charge (C), B field (T)
    Returns r (m).
    Example: cyclotron_radius(35 * u, 2.76e4, -e, 1.0)   # -> 1.00e-2 m
    """
    r = m * v / (abs(q) * B)
    return r


def cyclotron_omega(q, B, m):
    """Angular frequency of circular motion in a uniform B (independent of speed).

    Formula: omega = |q| B / m
    q charge (C), B field (T), m mass (kg)
    Returns omega (rad/s).
    Example: cyclotron_omega(e, 1.0, m_p)   # -> 9.59e7 rad/s
    """
    return abs(q) * B / m


def cyclotron_period(m, q, B):
    """Period of circular motion in a uniform B (independent of speed).

    Formula: T = 2 pi m / (|q| B)
    m mass (kg), q charge (C), B field (T)
    Returns T (s).
    Example: cyclotron_period(6.64e-27, 3.2e-19, 0.050)   # -> 2.61e-6 s
    """
    T = 2 * np.pi * m / (abs(q) * B)
    return T


def helix_motion(m, q, v, B, theta_deg):
    """Helix (spiral) of a charge whose velocity makes the angle theta with B.

    Formula: v_perp = v sin(theta), v_par = v cos(theta), r = m v_perp/(|q| B),
             T = 2 pi m/(|q| B), pitch = v_par * T
    m mass (kg), q charge (C), v speed (m/s), B field (T), theta_deg angle between v and B (degrees)
    Returns (r, T, pitch) in (m, s, m).
    Example: helix_motion(m_e, -e, 1.0e6, 1.0e-3, 30)   # -> (2.84e-3 m, 3.57e-8 s, 3.09e-2 m)
    """
    theta = np.radians(theta_deg)
    v_perp = v * np.sin(theta)
    v_par = v * np.cos(theta)
    r = m * v_perp / (abs(q) * B)
    T = 2 * np.pi * m / (abs(q) * B)
    pitch = v_par * T
    return r, T, pitch


def ion_exit_point(m, q, v, B, B_into_page=True):
    """Where an ion entering a field region perpendicular to its edge leaves again (half circle).

    The ion enters moving to the right (+x) through the left edge; B is into or out of the page.
    Formula: r = m v / (|q| B); it turns a half circle and leaves the entry edge 2r from the entry point.
             Direction from F = q v x B.
    m mass (kg), q charge with sign (C), v speed (m/s), B field size (T)
    Returns (r, 2r, 'below' or 'above' the entry point). Check 2r fits inside the region!
    Example: ion_exit_point(35 * u, -e, 2.76e4, 1.0)   # -> (0.0100 m, 0.0200 m, 'below')
    """
    r = cyclotron_radius(m, v, q, B)
    B_vec = [0, 0, -B] if B_into_page else [0, 0, B]
    F = lorentz_force_vector(q, [v, 0, 0], B_vec)      # force at the entry point
    side = 'above' if F[1] > 0 else 'below'
    return r, 2 * r, side


def plot_charge_path(q, m, v0, B, E=(0, 0, 0), t_end=None, n=2000):
    """Simulate and plot the path of a charge in uniform E and B fields (solve_ivp, as in the notebooks).

    Formula: m dv/dt = q (E + v x B)
    q charge (C), m mass (kg), v0 start velocity [vx, vy, vz] (m/s), B and E field vectors
    t_end simulation time (s), default 2 cyclotron periods
    Returns (t, r) arrays of time and position (3 x n), and shows the x-y path.
    Example: plot_charge_path(-e, 35 * u, [2.76e4, 0, 0], [0, 0, -1.0])[1][:, -1]   # -> about [0, 0, 0] (full circle)
    """
    import matplotlib.pyplot as plt
    from scipy.integrate import solve_ivp
    B = np.array(B, dtype=float)
    E = np.array(E, dtype=float)
    if t_end is None:
        t_end = 2 * cyclotron_period(m, q, np.linalg.norm(B))

    def rhs(t, s):
        vel = s[3:]
        acc = q / m * (E + np.cross(vel, B))
        return np.concatenate([vel, acc])

    t = np.linspace(0, t_end, n)
    sol = solve_ivp(rhs, [0, t_end], [0, 0, 0, *v0], t_eval=t, rtol=1e-8, atol=1e-12)
    plt.figure()
    plt.plot(sol.y[0], sol.y[1])
    plt.axis('equal')
    plt.xlabel('x (m)')
    plt.ylabel('y (m)')
    plt.show()
    return sol.t, sol.y[:3]


# %% Force on a current-carrying wire   [compendium: magforce-wire]
def magnetic_force_on_wire(I, L, B, theta_deg=90):
    """Size of the magnetic force on a straight wire in a uniform field.

    Formula: F = I L B sin(theta)
    I current (A), L length in the field (m), B field (T), theta_deg angle between wire and B
    Returns F (N). Direction: thumb along I, F = I L x B.
    Example: magnetic_force_on_wire(3.0, 0.50, 0.20, 60)   # -> 0.260 N
    """
    F = I * L * B * np.sin(np.radians(theta_deg))
    return F


def wire_force_vector(I, L_vec, B_vec):
    """Force vector on a straight wire.

    Formula: F = I L x B
    I current (A), L_vec vector along the current with the wire's length (m), B_vec field (T)
    Returns F (N) as numpy array.
    Example: wire_force_vector(0.39, [0.50, 0, 0], [0, 0, -0.50])   # -> [0, 0.0975, 0] N (up)
    """
    return I * np.cross(np.array(L_vec, dtype=float), np.array(B_vec, dtype=float))


def current_to_float_wire(m, L, B, g=g):
    """Current that makes a horizontal wire float in a field (magnetic force = weight).

    Formula: I L B = m g  =>  I = m g / (L B)
    m mass (kg), L length (m), B field (T)
    Returns I (A).
    Example: current_to_float_wire(0.010, 0.50, 0.50, g=9.8)   # -> 0.392 A
    """
    return m * g / (L * B)


def current_loop_hanging_from_pulleys(m, B, l, n_segments=2, g=g):
    """Current needed for a loop hanging from a movable pulley with its bottom side in B (Exam December 2024, Q24).

    Formula: tension T = m g everywhere in the string; the movable pulley hangs in n_segments
             segments, so it pulls up with n*T. Only the bottom side feels a net force: I l B = n m g
    m           hanging block mass (kg)
    B           field (T)
    l           length of the bottom side in the field (m)
    n_segments  string segments holding the movable pulley (2 in the exam)
    Returns I (A). (Symbolically: I = 2 m g / (B l).)
    Example: current_loop_hanging_from_pulleys(0.10, 0.50, 0.20)   # -> 19.64 A
    """
    I = n_segments * m * g / (B * l)
    return I


# %% Current loops: dipole moment, torque, energy   [compendium: magforce-dipole]
def magnetic_dipole_moment(N, I, A):
    """Magnetic dipole moment of a flat coil.

    Formula: mu = N I A   (direction: curl fingers along I, thumb = mu)
    N turns, I current (A), A area (m^2)  (circle: np.pi*r**2)
    Returns mu (A m^2).
    Example: magnetic_dipole_moment(1, 2.0e-3, np.pi * 0.020**2)   # -> 2.51e-6 A m^2
    """
    return N * I * A


def torque_on_loop(N, I, A, B, phi_deg=90):
    """Torque on a current loop in a uniform field (net force is zero).

    Formula: tau = mu B sin(phi) = N I A B sin(phi)
    N turns, I current (A), A area (m^2), B field (T)
    phi_deg  angle between the NORMAL (mu) and B (degrees); plane parallel to B means phi = 90
    Returns tau (N m).
    Example: torque_on_loop(50, 0.20, 4.0e-4, 0.10, 30)   # -> 2.0e-4 N m
    """
    tau = N * I * A * B * np.sin(np.radians(phi_deg))
    return tau


def dipole_potential_energy(mu, B, phi_deg):
    """Potential energy of a magnetic dipole in a field.

    Formula: U = -mu . B = -mu B cos(phi)   (lowest when mu parallel to B)
    mu dipole moment (A m^2), B field (T), phi_deg angle between mu and B (degrees)
    Returns U (J).
    Example: dipole_potential_energy(2.51e-6, 0.50, 30)   # -> -1.09e-6 J
    """
    return -mu * B * np.cos(np.radians(phi_deg))


# %% Hall effect   [compendium: magfield-hall]
def hall_voltage(I, B, n, t, q=e):
    """Hall voltage across a flat conductor strip.

    Formula: V = I B / (n q t)   (t = thickness measured ALONG B)
    I current (A), B field (T), n carrier density (1/m^3), t thickness (m), q carrier charge (C)
    Returns V (V).
    Example: hall_voltage(100, 1.5, 5.9e28, 0.0020)   # -> 7.9e-6 V
    """
    return I * B / (n * abs(q) * t)


def B_from_hall_voltage(V, n, t, I, q=e):
    """Magnetic field measured by a Hall probe.

    Formula: B = n q t V / I
    V Hall voltage (V), n carrier density (1/m^3), t thickness along B (m), I current (A)
    Returns B (T).
    Example: B_from_hall_voltage(7.9e-6, 5.9e28, 0.0020, 100)   # -> 1.49 T
    """
    return n * abs(q) * t * V / I


# %% Velocity selector and mass spectrometer   [compendium: magfield-selector]
def velocity_selector_speed(E, B):
    """Speed that passes undeflected through crossed E and B fields.

    Formula: q E = q v B  =>  v = E / B
    E electric field (V/m), B magnetic field (T)
    Returns v (m/s).
    Example: velocity_selector_speed(2.0e4, 0.10)   # -> 2.0e5 m/s
    """
    return E / B


def velocity_selector_B_from_plates(sigma, V_acc, m=m_p, q=e):
    """B needed so a particle accelerated through V_acc goes straight between charged plates (Exam December 2024, Q23).

    Formula: v = sqrt(2 q V_acc / m),  E = sigma / epsilon_0 (two plates),  B = E / v
    sigma  surface charge density on the plates (C/m^2)
    V_acc  accelerating voltage (V)
    m, q   mass (kg) and charge (C), default a proton
    Returns (v, E, B) in (m/s, V/m, T).
    Example: velocity_selector_B_from_plates(1.00e-6, 200)   # -> (1.96e5 m/s, 1.13e5 V/m, 0.577 T)
    """
    v = np.sqrt(2 * abs(q) * V_acc / m)      # energy: q V = 1/2 m v^2
    E = sigma / epsilon_0                    # between two oppositely charged plates
    B = E / v                                # forces cancel: qE = qvB
    return v, E, B


def mass_spectrometer_radius(m, q, v, B0):
    """Radius of the half circle in the mass spectrometer's deflection field.

    Formula: R = m v / (q B0)   (lands 2R from the slit)
    m mass (kg), q charge (C), v speed from the selector (m/s), B0 deflection field (T)
    Returns R (m).
    Example: mass_spectrometer_radius(18 * u, e, 2.0e5, 0.50)   # -> 0.0747 m
    """
    return m * v / (abs(q) * B0)


def mass_to_charge_ratio(E, B, B0, R):
    """Mass-to-charge ratio measured by a mass spectrometer.

    Formula: m/q = B B0 R / E   (v = E/B in the selector, R = m v / (q B0))
    E, B   selector fields (V/m, T); B0 deflection field (T); R measured radius (m)
    Returns m/q (kg/C). Divide by u/e to get mass in u per elementary charge.
    Example: mass_to_charge_ratio(2.0e4, 0.10, 0.50, 0.0747)   # -> 1.87e-7 kg/C
    """
    return B * B0 * R / E


# %% Biot-Savart law (numerical)   [compendium: magfield-biot]
def biot_savart_path(path, I, point):
    """Magnetic field at a point from a current along any wire path (numerical Biot-Savart).

    Formula: B = mu_0/(4 pi) * sum  I dl x r_hat / r^2   over small pieces dl of the path
    path   array of points along the wire, shape (n, 3), in the current direction (m)
    I      current (A)
    point  where we want the field [x, y, z] (m)
    Returns B vector (T). Use many points (e.g. 2000) for accuracy.
    Example: biot_savart_path([[np.cos(t), np.sin(t), 0] for t in np.linspace(0, 2*np.pi, 2001)], 1.0, [0, 0, 0])   # -> [0, 0, 6.28e-7] T (= mu_0 I/(2R))
    """
    path = np.array(path, dtype=float)
    point = np.array(point, dtype=float)
    dl = np.diff(path, axis=0)                    # small pieces of wire
    mid = (path[1:] + path[:-1]) / 2              # middle of each piece
    r_vec = point - mid                           # from the piece to the point
    r = np.linalg.norm(r_vec, axis=1)
    dB = mu_0 / (4 * np.pi) * I * np.cross(dl, r_vec) / r[:, None]**3
    return dB.sum(axis=0)


# %% Long straight wire   [compendium: magfield-wire]
def B_straight_wire(I, r):
    """Field size at distance r from a long straight wire.

    Formula: B = mu_0 I / (2 pi r)   (circles; thumb along I, fingers give B)
    I current (A), r distance (m)
    Returns B (T).
    Example: B_straight_wire(12, 0.050)   # -> 4.8e-5 T
    """
    return mu_0 * abs(I) / (2 * np.pi * r)


def B_wires_vector(point, currents, positions):
    """Field vector (in the page plane) from several long wires perpendicular to the page.

    Formula: each wire: B = mu_0 I/(2 pi r) in direction z_hat x r_hat  (I > 0 out of the page,
             I < 0 into the page);  total = vector sum
    point      [x, y] where we want the field (m)
    currents   list of currents, + out of page, - into page (A)
    positions  list of wire positions [[x1, y1], ...] (m)
    Returns [Bx, By] (T) as numpy array.
    Example: B_wires_vector([0.01, 0], [-2.0, -2.0, -2.0], [[0, 0], [0, 0.01], [0.01, 0.01]])   # -> [-6.0e-5, -6.0e-5] T
    """
    point = np.array(point, dtype=float)
    B = np.zeros(2)
    for I_i, p_i in zip(currents, positions):
        r_vec = point - np.array(p_i, dtype=float)       # from the wire to the point
        r = np.linalg.norm(r_vec)
        direction = np.array([-r_vec[1], r_vec[0]]) / r  # z_hat x r_hat: counterclockwise
        B = B + mu_0 * I_i / (2 * np.pi * r) * direction
    return B


# %% Forces between currents   [compendium: magfield-parallel]
def force_between_parallel_wires(I1, I2, d, l=1.0):
    """Force between two long parallel wires (per length if l = 1).

    Formula: F = mu_0 I1 I2 l / (2 pi d)   (same direction attract, opposite repel)
    I1, I2 currents (A), d distance (m), l length (m)
    Returns F (N).
    Example: force_between_parallel_wires(10, 15, 0.020)   # -> 1.5e-3 N
    """
    return mu_0 * abs(I1 * I2) * l / (2 * np.pi * d)


def force_rectangular_loop_near_wire(I, i, a, h, b=None):
    """Net force on a rectangular loop next to a long wire (in the same plane).

    Formula: F = mu_0 I i a / (2 pi) * (1/h - 1/(h + b))
             near side (length a, distance h) and far side (distance h + b); the two
             perpendicular sides cancel. Positive = towards the wire, if the near side's current
             is parallel to I (otherwise away from it).
    I  current in the long wire (A)
    i  current in the loop (A)
    a  length of the sides parallel to the wire (m)
    h  distance from the wire to the near side (m)
    b  length of the perpendicular sides (m), default a (square loop)
    Returns (F_near, F_far, F_net) in N.
    Example: force_rectangular_loop_near_wire(7.00, 3.00, 0.30, 0.10)   # -> (1.26e-5, 3.15e-6, 9.45e-6) N
    """
    if b is None:
        b = a
    F_near = mu_0 * I * i * a / (2 * np.pi * h)          # attracted (parallel currents)
    F_far = mu_0 * I * i * a / (2 * np.pi * (h + b))     # repelled (antiparallel)
    F_net = F_near - F_far
    return F_near, F_far, F_net


# %% Circular loops and coils   [compendium: magfield-loop]
def B_loop_center(I, R, N=1):
    """Field at the centre of a circular loop (N turns on top of each other).

    Formula: B = N mu_0 I / (2 R)
    I current (A), R radius (m), N turns
    Returns B (T). Direction: curl fingers along I, thumb gives B.
    Example: B_loop_center(2.0, 0.050)   # -> 2.51e-5 T
    """
    return N * mu_0 * I / (2 * R)


def B_loop_axis(I, R, y, N=1):
    """Field on the axis of a circular loop, distance y from the centre.

    Formula: B = N mu_0 I R^2 / (2 (R^2 + y^2)^(3/2))
    I current (A), R radius (m), y distance along the axis (m), N turns
    Returns B (T), along the axis.
    Example: B_loop_axis(2.0, 0.050, 0.050)   # -> 8.89e-6 T
    """
    return N * mu_0 * I * R**2 / (2 * (R**2 + y**2)**1.5)


def B_two_coils_axis(I1, I2, R, d, x, same_direction=True, N=1):
    """Field on the common axis of two coaxial coils (coil 1 at x = 0, coil 2 at x = d).

    Formula: B = B_loop_axis(I1, R, x) +/- B_loop_axis(I2, R, x - d)
             + if the currents circulate the same way, - if opposite (positive = coil 1's direction)
    I1, I2 currents (A), R radius (m), d distance between coils (m), x point on the axis (m)
    Returns B (T) with sign: + along coil 1's field direction. (Exam December 2024, Q22:
    opposite circulation, midway -> proportional to I1 - I2.)
    Example: B_two_coils_axis(2.0, 1.0, 0.05, 0.10, 0.05, same_direction=False)   # -> 4.44e-6 T
    """
    sign = 1 if same_direction else -1
    B = B_loop_axis(I1, R, x, N) + sign * B_loop_axis(I2, R, x - d, N)
    return B


# %% Solenoids and toroids   [compendium: magfield-solenoid]
def B_solenoid(N, L, I, chi=0.0):
    """Field inside a long solenoid (uniform inside, ~0 outside).

    Formula: B = (1 + chi) mu_0 (N/L) I = mu_0 n I for an empty coil
    N turns, L length (m), I current (A), chi magnetic susceptibility of a core (0 = vacuum)
    Returns B (T). At the very end of the coil it is half this.
    Example: B_solenoid(300, 0.140, 0.410)   # -> 1.10e-3 T
    """
    n = N / L
    return (1 + chi) * mu_0 * n * I


def B_solenoid_finite_axis(N, L, I, R, x=0.0):
    """Field on the axis of a solenoid of finite length (x measured from its middle).

    Formula: B = mu_0 N I / (2 L) * (sin(theta2) - sin(theta1)),
             sin(theta2) = (L/2 - x)/sqrt((L/2 - x)^2 + R^2), sin(theta1) = -(L/2 + x)/sqrt((L/2 + x)^2 + R^2)
    N turns, L length (m), I current (A), R coil radius (m), x position from the middle (m)
    Returns B (T).
    Example: B_solenoid_finite_axis(300, 0.140, 0.410, 0.006)   # -> 1.10e-3 T
    """
    sin2 = (L / 2 - x) / np.sqrt((L / 2 - x)**2 + R**2)
    sin1 = -(L / 2 + x) / np.sqrt((L / 2 + x)**2 + R**2)
    return mu_0 * N * I / (2 * L) * (sin2 - sin1)


def B_toroid(N, I, r):
    """Field inside a toroid at radius r from its centre (zero outside the ring).

    Formula: B = mu_0 N I / (2 pi r)
    N turns, I current (A), r radius (m)
    Returns B (T).
    Example: B_toroid(500, 2.0, 0.10)   # -> 2.0e-3 T
    """
    return mu_0 * N * I / (2 * np.pi * r)


# %% More charge and loop set-ups (EM exercises weeks 3-5)   [compendium: magforce-circle, magforce-dipole, magfield-wire]
def B_for_circle_from_kinetic_energy(K, m, q, r):
    """Field that keeps a charge with kinetic energy K on a circle of radius r (synchrotron, cyclotron).

    Formula: r = m v / (q B),  K = (1/2) m v^2  =>  B = sqrt(2 m K) / (q r)
    K kinetic energy (J; eV * e), m mass (kg), q charge size (C), r radius (m)
    Returns B (T).
    Example: B_for_circle_from_kinetic_energy(2.0e6 * e, m_p, e, 0.50)   # -> 0.409 T
    """
    return np.sqrt(2 * m * K) / (abs(q) * r)


def work_to_rotate_dipole(mu, B, phi1_deg, phi2_deg):
    """Work needed to turn a magnetic dipole (current loop) from angle phi1 to phi2 with the field.

    Formula: U = -mu B cos(phi)  =>  W = U2 - U1 = mu B (cos(phi1) - cos(phi2))
             (180 deg from aligned: W = 2 mu B)
    mu dipole moment N I A (A m^2), B field (T), angles between the moment and B (deg)
    Returns W (J), positive if work must be done on the loop.
    Example: work_to_rotate_dipole(1.41e-26, 7.54e-3, 0, 180)   # -> 2.13e-28 J
    """
    return mu * B * (np.cos(np.radians(phi1_deg)) - np.cos(np.radians(phi2_deg)))


def force_on_charge_near_wire(q, v, I, r):
    """Magnetic force on a charge moving parallel to a long straight wire.

    Formula: B = mu_0 I / (2 pi r),  F = |q| v B
             (moving along the current, a positive charge is pulled towards the wire; an electron is pushed away)
    q charge (C), v speed (m/s), I current (A), r distance from the wire (m)
    Returns F (N).
    Example: force_on_charge_near_wire(e, 3.5e6, 2.7, 0.12)   # -> 2.52e-18 N
    """
    return abs(q) * v * mu_0 * I / (2 * np.pi * r)


def B_for_orbit_around_charge(Q, q, m, v, r):
    """Field needed for a charge q to go in a circle of radius r round an opposite point charge Q.

    Formula: towards the centre: m v^2 / r = k_e |Q q| / r^2 + F_B,  F_B = |q| v B
             F_B < 0: the magnetic force must point OUTWARDS (that fixes the direction of B)
    Q, q charges (C), m mass of q (kg), v speed (m/s), r radius (m)
    Returns (F_B towards the centre (N), B (T)).
    Example: B_for_orbit_around_charge(0.1e-9, -e, m_e, 1e6, 0.04)   # -> (-6.72e-17 N, 4.19e-4 T)
    """
    F_E = k_e * abs(Q * q) / r**2
    F_B = m * v**2 / r - F_E
    return F_B, abs(F_B) / (abs(q) * v)


if __name__ == "__main__":
    print('--- Lecture 9: alpha particle in B = 1.5 T along +z ---')
    for label, v in [('(a) +x', [5.0e4, 0, 0]), ('(b) -y', [0, -5.0e4, 0]), ('(c) +z', [0, 0, 5.0e4])]:
        F = lorentz_force_vector(3.2e-19, v, [0, 0, 1.5])
        print(f'{label}: F = {np.linalg.norm(F):.2e} N, {direction_name(F)}')
    print('(compendium: 2.4e-14 N along -y, 2.4e-14 N along -x, zero)')

    print('\n--- Lecture 9: alpha beam deflector (quarter turn in 0.050 T) ---')
    T_alpha = cyclotron_period(6.64e-27, 3.2e-19, 0.050)
    print(f'T = {T_alpha:.2e} s, t = T/4 = {T_alpha / 4:.2e} s   (compendium: 6.5e-7 s)')

    print('\n--- Training exam December 2024, Q20: where does the Cl- ion leave? ---')
    r, diam, side = ion_exit_point(35 * u, -e, 2.76e4, 1.0, B_into_page=True)
    print(f'r = {r * 100:.2f} cm, leaves the left edge {diam * 100:.1f} cm {side} the entry   (compendium answer B: 2.0 cm below)')

    print('\n--- Exam December 2024, Q21: electron circling counter-clockwise ---')
    F_out = lorentz_force_vector(-e, [0, 1, 0], [0, 0, 1])    # at the right of the circle, moving up
    print(f'B out of plane: force {direction_name(F_out)} (towards the centre = correct)   (compendium: B and F)')

    print('\n--- Exam December 2024, Q25: electron moving up bends right ---')
    F_in = lorentz_force_vector(-e, [0, 1, 0], [0, 0, -1])
    print(f'B into screen: force {direction_name(F_in)}; tighter spiral -> r = mv/(qB) smaller -> B increasing   (compendium: D and G)')

    print('\n--- Lecture 9: floating a wire; wire at 60 deg ---')
    I_float = current_to_float_wire(0.010, 0.50, 0.50, g=9.8)
    print(f'I = {I_float:.2f} A, force for I to the right: {direction_name(wire_force_vector(I_float, [0.5, 0, 0], [0, 0, -0.5]))}   (compendium: 0.39 A, to the right)')
    print(f'F = {magnetic_force_on_wire(3.0, 0.50, 0.20, 60):.2f} N   (compendium: 0.26 N)')

    print('\n--- Lecture 9: torque on a small loop and on a coil ---')
    mu = magnetic_dipole_moment(1, 2.0e-3, np.pi * 0.020**2)
    print(f'mu = {mu:.2e} A m^2, tau = {mu * 0.50 * np.sin(np.radians(30)):.2e} N m, U = {dipole_potential_energy(mu, 0.50, 30):.2e} J   (compendium: 2.5e-6, 6.3e-7, -1.1e-6)')
    print(f'coil: tau = {torque_on_loop(50, 0.20, 4.0e-4, 0.10, 30):.1e} N m   (compendium: 2.0e-4 N m)')

    print('\n--- Lecture 10: Hall voltage in a silver ribbon ---')
    print(f'B = {B_from_hall_voltage(7.9e-6, 5.9e28, 0.0020, 100):.2f} T, v_d = {100 / (5.9e28 * e * 2.0e-5):.1e} m/s   (compendium: 1.5 T, 5.3e-4 m/s)')

    print('\n--- Exam December 2024, Q23: velocity selector ---')
    v_p, E_p, B_p = velocity_selector_B_from_plates(1.00e-6, 200)
    print(f'v = {v_p:.3e} m/s, E = {E_p:.3e} V/m, B = {B_p:.3f} T   (compendium answer D: 0.577 T)')
    F_check = lorentz_force_vector(e, [v_p, 0, 0], [0, 0, -B_p], E=[0, -E_p, 0])
    print(f'check: net force with B into page = {np.linalg.norm(F_check):.1e} N (zero: goes straight)')

    print('\n--- Mass spectrometer: water ion ---')
    v_sel = velocity_selector_speed(2.0e4, 0.10)
    R_w = mass_spectrometer_radius(18 * u, e, v_sel, 0.50)
    mq = mass_to_charge_ratio(2.0e4, 0.10, 0.50, R_w)
    print(f'R = {R_w * 100:.2f} cm, lands {2 * R_w * 100:.0f} cm away, m/q = {mq:.3e} kg/C = {mq / (u / e):.1f} u/e   (compendium: 7.5 cm, 15 cm, 1.87e-7)')

    print('\n--- Lecture 10: field 5.0 cm from a wire with 12 A ---')
    print(f'B = {B_straight_wire(12, 0.050):.2e} T   (compendium: 4.8e-5 T)')
    path = np.array([[x, 0, 0] for x in np.linspace(-100, 100, 200001)])
    print(f'Biot-Savart numeric, 200 m long wire: {biot_savart_path(path, 12, [0, 0.050, 0])} T')

    print('\n--- Lecture 10: three wires at corners of a 1.0 cm square, 2.0 A into page ---')
    Bv = B_wires_vector([0.01, 0], [-2.0, -2.0, -2.0], [[0, 0], [0, 0.01], [0.01, 0.01]])
    print(f'B = {Bv} T, |B| = {np.linalg.norm(Bv):.2e} T   (compendium: 8.5e-5 T, down-left 45 deg)')

    print('\n--- Lecture 10: two parallel wires 10 A and 15 A, 2.0 cm ---')
    print(f'F/l = {force_between_parallel_wires(10, 15, 0.020):.1e} N/m   (compendium: 1.5e-3 N/m)')

    print('\n--- Training exam December 2024, Q19: square loop next to a long wire ---')
    F1, F2, Fn = force_rectangular_loop_near_wire(7.00, 3.00, 0.30, 0.10)
    print(f'F_near = {F1:.3e} N, F_far = {F2:.3e} N, net = {Fn:.3e} N towards the wire   (compendium answer D: 9.45e-6 N, down)')

    print('\n--- Exam June 2025, Q23: electron moving against the current of a wire ---')
    # wire on the z axis, current +z; electron at +x where B points +y; electron moves -z
    B_at_e = np.array([0, B_straight_wire(1.0, 0.01), 0])
    F_e = lorentz_force_vector(-e, [0, 0, -1.0e5], B_at_e)
    print(f'force on the electron: {direction_name(F_e)} (the wire is in the -x direction: towards the wire)   (compendium answer D)')

    print('\n--- Loop R = 5.0 cm, 2.0 A: centre and on the axis at y = R ---')
    print(f'centre: {B_loop_center(2.0, 0.050):.2e} T, axis: {B_loop_axis(2.0, 0.050, 0.050):.2e} T   (compendium: 2.5e-5 T, 8.9e-6 T)')
    ring = [[0.05 * np.cos(t), 0.05 * np.sin(t), 0] for t in np.linspace(0, 2 * np.pi, 2001)]
    print(f'Biot-Savart numeric at centre: {biot_savart_path(ring, 2.0, [0, 0, 0])[2]:.3e} T')

    print('\n--- Exam December 2024, Q22: two coils with opposite circulation, field midway ---')
    for I1, I2 in [(2.0, 1.0), (1.0, 1.0), (1.0, 2.0)]:
        Bmid = B_two_coils_axis(I1, I2, 0.05, 0.10, 0.05, same_direction=False)
        print(f'I1 = {I1}, I2 = {I2}: B = {Bmid:+.2e} T')
    print('sign changes with I1/I2   (compendium answer E: direction depends on the ratio)')

    print('\n--- Solenoids and toroid ---')
    print(f'300 turns, 14 cm, 0.410 A: B = {B_solenoid(300, 0.140, 0.410):.3e} T (finite formula: {B_solenoid_finite_axis(300, 0.140, 0.410, 0.006):.3e})   (compendium: 1.10e-3 T)')
    print(f'800 turns, 0.40 m, 1.5 A: B = {B_solenoid(800, 0.40, 1.5):.3e} T   (compendium: 3.77e-3 T)')
    print(f'toroid 500 turns, 2.0 A, r = 10 cm: B = {B_toroid(500, 2.0, 0.10):.1e} T   (compendium: 2.0e-3 T)')

    print('\n--- Exam December 2024, Q24: current loop hanging from pulleys ---')
    print('I l B = 2 m g  =>  I = 2mg/(Bl)   (compendium answer B)')
    print(f'e.g. m = 0.10 kg, B = 0.50 T, l = 0.20 m: I = {current_loop_hanging_from_pulleys(0.10, 0.50, 0.20):.2f} A')

    print('\n--- EM week 3, exercise 2: 2.0 MeV protons on a circle with r = 50 cm ---')
    print(f'B = {B_for_circle_from_kinetic_energy(2.0e6 * e, m_p, e, 0.50):.2f} T   (answer C: 0.41 T)')

    print('\n--- EM week 3, exercise 3: rectangle a = 20 cm, b = 10 cm, I = 10 A, B = 0.154 T ---')
    mu_rect = magnetic_dipole_moment(1, 10.0, 0.20 * 0.10)
    print(f'F (long sides) = {10.0 * 0.20 * 0.154:.3f} N, F (short sides) = {10.0 * 0.10 * 0.154:.3f} N, '
          f'mu = {mu_rect:.2f} A m^2, work to flip it 180 deg = {work_to_rotate_dipole(mu_rect, 0.154, 0, 180):.3f} J')

    print('\n--- EM week 3, exercise 6: electron (v = 1e6 m/s) round Q = 0.1 nC with r = 0.04 m ---')
    F_B, B = B_for_orbit_around_charge(0.1e-9, -e, m_e, 1e6, 0.04)
    print(f'F_B = {F_B:.3g} N (outwards), B = {B:.3g} T')

    print('\n--- EM week 4, exercise 4: electron at 3.5e6 m/s, 12 cm from a wire with 2.7 A ---')
    print(f'F = {force_on_charge_near_wire(e, 3.5e6, 2.7, 0.12):.2g} N   (answer B or F: 2.5e-18 N)')

    print('\n--- EM week 4, exercise 5: electron circles with f = 1.0e7 Hz, 1.0 cm from a wire ---')
    B_needed = 2 * np.pi * 1.0e7 * m_e / e
    print(f'B = 2 pi f m/e = {B_needed:.3g} T, I = 2 pi d B / mu_0 = {2 * np.pi * 0.01 * B_needed / mu_0:.1f} A   (answer: 17.9 A)')

    print('\n--- EM week 5, exercise 2: proton dipole (1.41e-26 J/T) flipped in a coil, n = 500/m, I = 12.0 A ---')
    B_coil = B_solenoid(500, 1.0, 12.0)
    print(f'B = {B_coil:.3g} T, E_A - E_B = 2 mu B = {work_to_rotate_dipole(1.41e-26, B_coil, 0, 180):.3g} J   (answer: 2.13e-28 J, sign from the figure)')
