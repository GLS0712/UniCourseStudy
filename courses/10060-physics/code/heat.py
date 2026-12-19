"""
Temperature and heat (compendium chapter "Temperature and heat", 20-heat).

Covers: temperature scales, thermal expansion (length, area, volume),
heat Q = mc*dT = nC*dT, time to heat with a given power, latent heat,
the full heating curve ice -> water -> steam, reading a heating curve,
calorimetry (mixing, also with melting ice), heat conduction through a slab,
layers in series and in parallel (thermal resistance), and radiation.

Remember: a temperature DIFFERENCE is the same in degrees C and K, so
Q = mc*dT, dL = alpha*L*dT and P = kA*dT/d work with either. A temperature
itself (T^4, pV = nRT, Carnot, entropy) must be in kelvin: use C_to_K().
"""
from constants import *
import numpy as np
import sympy as sp
import matplotlib.pyplot as plt


# %% Temperature scales   [compendium: heat-scales, heat-temp]
def F_to_C(T_F):
    """Fahrenheit to Celsius.

    Formula: T_C = (T_F - 32) * 5/9
    T_F  temperature in degrees Fahrenheit
    Returns T_C (degrees C).
    Example: F_to_C(212)   # -> 100.0 degrees C
    """
    return (T_F - 32) * 5 / 9


def C_to_F(T_C):
    """Celsius to Fahrenheit.

    Formula: T_F = 9/5 * T_C + 32
    T_C  temperature in degrees Celsius
    Returns T_F (degrees F).
    Example: C_to_F(37)   # -> 98.6 degrees F
    """
    return 9 / 5 * T_C + 32


# %% Thermal expansion   [compendium: heat-expansion]
# Coefficients of LINEAR expansion alpha (1/K) from the lecture slide (OpenStax table).
# Volume coefficient beta = 3*alpha.
alpha_expansion = {
    'aluminium': 25e-6,
    'brass': 19e-6,
    'copper': 17e-6,
    'steel': 12e-6,       # also iron
    'glass': 9e-6,        # ordinary glass
    'pyrex': 3e-6,
    'quartz': 0.4e-6,
}


def linear_expansion(alpha, L0, dT):
    """Change in length of a rod when the temperature changes by dT.

    Formula: dL = alpha * L0 * dT
    alpha  coefficient of linear expansion (1/K), see alpha_expansion
    L0     original length (m)
    dT     temperature change (K or degrees C, same thing for a difference)
    Returns dL (m).
    Example: linear_expansion(12e-6, 10.0, 35.0)   # -> 0.0042 m
    """
    return alpha * L0 * dT


def area_expansion(alpha, A0, dT):
    """Change in area of a plate: each side grows, so the area grows by 2*alpha.

    Formula: dA = 2 * alpha * A0 * dT
    alpha  coefficient of linear expansion (1/K)
    A0     original area (m^2)
    dT     temperature change (K)
    Returns dA (m^2).
    Example: area_expansion(25e-6, 1.0, 100)   # -> 0.005 m^2
    """
    return 2 * alpha * A0 * dT


def volume_expansion(V0, dT, alpha=None, beta=None):
    """Change in volume. Give either alpha (solids, beta = 3*alpha) or beta (liquids).

    Formula: dV = beta * V0 * dT,   beta = 3*alpha
    V0     original volume (m^3)
    dT     temperature change (K)
    alpha  linear expansion coefficient (1/K)   (or)
    beta   volume expansion coefficient (1/K)
    Returns dV (m^3).
    Example: volume_expansion(1.0e-3, 50, alpha=17e-6)   # -> 2.55e-6 m^3
    """
    if beta is None:
        beta = 3 * alpha          # a cube grows in three directions
    return beta * V0 * dT


# %% Heat and heat capacity   [compendium: heat-heat]
# Specific heat capacities c in J/(kg K) from the slides
c_specific = {
    'water': 4190,     # the exams use 4190, the slide's table 4186
    'ice': 2100,
    'steam': 2010,
    'ethanol': 2450,
    'glycerin': 2410,
    'benzene': 1740,
    'aluminium': 897,
    'copper': 386,
    'iron': 449,
    'mercury': 139,
}


