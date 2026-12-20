"""
Thermodynamics: first law, second law, engines, entropy and heat pumps
(compendium chapters 22-first, 23-second and 24-pump).

Covers: the first law dE = Q - W, work as the area under a pV-curve (any list
of points, straight lines, closed cycles), the four standard processes
(isochoric, isobaric, isothermal, adiabatic) as functions that return W, Q, dE,
adiabatic relations pV^gamma and TV^(gamma-1), a cycle_table() that fills in
the W / Q / dE table of a whole cycle, heat engines, refrigerators and heat
pumps (K_P = K_R + 1), Carnot limits, engines in series, entropy changes,
enthalpy, and the heat pump in the ph-diagram (COP and refrigerant mass flow).

Sign convention of the course: W = work done BY the gas (positive when it
expands), Q = heat INTO the gas. "560 J of work is done ON the gas" means
W = -560 J. Ideal gas: dE = n C_V dT for EVERY process.
Temperatures in kelvin (C_to_K) for anything except differences.
C_V = 3/2 R (monatomic, gamma 5/3), 5/2 R (diatomic/air, gamma 7/5).
"""
from constants import *
import numpy as np
import sympy as sp
from scipy.integrate import trapezoid, quad


# %% First law   [compendium: first-law, first-systems]
def first_law_dE(Q, W):
    """Change in internal energy from heat in and work out.

    Formula: dE = Q - W
    Q  heat added TO the system (J)
    W  work done BY the system (J)
    Returns dE (J).
    Example: first_law_dE(1000, 400)   # -> 600 J
    """
    return Q - W


def first_law_Q(dE, W):
    """Heat added from the change in internal energy and the work done by the gas.

    Formula: Q = dE + W
    dE  change in internal energy (J)
    W   work done by the gas (J)
    Returns Q (J).
    Example: first_law_Q(510, 90)   # -> 600 J
    """
    return dE + W


def first_law_W(Q, dE):
    """Work done by the gas from heat and change in internal energy.

    Formula: W = Q - dE
    Q   heat added (J)
    dE  change in internal energy (J)
    Returns W (J).
    Example: first_law_W(750, 510)   # -> 240 J
    """
    return Q - dE


def internal_energy_change(n, C_V, dT):
    """Change in internal energy of an ideal gas (any process!).

    Formula: dE = n C_V dT
    n    amount (mol)
    C_V  molar heat capacity at constant volume (J/(mol K)), 1.5*R or 2.5*R
    dT   temperature change (K)
    Returns dE (J).
    Example: internal_energy_change(0.78, 2.5 * R, 196.6 - 347.15)   # -> -2441 J
    """
    return n * C_V * dT


# %% Work done by a gas: area under the pV-curve   [compendium: first-work]
def work_isobaric(p, V1, V2):
    """Work at constant pressure.

    Formula: W = p (V2 - V1)
    p   pressure (Pa)
    V1  start volume (m^3), V2 end volume (m^3)
    Returns W (J), positive for expansion.
    Example: work_isobaric(2.0e5, 3.0e-3, 5.0e-3)   # -> 400 J
    """
    return p * (V2 - V1)


def work_isothermal(n, T, V1, V2):
    """Work of an isothermal process of an ideal gas.

    Formula: W = n R T ln(V2/V1)    (= Q, since dE = 0)
    n  amount (mol), T temperature (K), V1, V2 volumes (m^3, or any unit, only the ratio counts)
    Returns W (J).
    Example: work_isothermal(2.0, 300, 10, 30)   # -> 5480 J
    """
    return float(n * R * T * np.log(V2 / V1))


def work_adiabatic(p1, V1, p2, V2, gamma):
    """Work done by the gas in an adiabatic process.

    Formula: W = (p1 V1 - p2 V2) / (gamma - 1)   (= n C_V (T1 - T2))
    p1, V1  start state (Pa, m^3)
    p2, V2  end state (Pa, m^3)
    gamma   C_p/C_V (5/3 monatomic, 1.4 diatomic)
    Returns W (J); negative for a compression.
    Example: work_adiabatic(1.00e5, 240e-6, 1.229e6, 40e-6, 1.4)   # -> -62.9 J
    """
    return (p1 * V1 - p2 * V2) / (gamma - 1)


def work_straight_line(V1, p1, V2, p2):
    """Work along a straight line in the pV-diagram (trapezoid area).

    Formula: W = (p1 + p2)/2 * (V2 - V1)
    V1, p1  start point (m^3, Pa)
    V2, p2  end point (m^3, Pa)
    Returns W (J).
    Example: work_straight_line(20, 20, 10, 30)   # -> -250 J
    """
    return (p1 + p2) / 2 * (V2 - V1)


def work_from_points(V_list, p_list):
    """Work along a path given as points (V, p), joined by straight lines (trapezoid rule).

    Formula: W = integral p dV  (trapezoids between the points)
    V_list  volumes in order along the path (m^3)
    p_list  pressures (Pa)
    Returns W (J).
    Example: work_from_points([1, 2, 3], [1, 1, 2])   # -> 2.5 (units of p1*V1)
    """
    return float(trapezoid(p_list, V_list))


def work_closed_cycle(V_list, p_list):
    """Net work of a closed cycle with straight edges = enclosed area (positive if clockwise = engine).

    The first point is repeated at the end automatically.
    V_list, p_list  corners of the cycle in order (m^3, Pa)
    Returns W_net (J). Positive: heat engine. Negative: refrigerator/heat pump.
    Example: work_closed_cycle([10, 10, 20, 20], [30, 10, 10, 20])   # -> -150 J
    """
    V_closed = list(V_list) + [V_list[0]]
    p_closed = list(p_list) + [p_list[0]]
    return float(trapezoid(p_closed, V_closed))


def work_pV_integral(p_func, V1, V2):
    """Work for a pressure given as a function p(V) (numerical integral).

    Formula: W = integral from V1 to V2 of p(V) dV
    p_func  Python function p(V) returning Pa
    V1, V2  volumes (m^3)
    Returns W (J).
    Example: work_pV_integral(lambda V: 2.0 * R * 300 / V, 0.010, 0.030)   # -> 5480 J
    """
    W, error = quad(p_func, V1, V2)
    return W


