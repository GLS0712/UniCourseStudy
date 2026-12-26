// The Chemistry Diagram Studio: draw and analyse molecules, and the other drawings the past exams ask about (Lewis
// structures, shapes, isomers, peptides, polymers, d-orbital diagrams, electron boxes, unit cells, rate plots).
// The chemistry is in studio-engine.js (CHEM); this file is the page around it. The tool around the sketchpads
// (switching, redrawing, colours) is features/diagrams/diagrams.js.
//
// The ids of the sketchpads are links (#chemistry/diagrams/ch-lewis) and must not change. A fourth part fills in the
// sketchpad: #chemistry/diagrams/ch-lewis/PO4^3-, #chemistry/diagrams/ch-mol/Aspirin, #chemistry/diagrams/ch-complex/[FeF6]3-.
// The exam buttons (data-ex) are in EXAMPLES; studio-cases.js has the answers they must give.
{
  // [button text, value of each field in order], for every sketchpad. The first field is the main one.
  const EXAMPLES = {
    'ch-mol': [['Aug 2020 Q5: aspirin', 'Aspirin'], ['Aug 2020 Q5: vanillin', 'Vanillin'], ['Aug 2022 Q5', 'Tetracycline'], ['2026 Q12: acrylic acid', 'Acrylic acid'], ['2019 Q7: picrocrocin', 'Picrocrocin'], ['2017 Q10: lignin', 'Lignin (exam 2017 fragment)'], ['2017 Q6: sucralose', 'Sucralose'], ['2017 Q11: cyclosporin', 'Cyclosporin'], ['2020 Q5: name it', '3-bromo-1-chloro-6-methyl-2-heptene']],
    'ch-lewis': [['Aug 2023 Q3: PO₄³⁻', 'PO4^3-'], ['Aug 2024 Q3: N₃⁻', 'N3-'], ['2026 Q9: NO₃⁻', 'NO3-'], ['2026 Q9: NO₂⁻', 'NO2-'], ['Aug 2024 Q4: BF₄⁻', 'BF4-'], ['Aug 2022 Q4: PCl₃', 'PCl3'], ['PCl₅', 'PCl5'], ['CF₂Br₂', 'CF2Br2'], ['2019 Q9: SOCl₂', 'SOCl2'], ['2019 Q10: XeF₂', 'XeF2'], ['2020 Q4: ABC', 'POCl']],
    'ch-shapes': [['2017 Q20: UnH₄ with two lone pairs', '4,2'], ['Dec 2016 Q4: square pyramidal', '5,1']],
    'ch-isomers': [['Aug 2023 Q5: C₆H₁₄', 'C6H14', ''], ['Dec 2016 Q6: ethers C₄H₈O', 'C4H8O', 'ether']],
    'ch-peptide': [['Aug 2022 Q20', 'Ser-Val'], ['Aug 2023 Q20', 'Ser-Ala-Phe']],
    'ch-polymer': [['Aug 2024 Q20', '-CH2-CH(CH2CH3)-', ''], ['PVC', '', 'Vinyl chloride'], ['Polystyrene', '', 'Styrene'], ['Nylon-6,6', '', 'Adipic acid + Hexamethylenediamine'], ['PET (polyester)', '', 'Terephthalic acid + Ethylene glycol'], ['Kevlar', '', 'Terephthalic acid + p-Phenylenediamine']],
    'ch-complex': [['2026 Q2: [Fe(CN)₆]³⁻', '[Fe(CN)6]3-'], ['2026 Q2: [FeF₆]³⁻', '[FeF6]3-'], ['Aug 2022 Q19: [FeCl₆]⁴⁻', '[FeCl6]4-'], ['[Co(CN)₆]⁴⁻', '[Co(CN)6]4-'], ['Aug 2020 Q20: [CoCl₄]²⁻', '[CoCl4]2-'], ['2017 Q19: [Co(CO)₆]²⁺', '[Co(CO)6]2+'], ['2019 Q18: [Co(H₂O)₆]²⁺', '[Co(H2O)6]2+'], ['2020 Q20: Fe(II) high spin', 'Fe(II)', 'auto', 'high'], ['Aug 2024 Q19: [Co(NH₃)₄Cl₂]⁺', '[Co(NH3)4Cl2]+'], ['[Pt(NH₃)₂Cl₂]', '[Pt(NH3)2Cl2]'], ['[Co(NH₃)₃Cl₃]', '[Co(NH3)3Cl3]']],
    'ch-electrons': [['Aug 2020 Q1', 'Cu2+, Ag, I-'], ['Dec 2016 Q1', 'Na+, Tc, Br-'], ['2017 Q1', 'F-, Cl-, Br-'], ['2019 Q2: NiO', 'Ni2+, O2-'], ['2019 Q20', 'F, Cl, Br, As, Se'], ['2020 Q2: Ru₂O₃', 'Ru3+, O2-'], ['Aug 2022 Q1', 'S'], ['Aug 2023 Q1', '1s2 2s2 2p6 3s2 3p3'], ['Aug 2024 Q1', 'C, Mg, B, Al, Cr']],
    // type, element, M, density, edge, radius, mass, ball
    'ch-cell': [['2026 Q11: which structure?', 'auto', '', '197.0', '19.3', '407.8', '', '', ''], ['Aug 2022 Q7: Ni density', 'fcc', 'Ni', '', '', '352.4', '', '', ''], ['Aug 2023 Q7: Li', 'bcc', 'Li', '', '', '', '', '1.0', ''], ['Aug 2024 Q7: Pb ball', 'fcc', 'Pb', '', '11.34', '', '', '', '1.0']],
    'ch-bond': [['Aug 2022 Q3', 'HF, CaO, CuS, KF, MgO'], ['Aug 2023 Q4', 'HCl, F2, RbBr, CsI, LiI']],
    'ch-rate': [['2019 Q16: half-life', 'order', '0  0.0100\n150  0.0056\n300  0.0039'], ['2020 Q8: start concentration', 'order', '10  0.01246\n20  0.00624\n30  0.00416\n40  0.00312\n50  0.00250\n60  0.00208'], ['2026 Q13: activation energy', 'arrC', '27  0,0120\n37  0,0315\n47  0,0780\n57  0,1840']],
  };
  const KEEP = {};   // what is in the sketchpads, kept while the page is open
  const ex = (id, label = 'Exam questions') => `<div class="btn-row cs-ex"><span>${label}</span>${EXAMPLES[id].map((e, i) => `<button class="btn btn-sm" type="button" data-ex="${id}:${i}">${e[0]}</button>`).join('')}</div>`;
  const pane = (id, title, sub, left, right) => `
<div class="diag-pane" id="${id}"><div class="card">
  <div class="card-head"><h2 class="card-title">${title}</h2><span class="card-sub">${sub}</span></div>
  ${ex(id)}
  <div class="diag-split"><div>${left}</div><div>${right}</div></div>
</div></div>`;
  const field = (id, label, value = '', attr = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" value="${value}" autocomplete="off" spellcheck="false" ${attr}></div>`;
  const tool = (t, label, title) => `<button type="button" data-tool="${t}" aria-pressed="false" title="${title}">${label}</button>`;
  const ringIcon = n => { const p = Array.from({ length: n }, (_, i) => { const a = Math.PI / 2 + i * 2 * Math.PI / n; return `${(11 - 8.5 * Math.cos(a)).toFixed(1)},${(11 - 8.5 * Math.sin(a)).toFixed(1)}`; }); return `<svg viewBox="0 0 22 22" aria-hidden="true"><polygon points="${p.join(' ')}"/></svg>`; };

  const STYLE = `<style>
.dg .cs-ex{margin:0 0 16px}.dg .cs-ex>span{font-size:14px;font-weight:600;color:var(--soft)}
.dg{--cs-O:light-dark(#c2190f,#ff8d82);--cs-N:light-dark(#1f4fd1,#8fb4ff);--cs-S:light-dark(#8a6100,#f0c14b);--cs-X:light-dark(#1b7a2f,#7fd694);--cs-P:light-dark(#b34700,#ffab6b)}
.dg .cs-svg{display:block;width:100%;height:auto;max-width:100%}
.dg .cs-pad{display:block;width:100%;height:430px;border:2px solid var(--line);border-radius:10px;background:var(--dg-canvas);touch-action:none;cursor:crosshair;user-select:none}
.dg .cs-pad:focus-visible{outline:3px solid #e8590c;outline-offset:2px}
.dg .cs-box{border:2px solid var(--line);border-radius:10px;background:var(--dg-canvas);padding:10px;overflow:auto}
.dg svg text{font-family:Figtree,system-ui,sans-serif;fill:var(--ink)}
.dg .cs-b{stroke:var(--ink);stroke-width:2;stroke-linecap:round;fill:none}
.dg .cs-l{font-weight:600;font-size:17px;stroke:var(--dg-canvas);stroke-width:7px;stroke-linejoin:round;paint-order:stroke}
.dg svg .cs-O{fill:var(--cs-O)}.dg svg .cs-N{fill:var(--cs-N)}.dg svg .cs-S{fill:var(--cs-S)}.dg svg .cs-P{fill:var(--cs-P)}.dg svg .cs-X{fill:var(--cs-X)}.dg svg .cs-bad{fill:var(--dg-err)}
.dg .cs-hl{opacity:.38}.dg line.cs-hl{stroke-width:22;stroke-linecap:round;fill:none}
.dg svg .cs-num{font-size:11px;fill:var(--dg-accent);font-weight:700}
.dg .cs-tools{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
.dg .cs-tools button{display:inline-flex;align-items:center;justify-content:center;min-height:36px;min-width:36px;padding:0 9px;border:1.5px solid var(--line);border-radius:8px;background:var(--card);font-size:14px;font-weight:600}
.dg .cs-tools button:hover{background:var(--code)}.dg .cs-tools button[aria-pressed=true]{background:var(--go);color:var(--goink);border-color:var(--go)}
.dg .cs-tools button:disabled{opacity:.4;cursor:default}
.dg .cs-tools svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8}
.dg .cs-tools i{width:1px;margin:4px 3px;background:var(--border)}
.dg .cs-note{margin:8px 0;font-size:14px;color:var(--soft);max-width:75ch}.dg .out-box .cs-note{color:var(--ink)}
.dg .out-box p{margin:8px 0 0;font-size:14.5px}.dg .out-box h3{margin:14px 0 6px;font-size:15.5px}.dg .out-box>:first-child{margin-top:0}
.dg .cs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.dg .cs-card{display:flex;flex-direction:column;justify-content:space-between;gap:4px;width:100%;padding:8px;border:1.5px solid var(--border);border-radius:10px;background:var(--dg-canvas);font-size:13px;font-weight:600;text-align:center;line-height:1.3}
button.cs-card:hover{border-color:var(--line)}.dg .cs-card[aria-pressed=true]{border:2px solid var(--line);background:var(--ok)}
.dg .cs-card svg,.dg .cs-card canvas{width:100%;height:96px}.dg .cs-card small{display:block;font-weight:500;color:var(--soft);font-size:12.5px}
.dg .cs-key{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:6px}
.dg .cs-row{display:flex;gap:8px;align-items:end}.dg .cs-row .field{flex:1}
.dg .cs-check{display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:600;min-height:34px;margin-right:14px}.dg .cs-check input{width:17px;height:17px;accent-color:var(--go)}
.dg .cs-3d{cursor:grab;touch-action:none}.dg .cs-3d:active{cursor:grabbing}
.dg .cs-hit{fill:transparent;stroke:transparent;cursor:pointer}.dg .cs-hit:hover{fill:color-mix(in srgb,var(--dg-accent) 22%,transparent)}.dg line.cs-hit{stroke-width:24}.dg line.cs-hit:hover{stroke:color-mix(in srgb,var(--dg-accent) 22%,transparent)}
.dg .cs-yes{color:var(--dg-ok);font-weight:700}.dg .cs-no{color:var(--dg-err);font-weight:700}
.dg details.cs-more{margin-top:12px}.dg details.cs-more summary{cursor:pointer;font-weight:600;font-size:14.5px}
.dg tr[data-pick]{cursor:pointer}.dg tr[data-pick]:hover,.dg tr[aria-selected=true]{background:var(--code)}
.dg .cs-form{margin-top:12px}.dg .form-grid .field label{display:block}
</style>`;

  const HTML = STYLE
    + pane('ch-mol', 'Draw a molecule', 'Formula, name, functional groups, hybridization, σ and π bonds, forces between molecules', `
      <div class="cs-tools" role="toolbar" aria-label="Drawing tools">
        ${tool('C', 'C', 'Draw with carbon')}${tool('N', 'N', 'Nitrogen')}${tool('O', 'O', 'Oxygen')}${tool('S', 'S', 'Sulfur')}${tool('P', 'P', 'Phosphorus')}${tool('F', 'F', 'Fluorine')}${tool('Cl', 'Cl', 'Chlorine')}${tool('Br', 'Br', 'Bromine')}${tool('I', 'I', 'Iodine')}${tool('*', '[ ]ₙ', 'Open end of a polymer repeat unit')}<i></i>
        ${tool('r6a', '<svg viewBox="0 0 22 22" aria-hidden="true"><polygon points="11,2.5 18.4,6.8 18.4,15.2 11,19.5 3.6,15.2 3.6,6.8"/><circle cx="11" cy="11" r="4.4"/></svg>', 'Benzene ring')}${tool('r6', ringIcon(6), 'Ring of six')}${tool('r5', ringIcon(5), 'Ring of five')}${tool('r4', ringIcon(4), 'Ring of four')}${tool('r3', ringIcon(3), 'Ring of three')}<i></i>
        ${tool('gCOOH', 'COOH', 'Add a carboxylic acid group')}${tool('gNO2', 'NO₂', 'Add a nitro group')}<i></i>
        ${tool('plus', '+', 'Raise the charge of an atom')}${tool('minus', '−', 'Lower the charge of an atom')}${tool('move', 'Move', 'Move atoms, or the whole drawing')}${tool('erase', 'Erase', 'Remove atoms and bonds')}
      </div>
      <svg id="chMolPad" class="cs-pad" tabindex="0" role="img" aria-label="Drawing area for a molecule"></svg>
      <div class="cs-tools" style="margin-top:8px">
        <button type="button" data-act="molUndo" id="chMolUndo">Undo</button><button type="button" data-act="molRedo" id="chMolRedo">Redo</button><button type="button" data-act="molTidy">Tidy up</button><button type="button" data-act="molFit">Fit</button><button type="button" data-act="molClear">Clear</button>
      </div>
      <p class="cs-note" id="chMolHint"></p>
      <label class="cs-check"><input type="checkbox" id="chMolColour" checked data-change="drawMol">Colour the groups</label><label class="cs-check"><input type="checkbox" id="chMolCarbons" data-change="drawMol">Write out carbons</label><label class="cs-check"><input type="checkbox" id="chMolNumbers" data-change="drawMol">Number the atoms</label>`, `
      <div class="cs-row">${field('chMolText', 'Name or formula <span class="unit">aspirin, 2-methylpentane, CH3CH(OH)CH3</span>', 'Aspirin', 'list="chMolNames"')}<button class="btn btn-primary" type="button" data-act="molLoad">Draw it</button></div><datalist id="chMolNames"></datalist>
      <div class="out-box" id="chMolErr"></div><div class="out-box" id="chMolOut"></div>`)
    + pane('ch-lewis', 'Lewis structures and polarity', 'The best structure, formal charges, resonance, shape, hybridization, polar or not', `
      <div class="cs-box"><svg id="chLewSvg" class="cs-svg" role="img" aria-label="Lewis structure"></svg></div>
      <div class="cs-tools" style="margin-top:8px"><button type="button" data-act="lewPrev">◀ Previous</button><button type="button" data-act="lewNext">Next ▶</button><button type="button" id="chLewMode" data-act="lewMode">Check an option from the exam</button></div>
      <p class="cs-note" id="chLewNote"></p>
      <canvas id="chLew3d" class="diag-canvas cs-3d" style="height:220px" aria-label="Shape in 3D, drag to turn"></canvas>`, `
      ${field('chLewText', 'Molecule or ion <span class="unit">PO4^3-, NO3-, SOCl2</span>', 'PO4^3-')}
      <p class="cs-note">A charge above 1 needs a ^: SO4^2-. For the general formula ABC in an exam question, use a real element from each group (POCl).</p>
      <div class="out-box" id="chLewOut"></div>`)
    + pane('ch-shapes', 'Shapes from VSEPR', 'Atoms and lone pairs around the centre give the shape, the angles and the hybridization', `
      <canvas id="chShape3d" class="diag-canvas cs-3d" style="height:320px" aria-label="Shape in 3D, drag to turn"></canvas>
      <p class="cs-note">Drag to turn it. The pale lobes are lone pairs, which the exam's ball models do not show.</p>
      <div class="form-grid"><div class="field"><label for="chShapeX">Atoms on the centre</label><select id="chShapeX" data-change="drawShapes">${[2, 3, 4, 5, 6].map(n => `<option${n === 4 ? ' selected' : ''}>${n}</option>`).join('')}</select></div><div class="field"><label for="chShapeE">Lone pairs on the centre</label><select id="chShapeE" data-change="drawShapes">${[0, 1, 2, 3].map(n => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></div></div>
      <div class="out-box" id="chShapeOut"></div>`, `<p class="cs-note" style="margin-top:0">All shapes. Compare a picture from the exam with these, and click one to turn it.</p><div class="cs-grid" id="chShapeAll"></div>`)
    + `
<div class="diag-pane" id="ch-isomers"><div class="card">
  <div class="card-head"><h2 class="card-title">Isomers</h2><span class="card-sub">Every structural isomer of a formula, drawn and named</span></div>
  ${ex('ch-isomers')}
  <div class="form-grid" style="max-width:760px">${field('chIsoText', 'Molecular formula', 'C6H14')}<div class="field"><label for="chIsoKind">Show</label><select id="chIsoKind" data-change="drawIsomers"><option value="">All isomers</option></select></div><div class="field"><label for="chIsoRing">Rings</label><select id="chIsoRing" data-change="drawIsomers"><option value="">With and without rings</option><option value="0">No rings</option><option value="1">Only with a ring</option></select></div></div>
  <div class="out-box" id="chIsoOut"></div><div class="cs-grid" id="chIsoList" style="margin-top:14px"></div>
</div></div>`
    + pane('ch-peptide', 'Peptides', 'From amino acids to the peptide, N-terminus on the left', `
      <div class="cs-box"><div id="chPepSvg"></div></div><p class="cs-note">The coloured bonds are the peptide bonds, –CO–NH–. Each one took one H₂O to form.</p>
      <div class="btn-row"><button class="btn btn-sm" type="button" data-act="pepOpen">Analyse it in Draw a molecule</button></div>`, `
      ${field('chPepText', 'Amino acids, in order <span class="unit">Ser-Val or serine, valine</span>', 'Ser-Val')}
      <div class="cs-tools cs-form" id="chPepAdd"></div>
      <label class="cs-check"><input type="checkbox" id="chPepIon" checked data-change="drawPeptide">Charged ends (NH₃⁺ and COO⁻), as in the exam</label>
      <div class="out-box" id="chPepOut"></div>`)
    + pane('ch-polymer', 'Polymers', 'From the repeat unit to the monomers, or the other way', `
      <h3 class="fg-h">Repeat unit</h3><div class="cs-box"><div id="chPolUnit"></div></div>
      <h3 class="fg-h" style="margin-top:14px">Monomers</h3><div class="cs-grid" id="chPolMono" style="margin-top:8px"></div>`, `
      ${field('chPolUnitText', 'Repeat unit <span class="unit">-CH2-CH(CH3)-</span>', '-CH2-CH(CH2CH3)-')}
      <p class="cs-note">or start from the monomers:</p>
      ${field('chPolMonoText', 'Monomers, with + between them <span class="unit">adipic acid + hexane-1,6-diamine</span>', '', 'list="chMolNames"')}
      <p class="cs-note">You can also draw the repeat unit in Draw a molecule, with the [ ]ₙ tool on both open ends.</p>
      <div class="out-box" id="chPolOut"></div>`)
    + pane('ch-complex', 'Metal complexes', 'Oxidation state, d-orbital diagram, high or low spin, unpaired electrons, isomers', `
      <div class="cs-box"><svg id="chCxSvg" class="cs-svg" role="img" aria-label="d-orbital diagram"></svg></div>
      <h3 class="fg-h" style="margin:16px 0 8px" id="chCxIsoHead">Isomers</h3><div class="cs-grid" id="chCxIso"></div>`, `
      ${field('chCxText', 'Complex or ion <span class="unit">[Fe(CN)6]3-, [Co(NH3)4Cl2]+, Fe(II)</span>', '[Fe(CN)6]3-')}
      <div class="form-grid cs-form"><div class="field"><label for="chCxGeo">Shape</label><select id="chCxGeo" data-change="drawComplex"><option value="auto">Work it out</option><option>octahedral</option><option>tetrahedral</option><option>square planar</option></select></div><div class="field"><label for="chCxSpin">Spin</label><select id="chCxSpin" data-change="drawComplex"><option value="auto">From the ligands</option><option value="high">High spin</option><option value="low">Low spin</option></select></div></div>
      <div class="out-box" id="chCxOut"></div>`)
    + pane('ch-electrons', 'Electron configurations', 'Boxes, s, p and d electrons, unpaired electrons, quantum numbers', `
      <div class="cs-box"><svg id="chElSvg" class="cs-svg" role="img" aria-label="Electron boxes"></svg></div>`, `
      ${field('chElText', 'Atoms and ions, or a configuration <span class="unit">Cu2+, Ag, I- or [Ar]4s2 3d6</span>', 'Cu2+, Ag, I-')}
      <div class="out-box" id="chElOut"></div>
      <h3 class="fg-h" style="margin-top:18px">Quantum numbers <span class="cs-note">(2020 Q1)</span></h3>
      <div class="form-grid cs-form" style="grid-template-columns:repeat(4,minmax(0,1fr))">${field('chQn', 'n', '4')}${field('chQl', 'l', '2')}${field('chQm', 'm<sub>l</sub>', '')}${field('chQs', 'm<sub>s</sub>', '-1/2')}</div>
      <div class="out-box" id="chQOut"></div>`)
    + pane('ch-cell', 'Unit cells', 'Simple cubic, bcc and fcc: edge, radius, density, and how many cells there are', `
      <canvas id="chCell3d" class="diag-canvas cs-3d" style="height:340px" aria-label="Unit cell in 3D, drag to turn"></canvas><p class="cs-note" id="chCellNote"></p>`, `
      <div class="form-grid"><div class="field"><label for="chCellType">Structure</label><select id="chCellType" data-change="drawCell"><option value="auto">Find it</option><option value="sc">Simple cubic</option><option value="bcc">Body-centered (bcc)</option><option value="fcc" selected>Face-centered (fcc)</option></select></div>
      ${field('chCellEl', 'Element <span class="unit">fills in M</span>', 'Ni')}${field('chCellM', 'Molar mass M <span class="unit">g/mol</span>')}${field('chCellRho', 'Density ρ <span class="unit">g/cm³</span>')}${field('chCellA', 'Edge a <span class="unit">pm</span>', '352.4')}${field('chCellR', 'Atomic radius r <span class="unit">pm</span>')}${field('chCellMass', 'Mass of a sample <span class="unit">g</span>')}${field('chCellBall', 'or a ball of diameter <span class="unit">cm</span>')}</div>
      <p class="cs-note">Fill in what the question gives and leave the rest empty.</p><div class="out-box" id="chCellOut"></div>`)
    + pane('ch-bond', 'Bond polarity', 'Rank bonds from pure covalent to ionic by the difference in electronegativity', `
      <div class="cs-box"><svg id="chBondSvg" class="cs-svg" role="img" aria-label="Scale of electronegativity differences"></svg></div>`, `
      ${field('chBondText', 'Compounds of two elements <span class="unit">HF, CaO, CuS</span>', 'HF, CaO, CuS, KF, MgO')}<div class="out-box" id="chBondOut"></div>`)
    + pane('ch-rate', 'Rate plots', 'Which plot is a straight line? It gives the order, k, the half-life or the activation energy', `
      <div id="chRatePlots" class="cs-grid" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))"></div>`, `
      <div class="field"><label for="chRateMode">What the table has</label><select id="chRateMode" data-change="drawRate"><option value="order">Time and concentration (find the order)</option><option value="arrC">Temperature in °C and k (activation energy)</option><option value="arrK">Temperature in K and k (activation energy)</option></select></div>
      <div class="field cs-form"><label for="chRateData">Table: two numbers on each line, 0,012 and 1.2e-2 both work</label><textarea id="chRateData" rows="7">0  0.0100
150  0.0056
300  0.0039</textarea></div><div class="out-box" id="chRateOut"></div>`);

  function setup(root, kit) {
    const C = CHEM, $ = id => root.querySelector('#' + id);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const f1 = x => (+x).toFixed(1), num = s => { const t = String(s).trim().replace(',', '.').replace(/[·x*]\s*10\^?/, 'e'); return t === '' ? NaN : Number(t); };
    const out = (id, html, cls = '') => { const e = $(id); e.className = 'out-box ' + cls; e.innerHTML = html; };
    const res = list => `<div class="res-grid">${list.filter(Boolean).map(([l, v, hi]) => `<div class="res-item${hi ? ' hi' : ''}"><div class="res-label">${l}</div><div class="res-val">${v}</div></div>`).join('')}</div>`;
    const table = (head, rows) => `<div class="tbl-wrap"><table class="data-tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => (typeof r === 'string' ? r : `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`)).join('')}</tbody></table></div>`;
    const attempt = (id, fn) => { try { fn(); return true; } catch (e) { out(id, `<b>${esc(e.message)}</b>`, 'warn'); return false; } };
    const sign = q => (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q), roman = n => ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n] ?? n;
    const elClass = e => ({ O: 'cs-O', N: 'cs-N', S: 'cs-S', P: 'cs-P', F: 'cs-X', Cl: 'cs-X', Br: 'cs-X', I: 'cs-X' })[e] || '';

    /* ---------- Drawing a molecule as SVG ---------- */
    // P(atom) gives its place on the page, S is the length of a bond there.
    // o: carbons (write C), numbers, marks [{ atoms, bonds, color }]
    function molBody(m, P, S, o = {}) {
      const nb = C.nbrs(m), rs = C.rings(m), bad = new Set(C.badAtoms(m)), at = m.atoms.map(P), fs = Math.max(9, Math.min(17, S * .42)), g = [];
      const shown = m.atoms.map((a, i) => a.el !== '*' && (a.el !== 'C' || o.carbons || a.q || !nb[i].length || bad.has(i)));
      for (const k of o.marks || []) {
        for (const i of k.atoms) g.push(`<circle class="cs-hl" cx="${f1(at[i][0])}" cy="${f1(at[i][1])}" r="${f1(S * .33)}" fill="${k.color}"/>`);
        for (const b of k.bonds || m.bonds.filter(b => k.atoms.includes(b.a) && k.atoms.includes(b.b))) g.push(`<line class="cs-hl" x1="${f1(at[b.a][0])}" y1="${f1(at[b.a][1])}" x2="${f1(at[b.b][0])}" y2="${f1(at[b.b][1])}" stroke="${k.color}" style="stroke-width:${f1(S * .5)}"/>`);
      }
      const line = (a, b) => g.push(`<path class="cs-b" style="stroke-width:${f1(Math.max(1.1, Math.min(2.2, S * .055)))}" d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}"/>`);
      let ends = 0;
      for (const b of m.bonds) {
        let p = at[b.a], q = at[b.b]; const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L], w = S * .13;
        if (m.atoms[b.a].el === '*' || m.atoms[b.b].el === '*') {      // the bracket of a repeat unit goes across the open bond
          const [s, c] = m.atoms[b.a].el === '*' ? [p, q] : [q, p], mid = [(s[0] + c[0]) / 2, (s[1] + c[1]) / 2], h = S * .5, r = S * .14 * Math.sign(c[0] - s[0] || 1);
          line(s, c); g.push(`<path class="cs-b" d="M${f1(mid[0] + r)} ${f1(mid[1] - h)}H${f1(mid[0])}V${f1(mid[1] + h)}H${f1(mid[0] + r)}"/>`);
          if (r < 0 || ends++) g.push(`<text x="${f1(mid[0] + (r < 0 ? 5 : -13))}" y="${f1(mid[1] + h + 4)}" style="font-size:${f1(fs)}px;font-style:italic">n</text>`);
          continue;
        }
        const shift = (k, cut = 0) => line([p[0] + n[0] * k + dx * cut, p[1] + n[1] * k + dy * cut], [q[0] + n[0] * k - dx * cut, q[1] + n[1] * k - dy * cut]);
        if (b.o === 1) shift(0);
        else if (b.o === 3) { shift(0); shift(w); shift(-w); }
        else {
          const ring = rs.filter(r => r.includes(b.a) && r.includes(b.b)).sort((x, y) => (y.length === 6) - (x.length === 6))[0];
          const side = pts => pts.reduce((s, i) => s + Math.sign((at[i][0] - p[0]) * n[0] + (at[i][1] - p[1]) * n[1]), 0);
          const near = [...nb[b.a], ...nb[b.b]].map(x => x.i).filter(i => i !== b.a && i !== b.b), alone = nb[b.a].length === 1 || nb[b.b].length === 1;
          const k = ring ? side(ring.filter(i => i !== b.a && i !== b.b)) : alone && (shown[b.a] || shown[b.b] || near.length !== 1) ? 0 : side(near);
          if (!k && !ring) { shift(w * .55); shift(-w * .55); } else { shift(0); shift(Math.sign(k || 1) * w * 1.25, ring || near.length ? .13 : 0); }
        }
      }
      m.atoms.forEach((a, i) => {
        const [x, y] = at[i];
        if (shown[i]) {
          const h = C.hCount(m, i, nb), w = fs * (a.el.length > 1 ? .56 : .36), lean = nb[i].reduce((s, z) => s + (at[z.i][0] - x) / S, 0), left = h && lean > .3;
          const sub = n => (n > 1 ? `<tspan dy="${f1(fs * .25)}" style="font-size:${f1(fs * .72)}px">${n}</tspan><tspan dy="${f1(-fs * .25)}">\u200b</tspan>` : '');
          const q = a.q ? `<tspan dy="${f1(-fs * .4)}" style="font-size:${f1(fs * .8)}px">${C.chargeText(a.q)}</tspan>` : '', H = h ? 'H' + sub(h) : '';
          g.push(`<text class="cs-l ${bad.has(i) ? 'cs-bad' : elClass(a.el)}" style="font-size:${f1(fs)}px;stroke-width:${f1(fs * .4)}px" x="${f1(left ? x + w : x - w)}" y="${f1(y + fs * .35)}" text-anchor="${left ? 'end' : 'start'}">${left ? H + a.el + q : a.el + H + q}</text>`);
        } else if (bad.has(i)) g.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="5" style="fill:var(--dg-err)"/>`);
        if (o.numbers && a.el !== '*') g.push(`<text class="cs-num" x="${f1(x + S * .2)}" y="${f1(y - S * .2)}">${i + 1}</text>`);
      });
      return g.join('');
    }
    // A finished picture of a molecule, at most maxW wide and maxH high.
    function molSvg(m, { S = 44, maxW = 900, maxH = 460, height, label = 'Structural formula', ...o } = {}) {
      const xs = m.atoms.map(a => a.x), ys = m.atoms.map(a => a.y), x0 = Math.min(...xs), y1 = Math.max(...ys), w = Math.max(...xs) - x0, h = y1 - Math.min(...ys);
      S = Math.min(S, (maxW - 70) / (w || 1), (maxH - 50) / (h || 1)); const W = Math.max(90, w * S + 76), H = h * S + 48, ox = (W - w * S) / 2;
      return `<svg viewBox="0 0 ${f1(W)} ${f1(H)}" role="img" aria-label="${esc(label)}" style="display:block;margin:auto;max-width:100%;${height ? '' : `width:${f1(W)}px;height:auto`}">${molBody(m, a => [ox + (a.x - x0) * S, 24 + (y1 - a.y) * S], S, o)}</svg>`;
    }

    /* ---------- Turnable 3D pictures ---------- */
    const TURN = new Map();      // canvas -> { yaw, pitch, scene }
    const ATOM = { H: '#e8e8e8', C: '#6b7280', N: '#3b6fe0', O: '#e0403a', S: '#e2b52c', P: '#f08c2e', F: '#6cc24a', Cl: '#3fae49', Br: '#a5482c', I: '#7a3ea8', B: '#e3a08f', Xe: '#3f9fb5' };
    // scene: { balls: [{ p, r, color, label }], sticks: [[p, q, order]], lobes: [p], lines: [[p, q]], arrow: p, zoom }
    function paint3d(cv) {
      const t = TURN.get(cv), K = kit.colors(), W = cv.clientWidth, H = cv.clientHeight; if (!t || !W || !H) return;
      const dpr = Math.min(3, (devicePixelRatio || 1) * (+getComputedStyle(document.documentElement).getPropertyValue('--zoom') || 1));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const { yaw, pitch, scene } = t, S = Math.min(W, H) / 2 * (scene.zoom || .62), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const T = p => { const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1] * cp - z * sp, d = p[1] * sp + z * cp, k = 1 / (1 - d * .13); return [W / 2 + x * S * k, H / 2 - y * S * k, d, k]; };
      const items = [], mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
      for (const [a, b] of scene.lines || []) items.push([(T(a)[2] + T(b)[2]) / 2 - .02, () => { const p = T(a), q = T(b); g.strokeStyle = K.axis; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }]);
      const cut = ([a, b, o]) => { const L = Math.hypot(...a.map((v, i) => v - b[i])), u = Math.min(.45, .19 / L); return [mix(a, b, u), mix(b, a, u), o]; };      // from the surface of one ball to the other
      for (const [a, b, o = 1] of (scene.sticks || []).map(cut)) for (const [u, v] of [[0, .5], [.5, 1]]) {
        const A = mix(a, b, u), B = mix(a, b, v);
        items.push([(T(A)[2] + T(B)[2]) / 2, () => { const p = T(A), q = T(B), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; g.strokeStyle = K.ink; g.lineCap = 'butt'; g.lineWidth = o > 1 ? 3 : Math.max(3, S * .055); for (let i = 0; i < o; i++) { const k = (i - (o - 1) / 2) * 6.5; g.beginPath(); g.moveTo(p[0] + n[0] * k, p[1] + n[1] * k); g.lineTo(q[0] + n[0] * k, q[1] + n[1] * k); g.stroke(); } }]);
      }
      for (const l of scene.lobes || []) items.push([T(mix([0, 0, 0], l, .5))[2], () => {
        const p = T(mix([0, 0, 0], l, .55)), o = T([0, 0, 0]), a = Math.atan2(p[1] - o[1], p[0] - o[0]), L = Math.hypot(p[0] - o[0], p[1] - o[1]);
        g.save(); g.translate(p[0], p[1]); g.rotate(a); g.fillStyle = K.fill; g.strokeStyle = K.accent; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, Math.max(S * .2, L * .62), S * .2, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = K.accent; for (const d of [-S * .07, S * .07]) { g.beginPath(); g.arc(L * .15, d, Math.max(2, S * .03), 0, 7); g.fill(); } g.restore();
      }]);
      for (const b of scene.balls) items.push([T(b.p)[2] + .001, () => {
        const [x, y, , k] = T(b.p), r = b.r * S * k, gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
        gr.addColorStop(0, '#fff'); gr.addColorStop(.25, b.color); gr.addColorStop(1, `color-mix(in srgb, ${b.color} 65%, #000)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.stroke();
        if (b.label) { const s = Math.min(16, Math.max(8.5, r * (b.label.length > 2 ? .72 : .95))); g.font = `700 ${s}px Figtree, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(b.label, x, y + .5); g.fillStyle = '#fff'; g.fillText(b.label, x, y + .5); }
      }]);
      items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
      if (scene.arrow) {
        const L = Math.hypot(...scene.arrow), e = scene.arrow.map(v => v / L * 1.05), a = T(e.map(v => -v * .55)), b = T(e), th = Math.atan2(b[1] - a[1], b[0] - a[0]), off = [Math.sin(th) * -S * .42, Math.cos(th) * S * .42];
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 14) {
          g.strokeStyle = g.fillStyle = K.accent; g.lineWidth = 3; g.save(); g.translate(off[0], off[1]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] - 9 * Math.cos(th), b[1] - 9 * Math.sin(th)); g.stroke();
          g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - 13 * Math.cos(th - .42), b[1] - 13 * Math.sin(th - .42)); g.lineTo(b[0] - 13 * Math.cos(th + .42), b[1] - 13 * Math.sin(th + .42)); g.fill();
          const c = [a[0] + 10 * Math.cos(th), a[1] + 10 * Math.sin(th)]; g.beginPath(); g.moveTo(c[0] - 6 * Math.sin(th), c[1] + 6 * Math.cos(th)); g.lineTo(c[0] + 6 * Math.sin(th), c[1] - 6 * Math.cos(th)); g.stroke(); g.restore();
        }
      }
    }
    function show3d(cv, scene, yaw = -.45, pitch = .3) {
      const t = TURN.get(cv);
      if (t) t.scene = scene;
      else {
        TURN.set(cv, { yaw, pitch, scene });
        if (cv.classList.contains('cs-3d')) {
          let last = null;
          cv.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
          cv.addEventListener('pointermove', e => { if (!last) return; const s = TURN.get(cv); s.yaw += (e.clientX - last[0]) * .011; s.pitch = Math.max(-1.6, Math.min(1.6, s.pitch + (e.clientY - last[1]) * .011)); last = [e.clientX, e.clientY]; paint3d(cv); });
          for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { last = null; });
        }
      }
      paint3d(cv);
    }
    const shapeScene = (v, centre = 'A', ends = [], arrow = null) => ({
      balls: [{ p: [0, 0, 0], r: .27, color: ATOM[centre] || '#8a63d2', label: centre }, ...v.at.map((p, i) => ({ p, r: ends[i]?.el === 'H' ? .17 : .22, color: ATOM[ends[i]?.el] || '#e0403a', label: ends[i] ? ends[i].el : 'X' }))],
      sticks: v.at.map((p, i) => [[0, 0, 0], p, ends[i]?.o || 1]), lobes: v.lp, arrow });

    /* ---------- 1. Draw a molecule ---------- */
    const pad = $('chMolPad');
    const E = { m: { atoms: [], bonds: [] }, tool: 'C', undo: [], redo: [], S: 44, ox: 0, oy: 0, hot: null, drag: null, fit: true };
    const HUES = ['#e8590c', '#1c7ed6', '#2f9e44', '#ae3ec9', '#e0a800', '#0ca5b0', '#d6336c', '#74652b', '#5f6fff', '#7c8a96'];
    const PX = a => [E.ox + a.x * E.S, E.oy - a.y * E.S], UN = ([x, y]) => ({ x: (x - E.ox) / E.S, y: (E.oy - y) / E.S });
    const snapshot = () => JSON.stringify(E.m);
    function commit(before) { if (before !== snapshot()) { E.undo.push(before); if (E.undo.length > 200) E.undo.shift(); E.redo = []; } KEEP.mol = E.m; drawMol(); }
    function fitView() {
      const W = pad.clientWidth, H = pad.clientHeight, a = E.m.atoms; if (!W) return;
      if (!a.length) { E.S = 44; E.ox = W / 2; E.oy = H / 2; return; }
      const xs = a.map(p => p.x), ys = a.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      E.S = Math.min(48, (W - 90) / (x1 - x0 || 1), (H - 70) / (y1 - y0 || 1)); E.ox = W / 2 - (x0 + x1) / 2 * E.S; E.oy = H / 2 + (y0 + y1) / 2 * E.S;
    }
    function setMol(m) { const b = snapshot(); E.m = C.clone(m); if (E.m.atoms.some(a => a.x === undefined)) C.layout(E.m); E.fit = true; out('chMolErr', ''); commit(b); }
    const groupMarks = gs => { const ids = [...new Set(gs.map(g => g.id))]; return new Map(ids.map((id, i) => [id, HUES[i % HUES.length]])); };

    function paintMol() {
      const W = pad.clientWidth, H = pad.clientHeight; if (!W) return;
      if (E.fit) { fitView(); E.fit = false; }
      pad.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const gs = $('chMolColour').checked && E.m.atoms.length ? C.groups(E.m) : [], hue = groupMarks(gs);
      let s = molBody(E.m, PX, E.S, { carbons: $('chMolCarbons').checked, numbers: $('chMolNumbers').checked, marks: gs.map(g => ({ atoms: g.atoms, color: hue.get(g.id) })) });
      if (!E.m.atoms.length) s += `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" style="fill:var(--soft);font-size:15px">Click to place an atom, or drag to draw a bond.</text>`;
      pad.innerHTML = s + '<g id="chMolHot"></g>'; paintHot();
      $('chMolUndo').disabled = !E.undo.length; $('chMolRedo').disabled = !E.redo.length;
      root.querySelectorAll('#ch-mol [data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === E.tool));
    }
    function paintHot() {
      const g = pad.querySelector('#chMolHot'); if (!g) return;
      const h = E.hot, d = E.drag; let s = '';
      if (h?.atom !== undefined && E.m.atoms[h.atom]) { const [x, y] = PX(E.m.atoms[h.atom]); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(9, E.S * .3))}" fill="none" stroke="var(--dg-accent)" stroke-width="2.5"/>`; }
      if (h?.bond !== undefined && E.m.bonds[h.bond]) { const b = E.m.bonds[h.bond], p = PX(E.m.atoms[b.a]), q = PX(E.m.atoms[b.b]); s += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="var(--dg-accent)" stroke-width="12" stroke-linecap="round" opacity=".3"/>`; }
      if (d?.to) { const p = PX(d.from), q = PX(d.to); s += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="var(--dg-accent)" stroke-width="3" stroke-dasharray="5 4"/>`; }
      g.innerHTML = s;
    }
    const TIPS = {
      el: 'Click an atom in a chain or ring to hang the chosen element on it, or an end atom to change it. Hold Shift to change any atom. Click a bond to make it double or triple. Drag to choose the direction. Hydrogens fill in by themselves.',
      ring: 'Click an empty place, an atom, or a bond that the new ring should share.', g: 'Click the atom that the group should sit on.', '*': 'Click the two atoms where the chain goes on. Then open it in Polymers.',
      plus: 'Click an atom to raise its charge by 1.', minus: 'Click an atom to lower its charge by 1.', move: 'Drag an atom, or drag an empty place to move everything.', erase: 'Click an atom or a bond to remove it.',
    };
    function hint() {
      const i = E.hot?.atom, a = E.m.atoms[i]; let t = TIPS[E.tool] || (E.tool[0] === 'r' ? TIPS.ring : E.tool[0] === 'g' ? TIPS.g : TIPS.el);
      if (a && a.el !== '*' && !C.badAtoms(E.m).includes(i)) { const x = C.atomInfo(E.m, i); t = `<b>${a.el}${x.h ? 'H' + (x.h > 1 ? `<sub>${x.h}</sub>` : '') : ''}</b> (atom ${i + 1}): ${x.hyb ? x.hyb + ', ' : ''}${x.sigma} σ and ${x.pi} π bonds, ${x.lp} lone pair${x.lp === 1 ? '' : 's'}${x.v?.angle ? `, ${x.v.name.toLowerCase()}, ${x.v.angle}` : ''}`; }
      $('chMolHint').innerHTML = t;
    }
    function hit(e) {
      const r = pad.getBoundingClientRect(), p = [(e.clientX - r.left) * pad.clientWidth / r.width, (e.clientY - r.top) * pad.clientHeight / r.height];
      let atom, best = Math.max(11, E.S * .33);
      E.m.atoms.forEach((a, i) => { const q = PX(a), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best) { best = d; atom = i; } });
      let bond, near = Math.max(8, E.S * .22);
      if (atom === undefined) E.m.bonds.forEach((b, i) => { const u = PX(E.m.atoms[b.a]), v = PX(E.m.atoms[b.b]), L = (v[0] - u[0]) ** 2 + (v[1] - u[1]) ** 2, t = Math.max(0, Math.min(1, ((p[0] - u[0]) * (v[0] - u[0]) + (p[1] - u[1]) * (v[1] - u[1])) / L)), d = Math.hypot(u[0] + t * (v[0] - u[0]) - p[0], u[1] + t * (v[1] - u[1]) - p[1]); if (d < near) { near = d; bond = i; } });
      return { atom, bond, p, at: UN(p) };
    }
    // The freest direction for a new bond on atom i, on the usual 120° zigzag when it can be.
    function freeDir(i) {
      const a = E.m.atoms[i], used = C.nbrs(E.m)[i].map(x => Math.atan2(E.m.atoms[x.i].y - a.y, E.m.atoms[x.i].x - a.x)), gap = t => Math.min(Math.PI, ...used.map(u => Math.abs(Math.atan2(Math.sin(t - u), Math.cos(t - u)))));
      if (!used.length) return Math.PI / 6;
      const crowd = t => E.m.atoms.reduce((s, b, j) => s + (j !== i ? Math.exp(-4 * Math.hypot(b.x - a.x - Math.cos(t), b.y - a.y - Math.sin(t)) ** 2) : 0), 0);
      const straight = C.nbrs(E.m)[i].some(x => x.o === 3) || C.nbrs(E.m)[i].filter(x => x.o === 2).length === 2, want = straight ? Math.PI : 2 * Math.PI / 3;
      let best = 0, top = -9; for (let k = 0; k < 24; k++) { const t = used[0] + k * Math.PI / 12, s = Math.min(gap(t), used.length === 1 ? want : 9) - 1.5 * crowd(t) - (used.length === 1 ? .001 * Math.abs(Math.sin(t)) : 0); if (s > top + 1e-9) { top = s; best = t; } } return best;
    }
    const addAtom = (el, x, y) => E.m.atoms.push({ el, q: 0, x, y }) - 1, link = (a, b, o = 1) => E.m.bonds.push({ a, b, o });
    const sprout = (i, el, o = 1, t = freeDir(i)) => { const a = E.m.atoms[i], j = addAtom(el, a.x + Math.cos(t), a.y + Math.sin(t)); link(i, j, o); return j; };
    function remove(idx) { const keep = E.m.atoms.map((_, i) => i).filter(i => !idx.includes(i)), map = new Map(keep.map((k, i) => [k, i])); E.m = { atoms: keep.map(i => E.m.atoms[i]), bonds: E.m.bonds.filter(b => map.has(b.a) && map.has(b.b)).map(b => ({ ...b, a: map.get(b.a), b: map.get(b.b) })) }; E.hot = null; }
    function addRing(n, aromatic, h) {
      const R = .5 / Math.sin(Math.PI / n), pts = []; let c, a0;
      if (h.bond !== undefined) {
        const b = E.m.bonds[h.bond], p = E.m.atoms[b.a], q = E.m.atoms[b.b], L = Math.hypot(q.x - p.x, q.y - p.y), nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L, k = .5 / Math.tan(Math.PI / n);
        const at = s => ({ x: (p.x + q.x) / 2 + s * nx * k, y: (p.y + q.y) / 2 + s * ny * k }), free = c2 => E.m.atoms.reduce((s, a) => s + Math.exp(-((a.x - c2.x) ** 2 + (a.y - c2.y) ** 2)), 0);
        c = free(at(1)) <= free(at(-1)) ? at(1) : at(-1); a0 = Math.atan2(p.y - c.y, p.x - c.x); const a1 = Math.atan2(q.y - c.y, q.x - c.x), dir = Math.sin(a1 - a0) > 0 ? 1 : -1;
        for (let i = 0; i < n; i++) pts.push([c.x + R * Math.cos(a0 + dir * i * 2 * Math.PI / n), c.y + R * Math.sin(a0 + dir * i * 2 * Math.PI / n)]);
      } else {
        if (h.atom !== undefined) { const a = E.m.atoms[h.atom], t = freeDir(h.atom); c = { x: a.x + R * Math.cos(t), y: a.y + R * Math.sin(t) }; a0 = t + Math.PI; } else { c = h.at; a0 = Math.PI / 2; }
        for (let i = 0; i < n; i++) pts.push([c.x + R * Math.cos(a0 + i * 2 * Math.PI / n), c.y + R * Math.sin(a0 + i * 2 * Math.PI / n)]);
      }
      const ids = pts.map(([x, y]) => { const j = E.m.atoms.findIndex(a => Math.hypot(a.x - x, a.y - y) < .25); return j >= 0 ? j : addAtom('C', x, y); }), fresh = [];
      ids.forEach((a, i) => { const b = ids[(i + 1) % n]; if (!E.m.bonds.some(x => (x.a === a && x.b === b) || (x.a === b && x.b === a))) { link(a, b); fresh.push(E.m.bonds.at(-1)); } });
      if (aromatic) {      // as many double bonds as fit, one for each atom
        const nb = C.nbrs(E.m), ok = i => E.m.atoms[i].el === 'C' && nb[i].every(x => x.o === 1) && C.hCount(E.m, i) > 0; let best = 0, bits = 0;
        const free = new Map(ids.map(i => [i, ok(i)]));
        for (let k = 0; k < 2 ** fresh.length; k++) { const used = new Set(); let c2 = 0, good = true; fresh.forEach((b, j) => { if (!(k >> j & 1)) return; if (used.has(b.a) || used.has(b.b) || !free.get(b.a) || !free.get(b.b)) good = false; used.add(b.a).add(b.b); c2++; }); if (good && c2 > best) { best = c2; bits = k; } }
        fresh.forEach((b, j) => { if (bits >> j & 1) b.o = 2; });
      }
    }
    function use(h) {      // a click with the chosen tool
      const t = E.tool, m = E.m, isEl = !!C.Z[t] || t === '*';
      if (t === 'erase') { if (h.atom !== undefined) remove([h.atom]); else if (h.bond !== undefined) m.bonds.splice(h.bond, 1); return; }
      if (t === 'plus' || t === 'minus') { if (h.atom !== undefined) m.atoms[h.atom].q = Math.max(-3, Math.min(3, (m.atoms[h.atom].q || 0) + (t === 'plus' ? 1 : -1))); return; }
      if (t[0] === 'r') { addRing(+t[1], t[2] === 'a', h); return; }
      if (t === 'gCOOH' || t === 'gNO2') { const i = h.atom !== undefined ? sprout(h.atom, t === 'gCOOH' ? 'C' : 'N') : addAtom(t === 'gCOOH' ? 'C' : 'N', h.at.x, h.at.y); sprout(i, 'O', 2); const o = sprout(i, 'O'); if (t === 'gNO2') { m.atoms[i].q = 1; m.atoms[o].q = -1; } return; }
      if (!isEl) return;
      if (h.atom !== undefined) { const i = h.atom, inside = C.nbrs(m)[i].length > 1; if (!h.swap && (m.atoms[i].el === t || t === '*' || (inside && C.hCount(m, i) > 0))) sprout(i, t); else m.atoms[i].el = t; return; }
      if (h.bond !== undefined) { const b = m.bonds[h.bond], bad = C.badAtoms(m).length; do b.o = b.o % 3 + 1; while (b.o > 1 && C.badAtoms(m).length > bad); return; }
      addAtom(t, h.at.x, h.at.y);
    }
    pad.addEventListener('pointerdown', e => {
      if (e.button) return; const h = hit(e); E.hot = h; pad.setPointerCapture(e.pointerId); pad.focus({ preventScroll: true });
      E.drag = { h, start: [e.clientX, e.clientY], before: snapshot(), from: h.atom !== undefined ? { ...E.m.atoms[h.atom] } : h.at, view: [E.ox, E.oy], moved: false };
    });
    pad.addEventListener('pointermove', e => {
      const h = hit(e), d = E.drag;
      if (!d) { if (h.atom !== E.hot?.atom || h.bond !== E.hot?.bond) { E.hot = h; paintHot(); hint(); } return; }
      if (!d.moved && Math.hypot(e.clientX - d.start[0], e.clientY - d.start[1]) < 6) return;
      d.moved = true;
      if (E.tool === 'move') {
        if (d.h.atom !== undefined) Object.assign(E.m.atoms[d.h.atom], h.at); else { E.ox = d.view[0] + h.p[0] - d.h.p[0]; E.oy = d.view[1] + h.p[1] - d.h.p[1]; }
        paintMol(); return;
      }
      if (C.Z[E.tool] || E.tool === '*') {
        E.hot = h;
        if (h.atom !== undefined && h.atom !== d.h.atom) { d.join = h.atom; d.to = E.m.atoms[h.atom]; }
        else { delete d.join; const t = Math.round(Math.atan2(h.at.y - d.from.y, h.at.x - d.from.x) / (Math.PI / 12)) * Math.PI / 12; d.to = { x: d.from.x + Math.cos(t), y: d.from.y + Math.sin(t) }; }
        paintHot();
      }
    });
    pad.addEventListener('pointerup', e => {
      const d = E.drag; E.drag = null; if (!d) return;
      if (!d.moved) use({ ...d.h, swap: e.shiftKey });
      else if (d.to) {
        const a = d.h.atom ?? addAtom(E.tool === '*' ? 'C' : E.tool, d.from.x, d.from.y), old = d.join !== undefined && E.m.bonds.find(b => (b.a === a && b.b === d.join) || (b.b === a && b.a === d.join));
        if (old) old.o = old.o % 3 + 1; else if (d.join !== undefined) link(a, d.join); else { const j = E.m.atoms.findIndex(q => Math.hypot(q.x - d.to.x, q.y - d.to.y) < .25); link(a, j >= 0 ? j : addAtom(E.tool, d.to.x, d.to.y)); }
      }
      const W = pad.clientWidth, H = pad.clientHeight; if (E.tool !== 'move' && E.m.atoms.some(a => { const [x, y] = PX(a); return x < 14 || y < 14 || x > W - 14 || y > H - 14; })) E.fit = true;
      E.hot = hit(e); commit(d.before);
    });
    pad.addEventListener('pointercancel', () => { E.drag = null; paintHot(); });
    pad.addEventListener('pointerleave', () => { if (!E.drag) { E.hot = null; paintHot(); hint(); } });
    pad.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); k === 'y' || e.shiftKey ? molRedo() : molUndo(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = { c: 'C', n: 'N', o: 'O', s: 'S', p: 'P', f: 'F', l: 'Cl', b: 'Br', i: 'I' }[k], h = E.hot, b = snapshot();
      if ((k === 'delete' || k === 'backspace') && h) { e.preventDefault(); if (h.atom !== undefined) remove([h.atom]); else if (h.bond !== undefined) E.m.bonds.splice(h.bond, 1); commit(b); }
      else if (el) { E.tool = el; if (h?.atom !== undefined) E.m.atoms[h.atom].el = el; commit(b); }
    });

    const COMMON = ['alcohol', 'phenol', 'ether', 'aldehyde', 'ketone', 'acid', 'ester', 'amine', 'amide', 'halide', 'alkene', 'alkyne', 'aromatic'];
    function drawMol() {
      paintMol(); hint(); const m = E.m;
      if (!m.atoms.length) { out('chMolOut', 'Draw something, or type a name above.'); return; }
      const A = C.analyse(m), hue = groupMarks(A.groups), ends = C.star(m).length;
      if (A.bad.length) { out('chMolOut', `<b>Too many bonds</b> on ${A.bad.map(i => `${m.atoms[i].el} (atom ${i + 1})`).join(', ')}. C has 4 bonds, N 3, O 2, H and halogens 1. A charge changes it: N⁺ has 4, O⁻ has 1.`, 'err'); return; }
      const names = A.name ? [A.name.name, A.name.alt, A.name.common].filter(Boolean) : [], lib = A.library && !names.includes(A.library.toLowerCase()) ? A.library : null;
      const byId = [...hue.keys()].map(id => { const l = A.groups.filter(g => g.id === id), [n, da, look] = C.GROUP_INFO[id], note = [...new Set(l.map(g => g.note).filter(Boolean))].join(', '); return [`<span class="cs-key" style="background:${hue.get(id)}"></span>${n}`, esc(da), look, l.length + (note ? ` <small>(${note})</small>` : '')]; });
      const has = new Set(hue.keys()); if (has.has('peptide')) has.add('amide'); if (has.has('phenol') || has.has('enol')) has.add('alcohol');
      const missing = COMMON.filter(id => !has.has(id) && id !== 'phenol').map(id => C.GROUP_INFO[id][0].replace(/ \(.*/, '').toLowerCase());
      const carb = {}; A.info.forEach((x, i) => { if (x && m.atoms[i].el === 'C') carb[x.hyb] = (carb[x.hyb] || 0) + 1; });
      const force = A.q || m.atoms.some(a => a.q > 0) && m.atoms.some(a => a.q < 0) && !A.groups.some(g => g.id === 'nitro') ? 'Ionic attraction (it has charged groups)' : A.donors ? 'Hydrogen bonds (H on N, O or F)' : A.polarBond ? 'Dipole–dipole forces, if the polar bonds do not cancel' : 'London dispersion forces only';
      const len = { 3: ['C≡C', '120 pm'], 2: ['C=C', '134 pm'], 1.5: ['aromatic C–C', '139 pm'], 1: ['C–C', '154 pm'] }, cc = Object.keys(A.cc).map(Number).sort((a, b) => b - a);
      const plain = Object.entries(A.counts).filter(([e]) => e !== '*'), text = C.formulaHtml(A.counts).replace(/<\/?sub>/g, '');
      const small = A.parts === 1 && !A.q && !ends && (A.counts.C || 0) >= 2 && A.heavy <= 8 && plain.every(([e]) => 'C H N O F Cl Br I S'.split(' ').includes(e));
      out('chMolOut', (names.length || lib ? `<p class="cs-name"><b style="font-size:19px">${esc(lib || names[0])}</b>${(lib ? names : names.slice(1)).length ? '<br>also: ' + (lib ? names : names.slice(1)).map(esc).join(', ') : ''}</p>` : '')
        + '<div style="height:10px"></div>' + res([[ends ? 'Formula of the unit' : 'Formula', C.formulaHtml(A.counts, A.q), 1], ['Molar mass', A.M.toFixed(2) + ' g/mol'], ['σ bonds', A.sigma], ['π bonds', A.pi], A.dou !== null && Number.isInteger(A.dou) && ['Rings + π bonds', A.dou]])
        + `<h3>Functional groups</h3>${byId.length ? table(['Group', 'Danish', 'Looks like', 'Count'], byId) : '<p>None: only single bonds between C and H.</p>'}<p class="cs-note"><b>Not in it:</b> ${missing.join(', ')}.</p>`
        + `<h3>Forces and bonds</h3><p><b>Strongest force between molecules:</b> ${force}.</p><p>Hydrogen-bond donors (H on N, O, F): <b>${A.donors}</b>. Acceptors (N, O, F with a lone pair): <b>${A.acceptors}</b>.${!A.donors && A.acceptors ? ' It can only accept hydrogen bonds, for example from water.' : ''}</p>`
        + (Object.keys(carb).length ? `<p><b>Carbons:</b> ${Object.entries(carb).sort().reverse().map(([h, n]) => `${n} ${h}`).join(', ')}.${cc.length ? ` <b>Shortest C–C bond:</b> ${len[cc[0]][0]}, about ${len[cc[0]][1]}.` : ''}</p>` : '')
        + (A.stereo.centres.length ? `<p><b>Chiral carbons:</b> ${A.stereo.centres.length} (atom ${A.stereo.centres.map(i => i + 1).join(', ')}).</p>` : '') + (A.stereo.doubles.length ? `<p><b>cis/trans (E/Z)</b> is possible at ${A.stereo.doubles.length} C=C bond${A.stereo.doubles.length > 1 ? 's' : ''}.</p>` : '')
        + (A.parts > 1 ? `<p>There are ${A.parts} separate molecules in the drawing, so no name.</p>` : '')
        + `<div class="btn-row">${small ? `<button class="btn btn-sm" type="button" data-goto="ch-isomers" data-fill="${text}">Isomers of ${C.formulaHtml(A.counts)}</button>` : ''}${ends === 2 ? '<button class="btn btn-sm" type="button" data-goto="ch-polymer" data-unit="1">Find the monomers</button>' : ''}</div>`
        + `<details class="cs-more"><summary>Every atom</summary>${table(['Atom', 'Hybridization', 'Shape', 'σ', 'π', 'Lone pairs'], A.info.map((x, i) => x && [`${i + 1}: ${m.atoms[i].el}${x.h ? 'H' + (x.h > 1 ? `<sub>${x.h}</sub>` : '') : ''}${m.atoms[i].q ? `<sup>${C.chargeText(m.atoms[i].q)}</sup>` : ''}`, x.hyb || '', x.bonded > 1 ? `${x.v.name} (${x.v.angle})` : 'end atom', x.sigma, x.pi, x.lp]).filter(Boolean))}</details>`);
    }
    function molLoad() { attempt('chMolErr', () => setMol(C.readMolecule($('chMolText').value))); }
    function molUndo() { if (E.undo.length) { E.redo.push(snapshot()); E.m = JSON.parse(E.undo.pop()); E.hot = null; KEEP.mol = E.m; drawMol(); } }
    function molRedo() { if (E.redo.length) { E.undo.push(snapshot()); E.m = JSON.parse(E.redo.pop()); E.hot = null; KEEP.mol = E.m; drawMol(); } }
    function molTidy() { const b = snapshot(); E.m.atoms.forEach(a => { delete a.x; delete a.y; }); if (E.m.atoms.length) C.layout(E.m); E.fit = true; commit(b); }
    function molFit() { E.fit = true; drawMol(); }
    function molClear() { const b = snapshot(); E.m = { atoms: [], bonds: [] }; E.fit = true; E.hot = null; commit(b); }

    /* ---------- 2. Lewis structures ---------- */
    const LW = { text: null, L: null, k: 0, check: false, orders: [], pairs: [] };
    function lewisPlaces(L) {      // flat places: the centre in the middle, the rest outwards
      const n = L.atoms.length, P = Array(n), nb = L.atoms.map((_, i) => L.bonds.filter(b => b.includes(i)).map(b => (b[0] === i ? b[1] : b[0]))), c = L.centres[0] ?? 0, k = nb[c].length;
      P[c] = [0, 0]; const seen = new Set([c]), start = k === 2 ? 0 : -Math.PI / 2;
      const order = nb[c].slice().sort((a, b) => nb[b].length - nb[a].length);      // the biggest branch goes to the right
      const spots = Array.from({ length: k }, (_, i) => start + i * 2 * Math.PI / k).sort((a, b) => Math.cos(b) - Math.cos(a)), q = [];
      const put = (i, from, t) => { seen.add(i); P[i] = [P[from][0] + Math.cos(t), P[from][1] + Math.sin(t)]; q.push([i, t]); };
      if (order.length) order.forEach((i, j) => put(i, c, spots[j]));
      for (const [i, t] of q) { const kids = nb[i].filter(j => !seen.has(j)), w = kids.length === 1 ? [0] : kids.length === 2 ? [-1, 1] : [-1.5, 0, 1.5]; kids.forEach((j, x) => put(j, i, t + w[x] * Math.PI / 3)); }
      return P;
    }
    function lewisSvg(L, orders, lone, fc, edit) {
      const S = 82, P = lewisPlaces(L), xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), mg = L.q ? 62 : 46, W = (Math.max(...xs) - x0) * S + 2 * mg, H = (Math.max(...ys) - y0) * S + 2 * mg;
      const at = P.map(p => [(p[0] - x0) * S + mg, (p[1] - y0) * S + mg]), g = [], dot = (x, y) => g.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="2.7" style="fill:var(--ink)"/>`);
      L.bonds.forEach(([a, b], j) => {
        const p = at[a], q = at[b], n = [-(q[1] - p[1]) / S, (q[0] - p[0]) / S], u = [(q[0] - p[0]) / S, (q[1] - p[1]) / S], o = orders[j];
        for (let i = 0; i < o; i++) { const k = (i - (o - 1) / 2) * 7; g.push(`<path class="cs-b" style="stroke-width:2.4" d="M${f1(p[0] + n[0] * k + u[0] * 15)} ${f1(p[1] + n[1] * k + u[1] * 15)}L${f1(q[0] + n[0] * k - u[0] * 15)} ${f1(q[1] + n[1] * k - u[1] * 15)}"/>`); }
        if (edit) g.push(`<line class="cs-hit" data-lb="${j}" x1="${f1(p[0] + u[0] * 20)}" y1="${f1(p[1] + u[1] * 20)}" x2="${f1(q[0] - u[0] * 20)}" y2="${f1(q[1] - u[1] * 20)}"/>`);
      });
      L.atoms.forEach((e, i) => {
        const [x, y] = at[i], used = L.bonds.filter(b => b.includes(i)).map(b => { const j = b[0] === i ? b[1] : b[0]; return Math.atan2(at[j][1] - y, at[j][0] - x); });
        const away = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), slots = Math.ceil(lone[i] / 2), CAND = Array.from({ length: 24 }, (_, k) => k * Math.PI / 12);
        let best = [], top = -1;
        (function go(from, list, worst) { if (list.length === slots) { const s = worst + .01 * list.reduce((t, a) => t + Math.abs(Math.cos(2 * a)), 0); if (s > top) { top = s; best = list; } return; } for (let k = from; k < 24; k++) { const w = Math.min(worst, ...[...used, ...list].map(a => away(a, CAND[k]))); if (w > top - .1) go(k + 1, [...list, CAND[k]], w); } })(0, [], 9);
        best.forEach((t, k) => { const cx = x + 19 * Math.cos(t), cy = y + 19 * Math.sin(t), v = lone[i] % 2 && k === best.length - 1 ? 0 : 4.2; dot(cx - v * Math.sin(t), cy + v * Math.cos(t)); if (v) dot(cx + v * Math.sin(t), cy - v * Math.cos(t)); });
        g.push(`<text class="${elClass(e)}" x="${f1(x)}" y="${f1(y + 7)}" text-anchor="middle" style="font-size:21px;font-weight:650">${e}</text>`);
        if (fc?.[i]) { const all = [...used, ...best], t = CAND.map(a => [Math.min(9, ...all.map(b => away(a, b))), a]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1]; g.push(`<text x="${f1(x + 27 * Math.cos(t))}" y="${f1(y + 27 * Math.sin(t) + 4)}" text-anchor="middle" style="font-size:12.5px;font-weight:700;fill:var(--dg-accent)">${sign(fc[i])}</text>`); }
        if (edit) g.push(`<circle class="cs-hit" data-la="${i}" cx="${f1(x)}" cy="${f1(y)}" r="23"/>`);
      });
      if (L.q) g.push(`<path class="cs-b" d="M20 8H10V${f1(H - 8)}H20M${f1(W - 30)} 8H${f1(W - 20)}V${f1(H - 8)}H${f1(W - 30)}"/><text x="${f1(W - 16)}" y="18" style="font-size:16px;font-weight:700">${C.chargeText(L.q)}</text>`);
      return { W: W + (L.q ? 12 : 0), H, html: g.join('') };
    }
    // A formula with one centre is worked out from the formula alone. Others (CH3COOH, ethanol) are read as a molecule.
    function lewisOf(text) {
      try { return C.lewis(text); } catch (e) {
        let m = null; try { m = C.readMolecule(text); } catch { throw e; }
        if (m.atoms.length > 8 || C.rings(m).length || C.components(m).length > 1 || C.star(m).length) throw new Error(`${text} is too large to write every dot. Open it in Draw a molecule.`);
        const nb = C.nbrs(m), atoms = m.atoms.map(a => a.el), bonds = m.bonds.map(b => [b.a, b.b]), centres = atoms.map((_, i) => i).filter(i => nb[i].length + C.hCount(m, i) > 1).sort((a, b) => nb[b].length - nb[a].length);
        m.atoms.forEach((_, i) => { for (let h = C.hCount(m, i); h > 0; h--) bonds.push([i, atoms.push('H') - 1]); });
        return { ...C.lewis({ atoms, bonds, centres, q: C.charge(m), counts: C.counts(m) }), order: undefined, chain: true };
      }
    }
    const lewisViews = L => L.list.flatMap((x, a) => x.forms.map((f, i) => ({ x: f, a, i, n: x.forms.length })));
    function drawLewis() {
      const text = $('chLewText').value.trim(), svg = $('chLewSvg'), cv = $('chLew3d');
      try { if (text !== LW.text) { LW.L = lewisOf(text); LW.text = text; LW.k = 0; LW.orders = LW.L.bonds.map(() => 1); LW.pairs = LW.L.atoms.map(() => 0); } }
      catch (e) { LW.text = null; svg.innerHTML = ''; cv.hidden = true; $('chLewNote').innerHTML = ''; let mol = false; try { mol = !!C.readMolecule(text); } catch { /* not a molecule either */ } out('chLewOut', `<b>${esc(e.message)}</b>${mol ? `<div class="btn-row"><button class="btn btn-sm" type="button" data-goto="ch-mol" data-mol="${esc(text)}">Open ${esc(text)} in Draw a molecule</button></div>` : ''}`, 'warn'); return; }
      const L = LW.L, views = lewisViews(L); LW.k = (LW.k + views.length) % views.length; const v = views[LW.k], x = LW.check ? null : v.x;
      const chk = LW.check && C.checkLewis(L, LW.orders, LW.pairs), pic = LW.check ? lewisSvg(L, LW.orders, LW.pairs.map(p => 2 * p), chk.fc, true) : lewisSvg(L, x.orders, x.lone, x.fc);
      svg.setAttribute('viewBox', `0 0 ${f1(pic.W)} ${f1(pic.H)}`); svg.style.maxWidth = Math.round(pic.W * 1.25) + 'px'; svg.style.margin = 'auto'; svg.innerHTML = pic.html;
      $('chLewMode').textContent = LW.check ? 'Show the answer' : 'Check an option from the exam'; $('chLewMode').setAttribute('aria-pressed', LW.check);
      root.querySelectorAll('[data-act=lewPrev],[data-act=lewNext]').forEach(b => { b.disabled = LW.check || views.length < 2; });
      const name = C.formulaHtml(L.counts, L.q, L.order);
      if (LW.check) {
        cv.hidden = true; $('chLewNote').innerHTML = 'Copy the option: click a bond to make it double or triple, click an atom to add a pair of dots (after four pairs it starts again).';
        out('chLewOut', `<b class="${chk.ok ? 'cs-yes' : 'cs-no'}">${chk.best ? 'Valid Lewis structure, and the best one' : chk.ok ? 'It follows the rules, but it is not the best structure' : 'Not a valid Lewis structure'}</b>${[...chk.errors, ...chk.notes].map(t => `<p>${esc(t)}</p>`).join('')}<div style="height:10px"></div>` + res([['Electrons shown', chk.used], ['Valence electrons', L.V, 1], ['Sum of formal charges', sign(chk.fc.reduce((a, b) => a + b, 0))]])
          + table(['Atom', 'Electrons around it', 'Formal charge'], L.atoms.map((e, i) => [e, chk.e[i], sign(chk.fc[i])])), chk.best ? 'ok' : '');
        return;
      }
      $('chLewNote').innerHTML = (v.a ? `<b>Alternative ${v.a}${v.x.expanded ? '' : ' (octet only)'}</b>, with worse formal charges than the best structure.` : '<b>Best structure</b>.') + (v.n > 1 ? ` Resonance form ${v.i + 1} of ${v.n}.` : '') + ` ${LW.k + 1} of ${views.length}. Formal charges that are not 0 are written in colour.`;
      const cs = L.centres.filter(i => L.atoms[i] !== 'H'), single = L.atoms.length > 1, a0 = single ? C.around(L, x, cs[0]) : null, pol = C.polarity(L, x);
      cv.hidden = !(a0 && a0.nb.length > 1);
      if (!cv.hidden) { const nb = a0.nb.slice().sort((p, q) => q.o - p.o || C.EN[L.atoms[p.i]] - C.EN[L.atoms[q.i]]); show3d(cv, shapeScene(a0.v, L.atoms[cs[0]], nb.map(y => ({ el: L.atoms[y.i], o: y.o })), cs.length === 1 && pol.polar && pol.vec ? pol.vec : null)); }
      const forms = L.list[v.a].forms, avg = L.bonds.map((_, j) => forms.reduce((s, f) => s + f.orders[j], 0) / forms.length);
      out('chLewOut', res([['Valence electrons', L.V, 1], ['Resonance forms', v.n], cs.length && single && a0.nb.length > 1 && [cs.length > 1 ? `Shape at ${L.atoms[cs[0]]}` : 'Shape', a0.v.name, 1], single && !L.chain && ['Polar?', L.q ? (pol.polar ? 'Lopsided charge' : 'No net dipole') : pol.polar ? 'Polar' : 'Nonpolar', 1], ['σ and π bonds', `${L.bonds.length} σ, ${x.orders.reduce((s, o) => s + o - 1, 0)} π`]])
        + (L.chain ? '<p>The forces between these molecules are in Draw a molecule.</p>' : single ? `<p>${name} is ${pol.polar ? 'polar' : 'nonpolar'}: ${esc(pol.why)}.${pol.iso ? ' With other positions of the atoms it can be different.' : ''}</p>` : '')
        + (cs.length && single && a0.nb.length > 1 ? table(['Centre', 'Type', 'Shape', 'Angle', 'Hybridization', 'Electrons around it'], cs.map(i => { const a = C.around(L, x, i); return [L.atoms[i], a.v.ax, `${a.v.name}<br><small>${a.v.da}</small>`, a.v.angle, a.v.hyb, 2 * x.sum[i] + x.lone[i] + (2 * x.sum[i] + x.lone[i] === 8 ? '' : ' <b>(not an octet)</b>')]; })) : '')
        + (v.n > 1 ? `<p><b>Resonance:</b> the real ${name} is a mix of the ${v.n} forms. The bonds that differ are all equally long, with bond order ${[...new Set(avg.filter(o => o % 1).map(o => o.toFixed(2)))].join(', ') || '…'}.</p>` : '')
        + `<p><b>Formal charge</b> = valence electrons − dots − number of bonds. Here: ${L.atoms.map((e, i) => `${e} ${sign(x.fc[i])}`).join(', ')}.</p>${L.V % 2 ? '<p>The number of electrons is odd, so one atom has a single unpaired electron (a radical).</p>' : ''}`);
    }
    function lewPrev() { LW.k--; drawLewis(); }
    function lewNext() { LW.k++; drawLewis(); }
    function lewMode() { LW.check = !LW.check; drawLewis(); }

    /* ---------- 3. Shapes ---------- */
    const SHAPE_EX = { '2,0': 'CO₂, HCN', '3,0': 'BF₃, SO₃, NO₃⁻', '2,1': 'SO₂, NO₂⁻, O₃', '4,0': 'CH₄, BF₄⁻, SiCl₄', '3,1': 'NH₃, PCl₃', '2,2': 'H₂O, H₂S', '5,0': 'PCl₅', '4,1': 'SF₄', '3,2': 'ClF₃', '2,3': 'XeF₂, I₃⁻', '6,0': 'SF₆', '5,1': 'BrF₅', '4,2': 'XeF₄, ICl₄⁻' };
    function drawShapes() {
      const x = +$('chShapeX').value, e = +$('chShapeE').value, box = $('chShapeAll'), cv = $('chShape3d');
      if (!box.children.length) box.innerHTML = Object.keys(SHAPE_EX).map(k => { const [a, b] = k.split(','), v = C.vsepr(+a, +b); return `<button type="button" class="cs-card" data-shape="${k}"><canvas></canvas><span>${v.name}<small>${v.ax} · ${v.hyb}<br>${SHAPE_EX[k]}</small></span></button>`; }).join('');
      box.querySelectorAll('[data-shape]').forEach(b => { const [p, q] = b.dataset.shape.split(',').map(Number); b.setAttribute('aria-pressed', p === x && q === e); show3d(b.querySelector('canvas'), { ...shapeScene(C.vsepr(p, q), ''), balls: shapeScene(C.vsepr(p, q), '').balls.map(l => ({ ...l, label: '' })) }); });
      if (x + e > 6) { out('chShapeOut', '<b>At most six groups fit around the centre.</b> Choose fewer atoms or lone pairs.', 'warn'); return; }
      const v = C.vsepr(x, e); show3d(cv, shapeScene(v));
      out('chShapeOut', res([['Shape', v.name, 1], ['Danish', v.da], ['Type', v.ax], ['Angles', v.angle], ['Hybridization', v.hyb], ['Electron groups', `${v.n} (${v.regions.toLowerCase()})`]]) + (SHAPE_EX[x + ',' + e] ? `<p>Examples: ${SHAPE_EX[x + ',' + e]}.</p>` : '') + `<p>${e ? `The ${x} atoms are what you see. The lone pair${e > 1 ? 's' : ''} only push the bonds away.` : 'No lone pairs, so the shape is the same as the arrangement of the electron groups.'} A double or triple bond counts as one group.</p>`);
    }

    /* ---------- 4. Isomers ---------- */
    const ISO = { text: '', r: null };
    function drawIsomers() {
      const text = $('chIsoText').value.trim(), sel = $('chIsoKind');
      const ok = attempt('chIsoOut', () => {
        if (ISO.text !== text) { ISO.r = null; ISO.text = text; const r = C.isomers(text, { ms: 4000 }); ISO.r = { ...r, list: r.list.map(m => ({ m: C.layout(m), g: [...new Set(C.groups(m).map(g => g.id))], rings: C.rings(m).length, name: C.iupac(m), st: C.stereo(m) })) }; }
        if (!ISO.r) throw new Error('Give a formula such as C6H14 or C4H8O.');
      });
      if (!ok) { ISO.text = ''; $('chIsoList').innerHTML = ''; return; }
      const R = ISO.r, count = {}; R.list.forEach(x => x.g.forEach(g => { count[g] = (count[g] || 0) + 1; })); const now = sel.dataset.want ?? sel.value; delete sel.dataset.want;
      sel.innerHTML = '<option value="">All isomers</option>' + Object.keys(count).sort().map(g => `<option value="${g}">${C.GROUP_INFO[g][0]} (${count[g]})</option>`).join(''); sel.value = count[now] ? now : '';
      const ring = $('chIsoRing').value, list = R.list.filter(x => (!sel.value || x.g.includes(sel.value)) && (ring === '' || (x.rings > 0) === (ring === '1'))), CAP = 150;
      const alkane = Object.keys(R.counts).sort().join() === 'C,H' && R.dou === 0, bits = [];
      if (sel.value || ring) bits.push(`${list.length} of the ${R.list.length} isomers fit your choice.`);
      if (R.stopped) bits.push('There are more isomers than shown here.');
      const ez = list.filter(x => x.st.doubles.length).length, ch = list.filter(x => x.st.centres.length).length;
      if (ez) bits.push(`${ez} of them also ${ez > 1 ? 'come' : 'comes'} as cis and trans.`); if (ch) bits.push(`${ch} ${ch > 1 ? 'have' : 'has'} a chiral carbon, so ${ch > 1 ? 'they exist' : 'it exists'} as mirror images.`);
      if (alkane && list.length > 1) bits.push('<b>Boiling points:</b> the longest, least branched chain has the largest surface and the highest boiling point. The most branched one has the lowest.');
      if (text === 'C4H8O' && sel.value === 'ether') bits.push(ring === '0' || ring === '1' ? '' : '<b>Dec 2016 Q6:</b> four of them have a C=C, which was the answer in the key. The seven with a ring count too, so the question was withdrawn.');
      out('chIsoOut', res([['Structural isomers', list.length + (R.stopped ? '+' : ''), 1], ['Rings + π bonds in each', R.dou]]) + bits.filter(Boolean).map(b => `<p>${b}</p>`).join(''));
      ISO.shown = list;
      $('chIsoList').innerHTML = list.slice(0, CAP).map((x, i) => `<button type="button" class="cs-card" data-goto="ch-mol" data-iso="${i}" title="Open it in Draw a molecule">${molSvg(x.m, { S: 30, maxW: 240, maxH: 150, height: 1, label: x.name?.name || 'isomer' })}<span>${esc(x.name?.alt || x.name?.name || '')}<small>${x.g.map(g => C.GROUP_INFO[g][0].replace(/ \(.*/, '').toLowerCase()).join(', ') || (x.rings ? 'ring' : '')}</small></span></button>`).join('') + (list.length > CAP ? `<p class="cs-note">The first ${CAP} are drawn. Choose a group to see the others.</p>` : '');
    }

    /* ---------- 5. Peptides ---------- */
    function drawPeptide() {
      const add = $('chPepAdd'); if (!add.children.length) add.innerHTML = C.AMINO.map(a => `<button type="button" data-aa="${a.id}" title="${a.name}">${a.id}</button>`).join('') + '<button type="button" data-aa="">Remove last</button>';
      PEP = null;
      const ok = attempt('chPepOut', () => {
        const r = C.peptide($('chPepText').value, $('chPepIon').checked), n = r.list.length; PEP = r.m;
        $('chPepSvg').innerHTML = molSvg(r.m, { S: 46, maxW: 1100, maxH: 420, label: r.list.map(a => a.id).join('-'), marks: r.bonds.map(([a, b]) => ({ atoms: [], bonds: [{ a, b }], color: HUES[0] })) });
        const cn = C.counts(r.m);
        out('chPepOut', res([['Peptide', r.list.map(a => a.id).join('–'), 1], ['Amino acids', n], ['Peptide bonds', r.bonds.length], ['Water released', r.water], ['Formula', C.formulaHtml(cn)], ['Molar mass', C.molarMass(cn).toFixed(1) + ' g/mol']])
          + table(['No.', 'Amino acid', 'Danish', 'Side chain R'], r.list.map((a, i) => [i + 1, `${a.name} (${a.id}, ${a.one})`, a.da, SIDE[a.id] + (n > 1 && !i ? ' <small>N-terminus</small>' : n > 1 && i === n - 1 ? ' <small>C-terminus</small>' : '')]))
          + '<p><b>In an exam drawing:</b> start at the end with NH₃⁺ and follow N–CH(R)–CO, N–CH(R)–CO, … to COO⁻. The side chains must come in the same order as the name. Val-Ser is not Ser-Val.</p>'
          + `<details class="cs-more"><summary>All side chains</summary>${table(['Amino acid', 'Side chain R'], C.AMINO.map(a => [`${a.name} (${a.id})`, SIDE[a.id]]))}</details>`);
      });
      if (!ok) $('chPepSvg').innerHTML = '';
    }
    let PEP = null;
    const SIDE = { Gly: '–H', Ala: '–CH₃', Val: '–CH(CH₃)₂', Leu: '–CH₂CH(CH₃)₂', Ile: '–CH(CH₃)CH₂CH₃', Ser: '–CH₂OH', Thr: '–CH(OH)CH₃', Cys: '–CH₂SH', Met: '–CH₂CH₂SCH₃', Phe: '–CH₂–benzene ring', Tyr: '–CH₂–benzene ring–OH', Trp: '–CH₂–indole (two fused rings with NH)', Asp: '–CH₂COOH', Glu: '–CH₂CH₂COOH', Asn: '–CH₂CONH₂', Gln: '–CH₂CH₂CONH₂', Lys: '–(CH₂)₄NH₂', Arg: '–(CH₂)₃NHC(=NH)NH₂', His: '–CH₂–imidazole (ring with two N)', Pro: 'ring back to its own N' };
    function pepOpen() { if (PEP) { setMol(PEP); go('ch-mol'); } }

    /* ---------- 6. Polymers ---------- */
    const nameOf = m => { const n = C.iupac(m), l = C.libraryName(m); return [l, n?.alt || n?.name].filter(Boolean).filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i); };
    let UNIT = null, MONO = [];
    function drawPolymer() {
      const mt = $('chPolMonoText').value.trim(), ut = $('chPolUnitText').value.trim();
      const ok = attempt('chPolOut', () => {
        let r, unit;
        if (mt) { const p = C.polymerise(mt.split(/\s\+\s|\s*;\s*/).filter(Boolean).slice(0, 2).map(t => C.readMolecule(t))); unit = p.m; r = { ...p, list: C.monomers(unit).list }; if (/\s\+\s|;/.test(mt)) r.list = mt.split(/\s\+\s|\s*;\s*/).filter(Boolean).slice(0, 2).map(t => C.readMolecule(t)); else r.list = [C.readMolecule(mt)]; }
        else { unit = ut || !UNIT ? C.readMolecule(ut) : UNIT; if (C.star(unit).length !== 2) throw new Error('Write the repeat unit with a – at both ends, like -CH2-CH(CH3)-.'); r = C.monomers(unit); }
        UNIT = unit; MONO = r.list; const c = C.counts(unit), kind = { addition: 'Addition polymer', polyester: 'Polyester (condensation)', polyamide: 'Polyamide (condensation)' }[r.type];
        $('chPolUnit').innerHTML = molSvg(unit, { S: 44, maxW: 900, maxH: 300, label: 'Repeat unit' });
        $('chPolMono').innerHTML = r.list.map((m, i) => `<button type="button" class="cs-card" data-goto="ch-mol" data-mono="${i}" title="Open it in Draw a molecule">${molSvg(m, { S: 34, maxW: 300, maxH: 160, height: 1 })}<span>${nameOf(m).map(esc).join('<small>') + (nameOf(m).length > 1 ? '</small>' : '')}</span></button>`).join('');
        out('chPolOut', res([['Type', kind, 1], [r.list.length > 1 ? 'Monomers' : 'Monomer', r.list.map(m => esc(nameOf(m)[0] || '?')).join(' + '), 1], ['Formula of the unit', C.formulaHtml(c)], ['Molar mass of the unit', C.molarMass(c).toFixed(2) + ' g/mol'], ['Water per unit', r.water]])
          + (r.type === 'addition' ? '<p><b>How:</b> the polymer forms when C=C opens. Going back, take the two chain carbons, put the double bond back between them and keep the side groups.</p>' : `<p><b>How:</b> a COOH group meets an ${r.type === 'polyamide' ? 'NH₂' : 'OH'} group and one H₂O leaves for each ${r.type === 'polyamide' ? 'amide (–CO–NH–)' : 'ester (–CO–O–)'} bond. Going back, cut every such bond and add H₂O: OH to the C=O, H to the ${r.type === 'polyamide' ? 'N' : 'O'}.</p>`));
      });
      if (!ok) { $('chPolUnit').innerHTML = ''; $('chPolMono').innerHTML = ''; }
    }

    /* ---------- 7. Metal complexes ---------- */
    function drawComplex() {
      const svg = $('chCxSvg');
      const ok = attempt('chCxOut', () => {
        const text = $('chCxText').value.trim(), geometry = $('chCxGeo').value, spin = $('chCxSpin').value, c = C.complex(text, { geometry, spin });
        const W = 470, H = 300, top = Math.max(...c.levels.map(l => l.e)), low = Math.min(...c.levels.map(l => l.e)), y = e => H - 62 - (top > low ? (e - low) / (top - low) : 0) * (H - 125), g = [];
        c.levels.forEach(l => {
          const n = l.orb.length, bw = 52, x0 = 90 + (290 - n * bw) / 2, Y = y(l.e);
          l.orb.forEach((o, i) => { const x = x0 + i * bw; g.push(`<line class="cs-b" x1="${x + 6}" x2="${x + bw - 6}" y1="${Y}" y2="${Y}" style="stroke-width:3"/><text x="${x + bw / 2}" y="${Y + 17}" text-anchor="middle" style="font-size:11px;fill:var(--soft)">${o}</text>${arrows(x + bw / 2, Y - 4, l.el[i])}`); });
          g.push(`<text x="${x0 - 12}" y="${Y + 5}" text-anchor="end" style="font-size:16px;font-weight:700">${l.name}</text>`);
        });
        if (c.levels.length === 2) { const a = y(low), b = y(top); g.push(`<path d="M415 ${a}V${b}M410 ${a - 7}L415 ${a}L420 ${a - 7}M410 ${b + 7}L415 ${b}L420 ${b + 7}" class="cs-b" style="stroke:var(--dg-accent)"/><text x="425" y="${(a + b) / 2 + 5}" style="font-size:17px;font-weight:700;fill:var(--dg-accent)">Δ</text>`); }
        g.push(`<path class="cs-b" d="M28 ${H - 40}V36M23 44L28 36L33 44" style="stroke:var(--soft)"/><text x="18" y="${H / 2}" transform="rotate(-90 18 ${H / 2})" text-anchor="middle" style="font-size:12.5px;fill:var(--soft)">Energy</text>`);
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.maxWidth = '620px'; svg.innerHTML = g.join('');
        const other = c.matter && C.complex(text, { geometry, spin: c.low ? 'high' : 'low' }), sum = c.lig.reduce((s, l) => s + l.n * l.q, 0), M = `${c.metal}<sup>${C.chargeText(c.ox) || '0'}</sup>`;
        out('chCxOut', res([['Unpaired electrons', c.unpaired, 1], ['Oxidation state', `${c.metal}(${roman(c.ox)}), ${sign(c.ox)}`, 1], ['d electrons', `d<sup>${c.d}</sup>`], ['Shape', c.geo[0].toUpperCase() + c.geo.slice(1)], c.cn && ['Coordination number', c.cn], ['Spin', c.matter ? (c.low ? 'Low spin' : 'High spin') : 'Only one way'], ['Magnetism', c.magnetic]])
          + (c.lig.length ? `<p><b>Oxidation state:</b> charge of the complex − charge of the ligands = ${sign(c.q)} − (${sign(sum)}) = ${sign(c.ox)}. ${c.lig.map(l => `${l.n} ${l.full} (${sign(l.q)}${l.dent > 1 ? `, holds on in ${l.dent} places` : ''})`).join(', ')}.</p>` : '')
          + `<p><b>d electrons:</b> ${c.metal} has ${C.valence(c.metal) || c.d + c.ox} electrons in ${C.period(c.z)}s and ${C.period(c.z) - 1}d. ${M} has lost ${c.ox}, from the s orbital first, so d<sup>${c.d}</sup> is left.</p><p><b>Shape:</b> ${esc(c.geoWhy)}.${c.cn ? '' : ' Choose another shape above if the question says so.'}</p><p><b>Spin:</b> ${esc(c.why)}.${other && other.unpaired !== c.unpaired ? ` With ${c.low ? 'high' : 'low'} spin it would have ${other.unpaired} unpaired.` : ''}</p>`
          + `<details class="cs-more"><summary>Weak and strong ligands</summary><p>Small Δ, high spin: I⁻ &lt; Br⁻ &lt; Cl⁻ &lt; F⁻ &lt; OH⁻ &lt; H₂O &lt; NH₃ &lt; en &lt; NO₂⁻ &lt; CN⁻ &lt; CO: large Δ, low spin.</p><p>Tetrahedral complexes have a small Δ and are nearly always high spin. Only d⁴ to d⁷ can differ in an octahedron.</p></details>`);
        const iso = c.cn ? C.complexIsomers(c) : null, box = $('chCxIso'); $('chCxIsoHead').hidden = !iso;
        box.innerHTML = '';
        if (iso) {
          $('chCxIsoHead').innerHTML = iso.geometric === 1 && iso.total === 1 ? 'Only one isomer: every way to place the ligands is the same' : `${iso.geometric} geometric isomer${iso.geometric > 1 ? 's' : ''}${iso.total > iso.geometric ? `, ${iso.total} when mirror images count` : ''}`;
          box.innerHTML = iso.list.slice(0, 16).map((x, i) => `<div class="cs-card"><canvas class="cs-3d" data-cx="${i}" style="height:170px"></canvas><span>${x.name || (iso.geometric > 1 ? 'Isomer ' + (i + 1) : '')}<small>${x.chiral ? 'has a mirror image' : ''}</small></span></div>`).join('');
          const kinds = c.lig.map(l => l.name), hue = ['#3b6fe0', '#3fae49', '#e0403a', '#e2b52c', '#a05adf'];
          box.querySelectorAll('canvas').forEach((cv, i) => { const a = iso.list[i].a; show3d(cv, { zoom: .66, balls: [{ p: [0, 0, 0], r: .25, color: '#8a63d2', label: c.metal }, ...a.map((s, j) => ({ p: iso.V[j], r: .24, color: hue[kinds.indexOf(s.l) % hue.length], label: s.l }))], sticks: [...iso.V.map(p => [[0, 0, 0], p]), ...a.flatMap((s, j) => (s.p > j ? [[iso.V[j], iso.V[s.p]]] : []))] }); });
        }
      });
      if (!ok) { svg.innerHTML = ''; $('chCxIso').innerHTML = ''; $('chCxIsoHead').hidden = true; }
    }
    const arrow1 = (x, y, up) => `<path d="M${x} ${y}V${y - 24}M${x - 4} ${up ? y - 18 : y - 6}L${x} ${up ? y - 24 : y}L${x + 4} ${up ? y - 18 : y - 6}" class="cs-b" style="stroke:var(--dg-accent)"/>`;
    const arrows = (x, y, n) => (n > 1 ? arrow1(x - 6, y, 1) + arrow1(x + 6, y, 0) : n ? arrow1(x, y, 1) : '');

    /* ---------- 8. Electron configurations ---------- */
    let elPick = 0;
    const confText = (c, order) => order.filter(o => c[o]).map(o => `${o}<sup>${c[o]}</sup>`).join(' ');
    function drawElectrons() {
      const text = $('chElText').value.trim(), svg = $('chElSvg');
      const ok = attempt('chElOut', () => {
        const isConf = /\d\s*[spdf]\s*\^?\d/.test(text) && !/^[A-Z][a-z]?\d*[+-]/.test(text), list = isConf ? [C.fromConfig(text)] : text.split(/[,;\s]+/).filter(Boolean).slice(0, 12).map(t => ({ ...C.electrons(t), t }));
        if (!list.length) throw new Error('Write an atom or ion, such as Fe2+.');
        elPick = Math.min(elPick, list.length - 1); const x = list[elPick], name = s => `${s.el}${s.q ? `<sup>${C.chargeText(s.q)}</sup>` : ''}`;
        const g = [], bw = 26; let W = 0;
        const rows = x.order.filter(o => x.config[o]); rows.forEach((o, r) => {
          const Y = 34 + (rows.length - 1 - r) * 42, n = { s: 1, p: 3, d: 5, f: 7 }[o[1]], left = 54 + { s: 0, p: 46, d: 142, f: 290 }[o[1]]; W = Math.max(W, left + n * bw + 12);
          g.push(`<text x="${left - 7}" y="${Y + 6}" text-anchor="end" style="font-size:14px;font-weight:700">${o}</text>`);
          for (let i = 0; i < n; i++) { const e = x.config[o], k = (i < e ? 1 : 0) + (i + n < e ? 1 : 0), X = left + i * bw; g.push(`<rect x="${X}" y="${Y - 15}" width="${bw}" height="31" fill="none" stroke="var(--ink)" stroke-width="1.5"/>${arrows(X + bw / 2, Y + 12.5, k)}`); }
        });
        const H = rows.length * 42 + 20; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.maxWidth = Math.round(W * 1.15) + 'px'; svg.innerHTML = g.join('');
        const core = x.core ? `[${x.core}] ${confText(x.config, x.outer)}` : confText(x.config, x.order);
        out('chElOut', (isConf ? `<p style="font-size:19px"><b>It is ${x.el}</b> (${x.z} electrons)${x.ground ? '' : ', in an excited state: the electrons are not in the lowest orbitals'}.</p>` : `<p style="font-size:17px"><b>${name(x)}</b>: ${core}</p>`)
          + '<div style="height:10px"></div>' + res([['Electrons', x.total], ['Unpaired', x.unpaired, 1], ['s electrons', x.per.s], ['p electrons', x.per.p], ['d electrons', x.per.d], isConf ? null : ['Valence electrons of ' + x.el, C.valence(x.el)]])
          + (x.q > 0 && x.steps ? `<p>${x.el} is ${confText(x.neutral, C.byShell(x.neutral))}. Electrons leave the outermost shell first (4s before 3d).</p>` : '')
          + (list.length > 1 ? table(['', 'Configuration', 's', 'p', 'd', 'Unpaired', 'Total'], [...list.map((s, i) => `<tr data-pick="${i}" aria-selected="${i === elPick}"><td><button type="button" class="dg-link">${name(s)}</button></td><td>${s.core ? `[${s.core}] ` : ''}${confText(s.config, s.core ? s.outer : s.order)}</td><td>${s.per.s}</td><td>${s.per.p}</td><td>${s.per.d}</td><td>${s.unpaired}</td><td>${s.total}</td></tr>`)]) + `<p class="cs-note">Added up: ${list.reduce((s, y) => s + y.per.s, 0)} s, ${list.reduce((s, y) => s + y.per.p, 0)} p and ${list.reduce((s, y) => s + y.per.d, 0)} d electrons. Click a row to see its boxes.</p>` : ''));
      });
      if (!ok) svg.innerHTML = '';
      const frac = s => { const t = s.trim().replace('−', '-').replace('½', '1/2'), m = t.match(/^([+-]?)(\d+)\/(\d+)$/); return m ? (m[1] === '-' ? -1 : 1) * m[2] / m[3] : num(t); };
      const q = [num($('chQn').value), num($('chQl').value), num($('chQm').value), frac($('chQs').value)];
      if (Number.isNaN(q[0]) || Number.isNaN(q[1])) { out('chQOut', 'Give n and l. m<sub>l</sub> and m<sub>s</sub> can stay empty.'); return; }
      attempt('chQOut', () => { const r = C.quantum(...q); out('chQOut', r.ok ? `<b>${r.sub}</b> orbital${r.orbitals > 1 ? 's' : ''}: ${r.names.map(n => n.replace(/^(\d[spdf])(.+)$/, '$1<sub>$2</sub>')).join(', ')}.<p>${r.max} electron${r.max === 1 ? '' : 's'} in one atom can have these numbers.</p>` : `<b>Not allowed:</b> ${esc(r.why)}.`, r.ok ? '' : 'err'); });
    }

    /* ---------- 9. Unit cells ---------- */
    function drawCell() {
      attempt('chCellOut', () => {
        const el = $('chCellEl').value.trim(), v = id => num($(id).value), key = el && C.Z[el[0].toUpperCase() + el.slice(1).toLowerCase()] ? el[0].toUpperCase() + el.slice(1).toLowerCase() : null;
        if (el && !key) throw new Error(`I don't know the element "${el}".`);
        const M = v('chCellM') || (key ? C.mass(key) : NaN), given = { type: $('chCellType').value, M, rho: v('chCellRho'), a: v('chCellA'), r: v('chCellR'), m: v('chCellMass'), ball: v('chCellBall') }, r = C.unitCell(given), type = r.need ? 'sc' : r.type;
        const pts = [], far = [-1, 1]; for (const x of far) for (const y of far) for (const z of far) pts.push([[x, y, z], 0]);
        if (type === 'bcc') pts.push([[0, 0, 0], 1]); if (type === 'fcc') for (let a = 0; a < 3; a++) for (const s of far) { const p = [0, 0, 0]; p[a] = s; pts.push([p, 1]); }
        const lines = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (pts[i][0].filter((c, k) => c !== pts[j][0][k]).length === 1) lines.push([pts[i][0], pts[j][0]]);
        const touch = { sc: [[-1, -1, 1], [1, -1, 1]], bcc: [[-1, -1, -1], [1, 1, 1]], fcc: [[-1, -1, 1], [1, 1, 1]] }[type];
        show3d($('chCell3d'), { zoom: .5, lines, sticks: type === 'sc' ? [touch] : [[touch[0], touch[0].map((c, k) => (c + touch[1][k]) / 2)], [touch[0].map((c, k) => (c + touch[1][k]) / 2), touch[1]]], balls: pts.map(([p, k]) => ({ p, r: .24, color: k ? '#e8743b' : '#3b8fe0', label: '' })) }, -.5, .35);
        $('chCellNote').innerHTML = { sc: '8 corners × 1/8 = <b>1 atom</b>. The atoms touch along the edge (thick line): a = 2r.', bcc: '8 corners × 1/8 + 1 in the middle = <b>2 atoms</b>. They touch along the diagonal through the cell (thick line): √3·a = 4r.', fcc: '8 corners × 1/8 + 6 faces × 1/2 = <b>4 atoms</b>. They touch along the diagonal of a face (thick line): √2·a = 4r.' }[type] + ' The balls are drawn small so you can see through.';
        if (r.need) { out('chCellOut', `<b>${r.need}</b>`, 'warn'); return; }
        const has = x => Number.isFinite(x) && x > 0, fresh = k => !has(given[k]);
        out('chCellOut', res([['Structure', r.name, given.type === 'auto'], ['Atoms per cell', r.n], ['Neighbours of each atom', r.cn], ['Space filled', (r.fill * 100).toFixed(0) + ' %'], has(r.a) && ['Edge a', r.a.toFixed(1) + ' pm', fresh('a')], has(r.r) && ['Radius r', r.r.toFixed(1) + ' pm', fresh('r')], has(r.rho) && ['Density', r.rho.toPrecision(3) + ' g/cm³', fresh('rho')], has(r.M) && ['Molar mass', r.M.toPrecision(4) + ' g/mol', !has(M)], has(r.cells) && ['Unit cells in the sample', C.sci(r.cells), 1], has(r.atoms) && ['Atoms in the sample', C.sci(r.atoms)]])
          + (r.steps.length ? table(['Step', 'Calculation'], r.steps) : '<p>Give the edge, the radius or the density to calculate the rest.</p>') + (r.count && Math.abs(r.count / r.n - 1) > .08 ? `<p><b>${r.count.toFixed(2)} atoms per cell is not close to 1, 2 or 4.</b> Check the numbers and the units.</p>` : ''));
      });
    }

    /* ---------- 10. Bond polarity ---------- */
    function drawBond() {
      const svg = $('chBondSvg');
      const ok = attempt('chBondOut', () => {
        const list = $('chBondText').value.split(/[,;\s]+/).filter(Boolean).slice(0, 14).map(C.bondType).sort((a, b) => a.d - b.d); if (!list.length) throw new Error('Write some compounds, such as HF, CaO.');
        const W = 560, X = d => 24 + d / 3.4 * (W - 48), rowsAt = [], g = [];
        for (const b of list) { let r = 0; while (rowsAt[r] !== undefined && X(b.d) - rowsAt[r] < 48) r++; rowsAt[r] = X(b.d); b.row = r; }
        const base = 44 + rowsAt.length * 24, H = base + 62;
        [[0, .4, 'nonpolar', '--ok'], [.4, 1.8, 'polar covalent', '--reg'], [1.8, 3.4, 'ionic', '--no']].forEach(([a, b, n, c]) => g.push(`<rect x="${X(a)}" y="${base}" width="${X(b) - X(a)}" height="24" fill="var(${c})"/><text x="${(X(a) + X(b)) / 2}" y="${base + 16.5}" text-anchor="middle" style="font-size:${n === 'nonpolar' ? 11 : 13}px;font-weight:600">${n}</text>`));
        for (let d = 0; d <= 3.4; d += .5) g.push(`<text x="${X(d)}" y="${base + 40}" text-anchor="middle" style="font-size:12px;fill:var(--soft)">${d.toFixed(1)}</text>`);
        g.push(`<text x="${W / 2}" y="${base + 57}" text-anchor="middle" style="font-size:12.5px;fill:var(--soft)">Difference in electronegativity, ΔEN</text>`);
        for (const b of list) { const y = base - 14 - b.row * 24; g.push(`<line x1="${X(b.d)}" x2="${X(b.d)}" y1="${base}" y2="${y + 4}" class="cs-b" style="stroke-width:1.5"/><circle cx="${X(b.d)}" cy="${base}" r="4" style="fill:var(--dg-accent)"/><text x="${X(b.d)}" y="${y}" text-anchor="middle" style="font-size:14px;font-weight:700">${b.html.replace(/<sub>(\d+)<\/sub>/g, (_, n) => [...n].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''))}</text>`); }
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g.join('');
        out('chBondOut', `<p><b>From least to most ionic:</b> ${list.map(b => b.html).join(' &lt; ')}</p>` + table(['', 'Electronegativities', 'ΔEN', 'Bond', 'δ− sits on'], list.map(b => [b.html, `${b.a} ${b.ea}, ${b.b} ${b.eb}`, b.d.toFixed(1), b.type, b.d ? b.minus : 'neither'])) + '<p>Below 0.4 is nonpolar covalent, up to 1.8 polar covalent, above that ionic. Two nonmetals share electrons, so HF counts as polar covalent even at 1.9.</p>');
      });
      if (!ok) svg.innerHTML = '';
    }

    /* ---------- 11. Rate plots ---------- */
    function plot(x, y, f, title, xl, best) {
      const W = 300, H = 210, L = 14, B = 34, x0 = Math.min(...x), x1 = Math.max(...x), ys = [...y, f.a * x0 + f.b, f.a * x1 + f.b], y0 = Math.min(...ys), y1 = Math.max(...ys);
      const X = v => L + 14 + (v - x0) / (x1 - x0 || 1) * (W - L - 36), Y = v => H - B - 12 - (v - y0) / (y1 - y0 || 1) * (H - B - 36), pts = x.map((v, i) => `<circle cx="${f1(X(v))}" cy="${f1(Y(y[i]))}" r="4.5" style="fill:var(--ink)"/>`).join('');
      return `<div class="cs-card" aria-pressed="${best}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title.replace(/<[^>]+>/g, '')}" style="height:auto"><path class="cs-b" style="stroke:var(--soft);stroke-width:1.5" d="M${L} 12V${H - B}H${W - 8}"/><path class="cs-b" style="stroke:var(--dg-accent);stroke-width:2.5" d="M${f1(X(x0))} ${f1(Y(f.a * x0 + f.b))}L${f1(X(x1))} ${f1(Y(f.a * x1 + f.b))}"/>${pts}<text x="${W / 2}" y="${H - 10}" text-anchor="middle" style="font-size:13px">${xl}</text></svg><span>${title}<small>R² = ${f.r2.toFixed(4)}${best ? ', the straightest line' : ''}</small></span></div>`;
    }
    function drawRate() {
      const box = $('chRatePlots');
      const ok = attempt('chRateOut', () => {
        const mode = $('chRateMode').value, rows = $('chRateData').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const t = l.split(/[\s;]+/).map(s => num(s.replace(/,$/, ''))); if (t.length < 2 || t.slice(0, 2).some(Number.isNaN)) throw new Error(`I can't read the line "${l}". Write two numbers with a space between them.`); return t.slice(0, 2); });
        if (mode === 'order') {
          const r = C.rateOrder(rows), t = rows.map(q => q[0]), c = rows.map(q => q[1]), n = r.order, unit = ['M/time', '1/time', '1/(M·time)'][n];
          box.innerHTML = [[c, 'Zero order: [A] against t'], [c.map(Math.log), 'First order: ln[A] against t'], [c.map(v => 1 / v), 'Second order: 1/[A] against t']].map(([y, s], i) => plot(t, y, r.fits[i], s, 'time t', i === n)).join('');
          out('chRateOut', res([['Order', ['Zero', 'First', 'Second'][n], 1], ['k', C.sci(r.k) + ' ' + unit, 1], ['Half-life from ' + C.sci(r.start) + ' M', C.sci(r.half) + ' time units', 1], ['[A]₀ from the line', C.sci(r.c0) + ' M']])
            + `<p>The plot with the straightest line shows the order. Slope = ${['−k', '−k', '+k'][n]}, and the line meets the axis at ${['[A]₀', 'ln[A]₀', '1/[A]₀'][n]}.</p><p><b>Rate law:</b> ${['[A] = [A]₀ − kt', 'ln[A] = ln[A]₀ − kt', '1/[A] = 1/[A]₀ + kt'][n]}. <b>Half-life:</b> ${['[A]₀/(2k)', 'ln 2/k', '1/(k[A]₀)'][n]}.</p><p class="cs-note">k and the half-life use the time unit of your table (s, min, …).</p>`);
        } else {
          const r = C.arrhenius(rows, mode === 'arrC');
          box.innerHTML = plot(r.x, r.y, r.f, 'ln k against 1/T', '1/T (1/K)', true);
          out('chRateOut', res([['Activation energy', (r.Ea / 1000).toFixed(1) + ' kJ/mol', 1], ['Slope', C.sci(r.f.a) + ' K'], ['ln A (at 1/T = 0)', r.f.b.toFixed(2)], ['A', C.sci(r.A)]]) + `<p><b>Arrhenius:</b> ln k = ln A − (E<sub>a</sub>/R)·(1/T), so E<sub>a</sub> = −slope · 8.314 J/(mol·K). T must be in K.</p><p>An exam answer read off a plot can be a few percent away. Choose the closest one.</p>`);
        }
      });
      if (!ok) box.innerHTML = '';
    }

    /* ---------- Links, exam buttons and the fields ---------- */
    // The fields of each sketchpad in the order of EXAMPLES, with the value an example has when it doesn't say.
    const FIELDS = { 'ch-mol': [['chMolText', '']], 'ch-lewis': [['chLewText', '']], 'ch-isomers': [['chIsoText', ''], ['chIsoKind', ''], ['chIsoRing', '']], 'ch-peptide': [['chPepText', '']], 'ch-polymer': [['chPolUnitText', ''], ['chPolMonoText', '']], 'ch-complex': [['chCxText', ''], ['chCxGeo', 'auto'], ['chCxSpin', 'auto']], 'ch-electrons': [['chElText', '']],
      'ch-cell': [['chCellType', 'auto'], ['chCellEl', ''], ['chCellM', ''], ['chCellRho', ''], ['chCellA', ''], ['chCellR', ''], ['chCellMass', ''], ['chCellBall', '']], 'ch-bond': [['chBondText', '']], 'ch-rate': [['chRateMode', 'order'], ['chRateData', '']] };
    const draw = { 'ch-mol': drawMol, 'ch-lewis': drawLewis, 'ch-shapes': drawShapes, 'ch-isomers': drawIsomers, 'ch-peptide': drawPeptide, 'ch-polymer': drawPolymer, 'ch-complex': drawComplex, 'ch-electrons': drawElectrons, 'ch-cell': drawCell, 'ch-bond': drawBond, 'ch-rate': drawRate };
    // Fills in a sketchpad. Also what the fourth part of an address does.
    function open(id, vals) {
      if (id === 'ch-shapes') { const [x, e] = String(vals[0]).split(','); $('chShapeX').value = x; $('chShapeE').value = e || 0; }
      else (FIELDS[id] || []).forEach(([f, d], i) => { const v = vals[i] ?? d; if (f === 'chIsoKind') $(f).dataset.want = v; $(f).value = v; KEEP[f] = v; });
      if (id === 'ch-mol') molLoad(); if (id === 'ch-lewis') { LW.check = false; LW.k = 0; } if (id === 'ch-electrons') elPick = 0;
    }
    const go = id => root.querySelector(`.dg-tabs [data-pane="${id}"]`)?.click();
    $('chMolNames').innerHTML = C.LIBRARY.map(x => `<option value="${esc(x.names[0])}">`).join('');
    root.addEventListener('click', e => {
      const at = s => e.target.closest(s); let b;
      if ((b = at('[data-ex]'))) { const [id, i] = b.dataset.ex.split(':'); open(id, EXAMPLES[id][i].slice(1)); draw[id](); }
      else if ((b = at('[data-tool]'))) { E.tool = b.dataset.tool; paintMol(); hint(); }
      else if ((b = at('[data-lb]'))) { LW.orders[b.dataset.lb] = LW.orders[b.dataset.lb] % 3 + 1; drawLewis(); }
      else if ((b = at('[data-la]'))) { LW.pairs[b.dataset.la] = (LW.pairs[b.dataset.la] + 1) % 5; drawLewis(); }
      else if ((b = at('[data-shape]'))) { open('ch-shapes', [b.dataset.shape]); drawShapes(); }
      else if ((b = at('[data-aa]'))) { const f = $('chPepText'), l = f.value.split(/[-,;\s]+/).filter(Boolean); if (b.dataset.aa) l.push(b.dataset.aa); else l.pop(); f.value = KEEP.chPepText = l.join('-'); drawPeptide(); }
      else if ((b = at('[data-pick]'))) { elPick = +b.dataset.pick; drawElectrons(); }
      else if ((b = at('[data-iso]'))) setMol(ISO.shown[b.dataset.iso].m);      // these also have data-goto, which opens the sketchpad
      else if ((b = at('[data-mono]'))) setMol(MONO[b.dataset.mono]);
      else if ((b = at('[data-mol]'))) open('ch-mol', [b.dataset.mol]);
      else if ((b = at('[data-fill]'))) open('ch-isomers', [b.dataset.fill]);
      else if ((b = at('[data-unit]'))) { UNIT = C.clone(E.m); $('chPolUnitText').value = $('chPolMonoText').value = KEEP.chPolUnitText = KEEP.chPolMonoText = ''; }
    });
    root.addEventListener('input', e => {
      const t = e.target; if (!t.id || t.type === 'checkbox') return; KEEP[t.id] = t.value;
      if (t.id === 'chPolUnitText' && t.value) $('chPolMonoText').value = KEEP.chPolMonoText = '';
    });
    $('chMolText').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); molLoad(); } });

    // What was in the sketchpads when they were last open on this page.
    for (const [id, v] of Object.entries(KEEP)) if ($(id)) { if (id === 'chIsoKind') $(id).dataset.want = v; $(id).value = v; }
    if (KEEP.mol) { E.m = KEEP.mol; } else E.m = C.readMolecule('Aspirin');

    return { draw, open: (id, text) => open(id, [text]), actions: { drawMol, molLoad, molUndo, molRedo, molTidy, molFit, molClear, lewPrev, lewNext, lewMode, drawShapes, drawIsomers, drawPeptide, pepOpen, drawComplex, drawCell, drawRate } };
  }

  DIAGRAMS.chemistry = {
    intro: 'Draw or type what the question gives and read the answer off the drawing. The exam buttons load a past question. Everything redraws by itself and works without internet.',
    panes: [['ch-mol', 'Draw a molecule'], ['ch-lewis', 'Lewis & polarity'], ['ch-shapes', 'Shapes (VSEPR)'], ['ch-isomers', 'Isomers'], ['ch-peptide', 'Peptides'], ['ch-polymer', 'Polymers'], ['ch-complex', 'Metal complexes'], ['ch-electrons', 'Electron boxes'], ['ch-cell', 'Unit cells'], ['ch-bond', 'Bond polarity'], ['ch-rate', 'Rate plots']],
    html: HTML, setup,
  };
}
