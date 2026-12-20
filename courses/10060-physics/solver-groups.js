// The subcategories inside each Solver topic: which calculators go together, in which order. This is the one
// place that decides where a calculator is shown (features/solver/solver.js moves the cards into these groups).
//
// For each topic (the id of its <section class="module"> in solver.js), an ordered list of groups:
//   id     short id, unique in the topic (saved as the open subcategory, and used in solver-links labels)
//   title  the heading and the button shown for it
//   note   optional one line under the heading
//   items  the calculators, in order. Each is either
//            - the data-card="..." key of a hand-written card in solver.js, or
//            - the id of a formula card in formulas.js.
// To add a calculator, put its key or id in the items of the group it belongs to. A card that is in no group
// is still shown, in "More calculators" at the end of its topic, and `npm run check` lists it until it has a
// group. Topics with no entry here (Constants, Past exams) are shown as they are.
SOLVERS['10060'].groups = {
  'mod-kinematics': [
    { id: 'motion-1d', title: '1D motion & constant acceleration', note: 'SUVAT, graphs of a(t) and v(t), averages, free fall.',
      items: ['suvat', 'graph-integrator', 'kin-average', 'kin-vertical'] },
    { id: 'braking', title: 'Braking, two phases & catching up', note: 'Stopping distances, accelerate-then-brake, two objects meeting.',
      items: ['kin-braking', 'kin-two-phase', 'catch-up', 'kin-trapezoid'] },
    { id: 'projectiles', title: 'Vectors & projectiles', note: 'Components, launch and landing at any height, aiming at a point.',
      items: ['kin-components', 'projectile', 'kin-target', 'kin-height-limit'] },
    { id: 'circular-relative', title: 'Circular & relative motion', note: 'Period, ω and centripetal acceleration; rivers and crosswinds.',
      items: ['circular-relative', 'kin-circular', 'kin-river', 'kin-updown'] },
  ],
  'mod-uncertainty': [
    { id: 'propagation', title: 'Error propagation & rounding', note: 'Sums, products and powers of measurements; the 1-2-3 rounding rule.',
      items: ['error-propagation', 'unc-sum-product', 'unc-power', 'unc-round'] },
    { id: 'statistics', title: 'Measurement series & statistics', note: 'Mean, standard deviation, SDOM, instrument error, normal distribution.',
      items: ['measurement-series', 'unc-sdom', 'unc-normal'] },
    { id: 'comparing', title: 'Comparing measurements', note: 'Standard scores, two measurements, several instruments.',
      items: ['unc-score', 'unc-two', 'instruments'] },
    { id: 'fits-dimensions', title: 'Data fits & dimensional analysis',
      items: ['curve-fit', 'dimensions'] },
  ],
  'mod-forces': [
    { id: 'newton', title: "Newton's 2nd law & bodies in contact", note: 'Forces at angles, boxes pushed together or stacked.',
      items: ['force-two', 'force-boxes', 'force-stacked', 'force-train'] },
    { id: 'friction-slopes', title: 'Friction & slopes', note: 'Inclines, angled ropes on a floor, stopping on friction.',
      items: ['incline', 'force-slope-pull', 'force-floor', 'force-max-boxes', 'force-stop', 'force-stacked-slope', 'force-slope-horizontal'] },
    { id: 'pulleys', title: 'Pulleys, Atwood machines & elevators',
      items: ['pulley-atwood', 'force-movable-pulley', 'force-pulley-work', 'force-elevator-rope', 'force-slope-hanging'] },
    { id: 'circular', title: 'Circular motion & springs', note: 'Curves, the rotor, a vertical circle, conical pendulum, springs.',
      items: ['force-curves', 'force-vertical-circle', 'conical-springs', 'force-circle-spring'] },
    { id: 'drag', title: 'Drag & terminal velocity',
      items: ['drag', 'force-drag-quad', 'force-drag-lin'] },
  ],
  'mod-ode': [
    { id: 'numerical', title: 'Numerical solvers (Euler & RK4)',
      items: ['ode-solver', 'ode-euler'] },
    { id: 'oscillations', title: 'Oscillations & pendulums',
      items: ['oscillator', 'ode-pendulum', 'ode-resonance'] },
    { id: 'drag-motion', title: 'Motion with drag & the Earth tunnel',
      items: ['projectile-drag', 'ode-lin-drag', 'ode-tunnel'] },
  ],
  'mod-energy': [
    { id: 'work-power', title: 'Work, power & kinetic energy', note: 'Work done by a force, power, the work–energy theorem, hydro and wind power.',
      items: ['work-power', 'work-theorem', 'work-hydro-wind'] },
    { id: 'conservation', title: 'Energy conservation', note: 'Drops, pendulums, bungee jumps, and energy lost to friction.',
      items: ['energy-conservation', 'work-conserve', 'work-bungee', 'work-nonconservative', 'work-loop'] },
    { id: 'springs-potentials', title: 'Springs & potential energy curves',
      items: ['work-spring', 'work-spring-launch', 'lennard-jones'] },
    { id: 'momentum', title: 'Momentum, impulse & centre of mass',
      items: ['mom-impulse', 'mom-recoil', 'mom-cm'] },
    { id: 'collisions', title: 'Collisions',
      items: ['collision-1d', 'mom-ballistic', 'mom-2d'] },
  ],
  'mod-rotation': [
    { id: 'rot-motion', title: 'Rotational motion & energy', note: 'Constant angular acceleration, points on a turning body, swings.',
      items: ['rot-const-alpha', 'rot-point', 'rot-swing'] },
    { id: 'inertia-torque', title: 'Moment of inertia & torque', note: 'Building I, torque, pulleys and drums with mass, yo-yos.',
      items: ['inertia-builder', 'rot-torque', 'rot-pulley', 'rot-drum', 'rot-yoyo'] },
    { id: 'rolling', title: 'Rolling',
      items: ['rolling-race', 'rot-rolling-friction', 'rot-block-cylinder', 'rot-bowling', 'rot-pull-roll'] },
    { id: 'angular-momentum', title: 'Angular momentum',
      items: ['angmom-conservation', 'angmom-particles', 'rot-bullet-disc', 'rot-grab-rod', 'rot-rod-pivot'] },
    { id: 'flywheels', title: 'Flywheels, stress & materials',
      items: ['flywheel', 'rot-flywheel-energy', 'store-stress', 'store-hoop'] },
  ],
  'mod-thermo1': [
    { id: 'heat', title: 'Heat, phase changes & mixing', note: 'Heat capacity, latent heat, calorimetry.',
      items: ['water-heating', 'heat-q', 'heat-mix', 'heat-ice'] },
    { id: 'transfer', title: 'Expansion & heat transfer', note: 'Thermal expansion, conduction and radiation.',
      items: ['expansion-transfer', 'heat-parallel', 'heat-radiation-net'] },
    { id: 'gas', title: 'Ideal gas & kinetic theory', note: 'pV = nRT, molecular speeds, degrees of freedom, real gases.',
      items: ['ideal-gas', 'gas-molecules', 'gas-dof', 'gas-vdw', 'gas-maxwell'] },
  ],
  'mod-thermo2': [
    { id: 'first-law', title: 'First law & gas processes', note: 'ΔE = Q − W, isobaric, isochoric, isothermal and adiabatic processes.',
      items: ['first-law', 'gas-process', 'first-adiabatic', 'first-work'] },
    { id: 'pv-diagrams', title: 'pV diagrams & cycles',
      items: ['pv-builder', 'pv-cycle'] },
    { id: 'engines', title: 'Engines, fridges & heat pumps', note: 'Efficiency, COP, Carnot, the Otto cycle and the ph diagram.',
      items: ['engines', 'second-otto', 'second-freezer', 'pump-ph', 'pump-enthalpy', 'pump-scop'] },
    { id: 'entropy', title: 'Entropy',
      items: ['entropy', 'second-entropy-gas'] },
  ],
  'mod-grav': [
    { id: 'gravity', title: 'Gravity & potential energy', note: 'Force between masses, g on a planet, lifting far from the surface.',
      items: ['grav-force', 'grav-planet', 'grav-energy'] },
    { id: 'orbits', title: 'Orbits & escape',
      items: ['central-body', 'elliptical-orbit', 'grav-orbit-energy', 'grav-flyby', 'grav-two-planets'] },
  ],
  'mod-elec': [
    { id: 'charges', title: 'Point charges & superposition',
      items: ['point-charges', 'efield-coulomb'] },
    { id: 'fields', title: 'Fields, potential & charges in fields', note: 'Lines, planes and plates; charges accelerated, thrown or falling in a field.',
      items: ['field-shapes', 'circuit-accelerate', 'efield-uniform', 'charged-ball', 'efield-floor', 'efield-approach'] },
    { id: 'circuits', title: 'Current, resistance & circuits',
      items: ['circuit-current', 'resistance', 'ohm', 'circuit-transmission'] },
  ],
  'mod-mag': [
    { id: 'force-charges', title: 'Magnetic force on moving charges', note: 'Right-hand rule, circles and helices, velocity selector, mass spectrometer.',
      items: ['right-hand-rule', 'mag-charge', 'velocity-selector', 'mag-spectrometer', 'mag-orbit-charge'] },
    { id: 'wires-loops', title: 'Forces on wires & loops',
      items: ['mag-wire-loop', 'mag-parallel', 'loop-near-wire'] },
    { id: 'fields', title: 'Fields from currents', note: 'Wires, loops, solenoids and toroids.',
      items: ['b-fields', 'four-wires', 'mag-coils', 'mag-two-coils'] },
    { id: 'induction', title: 'Induction & generators', note: 'Flux, Faraday and Lenz, moving rods, generators, induced E-fields.',
      items: ['lenz-faraday', 'induct-faraday', 'induct-motional', 'induct-generator', 'induct-maxwell', 'mag-loop-in-loop', 'induct-bike-light'] },
  ],
};
