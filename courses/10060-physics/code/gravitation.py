"""
Gravitation (compendium chapter 25-grav, fall lecture 6).

Covers:
  - Newton's law of gravitation, F = G m M / r^2 (size, and vector sum from several bodies)
  - surface gravity g = G M / R^2, and a planet's radius / mass from a drop experiment
  - exact potential energy U = -G M m / r (and when m g h is good enough)
  - energy conservation with the exact U: speed at another distance, highest distance
  - escape speed v = sqrt(2 G M / R)
  - circular orbits: speed, period, radius from the period, geostationary orbit
  - Kepler's third law T^2 = 4 pi^2 a^3 / (G M)
  - Schwarzschild radius R_S = 2 G M / c^2

All inputs in SI units. r is always measured from the CENTRE of the planet: r = R + h.
In orbit and escape problems the small mass cancels; if an exam gives it, it is a distractor.
"""
from constants import *
import numpy as np
import sympy as sp


# %% Newton's law of gravitation   [compendium: grav-law]
def gravitational_force(m1, m2, r, G=G):
    """Size of the gravitational force between two masses (always attractive).

    Formula: F = G*m1*m2 / r^2
    m1, m2  the two masses (kg)
    r       distance between the CENTRES (m)
    Returns F (N).
    Example: gravitational_force(70, M_earth, R_earth)   # -> 687.4 N (= 70 kg * 9.82 m/s^2)
    """
    F = G * m1 * m2 / r**2
    return F


def gravitational_force_vector(m, pos, masses, positions, G=G):
    """Net gravitational force vector on mass m at pos from several other point masses.

    Formula: F = sum_i  G*m*M_i / r_i^2 * (unit vector from m towards M_i)
    m          the mass we want the force on (kg)
    pos        its position, e.g. [x, y] (m)
    masses     list of the other masses [M1, M2, ...] (kg)
    positions  list of their positions [[x1, y1], [x2, y2], ...] (m)
    Returns the force vector as a numpy array (N). Use np.linalg.norm(F) for the size.
    Example: gravitational_force_vector(1.0, [0, 0], [M_earth, M_moon], [[R_earth, 0], [-3.84e8, 0]])   # -> [9.819, 0.0] N
    """
    pos = np.array(pos, dtype=float)
    F = np.zeros(len(pos))
    for M_i, p_i in zip(masses, positions):
        r_vec = np.array(p_i, dtype=float) - pos      # vector from m towards M_i
        r = np.linalg.norm(r_vec)                     # distance
        F = F + G * m * M_i / r**2 * r_vec / r        # attractive: points towards M_i
    return F


# %% Surface gravity and drop experiments   [compendium: grav-g]
def surface_gravity(M, R, G=G):
    """Gravitational acceleration at the surface (or at distance R from the centre).

    Formula: g = G*M / R^2
    M  mass of the planet (kg)
    R  radius of the planet, or distance from its centre (m)
    Returns g (m/s^2).
    Example: surface_gravity(M_earth, R_earth)   # -> 9.82 m/s^2
    """
    g_planet = G * M / R**2
    return g_planet


def g_from_drop(h, t):
    """Surface gravity measured by dropping a stone from rest.

    Formula: h = 1/2 g t^2  =>  g = 2h / t^2
    h  drop height (m)
    t  fall time (s)
    Returns g (m/s^2).
    Example: g_from_drop(1.80, 0.87)   # -> 4.756 m/s^2
    """
    g_planet = 2 * h / t**2
    return g_planet


def planet_radius_from_g(M, g_planet, G=G):
    """Radius of a planet when its mass and surface gravity are known.

    Formula: g = G*M/R^2  =>  R = sqrt(G*M / g)
    M         planet mass (kg)
    g_planet  surface gravity on the planet (m/s^2)
    Returns R (m).
    Example: planet_radius_from_g(1.07e24, 4.756)   # -> 3.87e6 m
    """
    R_planet = np.sqrt(G * M / g_planet)
    return R_planet