def heat_mass(m, c, dT):
    """Heat to change the temperature of a mass m by dT (no phase change).

    Formula: Q = m * c * dT
    m   mass (kg)
    c   specific heat capacity (J/(kg K))
    dT  temperature change T_end - T_start (K); negative dT gives Q < 0 (heat out)
    Returns Q (J).
    Example: heat_mass(2.3, 4190, 85)   # -> 819145 J
    """
    return m * c * dT


def heat_moles(n, C, dT):
    """Heat with the molar heat capacity C (no phase change).

    Formula: Q = n * C * dT
    n   amount of substance (mol)
    C   molar heat capacity (J/(mol K))
    dT  temperature change (K)
    Returns Q (J).
    Example: heat_moles(2.0, 2.5 * 8.314, 30)   # -> 1247 J
    """
    return n * C * dT


def temperature_change_from_heat(Q, m, c):
    """Temperature change when heat Q goes into a mass m (no phase change).

    Formula: dT = Q / (m * c)
    Q  heat added (J)
    m  mass (kg)
    c  specific heat capacity (J/(kg K))
    Returns dT (K).
    Example: temperature_change_from_heat(0.14, 8.0e-6, 4190)   # -> 4.18 K
    """
    return Q / (m * c)


def heating_time(Q, P):
    """Time to deliver a heat Q with a constant power P.

    Formula: t = Q / P
    Q  heat needed (J)
    P  power of the heater (W)
    Returns t (s).
    Example: heating_time(819145, 1500)   # -> 546 s
    """
    return Q / P


def time_to_heat(m, c, T_start, T_end, P):
    """Time for a heater of power P to warm a mass from T_start to T_end (no phase change).

    Formula: t = m*c*(T_end - T_start) / P
    m        mass (kg) (1 L of water = 1 kg)
    c        specific heat capacity (J/(kg K))
    T_start  start temperature (degrees C or K)
    T_end    end temperature (same unit)
    P        heater power (W)
    Returns t (s).
    Example: time_to_heat(2.3, 4190, 15, 100, 1500)   # -> 546 s
    """
    Q = m * c * (T_end - T_start)    # heat needed
    return Q / P                      # power = energy per time


# %% Phase changes and latent heat   [compendium: heat-phase]
def heat_latent(m, L):
    """Heat for a phase change (melting/boiling). Use -m*L for freezing/condensing.

    Formula: Q = m * L
    m  mass that changes phase (kg)
    L  latent heat (J/kg): L_f_water = 334e3, L_v_water = 2256e3
    Returns Q (J).
    Example: heat_latent(0.50, 334e3)   # -> 167000 J
    """
    return m * L


def mass_phase_changed(Q, L):
    """Mass that melts/boils away when a heat Q is delivered at the phase-change temperature.

    Formula: m = Q / L
    Q  heat delivered (J)
    L  latent heat (J/kg)
    Returns m (kg).
    Example: mass_phase_changed(2.0e3, 200e3)   # -> 0.01 kg
    """
    return Q / L


def heat_heating_curve(m, T_start_C, T_end_C, c_solid=c_ice, c_liquid=c_water, c_gas=2010,
                       L_f=L_f_water, L_v=L_v_water, T_melt_C=0, T_boil_C=100,
                       include_end_phase_change=False, show=True):
    """Total heat to take a substance (default water) from T_start_C to T_end_C along the heating curve.

    Adds up the pieces: warm the solid (m c_solid dT), melt (m L_f), warm the liquid,
    boil (m L_v), warm the gas. A phase change is included when the path crosses it.
    If T_end_C is exactly a phase-change temperature, set include_end_phase_change=True
    to also melt/boil ALL of it (e.g. "turn all the water into steam at 100 C").
    Formula: Q = sum of m*c*dT (sloped parts) + m*L (flat parts)
    m          mass (kg)
    T_start_C  start temperature (degrees C)
    T_end_C    end temperature (degrees C), must be >= T_start_C
    Returns Q (J). Prints each step if show=True.
    Example: heat_heating_curve(1.0, -20, 120, show=False)   # -> 3.09e6 J
    """
    steps = []
    T = T_start_C
    # 1. warm the solid up to the melting point
    if T < T_melt_C:
        T_next = min(T_end_C, T_melt_C)
        steps.append(('warm solid', m * c_solid * (T_next - T)))
        T = T_next
    # 2. melt
    if T == T_melt_C and (T_end_C > T_melt_C or include_end_phase_change) and T_start_C <= T_melt_C:
        steps.append(('melt', m * L_f))
    # 3. warm the liquid up to the boiling point
    if T_melt_C <= T < T_boil_C and T_end_C > T:
        T_next = min(T_end_C, T_boil_C)
        steps.append(('warm liquid', m * c_liquid * (T_next - T)))
        T = T_next
    # 4. boil
    if T == T_boil_C and (T_end_C > T_boil_C or include_end_phase_change):
        steps.append(('boil', m * L_v))
    # 5. warm the gas
    if T_end_C > T_boil_C:
        T_from = max(T, T_boil_C)
        steps.append(('warm gas', m * c_gas * (T_end_C - T_from)))
    Q_total = sum(Q for name, Q in steps)
    if show:
        for name, Q in steps:
            print(f'  {name:12s} Q = {Q:12.4g} J')
        print(f'  {"total":12s} Q = {Q_total:12.4g} J')
    return Q_total


