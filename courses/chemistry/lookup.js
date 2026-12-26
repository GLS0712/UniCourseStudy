// The Chemistry solver's Formula lookup: the quantities you can pick, and which one each variable of a calculator is. The
// format is described at the top of courses/10060-physics/lookup.js.
LOOKUPS.chemistry = {
  searchExample: 'mass, molar mass, tryk, temperatur ...',
  example: 'mass, molar mass, volume and temperature given, pressure to find',
  general: '',
  groups: [
    { title: 'Amounts', items: [['m', 'm', 'Mass', 'gram masse vægt'], ['M', 'M', 'Molar mass', 'molecular weight molarmasse'], ['n', 'n', 'Amount (moles)', 'mol stofmængde'], ['N', 'N', 'Number of atoms or particles', 'antal molekyler avogadro'], ['V', 'V', 'Volume', 'litre rumfang volumen'], ['rho', 'ρ', 'Density', 'massefylde densitet'], ['C', 'C', 'Concentration', 'molarity molar koncentration'], ['mb', 'm', 'Molality', 'mol per kg molalitet'], ['pct', '%', 'Percent (mass, yield, split up)', 'procent udbytte yield']] },
    { title: 'Gases, solids and solutions', items: [['p', 'p', 'Pressure', 'atm partial vapour tryk damptryk'], ['T', 'T', 'Temperature', 'celsius kelvin temperatur'], ['Pi', 'Π', 'Osmotic pressure', 'osmotisk tryk'], ['dT', 'ΔT', 'Change of temperature', 'freezing boiling elevation depression temperaturændring frysepunkt kogepunkt'], ['i', 'i', 'van \'t Hoff factor', 'ions'], ['Kfb', 'K_f', 'Freezing or boiling constant', 'cryoscopic'], ['a', 'a', 'Edge of a unit cell', 'lattice enhedscelle'], ['r', 'r', 'Atomic radius', 'radius'], ['z', 'z', 'Atoms per unit cell', 'fcc bcc'], ['Mr', 'M_r', 'Molar mass of a repeating unit', 'polymer amino acid monomer']] },
    { title: 'Light', items: [['lam', 'λ', 'Wavelength', 'bølgelængde nm'], ['nu', 'ν', 'Frequency', 'frekvens'], ['Eph', 'E', 'Energy of a photon or electron', 'foton kinetic'], ['W', 'Φ', 'Work function', 'løsrivelsesarbejde'], ['Em', 'E', 'Energy per mole', 'ionization bond energy bindingsenergi ionisering']] },
    { title: 'Energy', items: [['q', 'q', 'Heat', 'varme'], ['cs', 'c_s', 'Specific heat', 'varmekapacitet'], ['dH', 'ΔH', 'Enthalpy change', 'heat of reaction entalpi vaporization'], ['dS', 'ΔS', 'Entropy change', 'entropi'], ['dG', 'ΔG', 'Gibbs energy', 'free energy gibbs'], ['K', 'K', 'Equilibrium constant', 'ligevægtskonstant kp kc'], ['Q', 'Q', 'Reaction quotient', 'reaktionsbrøk']] },
    { title: 'Reaction rates', items: [['k', 'k', 'Rate constant', 'hastighedskonstant'], ['A', 'A', 'Frequency factor', 'arrhenius'], ['Ea', 'E_a', 'Activation energy', 'aktiveringsenergi'], ['fk', 'k₂/k₁', 'Times faster', 'hurtigere'], ['t', 't', 'Time', 'tid'], ['th', 't½', 'Half-life', 'halveringstid']] },
    { title: 'Acids, bases and redox', items: [['pH', 'pH', 'pH', 'syre base'], ['pOH', 'pOH', 'pOH', ''], ['H', '[H₃O⁺]', 'Hydronium concentration', 'H+ acid'], ['OH', '[OH⁻]', 'Hydroxide concentration', 'base'], ['Ka', 'K_a', 'Acid constant Ka', 'syrekonstant'], ['pKa', 'pK_a', 'pKa', 'syrestyrke'], ['Kb', 'K_b', 'Base constant Kb', 'basekonstant'], ['pKb', 'pK_b', 'pKb', ''], ['E0', 'E°', 'Standard cell potential', 'voltage spænding'], ['Eh', 'E°', 'Electrode potential of a half-reaction', 'reduction potential elektrodepotentiale'], ['E', 'E', 'Cell potential now', 'nernst spænding'], ['ne', 'n', 'Electrons moved', 'elektroner']] },
  ],
  rules: [
    ['g', null, 'm'], ['kg', null, 'm'], ['g/mol', /repeat|one unit/, 'Mr'], ['g/mol', null, 'M'], ['mol', null, 'n'], ['L', null, 'V'], ['g/mL', null, 'rho'], ['g/L', /density/, 'rho'], ['M', /H₃O/, 'H'], ['M', /OH⁻/, 'OH'], ['M', null, 'C'], ['%', null, 'pct'],
    ['atm', /osmotic/, 'Pi'], ['atm', null, 'p'], ['mmHg', null, 'p'], ['T', null, 'T'], ['nm', null, 'lam'], ['Hz', null, 'nu'], ['J', /work/, 'W'], ['J', null, 'Eph'], ['kJ', null, 'q'], ['s', /half-life/, 'th'], ['s', null, 't'], ['V', /cathode|anode/, 'Eh'], ['V', /now/, 'E'], ['V', null, 'E0'],
    ['kJ/mol', /activation/, 'Ea'], ['kJ/mol', /work function/, 'W'], ['kJ/mol', /per mole of/, 'Em'], ['kJ/mol', /Gibbs/, 'dG'], ['kJ/mol', /^ΔH/, 'dH'], ['pm', /edge/, 'a'], ['pm', null, 'r'],
    ['', /^ΔS/, 'dS'], ['', /^ΔT/, 'dT'], ['', /molality/, 'mb'], ['', /van 't Hoff/, 'i'], ['', /^K_[fb]\|constant of/, 'Kfb'], ['', /^z\|/, 'z'], ['', /number of (atoms|particles)/, 'N'], ['', /specific heat/, 'cs'], ['', /rate constant/, 'k'], ['', /frequency factor/, 'A'], ['', /times larger/, 'fk'], ['', /electrons moved/, 'ne'], ['', /reaction quotient/, 'Q'], ['', /^K\||^K_[pc]\|/, 'K'], ['', /^pH|^pH[₁₂]/, 'pH'], ['', /^pOH/, 'pOH'], ['', /^K_a\|/, 'Ka'], ['', /^pK_a\|/, 'pKa'], ['', /^K_b\|/, 'Kb'], ['', /^pK_b\|/, 'pKb'],
    ['', /volume/, 'V'],
  ],
  kinds: { 'first-order.A0': 'C', 'first-order.At': 'C' },
  near: { 'm n': .3, 'E E0': .5, 'Em Ea': .2, 'Em W': .5, 'Eph W': .4, 'dH Em': .4, 'dH q': .4, 'Mr M': .5, 'T dT': .4, 'K Q': .3, 'OH C': .5, 'H C': .5, 'p Pi': .6 },
  pairs: { dT: ['T', 'T'] },
  zero: [['when no strong acid or base is added', ['buffer.nOH', 'buffer.nH']]],
  rank: { 'ideal-gas': 5, moles: 5, concentration: 4, 'gas-change': -2, particles: -3 },
  bridge: ['n', 'M', 'C', 'K', 'mb', 'Ka'],
  chains: { 'mod-states': ['mod-stoich'], 'mod-thermo': ['mod-stoich'], 'mod-acids': ['mod-stoich'], 'mod-redox': ['mod-thermo'], 'mod-kinetics': [], 'mod-equilibrium': ['mod-thermo'] },
  cards: {
    'molar-mass': { v: { M: 'M|molar mass|g/mol', m: 'm|mass|g', n: 'n|amount|mol' }, eq: ['m = n*M'], in: ['m', 'M'] },
    'arrhenius-fit': { v: { k: 'k|rate constant|', T: 'T|temperature|T', Ea: 'E_a|activation energy|kJ/mol', A: 'A|frequency factor|' }, eq: ['ln(k) = ln(A) - Ea*1000/(R*T)'], in: ['k', 'T', 'A'] },
    titration: { v: { Cm: 'C|concentration in the flask|M', V: 'V|volume in the flask|L', Ct: 'C_t|concentration added|M', Ve: 'V_e|volume at equivalence|L' }, eq: ['Cm*V = Ct*Ve'], in: ['Cm', 'V', 'Ct'] },
  },
  skip: ['exam-list', ...CHEM_CARDS.map(c => c.key).filter(k => !['molar-mass', 'arrhenius-fit', 'titration'].includes(k))],
};