def planet_radius_from_drop(M, h, t, G=G):
    """Radius of a planet from a drop experiment (Exam May 2017, Q3).

    Formula: g = 2h/t^2 and R = sqrt(G*M/g) = sqrt(G*M*t^2 / (2h))
    M  planet mass (kg)
    h  drop height (m)
    t  fall time (s)
    Returns R (m).
    Example: planet_radius_from_drop(1.07e24, 1.80, 0.87)   # -> 3.87e6 m
    """
    g_planet = g_from_drop(h, t)                  # step 1: free fall gives g
    R_planet = planet_radius_from_g(M, g_planet, G)   # step 2: g = GM/R^2
    return R_planet


def planet_mass_from_g(g_planet, R, G=G):
    """Mass of a planet when its surface gravity and radius are known.

    Formula: M = g*R^2 / G
    g_planet  surface gravity (m/s^2)
    R         radius (m)
    Returns M (kg).
    Example: planet_mass_from_g(9.82, R_earth)   # -> 5.97e24 kg
    """
    M = g_planet * R**2 / G
    return M


# %% Gravitational potential energy   [compendium: grav-potential]
def gravitational_potential_energy_exact(M, m, r, G=G):
    """Exact gravitational potential energy (zero at infinite distance).

    Formula: U = -G*M*m / r
    M, m  the two masses (kg)
    r     distance between the centres (m)
    Returns U (J), always negative.
    Example: gravitational_potential_energy_exact(M_earth, 1000, R_earth)   # -> -6.26e10 J
    """
    U = -G * M * m / r
    return U


def delta_U_lift_exact(M, m, R, h, G=G):
    """Exact change in potential energy when lifting m from the surface to height h.

    Formula: dU = G*M*m*(1/R - 1/(R+h))   (= m g h / (1 + h/R))
    M  planet mass (kg)
    m  lifted mass (kg)
    R  planet radius (m)
    h  height above the surface (m)
    Returns dU (J). Compare with m*g*h, which is only good if h << R.
    Example: delta_U_lift_exact(M_earth, 1000, R_earth, 400e3)   # -> 3.69e9 J
    """
    dU = G * M * m * (1 / R - 1 / (R + h))
    return dU


# %% Energy conservation and escape speed   [compendium: grav-energy]
def speed_at_distance(M, r1, v1, r2, G=G):
    """Speed at distance r2 when the speed at r1 is v1 (only gravity does work).

    Formula: 1/2 v1^2 - G*M/r1 = 1/2 v2^2 - G*M/r2   (the small mass cancels)
    M   mass of the planet (kg)
    r1  start distance from the centre (m)
    v1  start speed (m/s)
    r2  end distance from the centre (m)
    Returns v2 (m/s). Gives nan if the object can not reach r2.
    Example: speed_at_distance(M_earth, R_earth + 1000e3, 0, R_earth)   # -> 4.11e3 m/s
    """
    v2_squared = v1**2 + 2 * G * M * (1 / r2 - 1 / r1)
    if v2_squared < 0:
        print('The object never reaches r2 (not enough energy)')
        return np.nan
    v2 = np.sqrt(v2_squared)
    return v2


def max_distance_from_launch(M, R, v0, G=G):
    """Largest distance from the centre reached by an object launched straight up from R with v0.

    Formula: 1/2 v0^2 - G*M/R = -G*M/r_max  =>  r_max = 1 / (1/R - v0^2/(2GM))
    M   planet mass (kg)
    R   launch distance from the centre (usually the planet radius) (m)
    v0  launch speed (m/s)
    Returns r_max (m); inf if v0 >= escape speed. Height above surface = r_max - R.
    Example: max_distance_from_launch(M_earth, R_earth, 5000)   # -> 7.97e6 m (1.60e6 m above the surface)
    """
    inv_r = 1 / R - v0**2 / (2 * G * M)
    if inv_r <= 0:
        return np.inf      # it escapes
    r_max = 1 / inv_r
    return r_max


def escape_speed(M, R, G=G):
    """Escape speed: the smallest launch speed that reaches infinity.

    Formula: 1/2 v^2 - G*M/R = 0  =>  v_esc = sqrt(2*G*M/R)
    M  mass of the planet / star (kg)
    R  start distance from its centre (m)
    Returns v_esc (m/s). It is sqrt(2) times the circular orbit speed at R.
    Example: escape_speed(M_earth, R_earth)   # -> 1.12e4 m/s
    """
    v_esc = np.sqrt(2 * G * M / R)
    return v_esc