# %% The four standard processes (ideal gas)   [compendium: first-processes]
def process_isochoric(n, T1, T2, C_V):
    """Constant volume: no work, all heat goes to internal energy.

    Formula: W = 0,  Q = dE = n C_V (T2 - T1)
    n  amount (mol), T1, T2 temperatures (K), C_V (J/(mol K))
    Returns dict(W, Q, dE) in J.
    Example: process_isochoric(2.0, 300, 330, 2.5 * R)   # -> {'W': 0, 'Q': 1247, 'dE': 1247}
    """
    dE = n * C_V * (T2 - T1)
    return {'W': 0.0, 'Q': dE, 'dE': dE}


def process_isobaric(n, T1, T2, C_V):
    """Constant pressure: the gas also does work, so Q = n C_p dT.

    Formula: W = p dV = n R dT,  Q = n C_p dT = n (C_V + R) dT,  dE = n C_V dT
    n  amount (mol), T1, T2 temperatures (K), C_V (J/(mol K))
    Returns dict(W, Q, dE) in J.
    Example: process_isobaric(0.78, 347.15, 196.6, 2.5 * R)   # -> {'W': -976, 'Q': -3417, 'dE': -2441}
    """
    dT = T2 - T1
    W = n * R * dT
    Q = n * (C_V + R) * dT
    dE = n * C_V * dT
    return {'W': W, 'Q': Q, 'dE': dE}


def process_isothermal(n, T, V1, V2):
    """Constant temperature: dE = 0, so Q = W.

    Formula: W = Q = n R T ln(V2/V1),  dE = 0
    n  amount (mol), T temperature (K), V1, V2 volumes (only the ratio counts)
    Returns dict(W, Q, dE) in J.
    Example: process_isothermal(2.0, 300, 10, 30)   # -> {'W': 5480, 'Q': 5480, 'dE': 0}
    """
    W = float(n * R * T * np.log(V2 / V1))
    return {'W': W, 'Q': W, 'dE': 0.0}


def process_adiabatic(n, T1, T2, C_V):
    """No heat: the work is paid by the internal energy.

    Formula: Q = 0,  W = -dE = n C_V (T1 - T2)
    n  amount (mol), T1, T2 temperatures (K), C_V (J/(mol K))
    Returns dict(W, Q, dE) in J.
    Example: process_adiabatic(9.85e-3, 293.15, 600.3, 2.5 * R)   # -> {'W': -62.9, 'Q': 0, 'dE': 62.9}
    """
    dE = n * C_V * (T2 - T1)
    return {'W': -dE, 'Q': 0.0, 'dE': dE}


# %% Adiabatic relations: pV^gamma and TV^(gamma-1) constant   [compendium: first-adiabatic]
def adiabatic_T2(T1, V1, V2, gamma):
    """Temperature after an adiabatic volume change. T in KELVIN.

    Formula: T1 V1^(gamma-1) = T2 V2^(gamma-1)  =>  T2 = T1 (V1/V2)^(gamma-1)
    T1      start temperature (K)
    V1, V2  volumes (any unit, only the ratio counts)
    gamma   C_p/C_V
    Returns T2 (K).
    Example: adiabatic_T2(293.15, 1.0, 0.9, 1.40)   # -> 305.8 K
    """
    return T1 * (V1 / V2)**(gamma - 1)


def adiabatic_p2(p1, V1, V2, gamma):
    """Pressure after an adiabatic volume change.

    Formula: p1 V1^gamma = p2 V2^gamma  =>  p2 = p1 (V1/V2)^gamma
    p1      start pressure (Pa)
    V1, V2  volumes (only the ratio counts)
    gamma   C_p/C_V
    Returns p2 (Pa).
    Example: adiabatic_p2(1.00e5, 240, 40, 1.4)   # -> 1.23e6 Pa
    """
    return p1 * (V1 / V2)**gamma


def adiabatic_V2_from_T(V1, T1, T2, gamma):
    """Volume at the other end of an adiabat when the end temperature is known.

    Formula: T1 V1^(gamma-1) = T2 V2^(gamma-1)  =>  V2 = V1 (T1/T2)^(1/(gamma-1))
    V1      start volume (any unit; the answer is in the same unit)
    T1, T2  temperatures (K)
    gamma   C_p/C_V
    Returns V2.
    Example: adiabatic_V2_from_T(1.271, 335.15, 350.15, 5/3)   # -> 1.19 L
    """
    return V1 * (T1 / T2)**(1 / (gamma - 1))


