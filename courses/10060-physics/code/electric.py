"""
Electric charges, fields, potential, current and resistance
(compendium chapters 26-efield and 27-circuit, fall lectures 7 and 8).

Covers:
  - Coulomb's law: size, and vector sum (superposition) from several point charges in 2D/3D
  - electric field of point charges (superposition), infinite plane, two plates, line charge
  - electric potential energy (one pair, and a whole configuration) and potential V
  - Delta U = q Delta V, speed after acceleration through a voltage (electron volts)
  - field from the potential: E = -dV/dx (sympy, and numeric with np.gradient)
  - exam set-ups: charged particle above a charged floor, charged block on a string,
    charged particle thrown in a uniform field
  - current, drift velocity, current density, resistivity, R = rho L / A,
    temperature dependence, Ohm's law, power, resistors in series and parallel

Sign conventions: charges carry their sign (an electron is -e). Positions are lists like [x, y].
k_e = 1/(4 pi epsilon_0) = 8.99e9 N m^2/C^2 comes from constants.py.
"""
from constants import *
import numpy as np
import sympy as sp


# Resistivity rho (Ohm m) and temperature coefficient alpha (1/degC) at 20 degC (compendium table)
RESISTIVITY = {'silver': 1.59e-8, 'copper': 1.68e-8, 'gold': 2.44e-8, 'aluminium': 2.65e-8}
ALPHA_RESISTIVITY = {'silver': 0.0038, 'copper': 0.0039, 'gold': 0.0034, 'aluminium': 0.0039}


# %% Coulomb's law   [compendium: efield-coulomb, efield-compare]
def coulomb_force(q1, q2, r):
    """Coulomb force between two point charges, with sign.

    Formula: F = k_e * q1*q2 / r^2,   k_e = 1/(4 pi epsilon_0)
    q1, q2  charges with sign (C)
    r       distance (m)
    Returns F (N): positive = repulsive (like charges), negative = attractive.
    Example: coulomb_force(2.0e-6, -3.0e-6, 0.10)   # -> -5.39 N (attractive)
    """
    F = k_e * q1 * q2 / r**2
    return F


def coulomb_force_vector(q, pos, charges, positions):
    """Net Coulomb force vector on charge q at pos from several point charges (superposition).

    Formula: F = sum_i k_e * q*q_i / r_i^2 * r_hat_i,   r_hat_i = unit vector from q_i towards q
    q          the charge we want the force on (C)
    pos        its position [x, y] (or [x, y, z]) (m)
    charges    list of the other charges [q1, q2, ...] (C)
    positions  list of their positions [[x1, y1], ...] (m)
    Returns the force vector (N) as a numpy array. Size: np.linalg.norm(F),
    angle: np.degrees(np.arctan2(F[1], F[0])).
    Example: coulomb_force_vector(-3*e, [0, 0], [2*e, -5*e], [[0, 2e-7], [4e-7, 0]])   # -> [-2.16e-14, 3.46e-14] N
    """
    pos = np.array(pos, dtype=float)
    F = np.zeros(len(pos))
    for q_i, p_i in zip(charges, positions):
        r_vec = pos - np.array(p_i, dtype=float)    # from q_i to q
        r = np.linalg.norm(r_vec)
        F = F + k_e * q * q_i / r**2 * r_vec / r    # + means pushed away from q_i
    return F


def electric_to_gravity_force_ratio(q1=e, q2=e, m1=m_p, m2=m_p):
    """Ratio of the Coulomb force to the gravitational force (distance cancels).

    Formula: F_E / F_g = k_e*q1*q2 / (G*m1*m2)
    Default: two protons.
    Returns the ratio (dimensionless).
    Example: electric_to_gravity_force_ratio()   # -> 1.24e36
    """
    return k_e * abs(q1 * q2) / (G * m1 * m2)


# %% Electric field of point charges   [compendium: efield-field]
def electric_field_point_charge(Q, r):
    """Size of the electric field from a point charge.

    Formula: E = k_e * |Q| / r^2   (points away from Q > 0, towards Q < 0)
    Q  charge (C)
    r  distance from the charge (m)
    Returns E (N/C = V/m).
    Example: electric_field_point_charge(5.0e-9, 0.30)   # -> 499 N/C
    """
    E = k_e * abs(Q) / r**2
    return E


