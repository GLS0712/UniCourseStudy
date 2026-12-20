"""
Induction, generators and motors (compendium chapter 30-induct, fall lectures 11, 12 and 13).

Covers:
  - coil with a material core: B = (1 + chi) mu_0 n I
  - emf as work per charge, magnetic flux Phi = B A cos(theta)
  - Faraday's law emf = -N dPhi/dt: average (Delta Phi / Delta t), numeric from data arrays
    (np.gradient), symbolic with sympy; induced current I = emf / R
  - Lenz's law: direction of the induced current (helper that returns the words)
  - reconstructing B(t) from a measured induced current (integration)
  - motional emf B l v: current, braking force and power on a sliding rod; rotating rod
  - generator emf N B A omega sin(omega t)
  - net force on a current loop in a non-uniform field
  - induced electric field E = emf / (2 pi r), magnetic energy density, speed of EM waves

Sign convention used for directions: the page is the x-y plane, +z (positive B) is OUT of the page,
and we look at the loop from the front. A COUNTER-CLOCKWISE current makes a field OUT of the page.
"""
from constants import *
import numpy as np
import sympy as sp


# %% Coil with a material core   [compendium: induct-materials]
def B_coil_with_core(N, L, I, chi):
    """Field inside a long coil filled with a material of susceptibility chi.

    Formula: B = (1 + chi) mu_0 (N/L) I = mu n I,  mu = (1 + chi) mu_0
    N turns, L length (m), I current (A)
    chi  susceptibility: para > 0 small, dia < 0 small, ferro >> 0 (thousands), vacuum 0
    Returns B (T).
    Example: B_coil_with_core(800, 0.40, 1.5, 2.2e-5)   # -> 3.77e-3 T (aluminium core: no visible change)
    """
    n = N / L
    B = (1 + chi) * mu_0 * n * I
    return B


# %% Emf and magnetic flux   [compendium: induct-emf, induct-flux]
def emf_from_work(W, q):
    """Electromotive force = work per charge done by the source.

    Formula: emf = W / q
    W work (J), q charge (C)
    Returns emf (V).
    Example: emf_from_work(18, 1.5)   # -> 12.0 V
    """
    return W / q


def magnetic_flux(B, A, theta_deg=0):
    """Magnetic flux through a flat area in a uniform field.

    Formula: Phi = B A cos(theta)
    B          field (T)
    A          area (m^2)
    theta_deg  angle between B and the NORMAL of the area (0 = field straight through)
    Returns Phi (Wb = T m^2).
    Example: magnetic_flux(0.30, 5.0e-4)   # -> 1.5e-4 Wb
    """
    Phi = B * A * np.cos(np.radians(theta_deg))
    return Phi


# %% Faraday's law   [compendium: induct-faraday]
def faraday_emf_average(N, dPhi, dt):
    """Average induced emf when the flux changes steadily by dPhi in the time dt.

    Formula: emf = -N dPhi / dt   (use abs() for the size)
    N     turns
    dPhi  change of flux per turn, Phi_end - Phi_start (Wb)
    dt    time (s)
    Returns emf (V) with Faraday's minus sign.
    Example: faraday_emf_average(200, 0.30 * 5.0e-4, 0.12)   # -> -0.25 V
    """
    return -N * dPhi / dt


def emf_changing_B(N, A, dB_dt, theta_deg=0):
    """Size of the emf in a coil with constant area in a field changing at the rate dB/dt.

    Formula: |emf| = N A |dB/dt| cos(theta)
    N turns, A area (m^2), dB_dt rate of change of B (T/s), theta_deg angle B-normal
    Returns |emf| (V).
    Example: emf_changing_B(200, 0.25**2, -0.040)   # -> 0.50 V
    """
    return N * A * abs(dB_dt) * abs(np.cos(np.radians(theta_deg)))