def heating_curve_phases(T_points, tol=1e-9):
    """Read a heating curve: label each segment between corner points as warming or a plateau.

    With heat added at a constant rate, a sloped part = one phase warming up,
    a flat part = a phase change. In order: solid, melting, liquid, boiling, gas.
    T_points  temperatures at the corner points A, B, C, ... (any unit)
    Returns a list of strings, one per segment (AB, BC, ...). Also prints them.
    Example: heating_curve_phases([-20, 0, 0, 100, 100, 120])   # -> ['solid warms', 'melting (solid + liquid)', ...]
    """
    sloped_names = ['solid warms', 'liquid warms', 'gas warms']
    flat_names = ['melting (solid + liquid)', 'boiling (liquid + gas)']
    labels = []
    n_flat = 0          # number of plateaus passed so far decides which phase is warming
    letters = 'ABCDEFGHIJKLMN'
    for i in range(len(T_points) - 1):
        if abs(T_points[i + 1] - T_points[i]) < tol:      # flat: phase change
            labels.append(flat_names[min(n_flat, 1)])
            n_flat += 1
        else:                                             # sloped: one phase warms
            labels.append(sloped_names[min(n_flat, 2)])
        print(f'  {letters[i]}{letters[i + 1]}: {labels[-1]}')
    return labels


def plot_heating_curve(m=1.0, T_start_C=-20, T_end_C=120, P=1000.0):
    """Plot T against added heat Q for water from T_start_C to T_end_C (heating curve).

    m  mass (kg); P is only used for a second axis label in time (s).
    Example: plot_heating_curve(1.0, -20, 120)   # -> shows the figure
    """
    # corner points: start, before and after each plateau, end
    Q_pts = [0]
    T_pts = [T_start_C]
    for T_change in [0, 100]:
        if T_start_C < T_change < T_end_C:
            Q_before = heat_heating_curve(m, T_start_C, T_change, show=False)
            Q_after = heat_heating_curve(m, T_start_C, T_change, include_end_phase_change=True, show=False)
            Q_pts += [Q_before, Q_after]
            T_pts += [T_change, T_change]
    Q_pts.append(heat_heating_curve(m, T_start_C, T_end_C, show=False))
    T_pts.append(T_end_C)
    plt.figure()
    plt.plot(np.array(Q_pts) / 1e6, T_pts, 'o-')
    plt.xlabel('Q added (MJ)')
    plt.ylabel('T (°C)')
    plt.title(f'Heating curve of {m} kg water (time = Q/P, P = {P} W)')
    plt.grid()
    plt.show()


# %% Calorimetry: mixing hot and cold   [compendium: heat-calorimetry]
def final_temperature_mix(masses, cs, temps):
    """Final temperature when bodies are mixed in an insulated container (no phase change).

    Formula: sum m_i c_i (T - T_i) = 0  =>  T = sum(m_i c_i T_i) / sum(m_i c_i)
    masses  list of masses (kg)
    cs      list of specific heats (J/(kg K))
    temps   list of start temperatures (degrees C or K, the answer comes in the same unit)
    Returns T (same unit as temps).
    Example: final_temperature_mix([0.250, 0.500], [4186, 897], [20.0, 150])   # -> 59.0 degrees C
    """
    masses = np.array(masses, dtype=float)
    cs = np.array(cs, dtype=float)
    temps = np.array(temps, dtype=float)
    mc = masses * cs                       # heat capacity of each body (J/K)
    return float(np.sum(mc * temps) / np.sum(mc))  # weighted average