def gravity_energy_symbolic():
    """Energy conservation with the exact U = -GMm/r, solved with sympy (edit the equation!).

    Formula: 1/2 m v1^2 - G M m / r1 = 1/2 m v2^2 - G M m / r2, solved for v2
    Prints the equation and the solution; returns the sympy solution list.
    Example: gravity_energy_symbolic()   # -> [sqrt(2*G*M*r1 - 2*G*M*r2 + r1*r2*v1**2)/(sqrt(r1)*sqrt(r2))]
    """
    G_, M, m, v1, v2, r1, r2 = sp.symbols('G M m v1 v2 r1 r2', positive=True)
    eq = sp.Eq(sp.Rational(1, 2) * m * v1**2 - G_ * M * m / r1,
               sp.Rational(1, 2) * m * v2**2 - G_ * M * m / r2)
    print('Equation:')
    print(eq)
    sol = sp.solve(eq, v2)
    print('Solution v2 =', sol)
    return sol


# %% Circular orbits   [compendium: grav-orbit]
def orbit_speed(M, r, G=G):
    """Speed in a circular orbit (gravity is the centripetal force).

    Formula: m v^2 / r = G M m / r^2  =>  v = sqrt(G*M/r)
    M  mass of the central body (kg)
    r  orbit radius from the CENTRE, r = R + h (m)
    Returns v (m/s).
    Example: orbit_speed(M_earth, R_earth + 400e3)   # -> 7.67e3 m/s
    """
    v = np.sqrt(G * M / r)
    return v


def orbit_period(M, r, G=G):
    """Period of a circular orbit (also Kepler's 3rd law with r = a).

    Formula: T = 2*pi*r / v = 2*pi*sqrt(r^3 / (G*M))
    M  mass of the central body (kg)
    r  orbit radius (or semi-major axis a) from the centre (m)
    Returns T (s).
    Example: orbit_period(M_earth, R_earth + 400e3)   # -> 5.55e3 s
    """
    T = 2 * np.pi * np.sqrt(r**3 / (G * M))
    return T


def orbit_radius_from_period(M, T, G=G):
    """Radius of a circular orbit (or semi-major axis) from the period.

    Formula: T^2 = 4 pi^2 r^3 / (G M)  =>  r = (G*M*T^2 / (4*pi^2))^(1/3)
    M  mass of the central body (kg)
    T  period (s)  -- convert days: T = days * 86400
    Returns r (m).
    Example: orbit_radius_from_period(2.43e29, 1039 * 86400)   # -> 1.49e11 m
    """
    r = (G * M * T**2 / (4 * np.pi**2))**(1 / 3)
    return r


def central_mass_from_orbit(r, T, G=G):
    """Mass of the central body from the radius and period of an orbit.

    Formula: M = 4 pi^2 r^3 / (G T^2)
    r  orbit radius (m)
    T  period (s)
    Returns M (kg).
    Example: central_mass_from_orbit(AU, 365.25 * 86400)   # -> 2.0e30 kg (the Sun)
    """
    M = 4 * np.pi**2 * r**3 / (G * T**2)
    return M


def geostationary_orbit(M=M_earth, R=R_earth, T=86164, G=G):
    """Geostationary orbit: period = one rotation of the planet (sidereal day 86164 s).

    Formula: r = (G*M*T^2 / (4 pi^2))^(1/3), h = r - R, v = 2 pi r / T
    M  planet mass (kg), R planet radius (m), T rotation period (s; use 86400 for a 24 h day)
    Returns (r, h, v): radius from centre (m), height above surface (m), speed (m/s).
    Example: geostationary_orbit()   # -> (4.22e7 m, 3.58e7 m, 3.07e3 m/s)
    """
    r = orbit_radius_from_period(M, T, G)
    h = r - R
    v = 2 * np.pi * r / T
    return r, h, v


