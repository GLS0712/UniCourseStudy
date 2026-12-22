// Data arrays (the Solver's calculator for lists of measurements, features/solver/arrays.js): the formulas to choose from
// and the examples. The format is at the top of that file. npm run check works out the examples and compares with expect.
SOLVERS['10060'].arrays = {
  card: 'curve-fit',
  // [title, formula, its y, its x, letters that start with a value ('' = to find, for a letter that is also a constant)]
  relations: [
    ['Mass on a spring, period against mass (find k)', 'T = 2*pi*sqrt(m/k)', 'T', 'm'],
    ['Mass on a spring, period against k (find m)', 'T = 2*pi*sqrt(m/k)', 'T', 'k'],
    ['Pendulum, period against length (find g)', 'T = 2*pi*sqrt(L/g)', 'T', 'L', { g: '' }],
    ['Fall from rest, height against time (find g)', 'h = g*t^2/2', 'h', 't', { g: '' }],
    ['Fall from rest, time against height (find g)', 't = sqrt(2*h/g)', 't', 'h', { g: '' }],
    ['Constant acceleration, position against time', 'x = x0 + v0*t + a*t^2/2', 'x', 't'],
    ['Constant acceleration, velocity against time', 'v = v0 + a*t', 'v', 't'],
    ['Hooke’s law', 'F = k*x', 'F', 'x'],
    ['Friction against normal force', 'f = mu*n', 'f', 'n'],
    ['Air drag against speed', 'F = D*v^2', 'F', 'v'],
    ['Falling with drag, speed against time', 'v = vt*(1 - exp(-t/tau))', 'v', 't'],
    ['Oscillation, position against time', 'x = A*cos(w*t + phi)', 'x', 't'],
    ['Heating at constant power (find c)', 'T = T0 + P*t/(m*c)', 'T', 't'],
    ['Cooling towards room temperature', 'T = Troom + dT*exp(-t/tau)', 'T', 't'],
    ['Ideal gas, pressure against temperature (find n)', 'p = n*R*T/V', 'p', 'T', { R: 8.314462618 }],
    ['Isothermal gas, pressure against volume (find n)', 'p = n*R*T/V', 'p', 'V', { R: 8.314462618 }],
    ['Adiabatic gas, pressure against volume (find γ)', 'p = C*V^(-gamma)', 'p', 'V'],
    ['Orbit, period against radius (find the mass)', 'T = 2*pi*sqrt(r^3/(G*M))', 'T', 'r'],
    ['Force that falls with 1/r²', 'F = C/r^2', 'F', 'r'],
    ['Ohm’s law', 'V = Rr*I', 'V', 'I'],
    ['Resistance of a wire against its length', 'Rw = rho*L/S', 'Rw', 'L'],
    ['Field of a long wire against distance (find I)', 'B = mu0*I/(2*pi*r)', 'B', 'r'],
    ['Rod in a magnetic field, emf against speed', 'emf = B*l*v', 'emf', 'v'],
  ],
  examples: [
    { title: 'Exponent (June 2025, Q3)', text: 'k = np.array([1.2,1.5,2.2,2.4,3.4])\nT = np.array([2.56,2.29,1.89,1.81,1.52])', mode: 'fit', rel: 'power', x: 'k', y: 'T', expect: { α: -0.5006, C: 2.805 } },
    { title: 'Constant in a formula', text: 'L = np.array([0.20, 0.40, 0.60, 0.80, 1.00])\nT = np.array([0.90, 1.27, 1.55, 1.79, 2.01])', mode: 'fit', rel: 'own', x: 'L', y: 'T', eq: 'T = 2*pi*sqrt(L/g)', letters: { g: '' }, expect: { g: 9.806 } },
    { title: 'Value for every row', text: 'm = np.array([0.10, 0.20, 0.30, 0.40])\nT = np.array([0.444, 0.628, 0.770, 0.889])', mode: 'rows', req: 'T = 2*pi*sqrt(m/k)', letters: { k: '' }, expect: { mean: 20.009 } },
    { title: 'Area under v(t)', text: 't = np.array([0, 1, 2, 3, 4])\nv = np.array([0, 2.0, 3.5, 4.5, 5.0])', mode: 'area', x: 't', y: 'v', expect: { area: 12.5 } },
  ],
  // The Python library's functions for the same calculations (a function that isn't there is left out)
  py: ['data_files.py:fit_relation', 'data_files.py:compare_relations', 'experiments.py:fit_curve', 'data_files.py:solve_rows', 'data_files.py:area_under', 'data_files.py:slope_of', 'data_files.py:column_statistics', 'data_files.py:get_columns', 'experiments.py:fit_power_law', 'experiments.py:fit_line'],
};