def mix_ice_and_water(m_ice, T_ice_C, m_water, T_water_C, c_ice=c_ice, c_w=c_water, L_f=L_f_water):
    """Put ice (at T_ice_C <= 0) into water. Does all the ice melt? Find the final state.

    Step 1: heat the warm water can give off cooling to 0 C: Q_avail = m_w c_w T_water_C
    Step 2: heat the ice needs to warm to 0 C and melt:     Q_need = m_ice c_ice (0 - T_ice_C) + m_ice L_f
    If Q_avail >= Q_need: all ice melts, solve m_w c_w (T - T_w) + Q_need + m_ice c_w (T - 0) = 0.
    Otherwise the mix stays at 0 C and only part of the ice melts.
    Returns dict(T_final_C, m_melted, all_melted).
    Example: mix_ice_and_water(0.050, -10, 0.30, 40)   # -> {'T_final_C': 22.2, 'm_melted': 0.05, 'all_melted': True}
    """
    Q_warm_ice = m_ice * c_ice * (0 - T_ice_C)        # ice from T_ice to 0 C
    Q_melt = m_ice * L_f                              # melt all of it
    Q_avail = m_water * c_w * (T_water_C - 0)         # water cooled to 0 C
    if Q_avail >= Q_warm_ice + Q_melt:
        # all melts; energy balance with unknown final temperature T (sympy, like the notebooks)
        T = sp.symbols('T')
        eq = sp.Eq(m_water * c_w * (T - T_water_C) + Q_warm_ice + Q_melt + m_ice * c_w * (T - 0), 0)
        T_final = float(sp.solve(eq, T)[0])
        return {'T_final_C': T_final, 'm_melted': m_ice, 'all_melted': True}
    if Q_avail < Q_warm_ice:
        # not even enough to warm the ice to 0 C: water freezes partly (rare in exams)
        print('Warning: the water cannot even warm the ice to 0 C; some water freezes. Check by hand.')
    m_melted = max(0.0, (Q_avail - Q_warm_ice) / L_f)
    return {'T_final_C': 0.0, 'm_melted': m_melted, 'all_melted': False}


def calorimetry_symbolic():
    """Calorimetry set up with sympy, notebook style: edit the equation for a new problem.

    Default problem: 0.30 kg aluminium pot at 90 C in 1.0 kg water at 20 C.
    Heat balance Q_hot + Q_cold = 0 with unknown final temperature T.
    Returns the solution T (degrees C).
    Example: calorimetry_symbolic()   # -> 24.2 degrees C
    """
    T = sp.symbols('T')
    m_Al, c_Al, T_Al = 0.30, 897, 90       # hot body
    m_w, c_w, T_w = 1.0, 4190, 20          # cold body
    Q_hot = m_Al * c_Al * (T - T_Al)        # negative: the pot cools
    Q_cold = m_w * c_w * (T - T_w)          # positive: the water warms
    eq = sp.Eq(Q_hot + Q_cold, 0)
    print('Equation:', eq)
    sol = sp.solve(eq, T)
    print('T =', sol)
    return float(sol[0])


# %% Heat conduction   [compendium: heat-transfer, heat-conduction, heat-series]
# Thermal conductivities k in W/(m K) from the slides/exams
k_conductivity = {
    'copper': 386,
    'aluminium': 220,
    'steel': 50.2,
    'glass': 0.8,
    'water': 0.6,
    'air': 0.024,
}


def conduction_power(k, A, T_hot, T_cold, d):
    """Heat current (power) through a slab by conduction.

    Formula: P = k * A * (T_hot - T_cold) / d
    k       thermal conductivity (W/(m K))
    A       area (m^2) (a disc: pi*r^2 with the RADIUS)
    T_hot   temperature on the hot side (C or K)
    T_cold  temperature on the cold side (same unit)
    d       thickness (m)
    Returns P (W = J/s).
    Example: conduction_power(50.2, np.pi * 0.050**2, 150, 25.0, 0.0200)   # -> 2464 W
    """
    return k * A * (T_hot - T_cold) / d


