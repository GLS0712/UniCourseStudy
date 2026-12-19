"""
Constants and unit conversions for 10060 Physics.

Every other file starts with `from constants import *`, so these names are
available everywhere. The values are the ones the course uses (see the
compendium, "Constants and SI prefixes"). If an exam question gives another
value (for example g = 9.81 or 9.8), pass it to the function instead:
    projectile_range(15, 45, g=9.81)
"""
import numpy as np

# %% Mechanics
g = 9.82            # m/s^2, gravitational acceleration in Denmark (the lectures use 9.82)
G = 6.674e-11       # N m^2/kg^2, gravitational constant
M_earth = 5.97e24   # kg
R_earth = 6370e3    # m
M_moon = 7.35e22    # kg
R_moon = 1737e3     # m
M_sun = 1.99e30     # kg
AU = 1.50e11        # m, Earth-Sun distance
c = 2.998e8         # m/s, speed of light

# %% Heat and gases
R = 8.314           # J/(mol K), gas constant
k_B = 1.381e-23     # J/K, Boltzmann constant
N_A = 6.022e23      # 1/mol, Avogadro's number
sigma_SB = 5.670e-8 # W/(m^2 K^4), Stefan-Boltzmann constant
atm = 1.013e5       # Pa, one standard atmosphere
c_water = 4190      # J/(kg K), specific heat of water (some tasks use 4186)
c_ice = 2100        # J/(kg K)
L_f_water = 334e3   # J/kg, heat of fusion (melting) of water
L_v_water = 2256e3  # J/kg, heat of vaporisation of water
rho_water = 1000    # kg/m^3
rho_air = 1.2       # kg/m^3
u = 1.661e-27       # kg, atomic mass unit

# %% Electromagnetism
e = 1.602e-19       # C, elementary charge
m_e = 9.11e-31      # kg, electron mass
m_p = 1.67e-27      # kg, proton mass
epsilon_0 = 8.854e-12        # C^2/(N m^2), vacuum permittivity
k_e = 1 / (4 * np.pi * epsilon_0)  # N m^2/C^2, Coulomb's constant (8.988e9)
mu_0 = 4 * np.pi * 1e-7      # T m/A, vacuum permeability


# %% Unit conversions
def kmh_to_ms(v_kmh):
    """km/h to m/s: divide by 3.6.
    Example: kmh_to_ms(72)   # -> 20.0 m/s
    """
    return v_kmh / 3.6


def ms_to_kmh(v_ms):
    """m/s to km/h: multiply by 3.6.
    Example: ms_to_kmh(20)   # -> 72.0 km/h
    """
    return v_ms * 3.6


def deg_to_rad(angle_deg):
    """Degrees to radians. numpy's sin, cos and tan always want radians.
    Example: deg_to_rad(30)   # -> 0.5236 rad
    """
    return angle_deg * np.pi / 180


def rad_to_deg(angle_rad):
    """Radians to degrees.
    Example: rad_to_deg(np.pi / 2)   # -> 90.0 degrees
    """
    return angle_rad * 180 / np.pi


def rpm_to_rad_s(rpm):
    """Revolutions per minute to angular velocity: omega = 2*pi*rpm/60.
    Example: rpm_to_rad_s(3000)   # -> 314.2 rad/s
    """
    return 2 * np.pi * rpm / 60


def C_to_K(T_C):
    """Celsius to kelvin: T_K = T_C + 273.15. Always do this before pV = nRT,
    Carnot, radiation and entropy.
    Example: C_to_K(25)   # -> 298.15 K
    """
    return T_C + 273.15


def K_to_C(T_K):
    """Kelvin to Celsius.
    Example: K_to_C(300)   # -> 26.85 degrees C
    """
    return T_K - 273.15


def L_to_m3(V_L):
    """Litres to cubic metres: 1 L = 1e-3 m^3.
    Example: L_to_m3(3.20)   # -> 0.0032 m^3
    """
    return V_L * 1e-3


def atm_to_Pa(p_atm):
    """Atmospheres to pascal: 1 atm = 1.013e5 Pa.
    Example: atm_to_Pa(1.35)   # -> 136755 Pa
    """
    return p_atm * atm


def eV_to_J(E_eV):
    """Electronvolt to joule: 1 eV = 1.602e-19 J.
    Example: eV_to_J(17.6e6)   # -> 2.82e-12 J
    """
    return E_eV * e


if __name__ == "__main__":
    # Quick checks from the compendium: if one fails, a constant is mistyped.
    print('G*M_earth/R_earth^2 =', G * M_earth / R_earth**2, 'm/s^2 (should be about 9.82)')
    print('N_A*k_B =', N_A * k_B, 'J/(mol K) (should be R = 8.314)')
    print('1/sqrt(epsilon_0*mu_0) =', 1 / np.sqrt(epsilon_0 * mu_0), 'm/s (should be c)')
    print('72 km/h =', kmh_to_ms(72), 'm/s')
    print('3000 rpm =', round(rpm_to_rad_s(3000), 1), 'rad/s')