# %% Cycle table: W, Q and dE for each step of a pV-cycle   [compendium: first-table, second-engine]
def cycle_table(V_list, p_list, processes, C_V=1.5 * R, n=None, names='ABCDEFGH', closed=True):
    """Fill in the W / Q / dE table for a path or cycle in the pV-diagram and print it.

    Each step goes from point i to point i+1 (and from the last point back to the first if closed).
    processes[i] is the type of step i: 'isochoric', 'isobaric', 'isothermal', 'adiabatic' or
    'line' (straight line in the pV-diagram).
    W:  isochoric 0, isobaric p dV, isothermal p1V1 ln(V2/V1), adiabatic (p1V1-p2V2)/(gamma-1),
        line = trapezoid area.
    dE = n C_V dT = (C_V/R) (p2V2 - p1V1)   (n is not needed, since nT = pV/R)
    Q = dE + W.  (For an adiabatic step Q comes out ~0 and for an isothermal step dE ~0 if the
    points are consistent: a good check of your numbers.)
    V_list, p_list  corners in order (m^3, Pa; any units give W in units of p*V)
    processes       list of step types, one per step
    C_V             molar heat capacity (1.5*R monatomic, 2.5*R diatomic)
    n               amount (mol), optional: then T = pV/(nR) of each point is printed too
    Returns list of dicts (step, W, Q, dE), one per step.
    Example: cycle_table([1, 2, 3], [1, 1, 2], ['isobaric', 'line'], C_V=2.5 * R, closed=False)[1]['Q']   # -> 11.5
    """
    gamma = 1 + R / C_V
    N = len(V_list)
    n_steps = N if closed else N - 1
    if n is not None:
        print('Point   V            p            T (K)')
        for i in range(N):
            print(f'{names[i]:5s}  {V_list[i]:<11.4g}  {p_list[i]:<11.4g}  {p_list[i] * V_list[i] / (n * R):.2f}')
    rows = []
    print(f'{"step":6s} {"process":11s} {"W (by gas)":>12s} {"Q (in)":>12s} {"dE":>12s}')
    for i in range(n_steps):
        j = (i + 1) % N
        V1, p1, V2, p2 = V_list[i], p_list[i], V_list[j], p_list[j]
        kind = processes[i]
        if kind == 'isochoric':
            W = 0.0
        elif kind == 'isobaric':
            W = p1 * (V2 - V1)
        elif kind == 'isothermal':
            W = p1 * V1 * np.log(V2 / V1)         # nRT = p1 V1
        elif kind == 'adiabatic':
            W = (p1 * V1 - p2 * V2) / (gamma - 1)
        elif kind == 'line':
            W = (p1 + p2) / 2 * (V2 - V1)
        else:
            raise ValueError(f'Unknown process {kind}')
        dE = C_V / R * (p2 * V2 - p1 * V1)       # n C_V dT with nT = pV/R
        Q = dE + W                               # first law
        if abs(Q) < 1e-9 * max(abs(W), abs(dE), 1):
            Q = 0.0
        if abs(dE) < 1e-9 * max(abs(W), abs(Q), 1):
            dE = 0.0
        step = names[i] + names[j]
        rows.append({'step': step, 'W': W, 'Q': Q, 'dE': dE})
        print(f'{step:6s} {kind:11s} {W:12.4g} {Q:12.4g} {dE:12.4g}')
    W_tot = sum(r['W'] for r in rows)
    Q_tot = sum(r['Q'] for r in rows)
    dE_tot = sum(r['dE'] for r in rows)
    print(f'{"total":6s} {"":11s} {W_tot:12.4g} {Q_tot:12.4g} {dE_tot:12.4g}')
    if closed:
        Q_in = sum(r['Q'] for r in rows if r['Q'] > 0)
        if W_tot > 0:
            print(f'Clockwise: heat engine, e = W/Q_in = {W_tot:.4g}/{Q_in:.4g} = {W_tot / Q_in:.4f}')
        else:
            print('Counter-clockwise: net work is done ON the gas (refrigerator / heat pump)')
    return rows


# %% Heat engines   [compendium: second-engine, second-otto]
def heat_engine_efficiency(W, Q_H):
    """Efficiency of a heat engine: what you get (work) / what you pay (heat in).

    Formula: e = W / Q_H
    W    net work per cycle (J)
    Q_H  heat taken IN from the hot side (J), not the net heat
    Returns e (0..1).
    Example: heat_engine_efficiency(600, 700)   # -> 0.857
    """
    return W / Q_H


def heat_engine_efficiency_from_heats(Q_H, Q_C):
    """Efficiency from heat in and heat out (Q_C may be given with or without its minus sign).

    Formula: e = 1 - |Q_C| / Q_H
    Q_H  heat in from the hot reservoir (J)
    Q_C  heat given off to the cold reservoir (J)
    Returns e.
    Example: heat_engine_efficiency_from_heats(2500, 1600)   # -> 0.36
    """
    return 1 - abs(Q_C) / abs(Q_H)


def heat_engine_heats(W, e):
    """Heat in and heat out of an engine from its work and efficiency.

    Formula: Q_H = W / e,  |Q_C| = Q_H - W
    W  work per cycle (J), e efficiency
    Returns (Q_H, |Q_C|) in J.
    Example: heat_engine_heats(300, 0.60)   # -> (500.0, 200.0)
    """
    Q_H = W / e
    return Q_H, Q_H - W


def engines_in_series_efficiency(Q_in, Q_out_list):
    """Total efficiency of engines in series: each engine's exhaust feeds the next one.

    Formula: W_i = Q_in,i - Q_out,i,  e = sum(W_i) / Q_in = 1 - Q_out,last / Q_in
    Q_in        heat into the FIRST engine (J)
    Q_out_list  heat given off by engine 1, 2, ... (J, magnitudes)
    Returns e.
    Example: engines_in_series_efficiency(1000, [500, 300])   # -> 0.7
    """
    W_total = 0
    Q_into = Q_in
    for Q_out in Q_out_list:
        W_total += Q_into - Q_out      # work of this engine
        Q_into = Q_out                 # its exhaust is the next engine's input
    return W_total / Q_in


def otto_efficiency(r, gamma=1.4):
    """Efficiency of the ideal Otto cycle (petrol engine) with compression ratio r = V_max/V_min.

    Formula: e = 1 - 1 / r^(gamma - 1)
    r      compression ratio
    gamma  C_p/C_V
    Returns e.
    Example: otto_efficiency(8, 1.4)   # -> 0.565
    """
    return 1 - 1 / r**(gamma - 1)


# %% Refrigerators and heat pumps   [compendium: second-fridge, pump-ideal]
def cop_refrigerator(Q_C, W):
    """Coefficient of performance of a refrigerator: heat removed from the cold side / work in.

    Formula: K_R = |Q_C| / |W|
    Q_C  heat taken from the cold side (J or W)
    W    work (or electric power) put in (J or W)
    Returns K_R.
    Example: cop_refrigerator(192, 60)   # -> 3.2
    """
    return abs(Q_C) / abs(W)


def cop_heat_pump(Q_H, W):
    """Coefficient of performance of a heat pump: heat delivered to the hot side / work in.

    Formula: K_P = |Q_H| / |W|
    Q_H  heat delivered (J or W)
    W    work (or electric power) put in (J or W)
    Returns K_P.
    Example: cop_heat_pump(-210, -55)   # -> 3.82
    """
    return abs(Q_H) / abs(W)


def cop_R_from_cop_P(K_P):
    """Same machine used as refrigerator instead of heat pump.

    Formula: K_R = K_P - 1   (since |Q_H| = Q_C + |W|)
    K_P  heat-pump COP
    Returns K_R.
    Example: cop_R_from_cop_P(4.3)   # -> 3.3
    """
    return K_P - 1