def electric_field_vector(pos, charges, positions):
    """Electric field vector at the point pos from several point charges (superposition).

    Formula: E = sum_i k_e * q_i / r_i^2 * r_hat_i,  r_hat_i = unit vector from q_i to the point
    pos        point where we want the field [x, y] (m)
    charges    list of charges [q1, q2, ...] with sign (C)
    positions  list of their positions [[x1, y1], ...] (m)
    Returns the field vector (N/C) as a numpy array. Force on a test charge: F = q * E.
    Example: electric_field_vector([0, 0], [1e-9, 1e-9], [[-1, 0], [1, 0]])   # -> [0.0, 0.0] N/C (cancel)
    """
    pos = np.array(pos, dtype=float)
    E = np.zeros(len(pos))
    for q_i, p_i in zip(charges, positions):
        r_vec = pos - np.array(p_i, dtype=float)    # from the charge to the point
        r = np.linalg.norm(r_vec)
        E = E + k_e * q_i / r**2 * r_vec / r
    return E


def electric_force_from_field(q, E):
    """Force on a charge in an electric field (works for numbers and vectors).

    Formula: F = q * E   (negative q: force opposite to E)
    q  charge with sign (C)
    E  field (N/C), a number or a vector
    Returns F (N).
    Example: electric_force_from_field(1.0e-6, 2.82e5)   # -> 0.282 N
    """
    return q * np.array(E)


def plot_field_lines(charges, positions, xlim=(-2, 2), ylim=(-2, 2), n=30):
    """Stream plot of the electric field of point charges (red +, blue -).

    Formula: E from electric_field_vector at every grid point
    charges, positions  as in electric_field_vector
    xlim, ylim          plot window (m); n grid points per axis
    Returns nothing (shows the plot).
    Example: plot_field_lines([1e-9, -1e-9], [[-1, 0], [1, 0]])   # -> None (shows a dipole)
    """
    import matplotlib.pyplot as plt
    x = np.linspace(*xlim, n)
    y = np.linspace(*ylim, n)
    X, Y = np.meshgrid(x, y)
    Ex = np.zeros_like(X)
    Ey = np.zeros_like(Y)
    for i in range(n):
        for j in range(n):
            Ex[i, j], Ey[i, j] = electric_field_vector([X[i, j], Y[i, j]], charges, positions)
    plt.figure(figsize=(5, 5))
    plt.streamplot(X, Y, Ex, Ey, density=1.2, color='k', linewidth=0.7)
    for q_i, p_i in zip(charges, positions):
        plt.plot(p_i[0], p_i[1], 'o', color='r' if q_i > 0 else 'b', markersize=10)
    plt.axis('scaled')
    plt.xlabel('x (m)')
    plt.ylabel('y (m)')
    plt.show()


# %% Fields from charge distributions   [compendium: efield-dist]
def electric_field_infinite_plane(sigma):
    """Field of ONE infinite charged plane (same at every distance).

    Formula: E = sigma / (2 epsilon_0)
    sigma  surface charge density (C/m^2)
    Returns E (N/C), perpendicular to the plane, away from it if sigma > 0.
    Example: electric_field_infinite_plane(5.0e-6)   # -> 2.82e5 N/C
    """
    E = abs(sigma) / (2 * epsilon_0)
    return E


def electric_field_parallel_plates(sigma):
    """Field BETWEEN two plates with +sigma and -sigma (zero outside).

    Formula: E = sigma / epsilon_0   (twice the single plane; points from + to -)
    sigma  surface charge density on each plate (C/m^2)
    Returns E (N/C = V/m).
    Example: electric_field_parallel_plates(1.00e-6)   # -> 1.13e5 N/C
    """
    E = abs(sigma) / epsilon_0
    return E


def electric_field_parallel_plates_from_voltage(V, d):
    """Field between two plates with voltage V and gap d.

    Formula: E = V / d
    V  voltage (V), d plate distance (m)
    Returns E (V/m).
    Example: electric_field_parallel_plates_from_voltage(200, 0.01)   # -> 2.0e4 V/m
    """
    return V / d


def electric_field_line_charge(lam, r):
    """Field of an infinite line charge at distance r.

    Formula: E = lambda / (2 pi epsilon_0 r)   (= k_e * 2 lambda / r)
    lam  line charge density (C/m)
    r    distance from the line (m)
    Returns E (N/C).
    Example: electric_field_line_charge(1e-9, 0.10)   # -> 180 N/C
    """
    E = abs(lam) / (2 * np.pi * epsilon_0 * r)
    return E


def electric_field_plane_integral(sigma, a):
    """Field of an infinite plane at distance a found by numerical integration (check of sigma/2eps0).

    Formula: E = 1/(4 pi eps0) * int_0^inf sigma * 2 pi r * a / (r^2 + a^2)^(3/2) dr
    sigma  surface charge density (C/m^2), a distance from the plane (m)
    Returns E (N/C).
    Example: electric_field_plane_integral(5.0e-6, 0.5)   # -> 2.82e5 N/C
    """
    from scipy.integrate import quad
    integrand = lambda r: sigma * 2 * np.pi * r * a / (r**2 + a**2)**1.5
    integral, err = quad(integrand, 0, np.inf)
    return k_e * integral


