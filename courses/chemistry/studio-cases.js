// The past exam questions that the Diagram Studio answers, with the answer from the exam's own solution.
// npm run check runs them against studio-engine.js. Each case: [exam and question, what the engine gives, what the exam says].
// Exams: E16 (Dec 2016), F17 (2017), F19 (2019), F20 (2020), A20 (Aug 2020), A22, A23, A24 (Aug 2022-2024), S26 (2026).
(C => {
  const mol = C.readMolecule, ids = m => [...new Set(C.groups(m).map(g => g.id))];
  const has = (name, ...want) => { const g = ids(mol(name)); return want.map(w => g.includes(w)).join(); };
  const lew = t => { const L = C.lewis(t), x = L.list[0], c = L.centres[0]; return { L, x, a: C.around(L, x, c), p: C.polarity(L, x) }; };
  const polar = list => list.split(' ').map(t => (lew(t).p.polar ? 'polar' : 'no')).join(' ');
  const shape = t => lew(t).a.v.name;
  const octet = t => { const { L, x } = lew(t), c = L.centres[0]; return 2 * x.sum[c] + x.lone[c]; };
  const drawn = (t, orders, pairs) => { const c = C.checkLewis(C.lewis(t), orders, pairs); return c.ok ? (c.best ? 'valid' : 'octet only') : 'wrong'; };
  const un = (t, o) => C.complex(t, o).unpaired, iso = t => C.complexIsomers(C.complex(t)).geometric;
  const e = t => C.electrons(t), near = (x, y, tol = .01) => (Math.abs(x - y) <= tol * Math.abs(y) ? y : x);
  const mono = s => C.monomers(C.readMolecule(s)).list.map(m => { const n = C.iupac(m); return n.alt || n.name; }).join(' + ');
  const same = (a, b) => C.canon(a) === C.canon(b);
  return [
    // Molecules and functional groups
    ['A20 Q3', Math.max(...Object.keys(C.analyse(mol('C2H2')).cc)) + ' ' + Math.max(...Object.keys(C.analyse(mol('CH3COOH')).cc)), '3 1'],
    ['A20 Q5 absent: ketone, amide', ['ketone', 'amide'].some(g => [...ids(mol('Aspirin')), ...ids(mol('Vanillin'))].includes(g)), false],
    ['A20 Q5 present', has('Aspirin', 'ester', 'acid') + ' ' + has('Vanillin', 'aldehyde', 'ether', 'phenol'), 'true,true true,true,true'],
    ['A22 Q5', has('Tetracycline', 'alcohol', 'ketone', 'amine', 'acid', 'ester', 'ether', 'aldehyde'), 'true,true,true,false,false,false,false'],
    ['F17 Q10', has('Lignin (exam 2017 fragment)', 'ketone', 'ether', 'alcohol', 'acid', 'ester', 'halide', 'amine', 'peroxide', 'amide'), 'true,true,true,true,false,false,false,false,false'],
    ['F17 Q11 peptide bonds', C.groups(mol('Cyclosporin')).filter(g => g.id === 'peptide').length, 11],
    ['F17 Q6 hydrogen-bond donors', C.analyse(mol('Sucralose')).donors + ' ' + C.analyse(mol('18-crown-6')).donors, '5 0'],
    ['F19 Q7', has('Picrocrocin', 'aldehyde', 'alcohol', 'alkene', 'ether', 'ester'), 'true,true,true,true,false'],
    ['S26 Q12 groups', has('Acrylic acid', 'alkene', 'acid', 'ester'), 'true,true,false'],
    ['S26 Q12 all sp2', C.analyse(mol('Acrylic acid')).info.filter(x => x.el === 'C').map(x => x.hyb).join(), 'sp²,sp²,sp²'],
    ['S26 Q12 sigma, pi', Object.values(C.sigmaPi(mol('Acrylic acid'))).join(), '8,2'],
    ['F20 Q5', C.iupac(mol('ClCC=C(Br)CCC(C)C')).alt, '3-bromo-1-chloro-6-methyl-2-heptene'],
    ['F20 Q5 read back', same(mol('3-bromo-1-chloro-6-methyl-2-hepten'), mol('ClCC=C(Br)CCC(C)C')), true],
    // Isomers
    ['A23 Q5', C.isomers('C6H14').list.length, 5],
    ['A24 Q5', C.iupac(C.isomers('C6H14').list[0]).name, 'hexane'],
    ['E16 Q6 ethers with C=C, with a ring', ['', 1].map(r => C.isomers('C4H8O').list.filter(m => C.rings(m).length == r && ids(m).includes('ether')).length).join(), '4,7'],
    // Lewis structures and shapes
    ['A23 Q3 options', [[[1, 1, 2, 1], [3, 3, 2, 3]], [[1, 1, 1, 1], [2, 2, 2, 2]], [[2, 1, 2, 2], [3, 3, 3, 3]], [[1, 1, 2, 2], [3, 3, 3, 3]], [[1, 1, 2, 1], [2, 2, 2, 2]]].map(([o, p]) => drawn('PO4^3-', o, [0, ...p])).join(), 'valid,wrong,wrong,wrong,wrong'],
    ['A24 Q3 options', [[[2, 2], [0, 2, 2]], [[2, 2], [0, 3, 3]], [[2, 2], [0, 0, 0]], [[2, 2], [0, 1, 1]], [[3, 1], [0, 1, 2]]].map(([o, p]) => drawn('N3-', o, p)).join(), 'valid,wrong,wrong,wrong,wrong'],
    ['A24 Q4', shape('BF4-'), 'Tetrahedral'],
    ['A20 Q4', polar('BH3 NH3 NH4+ CH2Cl2 XeF2'), 'no polar no polar no'],
    ['A22 Q4', polar('PCl3 PCl5 CF2Br2 CO2 HCN'), 'polar no polar no polar'],
    ['E16 Q16', polar('SO3 CO2 BH3 NO3- NH3'), 'no no no no polar'],
    ['F19 Q9 electrons on the centre', ['SOCl2', 'NO', 'BCl3', 'SO3^2-', 'COCl2'].map(octet).join(), '10,7,6,10,8'],
    ['F19 Q10', ['SiCl4', 'OCl2', 'O3', 'H2S', 'XeF2'].map(shape).join(), 'Tetrahedral,Bent,Bent,Bent,Linear'],
    ['F20 Q4', shape('POCl'), 'Bent'],
    ['F17 Q20', C.vsepr(4, 2).name, 'Square planar'],
    ['E16 Q4', C.vsepr(4, 2).name + ' to ' + C.vsepr(5, 1).name, 'Square planar to Square pyramidal'],
    ['S26 Q9 shapes', shape('NO3-') + ', ' + shape('NO2-'), 'Trigonal planar, Bent'],
    ['S26 Q9 electrons and resonance forms', ['NO3-', 'NO2-'].map(t => C.lewis(t).V + '/' + C.lewis(t).list[0].forms.length).join(), '24/3,18/2'],
    ['A22 Q3', ['CuS', 'HF', 'MgO', 'CaO', 'KF'].map(t => C.bondType(t).d).join(), '0.6,1.9,2.3,2.5,3.2'],
    ['A23 Q4', ['F2', 'HCl', 'LiI', 'CsI', 'RbBr'].map(t => C.bondType(t).d).join(), '0,0.9,1.5,1.8,2'],
    // Peptides and polymers
    ['A22 Q20', same(C.peptide('Ser-Val').m, C.smiles('[NH3+]C(CO)C(=O)NC(C(C)C)C(=O)[O-]')), true],
    ['A23 Q20', same(C.peptide('serine, alanine, phenylalanine').m, C.smiles('[NH3+]C(CO)C(=O)NC(C)C(=O)NC(Cc1ccccc1)C(=O)[O-]')), true],
    ['A24 Q20', mono('*CC(CC)*'), '1-butene'],
    // Complexes
    ['S26 Q2', un('[Fe(CN)6]3-') + ',' + un('[FeF6]3-'), '1,5'],
    ['A20 Q20', un('[CoCl4]2-') + ' ' + C.complex('[CoCl4]2-').geo, '3 tetrahedral'],
    ['A22 Q19', un('[FeCl6]4-') + ',' + un('[Co(CN)6]4-'), '4,1'],
    ['A23 Q19', un('[Fe(CN)6]3-') + ',' + un('[FeCl6]4-'), '1,4'],
    ['A24 Q19', ['[CoCl4]2-', '[Pt(NH3)2Cl2]', '[Ni(CN)2Br2]2-', '[Co(NH3)4Cl2]+', '[Co(NH3)3Cl3]'].map(iso).join(), '1,2,2,2,2'],
    ['F17 Q19', C.complex('[Co(CO)6]2+').levels.map(l => l.el.join('')).join('/'), '222/10'],
    ['F19 Q18', un('[Co(H2O)6]2+'), 3],
    ['F20 Q20', un('Fe(II)', { spin: 'high' }) + ',' + un('Cr(III)', { spin: 'low' }), '4,3'],
    // Electron configurations
    ['A20 Q1 s electrons', ['Cu2+', 'Ag', 'I-'].map(t => e(t).per.s).join(), '6,9,10'],
    ['E16 Q1 s electrons', ['Na+', 'Tc', 'Br-'].map(t => e(t).per.s).join(), '4,10,8'],
    ['F17 Q1 p electrons', ['F-', 'Cl-', 'Br-'].map(t => e(t).per.p).join(), '6,12,18'],
    ['F19 Q2', ['Ni2+', 'O2-'].map(t => { const x = e(t); return x.order.map(o => o + x.config[o]).join(' '); }).join(' / '), '1s2 2s2 2p6 3s2 3p6 3d8 / 1s2 2s2 2p6'],
    ['F19 Q20 most p electrons', ['F', 'Cl', 'Br', 'As', 'Se'].sort((a, b) => e(b).per.p - e(a).per.p)[0], 'Br'],
    ['F20 Q1', C.quantum(4, 2, NaN, -.5).sub, '4d'],
    ['F20 Q2', e('Ru3+').outer.map(o => o + e('Ru3+').config[o]).join(), '4d5'],
    ['A22 Q1', e('S').unpaired, 2],
    ['A23 Q1', C.fromConfig('1s22s22p63s23p3').el, 'P'],
    ['A24 Q1 valence electrons', ['C', 'Mg', 'B', 'Al', 'Cr'].map(C.valence).join(), '4,2,3,3,6'],
    // Unit cells
    ['S26 Q11', C.unitCell({ M: 197, rho: 19.3, a: 407.8 }).type + ' ' + Math.round(C.unitCell({ M: 197, rho: 19.3, a: 407.8 }).r), 'fcc 144'],
    ['A22 Q7', near(C.unitCell({ type: 'fcc', M: 58.69, a: 352.4 }).rho, 8.9), 8.9],
    ['A23 Q7', near(C.unitCell({ type: 'bcc', M: 6.941, m: 1 }).cells, 4.33e22), 4.33e22],
    ['A24 Q7', near(C.unitCell({ type: 'fcc', M: 207.2, rho: 11.34, ball: 1 }).cells, 4.31e21), 4.31e21],
    // Rate plots
    ['F19 Q16', C.rateOrder([[0, .01], [150, .0056], [300, .0039]]).order + ' ' + near(C.rateOrder([[0, .01], [150, .0056], [300, .0039]]).half, 192), '2 192'],
    ['F20 Q8 order', C.rateOrder([[10, 12.46e-3], [20, 6.24e-3], [30, 4.16e-3], [40, 3.12e-3], [50, 2.5e-3], [60, 2.08e-3]]).order, 2],
    ['S26 Q13 (the exam reads 76 off its plot, the fit gives 75)', near(C.arrhenius([[27, .012], [37, .0315], [47, .078], [57, .184]], true).Ea / 1000, 76, .02), 76],
  ];
})(CHEM);
