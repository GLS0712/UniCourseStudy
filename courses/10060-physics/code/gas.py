"""
Kinetic gas theory (compendium chapter "Kinetic gas theory", 21-gas).

Covers: the ideal gas law pV = nRT = N k_B T (solve for any variable),
the combined gas law p1V1/T1 = p2V2/T2, moles and molecules, the kinetic
model (average translational kinetic energy), molecular speeds v_rms, v_av,
v_mp, mean free path, the Maxwell-Boltzmann distribution (with plot),
the van der Waals equation, and equipartition: C_V = d/2 R, C_p, gamma,
internal energy.

ALWAYS use SI units and kelvin: Pa (1 atm = 1.013e5 Pa, some exams 101325),
m^3 (1 L = 1e-3 m^3, use L_to_m3), mol, K (use C_to_K).
"""
from constants import *
import numpy as np
import sympy as sp
import matplotlib.pyplot as plt


# %% Ideal gas law   [compendium: gas-ideal]
def ideal_gas_solve(p=None, V=None, n=None, T=None):
    """Solve pV = nRT for the ONE quantity you leave out (None).

    Formula: p V = n R T
    p  pressure (Pa)
    V  volume (m^3)
    n  amount (mol)
    T  temperature (K)
    Returns the missing quantity (SI unit).
    Example: ideal_gas_solve(p=1.35 * 101325, V=3.20e-3, n=0.0200)   # -> 2632 K
    """
    if p is None:
        return n * R * T / V
    if V is None:
        return n * R * T / p
    if n is None:
        return p * V / (R * T)
    if T is None:
        return p * V / (n * R)
    raise ValueError('Leave exactly one of p, V, n, T as None')


def ideal_gas_pressure(n, T, V):
    """Pressure of an ideal gas.

    Formula: p = n R T / V
    n  amount (mol), T temperature (K), V volume (m^3)
    Returns p (Pa).
    Example: ideal_gas_pressure(1.50, 393.15, 2.50e-3)   # -> 1.96e6 Pa
    """
    return n * R * T / V


def ideal_gas_volume(n, T, p):
    """Volume of an ideal gas.

    Formula: V = n R T / p
    n  amount (mol), T temperature (K), p pressure (Pa)
    Returns V (m^3).
    Example: ideal_gas_volume(1.0, 273.15, 1.013e5)   # -> 0.0224 m^3
    """
    return n * R * T / p


def ideal_gas_temperature(p, V, n):
    """Temperature of an ideal gas.

    Formula: T = p V / (n R)
    p  pressure (Pa), V volume (m^3), n amount (mol)
    Returns T (K).
    Example: ideal_gas_temperature(1.35 * 101325, 3.20e-3, 0.0200)   # -> 2632 K
    """
    return p * V / (n * R)


def ideal_gas_moles(p, V, T):
    """Amount of gas (mol).

    Formula: n = p V / (R T)
    p  pressure (Pa), V volume (m^3), T temperature (K)
    Returns n (mol).
    Example: ideal_gas_moles(1.00e5, 240e-6, 293.15)   # -> 0.00985 mol
    """
    return p * V / (R * T)


def ideal_gas_molecules(p, V, T):
    """Number of molecules N from pV = N k_B T.

    Formula: N = p V / (k_B T)
    p  pressure (Pa), V volume (m^3), T temperature (K)
    Returns N (number of molecules).
    Example: ideal_gas_molecules(1.013e5, 1e-3, 273.15)   # -> 2.69e22
    """
    return p * V / (k_B * T)


def combined_gas_law(p1, V1, T1, p2=None, V2=None, T2=None):
    """Fixed amount of gas between two states: p1V1/T1 = p2V2/T2. Leave the unknown as None.

    Formula: p1 V1 / T1 = p2 V2 / T2   (T in KELVIN; p and V in any consistent units)
    p1, V1, T1  state 1
    p2, V2, T2  state 2 (give two of them)
    Returns the missing state-2 quantity.
    Example: combined_gas_law(1, 50, 293, p2=1, T2=77)   # -> 13.1 (L, balloons)
    """
    const = p1 * V1 / T1            # = nR, the same in both states
    if p2 is None:
        return const * T2 / V2
    if V2 is None:
        return const * T2 / p2
    if T2 is None:
        return p2 * V2 / const
    raise ValueError('Leave exactly one of p2, V2, T2 as None')


