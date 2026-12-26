// Data for the Chemistry question guide (features/guide/guide.js): how to get from the words of a question to the
// theory and the formulas. It is about question types, not about particular exam questions. The fields are described
// at the top of courses/10060-physics/guide.js; the extra ones here (example, noCalc, method, test) replace the page's
// own texts. This file has the shared lists; the question types are in guide-substances.js (atoms, bonding, organic,
// complexes), guide-physical.js (amounts, gases, solutions, heat, rates) and guide-equilibria.js (equilibrium, acids,
// redox). `npm run check` checks the links, and that the example questions in guide-cases.json find their type.
var GUIDES = globalThis.GUIDES || {};   // shared with the other courses with a question guide
GUIDES.chemistry = {
  types: [],
  example: 'buffer after adding NaOH',
  noCalc: 'You answer it from rules, a table or a drawing.',

  method: [
    ['Find what is asked for', 'Note its unit. If the answers are sentences, find out what the statements are about.'],
    ['Write the balanced equation', 'Almost every calculation needs it. Include charges and the states (s), (l), (g) and (aq).'],
    ['List what is given, in the right units', 'Grams become moles, millilitres become litres and °C becomes kelvin. “STP”, “excess” and “saturated” are values too.'],
    ['Name the situation', 'Does the reaction run to completion (stoichiometry) or stop at an equilibrium (K)? Is it about speed (rate) or about how far it goes?'],
    ['Count the unknowns', 'Use the test below to see if one formula is enough.'],
    ['Check the answer', 'Is the size reasonable? A yield is below 100 %, a concentration is not negative and an acid has pH below 7.'],
  ],
  test: `<h3>One formula or several?</h3>
<p>Write the formula that contains what you are asked for. Cross off everything the question gives. Then look at what is left:</p>
<dl class="qg-test"><dt>Only the thing you want</dt><dd><b>One formula is enough.</b> Solve for it.</dd>
<dt>An amount in moles</dt><dd><b>Go through moles first.</b> n = m/M, n = C·V or n = pV/RT, then the ratio in the balanced equation.</dd>
<dt>An equilibrium concentration</dt><dd><b>Make a table</b> of start, change and equilibrium, and solve the expression for K.</dd>
<dt>A constant such as K, E° or ΔH°</dt><dd><b>Take it from a table</b>, or find it from another one: ΔG° = −RT·ln K = −nF·E°.</dd></dl>`,

  groups: [
    { id: 'atoms', title: 'Atoms, light and the periodic table', law: 'Count protons and electrons. Light: E = h·ν = h·c/λ. Trends: size grows down and to the left, ionisation energy up and to the right.' },
    { id: 'bonding', title: 'Bonds, Lewis structures and shapes', law: 'Count the valence electrons, draw the Lewis structure, then count the domains around the centre (VSEPR).' },
    { id: 'forces', title: 'Solids, liquids and forces between particles', law: 'Name the strongest force between the particles. Stronger forces give a higher boiling point and a lower vapour pressure.' },
    { id: 'amounts', title: 'Formulas, masses and reaction equations', law: 'Go through moles: n = m/M, then the ratios of the balanced equation.' },
    { id: 'gas', title: 'Gases', law: 'p·V = n·R·T. In a mixture each gas has its own partial pressure, p_i = x_i·p.' },
    { id: 'solution', title: 'Solutions, mixing and colligative properties', law: 'n = C·V. Freezing, boiling and osmotic effects count dissolved particles (van ’t Hoff factor i).' },
    { id: 'thermo', title: 'Heat, enthalpy, entropy and Gibbs energy', law: 'ΔG = ΔH − T·ΔS. ΔH° and ΔS° are products minus reactants.' },
    { id: 'kinetics', title: 'How fast a reaction goes', law: 'rate = k·[A]^m·[B]^n, found by experiment. Temperature changes k (Arrhenius).' },
    { id: 'equilibrium', title: 'Equilibrium and solubility', law: 'At equilibrium Q = K. Compare Q with K to see which way the reaction goes.' },
    { id: 'acids', title: 'Acids, bases and buffers', law: 'First let strong acids and bases react completely, then use K_a or K_b on what is left.' },
    { id: 'redox', title: 'Redox, cells and electrolysis', law: 'Electrons lost = electrons gained. ΔG° = −n·F·E°.' },
    { id: 'organic', title: 'Organic molecules and polymers', law: 'Find the functional groups; they decide the name, the isomers and the reactions.' },
    { id: 'complex', title: 'Transition metals and complexes', law: 'Find the charge of the metal, count its d electrons, then fill the split d orbitals.' },
  ],

  phrases: [
    ['\\bSTP\\b|standard temperature and pressure', 'STP: T = 273.15 K and p = 1 atm, so 1 mol of gas takes 22.4 L'],
    ['standard (state|conditions)', 'Standard state: 1 bar (1 atm), 1 M solutions, usually 25 °C'],
    ['room temperature', 'T = 298 K'],
    ['\\bin excess\\b|excess of|an excess', 'In excess: it does not run out, so the other reactant limits'],
    ['limiting (reactant|reagent)', 'The reactant that runs out first decides how much product forms'],
    ['saturated', 'Saturated: the solid is in equilibrium with its ions, so Q = K_{sp}'],
    ['collected over water', 'The gas is mixed with water vapour: p_{gas} = p_{total} − p_{water}'],
    ['constant volume', 'Constant volume: the partial pressures change only when a reaction changes the amounts'],
    ['(completely|fully) dissociat|strong electrolyte', 'It splits fully into ions: count every ion in i and in the concentrations'],
    ['strong acid', 'A strong acid is fully split: [H_3O^+] = its concentration'],
    ['weak acid', 'A weak acid is only partly split: use K_a'],
    ['weak base', 'A weak base reacts partly with water: use K_b'],
    ['equivalence point', 'Equivalence point: just enough base (or acid) added to react with everything'],
    ['half.?equivalence|half.?way', 'Half-way to equivalence: pH = pK_a'],
    ['\\bbuffer', 'A weak acid and its base together: pH = pK_a + log(n_{base}/n_{acid})'],
    ['exothermic', 'Exothermic: heat is given off, ΔH < 0'],
    ['endothermic', 'Endothermic: heat is taken up, ΔH > 0'],
    ['spontaneous', 'Spontaneous: ΔG < 0 (for a cell, E > 0)'],
    ['at equilibrium|reaches? equilibrium', 'Equilibrium: Q = K, and ΔG = 0'],
    ['half.?life', 'Half-life: the time until half is left'],
    ['first.?order', 'First order: ln[A] falls in a straight line, t_½ = ln 2/k'],
    ['second.?order', 'Second order: 1/[A] rises in a straight line'],
    ['zeroth.?order|zero.?order', 'Zero order: [A] falls in a straight line'],
    ['catalyst', 'A catalyst lowers E_a. It does not change K or ΔH'],
    ['diamagnetic', 'Diamagnetic: no unpaired electrons'],
    ['paramagnetic', 'Paramagnetic: at least one unpaired electron'],
    ['isoelectronic', 'Isoelectronic: the same number of electrons'],
    ['ground state', 'Ground state: the electrons fill the lowest orbitals first'],
  ],

  // [unit pattern, factor, unit the value is shown in, quantity id of the Formula lookup, name, offset]
  units: [
    ['kJ ?/ ?mol|kJ ?[·*]? ?mol(?:⁻¹|\\^-1|-1)', 1, 'kJ/mol', 'dH', 'Energy per mole'],
    ['J ?/ ?\\(?mol ?[·*]? ?K\\)?|J ?[·*]? ?K(?:\\^-1|-1) ?[·*]? ?mol(?:\\^-1|-1)', 1, 'J/(mol·K)', 'dS', 'Entropy'],
    ['J ?/ ?\\(?g ?[·*]? ?(?:K|°C)\\)?', 1, 'J/(g·K)', 'cs', 'Specific heat'],
    ['g ?/ ?mol|g ?[·*]? ?mol(?:\\^-1|-1)', 1, 'g/mol', 'M', 'Molar mass'],
    ['g ?/ ?(?:mL|cm(?:\\^3|3|³))', 1, 'g/mL', 'rho', 'Density'], ['g ?/ ?L', 1, 'g/L', 'rho', 'Mass per litre'],
    ['mol ?/ ?L', 1, 'M', 'C', 'Concentration'], ['mmol ?/ ?L', 1e-3, 'M', 'C', 'Concentration'],
    ['mol ?/ ?kg|m(?!\\s*\\()', 1, 'mol/kg', 'mb', 'Molality'],
    ['M', 1, 'M', 'C', 'Concentration'], ['mM', 1e-3, 'M', 'C', 'Concentration'], ['μM', 1e-6, 'M', 'C', 'Concentration'],
    ['°\\s?C|℃|degrees C(?:elsius)?|grader C(?:elsius)?|oC', 1, 'K', 'T', 'Temperature', 273.15], ['K', 1, 'K', 'T', 'Temperature'],
    ['atm', 1, 'atm', 'p', 'Pressure'], ['bar', 1 / 1.01325, 'atm', 'p', 'Pressure'], ['kPa', 1 / 101.325, 'atm', 'p', 'Pressure'], ['Pa', 1 / 101325, 'atm', 'p', 'Pressure'], ['mm ?Hg|torr|Torr', 1 / 760, 'atm', 'p', 'Pressure'],
    ['mmol', 1e-3, 'mol', 'n', 'Amount'], ['mol(?:es?)?', 1, 'mol', 'n', 'Amount'],
    ['mg', 1e-3, 'g', 'm', 'Mass'], ['kg', 1e3, 'g', 'm', 'Mass'], ['g(?:rams?)?', 1, 'g', 'm', 'Mass'], ['tonn?e?s?', 1e6, 'g', 'm', 'Mass'],
    ['mL|ml|cm(?:\\^3|3|³)', 1e-3, 'L', 'V', 'Volume'], ['μL', 1e-6, 'L', 'V', 'Volume'], ['lit(?:er|re)s?|L|dm(?:\\^3|3|³)', 1, 'L', 'V', 'Volume'],
    ['kJ', 1, 'kJ', 'q', 'Heat'], ['J', 1e-3, 'kJ', 'q', 'Heat'],
    ['nm', 1, 'nm', 'lam', 'Wavelength'], ['pm', 1, 'pm', 'r', 'Length'], ['Å', 100, 'pm', 'r', 'Length'],
    ['Hz', 1, 'Hz', 'nu', 'Frequency'],
    ['seconds?|s', 1, 's', 't', 'Time'], ['min(?:utes?)?', 60, 's', 't', 'Time'], ['hours?|h', 3600, 's', 't', 'Time'], ['days?', 86400, 's', 't', 'Time'], ['years?', 31557600, 's', 't', 'Time'],
    ['V(?!\\s*\\()', 1, 'V', 'E0', 'Voltage'], ['A(?!\\s*(?:\\+|->|→|\\())', 1, 'A', 'I', 'Current'],
    ['%', 1, '%', 'pct', 'Percent'],
  ],

  asks: [
    ['\\bpOH\\b', 'pOH', 'pOH'], ['\\bpKa\\b|pK_?a', 'pKa', 'pKa'], ['\\bpH\\b', 'pH', 'pH'],
    ['equilibrium constant|ligevægtskonstant|\\bK_?(sp|c|p)\\b|value of (the )?K\\b', 'K', 'equilibrium constant'], ['reaction quotient', 'Q', 'reaction quotient'],
    ['activation energy|aktiveringsenergi', 'Ea', 'activation energy'], ['rate constant|hastighedskonstant', 'k', 'rate constant'], ['half.?life|halveringstid', 'th', 'half-life'],
    ['rate law|order of (the )?reaction|reaction order', 'k', 'rate law'],
    ['wavelength|bølgelængde', 'lam', 'wavelength'], ['frequency|frekvens', 'nu', 'frequency'], ['work function', 'W', 'work function'],
    ['gibbs|free energy|Δ ?G', 'dG', 'Gibbs energy'], ['entropy|Δ ?S', 'dS', 'entropy change'], ['enthalpy|Δ ?H|heat of (reaction|vapor|fusion|combustion)', 'dH', 'enthalpy change'], ['how much heat|heat (is )?(released|absorbed|required|needed)', 'q', 'heat'],
    ['cell potential|standard potential|emf\\b|voltage', 'E0', 'cell potential'],
    ['molar mass|molecular (weight|mass)|molarmasse', 'M', 'molar mass'], ['percent yield|yield|udbytte', 'pct', 'percent yield'], ['mass percent|percentage|percent', 'pct', 'percent'],
    ['osmotic pressure|osmotisk tryk', 'Pi', 'osmotic pressure'], ['partial pressure|vapou?r pressure|pressure|tryk\\b', 'p', 'pressure'],
    ['freezing point|boiling point|melting point|temperature|temperatur', 'T', 'temperature'],
    ['molality', 'mb', 'molality'], ['concentration|molarity|koncentration', 'C', 'concentration'],
    ['density|massefylde', 'rho', 'density'], ['volume|volumen|rumfang', 'V', 'volume'], ['mass\\b|how many grams|masse\\b', 'm', 'mass'], ['how many moles|number of moles|amount of substance', 'n', 'amount in moles'],
    ['what current|size of the current|strømstyrke', 'I', 'current'],
    ['radius', 'r', 'radius'], ['how long|time\\b', 't', 'time'],
  ],
};