# %% Electric potential energy and potential   [compendium: efield-energy, circuit-potential]
def electric_potential_energy(q1, q2, r):
    """Electric potential energy of two point charges (zero at infinity).

    Formula: U = k_e * q1*q2 / r   (like charges U > 0, opposite U < 0)
    q1, q2  charges with sign (C)
    r       distance (m)
    Returns U (J).
    Example: electric_potential_energy(2.0e-6, 3.0e-6, 0.010)   # -> 5.39 J
    """
    U = k_e * q1 * q2 / r
    return U


def electric_potential_energy_system(charges, positions):
    """Total potential energy of a set of point charges = work to assemble them from infinity.

    Formula: U = sum over all pairs i<j of k_e * q_i*q_j / r_ij   (each pair once)
    charges    list of charges (C)
    positions  list of positions [[x, y], ...] (m)
    Returns U (J).
    Example: electric_potential_energy_system([2e-6, 3e-6, 4e-6, 5e-6], [[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01]])   # -> 57.8 J
    """
    U = 0.0
    n = len(charges)
    for i in range(n):
        for j in range(i + 1, n):
            r_ij = np.linalg.norm(np.array(positions[i], dtype=float) - np.array(positions[j], dtype=float))
            U = U + k_e * charges[i] * charges[j] / r_ij
    return U


def electric_potential_point_charge(Q, r):
    """Electric potential at distance r from a point charge (zero at infinity).

    Formula: V = k_e * Q / r
    Q  charge with sign (C)
    r  distance (m)
    Returns V (V = J/C).
    Example: electric_potential_point_charge(5.0e-9, 0.30)   # -> 150 V
    """
    V = k_e * Q / r
    return V


def electric_potential(pos, charges, positions):
    """Electric potential at pos from several point charges (scalars: just add).

    Formula: V = sum_i k_e * q_i / r_i
    pos        the point [x, y] (m)
    charges    list of charges (C)
    positions  list of their positions (m)
    Returns V (V).
    Example: electric_potential([0, 0], [1e-9, -1e-9], [[-1, 0], [1, 0]])   # -> 0.0 V
    """
    pos = np.array(pos, dtype=float)
    V = 0.0
    for q_i, p_i in zip(charges, positions):
        r = np.linalg.norm(pos - np.array(p_i, dtype=float))
        V = V + k_e * q_i / r
    return V


# %% Voltage and energy   [compendium: circuit-voltage]
def electric_delta_U(q, dV):
    """Change in potential energy of a charge moved through a potential difference.

    Formula: dU = q * dV,  and with energy conservation dK = -q * dV
    q   charge with sign (C)
    dV  V_end - V_start (V)
    Returns dU (J).
    Example: electric_delta_U(-e, 100)   # -> -1.60e-17 J (an electron gains K going to higher V)
    """
    return q * dV


def speed_after_voltage(q, m, V, v0=0.0):
    """Speed of a charge accelerated through a voltage (energy conservation).

    Formula: 1/2 m v^2 = 1/2 m v0^2 + |q| V  =>  v = sqrt(v0^2 + 2|q|V/m)
    q   charge (C) (sign ignored: we assume it is accelerated)
    m   mass (kg)
    V   accelerating voltage (V)
    v0  start speed (m/s)
    Returns v (m/s).
    Example: speed_after_voltage(e, m_p, 200)   # -> 1.96e5 m/s
    """
    v = np.sqrt(v0**2 + 2 * abs(q) * V / m)
    return v


def voltage_for_speed(q, m, v, v0=0.0):
    """Voltage needed to accelerate a charge from v0 to v.

    Formula: |q| V = 1/2 m (v^2 - v0^2)
    q charge (C), m mass (kg), v end speed (m/s), v0 start speed (m/s)
    Returns V (V).
    Example: voltage_for_speed(e, m_p, 1.96e5)   # -> 200 V
    """
    return 0.5 * m * (v**2 - v0**2) / abs(q)