def ideal_gas_symbolic():
    """Ideal gas law with sympy (notebook style): edit the known values for a new problem.

    Default: 0.0200 mol at 1.35 atm in 3.20 L, find T (Exam December 2024, Q12).
    Returns T (K).
    Example: ideal_gas_symbolic()   # -> 2632 K
    """
    p, V, n, T = sp.symbols('p V n T', positive=True)
    eq = sp.Eq(p * V, n * R * T)
    known = {p: 1.35 * 101325, V: 3.20e-3, n: 0.0200}
    print('Equation:', eq)
    sol = sp.solve(eq.subs(known), T)
    print('T =', sol)
    return float(sol[0])


# %% Moles, molar mass and molecules   [compendium: gas-ideal]
def moles_from_mass(m, M):
    """Amount of substance from mass and molar mass.

    Formula: n = m / M
    m  mass (kg)
    M  molar mass (kg/mol!)  e.g. N2: 0.028, O2: 0.032, He: 0.004, H2O: 0.018
    Returns n (mol).
    Example: moles_from_mass(1.0, 0.018015)   # -> 55.5 mol
    """
    return m / M


def molecules_from_moles(n):
    """Number of molecules from the amount in mol.

    Formula: N = n * N_A
    n  amount (mol)
    Returns N.
    Example: molecules_from_moles(2.0)   # -> 1.2044e24
    """
    return n * N_A


def molecule_mass(M):
    """Mass of ONE molecule from the molar mass.

    Formula: m = M / N_A
    M  molar mass (kg/mol)
    Returns m (kg).
    Example: molecule_mass(0.028)   # -> 4.65e-26 kg
    """
    return M / N_A


# %% Kinetic model: temperature and kinetic energy   [compendium: gas-kinetic]
def average_translational_KE(T):
    """Average translational kinetic energy of ONE molecule (any gas).

    Formula: K_av = 1/2 m (v^2)_av = 3/2 k_B T
    T  temperature (K)
    Returns K_av (J).
    Example: average_translational_KE(300)   # -> 6.21e-21 J
    """
    return 1.5 * k_B * T


def total_translational_KE(p=None, V=None, n=None, T=None):
    """Total translational kinetic energy of all molecules. Give (p, V) or (n, T).

    Formula: K_tot = 3/2 n R T = 3/2 p V
    p  pressure (Pa), V volume (m^3)    (or)
    n  amount (mol),  T temperature (K)
    Returns K_tot (J).
    Example: total_translational_KE(p=9.5e4, V=23)   # -> 3.28e6 J
    """
    if p is not None and V is not None:
        return 1.5 * p * V
    return 1.5 * n * R * T


def temperature_from_KE(K_av):
    """Temperature from the average translational kinetic energy per molecule.

    Formula: T = 2 K_av / (3 k_B)
    K_av  average kinetic energy of one molecule (J)
    Returns T (K).
    Example: temperature_from_KE(6.21e-21)   # -> 300 K
    """
    return 2 * K_av / (3 * k_B)


# %% Molecular speeds   [compendium: gas-speeds]
def v_rms_gas(T, m=None, M=None):
    """Root-mean-square speed. Give the molecule mass m (kg) OR the molar mass M (kg/mol).

    Formula: v_rms = sqrt(3 k_B T / m) = sqrt(3 R T / M)
    T  temperature (K)
    m  mass of one molecule (kg)   (or)
    M  molar mass (kg/mol)
    Returns v_rms (m/s).
    Example: v_rms_gas(300, m=4.65e-26)   # -> 517 m/s
    """
    if m is not None:
        return np.sqrt(3 * k_B * T / m)
    return np.sqrt(3 * R * T / M)


def v_av_gas(T, m=None, M=None):
    """Average (mean) speed. Give m (kg) or M (kg/mol).

    Formula: v_av = sqrt(8 k_B T / (pi m)) = sqrt(8 R T / (pi M))
    T  temperature (K)
    Returns v_av (m/s).
    Example: v_av_gas(300, m=4.65e-26)   # -> 476 m/s
    """
    if m is not None:
        return np.sqrt(8 * k_B * T / (np.pi * m))
    return np.sqrt(8 * R * T / (np.pi * M))


def v_mp_gas(T, m=None, M=None):
    """Most probable speed (peak of the Maxwell-Boltzmann distribution). Give m or M.

    Formula: v_mp = sqrt(2 k_B T / m) = sqrt(2 R T / M)
    T  temperature (K)
    Returns v_mp (m/s).
    Example: v_mp_gas(300, m=4.65e-26)   # -> 422 m/s
    """
    if m is not None:
        return np.sqrt(2 * k_B * T / m)
    return np.sqrt(2 * R * T / M)


