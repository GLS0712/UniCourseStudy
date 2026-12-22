// How the boxes of the longer calculators in the 10060 Solver are grouped: the values of one object (or of before and
// after) in one row, so a wrong number stands out, and results apart from what you fill in. It only moves boxes; the
// equations are in formulas.js, formulas-basics.js and solver.js. The key is a formula card's id, or a hand-written
// card's data-card key (then the names are input ids). The format is under "layout" in features/solver/formulas.js.
// Run `npm run check` after a change: it finds values that are missing, twice in a layout, or not in the card.
SOLVERS['10060'].layout = (() => {
  const rad = Math.PI / 180;
  const NA = '-';   // no box in this cell
  const beforeAfter = (cols, before, after) => ({ title: 'Before and after', cols, rows: [['Before', ...before], ['After', ...after]] });

  return {
    // ---------------- Kinematics ----------------
    'kin-braking': { groups: [
      { title: 'What you know', items: ['v0', 'ab', 'tr'] },
      { title: 'Stopping', cols: ['Time', 'Distance'], rows: [['Reaction', NA, 'dr'], ['Braking', 'tb', 'db'], ['Total', NA, 'dtot']] },
      { title: 'Is there an obstacle?', items: ['Dp', 'vhit'] },
    ] },
    'kin-vertical': { eqs: 'groups', groups: [
      { title: 'The throw', items: ['v0', 'h0'] },
      { title: 'At time t', items: ['t', 'y', 'vy'] },
      { title: 'At the top', items: ['ttop', 'H'] },
      { title: 'When it lands', items: ['tl', 'vl'] },
    ] },
    'kin-height-limit': { groups: [
      { title: 'Heights and range', items: ['htop', 'y0', 'L'] },
      { title: 'Times', items: ['tup', 'tdn', 'Tt'] },
      { title: 'Launch velocity', items: ['v0x', 'v0y', 'v0', 'th'] },
    ] },
    'kin-circular': { groups: [
      { title: 'The circle', items: ['r', 'T', 'f', 'w', 'vt'] },
      { title: 'Acceleration towards the centre', items: ['ac', 'ag'] },
      { title: 'When the speed changes', items: ['atg', 'atot', 's'] },
    ] },
    'kin-river': { groups: [
      { title: 'What you know', items: ['vb', 'vr', 'w'] },
      { title: 'Aiming straight across (it drifts)', items: ['t1', 'dft', 'vg'] },
      { title: 'Going straight across (aiming upstream)', items: ['beta', 't2', 'vg2'] },
    ] },
    'kin-trapezoid': { groups: [
      { title: 'The three parts of the trip', cols: ['Acceleration', 'Time', 'Distance'], rows: [['Speeding up', 'a1', 't1', 'd1'], ['Top speed', '=0', 't2', 'd2'], ['Braking', 'a2', 't3', 'd3']] },
      { title: 'Whole trip', items: ['vm', 'D', 'Tt'] },
    ] },
    'kin-two-phase': { groups: [
      { title: 'The two parts of the trip', cols: ['Acceleration', 'Time'], rows: [['Speeding up', 'a1', 't1'], ['Braking', 'a2', 't2']] },
      { title: 'Whole trip', items: ['vm', 'D', 'Tt'] },
    ] },
    'bb-projectile-t': { groups: [
      { title: 'Launch', items: ['v0', 'th', 'y0'] },
      { title: 'At time t', items: ['t'] },
      { title: 'Horizontal and vertical', cols: ['Position', 'Velocity'], rows: [['Horizontal', 'x', 'vx'], ['Vertical', 'y', 'vy']] },
      { title: 'Speed at t', items: ['sp'] },
    ] },

    // ---------------- Uncertainty ----------------
    'unc-sum-product': { groups: [
      { title: 'The two measurements', cols: ['Value', 'Uncertainty'], rows: [['First', 'x', 'dx'], ['Second', 'y', 'dy']] },
      { title: 'Sum and difference', items: ['s', 'ds', 'dsd'] },
      { title: 'Product and quotient', cols: ['Value', 'Uncertainty'], rows: [['Product', 'p', 'dp'], ['Quotient', 'q', 'dq']] },
    ] },

    // ---------------- Forces ----------------
    'force-two': { groups: [
      { title: 'The two forces', cols: ['Size', 'Direction'], rows: [['Force 1', 'F1', 't1'], ['Force 2', 'F2', 't2']],
        check: { title: 'Its x and y part', f: ([F, t]) => `${(F * Math.cos(t * rad)).toPrecision(4)}, ${(F * Math.sin(t * rad)).toPrecision(4)} N` } },
      { title: 'Net force', items: ['Fx', 'Fy', 'Fn'] },
      { title: 'The body', items: ['m', 'a', 'w'] },
    ] },
    'force-slope-pull': { groups: [
      { title: 'The body on the slope', items: ['m', 'th', 'mu', 'n', 'Fs'] },
      { title: 'Pulled up the slope', items: ['F', 'a'] },
      { title: 'Sliding down', items: ['ad', 'Fd'] },
      { title: 'Standing still', items: ['mus', 'thm'] },
    ] },
    'force-floor': { groups: [
      { title: 'The body and the pull', items: ['m', 'mu', 'F', 'ang'] },
      { title: 'What happens', items: ['n', 'fk', 'a'] },
      { title: 'Least force that keeps it moving', items: ['amin', 'Fmin'] },
    ] },
    'force-stacked': { groups: [
      { title: 'The two blocks', cols: ['Mass', 'Acceleration if it slips'], rows: [['Top', 'm1', 'atop'], ['Bottom', 'm2', 'abot']] },
      { title: 'Pull and friction between them', items: ['F', 'mus', 'muk'] },
      { title: 'Do they move together? (yes if f_needed ≤ f_max)', items: ['acm', 'fneed', 'fmax'] },
    ] },
    'force-pulley-work': { groups: [
      { title: 'The two bodies', cols: ['Mass', 'Total work on it'], rows: [['Box', 'm1', 'W1'], ['Hanging', 'm2', 'W2']] },
      { title: 'Friction and distance', items: ['mu', 'd'] },
      { title: 'Motion', items: ['a', 'T', 'v'] },
    ] },
    'force-movable-pulley': { groups: [
      { title: 'The two bodies', cols: ['Mass', 'Acceleration'], rows: [['Box', 'm1', 'a1'], ['Hanging', 'm2', 'a2']] },
      { title: 'String and friction', items: ['T', 'muc'] },
    ] },
    'force-drag-quad': { groups: [
      { title: 'Drag', items: ['rho', 'CD', 'A', 'D', 'v', 'f'] },
      { title: 'Falling: terminal velocity', items: ['m', 'vt'] },
      { title: 'On a slope', items: ['th', 'vs'] },
      { title: 'Same shape, another mass', items: ['m2', 'vt2'] },
    ] },
    'force-train': { groups: [
      { title: 'Masses of the blocks', items: ['mA', 'mB', 'mC'] },
      { title: 'Pull, friction and direction', items: ['F', 'mu', 'phi'] },
      { title: 'Results', items: ['a', 'TAB', 'TBC'] },
    ] },
    'force-circle-spring': { groups: [
      { title: 'Rotation', items: ['T', 'w'] },
      { title: 'Mass on a spring', items: ['m', 'k', 'L0', 'Rr', 'Fs'] },
      { title: 'Coin on a turntable', items: ['mus', 'rc', 'Tmin'] },
    ] },

    // ---------------- Equations of motion ----------------
    'ode-lin-drag': { groups: [
      { title: 'The body', items: ['m', 'k', 'vt', 'tau'] },
      { title: 'Falling from rest', items: ['h', 'tf'] },
      { title: 'Thrown straight up', items: ['v0', 'ttop', 'ytop'] },
    ] },
    'bb-shm': { groups: [
      { title: 'Spring and mass', items: ['k', 'm'] },
      { title: 'How fast it swings', items: ['w', 'Tp', 'f'] },
      { title: 'How far it swings', items: ['A', 'vmax', 'amax', 'Em'] },
    ] },

    // ---------------- Work, energy & momentum ----------------
    'bb-energy-multi': {
      short: { 0: 'ΔK + W_μ + W_f = −ΔU', 1: 'ΔU = g·d·Σ m·sinθ', 2: 'M_eff = Σ m·(1 + β), and the pulley’s β_p·m_p', 3: 'ΔK = ½·M_eff·(v² − v₀²)', 4: 'W_μ = μ·g·d·Σ m·cosθ (only bodies that slide)', 5: 'ΔK + W_μ + W_f = −ΔU' },
      groups: [
        { title: 'The bodies', note: 'θ is the angle of the body’s path above horizontal: +30° is up a 30° slope, −30° is down it. β = I/(m·R²) is its shape if it rolls.', optional: true, cols: ['Mass', 'How it moves (θ)', 'Does it roll? (β)'],
          rows: [['Body 1', 'm1', 'th1', 'be1'], ['Body 2', 'm2', 'th2', 'be2'], ['Body 3', 'm3', 'th3', 'be3'], ['Pulley', 'mq', '=turns with the cord', 'bq']],
          check: { title: 'Its ΔU = m·g·d·sinθ', unit: 'J', f: ([m, th], v, g) => th === undefined ? '' : m * g * v.d * Math.sin(th * rad) } },
        { title: 'The motion, the same for all bodies', note: 'Constant speed: give v the same value as v₀ (for example both 0).', items: ['d', 'v0', 'v', 'a'] },
        { title: 'Energy lost (leave at 0 if there is none)', note: 'μ acts on every body that slides, with the normal force m·g·cosθ. A body that hangs or rolls loses nothing to it.', items: ['mu', 'Wk', 'Wf'] },
        { title: 'Totals, to check your own calculation', items: ['dU', 'dK', 'Mef'] },
      ] },
    'bb-energy-balance': { groups: [
      beforeAfter(['Speed', 'Height'], ['v1', 'h1'], ['v2', 'h2']),
      { title: 'The body', items: ['m', 'Wo'] },
    ] },
    'bb-energies': { groups: [
      { title: 'Kinetic energy', items: ['m', 'v', 'K'] },
      { title: 'Gravity', items: ['h', 'Ug'] },
      { title: 'Spring', items: ['k', 'x', 'Us'] },
    ] },
    'bb-work-area': { groups: [
      { title: 'The piece of the graph', cols: ['Position', 'Force'], rows: [['Start', 'x1', 'F1'], ['End', 'x2', 'F2']] },
      { title: 'Work', items: ['W'] },
    ] },
    'work-theorem': { groups: [
      { title: 'The body', items: ['m'] },
      beforeAfter(['Speed', 'Kinetic energy'], ['v1', 'K1'], ['v2', 'K2']),
      { title: 'Work and momentum', items: ['Wt', 'p2'] },
    ] },
    'work-power': { groups: [
      { title: 'Work of a force', items: ['F', 's', 'phi', 'W'] },
      { title: 'Average power', items: ['t', 'P'] },
      { title: 'Power at speed v', items: ['v', 'Pv'] },
      { title: 'Lifting', items: ['m', 'h', 'Pc'] },
    ] },
    'work-spring': { groups: [
      { title: 'Force and energy at stretch x', items: ['k', 'x', 'F', 'U'] },
      { title: 'Work from x₁ to x₂', items: ['x1', 'x2', 'Ws'] },
      { title: 'Pulled at both ends', items: ['dA', 'dB', 'Fb'] },
    ] },
    'work-spring-launch': { groups: [
      { title: 'Spring and mass', items: ['k', 'm'] },
      { title: 'The spring launches it', items: ['x', 'v', 'hl'] },
      { title: 'It drops onto the spring', items: ['hd', 'dc'] },
      { title: 'It hangs from the spring', items: ['hlow', 'heq'] },
    ] },
    'work-conserve': { groups: [
      { title: 'Drop', items: ['v0', 'h', 'v'] },
      { title: 'Pendulum', items: ['L', 'th', 'vb'] },
      { title: 'Water out of a hole (Torricelli)', items: ['hw', 'vw'] },
      { title: 'Tank with inflow', items: ['Qin', 'rh', 'heq'] },
    ] },
    'work-nonconservative': { eqs: 'groups', groups: [
      beforeAfter(['Speed', 'Height'], ['v1', 'y1'], ['v2', 'y2']),
      { title: 'Energy lost', items: ['m', 'Wo', 'Eth'] },
      { title: 'Heating of the body', items: ['cs', 'dT'] },
      { title: 'Spring that sends it over a rough floor', items: ['k', 'x0', 'mu', 'dx'] },
    ] },
    'work-hydro-wind': { groups: [
      { title: 'Pumped hydro', items: ['V', 'h', 'eta', 'Eh'] },
      { title: 'Wind turbine', items: ['v', 'Rr', 'Pw', 'bf', 'CP', 'Pt'] },
    ] },
    'work-loop': { groups: [
      { title: 'Loop-the-loop', items: ['m', 'Rr', 'H', 'th', 'v', 'n'] },
      { title: 'Does it get round?', items: ['Hmin', 'thc'] },
      { title: 'Pendulum and nail', items: ['Lp', 'th0', 'Rmax', 'dmin'] },
    ] },
    'mom-impulse': { groups: [
      { title: 'The body', items: ['m', 'p1'] },
      { title: 'Velocity before and after', items: ['v1', 'v2'] },
      { title: 'The push', items: ['J', 'dt', 'Fav'] },
    ] },
    'mom-ballistic': { groups: [
      { title: 'Bullet and block', cols: ['Mass', 'Speed'], rows: [['Bullet', 'mb', 'vb'], ['Block', 'M', '=at rest']] },
      { title: 'After the hit', items: ['v2', 'h', 'Kl'] },
    ] },
    'mom-2d': { groups: [
      { title: 'Before', cols: ['Mass', 'Speed', 'Direction'], rows: [['Body A', 'mA', 'sA', 'aA'], ['Body B', 'mB', 'sB', 'aB']],
        check: { title: 'Its momentum (x, y)', f: ([m, s, a]) => `${(m * s * Math.cos(a * rad)).toPrecision(4)}, ${(m * s * Math.sin(a * rad)).toPrecision(4)} kg·m/s` } },
      { title: 'After, stuck together', items: ['v', 'ang', 'vx', 'vy', 'Kl'] },
    ] },
    'mom-cm': { groups: [
      { title: 'The bodies', optional: true, cols: ['Mass', 'x', 'y'], rows: [['Body 1', 'm1', 'x1', 'y1'], ['Body 2', 'm2', 'x2', 'y2'], ['Body 3', 'm3', 'x3', 'y3']] },
      { title: 'Centre of mass', items: ['xc', 'yc'] },
    ] },
    'bb-collision': { groups: [
      { title: 'The two bodies', cols: ['Mass', 'Velocity before', 'After, if elastic'], rows: [['Body 1', 'm1', 'v1', 'v1e'], ['Body 2', 'm2', 'v2', 'v2e']],
        check: { title: 'Momentum before', unit: 'kg·m/s', f: ([m, v]) => m * v } },
      { title: 'After, if they stick together', items: ['vf', 'dK'] },
    ] },

    // ---------------- Rotation ----------------
    'rot-torque': { groups: [
      { title: 'Torque and acceleration', items: ['r', 'F', 'phi', 'tau', 'I', 'al'] },
      { title: 'Work, power and energy', items: ['dth', 'Wr', 'w', 'P', 'K'] },
      { title: 'Falling rod, pivot at one end', items: ['L', 'th', 'alr'] },
    ] },
    'rot-pulley': { groups: [
      { title: 'Hanging mass and pulley', items: ['m', 'M', 'Rr', 'cf'] },
      { title: 'Motion', items: ['a', 'T', 'h', 'v', 'w'] },
    ] },
    'rot-bullet-disc': { groups: [
      { title: 'Bullet', items: ['mb', 'v'] },
      { title: 'Disc', items: ['M', 'Rr', 'cf'] },
      { title: 'Just after the hit', items: ['I', 'w'] },
      { title: 'Swinging up', items: ['thm', 'th', 'al'] },
    ] },
    'rot-grab-rod': { groups: [
      { title: 'Person', items: ['m', 'v0', 'H', 'v'] },
      { title: 'Rod', items: ['M', 'l'] },
      { title: 'Just after grabbing it', items: ['L', 'I', 'w0'] },
      { title: 'Swinging up', items: ['h'] },
    ] },
    'rot-flywheel-energy': { groups: [
      { title: 'The wheel', items: ['M', 'Rr', 'cf', 'I'] },
      { title: 'At ω₁', items: ['w1', 'E1', 'L'] },
      { title: 'Slowed down to ω₂', items: ['w2', 'Ed'] },
    ] },
    'store-stress': { groups: [
      { title: 'Stress', items: ['F', 'A', 'sg'] },
      { title: 'Strain and stiffness', items: ['L0', 'dL', 'eps', 'Y'] },
      { title: 'Mass on the end of a spinning rod', items: ['m', 'v', 'rc', 'smax', 'dmin'] },
    ] },
    'store-hoop': { groups: [
      { title: 'The hoop', items: ['rho', 'Rr', 'Am', 'mh'] },
      { title: 'At angular velocity ω', items: ['w', 'sh', 'Th', 'Eh'] },
      { title: 'At the most the material can take', items: ['smax', 'vmax', 'wmax', 'Ev', 'Em'] },
    ] },
    'rot-rod-pivot': { groups: [
      { title: 'The rod', items: ['M', 'L', 'I'] },
      { title: 'Swinging down from level', items: ['th', 'w', 'vcm', 'vend'] },
      { title: 'Hits a block at the bottom', items: ['mb', 'w2'] },
      { title: 'Falls and catches a bar', items: ['hf', 'vf', 'wg', 'rise'] },
    ] },
    'rot-pull-roll': { groups: [
      { title: 'The rolling body', items: ['M', 'Rr', 'cf'] },
      { title: 'The pull', items: ['F', 'y'] },
      { title: 'Acceleration and friction', items: ['a', 'f'] },
      { title: 'After a distance s', items: ['s', 'v', 'w'] },
    ] },
    'bb-energy-rot': { groups: [
      { title: 'The body', items: ['m', 'I', 'Rr'] },
      { title: 'State 1 and state 2', cols: ['Height', 'Speed', 'Angular speed', 'Kinetic energy'], rows: [['State 1', 'h1', 'v1', 'w1', 'K1'], ['State 2', 'h2', 'v2', 'w2', 'K2']] },
      { title: 'Work in between', items: ['Wo'] },
    ] },
    'bb-ang-impulse': { groups: [
      beforeAfter(['Moment of inertia', 'Angular velocity', 'Angular momentum'], ['I1', 'w1', 'L1'], ['I2', 'w2', 'L2']),
      { title: 'The torque in between', items: ['tau', 'dt', 'dL'] },
    ] },
    'bb-inertia': { groups: [
      { title: 'The body', items: ['M', 'Rr', 'Lr'] },
      { title: 'Round bodies (radius R)', items: ['Ihoop', 'Idisk', 'Isph', 'Ishell'] },
      { title: 'Thin rod (length L)', items: ['Irodc', 'Irode'] },
    ] },
    'bb-rolling': { groups: [
      { title: 'The body', items: ['M', 'Rr', 'be'] },
      { title: 'Rolling at speed v', items: ['v', 'w', 'Kt'] },
      { title: 'Down a slope from rest', items: ['h', 'th', 'a'] },
    ] },

    // ---------------- Heat, gases, thermodynamics ----------------
    'heat-q': { groups: [
      { title: 'Heating a mass', items: ['m', 'cs', 'dT', 'Q'] },
      { title: 'Heating time', items: ['P', 't'] },
      { title: 'Heating an amount in mol', items: ['n', 'Cm', 'Qn'] },
      { title: 'Melting or boiling', items: ['Lh', 'QL'] },
    ] },
    'heat-mix': { groups: [
      { title: 'The two bodies', cols: ['Mass', 'Specific heat', 'Start temperature'], rows: [['Body 1', 'm1', 'c1', 'T1'], ['Body 2', 'm2', 'c2', 'T2']],
        check: { title: 'Heat it takes in', unit: 'J', f: ([m, c, T], v) => m * c * (v.Tf - T) } },
      { title: 'After mixing', items: ['Tf', 'dS'] },
    ] },
    'heat-parallel': { groups: [
      { title: 'The two ends', items: ['Th', 'Tc'] },
      { title: 'The two rods', cols: ['Conductivity', 'Area', 'Length', 'Thermal resistance'], rows: [['Rod 1', 'k1', 'A1', 'L1', 'R1'], ['Rod 2', 'k2', 'A2', 'L2', 'R2']],
        check: { title: 'Its heat current', unit: 'W', f: ([, , , r], v) => (v.Th - v.Tc) / r } },
      { title: 'Heat current', items: ['P1', 'P'] },
    ] },
    'bb-heat-flow': { groups: [
      { title: 'Surface', items: ['A'] },
      { title: 'Conduction', items: ['k', 'd', 'dT', 'Pc'] },
      { title: 'Radiation', items: ['em', 'T', 'Ts', 'Pr'] },
    ] },
    'bb-expansion': { groups: [
      { title: 'Temperature', items: ['dT'] },
      { title: 'Length and area', items: ['al', 'L0', 'dL', 'A0', 'dA'] },
      { title: 'Volume', items: ['be', 'V0', 'dV'] },
    ] },
    'gas-molecules': { groups: [
      { title: 'Amount of gas', items: ['mg', 'Mm', 'n', 'N', 'mm'] },
      { title: 'Speeds at temperature T', items: ['T', 'vrms', 'vav', 'vmp'] },
      { title: 'Energy', items: ['Kav', 'Kt'] },
      { title: 'Mean free path', items: ['p', 'rm', 'lam'] },
    ] },
    'gas-dof': { groups: [
      { title: 'The gas', items: ['d', 'CV', 'Cp', 'gam'] },
      { title: 'Internal energy', items: ['n', 'T', 'U'] },
      { title: 'Heating at constant volume', items: ['dT', 'Qv'] },
    ] },
    'gas-maxwell': { groups: [
      { title: 'The gas', items: ['Mm', 'mm', 'T', 'vmp'] },
      { title: 'At one speed', items: ['v', 'fv'] },
      { title: 'Between two speeds', items: ['v1', 'v2', 'fr', 'fapp'] },
    ], short: { 3: 'fraction = F(v₂) − F(v₁), F(v) = erf(v/v_mp) − 2/√π·(v/v_mp)·exp(−(v/v_mp)²)' } },
    'bb-gas-states': { groups: [beforeAfter(['Pressure', 'Volume', 'Temperature'], ['p1', 'V1', 'T1'], ['p2', 'V2', 'T2'])] },
    'bb-adiabatic': { groups: [
      { title: 'The gas', items: ['ga'] },
      beforeAfter(['Pressure', 'Volume', 'Temperature'], ['p1', 'V1', 'T1'], ['p2', 'V2', 'T2']),
      { title: 'Work', items: ['W'] },
    ] },
    'first-adiabatic': { groups: [
      { title: 'The gas', items: ['gam'] },
      beforeAfter(['Pressure', 'Volume', 'Temperature'], ['p1', 'V1', 'T1'], ['p2', 'V2', 'T2']),
      { title: 'Work', items: ['W'] },
    ] },
    'first-work': { eqs: 'groups', groups: [
      beforeAfter(['Pressure', 'Volume'], ['p1', 'V1'], ['p2', 'V2']),
      { title: 'Straight line in the pV diagram', items: ['W'] },
      { title: 'Isothermal (constant temperature)', items: ['n', 'T', 'Wi'] },
    ] },
    'second-otto': { groups: [
      { title: 'Otto cycle', items: ['r', 'gam', 'eo'] },
      { title: 'Carnot engine with the same efficiency', items: ['TH', 'TC'] },
      { title: 'Engines in series', items: ['Qin', 'Qout', 'Wtot', 'es'] },
    ] },
    'pump-ph': { groups: [
      { title: 'Enthalpy, read from the diagram', items: ['h1', 'h2', 'h3'] },
      { title: 'COP', items: ['KP', 'KR'] },
      { title: 'Power', items: ['md', 'PH', 'PC', 'Pel'] },
    ] },
    'bb-fridge': { groups: [
      { title: 'Energy', items: ['W', 'Qc', 'Qh'] },
      { title: 'COP', items: ['KR', 'KP'] },
      { title: 'Best possible (Carnot)', items: ['Tc', 'Th', 'KRC', 'KPC'] },
    ] },
    'pump-scop': { groups: [
      { title: 'The periods of the year', optional: true, cols: ['Heating power', 'Length', 'COP'], rows: [['Period 1', 'P1', 't1', 'K1'], ['Period 2', 'P2', 't2', 'K2'], ['Period 3', 'P3', 't3', 'K3']],
        check: { title: 'Electricity it uses', unit: 'kWh', f: ([P, t, K]) => P * t / K / 3.6e6 } },
      { title: 'Whole year', items: ['Qh', 'Wel', 'scop'] },
      { title: 'Compared with a gas boiler', items: ['eg', 'eb', 'ep'] },
    ] },
    'second-entropy-gas': { eqs: 'groups', groups: [
      beforeAfter(['Temperature', 'Volume'], ['T1', 'V1'], ['T2', 'V2']),
      { title: 'Ideal gas', items: ['n', 'CV', 'dS'] },
      { title: 'Heating a mass from T₁ to T₂', items: ['m', 'cs', 'dSh'] },
      { title: 'Melting or boiling the mass at T₁', items: ['Lh', 'dSp'] },
      { title: 'Heat flowing from hot to cold', items: ['Q', 'Th', 'Tc', 'dSt'] },
      { title: 'Isothermal line in a TS diagram, at T₁', items: ['S1', 'S2', 'Qts'] },
    ] },
    'bb-entropy': { eqs: 'groups', groups: [
      { title: 'Heat at constant temperature', items: ['Q', 'T', 'dSq'] },
      beforeAfter(['Temperature', 'Volume'], ['T1', 'V1'], ['T2', 'V2']),
      { title: 'Heating a mass from T₁ to T₂', items: ['m', 'cs', 'dSh'] },
      { title: 'Ideal gas', items: ['n', 'Cv', 'dSg'] },
    ] },

    // ---------------- Gravitation ----------------
    'grav-energy': { eqs: 'groups', groups: [
      { title: 'The planet', items: ['M', 'Rp'] },
      { title: 'Lifting a mass', items: ['m', 'h', 'dU', 'Ua'] },
      { title: 'Moving between two distances', cols: ['Distance from the centre', 'Speed'], rows: [['Point 1', 'r1', 'v1'], ['Point 2', 'r2', 'v2']] },
      { title: 'Shot up from the surface', items: ['v0', 'rmax', 'vesc'] },
    ] },
    'bb-grav-energy': { groups: [
      { title: 'The planet', items: ['M'] },
      { title: 'Start and end', cols: ['Distance from the centre', 'Speed'], rows: [['Start', 'r1', 'v1'], ['End', 'r2', 'v2']] },
    ] },
    'grav-orbit-energy': { groups: [
      { title: 'Planet and satellite', items: ['M', 'm', 'r'] },
      { title: 'Energy', items: ['K', 'U', 'Et'] },
      { title: 'Speed and period', items: ['v', 'T'] },
      { title: 'Height above the surface', items: ['Rp', 'h'] },
      { title: 'Elliptical orbit', items: ['rn', 'rf', 'ratio'] },
    ] },
    'grav-two-planets': { groups: [
      { title: 'The two planets', cols: ['Mass', 'Distance to the point'], rows: [['Planet 1', 'M1', 'r1'], ['Planet 2', 'M2', 'r2']] },
      { title: 'Between them', items: ['d', 'x0'] },
      { title: 'Escaping from the point', items: ['Um', 've'] },
    ] },

    // ---------------- Electricity ----------------
    'efield-coulomb': { groups: [
      { title: 'The two bodies', cols: ['Charge', 'Mass'], rows: [['Body 1', 'q1', 'm1'], ['Body 2', 'q2', 'm2']] },
      { title: 'Distance, force and energy', items: ['r', 'F', 'U', 'rat'] },
      { title: 'From charge 1 alone', items: ['Ef', 'V1'] },
    ] },
    'bb-coulomb': { groups: [
      { title: 'The charges', items: ['q1', 'q2', 'r'] },
      { title: 'Between the two charges', items: ['F', 'U'] },
      { title: 'From charge 1 alone', items: ['Ee', 'V'] },
    ] },
    'bb-elec-energy': { groups: [
      { title: 'The charges', items: ['Q', 'q', 'm'] },
      { title: 'Start and end', cols: ['Distance', 'Speed'], rows: [['Start', 'r1', 'v1'], ['End', 'r2', 'v2']] },
    ] },
    'efield-uniform': { groups: [
      { title: 'Charge and field', items: ['q', 'm', 'Ef', 'a'] },
      { title: 'Thrown from the plate', items: ['v0', 'th', 'hm', 'xr'] },
      { title: 'Swinging on a string', items: ['th0', 'T'] },
    ] },
    'bb-charge-field': { groups: [
      { title: 'The charge', items: ['q', 'm'] },
      { title: 'The field', items: ['Ee', 'dV', 'd'] },
      { title: 'What happens', items: ['F', 'a', 'W', 'v'] },
    ] },
    'circuit-accelerate': { groups: [
      { title: 'The charge', items: ['q', 'm'] },
      { title: 'Through a voltage', items: ['Vv', 'v0', 'v', 'dK'] },
      { title: 'The field over a distance d', items: ['d', 'Ef', 'Es'] },
    ] },
    'circuit-current': { groups: [
      { title: 'Current', items: ['dQ', 'dt', 'I'] },
      { title: 'The wire', items: ['d', 'A', 'L'] },
      { title: 'Current density and drift velocity', items: ['J', 'ne', 'vd'] },
      { title: 'Resistivity at temperature T', items: ['rho0', 'al', 'T0', 'T', 'rho', 'sg'] },
      { title: 'Resistance', items: ['Rw'] },
      { title: 'The metal', items: ['Z', 'rhom', 'Mm', 'mpl'] },
    ] },
    'circuit-transmission': { groups: [
      { title: 'Power sent', items: ['P0', 'Vv', 'I'] },
      { title: 'One cable', items: ['L', 'd', 'A', 'rho', 'Rc', 'Vd'] },
      { title: 'Lost in both cables', items: ['Pl', 'fl'] },
      { title: 'Metal needed for both cables', items: ['rhom', 'mc'] },
    ] },

    // ---------------- Magnetism & induction ----------------
    'mag-charge': { groups: [
      { title: 'Charge and field', items: ['q', 'm', 'v', 'K', 'B', 'th'] },
      { title: 'Force', items: ['F'] },
      { title: 'Circle', items: ['r', 'dx', 'T', 'f', 'w'] },
      { title: 'Helix', items: ['pitch'] },
    ] },
    'bb-lorentz': { groups: [
      { title: 'Charge and field', items: ['q', 'v', 'B', 'th'] },
      { title: 'Force', items: ['F'] },
      { title: 'Circle', items: ['m', 'r', 'f', 'Tp'] },
    ] },
    'mag-wire-loop': { groups: [
      { title: 'Wire in a field', items: ['I', 'L', 'B', 'th', 'F'] },
      { title: 'Wire that floats', items: ['mf'] },
      { title: 'Loop: dipole moment and torque', items: ['N', 'A', 'mu', 'phi', 'tau', 'Ud'] },
      { title: 'Turning the loop', items: ['phi2', 'W12'] },
      { title: 'Loop that holds a hanging mass', items: ['ns', 'mh', 'Ih'] },
    ] },
    'mag-spectrometer': { groups: [
      { title: 'Velocity selector', items: ['Ef', 'B', 'v', 'sg'] },
      { title: 'Spectrometer', items: ['B0', 'Rr'] },
      { title: 'The ion', items: ['mi', 'qi', 'mq', 'Vacc'] },
    ] },
    'mag-coils': { groups: [
      { title: 'All coils', items: ['I', 'N'] },
      { title: 'Loop', items: ['Rr', 'y', 'Bax'] },
      { title: 'Solenoid', items: ['Ls', 'x', 'Bs', 'Bl'] },
      { title: 'With a core', items: ['chi', 'Bc'] },
      { title: 'Toroid', items: ['rt', 'Bt'] },
    ] },
    'bb-b-sources': { groups: [
      { title: 'Current', items: ['I'] },
      { title: 'Long wire', items: ['r', 'Bw'] },
      { title: 'Turns of the coil', items: ['N'] },
      { title: 'Loop', items: ['Rr', 'Bl'] },
      { title: 'Solenoid', items: ['Ls', 'Bs'] },
      { title: 'Toroid', items: ['rt', 'Bt'] },
    ] },
    'mag-parallel': { groups: [
      { title: 'Two parallel wires', items: ['I1', 'I2', 'd', 'l', 'F'] },
      { title: 'Field from wire 1', items: ['r', 'Bw'] },
      { title: 'Force on a loop', items: ['Lh', 'Bt', 'Bb', 'Fl'] },
      { title: 'Force on a moving charge', items: ['q', 'vq', 'Fq'] },
    ] },
    'mag-two-coils': { groups: [
      { title: 'The currents', items: ['I1', 'I2', 's'] },
      { title: 'The coils', items: ['Rr', 'N', 'd'] },
      { title: 'Field at a point', items: ['x', 'B'] },
    ], short: { 0: 'B = B₁(x) ± B₂(x − d), each B = N·μ₀·I·R²/(2(R² + x²)^1.5)' } },
    'induct-faraday': { groups: [
      { title: 'Flux', items: ['B', 'A', 'th', 'Phi'] },
      { title: 'How it changes', items: ['dPhi', 'dt', 'dBdt'] },
      { title: 'Induced emf and current', items: ['N', 'emf', 'Rr', 'I'] },
    ] },
    'bb-faraday': { groups: [
      { title: 'Flux', items: ['B', 'A', 'th', 'Ph'] },
      { title: 'Induced emf', items: ['N', 'dPh', 'dt', 'emf'] },
      { title: 'Current', items: ['Rr', 'I'] },
    ] },
    'induct-motional': { groups: [
      { title: 'Sliding rod', items: ['B', 'l', 'v', 'emf'] },
      { title: 'Current and braking force', items: ['Rr', 'I', 'F', 'P'] },
      { title: 'Rod that turns about one end', items: ['rr', 'w', 'emfr'] },
    ] },
    'induct-generator': { groups: [
      { title: 'The coil', items: ['N', 'B', 'A', 'f', 'w'] },
      { title: 'Emf', items: ['emax', 't', 'emft'] },
      { title: 'With a load', items: ['Rr', 'Imax', 'taum', 'Pav'] },
    ] },
    'mag-loop-in-loop': { groups: [
      { title: 'Big loop', items: ['Rb', 'Ib', 'Bc'] },
      { title: 'Small loop', items: ['rs', 'As', 'Mi'] },
      { title: 'Emf when the current alternates', items: ['w', 'emax', 'R0', 'Imax', 'Bi'] },
      { title: 'Turning the small loop round', items: ['Is', 'mus', 'Wf'] },
    ] },
    'induct-bike-light': { groups: [
      { title: 'The magnet', items: ['Mz', 'hm', 'dM', 'z', 'B'] },
      { title: 'The coil and the speed', items: ['N', 'dS', 'vb', 'dt', 'emf'] },
      { title: 'What the lamps need', items: ['Vd', 'Id', 'Rmax'] },
      { title: 'The wire', items: ['Lw', 'rho', 'dw'] },
    ] },

    // ---------------- The course's own cards (solver.js): the names are input ids ----------------
    'catch-up': { groups: [
      { title: 'The two objects', cols: ['Start position', 'Start velocity', 'Acceleration'], rows: [['Object 1', 'm1X0', 'm1V0', 'm1A'], ['Object 2', 'm2X0', 'm2V0', 'm2A']] },
    ] },
    'energy-conservation': { groups: [
      { title: 'Before and after', cols: ['Speed', 'Height', 'Spring stretch'], rows: [['Before', 'enV1', 'enY1', 'enX1'], ['After', '=v₂ is calculated', 'enY2', 'enX2']] },
      { title: 'Body, spring and work in between', items: ['enM', 'enK', 'enW'] },
    ] },
    'collision-1d': { groups: [
      { title: 'The two bodies', cols: ['Mass', 'Velocity before'], rows: [['Body 1', 'colM1', 'colV1'], ['Body 2', 'colM2', 'colV2']] },
      { title: 'The collision', items: ['colE'] },
    ] },
    'gas-process': { groups: [
      { title: 'Process and gas', items: ['tpType', 'tpD', 'tpN'] },
      { title: 'Before and after (leave the unknowns blank)', cols: ['Pressure', 'Volume', 'Temperature'], rows: [['Before', 'tpP1', 'tpV1', 'tpT1'], ['After', 'tpP2', 'tpV2', 'tpT2']] },
    ] },
    'ideal-gas': { groups: [
      { title: 'Before and after', cols: ['Pressure', 'Volume', 'Temperature'], rows: [['Before', 'cgP1', 'cgV1', 'cgT1'], ['After', 'cgP2', 'cgV2', 'cgT2']] },
    ] },
    'entropy': { groups: [
      { title: 'What happens', items: ['entMode', 'entA', 'entB', 'entRev'] },
      { title: 'Before and after', cols: ['Temperature', 'Volume'], rows: [['Before', 'entT1', 'entV1'], ['After', 'entT2', 'entV2']] },
    ] },
    'resistance': { groups: [
      { title: 'The two wires', cols: ['Length', 'Diameter'], rows: [['Wire A', 'rrLa', 'rrDa'], ['Wire B', 'rrLb', 'rrDb']] },
      { title: 'Materials', items: ['rrRho'] },
      { title: 'The wire', items: ['wrRho', 'wrL', 'wrD'] },
      { title: 'Temperature', items: ['wrAlp', 'wrDT'] },
      { title: 'Current', items: ['wrI', 'wrN'] },
    ] },
    'conical-springs': { groups: [
      { title: 'The two springs or ends', cols: ['Spring constant', 'Stretch'], rows: [['1 (end A)', 'sprK1', 'sprX1'], ['2 (end B)', 'sprK2', 'sprX2']] },
    ] },
  };
})();