# %% Field from the potential   [compendium: circuit-field]
def field_from_potential_symbolic(V_expr, variables='x'):
    """Electric field E = -grad V from a potential expression, with sympy.

    Formula: E_x = -dV/dx (, E_y = -dV/dy, E_z = -dV/dz)
    V_expr     the potential as a string or sympy expression, e.g. 'k*Q/x' or '3*x**2*y'
    variables  the coordinates as a string, e.g. 'x' or 'x y' or 'x y z'
    Returns a list of sympy expressions [E_x, (E_y, E_z)] and prints them.
    Example: field_from_potential_symbolic('3*x**2*y - 5*z', 'x y z')   # -> [-6*x*y, -3*x**2, 5]
    """
    coords = sp.symbols(variables)
    if not isinstance(coords, (tuple, list)):
        coords = (coords,)
    names = {str(s): s for s in coords}
    if isinstance(V_expr, str):
        # every name in the string becomes a symbol (so Q, E, I, S, N are not sympy built-ins),
        # except the usual functions
        import re
        for name in re.findall(r'[A-Za-z_][A-Za-z_0-9]*', V_expr):
            if name not in names and name not in ('exp', 'sin', 'cos', 'tan', 'sqrt', 'log', 'pi'):
                names[name] = sp.Symbol(name)
    V = sp.sympify(V_expr, locals=names)
    E = [sp.simplify(-sp.diff(V, s)) for s in coords]
    for s, Ei in zip(coords, E):
        print(f'E_{s} = -dV/d{s} =', Ei)
    return E


def field_from_potential_numeric(x, V):
    """Electric field from measured/tabulated potential values V(x): E = -dV/dx.

    Formula: E_x = -dV/dx (numerical derivative with np.gradient)
    x  array of positions (m)
    V  array of potentials at those positions (V)
    Returns array of E_x (V/m).
    Example: field_from_potential_numeric(np.array([0, 0.1, 0.2]), np.array([50, 40, 30]))   # -> [100, 100, 100] V/m
    """
    E = -np.gradient(np.array(V, dtype=float), np.array(x, dtype=float))
    return E


# %% Exam set-ups with uniform fields   [compendium: efield-floor]
def charged_particle_above_plane(m, q, sigma, h, g=g):
    """Particle released from rest at height h above an infinite charged floor (Exam June 2025, Q20).

    Formula: E = sigma/(2 eps0) (up for sigma > 0), F_net = m g - q E (down positive),
             K at the floor = F_net * h  (if F_net > 0; otherwise it goes up)
    m      mass (kg)
    q      charge (C)
    sigma  surface charge density of the floor (C/m^2)
    h      height above the floor at release (m)
    Returns dict with E, F_electric, F_gravity, F_net (down positive), K_floor (J) (nan if it rises).
    Example: charged_particle_above_plane(0.050, 1.0e-6, 5.0e-6, 1.25, g=9.8)['K_floor']   # -> 0.260 J
    """
    E = sigma / (2 * epsilon_0)          # field of one plane, does not depend on height
    F_electric = q * E                   # upwards
    F_gravity = m * g                    # downwards
    F_net = F_gravity - F_electric       # positive = downwards
    K_floor = F_net * h if F_net > 0 else np.nan   # work of the constant net force
    return {'E': E, 'F_electric': F_electric, 'F_gravity': F_gravity, 'F_net': F_net, 'K_floor': K_floor}


def charged_block_string_tension(q, E, theta0_deg=90):
    """Tension when a charged block on a string (frictionless table) has swung to be parallel to E.

    Formula: energy: 1/2 m v^2 = q E l (1 - cos theta0);  centre: T - qE = m v^2 / l
             =>  T = q E (3 - 2 cos theta0).  Released perpendicular to E (theta0 = 90): T = 3 q E
    q           charge (C)
    E           field strength (N/C)
    theta0_deg  start angle between the string and the field direction (degrees)
    Returns T (N). (Exam December 2024, Q20; same as a pendulum released from horizontal, mg -> qE.)
    Example: charged_block_string_tension(1.0, 1.0)   # -> 3.0 N  (= 3qE)
    """
    theta0 = np.radians(theta0_deg)
    T = q * E * (3 - 2 * np.cos(theta0))
    return T


def charged_block_string_tension_symbolic():
    """Exam December 2024, Q20 solved with sympy: energy + Newton's 2nd law towards the centre.

    Formula: 1/2 m v^2 = q E l   and   T - q E = m v^2 / l
    Prints the equations and returns the solution dict {v: ..., T: ...}.
    Example: charged_block_string_tension_symbolic()   # -> {T: 3*E*q, v: sqrt(2)*sqrt(E)*sqrt(l)*sqrt(q)/sqrt(m)}
    """
    m, q, E, l, v, T = sp.symbols('m q E l v T', positive=True)
    eq1 = sp.Eq(sp.Rational(1, 2) * m * v**2, q * E * l)     # work of the electric force
    eq2 = sp.Eq(T - q * E, m * v**2 / l)                     # centripetal equation
    print('Equations:', eq1, ',', eq2)
    sol = sp.solve([eq1, eq2], [v, T], dict=True)[0]
    print('Solution:', sol)
    return sol


