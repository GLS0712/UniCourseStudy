// Data for the Question guide (features/guide/guide.js): how to get from the words of a question to the theory and the
// formulas, and whether one formula is enough. It is about question types, not about particular exam questions.
// This file has the shared lists; the question types are in guide-mechanics.js (spring) and guide-fields.js (fall).
//
//   groups   The situations on the page, in order: { id, title, law }. law: which law fits, in a line.
//   phrases  What words in a question mean in formulas: [regular expression, meaning].
//   units    Values the page recognises: [unit pattern, factor to SI, SI unit, quantity id, name, offset].
//   asks     What a question asks for: [regular expression, quantity id, name]. The ids are those of the Formula lookup.
//   types    The question types (GUIDES['10060'].types.push({ ... }) in the other two files):
//     id, g, t   short id, its group, and its title
//     see        what such a question looks like
//     idea       the theory: what is conserved, constant or balanced, and why that gives the answer
//     steps      the way to the answer, in order: { get, eq, how, s, skip, unit, opt, ask }
//                  get   what the step gives           eq   the formula (none: something to do that needs no formula)
//                  how   one line on how to use it     s    the Solver's calculator (a formula card's id or a data-card key)
//                  skip  when you don't need the step, "the speed is given"
//                  unit  a value with this SI unit in the question suggests that the step can be skipped
//                  opt   true: only some questions need it; it starts as not needed, and skip says when it is needed
//                  ask   an opt step turns on by itself when the question asks for one of these quantities ('x v t')
//     twist      other ways the same thing is asked: [[what is different, what you do then], ...]
//     trap       the usual mistake
//     cue        words that point to this type, 'weight:regular expression' (English and Danish, not case sensitive;
//                a negative weight speaks against it)
//     find       quantities it can be asked for (ids from the Formula lookup), a hint for the ranking
//     cmp        compendium sections      dia  Diagram Studio sketchpads      ex  solved exam questions (section ex-<id>)
// Formulas: _x or _{xy} is a subscript, ^2 or ^{-1} a superscript.
// `npm run check` checks the links, and that the example questions in guide-cases.json find their type.
var GUIDES = globalThis.GUIDES || {};   // shared with the other courses with a question guide
GUIDES['10060'] = {
  types: [],

  groups: [
    { id: 'motion', title: 'Something moves, and no forces are mentioned', law: 'Constant acceleration: the four motion equations. Changing acceleration: slope and area of the graph.' },
    { id: 'forces', title: 'Forces, ropes, friction or slopes', law: 'Draw the forces on one body, then ΣF = m·a in each direction. At rest or at constant velocity, ΣF = 0.' },
    { id: 'energy', title: 'Speeds, heights and springs, but no time', law: 'Compare two moments with energy: K_1 + U_1 + W_{other} = K_2 + U_2.' },
    { id: 'collide', title: 'Bodies collide, stick together or push apart', law: 'Momentum is conserved. Kinetic energy only if the collision is elastic.' },
    { id: 'rotation', title: 'Something turns or rolls', law: 'Forces and time: Στ = I·α. Speeds and heights: energy with ½Iω^2. Something lands on a turning body: L = I·ω is conserved.' },
    { id: 'heat', title: 'Heating, melting, mixing or conducting heat', law: 'Heat given = heat received, with Q = m·c·ΔT or m·L.' },
    { id: 'gas', title: 'A gas changes state', law: 'pV = nRT in every state, and ΔU = Q − W for every process.' },
    { id: 'engine', title: 'Engines, heat pumps and entropy', law: 'Energy in = energy out over a cycle. The Carnot value is the best possible.' },
    { id: 'gravity', title: 'Planets, satellites and orbits', law: 'Circular orbit: gravity is the centripetal force. Other motion: energy with U = −GMm/r.' },
    { id: 'electric', title: 'Charges, fields and voltages', law: 'Force: F = qE or Coulomb. Speed: energy qΔV. Several charges: add arrows for E and F, numbers for V and U.' },
    { id: 'circuit', title: 'Currents, wires and resistance', law: 'V = R·I, P = V·I and R = ρL/A.' },
    { id: 'magnetic', title: 'Magnetic fields and forces', law: 'F = qvB on a charge and F = I·L·B on a wire, with the direction from the right-hand rule.' },
    { id: 'induction', title: 'A magnetic flux changes', law: 'ε = −N·dΦ/dt. The induced current works against the change.' },
    { id: 'measure', title: 'Measurements, uncertainty and units', law: 'Propagate the uncertainties, compare with the spread, or combine units.' },
  ],

  phrases: [
    ['from rest|starts? at rest|(is|are) (initially )?at rest|released|fra hvile|i hvile|slippes', 'Start speed 0 (v_0 = 0 or ω_0 = 0)'],
    ['until it stops|comes? to (a )?(stop|rest|halt)|to rest|standser|går i stå', 'End speed 0 (v = 0)'],
    ['dropped|tabes', 'Start speed 0. Dropped from a moving plane, it keeps the speed of the plane.'],
    ['\\bsmooth\\b|frictionless|slippery|without friction|\\bicy\\b|\\bglat(te)?\\b|friktionsfri|gnidningsfri', 'No friction (μ = 0), so it turns no energy into heat'],
    ['\\brough\\b|\\bru(t|e)?\\b', 'Friction can act: at most μ_s·n at rest, and μ_k·n while it slides'],
    ['constant (velocity|speed)|konstant (hastighed|fart)', 'In a straight line there is no acceleration, so the forces balance: ΣF = 0'],
    ['constant (acceleration|deceleration)|konstant (acceleration|deceleration)', 'The four motion equations apply'],
    ['(massless|light|masseløs)[^.]{0,30}(pulley|trisse)|(pulley|trisse)[^.]{0,40}(massless|masseløs)', 'The rope force is the same on both sides of the pulley'],
    ['(neglect|ignor|\\bno\\b|without|uden)[^.]{0,15}(\\bair\\b|\\bluft)|se bort fra luft', 'Only gravity acts in the air: a = g downwards'],
    ['without (slipping|sliding)|(does|do) not slip|uden at glide|glider ikke', 'v = ω·R ties the motion to the rotation'],
    ['completely inelastic|stick together|\\bdocks?\\b|velcro|\\bclay\\b|embed|fuldstændigt? uelastisk', 'One common velocity after. Momentum is conserved, kinetic energy is not'],
    ['(?<!in)elastic(ally| collision)|(?<!u)elastisk (stød|kollision)', 'Both momentum and kinetic energy are conserved'],
    ['slowly|langsomt|reversib', 'Usually means reversible: the total entropy does not change'],
    ['isothermal(ly)?|constant temperature|konstant temperatur|isoterm', 'ΔT = 0, so ΔU = 0 and Q = W for an ideal gas'],
    ['adiabatic(ally)?|no heat (is )?exchange|adiabatisk', 'Q = 0'],
    ['insulated|isoleret', 'No heat gets in or out'],
    ['isobaric|constant pressure|konstant tryk|isobar', 'W = p·ΔV and Q = n·C_p·ΔT'],
    ['isochoric|constant volume|konstant volumen|isokor', 'W = 0, so Q = ΔU'],
    ['\\bmono?atomic|enatomig|monoatomar', 'C_V = 3/2·R and γ = 5/3'],
    ['\\bdiatomic|toatomig|diatomar', 'C_V = 5/2·R and γ = 7/5'],
    ['in equilibrium|static equilibrium|hold it still|i ligevægt', 'ΣF = 0, and Στ = 0 for a body that could turn'],
    ['far away|infinitely far|uendeligt? langt', 'Potential energy 0'],
    ['terminal (speed|velocity)', 'Drag balances gravity: a = 0'],
    ['into the (page|plane|paper|screen)|ind i (papiret|planen)', 'Drawn as ⊗: away from you'],
    ['out of the (page|plane|paper|screen)|ud af (papiret|planen)', 'Drawn as ⊙: towards you'],
    ['highest point|maximum height|højeste punkt', 'Thrown straight up or swinging: v = 0 there. In a sideways throw only v_y = 0'],
    ['continuation of previous|fortsættelse', 'It builds on the question before. Paste that one too, so its values are read'],
    ['which (of the )?(following )?statements|correct statements|hvilke[^.?]{0,20} udsagn', 'Several answers can be right: judge each one on its own'],
    ['independent|uafhængige?', 'Add the uncertainties as squares'],
  ],

  // Tried in this order, so longer units come first.
  units: [
    ['J/\\(?kg ?[·*]? ?K\\)?|J/kg/K', 1, 'J/(kg·K)', 'cs', 'Specific heat'],
    ['W/\\(?m ?[·*]? ?K\\)?', 1, 'W/(m·K)', 'kc', 'Thermal conductivity'],
    ['kJ/kg', 1e3, 'J/kg', 'Lh', 'Latent heat'], ['J/kg', 1, 'J/kg', 'Lh', 'Latent heat'],
    ['kg ?[·*]? ?m(?:²|\\^2|2)', 1, 'kg·m²', 'I', 'Moment of inertia'],
    ['[µμ]C/m(?:²|\\^2|2)', 1e-6, 'C/m²', 'sg', 'Surface charge density'], ['nC/m(?:²|\\^2|2)', 1e-9, 'C/m²', 'sg', 'Surface charge density'], ['C/m(?:²|\\^2|2)', 1, 'C/m²', 'sg', 'Surface charge density'],
    ['m/s ?(?:²|\\^2|2)', 1, 'm/s²', 'a', 'Acceleration'], ['km/hr?|km/t', 1 / 3.6, 'm/s', 'v', 'Speed'], ['km/s', 1e3, 'm/s', 'v', 'Speed'], ['m/s', 1, 'm/s', 'v', 'Speed'],
    ['kg/m(?:³|\\^3|3)', 1, 'kg/m³', 'rho', 'Density'], ['g/mol', 1e-3, 'kg/mol', 'Mm', 'Molar mass'], ['kg/mol', 1, 'kg/mol', 'Mm', 'Molar mass'],
    ['rad/s', 1, 'rad/s', 'w', 'Angular velocity'], ['rpm|(?:revolutions|rotations) per minute|omdrejninger (?:pr\\.?|per|i) minut(?:tet)?', Math.PI / 30, 'rad/s', 'w', 'Angular velocity'],
    ['kN/m', 1e3, 'N/m', 'k', 'Spring constant'], ['N/m', 1, 'N/m', 'k', 'Spring constant'], ['V/m|N/C', 1, 'V/m', 'Ef', 'Electric field'],
    ['N ?[·*]? ?m', 1, 'N·m', 'tau', 'Torque'],
    ['cm(?:²|\\^2|2)', 1e-4, 'm²', 'S', 'Area'], ['mm(?:²|\\^2|2)', 1e-6, 'm²', 'S', 'Area'], ['cm(?:³|\\^3|3)', 1e-6, 'm³', 'V', 'Volume'],
    ['m(?:⁻³|\\^-3|-3)', 1, 'm⁻³', 'ne', 'Carrier density'], ['m(?:³|\\^3|3)', 1, 'm³', 'V', 'Volume'], ['m(?:²|\\^2|2)', 1, 'm²', 'S', 'Area'],
    ['MeV', 1.602e-13, 'J', 'E', 'Energy'], ['keV', 1.602e-16, 'J', 'E', 'Energy'], ['eV', 1.602e-19, 'J', 'E', 'Energy'], ['kWh', 3.6e6, 'J', 'E', 'Energy'],
    ['MPa', 1e6, 'Pa', 'pr', 'Pressure or stress'], ['GPa', 1e9, 'Pa', 'pr', 'Pressure or stress'], ['kPa', 1e3, 'Pa', 'pr', 'Pressure'], ['Pa', 1, 'Pa', 'pr', 'Pressure'], ['atm', 101325, 'Pa', 'pr', 'Pressure'], ['bar', 1e5, 'Pa', 'pr', 'Pressure'],
    ['[µμ]C', 1e-6, 'C', 'q', 'Charge'], ['nC', 1e-9, 'C', 'q', 'Charge'], ['mC', 1e-3, 'C', 'q', 'Charge'],
    ['°\\s?C|℃|degrees C(?:elsius)?|grader C(?:elsius)?', 1, 'K', 'Tk', 'Temperature', 273.15],
    ['tonn?e?s?|tons?', 1e3, 'kg', 'm', 'Mass'], ['kg(?!\\s*[·⋅∙*]\\s*K)', 1, 'kg', 'm', 'Mass'], ['mg', 1e-6, 'kg', 'm', 'Mass'], ['g', 1e-3, 'kg', 'm', 'Mass'], ['u', 1.6605e-27, 'kg', 'm', 'Mass'],
    ['kJ', 1e3, 'J', 'E', 'Energy'], ['MJ', 1e6, 'J', 'E', 'Energy'], ['J', 1, 'J', 'E', 'Energy'], ['kW', 1e3, 'W', 'P', 'Power'], ['MW', 1e6, 'W', 'P', 'Power'], ['W', 1, 'W', 'P', 'Power'],
    ['kN', 1e3, 'N', 'F', 'Force'], ['N', 1, 'N', 'F', 'Force'], ['mT', 1e-3, 'T', 'B', 'Magnetic field'], ['T', 1, 'T', 'B', 'Magnetic field'],
    ['kV', 1e3, 'V', 'Vv', 'Voltage'], ['V', 1, 'V', 'Vv', 'Voltage'], ['mA', 1e-3, 'A', 'A', 'Current'], ['A', 1, 'A', 'A', 'Current'], ['Ω|ohm', 1, 'Ω', 'R', 'Resistance'],
    ['mol', 1, 'mol', 'nm', 'Amount of gas'], ['mL', 1e-6, 'm³', 'V', 'Volume'], ['lit(?:er|re)s?|L', 1e-3, 'm³', 'V', 'Volume'], ['kHz', 1e3, 'Hz', 'f', 'Frequency'], ['MHz', 1e6, 'Hz', 'f', 'Frequency'], ['Hz', 1, 'Hz', 'f', 'Frequency'],
    ['km', 1e3, 'm', 'x', 'Length'], ['cm', 1e-2, 'm', 'x', 'Length'], ['mm', 1e-3, 'm', 'x', 'Length'], ['nm', 1e-9, 'm', 'x', 'Length'], ['met(?:er|re)s?|m', 1, 'm', 'x', 'Length'],
    ['ms', 1e-3, 's', 't', 'Time'], ['min(?:utes?|utter)?', 60, 's', 't', 'Time'], ['hours?|timer|h', 3600, 's', 't', 'Time'], ['days?|dage|døgn', 86400, 's', 't', 'Time'], ['seconds?|sekunder|s', 1, 's', 't', 'Time'],
    ['K', 1, 'K', 'Tk', 'Temperature'], ['°|degrees|grader', 1, '°', 'th', 'Angle'],
  ],

  asks: [
    ['moment of inertia|inertimoment', 'I', 'moment of inertia'], ['angular acceleration|vinkelacceleration', 'al', 'angular acceleration'], ['angular (velocity|speed)|vinkelhastighed', 'w', 'angular velocity'], ['angular momentum|impulsmoment', 'Lz', 'angular momentum'],
    ['coefficient of[^.?]{0,20}friction|friction coefficient|gnidningskoefficient|friktionskoefficient', 'mu', 'friction coefficient'],
    ['tension|string force|snorkraft', 'Tn', 'rope force'], ['normal force|normalkraft', 'n', 'normal force'], ['torque|kraftmoment', 'tau', 'torque'],
    ['efficiency|nyttevirkning|virkningsgrad', 'eta', 'efficiency'], ['coefficient of performance|\\bCOP\\b|effektfaktor', 'cop', 'COP'], ['entropy|entropi', 'dS', 'entropy change'],
    ['uncertaint|usikkerhed', 'unc', 'uncertainty'], ['kinetic energy|kinetisk energi', 'K', 'kinetic energy'], ['energy|energi', 'E', 'energy'], ['power\\b|\\beffekt', 'P', 'power'],
    ['how much does it warm|temperature|temperatur', 'Tk', 'temperature'], ['heat\\b|varme\\b', 'Q', 'heat'], ['\\bwork\\b|arbejde', 'W', 'work'], ['momentum|bevægelsesmængde', 'p', 'momentum'], ['pressure|tryk\\b', 'pr', 'pressure'], ['volume|volumen|rumfang', 'V', 'volume'],
    ['current\\b|strøm(styrke)?\\b', 'A', 'current'], ['emf\\b|voltage|spænding', 'Vv', 'voltage'], ['resistance|modstand\\b', 'R', 'resistance'], ['magnetic field|magnetfelt', 'B', 'magnetic field'], ['electric field|elektriske? felt', 'Ef', 'electric field'], ['potential', 'Vv', 'potential'],
    ['acceleration', 'a', 'acceleration'], ['how fast|hvor hurtigt?|\\bspeed|velocity|velocities|hastighed|\\bfart', 'v', 'speed'], ['period|svingningstid|omløbstid', 'T', 'period'], ['frequency|frekvens', 'f', 'frequency'],
    ['how long (does|will|until|time)|hvor lang tid|\\btime\\b|\\bwhen (do|does|will)\\b|hvornår', 't', 'time'], ['how high|hvor højt?|height|højde', 'h', 'height'], ['radius|diameter|how thick', 'r', 'radius or diameter'],
    ['how far|how long must the (runway|track|road)|hvor lang skal|distance|position|hvor langt|afstand|strækning|displacement', 'x', 'distance'], ['angle|vinkel', 'th', 'angle'], ['mass\\b|masse\\b', 'm', 'mass'], ['charge\\b|ladning', 'q', 'charge'], ['force\\b|kraft', 'F', 'force'],
  ],
};