def temperature_from_v_rms(v_rms, m=None, M=None):
    """Temperature from the rms speed. Give m (kg) or M (kg/mol).

    Formula: T = m v_rms^2 / (3 k_B) = M v_rms^2 / (3 R)
    v_rms  rms speed (m/s)
    Returns T (K).
    Example: temperature_from_v_rms(900, M=0.00400)   # -> 129.9 K
    """
    if m is not None:
        return m * v_rms**2 / (3 * k_B)
    return M * v_rms**2 / (3 * R)


def mean_free_path(T, p, r):
    """Mean free path: average distance a molecule moves between collisions.

    Formula: lambda = V / (4 pi sqrt(2) r^2 N) = k_B T / (4 pi sqrt(2) r^2 p)
    T  temperature (K)
    p  pressure (Pa)
    r  radius of a molecule (m)  (about 1.5e-10 m for air)
    Returns lambda (m).
    Example: mean_free_path(300, 1.013e5, 1.5e-10)   # -> 1.0e-7 m
    """
    return k_B * T / (4 * np.pi * np.sqrt(2) * r**2 * p)


def maxwell_boltzmann(v, T, m):
    """Maxwell-Boltzmann speed distribution f(v); f(v) dv = fraction with speed in [v, v+dv].

    Formula: f(v) = 4 pi (m / (2 pi k_B T))^(3/2) v^2 exp(-m v^2 / (2 k_B T))
    v  speed (m/s), can be a numpy array
    T  temperature (K)
    m  mass of one molecule (kg)
    Returns f(v) (s/m).
    Example: maxwell_boltzmann(422, 300, 4.65e-26)   # -> 0.00197 s/m
    """
    return 4 * np.pi * (m / (2 * np.pi * k_B * T))**1.5 * v**2 * np.exp(-m * v**2 / (2 * k_B * T))


def fraction_in_speed_range(v1, v2, T, m):
    """Fraction of molecules with speed between v1 and v2 (integrates f(v) numerically).

    Formula: fraction = integral from v1 to v2 of f(v) dv
    v1, v2  speed limits (m/s)
    T  temperature (K), m molecule mass (kg)
    Returns fraction (0..1).
    Example: fraction_in_speed_range(0, 517, 300, 4.65e-26)   # -> 0.608
    """
    from scipy.integrate import quad
    value, error = quad(maxwell_boltzmann, v1, v2, args=(T, m))
    return value


def fraction_in_speed_range_exact(v1, v2, T, m):
    """Fraction of molecules with speed between v1 and v2, exact (with the error function).

    Formula: with x = v / v_mp, v_mp = sqrt(2 k_B T / m):
             fraction below v = erf(x) - (2/sqrt(pi)) x exp(-x^2);  fraction = F(v2) - F(v1)
    v1, v2 speeds (m/s), T temperature (K), m molecule mass (kg)
    Returns fraction (0..1).
    Example: fraction_in_speed_range_exact(100, 150, 250, 0.032 / N_A)   # -> 0.0336
    """
    from scipy.special import erf
    v_mp = np.sqrt(2 * k_B * T / m)
    F = lambda v: erf(v / v_mp) - 2 / np.sqrt(np.pi) * v / v_mp * np.exp(-(v / v_mp)**2)
    return F(v2) - F(v1)


def fraction_in_speed_range_trapezoid(v1, v2, T, m, n=101):
    """Fraction of molecules with speed between v1 and v2 by the trapezoid rule (scipy.integrate).

    Formula: fraction = integral from v1 to v2 of f(v) dv, f = maxwell_boltzmann; n points
    Returns fraction (0..1).
    Example: fraction_in_speed_range_trapezoid(100, 150, 250, 0.032 / N_A)   # -> 0.0336
    """
    from scipy.integrate import trapezoid
    v = np.linspace(v1, v2, n)
    return trapezoid(maxwell_boltzmann(v, T, m), v)