def charge_max_height_in_field(q, m, E, v0, theta_deg):
    """Charged particle thrown at an angle in a uniform field pushing it back (like a projectile).

    Formula: a = |q| E / m,  h_max = (v0 sin theta)^2 / (2 a),  range = v0^2 sin(2 theta) / a
    q          charge (C), m mass (kg), E field (N/C)
    v0         start speed (m/s), theta_deg launch angle above the surface (degrees)
    Returns (a, h_max, range) in (m/s^2, m, m).
    Example: charge_max_height_in_field(-e, m_e, 1.0e-6 / (2 * epsilon_0), 2.0e7, 60)   # -> (9.93e15, 0.0151, 0.0349)
    """
    a = abs(q) * E / m
    theta = np.radians(theta_deg)
    h_max = (v0 * np.sin(theta))**2 / (2 * a)
    x_range = v0**2 * np.sin(2 * theta) / a
    return a, h_max, x_range


# %% Current, drift velocity and current density   [compendium: circuit-current]
def current_from_charge(dQ, dt):
    """Electric current: charge per time.

    Formula: I = dQ / dt
    dQ  charge passing (C), dt time (s)
    Returns I (A).
    Example: current_from_charge(3.0, 1.5)   # -> 2.0 A
    """
    return dQ / dt


def wire_area(d):
    """Cross-section area of a round wire from its diameter.

    Formula: A = pi d^2 / 4
    d  diameter (m)
    Returns A (m^2).
    Example: wire_area(1.0e-3)   # -> 7.85e-7 m^2
    """
    return np.pi * d**2 / 4


def drift_velocity(I, n, A, q=e):
    """Drift velocity of the charge carriers in a wire.

    Formula: I = n q A v_d  =>  v_d = I / (n q A)
    I  current (A)
    n  carriers per m^3 (copper 8.5e28)
    A  cross-section (m^2)
    q  carrier charge (C), default e
    Returns v_d (m/s).
    Example: drift_velocity(2.0, 8.5e28, 1.0e-6)   # -> 1.47e-4 m/s
    """
    v_d = I / (n * q * A)
    return v_d


def current_density(I, A):
    """Current density: current per area.

    Formula: J = I / A  (= n q v_d = sigma E)
    I current (A), A area (m^2)
    Returns J (A/m^2).
    Example: current_density(2.0, 1.0e-6)   # -> 2.0e6 A/m^2
    """
    return I / A


# %% Resistivity and resistance   [compendium: circuit-resistance]
def resistance(rho, L, A):
    """Resistance of a wire from its resistivity, length and cross-section.

    Formula: R = rho * L / A
    rho  resistivity (Ohm m), e.g. RESISTIVITY['copper']
    L    length (m)
    A    cross-section area (m^2)
    Returns R (Ohm).
    Example: resistance(1.7e-8, 25, 0.50e-6)   # -> 0.85 Ohm
    """
    R_wire = rho * L / A
    return R_wire


def resistance_from_diameter(rho, L, d):
    """Resistance of a round wire with diameter d.

    Formula: R = rho * L / (pi d^2 / 4)
    rho resistivity (Ohm m), L length (m), d diameter (m)
    Returns R (Ohm).
    Example: resistance_from_diameter(1.68e-8, 10, 1.0e-3)   # -> 0.214 Ohm
    """
    return resistance(rho, L, wire_area(d))


def resistance_ratio_wires(L_A, d_A, L_B, d_B):
    """Ratio R_A / R_B of two round wires of the same material (Exam December 2024, Q19).

    Formula: R = rho L / (pi d^2/4)  =>  R_A/R_B = (L_A/d_A^2) / (L_B/d_B^2)
    L_A, L_B  lengths (any unit, the same for both)
    d_A, d_B  diameters (any unit, the same for both)
    Returns R_A / R_B.
    Example: resistance_ratio_wires(10, 1, 50, 2)   # -> 0.8
    """
    return (L_A / d_A**2) / (L_B / d_B**2)


def resistivity_at_temperature(rho0, alpha, T, T0=20):
    """Resistivity of a metal at another temperature.

    Formula: rho = rho0 * (1 + alpha (T - T0))
    rho0   resistivity at T0 (Ohm m), alpha temperature coefficient (1/degC)
    T, T0  temperatures (degC or K, same unit)
    Returns rho (Ohm m). The same formula works for R.
    Example: resistivity_at_temperature(1.68e-8, 0.0039, 100)   # -> 2.20e-8 Ohm m
    """
    return rho0 * (1 + alpha * (T - T0))