def emf_changing_area(N, B, dA_dt, theta_deg=0):
    """Size of the emf when the area of the loop changes at the rate dA/dt in a constant field.

    Formula: |emf| = N B |dA/dt| cos(theta)
    N turns, B field (T), dA_dt rate of change of area (m^2/s), theta_deg angle B-normal
    Returns |emf| (V).
    Example: emf_changing_area(1, 0.60, 0.25 * 4.0)   # -> 0.60 V (= B l v)
    """
    return N * B * abs(dA_dt) * abs(np.cos(np.radians(theta_deg)))


def faraday_emf_numeric(t, Phi, N=1):
    """Induced emf from arrays of flux values (measured or computed), Faraday's law.

    Formula: emf = -N dPhi/dt   (derivative with np.gradient)
    t    array of times (s)
    Phi  array of flux per turn at those times (Wb)
    N    turns
    Returns array of emf (V).
    Example: faraday_emf_numeric(np.array([0, 0.06, 0.12]), np.array([0, 7.5e-5, 1.5e-4]), N=200)   # -> [-0.25, -0.25, -0.25] V
    """
    t = np.array(t, dtype=float)
    Phi = np.array(Phi, dtype=float)
    emf = -N * np.gradient(Phi, t)
    return emf


def faraday_emf_symbolic(Phi_expr, N=1, var='t'):
    """Induced emf from a flux formula Phi(t), with sympy (edit the formula for a new problem).

    Formula: emf(t) = -N dPhi/dt
    Phi_expr  flux as a string or sympy expression, e.g. '1.5*pi*0.5**2*exp(-5*t)'
    N         turns
    var       time variable name
    Returns the sympy expression for emf(t) (use .subs(t, value) for numbers) and prints it.
    Example: faraday_emf_symbolic('1.5*pi*0.5**2*exp(-5*t)')   # -> 1.875*pi*exp(-5*t)  (= 5.89 V at t = 0)
    """
    t = sp.Symbol(var)
    Phi = sp.sympify(Phi_expr, locals={var: t})
    emf = sp.simplify(-N * sp.diff(Phi, t))
    print('Phi(t) =', Phi)
    print('emf(t) = -N dPhi/dt =', emf)
    return emf


def induced_current(emf, R):
    """Induced current in a loop with resistance R (Ohm's law).

    Formula: I = emf / R
    emf (V), R (Ohm)
    Returns I (A).
    Example: induced_current(0.50, 5.0)   # -> 0.10 A
    """
    return emf / R


# %% Lenz's law   [compendium: induct-lenz]
def lenz_current_direction(dB_out_dt):
    """Direction of the induced current from Lenz's law, seen from the front of the page.

    Convention: B positive OUT of the page; the loop lies in the page.
    Rule: the induced field opposes the CHANGE. If B_out grows (dB_out/dt > 0) the induced field
    points in -> clockwise. If B_out falls (dB_out/dt < 0) the induced field points out ->
    counter-clockwise. Only the sign of dB/dt matters, not the sign of B itself.
    Formula: I = -(A/R) dB_out/dt   (positive I = counter-clockwise)
    dB_out_dt  rate of change of the out-of-page field component (T/s), e.g. from np.gradient
               (for a field into the page that grows, dB_out/dt is NEGATIVE)
    Returns 'clockwise', 'counter-clockwise' or 'no current'.
    Example: lenz_current_direction(-0.040)   # -> 'counter-clockwise'
    """
    if dB_out_dt > 0:
        return 'clockwise'
    if dB_out_dt < 0:
        return 'counter-clockwise'
    return 'no current'


def lenz_direction_words(field='into', change='growing'):
    """Lenz's law table from lecture 12 in words.

    Formula: induced field opposes the change of flux; counter-clockwise <-> field out of the page
    field   'into' or 'out' (of the page): direction of the outside field
    change  'growing' or 'shrinking': what happens to the SIZE of the flux
    Returns a sentence with the induced field and current direction.
    Example: lenz_direction_words('into', 'growing')   # -> 'induced field out of the page -> counter-clockwise current'
    """
    out = (field == 'out')
    growing = (change == 'growing')
    induced_out = (not out) if growing else out     # oppose growth, support shrinking
    if induced_out:
        return 'induced field out of the page -> counter-clockwise current'
    return 'induced field into the page -> clockwise current'


