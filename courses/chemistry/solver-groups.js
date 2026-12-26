// Subcategories of the Chemistry solver's topics, in order: the calculators in each group by their id. `npm run check`
// tests that every calculator of a topic listed here is in one group.
SOLVERS.chemistry.groups = {
  'mod-ref': [
    { id: 'tables', title: 'Data tables', note: 'Everything you would otherwise look up in the book.', items: ['data-tables', 'periodic-table', 'constants'] },
    { id: 'tools', title: 'Calculator, units and words', items: ['calculator', 'converter', 'glossary'] },
  ],
  'mod-atoms': [
    { id: 'light', title: 'Light and energy', note: 'Photons, ionising an atom, breaking a bond, the photoelectric effect.', items: ['photon', 'photoelectric'] },
    { id: 'electrons', title: 'Electrons and the periodic table', items: ['electron-config', 'quantum-numbers', 'trends', 'isotopes'] },
  ],
  'mod-stoich': [
    { id: 'reactions', title: 'Reactions', note: 'Balance first, then limiting reactant, yield and gas volumes.', items: ['balance', 'stoichiometry', 'percent-yield', 'oxidation-numbers'] },
    { id: 'amounts', title: 'Mass, moles and formulas', items: ['molar-mass', 'moles', 'empirical', 'combustion'] },
    { id: 'solutions', title: 'Concentrations', items: ['concentration', 'dilution', 'mixing', 'percent-molarity'] },
    { id: 'salts', title: 'Salts and precipitates', items: ['solubility-rules', 'salt-formula'] },
  ],
  'mod-bonding': [
    { id: 'shapes', title: 'Shape and polarity', items: ['vsepr', 'sigma-pi'] },
    { id: 'types', title: 'Type of bond and solid', items: ['ionic-character'] },
  ],
  'mod-states': [
    { id: 'gases', title: 'Gases', items: ['ideal-gas', 'gas-change', 'gas-mixture', 'gas-over-water', 'gas-from-liquid', 'air-needed'] },
    { id: 'solids', title: 'Solids and unit cells', items: ['unit-cell', 'particles'] },
    { id: 'vapour', title: 'Vapour pressure and boiling', items: ['clausius-clapeyron'] },
    { id: 'colligative', title: 'Freezing point, boiling point and osmosis', items: ['colligative-rank', 'freezing', 'boiling', 'osmotic'] },
  ],
  'mod-thermo': [
    { id: 'reaction', title: 'Heat and ΔG of a reaction', items: ['reaction-thermo', 'hess', 'heat-reaction', 'calorimetry'] },
    { id: 'gibbs-energy', title: 'Gibbs energy and K', items: ['gibbs', 'gibbs-k', 'gibbs-q'] },
  ],
  'mod-kinetics': [
    { id: 'temperature', title: 'Temperature and activation energy', items: ['arrhenius-two', 'arrhenius', 'arrhenius-fit'] },
    { id: 'orders', title: 'Order, time and half-life', items: ['order-fit', 'first-order', 'second-order', 'zero-order'] },
  ],
  'mod-equilibrium': [
    { id: 'constants', title: 'Equilibrium', items: ['equilibrium', 'kp-kc'] },
    { id: 'solubility', title: 'Solubility product', items: ['ksp', 'precipitation'] },
  ],
  'mod-acids': [
    { id: 'ph-basics', title: 'pH and constants', items: ['ph', 'ka-kb', 'ph-change'] },
    { id: 'weak', title: 'Weak acids and bases', items: ['weak-acid', 'weak-base'] },
    { id: 'buffers', title: 'Buffers and titration', items: ['buffer', 'titration'] },
  ],
  'mod-redox': [
    { id: 'cells', title: 'Cells', items: ['cell-builder', 'cell-potential', 'nernst'] },
    { id: 'strength', title: 'Oxidising and reducing agents', items: ['oxidizers'] },
  ],
  'mod-organic': [
    { id: 'structure', title: 'Groups and isomers', items: ['tbl-groups', 'unsaturation'] },
    { id: 'large', title: 'Peptides and polymers', items: ['peptide', 'tbl-polymers'] },
  ],
};