def thermal_resistance(d, k, A):
    """Thermal resistance of one layer, so that P = dT / R_th.

    Formula: R_th = d / (k * A)
    d  thickness/length (m)
    k  conductivity (W/(m K))
    A  cross-section area (m^2)
    Returns R_th (K/W).
    Example: thermal_resistance(0.40, 386, 5.0e-4)   # -> 2.07 K/W
    """
    return d / (k * A)


def conduction_series(lengths, ks, A, T_hot, T_cold):
    """Heat current through layers/rods in SERIES (same P through all, resistances add).

    Formula: P = (T_hot - T_cold) / sum(L_i / (k_i A))
    lengths  list of thicknesses/lengths (m)
    ks       list of conductivities (W/(m K))
    A        common cross-section (m^2)
    T_hot, T_cold  end temperatures (same unit, K recommended)
    Returns (P in W, list of temperatures at the joints from the hot end).
    Example: conduction_series([0.40, 0.50], [386, 220], 5.0e-4, 298.15, 77)   # -> (33.4 W, [...])
    """
    R_list = [L / (k * A) for L, k in zip(lengths, ks)]   # resistance of each layer
    R_total = sum(R_list)                                 # series: resistances add
    P = (T_hot - T_cold) / R_total
    # temperature drop across each layer is P*R_i
    T_joints = [T_hot]
    for R_i in R_list:
        T_joints.append(T_joints[-1] - P * R_i)
    return P, T_joints


def conduction_parallel(lengths, ks, areas, T_hot, T_cold):
    """Heat current through layers SIDE BY SIDE (parallel): the powers add.

    Formula: P = sum( k_i A_i (T_hot - T_cold) / L_i )
    lengths  list of lengths (m)
    ks       list of conductivities (W/(m K))
    areas    list of areas (m^2)
    Returns P total (W).
    Example: conduction_parallel([0.5, 0.5], [386, 220], [5e-4, 5e-4], 100, 0)   # -> 60.6 W
    """
    return sum(k * A * (T_hot - T_cold) / L for L, k, A in zip(lengths, ks, areas))


# %% Radiation   [compendium: heat-radiation]
def radiation_power(A, e_emis, T_K):
    """Power radiated by a surface (Stefan-Boltzmann). T MUST be in kelvin.

    Formula: P = sigma * A * e * T^4
    A       surface area (m^2)
    e_emis  emissivity (0..1, 1 = black body)
    T_K     surface temperature (K)
    Returns P (W).
    Example: radiation_power(1.50, 0.97, 306.15)   # -> 724 W
    """
    return sigma_SB * A * e_emis * T_K**4


def radiation_net_power(A, e_emis, T_body_K, T_surr_K):
    """Net radiation power INTO a body at T_body in surroundings at T_surr (negative = body loses heat).

    Formula: P_net = sigma * A * e * (T_surr^4 - T_body^4)
    A         area (m^2)
    e_emis    emissivity
    T_body_K  body temperature (K)
    T_surr_K  surroundings temperature (K)
    Returns P_net (W).
    Example: radiation_net_power(1.50, 0.97, 306.15, 295.15)   # -> -98.7 W
    """
    return sigma_SB * A * e_emis * (T_surr_K**4 - T_body_K**4)


def radiation_temperature(P, A, e_emis=1.0):
    """Surface temperature that radiates the power P.

    Formula: T = (P / (sigma A e))^(1/4)
    P  radiated power (W), A area (m^2), e_emis emissivity
    Returns T (K).
    Example: radiation_temperature(724, 1.50, 0.97)   # -> 306 K
    """
    return (P / (sigma_SB * A * e_emis))**0.25