def B_from_induced_current(t, I, A, R, B0=0.0):
    """Reconstruct the field B_out(t) from a measured induced current I(t) (Exam June 2025, Q24).

    Formula: I = -(A/R) dB_out/dt  =>  B_out(t) = B0 - (R/A) * integral_0^t I dt'
             (I positive = counter-clockwise, B_out positive = out of the page)
    t   array of times (s)
    I   array of induced current (A)
    A   loop area (m^2), R loop resistance (Ohm), B0 field at t[0] (T)
    Returns array B_out(t) (T).
    Example: B_from_induced_current(np.array([0, 1, 2]), np.array([1.0, 1.0, 1.0]), 1.0, 1.0)[-1]   # -> -2.0 T (into the page)
    """
    from scipy.integrate import cumulative_trapezoid
    charge = cumulative_trapezoid(I, t, initial=0)   # running area under I(t)
    B_out = B0 - R / A * charge
    return B_out


# %% Motional emf: changing the area   [compendium: induct-motional]
def motional_emf(B, l, v):
    """Emf of a rod with length l moving with speed v perpendicular to B.

    Formula: emf = B l v
    B field (T), l rod length / rail spacing (m), v speed (m/s)
    Returns emf (V).
    Example: motional_emf(0.60, 0.25, 4.0)   # -> 0.60 V
    """
    return B * l * v


def sliding_rod(B, l, v, R):
    """Everything about a rod sliding on rails in a field (closed circuit with resistance R).

    Formula: emf = B l v,  I = emf / R,  F_brake = I l B = B^2 l^2 v / R,
             P_push = F v = P_heat = I^2 R
    B field (T), l rail spacing (m), v speed (m/s), R circuit resistance (Ohm)
    Returns dict with emf (V), I (A), F (N), P (W).
    Example: sliding_rod(0.60, 0.25, 4.0, 3.0)   # -> {'emf': 0.60, 'I': 0.20, 'F': 0.030, 'P': 0.12}
    """
    emf = B * l * v
    I = emf / R
    F = I * l * B              # braking force (Lenz): you must push with this to keep v constant
    P = F * v                  # mechanical power = I^2 R heat
    return {'emf': emf, 'I': I, 'F': F, 'P': P}


def rotating_rod_emf(B, r, omega, R=None):
    """Emf of a rod of length r rotating about one end in a field perpendicular to the rotation plane.

    Formula: emf = 1/2 B r^2 omega   (swept area 1/2 r^2 theta);  with resistance R:
             I = emf/R and P = B^2 r^4 omega^2 / (4 R)
    B field (T), r rod length (m), omega angular velocity (rad/s), R resistance (Ohm) or None
    Returns emf (V), or (emf, I, P) if R is given.
    Example: rotating_rod_emf(0.50, 1.0, 10.0)   # -> 2.5 V
    """
    emf = 0.5 * B * r**2 * omega
    if R is None:
        return emf
    I = emf / R
    P = emf**2 / R
    return emf, I, P


# %% Generator: changing the angle   [compendium: induct-generator, induct-motors]
def generator_emf(N, B, A, omega, t):
    """Instantaneous emf of a generator coil rotating with angular velocity omega.

    Formula: N Phi = N B A cos(omega t)  =>  emf = N B A omega sin(omega t)
    N turns, B field (T), A coil area (m^2), omega (rad/s) (= 2 pi f), t time (s) (number or array)
    Returns emf (V).
    Example: generator_emf(100, 0.15, 0.020, 2 * np.pi * 50, 0.005)   # -> 94.2 V (a quarter turn: max)
    """
    return N * B * A * omega * np.sin(omega * t)


def generator_emf_max(N, B, A, f=None, omega=None):
    """Peak emf of a generator.

    Formula: emf_max = N B A omega,  omega = 2 pi f   (don't use f directly!)
    N turns, B field (T), A area (m^2), give f (rev/s = Hz) or omega (rad/s)
    Returns emf_max (V).
    Example: generator_emf_max(100, 0.15, 0.020, f=50)   # -> 94.2 V
    """
    if omega is None:
        omega = 2 * np.pi * f
    return N * B * A * omega