def orbit_energy(M, m, r, G=G):
    """Kinetic, potential and total energy of a satellite in a circular orbit.

    Formula: K = G M m / (2r), U = -G M m / r, E = K + U = -G M m / (2r)
    M  central mass (kg), m satellite mass (kg), r orbit radius (m)
    Returns (K, U, E) in J.
    Example: orbit_energy(M_earth, 1000, R_earth + 400e3)   # -> (2.94e10, -5.89e10, -2.94e10) J
    """
    K = G * M * m / (2 * r)
    U = -G * M * m / r
    E = K + U
    return K, U, E


# %% Kepler's laws   [compendium: grav-kepler]
def kepler_third_law_period(a, M, G=G):
    """Kepler's 3rd law: period of an elliptic orbit with semi-major axis a.

    Formula: T^2 = 4 pi^2 a^3 / (G M)
    a  semi-major axis (m)  (= r for a circle; for an ellipse a = (r_min + r_max)/2)
    M  mass of the central body (kg)
    Returns T (s).
    Example: kepler_third_law_period(AU, M_sun) / 86400   # -> 366.6 days (AU rounded to 1.50e11 m)
    """
    T = np.sqrt(4 * np.pi**2 * a**3 / (G * M))
    return T


def kepler_speed_ratio(r_near, r_far):
    """Kepler's 2nd law (angular momentum m v r is constant at the near and far points).

    Formula: v_near * r_near = v_far * r_far  =>  v_near / v_far = r_far / r_near
    r_near  distance at the closest point (m)
    r_far   distance at the farthest point (m)
    Returns v_near / v_far (the satellite is fastest closest to the planet).
    Example: kepler_speed_ratio(1.47e11, 1.52e11)   # -> 1.034
    """
    return r_far / r_near


# %% Black holes   [compendium: grav-einstein]
def schwarzschild_radius(M, G=G, c=c):
    """Schwarzschild radius of a black hole (escape speed = c).

    Formula: R_S = 2*G*M / c^2
    M  mass (kg)
    Returns R_S (m).
    Example: schwarzschild_radius(M_sun)   # -> 2.95e3 m
    """
    R_S = 2 * G * M / c**2
    return R_S


# %% Coming in from far away; between two planets   [compendium: grav-energy, grav-kepler2, grav-escape]
def flyby_speeds(M, b, r):
    """Body coming from far away on a straight line a distance b from the centre, reaching distance r
    where its velocity is tangential (e.g. it just grazes the surface).

    Formula: angular momentum: v1 b = v2 r;  energy (U = 0 far away): v1^2/2 = v2^2/2 - G M/r
             =>  v1^2 = 2 G M r / (b^2 - r^2),   v2 = v1 b / r
    M central mass (kg), b distance of the far-away path from the centre (m), r closest distance (m)
    Returns (v1 far away, v2 at r) (m/s).
    Example: flyby_speeds(M_earth, 3 * R_earth, R_earth)   # -> (3.95e3 m/s, 1.19e4 m/s)
    """
    v1 = np.sqrt(2 * G * M * r / (b**2 - r**2))
    return v1, v1 * b / r


def escape_speed_between_planets(M1, r1, M2, r2):
    """Escape speed from a point at distance r1 from planet 1 and r2 from planet 2 (both pull on it).

    Formula: (1/2) v^2 - G M1/r1 - G M2/r2 = 0  =>  v_e = sqrt(2 G (M1/r1 + M2/r2))
    M1, M2 masses (kg), r1, r2 distances from their centres (m)
    Returns v_e (m/s).
    Example: escape_speed_between_planets(M_earth, 3.0e8, M_moon, 0.844e8)   # -> 1.67e3 m/s
    """
    return np.sqrt(2 * G * (M1 / r1 + M2 / r2))


def zero_gravity_point(M1, M2, d):
    """Point on the line between two bodies where their gravity cancels.

    Formula: G M1/x^2 = G M2/(d - x)^2  =>  x = d / (1 + sqrt(M2/M1))   (from body 1)
    M1, M2 masses (kg), d distance between the centres (m)
    Returns x from body 1 (m).
    Example: zero_gravity_point(M_earth, M_moon, 3.84e8)   # -> 3.46e8 m
    """
    return d / (1 + np.sqrt(M2 / M1))