# %% Worked examples
if __name__ == "__main__":
    print('--- Lecture 1 (fall): expansion gap between 10.0 m steel rails, 35.0 C warmer ---')
    dL = linear_expansion(alpha_expansion['steel'], 10.0, 35.0)
    print(f'dL = {dL * 1e3:.2f} mm   (compendium answer: 4.2 mm)')

    print('\n--- Flashcard: 1.5 m steel rail from -10 C to 30 C ---')
    dL = linear_expansion(12e-6, 1.5, 30 - (-10))
    print(f'dL = {dL * 1e3:.2f} mm   (compendium answer: 0.72 mm)')

    print('\n--- Exam June 2025, Q14: time to bring 2.3 L water from 15 C to the boil, 1.5 kW ---')
    t = time_to_heat(2.3, 4190, 15, 100, 1500)
    print(f'Q = {heat_mass(2.3, 4190, 85):.3g} J, t = {t:.0f} s = {t / 60:.1f} min   (compendium answer: 546 s = 9.1 min)')

    print('\n--- Lecture 1: 0.250 kg water at 20 C into a 0.500 kg aluminium pan at 150 C ---')
    T = final_temperature_mix([0.250, 0.500], [4186, 897], [20.0, 150])
    print(f'T = {T:.1f} C   (compendium answer: 59.0 C)')

    print('\n--- Flashcard: 0.30 kg aluminium pot at 90 C in 1.0 kg water at 20 C (sympy) ---')
    T = calorimetry_symbolic()
    print(f'T = {T:.1f} C   (compendium answer: 24.2 C)')

    print('\n--- Flashcard: melt 0.50 kg ice at 0 C and warm it to 20 C ---')
    Q = heat_heating_curve(0.50, 0, 20, c_liquid=4190, L_f=334e3)
    print(f'Q = {Q / 1e3:.0f} kJ   (compendium answer: 209 kJ)')

    print('\n--- Lecture 1: steam cleaner, 0.30 L water from 15 C all to steam, 1500 W ---')
    Q = heat_heating_curve(0.30, 15, 100, L_v=2.26e6, include_end_phase_change=True)
    t = heating_time(Q, 1500)
    print(f't = {t:.0f} s = {t / 60:.1f} min   (compendium answer: 523 s = 8.7 min)')

    print('\n--- Heating curve: 1 kg ice at -20 C to steam at 120 C ---')
    heat_heating_curve(1.0, -20, 120)

    print('\n--- Exam December 2024, Q11: heating curve AB rising, BC flat, CD rising, DE flat, EF rising ---')
    labels = heating_curve_phases([-20, 0, 0, 100, 100, 120])
    print('Pure liquid during CD   (compendium answer: C, CD)')

    print('\n--- Training exam December 2024, Q13: 8.0 mg raindrop falls 1.0 km against drag 1.4e-4 N ---')
    Q = 1.4e-4 * 1000                  # work done by drag becomes heat, Q = F*h
    dT = temperature_change_from_heat(Q, 8.0e-6, 4190)
    print(f'Q = {Q:.2f} J, dT = {dT:.1f} K   (compendium answer: 4.2 K)')

    print('\n--- Example: 50 g ice at -10 C into 0.30 kg water at 40 C ---')
    print(mix_ice_and_water(0.050, -10, 0.30, 40))

    print('\n--- Exam June 2025, Q15: steel pot base, k = 50.2, 2.00 cm thick, 10 cm diameter, 150 C vs 25 C ---')
    A = np.pi * (0.10 / 2)**2          # radius = half the diameter!
    P = conduction_power(50.2, A, 150, 25.0, 0.0200)
    print(f'A = {A:.3e} m^2, P = {P:.0f} W   (compendium answer: 2464 W)')

    print('\n--- Exam May 2017, Q13: copper + aluminium rod into liquid nitrogen ---')
    A = 5.0e-4
    print(f'R_Cu = {thermal_resistance(0.40, 386, A):.2f} K/W, R_Al = {thermal_resistance(0.50, 220, A):.2f} K/W')
    P, T_joints = conduction_series([0.40, 0.50], [386, 220], A, C_to_K(25), 77)
    Q = P * 60                          # heat in 60 s
    m_N2 = mass_phase_changed(Q, 200e3)
    print(f'P = {P:.1f} W, joint temperature = {T_joints[1]:.0f} K, Q = {Q:.0f} J, m = {m_N2 * 1e3:.1f} g'
          f'   (compendium answer: 33.4 W, 10 g)')

    print('\n--- Lecture 1: net radiation from a person, skin 33.0 C, 1.50 m^2, e = 0.97, room 22.0 C ---')
    P_net = radiation_net_power(1.50, 0.97, C_to_K(33.0), C_to_K(22.0))
    print(f'P_net = {P_net:.1f} W   (compendium answer: -98.7 W)')