# %% Forces on loops in non-uniform fields
def force_on_loop_nonuniform_B(I, L, B_top, B_bottom):
    """Net vertical magnetic force on a rectangular loop with horizontal sides of length L.

    Formula: F_net = I L (B_top - B_bottom)   (counter-clockwise I, B out of the page:
             top side pushed up, bottom side pushed down; vertical sides cancel)
    I current (A, positive = counter-clockwise), L horizontal side length (m),
    B_top, B_bottom out-of-page field at the top and bottom sides (T)
    Returns F (N), positive = up. (Exam June 2025, Q25: B grows upwards -> force up, a < g.)
    Example: force_on_loop_nonuniform_B(2.0, 0.10, 0.50, 0.30)   # -> 0.040 N (up)
    """
    return I * L * (B_top - B_bottom)


# %% Induced electric field, energy and EM waves   [compendium: induct-maxwell]
def induced_electric_field(emf, r):
    """Size of the induced (non-conservative) electric field on a circle of radius r.

    Formula: E * 2 pi r = |emf| = |dPhi/dt|  =>  E = |emf| / (2 pi r)
    emf (V), r radius of the circle (m)
    Returns E (V/m).
    Example: induced_electric_field(5.9, 0.50)   # -> 1.88 V/m
    """
    return abs(emf) / (2 * np.pi * r)


def magnetic_energy_density(B):
    """Energy per volume stored in a magnetic field (standard result, not on the course slides).

    Formula: u_B = B^2 / (2 mu_0)
    B field (T)
    Returns u_B (J/m^3). Energy in a solenoid: u_B * volume.
    Example: magnetic_energy_density(1.0)   # -> 3.98e5 J/m^3
    """
    return B**2 / (2 * mu_0)


def speed_of_em_waves(epsilon=epsilon_0, mu=mu_0):
    """Speed of electromagnetic waves (light) from Maxwell's equations.

    Formula: c = 1 / sqrt(epsilon_0 mu_0)
    epsilon, mu  permittivity and permeability (default vacuum)
    Returns c (m/s).
    Example: speed_of_em_waves()   # -> 3.00e8 m/s
    """
    return 1 / np.sqrt(epsilon * mu)


# %% Generator with a load, loops inside loops, the bicycle light (EM exercises weeks 5-6)   [compendium: induct-generator, induct-faraday-law, magfield-loop]
def generator_with_load(N, B, A, omega, R):
    """Generator coil turning at omega, connected to a resistance R (self-induction neglected).

    Formula: emf = N B A omega sin(omega t),  I = emf / R
             braking torque tau = N I A B sin(omega t) = (N B A)^2 omega sin^2(omega t) / R
             average power P = emf_max^2 / (2 R)  (= average tau * omega)
    N turns, B field (T), A coil area (m^2), omega (rad/s), R resistance (Ohm)
    Returns dict: emf_max, I_max, tau_max, P_avg.
    Example: generator_with_load(100, 0.15, 0.020, 2 * np.pi * 50, 10.0)['P_avg']   # -> 444 W
    """
    emf_max = N * B * A * omega
    I_max = emf_max / R
    return {'emf_max': emf_max, 'I_max': I_max, 'tau_max': N * I_max * A * B, 'P_avg': emf_max**2 / (2 * R)}


