"""
10060 Physics: the whole code library in one import.

    from physics import *

gives every constant and every function from all the topic files. Each topic
file can also be imported on its own, e.g. `from rotation import *`.
Put this folder next to your notebook (or add it to sys.path) to use it in Jupyter.

Files, in course order:
    constants      constants and unit conversions
    kinematics     1D/2D motion, projectiles, circular and relative motion
    uncertainty    rounding, error propagation, series, standard score
    experiments    regression, power laws, natural scales, dimension matrix
    data_files     read Excel, CSV and text files, fit a relation to two columns
    forces         Newton's laws, friction, drag, circular dynamics
    simulation     Euler, solve_ivp, events, oscillators, drag, pendulums
    work_energy    work, kinetic energy, springs, power, energy conservation
    momentum       impulse, collisions, explosions, centre of mass
    rotation       moment of inertia, torque, rolling, angular momentum, flywheels
    heat           expansion, heat capacity, phase changes, conduction, radiation
    gas            ideal gas, kinetic theory, molecular speeds, equipartition
    thermodynamics first law, processes, cycles, engines, heat pumps, entropy
    gravitation    Newton's gravitation, orbits, escape speed
    electric       Coulomb, fields, potential, current, resistance
    magnetism      Lorentz force, fields from currents, Hall, selector
    induction      flux, Faraday, Lenz, motional emf, generators
"""
from constants import *
from kinematics import *
from uncertainty import *
from experiments import *
from data_files import *
from forces import *
from simulation import *
from work_energy import *
from momentum import *
from rotation import *
from heat import *
from gas import *
from thermodynamics import *
from gravitation import *
from electric import *
from magnetism import *
from induction import *