def conductivity(rho):
    """Conductivity from resistivity.

    Formula: sigma = 1 / rho   (J = sigma E)
    rho resistivity (Ohm m)
    Returns sigma (1/(Ohm m)).
    Example: conductivity(1.68e-8)   # -> 5.95e7 1/(Ohm m)
    """
    return 1 / rho


# %% Ohm's law and power   [compendium: circuit-ohm]
def ohms_law(V=None, I=None, R=None):
    """Ohm's law V = I R: give two of V, I, R and get the third.

    Formula: V = I * R
    V voltage (V), I current (A), R resistance (Ohm) -- leave the unknown as None
    Returns the missing quantity.
    Example: ohms_law(V=20.0, R=10e3)   # -> 0.002 A
    """
    if V is None:
        return I * R
    if I is None:
        return V / R
    if R is None:
        return V / I
    raise ValueError('Leave exactly one of V, I, R as None')


def electric_power(V=None, I=None, R=None):
    """Electric power in a resistor from any two of V, I, R.

    Formula: P = I V = I^2 R = V^2 / R
    V voltage (V), I current (A), R resistance (Ohm)
    Returns P (W). Energy in a time t: E = P * t.
    Example: electric_power(V=4.0, R=2000)   # -> 0.008 W
    """
    if V is not None and I is not None:
        return I * V
    if I is not None and R is not None:
        return I**2 * R
    if V is not None and R is not None:
        return V**2 / R
    raise ValueError('Give two of V, I, R')


def resistors_series(R_list):
    """Equivalent resistance of resistors in series (same current through all).

    Formula: R = R1 + R2 + ...
    R_list  list of resistances (Ohm)
    Returns R (Ohm).
    Example: resistors_series([10, 20, 30])   # -> 60 Ohm
    """
    return sum(R_list)


def resistors_parallel(R_list):
    """Equivalent resistance of resistors in parallel (same voltage across all).

    Formula: 1/R = 1/R1 + 1/R2 + ...
    R_list  list of resistances (Ohm)
    Returns R (Ohm).
    Example: resistors_parallel([10, 10])   # -> 5.0 Ohm
    """
    return 1 / sum(1 / R_i for R_i in R_list)


# %% Stopping, closest approach and power lines (EM exercises weeks 1-2)   [compendium: circuit-voltage, efield-energy, circuit-resistance]
def field_to_stop_charge(m, v0, d, q=e):
    """Uniform field that stops a charge with speed v0 over a distance d (E points against v for q > 0).

    Formula: q E d = (1/2) m v0^2  =>  E = m v0^2 / (2 q d)
    m mass (kg), v0 speed (m/s), d stopping distance (m), q charge size (C)
    Returns E (V/m).
    Example: field_to_stop_charge(2 * 1.67e-27, 1e5, 0.10)   # -> 1.04e3 V/m (deuterium ion)
    """
    return m * v0**2 / (2 * abs(q) * d)


def closest_approach(q1, q2, r_min, m):
    """Kinetic energy (far apart) needed to bring two like charges to the distance r_min, head on.

    Formula: K = k_e q1 q2 / r_min;  one shot at a fixed charge: K = (1/2) m v^2;
             two equal masses with equal speeds towards each other: K = 2 (1/2) m v^2 = m v^2
    q1, q2 charges (C), r_min closest distance (m), m mass of the moving one / of each (kg)
    Returns (K (J), v if one moves (m/s), v of each if both move (m/s)).
    Example: closest_approach(e, e, 1e-15, 2 * 1.67e-27)   # -> (2.31e-13 J, 1.18e7 m/s, 8.31e6 m/s)
    """
    K = k_e * q1 * q2 / r_min
    return K, np.sqrt(2 * K / m), np.sqrt(K / m)


def carrier_density(Z, rho_m, M):
    """Number of conduction electrons per m^3 in a metal.

    Formula: n = Z rho_m N_A / M
    Z conduction electrons per atom, rho_m mass density (kg/m^3), M molar mass (kg/mol)
    Returns n (1/m^3).
    Example: carrier_density(1, 8.80e3, 0.0635)   # -> 8.35e28 per m^3 (copper)
    """
    return Z * rho_m * N_A / M