def small_loop_in_big_loop(R_big, I0, r_small, omega, R0):
    """Small loop (radius r) at the centre of a big loop (radius R) with an AC current I0 cos(omega t).

    Formula: B = mu_0 I / (2 R) at the centre (the same over the small loop);  Phi = pi r^2 B
             emf = -dPhi/dt = pi r^2 mu_0 I0 omega sin(omega t) / (2 R);  I = emf / R0
             mutual inductance M = mu_0 pi r^2 / (2 R);  field of the induced current B_ind = mu_0 I / (2 r)
    R_big, r_small radii (m), I0 current amplitude (A), omega (rad/s), R0 small loop resistance (Ohm)
    Returns dict: B_centre, emf_max, I_max, B_induced, M.
    Example: small_loop_in_big_loop(1.0, 10.0, 0.01, 2 * np.pi * 50, 0.1)['emf_max']   # -> 6.20e-7 V
    """
    B = mu_0 * I0 / (2 * R_big)
    emf_max = np.pi * r_small**2 * B * omega
    I_max = emf_max / R0
    return {'B_centre': B, 'emf_max': emf_max, 'I_max': I_max, 'B_induced': mu_0 * I_max / (2 * r_small),
            'M': mu_0 * np.pi * r_small**2 / (2 * R_big)}


def flip_work_small_loop(I_small, a, I_big, b):
    """Work to turn a small loop (radius a, current I_small) 180 deg at the centre of a big loop (radius b).

    Formula: B = mu_0 I_big / (2 b);  mu = I_small pi a^2;  W = 2 mu B (from aligned to opposite)
    Returns W (J) (negative if the loop starts opposite to the field).
    Example: flip_work_small_loop(2.00, 0.0100, 5.00, 2.00)   # -> 1.97e-9 J
    """
    return 2 * I_small * np.pi * a**2 * mu_0 * I_big / (2 * b)


def magnet_axis_field(M, h, d_M, z):
    """Field on the axis of a cylindrical magnet (modelled as one current loop), z from its surface.

    Formula: B(z) = mu_0 M h d_M^2 / (8 ((d_M/2)^2 + (h/2 + z)^2)^(3/2))
    M magnetisation (A/m), h magnet height (m), d_M magnet diameter (m), z distance (m)
    Returns B (T).
    Example: magnet_axis_field(1000e3, 0.005, 0.010, 0.0025)   # -> 0.222 T
    """
    return mu_0 * M * h * d_M**2 / (8 * ((d_M / 2)**2 + (h / 2 + z)**2)**1.5)


def bike_light(N, d_S, B, v, d_M, V_need, I_need, rho=1.68e-8):
    """Magnet passing a coil (bicycle light): emf, and the thinnest copper wire that still lights the diodes.

    Formula: B grows from 0 to B in dt = d_M / v:  emf = N (pi d_S^2/4) B / dt
             wire: R_max = (emf - V_need) / I_need,  length L = N pi d_S,  d = sqrt(4 rho L / (pi R_max))
    N turns, d_S coil diameter (m), B field at the coil (T), v speed (m/s), d_M magnet diameter (m)
    V_need, I_need voltage and current the lamps need (V, A), rho wire resistivity (Ohm m)
    Returns dict: emf, R_max, L_wire, d_wire.
    Example: bike_light(1000, 0.01, 0.222, 5.0, 0.01, 5.0, 0.020)['emf']   # -> 8.72 V
    """
    emf = N * np.pi * d_S**2 / 4 * B / (d_M / v)
    R_max = (emf - V_need) / I_need
    L_wire = N * np.pi * d_S
    d_wire = np.sqrt(4 * rho * L_wire / (np.pi * R_max)) if R_max > 0 else float('nan')
    return {'emf': emf, 'R_max': R_max, 'L_wire': L_wire, 'd_wire': d_wire}