if __name__ == "__main__":
    print('--- Lecture 6 (fall): g on the Earth ---')
    print(f'g = {surface_gravity(M_earth, R_earth):.2f} m/s^2   (compendium: 9.81 with G = 6.67e-11; course uses 9.82)')

    print('\n--- Exam May 2017, Q3: radius of an unknown planet from a drop ---')
    g_p = g_from_drop(1.80, 0.87)
    R_p = planet_radius_from_drop(1.07e24, 1.80, 0.87)
    print(f'g_planet = {g_p:.3f} m/s^2,  R = {R_p:.3e} m   (compendium answer: 3.87e6 m, option B)')

    print('\n--- Lifting 1000 kg to 400 km: exact dU vs mgh ---')
    dU = delta_U_lift_exact(M_earth, 1000, R_earth, 400e3)
    print(f'exact dU = {dU:.3e} J,  mgh = {1000 * 9.81 * 400e3:.3e} J   (compendium: 3.69e9 J and 3.93e9 J)')

    print('\n--- Lecture 6: escape speeds ---')
    print(f'Earth: {escape_speed(M_earth, R_earth):.3e} m/s   (compendium: 1.12e4 m/s)')
    print(f'Sun from Earth orbit: {escape_speed(M_sun, AU):.3e} m/s   (compendium: 4.21e4 m/s)')
    print(f'Moon: {escape_speed(M_moon, R_moon):.3e} m/s   (compendium: 2.38e3 m/s)')

    print('\n--- Lecture 6: chalk thrown into orbit, and the ISS ---')
    v_chalk = orbit_speed(M_earth, R_earth + 2)
    print(f'chalk: v = {v_chalk:.3e} m/s, T = {orbit_period(M_earth, R_earth + 2) / 60:.0f} min   (compendium: 7.91e3 m/s, 84 min)')
    r_iss = R_earth + 400e3
    print(f'ISS: v = {orbit_speed(M_earth, r_iss):.3e} m/s, T = {orbit_period(M_earth, r_iss):.3e} s   (compendium: 7.67e3 m/s, 5.55e3 s)')

    print('\n--- Training exam December 2024, Q10: orbit radius from the period ---')
    r_planet = orbit_radius_from_period(2.43e29, 1039 * 86400)
    print(f'r = {r_planet:.3e} m = {r_planet / 1e9:.0f}e6 km   (compendium answer: 1.49e11 m = 149e6 km, option H)')

    print('\n--- Geostationary orbit ---')
    r_geo, h_geo, v_geo = geostationary_orbit()
    print(f'r = {r_geo:.3e} m, height = {h_geo:.3e} m, v = {v_geo:.3e} m/s')

    print('\n--- Schwarzschild radius of the Sun and the Earth ---')
    print(f'Sun: {schwarzschild_radius(M_sun):.3e} m (compendium 2.95e3 m), Earth: {schwarzschild_radius(M_earth) * 1000:.1f} mm (compendium 8.9 mm)')

    print('\n--- Symbolic energy conservation ---')
    gravity_energy_symbolic()

    print('\n--- Problems in Gravitation: ISS at h = 427.63 km ---')
    r_iss = R_earth + 427.63e3
    v_iss = np.sqrt(G * M_earth / r_iss)
    print(f'v = {v_iss:.0f} m/s, T = {2 * np.pi * r_iss / v_iss / 60:.1f} min   (web page: 7.65 km/s, 93 min)')

    print('\n--- Problems in Gravitation: straight path 3R above the centre, hits the Earth tangentially ---')
    v1, v2 = flyby_speeds(M_earth, 3 * R_earth, R_earth)
    print(f'v1 = sqrt(GM/(4R)) = {v1:.0f} m/s, v2 = 3 v1 = {v2:.0f} m/s')

    print('\n--- Problems in Gravitation: escape speed from between two planets (e.g. Earth and Moon) ---')
    x0 = zero_gravity_point(M_earth, M_moon, 3.84e8)
    print(f'gravity cancels {x0:.3e} m from the Earth; v_e there = '
          f'{escape_speed_between_planets(M_earth, x0, M_moon, 3.84e8 - x0):.0f} m/s')