def transmission_line(P0, V, L, rho, d=None, loss_fraction=None, rho_m=None):
    """Two cables of length L carry the power P0 at the voltage V: current, loss, diameter, mass.

    Formula: I = P0/V;  one cable R = rho L / (pi d^2/4);  P_loss = 2 I^2 R;  fraction = P_loss/P0
             (for a given fraction: R = fraction P0 / (2 I^2), then d);  mass = 2 rho_m (pi d^2/4) L
    P0 power (W), V voltage (V), L line length (m), rho resistivity (Ohm m)
    d cable diameter (m)  OR  loss_fraction (e.g. 0.05)
    rho_m mass density of the metal (kg/m^3), for the mass (optional)
    Returns dict: I, R (one cable), d, dV (drop over one cable), P_loss, fraction, mass.
    Example: transmission_line(1e9, 800e3, 1000e3, 1.68e-8, loss_fraction=0.05)['d']   # -> 0.0366 m
    """
    I = P0 / V
    if d is None:
        R = loss_fraction * P0 / (2 * I**2)
        d = np.sqrt(4 * rho * L / (np.pi * R))
    A = np.pi * d**2 / 4
    R = rho * L / A
    P_loss = 2 * I**2 * R
    out = {'I': I, 'R': R, 'd': d, 'dV': I * R, 'P_loss': P_loss, 'fraction': P_loss / P0}
    if rho_m is not None:
        out['mass'] = 2 * rho_m * A * L
    return out


