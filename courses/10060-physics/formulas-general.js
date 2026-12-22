// General formulas for the 10060 Solver, added after working every past exam question through it: the set-ups the exams
// keep varying (two bodies on a rope, a string swinging in any field, any collision, layers that conduct in series ...),
// each as one card that takes any of its values as the unknown. Same format as formulas-basics.js, with the
// layout of the boxes in the card itself; shown in each topic's
// "Building blocks" (solver-groups.js). Loaded after formulas-basics.js.
//
// Answers with letters only (½mg·tanθ, 17/18·L/g ...): put every letter = 1, calculate, and compare with the options.
// The "Decimal to fraction" card turns 0.944444 back into 17/18.
(() => {
  const P = FORMULAS['10060'].picks;   // the menus for shapes, kinds of gas, ...
  // x as a simple fraction, or a simple fraction times π or under a root: the forms exam answers come in.
  const fraction = x => {
    if (!Number.isFinite(x) || x === 0) return '';
    const s = x < 0 ? '−' : '', a = Math.abs(x);
    const frac = y => { for (let d = 1; d <= 60; d++) { const n = Math.round(y * d); if (n > 0 && n <= 200 && Math.abs(y - n / d) <= 2e-5 * y) return [n, d]; } };
    const show = ([n, d]) => d === 1 ? String(n) : `${n}/${d}`;
    const out = [];
    const f = frac(a), q = frac(a * a), p = frac(a / Math.PI);
    if (f) out.push(s + show(f));
    if (q && !f) out.push(`${s}√(${show(q)})`);
    if (p && !f) out.push(`${s}${show(p)}·π`);
    return out.join(' or ');
  };
  const part = { items: [[0, 'Small body, a point (0)'], [1 / 12, 'Rod, turned about its own middle (1/12, size = length)'], [0.5, 'Solid disc or cylinder (½, size = radius)'], [1, 'Ring or hoop (1, size = radius)'], [0.4, 'Solid ball (2/5, size = radius)']], other: 'Other: type the number' };
  const bounce = { items: [[0, 'They stick together (0)'], [1, 'Elastic (1)']], other: 'In between: type e' };

  const cards = [
    // ---------------- Maths helpers ----------------
    { mod: 'mod-uncertainty', id: 'bb-scaling', title: 'Ratios and power laws: y ∝ aᵖ·bᵍ',
      note: 'For "how many times bigger" and "find the exponent". Write how y depends on each quantity (R = ρL/A ∝ L¹·d⁻²), fill in case 1 and case 2. Only one quantity changes: leave b as it is. Any unit, the same in both cases.',
      v: { a1: 'a₁|first quantity, case 1|', a2: 'a₂|first quantity, case 2|', pa: 'p|power of a| ±', b1: 'b₁|second quantity, case 1|', b2: 'b₂|second quantity, case 2|', pb: 'q|power of b| ±', rat: 'y₂/y₁|ratio of the results|', y1: 'y₁|result, case 1|', y2: 'y₂|result, case 2|' },
      eq: ['rat = (a2/a1)^pa*(b2/b1)^pb', 'y2 = rat*y1'], def: { b1: 1, b2: 1, pb: 1 }, ex: { a1: 50, a2: 10, pa: 1, b1: 2, b2: 1, pb: -2 },
      post: v => v.rat ? `y₂/y₁ = ${fraction(v.rat) || v.rat.toPrecision(5)}` : '',
      layout: { groups: [{ title: 'The quantities', cols: ['Case 1', 'Case 2', 'Power'], rows: [['First quantity', 'a1', 'a2', 'pa'], ['Second quantity', 'b1', 'b2', 'pb']] }, { title: 'The result', items: ['rat', 'y1', 'y2'] }] },
      cmp: ['exp-powerlaw', 'circuit-cables'] },
    { mod: 'mod-uncertainty', id: 'bb-fraction', title: 'Decimal to fraction (for answers with letters)',
      note: 'When the options are formulas, put every letter = 1 (and g = 1 in your head: divide the result by g), calculate, and type the number here to get it back as a fraction, a root or a multiple of π.',
      v: { x: 'x|the number| ±', inv: '1/x|one over it| ±', sq: 'x²|squared|' },
      eq: ['inv = 1/x', 'sq = x^2'], ex: { x: 0.944444 },
      post: v => fraction(v.x) ? `x = ${fraction(v.x)}` : 'No simple fraction found: check that the number has at least 5 digits.',
      cmp: ['exam-strategy'] },
    { mod: 'mod-uncertainty', id: 'bb-geometry', title: 'Areas and volumes: circle, cylinder, ball',
      note: 'Give the radius or the diameter. The classic slip is to use d where the formula wants r.',
      v: { r: 'r|radius|m', d: 'd|diameter|m', A: 'A|circle (cross-section) πr²|m²', Om: 'O|circumference 2πr|m', hc: 'h|height or length of a cylinder|m', Vc: 'V_cyl|cylinder πr²h|m³', Ab: 'A_ball|surface of a ball 4πr²|m²', Vb: 'V_ball|ball 4/3·πr³|m³' },
      eq: ['d = 2*r', 'A = pi*r^2', 'Om = 2*pi*r', 'Vc = A*hc', 'Ab = 4*pi*r^2', 'Vb = 4/3*pi*r^3'], ex: { d: 0.1, hc: 0.02 },
      layout: { groups: [{ title: 'Circle', items: ['r', 'd', 'A', 'Om'] }, { title: 'Cylinder', items: ['hc', 'Vc'] }, { title: 'Ball', items: ['Ab', 'Vb'] }] },
      cmp: ['heat-conduction', 'circuit-resistance'] },

    // ---------------- Kinematics ----------------
    { mod: 'mod-kinematics', id: 'bb-delta-v', title: 'Change of velocity in 2D: Δv, average acceleration, impulse',
      note: 'Δv = v₂ − v₁ as vectors. The average acceleration and the net force point along Δv. Angles from +x, counter-clockwise (right 0°, up 90°, left 180°, down −90°).',
      v: { v1: 'v₁|speed before|m/s', a1: 'θ₁|direction before|deg ±', v2: 'v₂|speed after|m/s', a2: 'θ₂|direction after|deg ±', dvx: 'Δv_x|change, x|m/s ±', dvy: 'Δv_y|change, y|m/s ±', dv: 'Δv|size of the change|m/s', ang: 'φ|direction of Δv, a and F|deg ±', dt: 'Δt|time it takes|s', a: 'a|average acceleration|m/s²', m: 'm|mass|kg', J: 'J|impulse m·Δv|kg·m/s', F: 'F|average net force|N' },
      eq: ['dvx = v2*cosd(a2) - v1*cosd(a1)', 'dvy = v2*sind(a2) - v1*sind(a1)', 'dv = sqrt(dvx^2 + dvy^2)', 'dvx = dv*cosd(ang)', 'dvy = dv*sind(ang)', 'a = dv/dt', 'J = m*dv', 'F = J/dt'], ex: { v1: 10, a1: 0, v2: 10, a2: -90, dt: 2 },
      layout: { groups: [{ title: 'The two velocities', cols: ['Speed', 'Direction'], rows: [['Before', 'v1', 'a1'], ['After', 'v2', 'a2']] }, { title: 'The change', items: ['dvx', 'dvy', 'dv', 'ang'] }, { title: 'Acceleration and force', items: ['dt', 'a', 'm', 'J', 'F'] }] },
      cmp: ['kin-2d', 'mom-impulse-2d'] },
    { mod: 'mod-kinematics', id: 'bb-acc-split', title: 'Acceleration along and across the velocity: speed up, brake, turn',
      note: 'The part of a along v changes the speed, the part across v turns the body: a_⊥ = v²/r. φ is the angle between a and v.',
      v: { a: 'a|acceleration|m/s²', ph: 'φ|angle between a and v|deg', ap: 'a_∥|along v, dv/dt|m/s² ±', at: 'a_⊥|across v, v²/r|m/s²', v: 'v|speed|m/s', r: 'r|radius of the turn|m' },
      eq: ['ap = a*cosd(ph)', 'at = a*sind(ph)', 'at = v^2/r', 'a = sqrt(ap^2 + at^2)'], ex: { a: 3, ph: 120, v: 15 },
      post: v => v.ph === undefined ? '' : `${Math.abs(v.ph - 90) < 1e-6 ? 'Constant speed' : v.ph < 90 ? 'Speeds up' : 'Slows down'}, ${v.ph < 1e-6 || v.ph > 180 - 1e-6 ? 'straight ahead' : 'and turns'}.`,
      cmp: ['kin-par-perp', 'kin-centripetal'] },

    // ---------------- Forces ----------------
    { mod: 'mod-forces', id: 'bb-rope-pair', title: 'Two bodies on a rope over a pulley: acceleration and tensions',
      note: 'Body 2 goes down its slope and pulls body 1 up its slope. Hanging = 90°, on a level table = 0°. Pulley without mass: M_p = 0 (then T₁ = T₂). Constant speed: a = 0. A negative a means it slows down, or that it goes the other way.',
      v: { m1: 'm₁|mass of body 1 (pulled up)|kg', th1: 'θ₁|slope under body 1|deg', mu1: 'μ₁|friction under body 1|', m2: 'm₂|mass of body 2 (going down)|kg', th2: 'θ₂|slope under body 2|deg', mu2: 'μ₂|friction under body 2|', Mp: 'M_p|mass of the pulley|kg', bq: 'β_p|shape of the pulley|', a: 'a|acceleration|m/s² ±', T1: 'T₁|rope tension at body 1|N', T2: 'T₂|rope tension at body 2|N' },
      eq: ['(m1 + m2 + bq*Mp)*a = m2*g*(sind(th2) - mu2*cosd(th2)) - m1*g*(sind(th1) + mu1*cosd(th1))', 'T1 = m1*a + m1*g*(sind(th1) + mu1*cosd(th1))', 'T2 = m2*g*(sind(th2) - mu2*cosd(th2)) - m2*a'],
      lim: { th1: [0, 90], th2: [0, 90] }, def: { th2: 90, mu1: 0, mu2: 0, Mp: 0, bq: 0.5 }, ex: { m1: 2, th1: 0, mu1: 0.2, m2: 1 },
      pick: { bq: P.wheel },
      layout: { groups: [{ title: 'The bodies', cols: ['Mass', 'Slope', 'Friction', 'Tension'], rows: [['Body 1 (pulled up)', 'm1', 'th1', 'mu1', 'T1'], ['Body 2 (going down)', 'm2', 'th2', 'mu2', 'T2']] }, { title: 'The pulley', items: ['Mp', 'bq'] }, { title: 'Motion', items: ['a'] }] },
      cmp: ['force-atwood', 'force-friction-incline', 'rot-connected'] },
    { mod: 'mod-forces', id: 'bb-strands', title: 'Movable pulleys: count the rope strands',
      note: 'One rope has the same tension T everywhere. A load hanging from N strands of it is lifted with N·T, and moves N times less than the rope end. The load can be a weight, a magnetic force on a loop, ...',
      v: { T: 'T|tension in the rope|N', Ns: 'N|strands that hold the load|', W: 'F_load|total force on the load (m·g, I·L·B ...)|N', M: 'M|mass of the load, if its weight is the only force|kg', dl: 'd_load|distance the load moves|m', dr: 'd_rope|distance the rope end moves|m' },
      eq: ['Ns*T = W', 'W = M*g', 'dr = Ns*dl'], def: { Ns: 2 }, ex: { M: 2, dl: 0.1 },
      cmp: ['force-atwood', 'force-method'] },
    { mod: 'mod-forces', id: 'bb-there-and-back', title: 'Slides against a steady pull, stops, and comes back (friction turns round)',
      note: 'On the way out the pull and the friction both brake; on the way back friction works against the pull. On a slope: P = m·g·sinθ and n = m·g·cosθ. Block tied to a hanging weight: P = m₂·g and M = m₁ + m₂.',
      v: { P: 'P|steady pull along the line|N', mu: 'μ|kinetic friction|', n: 'n|normal force|N', f: 'f|friction μ·n|N', M: 'M|everything that moves|kg', aout: 'a_out|braking on the way out (size)|m/s²', aback: 'a_back|acceleration on the way back (size)|m/s² ±', v0: 'v₀|start speed|m/s', d: 'd|distance out|m', t1: 't_out|time out|s', v2: 'v_back|speed back at the start point|m/s', t2: 't_back|time back|s' },
      eq: ['f = mu*n', 'aout = (P + f)/M', 'aback = (P - f)/M', 'v0^2 = 2*aout*d', 't1 = v0/aout', 'v2^2 = 2*aback*d', 't2 = v2/aback'], ex: { P: 9.82, mu: 0.3, n: 19.64, M: 3, v0: 2 },
      post: v => v.aback === undefined ? '' : v.aback > 0 ? 'Both accelerations point the same way (along the pull); only their size changes at the turn.' : 'The friction is larger than the pull: it stays where it stops (if μ_s is at least as large).',
      layout: { groups: [{ title: 'Pull and friction', items: ['P', 'mu', 'n', 'f', 'M'] }, { title: 'Out and back', cols: ['Acceleration', 'Speed at the start point', 'Time'], rows: [['Way out', 'aout', 'v0', 't1'], ['Way back', 'aback', 'v2', 't2']] }, { title: 'How far it gets', items: ['d'] }] },
      cmp: ['force-friction', 'force-friction-incline', 'force-atwood'] },
    { mod: 'mod-forces', id: 'bb-tilted-circle', title: 'Horizontal circle held by a tilted force: string, banked curve, bowl, cone',
      note: 'The tilted force S (string tension or the normal force of a wall) makes the angle θ with the vertical: S·sinθ points to the centre, S·cosθ up. N₁ is another upward force (a floor), 0 if there is none. A wall that leans φ from the vertical pushes with θ = 90° − φ. If the question gives more than needed, leave one value blank and compare.',
      v: { S: 'S|the tilted force (tension or normal force)|N', th: 'θ|its angle from the vertical|deg', N1: 'N₁|other upward force|N', m: 'm|mass|kg', v: 'v|speed|m/s', r: 'r|radius of the circle|m', L: 'L|length of the string (r = L·sinθ)|m', Tp: 'T|period|s' },
      eq: ['S*cosd(th) + N1 = m*g', 'S*sind(th) = m*v^2/r', 'r = L*sind(th)', 'v = 2*pi*r/Tp', 'm*v^2 = (m*g - N1)*r*tand(th)', 'S*L*sind(th)^2 = m*v^2', 'm*v^2*cosd(th) = (m*g - N1)*L*sind(th)^2'],
      lim: { th: [0, 90] }, def: { N1: 0 }, ex: { m: 0.1, L: 1.5, S: 2.4 },
      layout: { groups: [{ title: 'Forces', items: ['S', 'th', 'N1', 'm'] }, { title: 'The circle', items: ['L', 'r', 'v', 'Tp'] }] },
      cmp: ['force-conical', 'force-circ'] },

    // ---------------- Work, energy & momentum ----------------
    { mod: 'mod-energy', id: 'bb-string-swing', title: 'Swinging on a string in any steady force: speed and tension at any angle',
      note: 'F₀ is the steady force: m·g for a pendulum, q·E for a charge on a smooth table. Angles are measured from the direction of F₀: 0° = the string hangs along the force, 90° = across it, 180° = straight against it.',
      v: { F0: 'F₀|steady force (m·g or q·E)|N', m: 'm|mass|kg', L: 'L|string length|m', ph1: 'φ₁|angle at 1|deg', v1: 'v₁|speed at 1|m/s', ph2: 'φ₂|angle at 2|deg', v2: 'v₂|speed at 2|m/s', T: 'T|string tension at 2|N ±' },
      eq: ['0.5*m*(v2^2 - v1^2) = F0*L*(cosd(ph2) - cosd(ph1))', 'T = m*v2^2/L + F0*cosd(ph2)'], ex: { F0: 9.82, m: 1, L: 1, ph1: 0, v1: 10, ph2: 90 },
      post: v => v.T < 0 ? 'T is negative: the string would be slack before it gets here.' : '',
      layout: { groups: [{ title: 'The force and the string', items: ['F0', 'm', 'L'] }, { title: 'Two points on the way', cols: ['Angle', 'Speed', 'Tension'], rows: [['Point 1', 'ph1', 'v1', '-'], ['Point 2', 'ph2', 'v2', 'T']] }] },
      cmp: ['work-vcircle', 'work-conservation', 'force-circ'] },
    { mod: 'mod-energy', id: 'bb-collision-any', title: 'Any collision or explosion along a line: velocities and kinetic energy',
      note: 'Velocities with sign (+ to the right). Choose how they collide, or give one velocity after. Explosion or a spring between them: both start velocities are the same (0 from rest), and give one velocity after.',
      v: { m1: 'm₁|mass 1|kg', m2: 'm₂|mass 2|kg', v1: 'v₁|velocity 1 before|m/s ±', v2: 'v₂|velocity 2 before|m/s ±', er: 'e|how they collide|', w1: 'v₁′|velocity 1 after|m/s ±', w2: 'v₂′|velocity 2 after|m/s ±', Ki: 'K_i|kinetic energy before|J', Kf: 'K_f|kinetic energy after|J', rat: 'K_f/K_i|share of the kinetic energy left|', dK: 'ΔK|change of kinetic energy|J ±' },
      eq: ['(m1 + m2)*w1 = m1*v1 + m2*v2 - m2*er*(v1 - v2)', '(m1 + m2)*w2 = m1*v1 + m2*v2 + m1*er*(v1 - v2)', 'm1*(v1 - w1) = m2*(w2 - v2)', 'w2 = w1 + er*(v1 - v2)', 'Ki = 0.5*m1*v1^2 + 0.5*m2*v2^2', 'Kf = 0.5*m1*w1^2 + 0.5*m2*w2^2', 'Kf = rat*Ki', 'dK = Kf - Ki'],
      ex: { m1: 1, m2: 4, v1: 1, v2: -1, er: 0 },
      pick: { er: bounce },
      post: v => v.rat !== undefined && fraction(v.rat) ? `K_f/K_i = ${fraction(v.rat)}` : '',
      layout: { groups: [{ title: 'The bodies', cols: ['Mass', 'Velocity before', 'Velocity after'], rows: [['Body 1', 'm1', 'v1', 'w1'], ['Body 2', 'm2', 'v2', 'w2']] }, { title: 'Type of collision', items: ['er'] }, { title: 'Kinetic energy', items: ['Ki', 'Kf', 'rat', 'dK'] }] },
      cmp: ['mom-collisions', 'mom-inelastic', 'mom-elastic', 'mom-explosion'] },
    { mod: 'mod-energy', id: 'bb-collision-2d', title: 'Collision in 2D: momentum in x and y',
      note: 'Each direction by itself: m₁v₁ + m₂v₂ is the same before and after. Read the components off the arrows (count squares; any unit). Equal masses: put both = 1.',
      v: { m1: 'm₁|mass 1|kg', m2: 'm₂|mass 2|kg', v1x: 'v₁x|1 before, x|m/s ±', v1y: 'v₁y|1 before, y|m/s ±', v2x: 'v₂x|2 before, x|m/s ±', v2y: 'v₂y|2 before, y|m/s ±', w1x: 'v₁x′|1 after, x|m/s ±', w1y: 'v₁y′|1 after, y|m/s ±', w2x: 'v₂x′|2 after, x|m/s ±', w2y: 'v₂y′|2 after, y|m/s ±', w2: 'v₂′|speed of 2 after|m/s', ang: 'φ₂|direction of 2 after, from +x|deg ±', dK: 'ΔK|change of kinetic energy (0 if elastic)|J ±' },
      eq: ['m1*(v1x - w1x) = m2*(w2x - v2x)', 'm1*(v1y - w1y) = m2*(w2y - v2y)', 'w2 = sqrt(w2x^2 + w2y^2)', 'w2x = w2*cosd(ang)', 'w2y = w2*sind(ang)', 'dK = 0.5*m1*(w1x^2 + w1y^2) + 0.5*m2*(w2x^2 + w2y^2) - 0.5*m1*(v1x^2 + v1y^2) - 0.5*m2*(v2x^2 + v2y^2)'], ex: { m1: 1, m2: 1, v1x: 1, v1y: -1, v2x: 1, v2y: 1, w1x: 1, w1y: 1 },
      post: v => v.dK === undefined ? '' : Math.abs(v.dK) < 1e-9 * v.m1 * (v.v1x ** 2 + v.v1y ** 2 + v.w1x ** 2 + v.w1y ** 2) ? 'ΔK is 0: an elastic collision.' : v.dK < 0 ? 'Kinetic energy is lost: an inelastic collision.' : 'Kinetic energy is gained: something pushed them apart (or an arrow was read wrong).',
      layout: { groups: [{ title: 'The bodies', cols: ['Mass', 'Before, x', 'Before, y', 'After, x', 'After, y'], rows: [['Body 1', 'm1', 'v1x', 'v1y', 'w1x', 'w1y'], ['Body 2', 'm2', 'v2x', 'v2y', 'w2x', 'w2y']] }, { title: 'Results', items: ['w2', 'ang', 'dK'] }] },
      cmp: ['mom-inelastic-2d', 'mom-billiards', 'mom-conservation'] },
    { mod: 'mod-energy', id: 'bb-flow', title: 'Water out of a hole: flow, speed and water height',
      note: 'The water leaves at v = √(2gh), like something that fell the height h (wide tank, hole open to the air). Steady level: the flow in is the flow out, Q = A·v.',
      v: { h: 'h|water height above the hole|m', v: 'v|speed out of the hole|m/s', r: 'r|radius of the hole|m', A: 'A|area of the hole|m²', Qf: 'Q|flow|m³/s', V: 'V|volume that has run out|m³', t: 't|time|s' },
      eq: ['v^2 = 2*g*h', 'A = pi*r^2', 'Qf = A*v', 'V = Qf*t'], ex: { r: 0.005, Qf: 3.2e-4 },
      cmp: ['work-conservation', 'work-hydro-wind'] },

    // ---------------- Rotation ----------------
    { mod: 'mod-rotation', id: 'bb-torque-sum', title: 'Sum of torques: balance, or angular acceleration',
      note: 'Up to three forces about one pivot. Give a force that turns it counter-clockwise a + and one that turns it clockwise a −. Balance: Στ = 0. A force through the pivot has no torque, so leave it out.',
      v: { F1: 'F₁|force 1 (+ counter-clockwise)|N ±', r1: 'r₁|pivot to force 1|m', a1: 'φ₁|angle between r₁ and F₁|deg', F2: 'F₂|force 2|N ±', r2: 'r₂|pivot to force 2|m', a2: 'φ₂|angle between r₂ and F₂|deg', F3: 'F₃|force 3|N ±', r3: 'r₃|pivot to force 3|m', a3: 'φ₃|angle between r₃ and F₃|deg', tau: 'Στ|sum of the torques|N·m ±', I: 'I|moment of inertia|kg·m²', al: 'α|angular acceleration|rad/s² ±' },
      eq: ['tau - F1*r1*sind(a1) = F2*r2*sind(a2) + F3*r3*sind(a3)', 'tau = I*al'], def: { a1: 90, a2: 90, F3: 0, r3: 1, a3: 90, tau: 0 }, ex: { F1: -10, r1: 0.5, a1: 30, r2: 1, a2: 60 },
      layout: { groups: [{ title: 'The forces', cols: ['Force', 'Distance', 'Angle'], rows: [['Force 1', 'F1', 'r1', 'a1'], ['Force 2', 'F2', 'r2', 'a2'], ['Force 3', 'F3', 'r3', 'a3']] }, { title: 'All together', items: ['tau', 'I', 'al'] }], short: { 0: 'Στ = F₁·r₁·sin(φ₁) + F₂·r₂·sin(φ₂) + F₃·r₃·sin(φ₃)' } },
      cmp: ['rot-torque', 'rot-newton2'] },
    { mod: 'mod-rotation', id: 'bb-two-parts', title: 'Body made of two parts on a pivot: I, centre of mass, period',
      note: 'For each part: its mass, shape and size, and how far its own centre is from the pivot. I = Σm(β·s² + ℓ²) is the parallel-axis theorem. Only one part: leave m₂ = 0. More parts: use the inertia builder.',
      v: { m1: 'm₁|mass of part 1|kg', be1: 'β₁|shape of part 1|', s1: 's₁|size of part 1 (length or radius)|m', l1: 'ℓ₁|pivot to the middle of part 1|m', m2: 'm₂|mass of part 2|kg', be2: 'β₂|shape of part 2|', s2: 's₂|size of part 2 (length or radius)|m', l2: 'ℓ₂|pivot to the middle of part 2|m', I: 'I|moment of inertia about the pivot|kg·m²', M: 'M|total mass|kg', d: 'd|pivot to the centre of mass|m', Le: 'L_eq|length of the simple pendulum with the same period, I/(M·d)|m', Tp: 'T|period, small swings|s' },
      eq: ['I = m1*(be1*s1^2 + l1^2) + m2*(be2*s2^2 + l2^2)', 'M = m1 + m2', 'M*d = m1*l1 + m2*l2', 'Le = I/(M*d)', 'Tp = 2*pi*sqrt(Le/g)'],
      def: { m2: 0, be2: 0, s2: 0, l2: 0 }, ex: { m1: 1, be1: 1 / 12, s1: 1, l1: 0.5, m2: 1, be2: 1 / 12, s2: 1, l2: 1 },
      pick: { be1: part, be2: part },
      post: v => v.I && fraction(v.I) ? `I = ${fraction(v.I)}${v.Le && fraction(v.Le) ? `, L_eq = ${fraction(v.Le)}` : ''} (in the units you typed; with every letter = 1 these are the factors in front of mL² and L)` : '',
      layout: { groups: [{ title: 'The parts', cols: ['Mass', 'Shape', 'Size', 'Pivot to its middle'], rows: [['Part 1', 'm1', 'be1', 's1', 'l1'], ['Part 2', 'm2', 'be2', 's2', 'l2']] }, { title: 'The whole body', items: ['I', 'M', 'd', 'Le', 'Tp'] }] },
      cmp: ['rot-composite', 'rot-parallel', 'rot-pendulum'] },
    { mod: 'mod-rotation', id: 'bb-pivot-swing', title: 'Body swinging about a fixed axis: speed, angle, α and axle force',
      note: 'Angles from hanging straight down (180° = straight up). M and d belong to what is off the axis: for a disc turning about its centre with a lump on the rim, M is the lump and d the radius, and I is everything (the axle force F then needs the disc’s weight added). α < 0: it turns back towards the bottom.',
      v: { I: 'I|moment of inertia about the axis|kg·m²', M: 'M|mass|kg', d: 'd|axis to the centre of mass|m', ph1: 'φ₁|angle at 1|deg', h1: 'h₁|height at 1 above the lowest point|m', w1: 'ω₁|angular speed at 1|rad/s', ph2: 'φ₂|angle at 2|deg', w2: 'ω₂|angular speed at 2|rad/s', al: 'α₂|angular acceleration at 2|rad/s² ±', F: 'F|axle force along the body at 2|N ±' },
      eq: ['h1 = d*(1 - cosd(ph1))', '0.5*I*(w2^2 - w1^2) = M*g*d*(cosd(ph2) - cosd(ph1))', 'I*al = -M*g*d*sind(ph2)', 'F = M*g*cosd(ph2) + M*w2^2*d'], ex: { I: 0.7037, M: 1, d: 0.83333, h1: 0.1, w1: 0, ph2: 0 },
      layout: { groups: [{ title: 'The body', items: ['I', 'M', 'd'] }, { title: 'Two positions', cols: ['Angle', 'Angular speed', 'Height'], rows: [['Position 1', 'ph1', 'w1', 'h1'], ['Position 2', 'ph2', 'w2', '-']] }, { title: 'At position 2', items: ['al', 'F'] }] },
      cmp: ['rot-energy', 'rot-falling-rod', 'rot-pendulum'] },
    { mod: 'mod-rotation', id: 'bb-spin-join', title: 'Things that end up turning together: discs, a bullet, a person jumping on',
      note: 'No outside torque about the axis, so the angular momentum is the same: I₁ω₁ + I₂ω₂ + m·v·b = (I₁ + I₂ + m·b²)·ω. Leave out what isn’t there (0). Kinetic energy is lost.',
      v: { I1: 'I₁|moment of inertia, body 1|kg·m²', w1: 'ω₁|angular velocity of 1 before|rad/s ±', I2: 'I₂|moment of inertia, body 2|kg·m²', w2: 'ω₂|angular velocity of 2 before|rad/s ±', m: 'm|small body that hits and stays|kg', v: 'v|its speed before|m/s ±', b: 'b|distance from the axis to its line of motion (where it sticks)|m', wf: 'ω|angular velocity of everything after|rad/s ±', dK: 'ΔK|change of kinetic energy|J ±' },
      eq: ['I1*w1 + I2*w2 + m*v*b = (I1 + I2 + m*b^2)*wf', 'dK = 0.5*(I1 + I2 + m*b^2)*wf^2 - 0.5*I1*w1^2 - 0.5*I2*w2^2 - 0.5*m*v^2'],
      def: { w2: 0, m: 0, v: 0, b: 0 }, ex: { I1: 1, w1: 1, wf: 0.6 },
      layout: { groups: [{ title: 'Turning bodies, before', cols: ['Moment of inertia', 'Angular velocity'], rows: [['Body 1', 'I1', 'w1'], ['Body 2', 'I2', 'w2']] }, { title: 'Small body that hits and stays (0 if none)', items: ['m', 'v', 'b'] }, { title: 'After', items: ['wf', 'dK'] }] },
      cmp: ['rot-conservation', 'rot-angmom'] },
    { mod: 'mod-rotation', id: 'bb-angmom-point', title: 'Angular momentum of a particle: L = m(x·v_y − y·v_x)',
      note: 'About the origin. Straight towards or away from the origin gives L = 0. Size: m·v times the lever arm b, the shortest distance from the origin to the line of motion.',
      v: { m: 'm|mass|kg', x: 'x|position x|m ±', y: 'y|position y|m ±', vx: 'v_x|velocity x|m/s ±', vy: 'v_y|velocity y|m/s ±', Lz: 'L|angular momentum (+ counter-clockwise)|kg·m²/s ±', sp: 'v|speed|m/s', b: 'b|lever arm|m' },
      eq: ['Lz = m*(x*vy - y*vx)', 'sp = sqrt(vx^2 + vy^2)', 'abs(Lz) = m*sp*b'], ex: { m: 1, x: 1, y: -1, vx: 1.41421, vy: 1.41421 },
      layout: { groups: [{ title: 'The particle', cols: ['x', 'y'], rows: [['Position', 'x', 'y'], ['Velocity', 'vx', 'vy']] }, { title: 'Mass', items: ['m'] }, { title: 'Results', items: ['Lz', 'sp', 'b'] }] },
      cmp: ['rot-angmom'] },

    // ---------------- Heat & gases ----------------
    { mod: 'mod-thermo1', id: 'bb-layers', title: 'Heat through layers one after another (series), and what it melts or boils',
      note: 'The same power goes through every layer: P = A·ΔT/(L₁/k₁ + L₂/k₂ + L₃/k₃). Layer 1 is on the hot side. A layer that isn’t there has thickness 0.',
      v: { Th: 'T_H|hot side|K', Tc: 'T_C|cold side|K', A: 'A|area|m²', L1: 'L₁|thickness of layer 1|m', k1: 'k₁|conductivity of layer 1|W/(m·K)', L2: 'L₂|thickness of layer 2|m', k2: 'k₂|conductivity of layer 2|W/(m·K)', L3: 'L₃|thickness of layer 3|m', k3: 'k₃|conductivity of layer 3|W/(m·K)', P: 'P|heat per second|W', Tj: 'T_j|temperature between layers 1 and 2|K', t: 't|time|s', Q: 'Q|heat through in that time|J', Lh: 'L|latent heat of what melts or boils|J/kg', mm: 'm|mass melted or boiled away|kg' },
      eq: ['P*(L1/k1 + L2/k2 + L3/k3) = A*(Th - Tc)', '(Th - Tj)*k1*A = P*L1', 'Q = P*t', 'Q = mm*Lh'], def: { L2: 0, k2: 1, L3: 0, k3: 1 }, ex: { Th: 298.15, Tc: 77, A: 5e-4, L1: 0.5, k1: 220, L2: 0.4, k2: 386, t: 60, Lh: 200000 },
      layout: { groups: [{ title: 'The two sides', items: ['Th', 'Tc', 'A'] }, { title: 'The layers, from the hot side', cols: ['Thickness', 'Conductivity'], optional: true, rows: [['Layer 1', 'L1', 'k1'], ['Layer 2', 'L2', 'k2'], ['Layer 3', 'L3', 'k3']] }, { title: 'Heat flow', items: ['P', 'Tj', 't', 'Q'] }, { title: 'If it melts or boils something', items: ['Lh', 'mm'] }] },
      cmp: ['heat-series', 'heat-conduction', 'heat-phase'] },
    { mod: 'mod-thermo1', id: 'bb-heat-time', title: 'Time to warm, cool, melt or freeze with a given power',
      note: 'η·P·t = m·c·ΔT + m·L. η is the efficiency of a heater (1 if nothing is lost), or the COP of a freezer or heat pump. L = 0 without a phase change; ΔT = 0 for only melting or boiling. ΔT is a size, so it is positive for cooling too.',
      v: { P: 'P|power used|W', eta: 'η|efficiency, or COP|', t: 't|time|s', Q: 'Q|heat moved|J', m: 'm|mass|kg', cs: 'c|specific heat|J/(kg·K)', dT: 'ΔT|temperature change (size)|', Lh: 'L|latent heat|J/kg' },
      eq: ['Q = m*(cs*dT + Lh)', 'Q = eta*P*t'], def: { eta: 1, cs: 4190, Lh: 0 }, ex: { P: 150, eta: 2.5, m: 1, dT: 20, Lh: 334000 },
      layout: { groups: [{ title: 'Where the heat comes from', items: ['P', 'eta', 't'] }, { title: 'What it is used for', items: ['m', 'cs', 'dT', 'Lh', 'Q'] }] },
      cmp: ['heat-heat', 'heat-phase', 'second-fridge'] },
    { mod: 'mod-thermo1', id: 'bb-heating-curve', title: 'Read c and L off a heating curve T(t)',
      note: 'With a constant power, a sloped piece warms one phase (steeper = smaller c) and a flat piece melts or boils it (longer = larger L).',
      v: { P: 'P|power|W', m: 'm|mass|kg', dT: 'ΔT|rise on a sloped piece|', ts: 't_slope|time of that sloped piece|s', cs: 'c|specific heat of that phase|J/(kg·K)', tf: 't_flat|time of a flat piece|s', Lh: 'L|latent heat|J/kg' },
      eq: ['P*ts = m*cs*dT', 'P*tf = m*Lh'], ex: { P: 500, m: 0.5, dT: 40, ts: 168, tf: 334 },
      layout: { groups: [{ title: 'What is heated', items: ['P', 'm'] }, { title: 'Sloped piece: one phase warms', items: ['dT', 'ts', 'cs'] }, { title: 'Flat piece: it melts or boils', items: ['tf', 'Lh'] }] },
      cmp: ['heat-curve', 'heat-phase'] },

    // ---------------- pV processes ----------------
    { mod: 'mod-thermo2', id: 'bb-pv-line', title: 'Any straight line in a pV diagram: W, ΔU, Q and temperatures',
      note: 'Vertical, horizontal or sloped: W is the area under the line, ΔU = (d/2)·Δ(pV), Q = ΔU + W. The numbers on the axes are enough; n and T only if you need them. Read a cycle one line at a time and add the works (for an isothermal or adiabatic curve use its own card).',
      v: { p1: 'p₁|pressure at the start|Pa', V1: 'V₁|volume at the start|m³', p2: 'p₂|pressure at the end|Pa', V2: 'V₂|volume at the end|m³', d: 'd|degrees of freedom|', W: 'W|work done by the gas|J ±', dU: 'ΔU|change of internal energy|J ±', Q: 'Q|heat into the gas|J ±', rT: 'T₂/T₁|temperature ratio, p₂V₂/(p₁V₁)|', n: 'n|amount|mol', T1: 'T₁|temperature at the start|K', T2: 'T₂|temperature at the end|K' },
      eq: ['p1*V1 = n*R*T1', 'p2*V2 = n*R*T2', 'W = 0.5*(p1 + p2)*(V2 - V1)', 'dU = d/2*(p2*V2 - p1*V1)', 'Q = dU + W', 'rT = p2*V2/(p1*V1)', 'T2 = rT*T1'],
      ex: { p1: 1, V1: 2, p2: 2, V2: 3, d: 5 },
      pick: { d: P.dof },
      post: v => v.Q === undefined ? '' : `Work ${v.W > 0 ? 'done by the gas' : v.W < 0 ? 'done on the gas' : '0'}, temperature ${v.dU > 0 ? 'rises' : v.dU < 0 ? 'falls' : 'is the same'}, heat ${v.Q > 0 ? 'goes in' : v.Q < 0 ? 'comes out' : '0'}.`,
      layout: { groups: [{ title: 'The two ends of the line', cols: ['Pressure', 'Volume', 'Temperature'], rows: [['Start', 'p1', 'V1', 'T1'], ['End', 'p2', 'V2', 'T2']] }, { title: 'The gas', items: ['d', 'n'] }, { title: 'Results', items: ['W', 'dU', 'Q', 'rT'] }] },
      cmp: ['first-work', 'first-law', 'first-path', 'first-table'] },

    // ---------------- Electricity ----------------
    { mod: 'mod-elec', id: 'bb-field-sources', title: 'E-field of a line, a plane and two plates',
      note: 'One charged plane: σ/(2ε₀), the same at every distance. Between two planes with +σ and −σ: σ/ε₀ (outside: 0). E points away from + and towards −.',
      v: { sg: 'σ|surface charge density (size)|C/m²', Ep: 'E_plane|one plane σ/(2ε₀)|N/C', Epp: 'E_plates|between two opposite planes σ/ε₀|N/C', dp: 'd|distance between the plates|m', dV: 'ΔV|voltage between the plates|V', Q: 'Q|charge on one plate|C', A: 'A|area of one plate|m²', lam: 'λ|charge per metre of a long line (size)|C/m', r: 'r|distance from the line|m', El: 'E_line|long line λ/(2πε₀r)|N/C' },
      eq: ['Ep = sg/(2*eps0)', 'Epp = sg/eps0', 'dV = Epp*dp', 'sg = Q/A', 'El = lam/(2*pi*eps0*r)'], ex: { sg: 1e-6, dp: 0.01, lam: 1e-9, r: 0.05 },
      layout: { groups: [{ title: 'Charged planes', items: ['sg', 'Q', 'A', 'Ep', 'Epp'] }, { title: 'Two plates', items: ['dp', 'dV'] }, { title: 'Long charged line', items: ['lam', 'r', 'El'] }] },
      cmp: ['efield-plane', 'efield-dist', 'circuit-field'] },
    { mod: 'mod-elec', id: 'bb-charge-gravity', title: 'Charge falling (or rising) in a vertical field with gravity',
      note: 'Down is positive for a, v and h; E is positive upwards. a < 0 means the electric force wins and it goes up. The field can come from a charged floor: E = σ/(2ε₀).',
      v: { m: 'm|mass|kg', q: 'q|charge|C ±', Ee: 'E|field, up positive|N/C ±', Fn: 'F|net force, down positive|N ±', a: 'a|acceleration, down positive|m/s² ±', v0: 'v₀|start speed (down positive)|m/s ±', h: 'h|distance moved down|m ±', t: 't|time|s', v: 'v|end speed (down positive)|m/s ±', K: 'K|kinetic energy at the end|J' },
      eq: ['Fn = m*g - q*Ee', 'Fn = m*a', 'h = v0*t + 0.5*a*t^2', 'v = v0 + a*t', 'v^2 = v0^2 + 2*a*h', 'K = 0.5*m*v^2'], def: { v0: 0 }, ex: { m: 0.053, q: 1.3e-4, h: 0.2, t: 0.65 },
      layout: { groups: [{ title: 'The charge and the field', items: ['m', 'q', 'Ee', 'Fn', 'a'] }, { title: 'The motion', items: ['v0', 'h', 't', 'v', 'K'] }] },
      cmp: ['efield-floor', 'efield-field', 'efield-equilibrium'] },
  ];
  FORMULAS['10060'].cards.push(...cards);
})();