def cop_P_from_cop_R(K_R):
    """Same machine used as heat pump instead of refrigerator.

    Formula: K_P = K_R + 1
    K_R  refrigerator COP
    Returns K_P.
    Example: cop_P_from_cop_R(1.5)   # -> 2.5
    """
    return K_R + 1


# %% Carnot: the best possible machine (temperatures in KELVIN)   [compendium: second-carnot, second-law]
def carnot_efficiency(T_C, T_H):
    """Maximum efficiency of an engine between two reservoirs.

    Formula: e = 1 - T_C / T_H
    T_C  cold temperature (K)
    T_H  hot temperature (K)
    Returns e.
    Example: carnot_efficiency(300, 500)   # -> 0.4
    """
    return 1 - T_C / T_H


def carnot_cop_refrigerator(T_C, T_H):
    """Maximum COP of a refrigerator/freezer.

    Formula: K_R = T_C / (T_H - T_C)
    T_C, T_H  temperatures (K)
    Returns K_R.
    Example: carnot_cop_refrigerator(300, 500)   # -> 1.5
    """
    return T_C / (T_H - T_C)


def carnot_cop_heat_pump(T_C, T_H):
    """Maximum COP of a heat pump.

    Formula: K_P = T_H / (T_H - T_C)
    T_C, T_H  temperatures (K)
    Returns K_P.
    Example: carnot_cop_heat_pump(273.15, 308.15)   # -> 8.8
    """
    return T_H / (T_H - T_C)


def carnot_T_H_from_efficiency(e, T_C):
    """Hot reservoir temperature of a Carnot engine with efficiency e.

    Formula: e = 1 - T_C/T_H  =>  T_H = T_C / (1 - e)
    e    efficiency, T_C cold temperature (K)
    Returns T_H (K).
    Example: carnot_T_H_from_efficiency(0.60, 300)   # -> 750 K
    """
    return T_C / (1 - e)


def freezer_vs_carnot(P_electric, P_removed, T_inside_C, T_room_C):
    """Compare a real refrigerator/freezer with a Carnot refrigerator.

    Formula: K = P_removed / P_electric,  K_Carnot = T_C/(T_H - T_C) (kelvin), ratio = K / K_Carnot
    P_electric  electric power used (W)
    P_removed   heat removed from inside per second (W)
    T_inside_C  temperature inside (degrees C)
    T_room_C    room temperature (degrees C)
    Returns dict(K, K_carnot, ratio).
    Example: freezer_vs_carnot(60, 192, -18, 23)['ratio']   # -> 0.514
    """
    K = P_removed / P_electric
    T_C = C_to_K(T_inside_C)
    T_H = C_to_K(T_room_C)
    K_carnot = T_C / (T_H - T_C)
    return {'K': K, 'K_carnot': K_carnot, 'ratio': K / K_carnot}


# %% Entropy   [compendium: second-entropy, second-entropy-law, second-ts, second-reversible]
def entropy_change_isothermal(Q, T):
    """Entropy change when heat Q flows in reversibly at constant temperature (reservoir, phase change).

    Formula: dS = Q / T
    Q  heat INTO the system (J), negative if it leaves
    T  temperature (K)
    Returns dS (J/K).
    Example: entropy_change_isothermal(-560, 293.15)   # -> -1.91 J/K
    """
    return Q / T


def entropy_isothermal_gas(n, V1, V2):
    """Entropy change of n mol ideal gas from V1 to V2 at the same temperature (also free expansion).

    Formula: dS = n R ln(V2/V1)
    n  amount (mol), V1, V2 volumes (only the ratio counts)
    Returns dS (J/K).
    Example: entropy_isothermal_gas(1.0, 1, 2)   # -> 5.76 J/K
    """
    return float(n * R * np.log(V2 / V1))


def entropy_heating(m, c, T1, T2):
    """Entropy change when a mass is heated from T1 to T2 (no phase change).

    Formula: dS = integral m c dT / T = m c ln(T2/T1)
    m  mass (kg), c specific heat (J/(kg K)), T1, T2 temperatures (K)
    Returns dS (J/K).
    Example: entropy_heating(0.050, 4190, 273.15, 293.15)   # -> 14.8 J/K
    """
    return float(m * c * np.log(T2 / T1))


def entropy_phase_change(m, L, T):
    """Entropy change of a phase change (melting/boiling) at constant temperature.

    Formula: dS = m L / T   (negative m L for freezing/condensing)
    m  mass (kg), L latent heat (J/kg), T temperature of the phase change (K)
    Returns dS (J/K).
    Example: entropy_phase_change(0.050, 335e3, 273.15)   # -> 61.3 J/K
    """
    return m * L / T


def entropy_ideal_gas(n, C_V, T1, T2, V1, V2):
    """Entropy change of an ideal gas between any two states.

    Formula: dS = n C_V ln(T2/T1) + n R ln(V2/V1)
    n  amount (mol), C_V (J/(mol K)), T1, T2 (K), V1, V2 (only the ratio counts)
    Returns dS (J/K).
    Example: entropy_ideal_gas(1.0, 1.5 * R, 300, 600, 1, 1)   # -> 8.64 J/K
    """
    return float(n * C_V * np.log(T2 / T1) + n * R * np.log(V2 / V1))


def entropy_heat_flow(Q, T_hot, T_cold):
    """Total entropy change when heat Q flows from a reservoir at T_hot to one at T_cold.

    Formula: dS_total = -Q/T_hot + Q/T_cold  (> 0 when T_hot > T_cold: allowed)
    Q       heat that flows (J, positive)
    T_hot, T_cold  reservoir temperatures (K)
    Returns dS_total (J/K).
    Example: entropy_heat_flow(1000, 400, 300)   # -> 0.833 J/K
    """
    return -Q / T_hot + Q / T_cold


def entropy_mixing(m1, c1, T1, m2, c2, T2):
    """Mix two bodies in an insulated container: final temperature and total entropy change.

    Formula: T_f = (m1c1T1 + m2c2T2)/(m1c1 + m2c2),  dS = m1c1 ln(T_f/T1) + m2c2 ln(T_f/T2)
    m1, c1, T1  first body (kg, J/(kg K), K)
    m2, c2, T2  second body
    Returns (T_f in K, dS_total in J/K).
    Example: entropy_mixing(1.0, 4190, 353.15, 1.0, 4190, 293.15)   # -> (323.15, 36.3)
    """
    T_f = (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2)
    dS = m1 * c1 * np.log(T_f / T1) + m2 * c2 * np.log(T_f / T2)
    return T_f, float(dS)