if __name__ == "__main__":
    print('--- Coulomb: +2.0 uC and -3.0 uC, 0.10 m apart ---')
    print(f'F = {coulomb_force(2.0e-6, -3.0e-6, 0.10):.2f} N   (compendium: 5.4 N, attractive)')

    print('\n--- Lecture 7: net force on q2 = -3e from 2e (above, d) and -5e (right, 2d) ---')
    d = 2.0e-7
    F = coulomb_force_vector(-3 * e, [0, 0], [2 * e, -5 * e], [[0, d], [2 * d, 0]])
    angle = np.degrees(np.arctan2(F[1], -F[0]))
    print(f'F = {F} N, |F| = {np.linalg.norm(F):.3e} N, {angle:.0f} deg above -x   (compendium: 4.08e-14 N, 58 deg)')

    print('\n--- Ratio of electric to gravitational force between two protons ---')
    print(f'F_E/F_g = {electric_to_gravity_force_ratio():.2e}   (compendium: 1.2e36)')

    print('\n--- Lecture 7: assembling four charges on a 1.0 cm square ---')
    U4 = electric_potential_energy_system([2e-6, 3e-6, 4e-6, 5e-6], [[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01]])
    print(f'W = U = {U4:.1f} J   (compendium: 57.8 J)')

    print('\n--- Field from 5.0 nC at 0.30 m; helium nucleus ---')
    print(f'E = {electric_field_point_charge(5.0e-9, 0.30):.0f} N/C   (compendium: 499 N/C)')
    print(f'E = {electric_field_point_charge(2 * e, 26.5e-12):.2e} N/C   (compendium: 4.1e12 N/C)')

    print('\n--- Training exam December 2024, Q18: four charges on a square (a = 1, q = 1) ---')
    a, q = 1.0, 1.0
    s = a / np.sqrt(2)                       # centre-to-corner distance
    qs = [q, -q, q, -q]                      # 1 left, 2 top, 3 right, 4 bottom
    ps = [[-s, 0], [0, s], [s, 0], [0, -s]]
    print('A: E at origin =', electric_field_vector([0, 0], qs, ps), '(zero: true)')
    F1 = coulomb_force_vector(qs[0], ps[0], qs[1:], ps[1:]) / k_e
    F2 = coulomb_force_vector(qs[1], ps[1], [qs[0], qs[2], qs[3]], [ps[0], ps[2], ps[3]]) / k_e
    print(f'D: force on charge 1 = {F1} kq^2/a^2  (along +x, 0.91: true)')
    print(f'E: force on charge 2 = {F2} kq^2/a^2  (points down, so "up" is false)')
    print(f'F/G: U = {electric_potential_energy_system(qs, ps) / k_e:.2f} kq^2/a   (compendium: -2.59, negative)')
    print('Compendium answer: A and D')

    print('\n--- Exam June 2025, Q21: possible force directions on an electron ---')
    r45 = 1.0
    p_e = [r45 * np.sin(np.radians(45)), 0]      # electron to the right, midway
    p_bot = [0, -r45 * np.cos(np.radians(45))]
    p_top = [0, r45 * np.cos(np.radians(45))]
    for name, q_top in [('neutron', 0.0), ('proton', e), ('electron', -e)]:
        Fv = coulomb_force_vector(-e, p_e, [e, q_top], [p_bot, p_top])
        print(f'unknown = {name:8s}: force direction {np.degrees(np.arctan2(Fv[1], Fv[0])):6.0f} deg')
    print('-135 deg = F (down-left), 180 = G (left), -90 = E (down)   (compendium answer: E, F, G)')

    print('\n--- Lecture 8: electron under a charged plane (sigma = 1.0 uC/m^2, v0 = 2.0e7 m/s, 60 deg) ---')
    E_plane = electric_field_infinite_plane(1.0e-6)
    a_e, h_max, _ = charge_max_height_in_field(-e, m_e, E_plane, 2.0e7, 60)
    print(f'F = {e * E_plane:.3e} N, a = {a_e:.3e} m/s^2, h_max = {h_max * 100:.2f} cm   (compendium: 9.05e-15 N, 9.93e15, 1.5 cm > 1.0 cm)')

    print('\n--- Exam June 2025, Q20: charged particle above a charged floor ---')
    res = charged_particle_above_plane(0.050, 1.0e-6, 5.0e-6, 2.5 / 2, g=9.8)
    print(f"E = {res['E']:.3e} N/C, qE = {res['F_electric']:.3f} N, mg = {res['F_gravity']:.3f} N, "
          f"K = {res['K_floor']:.2f} J   (compendium answer A: hits floor with K = 0.26 J)")

    print('\n--- Exam December 2024, Q20: charged block on a string ---')
    charged_block_string_tension_symbolic()
    print(f'T / (qE) = {charged_block_string_tension(1.0, 1.0):.1f}   (compendium answer C: T = 3qE)')

    print('\n--- Proton accelerated through 200 V ---')
    print(f'K = {200 * e:.2e} J, v = {speed_after_voltage(e, m_p, 200):.3e} m/s   (compendium: 3.20e-17 J, 1.96e5 m/s)')

    print('\n--- Field from a potential (sympy) ---')
    field_from_potential_symbolic('k*Q/x', 'x')
    field_from_potential_symbolic('3*x**2*y - 5*z', 'x y z')

    print('\n--- Drift velocity in copper (2.0 A, 1.0 mm^2) ---')
    print(f'v_d = {drift_velocity(2.0, 8.5e28, 1.0e-6):.2e} m/s   (compendium: 1.5e-4 m/s)')

    print('\n--- Resistance of 25 m copper wire, 0.50 mm^2 ---')
    print(f'R = {resistance(1.7e-8, 25, 0.50e-6):.2f} Ohm   (compendium: 0.85 Ohm)')

    print('\n--- Exam December 2024, Q19: resistance ratio of two wires ---')
    print(f'R_A/R_B = {resistance_ratio_wires(10e3, 1e-2, 50e3, 2e-2):.2f}   (compendium answer E: 4/5)')

    print('\n--- Lecture 8: battery 20 V and 10 kOhm; 2.0 kOhm on 4.0 V ---')
    I = ohms_law(V=20.0, R=10e3)
    print(f'I = {I * 1e3:.1f} mA, P_R = {electric_power(V=20.0, R=10e3) * 1e3:.0f} mW, '
          f'P_battery = {electric_power(V=20.0, I=I) * 1e3:.0f} mW   (compendium: 2 mA, 40 mW, 40 mW)')
    print(f'P = {electric_power(V=4.0, R=2000) * 1e3:.1f} mW   (compendium: 8.0 mW)')

    print('\n--- EM week 1, exercise 3: stop a deuterium ion (v = 1e5 m/s) within 10 cm ---')
    print(f'E = {field_to_stop_charge(2 * 1.67e-27, 1e5, 0.10):.0f} V/m, opposite to v   (answer D: 1042 V/m)')

    print('\n--- EM week 1, exercise 7: two deuterons head on to r = 1e-15 m ---')
    K, v_one, v_each = closest_approach(e, e, 1e-15, 2 * 1.67e-27)
    print(f'v = {v_each:.3g} m/s each   (answer D: 8.31e6 m/s)')

    print('\n--- EM week 2, exercises 3-4: HVDC line, P0 = 1.00 GW, V = 800 kV, L = 1000 km, loss 5 % ---')
    for name, rho_el, rho_m in [('Cu', 1.68e-8, 8.80e3), ('Al', 2.65e-8, 2.70e3)]:
        r = transmission_line(1e9, 800e3, 1000e3, rho_el, loss_fraction=0.05, rho_m=rho_m)
        print(f"{name}: I = {r['I']:.0f} A, d = {r['d'] * 100:.2f} cm, mass = {r['mass'] / 1e3:.0f} t")
    print(f'n(Cu) = {carrier_density(1, 8.80e3, 0.0635):.3g} per m^3, n(Al) = {carrier_density(3, 2.70e3, 0.0270):.3g} per m^3')