def plot_maxwell_boltzmann(T_list, m, v_max=None):
    """Plot f(v) for several temperatures, with v_mp, v_av and v_rms marked.

    T_list  list of temperatures (K)
    m       molecule mass (kg)
    Example: plot_maxwell_boltzmann([100, 300, 600], 4.65e-26)   # -> shows the figure
    """
    if v_max is None:
        v_max = 3 * v_rms_gas(max(T_list), m=m)
    v = np.linspace(0, v_max, 500)
    plt.figure()
    for T in T_list:
        line, = plt.plot(v, maxwell_boltzmann(v, T, m), label=f'T = {T} K')
        for v_char, style in [(v_mp_gas(T, m=m), ':'), (v_av_gas(T, m=m), '--'), (v_rms_gas(T, m=m), '-.')]:
            plt.axvline(v_char, color=line.get_color(), linestyle=style, linewidth=0.8)
    plt.xlabel('v (m/s)')
    plt.ylabel('f(v) (s/m)')
    plt.title('Maxwell-Boltzmann (dotted v_mp, dashed v_av, dash-dot v_rms)')
    plt.legend()
    plt.grid()
    plt.show()


# %% Real gases: van der Waals   [compendium: gas-real]
def van_der_waals_pressure(n, V, T, a, b):
    """Pressure of a real gas from the van der Waals equation (molar form).

    Formula: (p + a n^2/V^2)(V - n b) = n R T  =>  p = n R T/(V - n b) - a n^2/V^2
    n  amount (mol), V volume (m^3), T temperature (K)
    a  attraction constant (Pa m^6/mol^2), e.g. CO2: 0.364
    b  molar volume of the molecules (m^3/mol), e.g. CO2: 4.27e-5
    Returns p (Pa).
    Example: van_der_waals_pressure(1.0, 1e-3, 300, 0.364, 4.27e-5)   # -> 2.24e6 Pa
    """
    return n * R * T / (V - n * b) - a * n**2 / V**2


# %% Equipartition and heat capacities of gases   [compendium: gas-equipartition, first-cp]
def C_V_from_dof(d):
    """Molar heat capacity at constant volume from the degrees of freedom.

    Formula: C_V = d/2 * R     (d = 3 monatomic, 5 diatomic/air, 6 polyatomic)
    d  number of degrees of freedom
    Returns C_V (J/(mol K)).
    Example: C_V_from_dof(5)   # -> 20.8 J/(mol K)
    """
    return d / 2 * R


def C_p_from_dof(d):
    """Molar heat capacity at constant pressure.

    Formula: C_p = C_V + R = (d/2 + 1) R
    d  degrees of freedom
    Returns C_p (J/(mol K)).
    Example: C_p_from_dof(5)   # -> 29.1 J/(mol K)
    """
    return (d / 2 + 1) * R


def gamma_from_dof(d):
    """Ratio of heat capacities gamma = C_p / C_V.

    Formula: gamma = (d + 2) / d   (5/3 monatomic, 7/5 diatomic)
    d  degrees of freedom
    Returns gamma.
    Example: gamma_from_dof(3)   # -> 1.667
    """
    return (d + 2) / d


def C_V_from_gamma(gamma):
    """C_V from gamma.

    Formula: C_V = R / (gamma - 1)
    gamma  C_p / C_V
    Returns C_V (J/(mol K)).
    Example: C_V_from_gamma(1.4)   # -> 20.8 J/(mol K)
    """
    return R / (gamma - 1)


def internal_energy_ideal_gas(n, T, d=3):
    """Internal energy of an ideal gas (equipartition: 1/2 k_B T per degree of freedom).

    Formula: E = d/2 n R T
    n  amount (mol), T temperature (K), d degrees of freedom
    Returns E (J).
    Example: internal_energy_ideal_gas(1.0, 300, d=3)   # -> 3741 J
    """
    return d / 2 * n * R * T


def heat_gas_constant_volume(n, dT, d=3):
    """Heat to warm n mol of ideal gas by dT at constant volume.

    Formula: Q = n C_V dT = n d/2 R dT
    n   amount (mol), dT temperature change (K), d degrees of freedom
    Returns Q (J).
    Example: heat_gas_constant_volume(2.0, 30, d=5)   # -> 1247 J
    """
    return n * C_V_from_dof(d) * dT