def heat_from_TS(T, S1, S2):
    """Heat along a horizontal (isothermal) line in a TS-diagram: area under the curve.

    Formula: Q = T (S2 - S1)
    T  temperature (K), S1, S2 entropies (J/K)
    Returns Q (J).
    Example: heat_from_TS(600, 2.0, 4.0)   # -> 1200 J
    """
    return T * (S2 - S1)


# %% Enthalpy   [compendium: pump-enthalpy]
def enthalpy(E, p, V):
    """Enthalpy H = E + pV (a state function; dH = Q at constant pressure).

    Formula: H = E + p V
    E  internal energy (J), p pressure (Pa), V volume (m^3)
    Returns H (J).
    Example: enthalpy(1000, 1.0e5, 0.002)   # -> 1200 J
    """
    return E + p * V


def enthalpy_change(dE, p, dV, V=0.0, dp=0.0):
    """Change in enthalpy for small changes.

    Formula: dH = dE + p dV + V dp   (constant p: dH = dE + p dV = Q)
    dE  change in internal energy (J), p pressure (Pa), dV volume change (m^3)
    V, dp  volume and pressure change (only needed if p changes)
    Returns dH (J).
    Example: enthalpy_change(2088e3, 101325, 1.70 - 0.001)   # -> 2.26e6 J
    """
    return dE + p * dV + V * dp


# %% Real heat pump in the ph-diagram   [compendium: pump-ph, pump-example, pump-real, pump-cycle]
def heat_pump_ph(h1, h2, h3, m=1.0):
    """Heats, work and COPs of a heat pump from enthalpies read off a ph-diagram.

    1->2 compressor, 2->3 condenser (heat to the house), 3->4 valve (h4 = h3), 4->1 evaporator.
    Formula: Q_H = m(h3 - h2) < 0,  Q_C = m(h1 - h3) > 0,  W = Q_H + Q_C = -m(h2 - h1)
             K_P = (h2 - h3)/(h2 - h1),  K_R = (h1 - h3)/(h2 - h1)
    h1  after the evaporator / before the compressor (kJ/kg or J/kg)
    h2  after the compressor
    h3  after the condenser (= h4)
    m   mass of refrigerant (kg)
    Returns dict(Q_H, Q_C, W, K_P, K_R) in the units of h times kg.
    Example: heat_pump_ph(415, 470, 260)['K_P']   # -> 3.82
    """
    h4 = h3                           # expansion valve: h constant
    Q_H = m * (h3 - h2)               # condenser, heat leaves the refrigerant
    Q_C = m * (h1 - h4)               # evaporator, heat taken from outside
    W = Q_H + Q_C                     # cycle: dE = 0 so W = Q (negative: work done on it)
    K_P = Q_H / W
    K_R = -Q_C / W
    return {'Q_H': Q_H, 'Q_C': Q_C, 'W': W, 'K_P': K_P, 'K_R': K_R}


def refrigerant_mass_flow(P, dh):
    """Mass of refrigerant per second for a given heating (or cooling) power.

    Formula: m_dot = P / dh,  heating: dh = h2 - h3,  cooling: dh = h1 - h4
    P   power (kW, with dh in kJ/kg; or W with J/kg)
    dh  enthalpy change per kg in the condenser (heating) or evaporator (cooling)
    Returns m_dot (kg/s).
    Example: refrigerant_mass_flow(10, 470 - 260)   # -> 0.0476 kg/s
    """
    return P / dh


def heat_pump_electric_power(P_heat, K_P):
    """Electric (compressor) power needed to deliver a heating power with a heat pump.

    Formula: P_el = P_heat / K_P   (the rest, P_heat - P_el, comes from outside)
    P_heat  heating power (W), K_P heat pump COP
    Returns P_el (W).
    Example: heat_pump_electric_power(10e3, 3.82)   # -> 2618 W
    """
    return P_heat / K_P


# %% Symbolic helper
def first_law_symbolic():
    """First law with sympy (notebook style). Edit the known values for a new problem.

    Default: lecture 3 two-path example, path a-c-d: W_acd = 90 J and dE = 510 J, find Q.
    Returns Q (J).
    Example: first_law_symbolic()   # -> 600 J
    """
    Q, W, dE = sp.symbols('Q W dE')
    eq = sp.Eq(dE, Q - W)
    known = {W: 90, dE: 510}
    print('Equation:', eq, '  known:', known)
    sol = sp.solve(eq.subs(known), Q)
    print('Q =', sol)
    return float(sol[0])


# %% Seasonal COP, and heat pump vs gas   [compendium: pump-ideal, second-fridge]
def scop(P_heat, hours, cop):
    """Seasonal coefficient of performance from a table of periods (heating power, hours, COP).

    Formula: Q = sum P_i t_i,  W_el = sum P_i t_i / COP_i,  SCOP = Q / W_el
    P_heat list of heating powers (kW), hours list of hours per year, cop list of COPs
    Returns (SCOP, Q (kWh), W_el (kWh)).
    Example: scop([6, 4, 2], [1000, 2000, 3000], [2.7, 3.6, 4.7])   # -> (3.50, 20000 kWh, 5721 kWh)
    """
    Q = [P * t for P, t in zip(P_heat, hours)]
    W = [q / k for q, k in zip(Q, cop)]
    return sum(Q) / sum(W), sum(Q), sum(W)


def heat_pump_vs_gas_plant_efficiency(SCOP, grid_efficiency=0.9, boiler_efficiency=1.0):
    """Power plant efficiency at which a heat pump on gas-made electricity uses as much gas as a gas boiler.

    Formula: heat per gas energy: heat pump eta_plant * eta_grid * SCOP, boiler eta_boiler
             =>  eta_plant = eta_boiler / (eta_grid * SCOP)
    Returns eta_plant (0..1); real plants above it make the heat pump the better choice.
    Example: heat_pump_vs_gas_plant_efficiency(3.5)   # -> 0.317
    """
    return boiler_efficiency / (grid_efficiency * SCOP)