if __name__ == "__main__":
    print('--- Aluminium core in an 800-turn solenoid (0.40 m, 1.5 A) ---')
    print(f'B = {B_coil_with_core(800, 0.40, 1.5, 0.0) * 1e3:.4f} mT empty, '
          f'{B_coil_with_core(800, 0.40, 1.5, 2.2e-5) * 1e3:.4f} mT with Al   (compendium: 3.77 mT both)')

    print('\n--- Lecture 11: emf of a battery that does 18 J on 1.5 C ---')
    print(f'emf = {emf_from_work(18, 1.5):.0f} V   (compendium: 12 V)')

    print('\n--- Lecture 11: 200-turn coil, 5.0 cm^2, B from 0 to 0.30 T in 0.12 s ---')
    print(f'emf = {abs(faraday_emf_average(200, magnetic_flux(0.30, 5.0e-4), 0.12)):.2f} V   (compendium: 0.25 V)')

    print('\n--- Lecture 11 (OpenStax 13.1): square coil l = 0.25 m, N = 200, R = 5.0 Ohm, dB/dt = -0.040 T/s ---')
    emf_sq = emf_changing_B(200, 0.25**2, -0.040)
    print(f'emf = {emf_sq:.2f} V, I = {induced_current(emf_sq, 5.0):.2f} A   (compendium: 0.50 V, 0.10 A)')

    print('\n--- Lecture 11 (OpenStax 13.2): B = 1.5 exp(-5t) T through a ring r = 0.50 m, R = 10 Ohm ---')
    emf_t = faraday_emf_symbolic('1.5*pi*0.50**2*exp(-5.0*t)')
    t_sym = sp.Symbol('t')
    for t_val in [0, 0.050, 1.0]:
        emf_val = float(emf_t.subs(t_sym, t_val))
        print(f't = {t_val:5.3f} s: emf = {emf_val:.3f} V, I = {emf_val / 10:.4f} A, '
              f'E_induced = {induced_electric_field(emf_val, 0.50):.3f} V/m')
    print('(compendium: 5.9, 4.6, 0.040 V; 0.59, 0.46, 0.0040 A; E = 1.9, 1.5, 0.013 V/m)')
    t_arr = np.linspace(0, 1, 1001)
    emf_num = faraday_emf_numeric(t_arr, 1.5 * np.pi * 0.5**2 * np.exp(-5 * t_arr))
    print(f'numeric check with np.gradient: emf(0.050) = {emf_num[50]:.3f} V')
    print('direction:', lenz_current_direction(-5 * 1.5 * np.exp(-5 * 0.05)), '  (compendium: counter-clockwise)')

    print('\n--- Lenz table (lecture 12) ---')
    for fld in ['into', 'out']:
        for ch in ['growing', 'shrinking']:
            print(f'B {fld:4s} the page, flux {ch:9s}: {lenz_direction_words(fld, ch)}')

    print('\n--- Exam December 2024, Q26: induced current at A (max), B (falling through 0), C (rising, B<0) ---')
    t = np.linspace(0, 6, 6001)
    B_t = np.where(t < 1, 0.0, np.sin(np.pi / 2 * (t - 1)))   # constant, max at t=2, zero at t=3, min at t=4
    dBdt = np.gradient(B_t, t)
    for label, t_pt in [('A', 2.0), ('B', 3.0), ('C', 4.5)]:
        i = np.argmin(abs(t - t_pt))
        print(f'{label}: B = {B_t[i]:+.2f}, dB/dt = {dBdt[i]:+.3f} -> {lenz_current_direction(round(dBdt[i], 3))}')
    print('(compendium answer: A zero, B counter-clockwise, C clockwise -> C, E, G)')

    print('\n--- Exam June 2025, Q24: B from the induced current (example curve) ---')
    t = np.linspace(0, 10, 2001)
    I_t = 1.0 * np.exp(-(t - 2)**2) - 0.3 * np.exp(-(t - 5)**2 / 0.5)   # big + peak, small - dip
    B_out = B_from_induced_current(t, I_t, A=1.0, R=1.0)
    i_red = np.argmin(I_t)
    print(f'at the red dot: B_out = {B_out[i_red]:.2f} (into page), dB/dt = {np.gradient(B_out, t)[i_red]:+.2f} (size decreasing)')
    print(f'at the end: B_out = {B_out[-1]:.2f} (into the page)   (compendium answer: B, E, H)')

    print('\n--- Exam June 2025, Q25: loop with counter-clockwise current, B out of page growing upwards ---')
    F_up = force_on_loop_nonuniform_B(1.0, 0.1, 0.5, 0.3)
    print(f'net magnetic force = {F_up:+.3f} N (up, so a < g); falling -> outward flux shrinks -> '
          f'{lenz_direction_words("out", "shrinking")} -> current grows   (compendium: B, D)')

    print('\n--- Lecture 12: sliding rod 0.25 m, 4.0 m/s, 0.60 T, 3.0 Ohm ---')
    rod = sliding_rod(0.60, 0.25, 4.0, 3.0)
    print(f"emf = {rod['emf']:.2f} V, I = {rod['I']:.2f} A, F = {rod['F']:.3f} N, P = {rod['P']:.2f} W "
          f"(I^2 R = {rod['I']**2 * 3.0:.2f} W)   (compendium: 0.60 V, 0.20 A, 0.030 N, 0.12 W)")

    print('\n--- Lecture 12: generator 100 turns, 0.020 m^2, 50 rev/s, 0.15 T ---')
    print(f'emf_max = {generator_emf_max(100, 0.15, 0.020, f=50):.0f} V   (compendium: 94 V)')

    print('\n--- DC motor coil: 100 turns, 2.0e-3 m^2, 0.50 A, 0.20 T ---')
    print(f'tau_max = N I A B = {100 * 0.50 * 2.0e-3 * 0.20:.3f} N m   (compendium: 0.020 N m)')

    print('\n--- Speed of light from epsilon_0 and mu_0 ---')
    print(f'c = {speed_of_em_waves():.3e} m/s   (compendium: 3.00e8 m/s)')

    print('\n--- EM week 5, exercise 3: ring a = 20.0 cm, R0 = 10.0 Ohm, B = B0 (1 - exp(-t/t0)) ---')
    A_ring = np.pi * 0.200**2
    print(f'I(t) = A B0 exp(-t/t0) / (t0 R0): I(0) = {A_ring * 0.1 / (2.00e-3 * 10.0):.3f} A, '
          f'I(t0) = {A_ring * 0.1 * np.exp(-1) / (2.00e-3 * 10.0):.3f} A')

    print('\n--- EM week 5, exercise 4: R = 1.00 m, r = 1.00 cm, I0 = 10 A at 50 Hz, R0 = 0.1 Ohm ---')
    s = small_loop_in_big_loop(1.00, 10.0, 0.0100, 2 * np.pi * 50, 0.1)
    print(f"emf_max = {s['emf_max']:.3g} V, I_max = {s['I_max']:.3g} A, B_ind = {s['B_induced']:.3g} T "
          f"(vs B = {s['B_centre']:.3g} T: tiny, so neglecting it was fine)")

    print('\n--- EM week 5, exercise 5: a = 1.00 cm (I1 = 2.00 A) at the centre of b = 2.00 m (I2 = 5.00 A) ---')
    print(f'|W| = 2 mu B = {flip_work_small_loop(2.00, 0.0100, 5.00, 2.00) * 1e9:.2f} nJ   (answer: 1.97 nJ, sign from the figure)')

    print('\n--- EM week 6, exercise 2: bicycle light, N = 1000, d = 1 cm, magnet 1 cm x 0.5 cm, M = 1000 kA/m ---')
    B_mag = magnet_axis_field(1000e3, 0.005, 0.010, 0.0025)
    bl = bike_light(1000, 0.010, B_mag, 18 / 3.6, 0.010, 2 * 2.5, 0.020)
    print(f"B = {B_mag:.3f} T, emf = {bl['emf']:.1f} V, wire at least {bl['d_wire'] * 1e3:.3f} mm thick "
          f"(R_max = {bl['R_max']:.0f} Ohm for {bl['L_wire']:.1f} m)")

    print('\n--- EM week 6, exercise 1: generator with a load, e.g. N = 100, B = 0.15 T, A = 0.020 m^2, 1500 rpm, R = 10 Ohm ---')
    gl = generator_with_load(100, 0.15, 0.020, 1500 * 2 * np.pi / 60, 10.0)
    print(f"emf_max = {gl['emf_max']:.1f} V, I_max = {gl['I_max']:.2f} A, tau_max = {gl['tau_max']:.2f} N m, P_avg = {gl['P_avg']:.0f} W")