# %% Worked examples
if __name__ == "__main__":
    print('--- Lecture 2 (fall): 50 balloons of 1 L at 293 K dipped in liquid nitrogen (77 K) ---')
    V2 = combined_gas_law(1, 50, 293, p2=1, T2=77)      # p constant, V in L is fine in a ratio
    print(f'V2 = {V2:.1f} L, fits in 15 L bin: {V2 < 15}   (compendium answer: 13.1 L, yes)')

    print('\n--- Exam December 2024, Q12: 0.0200 mol at 1.35 atm in 3.20 L, find T ---')
    T = ideal_gas_temperature(1.35 * 101325, L_to_m3(3.20), 0.0200)   # the solution uses 101325 Pa/atm
    print(f'T = {T:.1f} K = {T:.3g} K   (compendium answer: A, 2.63e3 K, written as 2633 K; '
          f'with atm = 1.013e5 Pa: {ideal_gas_temperature(atm_to_Pa(1.35), 3.20e-3, 0.0200):.0f} K)')
    ideal_gas_symbolic()

    print('\n--- Exam August 2017, Q13: pressure in state c, n = 1.50 mol, T = 120 C, V = 2.50 L ---')
    p_c = ideal_gas_pressure(1.50, C_to_K(120), L_to_m3(2.50))
    print(f'p_c = {p_c:.3g} Pa   (compendium answer: 1.96e6 Pa)')

    print('\n--- Lecture 3 recap, problem 42: kinetic energy of the air in a 23 m^3 room at 9.5e4 Pa ---')
    K = total_translational_KE(p=9.5e4, V=23)
    print(f'K_tot = {K:.3g} J (temperature not needed)   (compendium answer: 3.28e6 J)')

    print('\n--- Kinetic model: average translational KE at 300 K ---')
    print(f'K_av = {average_translational_KE(300):.3g} J   (compendium answer: 6.2e-21 J)')

    print('\n--- Flashcard: nitrogen molecule (m = 4.65e-26 kg) at 300 K ---')
    m_N2 = 4.65e-26
    print(f'v_rms = {v_rms_gas(300, m=m_N2):.0f} m/s, v_mp = {v_mp_gas(300, m=m_N2):.0f} m/s, '
          f'v_av = {v_av_gas(300, m=m_N2):.0f} m/s   (compendium answer: 517, 422, 476 m/s)')
    print(f'molecule_mass(0.028) = {molecule_mass(0.028):.3g} kg')

    print('\n--- Flashcard: heat 2.0 mol of a diatomic gas by 30 K at constant volume ---')
    print(f'Q = {heat_gas_constant_volume(2.0, 30, d=5):.0f} J   (compendium answer: 1247 J)')

    print('\n--- Lecture 2: helium (3.00 mol, M = 4.00 g/mol) at v_rms = 900 m/s gets 2400 J in a rigid box ---')
    T1 = temperature_from_v_rms(900, M=0.00400)
    dT = 2400 / (3.00 * C_V_from_dof(3))       # Q = n C_V dT, monatomic
    T2 = T1 + dT
    v2 = v_rms_gas(T2, M=0.00400)
    print(f'T1 = {T1:.1f} K, dT = {dT:.1f} K, T2 = {T2:.1f} K, v_rms = {v2:.0f} m/s   (compendium answer: 1100 m/s)')

    print('\n--- Equipartition table ---')
    for name, d in [('monatomic', 3), ('diatomic', 5)]:
        print(f'{name:10s} d = {d}: C_V = {C_V_from_dof(d):.1f}, C_p = {C_p_from_dof(d):.1f} J/(mol K), '
              f'gamma = {gamma_from_dof(d):.3f}')

    print('\n--- Mean free path of air at room conditions (r = 1.5e-10 m) ---')
    print(f'lambda = {mean_free_path(293, 1.013e5, 1.5e-10):.2e} m')

    print('\n--- Van der Waals vs ideal: 1 mol CO2 in 1 L at 300 K ---')
    print(f'ideal: {ideal_gas_pressure(1.0, 300, 1e-3):.3g} Pa, van der Waals: '
          f'{van_der_waals_pressure(1.0, 1e-3, 300, 0.364, 4.27e-5):.3g} Pa')

    print('\n--- Maxwell-Boltzmann: fraction of N2 molecules slower than v_rms at 300 K ---')
    print(f'fraction = {fraction_in_speed_range(0, v_rms_gas(300, m=m_N2), 300, m_N2):.3f}')

    print('\n--- Thermodynamics 2, problem 7 type: O2 (32.0 g/mol) at 250 K, speeds 100-150 m/s ---')
    m_O2 = 0.032 / N_A
    print(f'trapezoid: {fraction_in_speed_range_trapezoid(100, 150, 250, m_O2):.4f}, '
          f'quad: {fraction_in_speed_range(100, 150, 250, m_O2):.4f}, '
          f'exact (erf): {fraction_in_speed_range_exact(100, 150, 250, m_O2):.4f}, '
          f'f(125) * 50 = {maxwell_boltzmann(125, 250, m_O2) * 50:.4f}')