# %% Worked examples
if __name__ == "__main__":
    print('=== FIRST LAW ===')
    print('--- Flashcard: isobaric 2.0e5 Pa, 3.0 L -> 5.0 L, Q = 1000 J ---')
    W = work_isobaric(2.0e5, 3.0e-3, 5.0e-3)
    print(f'W = {W:.0f} J, dE = {first_law_dE(1000, W):.0f} J   (compendium answer: 600 J)')

    print('\n--- Lecture 3: two paths a-b-d and a-c-d (Q_ab = 150 J, Q_bd = 600 J) ---')
    dE_ab = first_law_dE(150, 0)                        # isochoric: W = 0
    W_bd = work_isobaric(8.0e4, 2.0e-3, 5.0e-3)
    dE_abd = first_law_dE(150 + 600, 0 + W_bd)
    W_acd = work_isobaric(3.0e4, 2.0e-3, 5.0e-3) + 0    # ac isobaric, cd isochoric
    Q_acd = first_law_Q(dE_abd, W_acd)                  # same end states, same dE
    print(f'dE_ab = {dE_ab:.0f} J, dE_abd = {dE_abd:.0f} J, Q_acd = {Q_acd:.0f} J'
          f'   (compendium answer: 150, 510, 600 J)')
    first_law_symbolic()

    print('\n--- Exam May 2017, Q14: isobaric V1 -> 2V1, then straight line to (3V1, 2p1), diatomic ---')
    print('Units: p1 = V1 = 1 and nR = 1, so W and Q come out in units of p1*V1 and T in p1V1/(nR)')
    rows = cycle_table([1, 2, 3], [1, 1, 2], ['isobaric', 'line'], C_V=2.5 * R, n=1 / R, closed=False)
    print('W = 2.5 p1V1 (A), T after isobar = 2 (B), final T = 6 p1V1/(nR) (D), Q1 = 3.5 p1V1 (G), '
          'Q2 = 11.5 > 0 (H)   (compendium answer: A, B, D, G, H)')

    print('\n--- Flashcard: isothermal expansion 2.0 mol, 300 K, 10 L -> 30 L ---')
    print(process_isothermal(2.0, 300, 10, 30), '  (compendium answer: W = Q = 5480 J)')

    print('\n--- Lecture 3 (OpenStax 3.7): car engine, adiabatic 240 cm^3 -> 40 cm^3, gamma 1.4 ---')
    p2 = adiabatic_p2(1.00e5, 240, 40, 1.4)
    T2 = adiabatic_T2(293.15, 240, 40, 1.4)
    W = work_adiabatic(1.00e5, 240e-6, p2, 40e-6, 1.4)
    print(f'p2 = {p2:.3g} Pa, T2 = {T2:.0f} K, W = {W:.1f} J   (compendium answer: 1.23 MPa, 600 K, -62.9 J)')

    print('\n--- Exam June 2025, Q18: ball, air gamma 1.40 at 20.0 C, volume down 10 % adiabatically ---')
    T2 = adiabatic_T2(C_to_K(20.0), 1.0, 0.900, 1.40)
    print(f'T2 = {T2:.1f} K = {K_to_C(T2):.1f} C   (compendium answer: 305.8 K = 32.6 C)')

    print('\n--- Exam December 2024, Q15: 0.78 mol diatomic at 1.5e3 Pa cooled from 74 C until V = 0.85 m^3 ---')
    T2 = 1.5e3 * 0.85 / (0.78 * R)                      # pV = nRT
    res = process_isobaric(0.78, C_to_K(74), T2, 2.5 * R)
    print(f'T2 = {T2:.1f} K, Q = {res["Q"]:.0f} J, dE = {res["dE"]:.0f} J, W = {res["W"]:.0f} J'
          f'   (compendium answer: Q = -3.4 kJ)')

    print('\n=== CYCLES FROM EXAMS ===')
    print('--- Exam December 2024, Q14: A(2,4) -> B(6,5) line, B -> C(6,3), C -> D(2,2) line, D -> A ---')
    cycle_table([2, 6, 6, 2], [4, 5, 3, 2], ['line', 'isochoric', 'line', 'isochoric'])
    print('W_AB > 0 (A), Q_BC < 0 (D), W_CD < 0 (F), Q_DA > 0 (G)   (compendium answer: A, D, F, G)')

    print('\n--- Exam August 2017, Q12-Q15: monatomic, n = 1.50 mol, ab isobaric, bc isothermal, '
          'cd isochoric, da adiabatic ---')
    n = 1.50
    gamma = 5 / 3
    T_b = C_to_K(120)
    V_a, V_b, V_c = 1.0e-3, 1.5e-3, 2.50e-3
    V_d = V_c
    T_c = T_b                                            # isothermal bc
    p_c = n * R * T_c / V_c                              # Q13
    T_a = T_b * V_a / V_b                                # isobaric ab: V/T constant
    T_d = adiabatic_T2(T_a, V_a, V_d, gamma)             # da adiabatic (T V^(gamma-1) constant)
    p_a = p_b = n * R * T_b / V_b
    p_d = n * R * T_d / V_d
    print(f'Q13: p_c = {p_c:.3g} Pa   (compendium answer: 1.96e6 Pa)')
    cycle_table([V_a, V_b, V_c, V_d], [p_a, p_b, p_c, p_d],
                ['isobaric', 'isothermal', 'isochoric', 'adiabatic'], C_V=1.5 * R, n=n, names='abcd')
    print('Q14: heat in for ab and bc   (compendium answer: A, B)')
    e_max = carnot_efficiency(T_d, T_b)
    print(f'Q15: T_a = {T_a:.1f} K, T_d = {T_d:.1f} K (the coldest point!), '
          f'e_Carnot = 1 - T_d/T_b = {e_max:.2f}   (compendium exam solution: D, 0.64)')
    print(f'     (the Carnot section of chapter 23 instead writes 1 - 262/393 = {carnot_efficiency(T_a, T_b):.3f}, '
          f'which is the trap option A that uses T_a)')

    print('\n--- Training exam December 2024, Q15-Q17: 1.3 mol monatomic, ab isochoric, bc isobaric, '
          'cd adiabatic, da isothermal ---')
    n = 1.3
    V_a = 1.10                                           # litres, ratios only
    T_a, T_b, T_c = C_to_K(77.0), C_to_K(17.0), C_to_K(62.0)
    V_b = V_a                                            # isochoric
    V_c = V_b * T_c / T_b                                # isobaric: V/T constant
    T_d = T_a                                            # d on the isotherm through a
    V_d = adiabatic_V2_from_T(V_c, T_c, T_d, 5 / 3)      # d on the adiabat through c
    print(f'Q16: V_c = {V_c:.2f} L   (compendium answer: 1.27 L)')
    print(f'Q17: V_d = {V_d:.2f} L   (compendium answer: 1.19 L)')
    Vs = [L_to_m3(V) for V in [V_a, V_b, V_c, V_d]]
    Ts = [T_a, T_b, T_c, T_d]
    ps = [n * R * T / V for T, V in zip(Ts, Vs)]
    cycle_table(Vs, ps, ['isochoric', 'isobaric', 'adiabatic', 'isothermal'], C_V=1.5 * R, n=n, names='abcd')
    print('Q15: Q_ab < 0 (B), Q_bc > 0 (C), Q_cd = 0, Q_da < 0 (H)   (compendium answer: B, C, H)')

    print('\n--- Training exam December 2024, Q14: isothermal compression at 20 C, 560 J done ON the gas ---')
    W = -560                                             # work by the gas
    Q = W                                                # isothermal: dE = 0
    print(f'dS = {entropy_change_isothermal(Q, C_to_K(20)):.2f} J/K   (compendium answer: -1.91 J/K)')

    print('\n--- Exam June 2025, Q16-Q17: A(10,30) -> B(10,10) -> C(20,10) -> D(20,20) -> A, (V, p) ---')
    rows = cycle_table([10, 10, 20, 20], [30, 10, 10, 20], ['isochoric', 'isobaric', 'isochoric', 'line'])
    print(f'Net work = {work_closed_cycle([10, 10, 20, 20], [30, 10, 10, 20]):.0f}: refrigerator (B), '
          'W_BC > 0 (C), W_DA < 0 (F), Q_AB < 0 (H), Q_CD > 0 (I)   (compendium answer: B, C, F, H, I)')
    T_B = C_to_K(45.0)
    T_D = T_B * (20 * 20) / (10 * 10)                    # T proportional to pV
    print(f'Q17: T_D = {T_D:.1f} K = {K_to_C(T_D):.1f} C   (compendium answer: 999 C)')

    print('\n=== ENGINES, FRIDGES, CARNOT ===')
    print('--- Flashcard: engine takes 2500 J, gives off 1600 J ---')
    print(f'e = {heat_engine_efficiency_from_heats(2500, 1600):.2f}   (compendium answer: 0.36)')

    print('\n--- Lecture 4, problem 57: AB isothermal W = 700 J, BC adiabatic W = 400 J, CA gives off 100 J ---')
    Q_AB, W_AB = 700, 700                                # isothermal: Q = W
    Q_BC, W_BC = 0, 400                                  # adiabatic: Q = 0
    dE_AB, dE_BC = first_law_dE(Q_AB, W_AB), first_law_dE(Q_BC, W_BC)
    dE_CA = -(dE_AB + dE_BC)                             # cycle: total dE = 0
    Q_CA = -100
    W_CA = first_law_W(Q_CA, dE_CA)
    print(f'CA: dE = {dE_CA} J, W = {W_CA} J;  W_net = {W_AB + W_BC + W_CA} J')
    print(f'e = {heat_engine_efficiency(W_AB + W_BC + W_CA, Q_AB):.3f}   (compendium answer: 0.857)')

    print('\n--- Exam December 2024, Q16: engines in series, 1000 J in, 500 J to engine 2, 300 J out ---')
    print(f'e = {engines_in_series_efficiency(1000, [500, 300]):.2f}   (compendium answer: 7/10)')

    print('\n--- Exam December 2024, Q17: heat pump K_P = 4.3 used as refrigerator ---')
    print(f'K_R = {cop_R_from_cop_P(4.3):.1f}   (compendium answer: 3.3)')

    print('\n--- Lecture 4 (OpenStax 4.2): Carnot engine e = 0.60, T_C = 300 K, W = 300 J ---')
    T_H = carnot_T_H_from_efficiency(0.60, 300)
    Q_H, Q_C = heat_engine_heats(300, 0.60)
    print(f'T_H = {T_H:.0f} K, Q_H = {Q_H:.0f} J, |Q_C| = {Q_C:.0f} J   (compendium answer: 750 K, 500 J, 200 J)')

    print('\n--- Exam June 2025, Q19: engine between 500 K and 300 K, Q_h = 100 kJ, W = 20 kJ ---')
    print(f'e_Carnot = {carnot_efficiency(300, 500):.2f}, |Q_c| = {100 - 20} kJ, actual e = '
          f'{heat_engine_efficiency(20, 100):.2f}, K_R,Carnot = {carnot_cop_refrigerator(300, 500):.1f}, '
          f'K_P,Carnot = {carnot_cop_heat_pump(300, 500):.1f}   (compendium answer: B (0.4), H (80 kJ))')

    print('\n--- Exam December 2024, Q13: freezer at -18 C in 23 C room, 60 W in, 192 W removed ---')
    res = freezer_vs_carnot(60, 192, -18, 23)
    print(f'K = {res["K"]:.1f}, K_Carnot = {res["K_carnot"]:.2f}, ratio = {res["ratio"]:.2f}'
          f'   (compendium answer: 51 %)')

    print('\n--- Otto cycle example: compression ratio 8, gamma 1.4 ---')
    print(f'e = {otto_efficiency(8, 1.4):.3f}')

    print('\n=== ENTROPY ===')
    print('--- Exam December 2024, Q18: slow isothermal compression, reservoir at the same T (say Q = -100 J, 300 K) ---')
    dS_gas = entropy_change_isothermal(-100, 300)
    dS_res = entropy_change_isothermal(+100, 300)
    print(f'dS_gas = {dS_gas:.3f} J/K, dS_res = {dS_res:.3f} J/K, dS_universe = {dS_gas + dS_res:.3f} J/K'
          f'   (compendium answer: gas decreases, universe constant: C, E)')

    print('\n--- Exam May 2017, Q15: two isochoric + two adiabatic steps in a T-S diagram (Otto cycle) ---')
    print('Adiabatic (reversible): Q = 0 so dS = 0. Isochoric heating, e.g. 1 mol monatomic 300 K -> 600 K: '
          f'dS = {entropy_ideal_gas(1.0, 1.5 * R, 300, 600, 1, 1):.2f} J/K > 0 (heat in).')
    print('a->b adiabatic compression (A, E), b->c isochoric heat in (B), d->a heat out (H)'
          '   (compendium answer: A, B, E, H)')

    print('\n--- Lecture 4 (OpenStax 4.7): 50 g ice at 0 C melts and warms to 20 C from a 20 C reservoir ---')
    m, L_f, c = 0.050, 335e3, 4190
    T_A, T_B = 273.15, 293.15
    dS_melt = entropy_phase_change(m, L_f, T_A)
    dS_warm = entropy_heating(m, c, T_A, T_B)
    Q_res = m * L_f + m * c * (T_B - T_A)                # heat from the reservoir
    dS_res = entropy_change_isothermal(-Q_res, T_B)
    print(f'dS_ice = {dS_melt:.1f} + {dS_warm:.1f} = {dS_melt + dS_warm:.1f} J/K, dS_res = {dS_res:.1f} J/K, '
          f'dS_universe = {dS_melt + dS_warm + dS_res:.1f} J/K   (compendium answer: 76.1, -71.4, 4.7 J/K)')

    print('\n--- Lecture 5b recap, problem 61: Carnot rectangle in TS-diagram, 600 K / 300 K, S 2.0 -> 4.0 J/K ---')
    Q_H = heat_from_TS(600, 2.0, 4.0)
    Q_C = heat_from_TS(300, 4.0, 2.0)
    print(f'Q_H = {Q_H:.0f} J, Q_C = {Q_C:.0f} J, W = {Q_H + Q_C:.0f} J, e = {heat_engine_efficiency(Q_H + Q_C, Q_H):.2f}'
          f'   (compendium answer: 1200, -600, 600 J, 0.5)')

    print('\n--- Example: free expansion of 1 mol to double volume ---')
    print(f'dS = {entropy_isothermal_gas(1.0, 1, 2):.2f} J/K (Q = 0, W = 0, dE = 0, but dS > 0)')

    print('\n--- Example: 1 kg water at 80 C mixed with 1 kg at 20 C ---')
    T_f, dS = entropy_mixing(1.0, 4190, C_to_K(80), 1.0, 4190, C_to_K(20))
    print(f'T_f = {K_to_C(T_f):.1f} C, dS_total = {dS:.1f} J/K > 0 (irreversible)')

    print('\n=== HEAT PUMPS AND ENTHALPY ===')
    print('--- Lecture 5b: h1 = 415, h2 = 470, h3 = h4 = 260 kJ/kg, 10 kW heating ---')
    res = heat_pump_ph(415, 470, 260)
    print(f'Q_H = {res["Q_H"]:.0f} kJ, Q_C = {res["Q_C"]:.0f} kJ, W = {res["W"]:.0f} kJ, K_P = {res["K_P"]:.2f}, '
          f'K_R = {res["K_R"]:.2f}   (compendium answer: -210, 155, -55 kJ, 3.8, 2.8)')
    m_dot = refrigerant_mass_flow(10, 470 - 260)
    print(f'mass flow = {m_dot * 1e3:.1f} g/s   (compendium answer: 47.6 g/s)')
    P_el = heat_pump_electric_power(10, res['K_P'])
    print(f'electric power = {P_el:.1f} kW, from outside = {10 - P_el:.1f} kW   (compendium answer: 2.6 kW, 7.4 kW)')

    print('\n--- Flashcard: h1 = 420, h2 = 450, h3 = 250 kJ/kg ---')
    res = heat_pump_ph(420, 450, 250)
    print(f'K_P = {res["K_P"]:.2f}, K_R = {res["K_R"]:.2f}   (compendium answer: 6.67, 5.67)')

    print('\n--- Floor heating (35 C) vs radiators (55 C), outdoor 0 C: Carnot heat pump COP ---')
    print(f'K_P = {carnot_cop_heat_pump(C_to_K(0), C_to_K(35)):.1f} vs {carnot_cop_heat_pump(C_to_K(0), C_to_K(55)):.1f}'
          f'   (compendium answer: 8.8 vs 6.0)')

    print('\n--- Boiling 1 kg water at 1 atm: enthalpy vs internal energy ---')
    n_steam = 1.0 / 0.018015
    V_steam = n_steam * R * 373.15 / 101325
    pdV = 101325 * (V_steam - 0.001)
    dH = 1.0 * 2260e3                                    # Q at constant p
    dE = dH - pdV
    print(f'V_steam = {V_steam:.2f} m^3, p dV = {pdV / 1e3:.0f} kJ, dH = {dH / 1e3:.0f} kJ, dE = {dE / 1e3:.0f} kJ'
          f'   (compendium answer: 1.70 m^3, 172 kJ, 2260 kJ, 2088 kJ)')

    print('\n--- Heat pump problems (lecture 5), problem 1: Carnot heat pump 263 K -> 308 K delivering 10 kW ---')
    K_C = carnot_cop_heat_pump(263, 308)
    print(f'K_P = {K_C:.2f}, P_el = {10 / K_C:.2f} kW, P_C = {10 - 10 / K_C:.2f} kW')

    print('\n--- Heat pump problems, problem 3: SCOP (COP read from the graph: about 2.7, 3.6, 4.7) ---')
    S, Q_year, W_year = scop([6, 4, 2], [1000, 2000, 3000], [2.7, 3.6, 4.7])
    print(f'Q = {Q_year:.0f} kWh, W_el = {W_year:.0f} kWh, SCOP = {S:.2f}')

    print('\n--- Heat pump problems, problem 4: SCOP 3.5, 10 % grid loss, 100 % gas boiler ---')
    print(f'break-even power plant efficiency = {heat_pump_vs_gas_plant_efficiency(3.5):.3f} (gas plants: about 0.4-0.6)')
