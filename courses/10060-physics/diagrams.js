// The 10060 Physics Diagram Studio: sketchpads where you draw the situation from an exam question (charges,
// wires, forces, velocities, orbits, B(t) graphs, ...) and the answer is read off the drawing. The tool around it
// (switching between sketchpads, redrawing, colours) is features/diagrams/diagrams.js.
//
// Made from the Visual Diagram Studio of DTU_10060_Physics_Exam_Toolkit.html. The buttons and menus name the
// function they run with data-act="..." (click) and data-change="..." (a menu changes); typing in a field
// redraws the sketchpad by itself. Every function lives inside setup(), so nothing here clashes with the solver.
DIAGRAMS['10060'] = {
  // [id of the pane in html, name on its button]
  panes: [
    ['dg-elec', 'Charges, V and E'],
    ['dg-wires', 'Wires and B-field'],
    ['dg-btraj', 'Particle in a B-field'],
    ['dg-ang', 'Angular momentum'],
    ['dg-torque', 'Torque and moment of inertia'],
    ['dg-fbd', 'Free-body diagram (A–H)'],
    ['dg-kin', 'Δv, x/v/a graphs, 2D collision'],
    ['dg-pulley', 'Pulley, F(t) and a(t)'],
    ['dg-orbit', 'Elliptical orbit'],
    ['dg-induct', 'Lenz: B(t) ↔ I(t)'],
    ['dg-efield', 'Field lines, heat engines'],
    ['dg-mech', 'Mechanics builder'],
    ['dg-graph', 'Graph builder'],
    // Filled in by features/diagrams/figures.js, with the examples and the list in diagrams-figures.js
    ['dg-cycle', 'pV and TS cycles'],
    ['dg-match', 'Which graph fits?'],
    ['dg-throws', 'Compare throws'],
    ['dg-heat', 'Heating curves'],
    ['dg-loops', 'Coils and current loops'],
    ['dg-stack', 'Stacked boxes'],
    ['dg-read', 'How to read a figure'],
  ],

  html: `
<!-- PANE 1: 2D ELECTROSTATICS CHARGE & MULTI-PROBE SKETCHPAD -->
<div class="diag-pane" id="dg-elec">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">2D Electrostatics Charge &amp; Multi-Probe Sketchpad</h2>
      <span class="card-sub">Click canvas to place charges/probes • Auto-deduces <i class="m">E</i>, <i class="m">V</i> ranking, <i class="m">∇V</i>, force &amp; work on <i class="m">±q<sub>0</sub></i> (Dec 2025 Q19, EM W1–W2, Training Q18)</span>
    </div>
    <div class="diag-split">
      <div>
        <canvas id="dgElecCanvas" class="diag-canvas interactive" style="height:370px"></canvas>
        <div style="font-size:13px;color:var(--ink-muted);margin-top:6px">Legend: <span style="color:#dc2626;font-weight:700">+q (red)</span> • <span style="color:#2563eb;font-weight:700">−q (blue)</span> • <span style="color:#1d4ed8;font-weight:700">→ E</span> • <span style="color:#b45309;font-weight:700">⇢ ∇V = −E</span> • <span style="color:#047857;font-weight:700">→ F(q₀)</span>. Snaps to 0.25 grid.</div>
      </div>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Canvas Click Mode</label>
            <select id="dgElecClick">
              <option value="pos" selected>Add +q charge</option>
              <option value="neg">Add −q charge</option>
              <option value="probe">Add Probe ×</option>
              <option value="del">Delete nearest item</option>
            </select>
          </div>
          <div class="field"><label>Charge magnitude <i class="m">|q|</i> <span class="unit">units</span></label><input id="dgElecQ" type="number" step="any" value="1" /></div>
          <div class="field"><label>Size of one q <span class="unit">C (optional)</span></label><input id="dgElecQC" type="number" step="any" placeholder="e.g. 1e-6" /></div>
          <div class="field"><label>Length unit a <span class="unit">m (optional)</span></label><input id="dgElecA" type="number" step="any" placeholder="e.g. 0.1" /></div>
          <div class="field"><label>Test charge <i class="m">q<sub>0</sub></i> sign</label>
            <select id="dgElecTestQ" data-change="drawDgElec">
              <option value="-1" selected>Negative (−q₀, e.g. e⁻)</option>
              <option value="1">Positive (+q₀)</option>
            </select>
          </div>
        </div>
        <div class="field" style="margin-bottom:8px">
          <label>Source charges: <code>q, x, y</code> (one per line)</label>
          <textarea id="dgElecList" rows="4">1, 0, 1
-1, -0.8660254, -0.5
-1, 0.8660254, -0.5</textarea>
        </div>
        <div class="field" style="margin-bottom:8px">
          <label>Probe points ×: <code>Label, x, y</code> (one per line)</label>
          <textarea id="dgElecProbes" rows="2">X, 0, 0</textarea>
        </div>
        <div class="btn-row" style="margin-top:4px">
          <button class="btn btn-primary btn-sm" data-act="drawDgElec">Analyze &amp; Redraw</button>
          <button class="btn btn-sm" data-act="presetDgElec2025Q19">Dec 2025 Q19</button>
          <button class="btn btn-sm" data-act="presetDgElecW2Ex1">EM W2 Ex 1 (A–D)</button>
          <button class="btn btn-sm" data-act="presetDgElecW1Ex1">EM W1 Ex 1</button>
          <button class="btn btn-sm" data-act="presetDgElecW2Ex6">EM W2 Ex 6</button>
          <button class="btn btn-sm" data-act="clearDgElec">Clear</button>
        </div>
        <div class="out-box" id="dgElecOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 2: 2D STRAIGHT WIRES & MAGNETIC FIELD SKETCHPAD -->
<div class="diag-pane" id="dg-wires">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">2D Straight Wires &amp; Magnetic Field Sketchpad</h2>
      <span class="card-sub">In-plane square wires (click wire to flip!) OR perpendicular ⊗/⊙ wires (click grid to place!) • Dec 2025 Q20, EM W4 Ex 3–6</span>
    </div>
    <div class="diag-split">
      <div>
        <canvas id="dgWireCanvas" class="diag-canvas interactive" style="height:370px"></canvas>
        <div style="font-size:13px;color:var(--ink-muted);margin-top:6px">In-plane mode: click near any wire #1–#4 to flip its current arrow! Perp mode: click grid to add ⊗/⊙ wire or move probe ×.</div>
      </div>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Geometry Mode</label>
            <select id="dgWireMode" data-change="toggleDgWireMode drawDgWires">
              <option value="inplane" selected>In-Plane Square (4 Wires)</option>
              <option value="perp">Perpendicular Wires (⊗ / ⊙)</option>
            </select>
          </div>
          <div class="field"><label>Moving Test Charge (opt)</label>
            <select id="dgWireTestV" data-change="drawDgWires">
              <option value="none" selected>None</option>
              <option value="up">q=+1 moving ↑</option>
              <option value="down">q=+1 moving ↓</option>
              <option value="right">q=+1 moving →</option>
              <option value="left">q=+1 moving ←</option>
              <option value="e_up">e⁻ (q=−1) moving ↑</option>
              <option value="e_right">e⁻ (q=−1) moving →</option>
            </select>
          </div>
        </div>
        <div id="dgWireInplaneBox">
          <div class="form-grid">
            <div class="field"><label>#1 Left <span class="unit">A (+Up, −Down)</span></label><input id="dgW1" type="number" step="any" value="7" /></div>
            <div class="field"><label>#2 Right <span class="unit">A (+Up, −Down)</span></label><input id="dgW2" type="number" step="any" value="13" /></div>
            <div class="field"><label>#3 Top <span class="unit">A (+Right, −Left)</span></label><input id="dgW3" type="number" step="any" value="5" /></div>
            <div class="field"><label>#4 Bottom <span class="unit">blank = solve <i class="m">B=0</i></span></label><input id="dgW4" type="number" step="any" placeholder="solve for 0" /></div>
          </div>
        </div>
        <div id="dgWirePerpBox" style="display:none">
          <div class="form-grid" style="margin-bottom:6px">
            <div class="field"><label>Canvas Click Action</label>
              <select id="dgWirePerpClick">
                <option value="in" selected>Add ⊗ Wire (into plane)</option>
                <option value="out">Add ⊙ Wire (out of plane)</option>
                <option value="probe">Move Probe ×</option>
                <option value="del">Delete nearest wire</option>
              </select>
            </div>
            <div class="field"><label>Wire <i class="m">|I|</i> <span class="unit">A</span></label><input id="dgWirePerpI" type="number" step="any" value="1" /></div>
          </div>
          <div class="field" style="margin-bottom:6px">
            <label>Perp wires: <code>I (+⊙ out, −⊗ in), x, y</code></label>
            <textarea id="dgWirePerpList" rows="3">-1, 0, 1
-1, -0.8660254, -0.5
-1, 0.8660254, -0.5</textarea>
          </div>
          <div class="field"><label>Probe × (<code>x, y</code>)</label><input id="dgWireProbe" type="text" value="0, 0" /></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgWires">Compute B &amp; Draw</button>
          <button class="btn btn-sm" data-act="presetDgWire2025Q20">Dec 2025 Q20</button>
          <button class="btn btn-sm" data-act="presetDgWireW4Ex3">EM W4 Ex 3 (3⊗ Tri.)</button>
          <button class="btn btn-sm" data-act="presetDgWireW4Ex4">EM W4 Ex 4 (e⁻ ∥ Wire)</button>
          <button class="btn btn-sm" data-act="presetDgWireW4Ex6">EM W4 Ex 6 (2 Wires)</button>
        </div>
        <div class="out-box" id="dgWireOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 3: CHARGED PARTICLE TRAJECTORY IN 1- OR 2-REGION B-FIELDS -->
<div class="diag-pane" id="dg-btraj">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">Charged Particle Trajectory in 1- or 2-Region B-Fields</h2>
      <span class="card-sub">Draws curved/spiral paths and auto-deduces sign of <i class="m">q</i>, <i class="m">B<sub>1</sub>/B<sub>2</sub></i> directions, <i class="m">|B<sub>1</sub>|</i> vs <i class="m">|B<sub>2</sub>|</i>, <i class="m">dB/dt</i> &amp; rectangular box exit (Dec 2025 Q21–22, Dec 2024 Q21 &amp; Q25, Training Q20)</span>
    </div>
    <div class="diag-split">
      <canvas id="dgBtCanvas" class="diag-canvas" style="height:370px"></canvas>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Entry velocity <i class="m">v</i></label>
            <select id="dgBtV" data-change="drawDgBtraj">
              <option value="up" selected>Up (↑ +y)</option>
              <option value="down">Down (↓ −y)</option>
              <option value="right">Right (→ +x)</option>
              <option value="left">Left (← −x)</option>
            </select>
          </div>
          <div class="field"><label>What is known in Region 1?</label>
            <select id="dgBtKnow" data-change="drawDgBtraj">
              <option value="B1_in" selected>B₁ is INTO plane (⊗)</option>
              <option value="B1_out">B₁ is OUT of plane (⊙)</option>
              <option value="q_pos">Charge is positive (+q)</option>
              <option value="q_neg">Charge is negative (−q / e⁻)</option>
            </select>
          </div>
          <div class="field"><label>Region 1 curvature <span class="unit">particle's own turn</span></label>
            <select id="dgBtC1" data-change="drawDgBtraj">
              <option value="left" selected>Turns LEFT (driver's view, rotates with v)</option>
              <option value="right">Turns RIGHT (driver's view, rotates with v)</option>
              <option value="spiral_in_right">Inward spiral turning RIGHT</option>
              <option value="spiral_in_left">Inward spiral turning LEFT</option>
              <option value="ccw_circle">Full CCW circle (↺)</option>
            </select>
          </div>
          <div class="field"><label>Region 2 curvature (opt) <span class="unit">particle's turn</span></label>
            <select id="dgBtC2" data-change="drawDgBtraj">
              <option value="none">No Region 2 (single B)</option>
              <option value="right" selected>Turns RIGHT</option>
              <option value="left">Turns LEFT</option>
            </select>
          </div>
          <div class="field"><label>Relative radius in Region 2</label>
            <select id="dgBtRad" data-change="drawDgBtraj">
              <option value="r2_lt_r1" selected>Smaller (r₂ &lt; r₁)</option>
              <option value="r2_eq_r1">Equal (r₂ = r₁)</option>
              <option value="r2_gt_r1">Larger (r₂ &gt; r₁)</option>
            </select>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgBtraj">Deduce &amp; Draw</button>
          <button class="btn btn-sm" data-act="presetDgBt2025Q21">Dec 2025 Q21–22</button>
          <button class="btn btn-sm" data-act="presetDgBt2024Q25">Dec 2024 Q25 (Spiral e⁻)</button>
          <button class="btn btn-sm" data-act="presetDgBt2024Q21">Dec 2024 Q21 (CCW e⁻)</button>
          <button class="btn btn-sm" data-act="presetDgBtTrainQ20">Training Q20 (Cl⁻ Box)</button>
        </div>
        <div class="out-box" id="dgBtOut"></div>
        <hr style="border:none;border-top:1px solid var(--border);margin:10px 0" />
        <div style="font-size:13px;font-weight:700;margin-bottom:4px">Optional Rectangular B-Box Exit Calculator (Training 2025 Q20 Cl⁻)</div>
        <div class="form-grid">
          <div class="field"><label>Mass <span class="unit">u (Cl⁻=35.45)</span></label><input id="dgBoxM" type="number" step="any" value="35.45" /></div>
          <div class="field"><label>Speed <i class="m">v</i> <span class="unit">m/s</span></label><input id="dgBoxV" type="number" step="any" value="2.76e4" /></div>
          <div class="field"><label><i class="m">B</i> field <span class="unit">T</span></label><input id="dgBoxB" type="number" step="any" value="1.0" /></div>
          <div class="field"><label>Box <i class="m">W × H</i> <span class="unit">cm</span></label><input id="dgBoxWH" type="text" value="5, 10" /></div>
        </div>
        <div class="btn-row"><button class="btn btn-sm" data-act="calcBBox">Check Exit Side &amp; r</button></div>
        <div class="out-box" id="dgBoxOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 4: 2D ANGULAR MOMENTUM SKETCHPAD -->
<div class="diag-pane" id="dg-ang">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">2D Angular Momentum Visual Sketchpad (All Pairwise Inequalities!)</h2>
      <span class="card-sub">Click once to place particle, click again for velocity tip • Auto-ranks <i class="m">|L|</i> and lists every true <i class="m">L<sub>i</sub> &lt; L<sub>j</sub></i> (Dec 2024 Q10!)</span>
    </div>
    <div class="diag-split">
      <div>
        <canvas id="dgAngCanvas" class="diag-canvas interactive" style="height:370px"></canvas>
        <div id="dgAngHint" style="font-size:13px;color:var(--ink-muted);margin-top:6px">Click grid to place a particle position (snaps to 0.25), then click velocity arrow tip.</div>
      </div>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Click Mode</label>
            <select id="dgAngMode">
              <option value="add" selected>Add Particle (2 clicks: pos → v tip)</option>
              <option value="del">Delete nearest particle</option>
            </select>
          </div>
        </div>
        <div class="field" style="margin-bottom:8px">
          <label>Particles: <code>Label, m, x, y, vx, vy</code></label>
          <textarea id="dgAngList" rows="5">A, 1, -1, 1, 0, 1
B, 1, 1, 1, 2, 0
C, 1, -1, -1, -1.4142, -1.4142
D, 1, 1, -1, 1.4142, 1.4142</textarea>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgAng">Compute L &amp; Inequalities</button>
          <button class="btn btn-sm" data-act="presetDgAng2024Q10">Dec 2024 Q10 (A–D)</button>
          <button class="btn btn-sm" data-act="clearDgAng">Clear</button>
        </div>
        <div class="out-box" id="dgAngOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 5: 2D DISK TORQUE & RIGID-BODY MOI / PENDULUM BUILDER -->
<div class="diag-pane" id="dg-torque">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">2D Disk Torque Builder &amp; Rigid-Body MOI / Physical Pendulum Frame</h2>
      <span class="card-sub">Draws lever arms <i class="m">r<sub>⊥</sub></i>, sums <i class="m">τ<sub>net</sub></i> in units of <i class="m">R· F</i>, compares all 8 Dec 2025 Q9 disks (A–H), or solves May 2017 Q8–9 &amp; June 2026 Q11 frames!</span>
    </div>
    <div class="form-grid" style="margin-bottom:10px;max-width:420px">
      <div class="field"><label>Builder Mode</label>
        <select id="dgTqMode" data-change="toggleDgTqMode drawDgTorque">
          <option value="disk" selected>Circular Disk Forces (τ = r⊥F)</option>
          <option value="moi">2D Point-Mass / Rod Frame (I &amp; Period T)</option>
        </select>
      </div>
    </div>
    <div id="dgTqDiskBox">
      <div class="diag-split">
        <canvas id="dgTqCanvas" class="diag-canvas" style="height:330px"></canvas>
        <div>
          <div class="field" style="margin-bottom:8px">
            <label>Forces on unit circle (R=1): <code>px, py, Fmag, angleDeg</code> (0°=→, 90°=↑, 180°=←, −90°=↓; supports <code>sqrt(2)</code>)</label>
            <textarea id="dgTqForces" rows="4">0, 1, sqrt(2), 45
1, 0, 1, -90</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-act="drawDgTorque">Draw &amp; Sum Torque</button>
            <button class="btn btn-sm" data-act="presetDgTq2025Q9">Dec 2025 Q9 Gallery (A–H)</button>
          </div>
          <div class="out-box" id="dgTqOut"></div>
        </div>
      </div>
      <div id="dgTqGallery" class="mini-gallery"></div>
    </div>
    <div id="dgTqMoiBox" style="display:none">
      <div class="card-sub" style="font-weight:700; color:var(--ink); margin-bottom:6px">2D Point-Mass / Rod Frame — Moment of Inertia I &amp; Physical-Pendulum Period T</div>
      <div class="diag-split">
        <canvas id="dgMoiCanvas" class="diag-canvas" style="height:330px"></canvas>
        <div>
          <div class="field" style="margin-bottom:8px">
            <label>Elements (one per line): <code>mass, m, x, y</code> OR <code>rod, m, x1, y1, x2, y2</code> (lengths in L, mass in m)</label>
            <textarea id="dgMoiList" rows="5">rod, 1, 0, 0, 0, -1
rod, 1, -0.5, -1, 0.5, -1</textarea>
          </div>
          <div class="field" style="max-width:220px;margin-bottom:8px">
            <label>Pivot point (<code>px, py</code>)</label>
            <input id="dgMoiPivot" type="text" value="0, 0" />
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-act="drawDgTorque">Compute I &amp; Period T</button>
            <button class="btn btn-sm" data-act="presetDgMoi2017">May 2017 Q8–9 (Inverted-T)</button>
            <button class="btn btn-sm" data-act="presetDgMoi2026">June 2026 Q11 (4-Mass Cross)</button>
          </div>
          <div class="out-box" id="dgMoiOut"></div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 6: INTERACTIVE FREE-BODY DIAGRAM & COMPASS ROSE (A-H) -->
<div class="diag-pane" id="dg-fbd">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">Interactive Free-Body Diagram (FBD) &amp; Compass Rose Matcher (A–H)</h2>
      <span class="card-sub">Draws the incline/block AND maps every real force onto the DTU exam arrow rose (Dec 2025 Q6, Summer 2024 Q7, Training Q5, June 2025 Q13)</span>
    </div>
    <div class="diag-split">
      <canvas id="dgFbdCanvas" class="diag-canvas" style="height:360px"></canvas>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Surface Geometry</label>
            <select id="dgFbdSurf" data-change="drawDgFbd">
              <option value="slope_dl" selected>Slope down-left ↙ (Dec 2025 Q6)</option>
              <option value="slope_dr">Slope down-right ↘</option>
              <option value="horiz">Horizontal floor</option>
            </select>
          </div>
          <div class="field"><label>Angle <i class="m">θ</i> <span class="unit">deg</span></label><input id="dgFbdAng" type="number" value="22" min="0" max="75" data-change="drawDgFbd" /></div>
          <div class="field"><label>Friction</label>
            <select id="dgFbdRough" data-change="drawDgFbd">
              <option value="rough" selected>Rough (friction present)</option>
              <option value="smooth">Smooth (frictionless)</option>
            </select>
          </div>
          <div class="field"><label>External Force <i class="m">F<sub>ext</sub></i></label>
            <select id="dgFbdExt" data-change="drawDgFbd">
              <option value="left" selected>Horizontal LEFT (←)</option>
              <option value="right">Horizontal RIGHT (→)</option>
              <option value="upslope">Along slope UP</option>
              <option value="downslope">Along slope DOWN</option>
              <option value="none">None (free slide)</option>
            </select>
          </div>
          <div class="field"><label>Current Motion / Velocity</label>
            <select id="dgFbdMot" data-change="drawDgFbd">
              <option value="down" selected>Moving DOWN slope (or Left)</option>
              <option value="up">Moving UP slope (or Right)</option>
              <option value="rest">At rest (tendency down)</option>
              <option value="roll_down">Bowling ball sliding RIGHT (June 2025 Q13)</option>
            </select>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgFbd">Generate FBD &amp; Letters</button>
          <button class="btn btn-sm" data-act="presetDgFbd2025Q6">Dec 2025 Q6</button>
          <button class="btn btn-sm" data-act="presetDgFbd2024Q7">Summer 2024 Q7</button>
          <button class="btn btn-sm" data-act="presetDgFbd2025Jun13">June 2025 Q13</button>
        </div>
        <div class="out-box" id="dgFbdOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 7: KINEMATICS Δv COMPASS, STACKED x/v/a GRAPHS & 2D COLLISION -->
<div class="diag-pane" id="dg-kin">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">Kinematics Δv / Braking Compass, Stacked x(t)/v(t)/a(t) &amp; 2D Collision Drawer</h2>
      <span class="card-sub">Solves Dec 2025 Q3, June 2026 Q5, June 2025 Q6 (Bird), May 2017 Q1, and Summer 2024 Q11 (2D Collision)</span>
    </div>
    <div class="form-grid" style="margin-bottom:10px;max-width:440px">
      <div class="field"><label>Tool Mode</label>
        <select id="dgKinMode" data-change="toggleDgKinMode drawDgKin">
          <option value="dv" selected>Δv = v₂ − v₁ &amp; Curved-Road Braking</option>
          <option value="xva">Stacked x(t), v(t), a(t) Graph Matcher</option>
          <option value="col2d">2D Momentum / Collision Vector Triangle</option>
        </select>
      </div>
    </div>
    <div class="diag-split">
      <canvas id="dgKinCanvas" class="diag-canvas" style="height:370px"></canvas>
      <div>
        <div id="dgKinDvBox">
          <div class="form-grid" style="margin-bottom:8px">
            <div class="field"><label>Sub-type</label>
              <select id="dgDvSub" data-change="drawDgKin">
                <option value="turn" selected>Turn: v₁ → v₂ (Δv = v₂ − v₁)</option>
                <option value="circle">Circular Road (Braking / Speeding)</option>
              </select>
            </div>
            <div class="field"><label><i class="m">v<sub>1</sub></i> Angle <span class="unit">deg (0=→, 90=↑)</span></label><input id="dgDvA1" type="number" value="0" /></div>
            <div class="field"><label><i class="m">v<sub>1</sub></i> Speed</label><input id="dgDvM1" type="number" step="any" value="1" /></div>
            <div class="field"><label><i class="m">v<sub>2</sub></i> Angle (or center dir)</label><input id="dgDvA2" type="number" value="-90" /></div>
            <div class="field"><label><i class="m">v<sub>2</sub></i> Speed (or <i class="m">a<sub>t</sub></i>: −1=brake)</label><input id="dgDvM2" type="number" step="any" value="1" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-act="drawDgKin">Compute &amp; Draw</button>
            <button class="btn btn-sm" data-act="presetDgKin2025Q3">Dec 2025 Q3 (→ to ↓)</button>
            <button class="btn btn-sm" data-act="presetDgKin2026Q5">June 2026 Q5 (Brake Curve)</button>
          </div>
        </div>
        <div id="dgKinXvaBox" style="display:none">
          <div class="field" style="margin-bottom:8px">
            <label>Piecewise <code>v(t)</code> vertices (<code>t, v</code>) OR click preset:</label>
            <textarea id="dgXvaPts" rows="4">0, 0
2, 4
4, 4
6, 0</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-act="drawDgKin">Plot Stacked x, v, a</button>
            <button class="btn btn-sm" data-act="presetDgXvaBird">June 2025 Q6 (Diving Bird)</button>
            <button class="btn btn-sm" data-act="presetDgXvaThrow">Vertical Throw Up</button>
          </div>
        </div>
        <div id="dgKinColBox" style="display:none">
          <div class="form-grid" style="margin-bottom:8px">
            <div class="field"><label><i class="m">m<sub>A</sub> / m<sub>B</sub></i> <span class="unit">kg</span></label><input id="dgColM" type="text" value="1, 1" /></div>
            <div class="field"><label><i class="m">v<sub>A,i</sub></i> (<i class="m">v<sub>x</sub>, v<sub>y</sub></i>)</label><input id="dgColVai" type="text" value="2, 0" /></div>
            <div class="field"><label><i class="m">v<sub>B,i</sub></i> (<i class="m">v<sub>x</sub>, v<sub>y</sub></i>)</label><input id="dgColVbi" type="text" value="0, 2" /></div>
            <div class="field"><label><i class="m">v<sub>A,f</sub></i> (<i class="m">v<sub>x</sub>, v<sub>y</sub></i>)</label><input id="dgColVaf" type="text" value="0.5, 1.5" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-act="drawDgKin">Solve v_B,f &amp; Draw</button>
          </div>
        </div>
        <div class="out-box" id="dgKinOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 8: PULLEY REVERSAL & F(t)=kt STATIC-TO-KINETIC a(t) GRAPH -->
<div class="diag-pane" id="dg-pulley">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">Pulley Friction Reversal &amp; F(t) = k·t Breakaway a(t) Graph Generator</h2>
      <span class="card-sub">Draws physical setup AND exact piecewise <i class="m">a(t)</i> graph (Dec 2024 Q5 Graph D &amp; June 2026 Q7!)</span>
    </div>
    <div class="diag-split">
      <canvas id="dgPulCanvas" class="diag-canvas" style="height:370px"></canvas>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Scenario</label>
            <select id="dgPulMode" data-change="toggleDgPulMode drawDgPulley">
              <option value="table" selected>Table-Pulley Reversal (Dec 2024 Q5)</option>
              <option value="rampF">Box Pulled by F(t) = k·t (June 2026 Q7)</option>
            </select>
          </div>
          <div class="field"><label><i class="m">m<sub>1</sub></i> (on table) <span class="unit">kg</span></label><input id="dgPulM1" type="number" step="any" value="2" /></div>
          <div class="field"><label><i class="m">m<sub>2</sub></i> (hanging) / <i class="m">k</i> (N/s)</label><input id="dgPulM2" type="number" step="any" value="1" /></div>
          <div class="field"><label><i class="m">μ<sub>k</sub></i> (kinetic)</label><input id="dgPulMuk" type="number" step="any" value="0.25" /></div>
          <div class="field"><label><i class="m">μ<sub>s</sub></i> (static)</label><input id="dgPulMus" type="number" step="any" value="0.45" /></div>
        </div>
        <div id="dgPulTableOpts" class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Pulley Side</label>
            <select id="dgPulSide" data-change="drawDgPulley"><option value="left" selected>Left of block</option><option value="right">Right of block</option></select>
          </div>
          <div class="field"><label>+x Positive Axis</label>
            <select id="dgPulAxis" data-change="drawDgPulley"><option value="right" selected>Right (+x →)</option><option value="left">Left (+x ←)</option></select>
          </div>
          <div class="field"><label>Initial Motion</label>
            <select id="dgPulInit" data-change="drawDgPulley"><option value="away" selected>Away from pulley → reverses</option><option value="toward">Toward pulley</option></select>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgPulley">Draw Setup &amp; a(t)</button>
          <button class="btn btn-sm" data-act="presetDgPul2024Q5">Dec 2024 Q5 (Graph D)</button>
          <button class="btn btn-sm" data-act="presetDgPul2026Q7">June 2026 Q7 (F = kt)</button>
        </div>
        <div class="out-box" id="dgPulOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 9: ELLIPTICAL ORBIT FOCUS DEDUCE -->
<div class="diag-pane" id="dg-orbit">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">Elliptical Orbit &amp; Kepler Focus Visual Deduce Tool</h2>
      <span class="card-sub">Tell it where the velocity arrows are LONGEST → immediately highlights the occupied focus (Earth) (Dec 2024 Q9!)</span>
    </div>
    <div class="diag-split">
      <canvas id="dgOrbCanvas" class="diag-canvas" style="height:360px"></canvas>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Ellipse Orientation</label>
            <select id="dgOrbOrient" data-change="drawDgOrbit">
              <option value="horiz" selected>Horizontal major axis</option>
              <option value="vert">Vertical major axis</option>
            </select>
          </div>
          <div class="field"><label>Where are the LONGEST arrows?</label>
            <select id="dgOrbFast" data-change="drawDgOrbit">
              <option value="right" selected>Right side (Focus D)</option>
              <option value="left">Left side (Focus B)</option>
              <option value="top">Top side</option>
              <option value="bottom">Bottom side</option>
            </select>
          </div>
          <div class="field"><label>Eccentricity <i class="m">e</i> <span class="unit">0.2–0.75</span></label><input id="dgOrbE" type="number" step="0.05" min="0.1" max="0.75" value="0.55" data-change="drawDgOrbit" /></div>
          <div class="field"><label>Orbit Sense</label>
            <select id="dgOrbDir" data-change="drawDgOrbit"><option value="ccw" selected>Counter-clockwise (↺)</option><option value="cw">Clockwise (↻)</option></select>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgOrbit">Deduce Earth Location</button>
          <button class="btn btn-sm" data-act="presetDgOrb2024Q9">Dec 2024 Q9 (Focus D)</button>
        </div>
        <div class="out-box" id="dgOrbOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 10: FARADAY & LENZ B(t) <-> I(t) GRAPH DEDUCE -->
<div class="diag-pane" id="dg-induct">
  <div class="card">
    <div class="card-head">
      <h2 class="card-title">Faraday &amp; Lenz B(t) ↔ I_ind(t) Graph Deduce Tool</h2>
      <span class="card-sub">Convert <i class="m">B(t) → I(t)</i> with CW/CCW labels, OR integrate <i class="m">I(t) → B(t)</i> (Dec 2024 Q26, June 2025 Q24, Dec 2025 Q23–24, EM W5 Ex 4)</span>
    </div>
    <div class="diag-split">
      <canvas id="dgIndCanvas" class="diag-canvas" style="height:370px"></canvas>
      <div>
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>Preset / Graph Type</label>
            <select id="dgIndPreset" data-change="drawDgInduct">
              <option value="sin2024" selected>Dec 2024 Q26: Sinusoid B(t) (Out +)</option>
              <option value="pulse2025">June 2025 Q24: Pulse I(t) → Deduce B(t)</option>
              <option value="ramp2025">Dec 2025 Q23–24: Linear Ramp B(t) (Into +)</option>
              <option value="cosW5">EM W5 Ex 4: Mutual Induction I₀cos(ωt)</option>
            </select>
          </div>
          <div class="field"><label>Positive <i class="m">B</i> Convention</label>
            <select id="dgIndSign" data-change="drawDgInduct">
              <option value="out" selected>+B = OUT of plane (⊙)</option>
              <option value="in">+B = INTO plane (⊗)</option>
            </select>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-act="drawDgInduct">Analyze &amp; Plot</button>
          <button class="btn btn-sm" data-act="presetDgInd2024Q26">Dec 2024 Q26</button>
          <button class="btn btn-sm" data-act="presetDgInd2025Jun24">June 2025 Q24</button>
          <button class="btn btn-sm" data-act="presetDgInd2025Q23">Dec 2025 Q23–24</button>
        </div>
        <div class="out-box" id="dgIndOut"></div>
      </div>
    </div>
  </div>
</div>

<!-- PANE 11: E-FIELD LINE DENSITY & THERMO DEVICE SCHEMATIC VALIDATOR -->
<div class="diag-pane" id="dg-efield">
  <div class="grid-2">
    <div class="card">
      <div class="card-head">
        <h2 class="card-title">Electric Field Line Density Deduce (June 2025 Q22)</h2>
        <span class="card-sub">Ranks <i class="m">|E|</i> by line spacing and <i class="m">V</i> along field arrows!</span>
      </div>
      <div class="form-grid" style="margin-bottom:8px">
        <div class="field"><label>Line Spacing Pattern</label>
          <select id="dgEfPat" data-change="drawDgEfield">
            <option value="conv_r" selected>Converging toward Right (denser right)</option>
            <option value="div_r">Diverging toward Right (denser left)</option>
            <option value="uniform">Uniform parallel lines</option>
          </select>
        </div>
        <div class="field"><label>Arrow Direction</label>
          <select id="dgEfDir" data-change="drawDgEfield">
            <option value="right" selected>All point RIGHT (→)</option>
            <option value="left">All point LEFT (←)</option>
          </select>
        </div>
      </div>
      <canvas id="dgEfCanvas" class="diag-canvas" style="height:220px"></canvas>
      <div class="out-box" id="dgEfOut"></div>
    </div>

    <div class="card">
      <div class="card-head">
        <h2 class="card-title">Thermodynamic Device Schematic Validator (June 2025 Q19)</h2>
        <span class="card-sub">Draws energy-flow arrows &amp; checks 1st Law, 2nd Law &amp; Carnot!</span>
      </div>
      <div class="form-grid" style="margin-bottom:8px">
        <div class="field"><label>Device</label>
          <select id="dgThDev" data-change="drawDgThermo">
            <option value="engine" selected>Heat Engine (T_H → W + T_C)</option>
            <option value="fridge">Refrigerator / Heat Pump (T_C + W → T_H)</option>
          </select>
        </div>
        <div class="field"><label><i class="m">T<sub>H</sub></i> <span class="unit">K</span></label><input id="dgThTH" type="number" step="any" value="500" /></div>
        <div class="field"><label><i class="m">T<sub>C</sub></i> <span class="unit">K</span></label><input id="dgThTC" type="number" step="any" value="300" /></div>
        <div class="field"><label><i class="m">|Q<sub>H</sub>|</i> <span class="unit">kJ</span></label><input id="dgThQH" type="number" step="any" value="100" /></div>
        <div class="field"><label><i class="m">|Q<sub>C</sub>|</i> <span class="unit">kJ (blank=auto)</span></label><input id="dgThQC" type="number" step="any" value="80" /></div>
        <div class="field"><label><i class="m">|W|</i> <span class="unit">kJ</span></label><input id="dgThW" type="number" step="any" value="20" /></div>
      </div>
      <div class="btn-row" style="margin-top:0;margin-bottom:8px"><button class="btn btn-primary btn-sm" data-act="drawDgThermo">Validate Schematic</button></div>
      <canvas id="dgThCanvas" class="diag-canvas" style="height:220px"></canvas>
      <div class="out-box" id="dgThOut"></div>
    </div>
  </div>
</div>
<!-- PANE 12: MECHANICS BUILDER (filled by MechanicsBuilder in features/diagrams/mechanics.js) -->
<div class="diag-pane" id="dg-mech"></div>
<!-- PANE 13: GRAPH BUILDER (filled by GraphBuilder in features/diagrams/graph.js) -->
<div class="diag-pane" id="dg-graph"></div>
<!-- PANES 14-20: filled by FigurePads in features/diagrams/figures.js -->
<div class="diag-pane" id="dg-cycle"></div>
<div class="diag-pane" id="dg-match"></div>
<div class="diag-pane" id="dg-throws"></div>
<div class="diag-pane" id="dg-heat"></div>
<div class="diag-pane" id="dg-loops"></div>
<div class="diag-pane" id="dg-stack"></div>
<div class="diag-pane" id="dg-read"></div>
</section>
`,

  // The example buttons of the Graph builder (features/diagrams/graph.js; the scene is described in graph-engine.js).
  // expect: [quantity, place, value] or [quantity, from, to, change], in SI units, checked by `npm run check`.
  graphs: [
    { name: 'Braking car, a(t) → v(0)', expect: ['v', 0, 9], scene: {
      y: { q: 'a', unit: 'm/s²', min: '-3', max: '0', step: '0.5' }, x: { q: 't', unit: 's', min: '0', max: '10', step: '2' }, ux: '', uy: '',
      pts: [[0, 0], [2, 0], [5, -3], [8, 0], [10, 0]], known: [{ q: 'v', at: '8', v: '0', u: '' }], par: {}, units: {}, t: '0', t1: '' } },
    { name: 'v(t) → distance and acceleration', expect: ['x', 0, 10, 28], scene: {
      y: { q: 'v', unit: 'm/s', min: '0', max: '5', step: '1' }, x: { q: 't', unit: 's', min: '0', max: '10', step: '1' }, ux: '', uy: '0.1',
      pts: [[0, 0], [2, 4], [6, 4], [10, 0]], known: [{ q: 'x', at: '0', v: '0', u: '' }], par: {}, units: {}, t: '10', t1: '' } },
    { name: 'F(t) → impulse and speed', expect: ['v', 0.004, 12.5], scene: {
      y: { q: 'F', unit: 'N', min: '0', max: '1000', step: '200' }, x: { q: 't', unit: 'ms', min: '0', max: '4', step: '1' }, ux: '', uy: '',
      pts: [[0, 0], [1, 800], [2, 800], [4, 0]], known: [{ q: 'v', at: '0', v: '0', u: '' }], par: { m: { v: '160 g', u: '' } }, units: {}, t: '4', t1: '' } },
    { name: 'P(t) → work', expect: ['W', 0, 60, 90000], scene: {
      y: { q: 'P', unit: 'kW', min: '0', max: '2', step: '0.5' }, x: { q: 't', unit: 's', min: '0', max: '60', step: '10' }, ux: '', uy: '',
      pts: [[0, 0], [20, 2], [40, 2], [60, 1]], known: [], par: {}, units: { W: 'kJ' }, t: '60', t1: '' } },
    { name: 'p(V) → work done by a gas', expect: ['W', 0.001, 0.003, 300], scene: {
      y: { q: 'pr', unit: 'kPa', min: '0', max: '250', step: '50' }, x: { q: 'vol', unit: 'L', min: '0', max: '4', step: '1' }, ux: '', uy: '',
      pts: [[1, 200], [3, 100]], known: [], par: {}, units: {}, t: '3', t1: '' } },
  ],

  // The example buttons of the Mechanics builder (features/diagrams/mechanics.js). expect: the answer, checked by
  // `npm run check` (a number, or text that the formula must be).
  mechanics: [
    { name: 'Cylinder on a slope + weight (Q11)', expect: 0.6267, scene: { mode: 'ropes', state: 'moves', sense: 'auto', ref: 'o4', find: 'v',
      vals: { m: { v: '1.00', u: '' }, 'θ': { v: '30', u: '' }, r: { v: '8 cm', u: '' }, d: { v: '10 cm', u: '' } },
      objs: [
        { id: 'o1', t: 'surf', name: 'Slope 1', x: 90, y: 330, len: 330, inc: true, th: 'θ', deg: 30, up: 'r', mu: '' },
        { id: 'o2', t: 'round', name: 'Cylinder', shape: 'cyl', m: 'm', r: 'r', I: '', roll: true, on: 'o1', u: 165, x: 200, y: 200, F: '', Fdir: '+', Fang: '' },
        { id: 'o3', t: 'pulley', name: 'Pulley 1', fixed: true, shape: 'none', m: '', r: '', r2: '', I: '', on: null, u: 0, x: 400, y: 150, stick: { s: 'o1', e: 1, a: 26, n: 8 } },
        { id: 'o4', t: 'block', name: 'Weight', m: 'm', on: null, u: 0, x: 420, y: 300, F: '', Fdir: '+', Fang: '' },
        { id: 'o5', t: 'rope', name: 'Rope 1', T: 'T', pts: [{ o: 'o2', at: 'c' }, { o: 'o3', at: 'c' }, { o: 'o4', at: 'c' }] },
      ] } },
    { name: 'Two boxes + hanging weight (Q9)', expect: 0.1, scene: { mode: 'ropes', state: 'const', sense: 'auto', ref: 'o7', find: 'μ',
      vals: { M: { v: '10', u: '' }, m: { v: '2.0', u: '' } },
      objs: [
        { id: 'o1', t: 'surf', name: 'Surface 1', x: 60, y: 150, len: 200, inc: false, th: '', up: 'r', mu: 'μ' },
        { id: 'o2', t: 'surf', name: 'Surface 2', x: 380, y: 150, len: 200, inc: false, th: '', up: 'r', mu: 'μ' },
        { id: 'o3', t: 'block', name: 'Left box', m: 'M', on: 'o1', u: 90, x: 0, y: 0, F: '', Fdir: '+', Fang: '' },
        { id: 'o4', t: 'block', name: 'Right box', m: 'M', on: 'o2', u: 110, x: 0, y: 0, F: '', Fdir: '+', Fang: '' },
        { id: 'o5', t: 'pulley', name: 'Left pulley', fixed: true, shape: 'none', m: '', r: '', r2: '', I: '', on: null, u: 0, x: 288, y: 142, stick: { s: 'o1', e: 1, a: 28, n: 8 } },
        { id: 'o6', t: 'pulley', name: 'Right pulley', fixed: true, shape: 'none', m: '', r: '', r2: '', I: '', on: null, u: 0, x: 352, y: 142, stick: { s: 'o2', e: 0, a: -28, n: 8 } },
        { id: 'o8', t: 'pulley', name: 'Moving pulley', fixed: false, shape: 'none', m: '', r: '', r2: '', I: '', on: null, u: 0, x: 320, y: 230 },
        { id: 'o7', t: 'block', name: 'Weight', m: 'm', on: null, u: 0, x: 320, y: 310, F: '', Fdir: '+', Fang: '' },
        { id: 'o9', t: 'rope', name: 'Rope 1', T: 'T1', pts: [{ o: 'o3', at: 'c' }, { o: 'o5', at: 'c' }, { o: 'o8', at: 'c' }, { o: 'o6', at: 'c' }, { o: 'o4', at: 'c' }] },
        { id: 'o10', t: 'rope', name: 'Rope 2', T: 'T2', pts: [{ o: 'o8', at: 'c' }, { o: 'o7', at: 'c' }] },
      ] } },
    { name: 'Disc dropped on a spinning disc (Q12)', expect: '2·I1/3', scene: { mode: 'spin', find: 'I2', after: 'ω2', vals: { 'ω2': { v: '3/5 ω1', u: '' } },
      parts: [
        { id: 'o1', name: 'Disc 1', shape: 'custom', m: '', r: '', r2: '', I: 'I1', I2: '', w: 'ω1', v: '', by: 'w' },
        { id: 'o2', name: 'Disc 2', shape: 'custom', m: '', r: '', r2: '', I: 'I2', I2: '', w: '', v: '', by: 'w' },
      ] } },
    { name: 'Two weights over a heavy pulley', expect: 1.785, scene: { mode: 'ropes', state: 'moves', sense: 'auto', ref: 'o3', find: 'a',
      vals: { m1: { v: '2.0', u: '0.1' }, m2: { v: '3.0', u: '0.1' }, M: { v: '1.0', u: '' }, R: { v: '10 cm', u: '' } },
      objs: [
        { id: 'o1', t: 'pulley', name: 'Pulley', fixed: true, shape: 'cyl', m: 'M', r: 'R', r2: '', I: '', on: null, u: 0, x: 320, y: 90 },
        { id: 'o2', t: 'block', name: 'Weight 1', m: 'm1', on: null, u: 0, x: 280, y: 300, F: '', Fdir: '+', Fang: '' },
        { id: 'o3', t: 'block', name: 'Weight 2', m: 'm2', on: null, u: 0, x: 360, y: 220, F: '', Fdir: '+', Fang: '' },
        { id: 'o4', t: 'rope', name: 'Rope 1', T: 'T', pts: [{ o: 'o2', at: 'c' }, { o: 'o1', at: 'c' }, { o: 'o3', at: 'c' }] },
      ] } },
    { name: 'Friction from distance and time', expect: 0.3683, scene: { mode: 'ropes', state: 'moves', sense: 'auto', ref: 'o2', find: 'μ',
      vals: { 'θ': { v: '30', u: '0.5' }, d: { v: '2.00', u: '0.02' }, t: { v: '1.50', u: '0.05' } },
      objs: [
        { id: 'o1', t: 'surf', name: 'Slope 1', x: 90, y: 340, len: 460, inc: true, th: 'θ', deg: 30, up: 'r', mu: 'μ' },
        { id: 'o2', t: 'block', name: 'Block', m: 'm', on: 'o1', u: 330, x: 0, y: 0, F: '', Fdir: '+', Fang: '' },
      ] } },
    { name: 'Charge on a string in an electric field (Q20)', expect: '3·q·E', scene: { mode: 'ropes', state: 'moves', view: 'top', sense: 'auto', ref: 'o2', find: 'T', vals: {},
      objs: [
        { id: 'o1', t: 'fix', name: 'O', x: 390, y: 270 },
        { id: 'o2', t: 'block', name: 'Block', m: 'm', q: 'q', on: null, u: 0, x: 220, y: 270, F: '', Fdir: '+', Fang: '' },
        { id: 'o3', t: 'rope', name: 'String', T: 'T', l: 'l', len: 170, from: 'right', a0: '180', g0: 180, a1: '90', g1: 90, pts: [{ o: 'o1', at: 'c' }, { o: 'o2', at: 'c' }] },
        { id: 'o4', t: 'field', name: 'Field', E: 'E', ang: '90', x: 500, y: 200 },
      ] } },
    { name: 'Charged ball hanging in a field', expect: 22.163, scene: { mode: 'ropes', state: 'verge', view: 'side', sense: 'auto', ref: 'o2', find: 'θ',
      vals: { m: { v: '5.0 g', u: '' }, q: { v: '1.0 µC', u: '' }, E: { v: '20 kN/C', u: '' } },
      objs: [
        { id: 'o1', t: 'fix', name: 'Ceiling', x: 280, y: 60 },
        { id: 'o2', t: 'round', name: 'Ball', shape: 'ball', m: 'm', q: 'q', r: '', I: '', roll: true, on: null, u: 0, x: 340, y: 240, F: '', Fdir: '+', Fang: '' },
        { id: 'o3', t: 'rope', name: 'String', T: 'T', l: 'l', len: 185, from: 'down', a0: 'θ', g0: 22, a1: '0', g1: 0, pts: [{ o: 'o1', at: 'c' }, { o: 'o2', at: 'c' }] },
        { id: 'o4', t: 'field', name: 'Field', E: 'E', ang: '0', x: 480, y: 110 },
      ] } },
  ],

  // root: the element the panes are in. kit.colors() gives the canvas colours of the current light/dark mode.
  // Returns draw (pane id → function that redraws it) and actions (the functions the buttons and menus name).
  setup(root, kit) {
    const $ = id => root.querySelector('#' + id);
    const num = id => { const s = ($(id)?.value ?? '').trim(); return s === '' ? NaN : Number(s); };
    const isNum = x => typeof x === 'number' && Number.isFinite(x);
    const PHYS = { g: 9.82, e: 1.602176634e-19, u: 1.66053906660e-27 };
    const getCanvasColors = kit.colors;
    function fmt(x, sig = 5) {
      if (!Number.isFinite(x)) return '—';
      if (x === 0) return '0';
      const ax = Math.abs(x);
      if (ax >= 1e5 || ax < 1e-3) return x.toExponential(sig - 1);
      return Number(x.toPrecision(sig)).toString();
    }
    const resGrid = items => '<div class="res-grid">' + items.map(([label, val, hi]) =>
      `<div class="res-item${hi ? ' hi' : ''}"><div class="res-label">${label}</div><div class="res-val mono">${val}</div></div>`).join('') + '</div>';
    function setOut(id, html, cls = '') { const el = $(id); el.className = 'out-box' + (cls ? ' ' + cls : ''); el.innerHTML = html; }
    // Numbers in the torque list may be written as maths: 0.5*sqrt(2), cos(30*pi/180), 2^2, ...
    function evalMath(expr) {
      const scope = { pi: Math.PI, PI: Math.PI, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs,
        sind: x => Math.sin(x * Math.PI / 180), cosd: x => Math.cos(x * Math.PI / 180), tand: x => Math.tan(x * Math.PI / 180), g: PHYS.g };
      const clean = String(expr).replace(/\^/g, '**').replace(/π/g, 'pi');
      const words = clean.replace(/(\d*\.)?\d+(e[+-]?\d+)?/gi, ' ').match(/[A-Za-z_]\w*/g) || [];
      if (!/^[\w\s.+\-*/(),]*$/.test(clean) || words.some(w => !(w in scope))) throw new Error(`Can't read "${expr}"`);
      return new Function(...Object.keys(scope), `"use strict"; return (${clean});`)(...Object.values(scope));
    }

    function prepCanvas(canvasId, fallbackW = 540, fallbackH = 340) {
      const c = $(canvasId);
      if (!c) return null;
      const dpr = window.devicePixelRatio || 1;
      const w = c.clientWidth || fallbackW;
      const h = c.clientHeight || fallbackH;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const col = getCanvasColors();
      ctx.fillStyle = col.bg;
      ctx.fillRect(0, 0, w, h);
      return { c, ctx, w, h, col };
    }

    function drawVecArrow(ctx, x1, y1, x2, y2, color, width = 2.4, dashed = false, head = 9) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 2) return;
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function drawFieldSymbol(ctx, x, y, type, color, r = 9) {
      ctx.save();
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      if (type === 'in') {
        const d = r * 0.56;
        ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d);
        ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function compassLabel(vx, vy) {
      const m = Math.hypot(vx, vy);
      if (m < 1e-3) return 'ZERO (0)';
      let deg = Math.atan2(vy, vx) * 180 / Math.PI;
      if (deg < 0) deg += 360;
      const dirs = [
        [0, 'Right (→, 0°)'], [45, 'Up-Right (↗, 45°)'], [90, 'Up (↑, 90°)'],
        [135, 'Up-Left (↖, 135°)'], [180, 'Left (←, 180°)'], [225, 'Down-Left (↙, 225°)'],
        [270, 'Down (↓, 270°)'], [315, 'Down-Right (↘, 315°)'], [360, 'Right (→, 0°)']
      ];
      let best = dirs[0];
      for (const d of dirs) if (Math.abs(deg - d[0]) < Math.abs(deg - best[0])) best = d;
      return Math.abs(deg - best[0]) < 12 ? best[1] : `${fmt(deg, 3)}°`;
    }

    function drawGrid2D(ctx, w, h, lim, col) {
      const side = Math.min(w - 56, h - 46);
      const scale = side / (2 * lim);
      const cx = w / 2, cy = h / 2;
      const sx = x => cx + x * scale;
      const sy = y => cy - y * scale;
      ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
      ctx.fillStyle = col.axis; ctx.font = '10.5px ui-monospace, Menlo, monospace';
      const step = lim <= 2.2 ? 0.5 : 1;
      for (let v = -lim; v <= lim + 1e-9; v += step) {
        const px = sx(v), py = sy(v);
        ctx.beginPath(); ctx.moveTo(px, sy(lim)); ctx.lineTo(px, sy(-lim)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx(-lim), py); ctx.lineTo(sx(lim), py); ctx.stroke();
        if (Math.abs(v - Math.round(v)) < 1e-6 || (lim <= 2 && Math.abs(v * 2 - Math.round(v * 2)) < 1e-6)) {
          ctx.textAlign = 'center'; ctx.fillText(fmt(v, 2), px, sy(-lim) + 14);
          if (Math.abs(v) > 1e-6) { ctx.textAlign = 'right'; ctx.fillText(fmt(v, 2), sx(-lim) - 5, py + 4); }
        }
      }
      ctx.strokeStyle = col.axis; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(sx(-lim), cy); ctx.lineTo(sx(lim), cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, sy(lim)); ctx.lineTo(cx, sy(-lim)); ctx.stroke();
      return { sx, sy, cx, cy, scale, lim, invX: px => (px - cx) / scale, invY: py => (cy - py) / scale };
    }


    // ---------- 1. 2D ELECTROSTATICS CHARGE & MULTI-PROBE SKETCHPAD ----------
    function parseDgElec() {
      const charges = $('dgElecList').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const p = l.split(/[,\s]+/).filter(Boolean).map(Number);
        return p.length >= 3 && p.every(isNum) ? { q: p[0], x: p[1], y: p[2] } : null;
      }).filter(Boolean);
      const probes = $('dgElecProbes').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const p = l.split(/[,\s]+/).filter(Boolean);
        return p.length >= 3 && isNum(+p[1]) && isNum(+p[2]) ? { lbl: p[0], x: +p[1], y: +p[2] } : null;
      }).filter(Boolean);
      return { charges, probes };
    }

    function drawDgElec() {
      const pc = prepCanvas('dgElecCanvas', 540, 370);
      if (!pc) return;
      const { c, ctx, w, h, col } = pc;
      const { charges, probes } = parseDgElec();
      const q0 = parseFloat($('dgElecTestQ').value || '-1');
      const maxC = Math.max(1.5, ...charges.flatMap(ch => [Math.abs(ch.x), Math.abs(ch.y)]), ...probes.flatMap(p => [Math.abs(p.x), Math.abs(p.y)]));
      const lim = Math.ceil((maxC + 0.35) * 2) / 2;
      const xf = drawGrid2D(ctx, w, h, lim, col);
      c._xform = xf;

      const probeResults = probes.map(pr => {
        let Ex = 0, Ey = 0, V = 0;
        for (const ch of charges) {
          const dx = pr.x - ch.x, dy = pr.y - ch.y;
          const r = Math.hypot(dx, dy);
          if (r < 1e-6) continue;
          const f = ch.q / (r * r * r);
          Ex += f * dx; Ey += f * dy;
          V += ch.q / r;
        }
        if (Math.abs(Ex) < 1e-5) Ex = 0; if (Math.abs(Ey) < 1e-5) Ey = 0;
        const Emag = Math.hypot(Ex, Ey);
        return { ...pr, Ex, Ey, Emag, V, Fx: q0 * Ex, Fy: q0 * Ey };
      });

      charges.forEach(ch => {
        const px = xf.sx(ch.x), py = xf.sy(ch.y);
        ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2);
        ctx.fillStyle = ch.q >= 0 ? '#dc2626' : '#2563eb';
        ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'center';
        const lbl = (ch.q >= 0 ? '+' : '−') + (Math.abs(ch.q) === 1 ? 'q' : fmt(Math.abs(ch.q), 2));
        ctx.fillText(lbl, px, py + 4);
      });

      probeResults.forEach(pr => {
        const px = xf.sx(pr.x), py = xf.sy(pr.y);
        ctx.strokeStyle = col.ink; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6);
        ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke();
        ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(pr.lbl, px + 8, py - 8);
        if (pr.Emag > 1e-5) {
          const u = 46 / pr.Emag;
          drawVecArrow(ctx, px, py, px + pr.Ex * u, py - pr.Ey * u, col.accent, 2.7, false, 9);
          drawVecArrow(ctx, px, py, px - pr.Ex * u * 0.78, py + pr.Ey * u * 0.78, col.warn, 2.0, true, 7);
          const fLen = 38, fAng = Math.atan2(-pr.Fy, pr.Fx);
          drawVecArrow(ctx, px, py, px + fLen * Math.cos(fAng), py + fLen * Math.sin(fAng), col.ok, 2.3, false, 8);
        }
      });

      // Potential energy of the system of source charges: U = Σ k·qᵢ·qⱼ / rᵢⱼ over every pair (in kq²/a).
      // It is the work needed to bring the charges in from infinity; −U is the work to pull them all apart again.
      let uHtml = '';
      if (charges.length >= 2) {
        const pairs = [];
        for (let i = 0; i < charges.length; i++) for (let j = i + 1; j < charges.length; j++) {
          const r = Math.hypot(charges[i].x - charges[j].x, charges[i].y - charges[j].y);
          pairs.push({ i, j, r, U: r > 1e-9 ? charges[i].q * charges[j].q / r : NaN });
        }
        const U = pairs.reduce((s, p) => s + p.U, 0);
        const qC = num('dgElecQC'), aM = num('dgElecA');
        const UJ = isNum(qC) && isNum(aM) && aM > 0 ? U * 8.9875517923e9 * qC * qC / aM : NaN;
        const sign = !isNum(U) ? 'Two charges are on the same spot' : Math.abs(U) < 1e-9 ? 'Zero: no net work to assemble or separate them'
          : U > 0 ? 'Positive: you must do work to push them together, and they fly apart if let go'
          : 'Negative: the system is bound, you must do work to pull the charges apart';
        const rowsU = pairs.map(p => `<tr><td>q${p.i + 1}·q${p.j + 1}</td><td>${fmt(charges[p.i].q, 4)} · ${fmt(charges[p.j].q, 4)}</td><td>${fmt(p.r, 4)}</td><td><strong>${fmt(p.U, 4)}</strong></td></tr>`).join('');
        uHtml = `<div class="callout ok" style="margin:0 0 8px;padding:7px 10px"><strong>Potential energy of the system:</strong> <code>U = Σ k·qᵢ·qⱼ/rᵢⱼ = ${fmt(U, 5)} kq²/a</code>${isNum(UJ) ? ` = <code>${fmt(UJ, 4)} J</code>` : ''}<br>${sign}. Work to assemble from ∞: W = U; work to separate to ∞: W = −U.
          <details style="margin-top:4px"><summary>${pairs.length} pair${pairs.length > 1 ? 's' : ''} (q numbered by line in the list)</summary><div class="tbl-wrap"><table class="data-tbl"><thead><tr><th>Pair</th><th>qᵢ·qⱼ (q²)</th><th>rᵢⱼ (a)</th><th>k·qᵢqⱼ/rᵢⱼ (kq²/a)</th></tr></thead><tbody>${rowsU}</tbody></table></div></details></div>`;
      }

      if (!charges.length || !probeResults.length) {
        if (uHtml) setOut('dgElecOut', uHtml + '<div>Add a probe point × to get V, E and the force there.</div>', 'ok');
        else setOut('dgElecOut', 'Place at least 1 source charge and 1 probe point ×.', 'warn');
        return;
      }

      let rows = '';
      probeResults.forEach(pr => {
        const eDir = compassLabel(pr.Ex, pr.Ey);
        const gvDir = compassLabel(-pr.Ex, -pr.Ey);
        const vSgn = Math.abs(pr.V) < 1e-5 ? '0' : pr.V > 0 ? '> 0 (+)' : '< 0 (−)';
        const fNegDir = compassLabel(-pr.Ex, -pr.Ey);
        const wNeg = Math.abs(pr.V) < 1e-5 ? 'W=0' : (-pr.V > 0 ? 'W>0' : 'W<0');
        const wPos = Math.abs(pr.V) < 1e-5 ? 'W=0' : (pr.V > 0 ? 'W>0' : 'W<0');
        rows += `<tr class="mono">
          <td><strong>${pr.lbl}</strong></td>
          <td>${fmt(pr.V, 4)} <span class="badge-dir ${pr.V > 1e-5 ? 'ok' : pr.V < -1e-5 ? 'err' : ''}">${vSgn}</span></td>
          <td style="font-family:inherit;font-size:13px"><strong>${eDir}</strong><br><span style="color:var(--ink-muted)">|E|=${fmt(pr.Emag, 3)}</span></td>
          <td style="font-family:inherit;font-size:13px"><strong>${gvDir}</strong></td>
          <td style="font-family:inherit;font-size:13px">−q₀: <strong>${fNegDir}</strong>, ${wNeg}<br>+q₀: <strong>${eDir}</strong>, ${wPos}</td>
        </tr>`;
      });

      let rankHtml = '';
      if (probeResults.length >= 2) {
        const sorted = [...probeResults].sort((a, b) => b.V - a.V);
        const parts = [];
        for (let i = 0; i < sorted.length; i++) {
          if (i > 0) parts.push(Math.abs(sorted[i - 1].V - sorted[i].V) < 1e-4 ? ' = ' : ' > ');
          parts.push(`V_${sorted[i].lbl}`);
        }
        rankHtml = `<div class="callout ok" style="margin:6px 0 8px;padding:7px 10px;font-size:14px"><strong>Potential Ranking:</strong> <code style="font-size:13px">${parts.join('')}</code></div>`;
      }
      const q0Note = q0 < 0
        ? `At ${probeResults[0].lbl}: <strong>∇U = −F(−q₀) = ${compassLabel(probeResults[0].Ex, probeResults[0].Ey)}</strong>.`
        : `At ${probeResults[0].lbl}: <strong>∇U = −F(+q₀) = ${compassLabel(-probeResults[0].Ex, -probeResults[0].Ey)}</strong>.`;
      setOut('dgElecOut', `${uHtml}${rankHtml}<div class="tbl-wrap"><table class="data-tbl"><thead><tr><th>Probe</th><th>V (kq/a)</th><th>E-field</th><th>∇V (= −E)</th><th>Force &amp; W_ext</th></tr></thead><tbody>${rows}</tbody></table></div><div style="font-size:13px;color:var(--ink-2);margin-top:6px">${q0Note} (Zero potential at ∞.)</div>`, 'ok');
    }
    function presetDgElec2025Q19() {
      $('dgElecList').value = '1, 0, 1\n-1, -0.8660254, -0.5\n-1, 0.8660254, -0.5';
      $('dgElecProbes').value = 'X, 0, 0';
      $('dgElecTestQ').value = '-1';
      drawDgElec();
    }
    function presetDgElecW2Ex1() {
      $('dgElecList').value = '1, -1, 1\n1, 1, 1\n-1, -1, -1\n-1, 1, -1';
      $('dgElecProbes').value = 'A, -1, 0\nB, 0, 1\nC, 0, 0\nD, 0, -1';
      drawDgElec();
    }
    function presetDgElecW1Ex1() {
      $('dgElecList').value = '1, -1, 1\n-1, 1, 1\n-1, -1, -1\n1, 1, -1';
      $('dgElecProbes').value = 'X, 1, 0';
      drawDgElec();
    }
    function presetDgElecW2Ex6() {
      $('dgElecList').value = '-4, 0, 0\n0.5, 1, 0\n2, 0.5, 0.866';
      $('dgElecProbes').value = 'V1, 0.5, 0\nV2, 0.75, 0.433\nV3, 0.25, 0.433';
      drawDgElec();
    }
    function clearDgElec() { $('dgElecList').value = ''; $('dgElecProbes').value = 'X, 0, 0'; drawDgElec(); }

    // ---------- 2. 2D STRAIGHT WIRES & MAGNETIC FIELD SKETCHPAD ----------
    function toggleDgWireMode() {
      const m = $('dgWireMode').value;
      $('dgWireInplaneBox').style.display = m === 'inplane' ? 'block' : 'none';
      $('dgWirePerpBox').style.display = m === 'perp' ? 'block' : 'none';
    }
    function drawDgWires() {
      const pc = prepCanvas('dgWireCanvas', 540, 370);
      if (!pc) return;
      const { c, ctx, w, h, col } = pc;
      const mode = $('dgWireMode').value;
      const tv = $('dgWireTestV').value;

      const evalLorentz = (Bz) => {
        if (tv === 'none') return null;
        const isE = tv.startsWith('e_');
        const q = isE ? -1 : 1;
        const d = tv.replace('e_', '');
        const vMap = { up: [0, 1], down: [0, -1], right: [1, 0], left: [-1, 0] };
        const [vx, vy] = vMap[d];
        return { q, vx, vy, Fx: q * vy * Bz, Fy: -q * vx * Bz };
      };

      if (mode === 'inplane') {
        const I1 = num('dgW1') || 0, I2 = num('dgW2') || 0, I3 = num('dgW3') || 0;
        const I4raw = num('dgW4');
        const I4 = isNum(I4raw) ? I4raw : (I1 - I2 + I3);
        const solvedForZero = !isNum(I4raw);
        const Bz = -I1 + I2 - I3 + I4;

        const sq = Math.min(w, h) * 0.44;
        const cx = w / 2, cy = h / 2, half = sq / 2, ext = 52;
        c._wireHit = { cx, cy, half };

        ctx.strokeStyle = col.ink; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx - half, cy - half - ext); ctx.lineTo(cx - half, cy + half + ext);
        ctx.moveTo(cx + half, cy - half - ext); ctx.lineTo(cx + half, cy + half + ext);
        ctx.moveTo(cx - half - ext, cy - half); ctx.lineTo(cx + half + ext, cy - half);
        ctx.moveTo(cx - half - ext, cy + half); ctx.lineTo(cx + half + ext, cy + half);
        ctx.stroke();

        const drawCur = (x1, y1, x2, y2, val, cHex) => {
          if (Math.abs(val) < 1e-9) return;
          if (val > 0) drawVecArrow(ctx, x1, y1, x2, y2, cHex, 3.0, false, 9);
          else drawVecArrow(ctx, x2, y2, x1, y1, cHex, 3.0, false, 9);
        };
        drawCur(cx - half - 18, cy + 28, cx - half - 18, cy - 28, I1, col.accent);
        drawCur(cx + half + 18, cy + 28, cx + half + 18, cy - 28, I2, col.accent);
        drawCur(cx - 28, cy - half - 18, cx + 28, cy - half - 18, I3, col.accent);
        drawCur(cx - 28, cy + half + 18, cx + 28, cy + half + 18, I4, solvedForZero ? col.ok : col.accent);

        ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'right'; ctx.fillText(`#1: ${fmt(Math.abs(I1), 3)} A ${I1 >= 0 ? '↑' : '↓'}`, cx - half - 26, cy + 4);
        ctx.textAlign = 'left'; ctx.fillText(`#2: ${fmt(Math.abs(I2), 3)} A ${I2 >= 0 ? '↑' : '↓'}`, cx + half + 26, cy + 4);
        ctx.textAlign = 'center';
        ctx.fillText(`#3: ${fmt(Math.abs(I3), 3)} A ${I3 >= 0 ? '→' : '←'}`, cx, cy - half - 28);
        ctx.fillStyle = solvedForZero ? col.ok : col.ink;
        ctx.fillText(`#4: ${fmt(Math.abs(I4), 3)} A ${I4 >= 0 ? '→' : '←'}${solvedForZero ? ' (solved!)' : ''}`, cx, cy + half + 36);

        ctx.strokeStyle = col.ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 5, cy - 5); ctx.lineTo(cx + 5, cy + 5); ctx.moveTo(cx + 5, cy - 5); ctx.lineTo(cx - 5, cy + 5); ctx.stroke();
        if (Math.abs(Bz) > 1e-9) drawFieldSymbol(ctx, cx, cy - 28, Bz > 0 ? 'out' : 'in', col.warn, 10);
        const Lf = evalLorentz(Bz);
        if (Lf && Math.hypot(Lf.Fx, Lf.Fy) > 1e-9) {
          drawVecArrow(ctx, cx, cy, cx + 42 * Math.sign(Lf.Fx), cy - 42 * Math.sign(Lf.Fy), col.ok, 2.8, false, 9);
        }

        const zLbl = x => Math.abs(x) < 1e-9 ? '0' : `${fmt(Math.abs(x), 3)} ${x > 0 ? '⊙ OUT' : '⊗ INTO'}`;
        const i4Dir = Math.abs(I4) < 1e-9 ? '0 A' : `${fmt(Math.abs(I4), 4)} A directed ${I4 > 0 ? 'RIGHT (→)' : 'LEFT (←)'}`;
        setOut('dgWireOut', resGrid([
          ['Contributions at Center ×', `#1: ${zLbl(-I1)} | #2: ${zLbl(I2)} | #3: ${zLbl(-I3)}`],
          [solvedForZero ? 'Solved Wire #4 for B = 0' : 'Net B at Center ×', solvedForZero ? i4Dir : zLbl(Bz), true],
          ...(Lf ? [['Force on Moving Charge', compassLabel(Lf.Fx, Lf.Fy), true]] : [])
        ]), 'ok');
        return;
      }

      const wires = $('dgWirePerpList').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const p = l.split(/[,\s]+/).filter(Boolean).map(Number);
        return p.length >= 3 && p.every(isNum) ? { I: p[0], x: p[1], y: p[2] } : null;
      }).filter(Boolean);
      const prArr = $('dgWireProbe').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const pr = prArr.length >= 2 && prArr.every(isNum) ? { x: prArr[0], y: prArr[1] } : { x: 0, y: 0 };
      const maxC = Math.max(1.5, Math.abs(pr.x), Math.abs(pr.y), ...wires.flatMap(w2 => [Math.abs(w2.x), Math.abs(w2.y)]));
      const lim = Math.ceil((maxC + 0.35) * 2) / 2;
      const xf = drawGrid2D(ctx, w, h, lim, col);
      c._xform = xf;

      let Bx = 0, By = 0;
      wires.forEach(wr => {
        const dx = pr.x - wr.x, dy = pr.y - wr.y;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1e-6) {
          Bx += wr.I * (-dy) / r2;
          By += wr.I * dx / r2;
        }
        const px = xf.sx(wr.x), py = xf.sy(wr.y);
        drawFieldSymbol(ctx, px, py, wr.I >= 0 ? 'out' : 'in', wr.I >= 0 ? col.ok : col.err, 11);
        ctx.fillStyle = col.ink; ctx.font = 'bold 10.5px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${fmt(Math.abs(wr.I), 2)}A`, px, py - 15);
      });

      const ppx = xf.sx(pr.x), ppy = xf.sy(pr.y);
      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ppx - 6, ppy - 6); ctx.lineTo(ppx + 6, ppy + 6); ctx.moveTo(ppx + 6, ppy - 6); ctx.lineTo(ppx - 6, ppy + 6); ctx.stroke();
      if (Math.abs(Bx) < 1e-5) Bx = 0; if (Math.abs(By) < 1e-5) By = 0;
      const Bmag = Math.hypot(Bx, By);
      if (Bmag > 1e-3) {
        const u = 50 / Bmag;
        drawVecArrow(ctx, ppx, ppy, ppx + Bx * u, ppy - By * u, col.accent, 2.8, false, 9);
      }
      setOut('dgWireOut', resGrid([
        ['Net B at Probe ×', `(${fmt(Bx, 4)}, ${fmt(By, 4)}) × μ₀/(2π) — |B| = ${fmt(Bmag, 4)}`, true],
        ['Net B Direction', compassLabel(Bx, By), true],
        ['Probe Location', `(${fmt(pr.x, 3)}, ${fmt(pr.y, 3)})`]
      ]), 'ok');
    }
    function presetDgWire2025Q20() {
      $('dgWireMode').value = 'inplane'; toggleDgWireMode();
      $('dgW1').value = '7'; $('dgW2').value = '13'; $('dgW3').value = '5'; $('dgW4').value = '';
      $('dgWireTestV').value = 'none'; drawDgWires();
    }
    function presetDgWireW4Ex3() {
      $('dgWireMode').value = 'perp'; toggleDgWireMode();
      $('dgWirePerpList').value = '-1, 0, 1\n-1, -0.8660254, -0.5\n-1, 0.8660254, -0.5';
      $('dgWireProbe').value = '0, 0'; drawDgWires();
    }
    function presetDgWireW4Ex4() {
      $('dgWireMode').value = 'inplane'; toggleDgWireMode();
      $('dgW1').value = '0'; $('dgW2').value = '0'; $('dgW3').value = '0'; $('dgW4').value = '2.7';
      $('dgWireTestV').value = 'e_right'; drawDgWires();
    }
    function presetDgWireW4Ex6() {
      $('dgWireMode').value = 'perp'; toggleDgWireMode();
      $('dgWirePerpList').value = '1, -1, 0\n-1, 1, 0';
      $('dgWireProbe').value = '0, 0'; drawDgWires();
    }

    // ---------- 3. CHARGED PARTICLE TRAJECTORY IN 1- OR 2-REGION B-FIELDS ----------
    // Curvature inputs are the particle's own turn (driver's view), so they rotate with the entry velocity:
    // F = q v × B  ⇒  q > 0 circles CCW (a LEFT turn) in ⊗ and CW (a RIGHT turn) in ⊙; q < 0 reverses both.
    // The scene is drawn in a local frame where v points up, then rotated onto the page to match dgBtV.
    const DG_BT_DIRS = {
      up:    { ang: 0,            name: 'UP (+y)',    leftOnPage: 'LEFT',  rightOnPage: 'RIGHT' },
      right: { ang: Math.PI / 2,  name: 'RIGHT (+x)', leftOnPage: 'UP',    rightOnPage: 'DOWN' },
      down:  { ang: Math.PI,      name: 'DOWN (−y)',  leftOnPage: 'RIGHT', rightOnPage: 'LEFT' },
      left:  { ang: -Math.PI / 2, name: 'LEFT (−x)',  leftOnPage: 'DOWN',  rightOnPage: 'UP' },
    };
    function drawDgBtraj() {
      const pc = prepCanvas('dgBtCanvas', 540, 370);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const dirKey = DG_BT_DIRS[$('dgBtV').value] ? $('dgBtV').value : 'up';
      const dir = DG_BT_DIRS[dirKey];
      const know = $('dgBtKnow').value;
      const c1 = $('dgBtC1').value, c2 = $('dgBtC2').value, rad = $('dgBtRad').value;
      const bend1 = (c1 === 'left' || c1 === 'spiral_in_left' || c1 === 'ccw_circle') ? 1 : -1; // +1 = left turn (CCW)
      let qSign = 0, b1Sign = 0;
      if (know === 'B1_in') { b1Sign = -1; qSign = bend1; }
      else if (know === 'B1_out') { b1Sign = +1; qSign = -bend1; }
      else if (know === 'q_pos') { qSign = +1; b1Sign = -bend1; }
      else { qSign = -1; b1Sign = bend1; }

      let b2Sign = 0;
      if (c2 !== 'none') b2Sign = -(c2 === 'left' ? 1 : -1) * qSign;

      // Local frame (v points to local −y). Horizontal entry: the frame is rotated 90°, so size it to fit.
      const horiz = dirKey === 'left' || dirKey === 'right';
      const s = horiz ? Math.min(1, h / w) : 1;
      const W = horiz ? h / s : w, H = horiz ? w / s : h;
      ctx.save();
      ctx.translate(w / 2, h / 2); ctx.rotate(dir.ang); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
      const labels = [];

      const splitY = H * 0.48, hasR2 = c2 !== 'none';
      ctx.fillStyle = b1Sign > 0 ? 'rgba(16,185,129,0.08)' : 'rgba(59,130,246,0.08)';
      ctx.fillRect(14, hasR2 ? splitY : 14, W - 28, hasR2 ? H - splitY - 14 : H - 28);
      if (hasR2) {
        ctx.fillStyle = b2Sign > 0 ? 'rgba(16,185,129,0.08)' : 'rgba(59,130,246,0.08)';
        ctx.fillRect(14, 14, W - 28, splitY - 14);
        ctx.strokeStyle = col.axis; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(14, splitY); ctx.lineTo(W - 14, splitY); ctx.stroke();
        ctx.setLineDash([]);
      }
      const drawSymbols = (y0, y1, sym) => {
        for (let x = 44; x < W - 30; x += 62) {
          for (let y = y0 + 28; y < y1 - 14; y += 54) drawFieldSymbol(ctx, x, y, sym, col.axis, 7.5);
        }
      };
      drawSymbols(hasR2 ? splitY : 14, H - 14, b1Sign > 0 ? 'out' : 'in');
      if (hasR2) drawSymbols(14, splitY, b2Sign > 0 ? 'out' : 'in');

      const r1Mid = hasR2 ? (splitY + H - 14) / 2 : H * 0.72;
      labels.push([`Region 1: B₁ ${b1Sign > 0 ? '⊙ OUT' : '⊗ INTO'}`, 96, r1Mid]);
      if (hasR2) labels.push([`Region 2: B₂ ${b2Sign > 0 ? '⊙ OUT' : '⊗ INTO'}`, 96, (14 + splitY) / 2]);

      const cx = W / 2;
      ctx.strokeStyle = col.err; ctx.lineWidth = 3.0; ctx.beginPath();
      if (c1 === 'spiral_in_right' || c1 === 'spiral_in_left') {
        const sd = c1 === 'spiral_in_right' ? 1 : -1;
        for (let i = 0; i <= 180; i++) {
          const th = i * 0.085, r = Math.max(8, 120 * Math.exp(-th * 0.14));
          const x = cx + sd * (120 - r * Math.cos(th)), y = H / 2 + 40 - r * Math.sin(th);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        drawVecArrow(ctx, cx, H / 2 + 100, cx, H / 2 + 50, col.accent, 2.5, false, 8);
      } else if (c1 === 'ccw_circle') {
        ctx.arc(cx, H / 2, 92, 0, Math.PI * 2); ctx.stroke();
        drawVecArrow(ctx, cx + 92, H / 2 + 12, cx + 92, H / 2 - 34, col.accent, 2.5, false, 8);
        drawVecArrow(ctx, cx + 92, H / 2, cx + 44, H / 2, col.ok, 2.3, false, 8);
      } else {
        const r2 = rad === 'r2_lt_r1' ? 50 : rad === 'r2_gt_r1' ? 132 : 96;
        const s1 = bend1 > 0 ? -1 : 1, startY = H - 34, midX = cx + s1 * Math.max(48, H * (hasR2 ? 0.13 : 0.2)), midY = hasR2 ? splitY : 44;
        ctx.moveTo(cx, startY);
        ctx.quadraticCurveTo(cx, (startY + midY) / 2, midX, midY);
        if (hasR2) {
          const s2 = c2 === 'left' ? -1 : 1;
          ctx.quadraticCurveTo(midX + s2 * r2 * 0.05, Math.max(26, midY - r2 * 1.15), midX + s2 * r2 * 0.85, Math.max(26, midY - r2 * 1.15));
        }
        ctx.stroke();
        drawVecArrow(ctx, cx, startY, cx, startY - 46, col.accent, 2.6, false, 9);
        labels.push(['v', cx + 14, startY - 30]);
      }

      // Labels: counter-rotate so text stays upright on the page.
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [txt, x, y] of labels) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(-dir.ang); ctx.scale(1 / s, 1 / s);
        const tw = ctx.measureText(txt).width;
        ctx.fillStyle = col.bg; ctx.globalAlpha = 0.85; ctx.fillRect(-tw / 2 - 4, -9, tw + 8, 18); ctx.globalAlpha = 1;
        ctx.fillStyle = col.ink; ctx.fillText(txt, 0, 0);
        ctx.restore();
      }
      ctx.restore();
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

      const turn1 = bend1 > 0 ? 'LEFT' : 'RIGHT';
      const page1 = bend1 > 0 ? dir.leftOnPage : dir.rightOnPage;
      const pathTxt = c1 === 'ccw_circle' ? 'Counterclockwise circle (↺) on the page'
        : `Enters heading ${dir.name}, bends toward the page's ${page1} (a ${turn1} turn for the particle${c1.startsWith('spiral_in') ? ', spiralling inward' : ''})`;
      const cmpB = rad === 'r2_lt_r1' ? '|B₁| < |B₂|  (tighter radius = stronger B!)' : rad === 'r2_gt_r1' ? '|B₁| > |B₂|' : '|B₁| = |B₂|';
      const items = [
        ['Deduced Charge Sign q', qSign > 0 ? 'POSITIVE (q > 0)' : 'NEGATIVE (q < 0 / e⁻)', true],
        ['Region 1 Field B₁', b1Sign > 0 ? 'OUT of plane (⊙, +z)' : 'INTO plane (⊗, −z)', true],
        ['Path on the Page', pathTxt]
      ];
      if (hasR2) {
        items.push(['Region 2 Field B₂', b2Sign > 0 ? 'OUT of plane (⊙, +z)' : 'INTO plane (⊗, −z)', true]);
        items.push(['Field Strength Comparison', cmpB, true]);
      }
      if (c1.startsWith('spiral_in')) items.push(['Time-Varying |B(t)|', 'INCREASING with time (r = mv/(qB) shrinks!)', true]);
      items.push(['Rule (F = qv×B)', 'q > 0: ⊗ → CCW (left turn), ⊙ → CW (right turn). q < 0 reverses both. Left/right = the particle\'s own turn, so the deduced sign does not depend on the entry direction.']);
      setOut('dgBtOut', resGrid(items), 'ok');
      calcBBox();
    }
    function calcBBox() {
      const m = num('dgBoxM') * PHYS.u, v = num('dgBoxV'), B = num('dgBoxB');
      const wh = $('dgBoxWH').value.split(/[,\s]+/).filter(Boolean).map(Number);
      if (![m, v, B].every(isNum) || B <= 0 || wh.length < 2) return;
      const r = m * v / (PHYS.e * B);
      const [W, H] = wh.map(x => x * 1e-2);
      const verdict = r * 2 <= H && r <= W ? 'Turns back to entry edge!' : (W < r ? `Exits far side (W=${fmt(W * 100, 2)} cm < r=${fmt(r * 100, 2)} cm)!` : 'Curves sharply inside box');
      setOut('dgBoxOut', resGrid([['Cyclotron Radius r', `${fmt(r * 100, 4)} cm (${fmt(r, 4)} m)`, true], ['Box Outcome', verdict]]), 'ok');
    }
    function presetDgBt2025Q21() {
      $('dgBtV').value = 'up'; $('dgBtKnow').value = 'B1_in'; $('dgBtC1').value = 'left';
      $('dgBtC2').value = 'right'; $('dgBtRad').value = 'r2_lt_r1'; drawDgBtraj();
    }
    function presetDgBt2024Q25() {
      $('dgBtV').value = 'up'; $('dgBtKnow').value = 'q_neg'; $('dgBtC1').value = 'spiral_in_right';
      $('dgBtC2').value = 'none'; drawDgBtraj();
    }
    function presetDgBt2024Q21() {
      $('dgBtV').value = 'up'; $('dgBtKnow').value = 'q_neg'; $('dgBtC1').value = 'ccw_circle';
      $('dgBtC2').value = 'none'; drawDgBtraj();
    }
    function presetDgBtTrainQ20() {
      $('dgBtV').value = 'right'; $('dgBtKnow').value = 'q_neg'; $('dgBtC1').value = 'right';
      $('dgBtC2').value = 'none';
      $('dgBoxM').value = '35'; $('dgBoxV').value = '2.76e4'; $('dgBoxB').value = '1.0'; $('dgBoxWH').value = '5, 10';
      drawDgBtraj();
    }

    // ---------- 4. 2D ANGULAR MOMENTUM SKETCHPAD ----------
    let dgAngPending = null;
    function drawDgAng() {
      const pc = prepCanvas('dgAngCanvas', 540, 370);
      if (!pc) return;
      const { c, ctx, w, h, col } = pc;
      const pts = $('dgAngList').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const p = l.split(/[,\s]+/).filter(Boolean);
        return p.length >= 6 ? { lbl: p[0], m: +p[1], x: +p[2], y: +p[3], vx: +p[4], vy: +p[5] } : null;
      }).filter(p => p && [p.m, p.x, p.y, p.vx, p.vy].every(isNum));

      const maxC = Math.max(1.5, ...pts.flatMap(p => [Math.abs(p.x), Math.abs(p.y)]));
      const lim = Math.ceil((maxC + 0.5) * 2) / 2;
      const xf = drawGrid2D(ctx, w, h, lim, col);
      c._xform = xf;

      ctx.strokeStyle = col.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(xf.cx - 6, xf.cy); ctx.lineTo(xf.cx + 6, xf.cy); ctx.moveTo(xf.cx, xf.cy - 6); ctx.lineTo(xf.cx, xf.cy + 6); ctx.stroke();

      if (dgAngPending) {
        const px = xf.sx(dgAngPending.x), py = xf.sy(dgAngPending.y);
        ctx.strokeStyle = col.warn; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }

      const res = pts.map(p => {
        const Lz = p.m * (p.x * p.vy - p.y * p.vx);
        const L = Math.abs(Lz);
        const px = xf.sx(p.x), py = xf.sy(p.y);
        ctx.save(); ctx.strokeStyle = col.axis; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(xf.cx, xf.cy); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();
        ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
        drawVecArrow(ctx, px, py, px + p.vx * 22, py - p.vy * 22, col.err, 2.5, false, 8);
        ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(`${p.lbl} (|L|=${fmt(L, 3)})`, px + 8, py - 8);
        return { ...p, Lz, L };
      });

      if (!res.length) { setOut('dgAngOut', 'Click the grid or press a preset to add particles.', 'warn'); return; }
      const sorted = [...res].sort((a, b) => a.L - b.L);
      const rankStr = sorted.map((p, i) => (i > 0 ? (Math.abs(p.L - sorted[i - 1].L) < 1e-3 ? ' = ' : ' < ') : '') + `L_${p.lbl}`).join('');
      const ineqs = [];
      for (let i = 0; i < res.length; i++) {
        for (let j = i + 1; j < res.length; j++) {
          const a = res[i], b = res[j];
          if (Math.abs(a.L - b.L) < 1e-3) ineqs.push(`L_${a.lbl} = L_${b.lbl}`);
          else if (a.L < b.L) ineqs.push(`L_${a.lbl} < L_${b.lbl}`);
          else ineqs.push(`L_${a.lbl} > L_${b.lbl}`);
        }
      }
      const rows = res.map(p => `<tr class="mono"><td><strong>${p.lbl}</strong></td><td>(${fmt(p.x, 2)}, ${fmt(p.y, 2)})</td><td>(${fmt(p.vx, 2)}, ${fmt(p.vy, 2)})</td><td><strong>${fmt(p.L, 4)}</strong></td><td>${Math.abs(p.Lz) < 1e-3 ? '0' : p.Lz > 0 ? '⊙ CCW (+z)' : '⊗ CW (−z)'}</td></tr>`).join('');
      setOut('dgAngOut', `<div class="callout ok" style="margin:0 0 8px;padding:7px 10px;font-size:14px"><strong>Sorted Order:</strong> <code>${rankStr}</code><br><strong>ALL True Pairwise Inequalities (${ineqs.length}):</strong> <code>${ineqs.join(' • ')}</code></div><div class="tbl-wrap"><table class="data-tbl"><thead><tr><th>P</th><th>r (x,y)</th><th>v (vx,vy)</th><th>|L|</th><th>Dir</th></tr></thead><tbody>${rows}</tbody></table></div>`, 'ok');
    }
    function presetDgAng2024Q10() {
      $('dgAngList').value = 'A, 1, -1, 1, 0, 1\nB, 1, 1, 1, 2, 0\nC, 1, -1, -1, -1.4142, -1.4142\nD, 1, 1, -1, 1.4142, 1.4142';
      dgAngPending = null; drawDgAng();
    }

    // ---------- 5. 2D DISK TORQUE & RIGID-BODY MOI / PENDULUM ----------
    function toggleDgTqMode() {
      const m = $('dgTqMode').value;
      $('dgTqDiskBox').style.display = m === 'disk' ? 'block' : 'none';
      $('dgTqMoiBox').style.display = m === 'moi' ? 'block' : 'none';
    }
    function drawSingleDisk(canvas, forces, labelText) {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 150, h = canvas.clientHeight || 112;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const col = getCanvasColors();
      ctx.fillStyle = col.bg; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.27;
      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = col.axis; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx.fill();

      let tauSum = 0;
      forces.forEach(f => {
        const rad = f.ang * Math.PI / 180;
        tauSum += f.px * f.F * Math.sin(rad) - f.py * f.F * Math.cos(rad);
        const sx = cx + f.px * R, sy = cy - f.py * R;
        const aLen = R * 0.78 * f.F;
        drawVecArrow(ctx, sx, sy, sx + aLen * Math.cos(rad), sy - aLen * Math.sin(rad), col.accent, 2.2, false, 7);
        ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
      });
      if (labelText) {
        ctx.fillStyle = col.ink; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(labelText, 7, 15);
      }
      return tauSum;
    }
    function drawDgTorque() {
      if ($('dgTqMode').value === 'disk') {
        const forces = $('dgTqForces').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
          const p = l.split(',').map(s => s.trim());
          if (p.length < 4) return null;
          return { px: evalMath(p[0]), py: evalMath(p[1]), F: evalMath(p[2]), ang: evalMath(p[3]) };
        }).filter(Boolean);
        const pc = prepCanvas('dgTqCanvas', 540, 330);
        if (!pc) return;
        const tau = drawSingleDisk(pc.c, forces, '');
        const dir = Math.abs(tau) < 1e-4 ? 'ZERO (0)' : tau > 0 ? 'CCW (↺, +z)' : 'CW (↻, −z)';
        drawSingleDisk(pc.c, forces, `|τ_net| = ${fmt(Math.abs(tau), 4)} R·F  (${dir})`);
        const rows = forces.map((f, i) => {
          const rad = f.ang * Math.PI / 180;
          const t = f.px * f.F * Math.sin(rad) - f.py * f.F * Math.cos(rad);
          return `<tr class="mono"><td>F${i + 1}</td><td>(${fmt(f.px, 2)}, ${fmt(f.py, 2)})</td><td>${fmt(f.F, 3)} @ ${fmt(f.ang, 3)}°</td><td><strong>${fmt(t, 4)} RF</strong></td></tr>`;
        }).join('');
        setOut('dgTqOut', `${resGrid([['Net Torque τ_net', `${fmt(tau, 4)} R·F`, true], ['|τ_net| & Sense', `${fmt(Math.abs(tau), 4)} R·F • ${dir}`, true]])}<div class="tbl-wrap" style="margin-top:6px"><table class="data-tbl"><thead><tr><th>#</th><th>Point (R)</th><th>Force</th><th>τ_z</th></tr></thead><tbody>${rows}</tbody></table></div>`, 'ok');
        return;
      }

      const pc = prepCanvas('dgMoiCanvas', 540, 330);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const pv = $('dgMoiPivot').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const px0 = pv[0] || 0, py0 = pv[1] || 0;
      const els = $('dgMoiList').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const p = l.split(',').map(s => s.trim());
        const t = p[0].toLowerCase();
        if (t === 'mass' && p.length >= 4) return { t, m: +p[1], x: +p[2], y: +p[3] };
        if (t === 'rod' && p.length >= 6) return { t, m: +p[1], x1: +p[2], y1: +p[3], x2: +p[4], y2: +p[5] };
        return null;
      }).filter(Boolean);

      const coords = els.flatMap(e => e.t === 'mass' ? [Math.abs(e.x), Math.abs(e.y)] : [Math.abs(e.x1), Math.abs(e.y1), Math.abs(e.x2), Math.abs(e.y2)]);
      const lim = Math.max(1.5, Math.ceil((Math.max(1, ...coords) + 0.3) * 2) / 2);
      const xf = drawGrid2D(ctx, w, h, lim, col);

      let Mtot = 0, Mx = 0, My = 0, I = 0;
      els.forEach(e => {
        Mtot += e.m;
        if (e.t === 'mass') {
          Mx += e.m * e.x; My += e.m * e.y;
          I += e.m * ((e.x - px0) ** 2 + (e.y - py0) ** 2);
          ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(xf.sx(e.x), xf.sy(e.y), 7, 0, Math.PI * 2); ctx.fill();
        } else {
          const len = Math.hypot(e.x2 - e.x1, e.y2 - e.y1);
          const cx = (e.x1 + e.x2) / 2, cy = (e.y1 + e.y2) / 2;
          Mx += e.m * cx; My += e.m * cy;
          I += (e.m * len * len) / 12 + e.m * ((cx - px0) ** 2 + (cy - py0) ** 2);
          ctx.strokeStyle = col.accent; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(xf.sx(e.x1), xf.sy(e.y1)); ctx.lineTo(xf.sx(e.x2), xf.sy(e.y2)); ctx.stroke();
        }
      });
      const cmx = Mx / Mtot, cmy = My / Mtot, dcm = Math.hypot(cmx - px0, cmy - py0);
      drawFieldSymbol(ctx, xf.sx(px0), xf.sy(py0), 'out', col.err, 8);
      ctx.fillStyle = col.ok; ctx.beginPath(); ctx.arc(xf.sx(cmx), xf.sy(cmy), 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col.ok; ctx.font = 'bold 11px sans-serif'; ctx.fillText('CM', xf.sx(cmx) + 8, xf.sy(cmy) + 4);
      const ratio = dcm > 1e-6 ? I / (Mtot * dcm) : NaN;
      setOut('dgMoiOut', resGrid([
        ['Moment of Inertia I_pivot', `${fmt(I, 5)} m·L²`, true],
        ['Total Mass & CM distance d', `M = ${fmt(Mtot, 3)} m  |  d_cm = ${fmt(dcm, 4)} L`],
        ['Pendulum Factor I/(M·d)', isNum(ratio) ? `${fmt(ratio, 5)} L  (T = 2π√(${fmt(ratio, 4)}·L/g))` : '∞ (balanced at CM)', true]
      ]), 'ok');
    }
    function presetDgTq2025Q9() {
      $('dgTqMode').value = 'disk'; toggleDgTqMode();
      const s2 = Math.SQRT2;
      const defs = [
        ['A', [{ px: -1, py: 0, F: 1, ang: 90 }, { px: 0, py: 0, F: 1, ang: -90 }]],
        ['B', [{ px: -1, py: 0, F: 1, ang: 90 }, { px: 1, py: 0, F: 1, ang: -90 }]],
        ['C', [{ px: -1, py: 0, F: 1, ang: 90 }, { px: 1, py: 0, F: 1, ang: 90 }]],
        ['D', [{ px: 0, py: 1, F: s2, ang: 45 }, { px: 1, py: 0, F: 1, ang: -90 }]],
        ['E', [{ px: 0, py: 1, F: 1, ang: 0 }, { px: 0, py: -1, F: 1, ang: 180 }]],
        ['F', [{ px: 0, py: 0, F: s2, ang: 225 }, { px: 1, py: 0, F: 1, ang: -90 }]],
        ['G', [{ px: 0, py: 1, F: 1, ang: 90 }, { px: 1, py: 0, F: 1, ang: -90 }]],
        ['H', [{ px: 0, py: 1, F: 1, ang: 0 }, { px: 1, py: 0, F: 1, ang: -90 }]]
      ];
      const taus = defs.map(([, fs]) => Math.abs(fs.reduce((a, f) => a + f.px * f.F * Math.sin(f.ang * Math.PI / 180) - f.py * f.F * Math.cos(f.ang * Math.PI / 180), 0)));
      const maxT = Math.max(...taus);
      $('dgTqGallery').innerHTML = defs.map(([lbl], i) => {
        const win = Math.abs(taus[i] - maxT) < 1e-3;
        return `<div class="mini-card ${win ? 'winner' : ''}"><canvas id="tqGal${lbl}"></canvas><strong>${lbl}) |τ| = ${fmt(taus[i], 3)} RF</strong>${win ? ' <span class="badge-dir ok">MAX</span>' : ''}</div>`;
      }).join('');
      defs.forEach(([lbl, fs]) => drawSingleDisk($(`tqGal${lbl}`), fs, lbl));
      drawDgTorque();
    }
    function presetDgMoi2017() {
      $('dgTqMode').value = 'moi'; toggleDgTqMode();
      $('dgMoiPivot').value = '0, 0';
      $('dgMoiList').value = 'rod, 1, 0, 0, 0, -1\nrod, 1, -0.5, -1, 0.5, -1';
      drawDgTorque();
    }
    function presetDgMoi2026() {
      $('dgTqMode').value = 'moi'; toggleDgTqMode();
      $('dgMoiPivot').value = '0, 0';
      $('dgMoiList').value = 'mass, 1, 1, 0\nmass, 1, -1, 0\nmass, 1, 0, 1\nmass, 1, 0, -1';
      drawDgTorque();
    }

    // ---------- 6. INTERACTIVE FBD & 8-ARROW COMPASS ROSE (A–H) ----------
    function drawDgFbd() {
      const pc = prepCanvas('dgFbdCanvas', 540, 360);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const surf = $('dgFbdSurf').value;
      const thetaDeg = surf === 'horiz' ? 0 : (num('dgFbdAng') || 22);
      const th = thetaDeg * Math.PI / 180;
      const rough = $('dgFbdRough').value === 'rough';
      const ext = $('dgFbdExt').value;
      const mot = $('dgFbdMot').value;

      const slopeAng = surf === 'slope_dl' ? thetaDeg : surf === 'slope_dr' ? -thetaDeg : 0;
      const perpAng = slopeAng + 90;
      const arrows = {
        A: { ang: 90, name: 'Up' },
        B: { ang: surf === 'slope_dr' ? 180 - thetaDeg : slopeAng, name: 'Up-Slope' },
        C: { ang: 0, name: 'Right' },
        D: { ang: perpAng - 180, name: 'Down-Perp' },
        E: { ang: -90, name: 'Down (Weight mg)' },
        F: { ang: surf === 'slope_dr' ? -thetaDeg : slopeAng + 180, name: 'Down-Slope' },
        G: { ang: 180, name: 'Left' },
        H: { ang: perpAng, name: 'Up-Perp (Normal N)' }
      };

      const included = { E: 'Weight mg (always vertically down)' };
      included[surf === 'horiz' ? 'A' : 'H'] = 'Normal force N (⊥ surface, pushing away)';
      if (ext === 'left') included.G = 'External force F_ext (← left)';
      else if (ext === 'right') included.C = 'External force F_ext (→ right)';
      else if (ext === 'upslope') included.B = 'External force F_ext (up-slope)';
      else if (ext === 'downslope') included.F = 'External force F_ext (down-slope)';

      if (rough) {
        if (mot === 'down' || mot === 'rest') included[surf === 'horiz' ? 'C' : 'B'] = (mot === 'rest' ? 'Static friction f_s' : 'Kinetic friction f_k') + ' (opposes sliding down/left)';
        else if (mot === 'up') included[surf === 'horiz' ? 'G' : 'F'] = 'Kinetic friction f_k (opposes sliding up/right)';
        else if (mot === 'roll_down') included.G = 'Kinetic friction f_k (← left, opposes sliding right & creates CW spin!)';
      }

      const lx = w * 0.27, ly = h * 0.54;
      ctx.save();
      ctx.strokeStyle = col.accent; ctx.lineWidth = 2.5;
      if (surf === 'horiz') {
        ctx.beginPath(); ctx.moveTo(24, ly + 22); ctx.lineTo(w * 0.5, ly + 22); ctx.stroke();
        ctx.fillStyle = col.bg; ctx.strokeStyle = col.ink; ctx.lineWidth = 2;
        ctx.fillRect(lx - 26, ly - 30, 52, 52); ctx.strokeRect(lx - 26, ly - 30, 52, 52);
      } else {
        const dir = surf === 'slope_dl' ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(lx - dir * 105, ly + 52); ctx.lineTo(lx + dir * 105, ly - 35);
        ctx.lineTo(lx + dir * 105, ly + 52); ctx.closePath(); ctx.stroke();
        ctx.translate(lx, ly + 8); ctx.rotate(surf === 'slope_dl' ? -th : th);
        ctx.strokeStyle = col.ink; ctx.lineWidth = 2.2;
        ctx.fillStyle = col.bg; ctx.fillRect(-24, -44, 48, 44); ctx.strokeRect(-24, -44, 48, 44);
      }
      ctx.restore();
      if (ext !== 'none') {
        const eAng = ext === 'left' ? 180 : ext === 'right' ? 0 : ext === 'upslope' ? arrows.B.ang : arrows.F.ang;
        const rad = eAng * Math.PI / 180;
        drawVecArrow(ctx, lx, ly - 24, lx + 56 * Math.cos(rad), ly - 24 - 56 * Math.sin(rad), col.warn, 2.6, false, 8);
      }
      ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Physical Setup', w * 0.27, 26);

      const rx = w * 0.74, ry = h * 0.54, R = 88;
      ctx.fillText('DTU Force Rose (A–H)', rx, 26);
      Object.entries(arrows).forEach(([k, info]) => {
        const rad = info.ang * Math.PI / 180;
        const ex = rx + R * Math.cos(rad), ey = ry - R * Math.sin(rad);
        const on = !!included[k];
        drawVecArrow(ctx, rx, ry, ex, ey, on ? col.ok : col.axis, on ? 3.2 : 1.3, !on, on ? 10 : 6);
        ctx.fillStyle = on ? col.ok : col.axis;
        ctx.font = on ? 'bold 13px sans-serif' : '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(k, rx + (R + 18) * Math.cos(rad), ry - (R + 18) * Math.sin(rad) + 4);
      });

      const keys = Object.keys(included).sort();
      const listHtml = keys.map(k => `<li><strong>${k}:</strong> ${included[k]}</li>`).join('');
      setOut('dgFbdOut', `<div class="callout ok" style="margin:0 0 8px;padding:7px 10px"><strong>Include Forces:</strong> <span style="font-family:var(--mono);font-size:14px">${keys.join(', ')}</span></div><ul style="margin:4px 0 0 18px;font-size:14px;line-height:1.5">${listHtml}</ul><div style="font-size:13px;color:var(--ink-muted);margin-top:6px">Trap check: Do NOT include "ma", "centripetal force", or velocity arrows in an FBD!</div>`, 'ok');
    }
    function presetDgFbd2025Q6() {
      $('dgFbdSurf').value = 'slope_dl'; $('dgFbdAng').value = '22'; $('dgFbdRough').value = 'rough';
      $('dgFbdExt').value = 'left'; $('dgFbdMot').value = 'down'; drawDgFbd();
    }
    function presetDgFbd2024Q7() {
      $('dgFbdSurf').value = 'slope_dl'; $('dgFbdAng').value = '25'; $('dgFbdRough').value = 'smooth';
      $('dgFbdExt').value = 'upslope'; $('dgFbdMot').value = 'up'; drawDgFbd();
    }
    function presetDgFbd2025Jun13() {
      $('dgFbdSurf').value = 'horiz'; $('dgFbdRough').value = 'rough';
      $('dgFbdExt').value = 'none'; $('dgFbdMot').value = 'roll_down'; drawDgFbd();
    }

    // ---------- 7. KINEMATICS Δv, STACKED x/v/a & 2D COLLISION ----------
    function toggleDgKinMode() {
      const m = $('dgKinMode').value;
      $('dgKinDvBox').style.display = m === 'dv' ? 'block' : 'none';
      $('dgKinXvaBox').style.display = m === 'xva' ? 'block' : 'none';
      $('dgKinColBox').style.display = m === 'col2d' ? 'block' : 'none';
    }
    function drawDgKin() {
      const mode = $('dgKinMode').value;
      const pc = prepCanvas('dgKinCanvas', 540, 370);
      if (!pc) return;
      const { ctx, w, h, col } = pc;

      if (mode === 'dv') {
        const sub = $('dgDvSub').value;
        const a1 = num('dgDvA1') || 0, m1 = num('dgDvM1') || 1;
        const a2 = num('dgDvA2') || 0, m2 = num('dgDvM2') || 1;
        const r1 = a1 * Math.PI / 180, r2 = a2 * Math.PI / 180;
        const cx = w / 2, cy = h / 2, sc = 78;
        ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, sc, 0, Math.PI * 2); ctx.stroke();

        if (sub === 'turn') {
          const v1x = m1 * Math.cos(r1), v1y = m1 * Math.sin(r1);
          const v2x = m2 * Math.cos(r2), v2y = m2 * Math.sin(r2);
          const dvx = v2x - v1x, dvy = v2y - v1y;
          drawVecArrow(ctx, cx, cy, cx + v1x * sc, cy - v1y * sc, col.accent, 2.8, false, 9);
          drawVecArrow(ctx, cx, cy, cx + v2x * sc, cy - v2y * sc, col.ok, 2.8, false, 9);
          drawVecArrow(ctx, cx, cy, cx + dvx * sc * 0.72, cy - dvy * sc * 0.72, col.err, 3.2, false, 10);
          ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif';
          ctx.fillText('v₁', cx + v1x * sc * 1.15, cy - v1y * sc * 1.15);
          ctx.fillText('v₂', cx + v2x * sc * 1.15, cy - v2y * sc * 1.15);
          ctx.fillStyle = col.err; ctx.fillText('Δv = v₂−v₁', cx + dvx * sc * 0.85, cy - dvy * sc * 0.85);
          setOut('dgKinOut', resGrid([
            ['Δv = v₂ − v₁ Direction', compassLabel(dvx, dvy), true],
            ['Components & Magnitude', `(${fmt(dvx, 3)}, ${fmt(dvy, 3)}) | |Δv| = ${fmt(Math.hypot(dvx, dvy), 4)}`]
          ]), 'ok');
        } else {
          const acx = Math.cos(r2), acy = Math.sin(r2);
          const atx = m2 * Math.cos(r1), aty = m2 * Math.sin(r1);
          const ax = acx + atx, ay = acy + aty;
          drawVecArrow(ctx, cx, cy, cx + Math.cos(r1) * sc, cy - Math.sin(r1) * sc, col.accent, 2.6, false, 9);
          drawVecArrow(ctx, cx, cy, cx + acx * sc, cy - acy * sc, col.ok, 2.0, true, 7);
          drawVecArrow(ctx, cx, cy, cx + atx * sc, cy - aty * sc, col.warn, 2.0, true, 7);
          drawVecArrow(ctx, cx, cy, cx + ax * sc * 0.85, cy - ay * sc * 0.85, col.err, 3.2, false, 10);
          ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif';
          ctx.fillText('v', cx + Math.cos(r1) * (sc + 14), cy - Math.sin(r1) * (sc + 14));
          ctx.fillStyle = col.err; ctx.fillText('a_tot', cx + ax * sc * 0.95, cy - ay * sc * 0.95);
          setOut('dgKinOut', resGrid([
            ['Total Acceleration a = a_c + a_t', compassLabel(ax, ay), true],
            ['Physical Meaning', m2 < 0 ? 'Braking on curve → points INWARD + BACKWARD!' : m2 > 0 ? 'Speeding up → points INWARD + FORWARD!' : 'Constant speed → pure centripetal INWARD!']
          ]), 'ok');
        }
        return;
      }

      if (mode === 'xva') {
        const pts = $('dgXvaPts').value.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
          const p = l.split(/[,\s]+/).filter(Boolean).map(Number);
          return p.length >= 2 && p.every(isNum) ? [p[0], p[1]] : null;
        }).filter(Boolean);
        if (pts.length < 2) { setOut('dgKinOut', 'Enter at least 2 (t, v) vertices.', 'err'); return; }
        const xs = [[pts[0][0], 0]], as = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [t1, v1] = pts[i], [t2, v2] = pts[i + 1];
          const dt = t2 - t1; if (dt <= 0) continue;
          const a = (v2 - v1) / dt;
          as.push([t1, a], [t2, a]);
          for (let k = 1; k <= 10; k++) {
            const f = k / 10, t = t1 + f * dt;
            xs.push([t, xs[xs.length - 1][1] + (v1 + a * (f - 0.05) * dt) * (dt / 10)]);
          }
        }
        const panelH = (h - 28) / 3;
        const drawBand = (arr, rowIdx, title, color) => {
          const y0 = 10 + rowIdx * (panelH + 4), y1 = y0 + panelH - 12;
          const tmin = pts[0][0], tmax = pts[pts.length - 1][0];
          const ys = arr.map(p => p[1]);
          let ymin = Math.min(0, ...ys), ymax = Math.max(0, ...ys);
          if (ymax - ymin < 1e-6) { ymin -= 1; ymax += 1; }
          const pad = (ymax - ymin) * 0.14; ymin -= pad; ymax += pad;
          const sx = t => 54 + (t - tmin) / (tmax - tmin) * (w - 72);
          const sy = y => y1 - (y - ymin) / (ymax - ymin) * (y1 - y0 - 16);
          ctx.strokeStyle = col.grid; ctx.strokeRect(54, y0, w - 72, y1 - y0);
          ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(54, sy(0)); ctx.lineTo(w - 18, sy(0)); ctx.stroke();
          ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.beginPath();
          arr.forEach((p, i) => i === 0 ? ctx.moveTo(sx(p[0]), sy(p[1])) : ctx.lineTo(sx(p[0]), sy(p[1])));
          ctx.stroke();
          ctx.fillStyle = col.ink; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(title, 60, y0 + 13);
        };
        drawBand(xs, 0, 'Position x(t) [integral of v]', col.ok);
        drawBand(pts, 1, 'Velocity v(t) [input]', col.accent);
        drawBand(as, 2, 'Acceleration a(t) [slope dv/dt]', col.err);
        setOut('dgKinOut', `<strong>Stacked x(t), v(t), a(t) Generated!</strong> Final position Δx ≈ <code>${fmt(xs[xs.length - 1][1], 4)}</code>.`, 'ok');
        return;
      }

      const [mA, mB] = $('dgColM').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const vAi = $('dgColVai').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const vBi = $('dgColVbi').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const vAf = $('dgColVaf').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const pxTot = mA * vAi[0] + mB * vBi[0], pyTot = mA * vAi[1] + mB * vBi[1];
      const vBf = [(pxTot - mA * vAf[0]) / mB, (pyTot - mA * vAf[1]) / mB];
      const maxV = Math.max(2, ...[vAi, vBi, vAf, vBf].flatMap(v => [Math.abs(v[0]), Math.abs(v[1])]));
      const xf = drawGrid2D(ctx, w, h, Math.ceil(maxV + 0.5), col);
      drawVecArrow(ctx, xf.cx, xf.cy, xf.sx(vAi[0]), xf.sy(vAi[1]), col.accent, 2.2, true, 7);
      drawVecArrow(ctx, xf.cx, xf.cy, xf.sx(vBi[0]), xf.sy(vBi[1]), col.warn, 2.2, true, 7);
      drawVecArrow(ctx, xf.cx, xf.cy, xf.sx(vAf[0]), xf.sy(vAf[1]), col.accent, 3.0, false, 9);
      drawVecArrow(ctx, xf.cx, xf.cy, xf.sx(vBf[0]), xf.sy(vBf[1]), col.ok, 3.2, false, 10);
      setOut('dgKinOut', resGrid([
        ['Solved Final v_B,f', `(${fmt(vBf[0], 4)}, ${fmt(vBf[1], 4)}) | |v|=${fmt(Math.hypot(...vBf), 4)}`, true],
        ['Direction of v_B,f', compassLabel(vBf[0], vBf[1]), true]
      ]), 'ok');
    }
    function presetDgKin2025Q3() {
      $('dgKinMode').value = 'dv'; toggleDgKinMode(); $('dgDvSub').value = 'turn';
      $('dgDvA1').value = '0'; $('dgDvM1').value = '1'; $('dgDvA2').value = '-90'; $('dgDvM2').value = '1'; drawDgKin();
    }
    function presetDgKin2026Q5() {
      $('dgKinMode').value = 'dv'; toggleDgKinMode(); $('dgDvSub').value = 'circle';
      $('dgDvA1').value = '90'; $('dgDvM1').value = '1'; $('dgDvA2').value = '180'; $('dgDvM2').value = '-0.8'; drawDgKin();
    }
    function presetDgXvaBird() { $('dgKinMode').value = 'xva'; toggleDgKinMode(); $('dgXvaPts').value = '0, 0\n2, 0\n4, -5\n6, 0\n8, 0'; drawDgKin(); }
    function presetDgXvaThrow() { $('dgKinMode').value = 'xva'; toggleDgKinMode(); $('dgXvaPts').value = '0, 10\n1, 0\n2, -10'; drawDgKin(); }

    // ---------- 8. PULLEY REVERSAL & F(t)=kt BREAKAWAY a(t) GRAPH ----------
    function toggleDgPulMode() { $('dgPulTableOpts').style.display = $('dgPulMode').value === 'table' ? 'grid' : 'none'; }
    function drawDgPulley() {
      const pc = prepCanvas('dgPulCanvas', 540, 370);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const mode = $('dgPulMode').value, g = PHYS.g;
      const m1 = num('dgPulM1') || 2, m2 = num('dgPulM2') || 1;
      const muk = num('dgPulMuk') || 0.25, mus = num('dgPulMus') || 0.45;

      if (mode === 'table') {
        const side = $('dgPulSide').value, axis = $('dgPulAxis').value, init = $('dgPulInit').value;
        const pullSign = (side === 'left' ? -1 : 1) * (axis === 'right' ? 1 : -1);
        const aAway = pullSign * (m2 * g + muk * m1 * g) / (m1 + m2);
        const aToward = pullSign * (m2 * g - muk * m1 * g) / (m1 + m2);
        const a1 = init === 'away' ? aAway : aToward, a2 = init === 'away' ? aToward : aAway;

        ctx.strokeStyle = col.ink; ctx.lineWidth = 2.4;
        const tx0 = side === 'left' ? 110 : 60, tx1 = side === 'left' ? w - 60 : w - 110;
        ctx.beginPath(); ctx.moveTo(tx0, 92); ctx.lineTo(tx1, 92); ctx.stroke();
        ctx.fillStyle = col.bg; ctx.fillRect(w / 2 - 28, 52, 56, 40); ctx.strokeRect(w / 2 - 28, 52, 56, 40);
        ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('m₁', w / 2, 76);
        const px = side === 'left' ? tx0 : tx1;
        ctx.beginPath(); ctx.arc(px, 86, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = col.accent; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w / 2 + (side === 'left' ? -28 : 28), 72); ctx.lineTo(px, 74); ctx.lineTo(px, 130); ctx.stroke();
        ctx.fillStyle = col.bg; ctx.strokeStyle = col.ink; ctx.fillRect(px - 15, 130, 30, 26); ctx.strokeRect(px - 15, 130, 30, 26); ctx.fillStyle = col.ink; ctx.fillText('m₂', px, 147);

        const gy0 = 185, gy1 = h - 32, gx0 = 56, gx1 = w - 28;
        const amax = Math.max(Math.abs(a1), Math.abs(a2), 1) * 1.35;
        const sy = a => gy1 - (a + amax) / (2 * amax) * (gy1 - gy0);
        ctx.strokeStyle = col.grid; ctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
        ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(gx0, sy(0)); ctx.lineTo(gx1, sy(0)); ctx.stroke();
        const xm = (gx0 + gx1) / 2;
        ctx.strokeStyle = col.err; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(gx0, sy(a1)); ctx.lineTo(xm, sy(a1)); ctx.lineTo(xm, sy(a2)); ctx.lineTo(gx1, sy(a2)); ctx.stroke();
        ctx.fillStyle = col.ink; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(`a(t) [${axis === 'right' ? '+x → right' : '+x ← left'}]`, gx0 + 8, gy0 + 16);
        ctx.fillText(`t < t_stop: a₁ = ${fmt(a1, 3)}`, gx0 + 10, sy(a1) + (a1 < 0 ? 15 : -7));
        ctx.fillText(`t > t_stop: a₂ = ${fmt(a2, 3)}`, xm + 8, sy(a2) + (a2 < 0 ? 15 : -7));

        setOut('dgPulOut', resGrid([
          ['Before Reversal (t < t_stop)', `a₁ = ${fmt(a1, 4)} m/s²`, true],
          ['After Reversal (t > t_stop)', `a₂ = ${fmt(a2, 4)} m/s²`, true],
          ['Dec 2024 Q5 Match', (a1 < 0 && a2 < 0 && Math.abs(a1) > Math.abs(a2)) ? 'Both NEGATIVE, smaller |a| after stop → Graph D!' : 'Check sign & magnitude on plot']
        ]), 'ok');
        return;
      }

      const k = m2 || 1, tStar = mus * m1 * g / k, aJump = (mus - muk) * g;
      const tmax = tStar * 2.2, aEnd = (k * tmax - muk * m1 * g) / m1;
      const gy0 = 130, gy1 = h - 34, gx0 = 56, gx1 = w - 28;
      const sx = t => gx0 + (t / tmax) * (gx1 - gx0);
      const sy = a => gy1 - (a / (aEnd * 1.15)) * (gy1 - gy0);
      ctx.fillStyle = col.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`Box (m=${m1} kg) on Rough Floor Pulled by F(t) = ${k}·t  (μ_s=${mus} > μ_k=${muk})`, w / 2, 34);
      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(60, 96); ctx.lineTo(w - 60, 96); ctx.stroke();
      ctx.fillStyle = col.bg; ctx.fillRect(w / 2 - 26, 60, 52, 36); ctx.strokeRect(w / 2 - 26, 60, 52, 36);
      drawVecArrow(ctx, w / 2 + 26, 78, w / 2 + 95, 78, col.warn, 2.8, false, 9);
      ctx.fillStyle = col.warn; ctx.textAlign = 'left'; ctx.fillText('F(t) = kt', w / 2 + 100, 82);
      ctx.strokeStyle = col.grid; ctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
      ctx.strokeStyle = col.err; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx(0), sy(0)); ctx.lineTo(sx(tStar), sy(0)); ctx.lineTo(sx(tStar), sy(aJump)); ctx.lineTo(sx(tmax), sy(aEnd)); ctx.stroke();
      ctx.fillStyle = col.ok; ctx.fillText(`Jump: a₀ = (μ_s−μ_k)g = ${fmt(aJump, 3)} m/s²`, sx(tStar) + 8, sy(aJump) - 8);
      setOut('dgPulOut', resGrid([
        ['Breakaway Time t* = μ_s m g / k', `${fmt(tStar, 4)} s`, true],
        ['Instant Jump at t*: (μ_s−μ_k)g', `${fmt(aJump, 4)} m/s²`, true],
        ['Slope after t*: da/dt = k / m', `${fmt(k / m1, 4)} m/s³`]
      ]), 'ok');
    }
    function presetDgPul2024Q5() {
      $('dgPulMode').value = 'table'; toggleDgPulMode();
      $('dgPulSide').value = 'left'; $('dgPulAxis').value = 'right'; $('dgPulInit').value = 'away';
      $('dgPulM1').value = '2'; $('dgPulM2').value = '1'; $('dgPulMuk').value = '0.2'; drawDgPulley();
    }
    function presetDgPul2026Q7() {
      $('dgPulMode').value = 'rampF'; toggleDgPulMode();
      $('dgPulM1').value = '2'; $('dgPulM2').value = '4'; $('dgPulMuk').value = '0.25'; $('dgPulMus').value = '0.45'; drawDgPulley();
    }

    // ---------- 9. ELLIPTICAL ORBIT FOCUS DEDUCE ----------
    function drawDgOrbit() {
      const pc = prepCanvas('dgOrbCanvas', 540, 360);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const orient = $('dgOrbOrient').value, fast = $('dgOrbFast').value;
      const e = Math.min(0.75, Math.max(0.1, num('dgOrbE') || 0.55));
      const ccw = $('dgOrbDir').value === 'ccw';
      const a = orient === 'horiz' ? Math.min(w * 0.37, 190) : Math.min(h * 0.36, 130);
      const b = a * Math.sqrt(1 - e * e), cF = a * e, cx = w / 2, cy = h / 2;

      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, orient === 'horiz' ? a : b, orient === 'horiz' ? b : a, 0, 0, Math.PI * 2); ctx.stroke();

      const fSign = (orient === 'horiz' ? (fast === 'right' ? 1 : -1) : (fast === 'top' ? -1 : 1));
      const fx = cx + (orient === 'horiz' ? fSign * cF : 0);
      const fy = cy + (orient === 'horiz' ? 0 : fSign * cF);
      const pts = orient === 'horiz'
        ? [['A', cx, cy - b * 0.72], ['B', cx - cF, cy], ['C', cx, cy], ['D', cx + cF, cy], ['E', cx, cy + b * 0.72]]
        : [['A', cx, cy - cF], ['B', cx - b * 0.72, cy], ['C', cx, cy], ['D', cx + b * 0.72, cy], ['E', cx, cy + cF]];
      let earthLbl = 'D';
      pts.forEach(([lbl, px, py]) => {
        const isE = Math.hypot(px - fx, py - fy) < 3;
        if (isE) earthLbl = lbl;
        ctx.fillStyle = isE ? col.ok : col.err;
        ctx.beginPath(); ctx.arc(px, py, isE ? 9 : 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col.ink; ctx.font = isE ? 'bold 13px sans-serif' : '12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(lbl + (isE ? ' (Earth!)' : ''), px, py + (isE ? 23 : 18));
      });

      [0.45, 1.45, 2.35, 3.14, 4.15, 5.4].forEach(th => {
        const ex = orient === 'horiz' ? a * Math.cos(th) : b * Math.cos(th);
        const ey = orient === 'horiz' ? -b * Math.sin(th) : -a * Math.sin(th);
        const px = cx + ex, py = cy + ey, r = Math.hypot(px - fx, py - fy);
        const v = Math.sqrt(Math.max(0.05, 2 / r - 1 / a)) * Math.sqrt(a);
        let tx = orient === 'horiz' ? -a * Math.sin(th) : -b * Math.sin(th);
        let ty = orient === 'horiz' ? -b * Math.cos(th) : -a * Math.cos(th);
        if (!ccw) { tx = -tx; ty = -ty; }
        const tl = Math.hypot(tx, ty);
        ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
        drawVecArrow(ctx, px, py, px + (tx / tl) * v * 36, py + (ty / tl) * v * 36, col.accent, 2.2, false, 8);
      });

      setOut('dgOrbOut', resGrid([
        ['Earth Location (Kepler 1st & 2nd)', `Focus ${earthLbl}`, true],
        ['Speed Ratio v_perigee / v_apogee', `${fmt((1 + e) / (1 - e), 4)}  (= (1+e)/(1−e))`, true],
        ['Why Not Center / Minor Axis?', 'Center (C) and minor-axis points violate Kepler 1; satellite is fastest closest to the occupied focus!']
      ]), 'ok');
    }
    function presetDgOrb2024Q9() {
      $('dgOrbOrient').value = 'horiz'; $('dgOrbFast').value = 'right'; $('dgOrbE').value = '0.55'; $('dgOrbDir').value = 'ccw'; drawDgOrbit();
    }

    // ---------- 10. FARADAY & LENZ B(t) <-> I(t) GRAPH DEDUCE ----------
    function drawDgInduct() {
      const pc = prepCanvas('dgIndCanvas', 540, 370);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const preset = $('dgIndPreset').value, outPos = $('dgIndSign').value === 'out';
      const N = 160, ts = [], Bs = [], Is = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N * 4; ts.push(t);
        if (preset === 'sin2024') { Bs.push(Math.sin(Math.PI * t / 2)); Is.push(-Math.cos(Math.PI * t / 2) * (outPos ? 1 : -1)); }
        else if (preset === 'pulse2025') {
          const I = (t > 0.5 && t < 1.5) ? 1 : (t > 2.5 && t < 3.5) ? -1 : 0;
          Is.push(I); Bs.push((i === 0 ? 0 : Bs[i - 1]) - I * (4 / N) * (outPos ? 1 : -1));
        } else if (preset === 'ramp2025') { Bs.push(0.4 + 0.6 * t); Is.push(-0.6 * (outPos ? 1 : -1)); }
        else { Bs.push(Math.cos(Math.PI * t / 2)); Is.push(Math.sin(Math.PI * t / 2) * (outPos ? 1 : -1)); }
      }
      const drawBand = (arr, row, title, color, labels) => {
        const y0 = 12 + row * (h / 2 - 4), y1 = y0 + h / 2 - 30;
        const min = Math.min(-0.2, ...arr), max = Math.max(0.2, ...arr), pad = (max - min) * 0.16;
        const sx = t => 54 + (t / 4) * (w - 72);
        const sy = v => y1 - ((v - (min - pad)) / ((max + pad) - (min - pad))) * (y1 - y0 - 14);
        ctx.strokeStyle = col.grid; ctx.strokeRect(54, y0, w - 72, y1 - y0);
        ctx.strokeStyle = col.axis; ctx.beginPath(); ctx.moveTo(54, sy(0)); ctx.lineTo(w - 18, sy(0)); ctx.stroke();
        ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.beginPath();
        ts.forEach((t, i) => i === 0 ? ctx.moveTo(sx(t), sy(arr[i])) : ctx.lineTo(sx(t), sy(arr[i])));
        ctx.stroke();
        ctx.fillStyle = col.ink; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(title, 60, y0 + 15);
        if (labels) labels.forEach(([t, txt]) => {
          const idx = Math.round(t / 4 * N);
          ctx.fillStyle = col.ink; ctx.textAlign = 'center'; ctx.fillText(txt, sx(t), sy(arr[idx]) - 8);
        });
      };
      drawBand(Bs, 0, `External B(t) [${outPos ? '+ = ⊙ OUT' : '+ = ⊗ INTO'}]`, col.accent, preset === 'sin2024' ? [[1, 'A (peak)'], [2, 'B (B=0!)'], [3.5, 'C (rising)']] : null);
      drawBand(Is, 1, 'Induced Current I(t) [+ = CCW ↺, − = CW ↻]', col.err, preset === 'sin2024' ? [[1, '0'], [2, 'CCW ↺'], [3.5, 'CW ↻']] : null);
      const msg = preset === 'sin2024'
        ? '<strong>Dec 2024 Q26:</strong> A (peak, dB/dt=0) ⇒ <strong>I = 0</strong> • B (dB/dt &lt; 0) ⇒ <strong>CCW ↺</strong> • C (dB/dt &gt; 0) ⇒ <strong>CW ↻</strong>!'
        : preset === 'pulse2025'
          ? '<strong>June 2025 Q24:</strong> Positive constant I ⇒ B slopes down linearly; I = 0 ⇒ B holds flat plateau; Negative I ⇒ B slopes back up to 0!'
          : preset === 'ramp2025'
            ? '<strong>Dec 2025 Q23–24:</strong> Linearly increasing B(t) ⇒ CONSTANT induced current I' + (outPos ? ' (here +B points OUT; in the exam it points INTO the page, which gives CCW).' : ', counterclockwise because B grows into the page. Its size: ε = a²·dB/dt, I = ε/R.')
            : '<strong>EM W5 Ex 4:</strong> I(t) = I₀cos(ωt) ⇒ induced EMF is sinusoidal I_ind ∝ sin(ωt) (90° out of phase!).';
      setOut('dgIndOut', `<div class="callout ok" style="margin:0">${msg}</div>`, 'ok');
    }
    function presetDgInd2024Q26() { $('dgIndPreset').value = 'sin2024'; $('dgIndSign').value = 'out'; drawDgInduct(); }
    function presetDgInd2025Q23() { $('dgIndPreset').value = 'ramp2025'; $('dgIndSign').value = 'in'; drawDgInduct(); }
    function presetDgInd2025Jun24() { $('dgIndPreset').value = 'pulse2025'; $('dgIndSign').value = 'out'; drawDgInduct(); }

    // ---------- 11. E-FIELD LINES & THERMO DEVICE SCHEMATIC VALIDATOR ----------
    function drawDgEfield() {
      const pc = prepCanvas('dgEfCanvas', 460, 220);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const pat = $('dgEfPat').value, dir = $('dgEfDir').value;
      const cy = h / 2, x0 = 36, x1 = w - 36;
      [-2, -1, 0, 1, 2].forEach(k => {
        const yL = pat === 'conv_r' ? cy + k * 34 : pat === 'div_r' ? cy + k * 14 : cy + k * 24;
        const yR = pat === 'conv_r' ? cy + k * 14 : pat === 'div_r' ? cy + k * 34 : cy + k * 24;
        ctx.strokeStyle = col.warn; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, yL); ctx.lineTo(x1, yR); ctx.stroke();
        const xm = (x0 + x1) / 2, ym = (yL + yR) / 2;
        drawVecArrow(ctx, xm - (dir === 'right' ? 10 : -10), ym, xm + (dir === 'right' ? 12 : -12), ym, col.warn, 2.2, false, 7);
      });
      [['A', w * 0.25, cy], ['B', w * 0.75, cy]].forEach(([l, px, py]) => {
        ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(l, px, py - 10);
      });
      const eRank = pat === 'conv_r' ? '|E_B| > |E_A| (lines denser at B!)' : pat === 'div_r' ? '|E_A| > |E_B| (lines denser at A!)' : '|E_A| = |E_B| (uniform spacing)';
      const vRank = dir === 'right' ? 'V_A > V_B (potential drops along E →!)' : 'V_B > V_A (potential drops along E ←!)';
      setOut('dgEfOut', resGrid([['|E| Comparison', eRank, true], ['Potential V Comparison', vRank, true], ['Force on +q / −q', `+q accelerates ${dir.toUpperCase()} • −q accelerates ${dir === 'right' ? 'LEFT' : 'RIGHT'}`]]), 'ok');
    }

    function drawDgThermo() {
      const pc = prepCanvas('dgThCanvas', 460, 220);
      if (!pc) return;
      const { ctx, w, h, col } = pc;
      const dev = $('dgThDev').value, TH = num('dgThTH'), TC = num('dgThTC');
      let QH = num('dgThQH'), QC = num('dgThQC'), W = num('dgThW');
      if (!isNum(QC) && isNum(QH) && isNum(W)) QC = QH - W;
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = col.err; ctx.lineWidth = 2; ctx.strokeRect(cx - 58, 12, 116, 30);
      ctx.strokeStyle = col.accent; ctx.strokeRect(cx - 58, h - 42, 116, 30);
      ctx.strokeStyle = col.ink; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = col.ink; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`Hot T_H = ${TH} K`, cx, 31); ctx.fillText(`Cold T_C = ${TC} K`, cx, h - 23);
      ctx.fillText(dev === 'engine' ? 'ENG' : 'HP/FR', cx, cy + 4);
      if (dev === 'engine') {
        drawVecArrow(ctx, cx, 42, cx, cy - 26, col.err, 2.5, false, 8);
        drawVecArrow(ctx, cx, cy + 26, cx, h - 42, col.accent, 2.5, false, 8);
        drawVecArrow(ctx, cx + 26, cy, cx + 92, cy, col.ok, 2.8, false, 8);
      } else {
        drawVecArrow(ctx, cx, h - 42, cx, cy + 26, col.accent, 2.5, false, 8);
        drawVecArrow(ctx, cx, cy - 26, cx, 42, col.err, 2.5, false, 8);
        drawVecArrow(ctx, cx + 92, cy, cx + 26, cy, col.ok, 2.8, false, 8);
      }
      ctx.textAlign = 'left'; ctx.fillText(`Q_H=${QH}`, cx + 10, 62); ctx.fillText(`Q_C=${QC}`, cx + 10, h - 52); ctx.fillText(`W=${W}`, cx + 96, cy + 4);
      const law1 = Math.abs(QH - (QC + W)) < 1e-3;
      const dSuniv = dev === 'engine' ? (QC / TC - QH / TH) : (QH / TH - QC / TC);
      const ok2 = dSuniv >= -1e-6, rev = Math.abs(dSuniv) < 1e-4;
      const metric = dev === 'engine'
        ? `e = ${fmt(W / QH * 100, 3)}% (Carnot max ${fmt((1 - TC / TH) * 100, 3)}%)`
        : `K_R = ${fmt(QC / W, 3)} (Carnot ${fmt(TC / (TH - TC), 3)}) | K_P = ${fmt(QH / W, 3)}`;
      setOut('dgThOut', resGrid([
        ['1st Law (Q_H = Q_C + W)', law1 ? 'SATISFIED ✓' : `VIOLATED! (${QH} ≠ ${QC}+${W})`, law1],
        ['2nd Law (ΔS_univ ≥ 0)', ok2 ? (rev ? 'REVERSIBLE CARNOT (ΔS=0)' : `POSSIBLE (ΔS=${fmt(dSuniv, 4)} kJ/K)`) : `IMPOSSIBLE! (ΔS=${fmt(dSuniv, 4)} < 0)`, ok2],
        ['Efficiency / COP', metric]
      ]), (law1 && ok2) ? 'ok' : 'err');
    }

    function clearDgAng() { $('dgAngList').value = ''; drawDgAng(); }

    // ---------- Clicks on the sketchpads ----------
    const snap = v => Math.round(v * 4) / 4;
    $('dgElecCanvas').addEventListener('click', e => {
      const c = $('dgElecCanvas'), xf = c._xform; if (!xf) return;
      const rect = c.getBoundingClientRect();
      const wx = snap(xf.invX(e.clientX - rect.left)), wy = snap(xf.invY(e.clientY - rect.top));
      const mode = $('dgElecClick').value, qMag = Math.abs(num('dgElecQ') || 1);
      if (mode === 'pos' || mode === 'neg') {
        const qv = mode === 'pos' ? qMag : -qMag;
        const cur = $('dgElecList').value.trim();
        $('dgElecList').value = (cur ? cur + '\n' : '') + `${qv}, ${wx}, ${wy}`;
      } else if (mode === 'probe') {
        const { probes } = parseDgElec();
        const lbl = 'P' + (probes.length + 1);
        const cur = $('dgElecProbes').value.trim();
        $('dgElecProbes').value = (cur ? cur + '\n' : '') + `${lbl}, ${wx}, ${wy}`;
      } else if (mode === 'del') {
        const { charges } = parseDgElec();
        if (charges.length) {
          let best = 0, bd = 1e9;
          charges.forEach((ch, i) => { const d = Math.hypot(ch.x - wx, ch.y - wy); if (d < bd) { bd = d; best = i; } });
          charges.splice(best, 1);
          $('dgElecList').value = charges.map(ch => `${ch.q}, ${ch.x}, ${ch.y}`).join('\n');
        }
      }
      drawDgElec();
    });

    $('dgWireCanvas').addEventListener('click', e => {
      const c = $('dgWireCanvas'), rect = c.getBoundingClientRect();
      const lx = e.clientX - rect.left, ly = e.clientY - rect.top;
      if ($('dgWireMode').value === 'inplane' && c._wireHit) {
        const { cx, cy, half } = c._wireHit;
        const dists = [
          ['dgW1', Math.abs(lx - (cx - half))],
          ['dgW2', Math.abs(lx - (cx + half))],
          ['dgW3', Math.abs(ly - (cy - half))],
          ['dgW4', Math.abs(ly - (cy + half))]
        ].sort((a, b) => a[1] - b[1]);
        if (dists[0][1] < 28) {
          const inp = $(dists[0][0]);
          if (isNum(parseFloat(inp.value))) inp.value = -parseFloat(inp.value);
          drawDgWires();
        }
        return;
      }
      if (!c._xform) return;
      const wx = snap(c._xform.invX(lx)), wy = snap(c._xform.invY(ly));
      const act = $('dgWirePerpClick').value, Im = Math.abs(num('dgWirePerpI') || 1);
      if (act === 'probe') $('dgWireProbe').value = `${wx}, ${wy}`;
      else if (act === 'in' || act === 'out') {
        const cur = $('dgWirePerpList').value.trim();
        $('dgWirePerpList').value = (cur ? cur + '\n' : '') + `${act === 'out' ? Im : -Im}, ${wx}, ${wy}`;
      } else if (act === 'del') {
        const lines = $('dgWirePerpList').value.trim().split('\n').filter(Boolean).map(l => { const p = l.split(/[,\s]+/).map(Number); return { I: p[0], x: p[1], y: p[2] }; });
        if (lines.length) {
          let best = 0, bd = 1e9;
          lines.forEach((wr, i) => { const d = Math.hypot(wr.x - wx, wr.y - wy); if (d < bd) { bd = d; best = i; } });
          lines.splice(best, 1);
          $('dgWirePerpList').value = lines.map(wr => `${wr.I}, ${wr.x}, ${wr.y}`).join('\n');
        }
      }
      drawDgWires();
    });

    $('dgAngCanvas').addEventListener('click', e => {
      const c = $('dgAngCanvas'), xf = c._xform; if (!xf) return;
      const rect = c.getBoundingClientRect();
      const wx = snap(xf.invX(e.clientX - rect.left)), wy = snap(xf.invY(e.clientY - rect.top));
      if ($('dgAngMode').value === 'del') {
        const lines = $('dgAngList').value.trim().split('\n').filter(Boolean);
        if (lines.length) {
          let best = 0, bd = 1e9;
          lines.forEach((l, i) => { const p = l.split(/[,\s]+/); const d = Math.hypot(+p[2] - wx, +p[3] - wy); if (d < bd) { bd = d; best = i; } });
          lines.splice(best, 1); $('dgAngList').value = lines.join('\n'); drawDgAng();
        }
        return;
      }
      if (!dgAngPending) {
        dgAngPending = { x: wx, y: wy };
        $('dgAngHint').textContent = `Particle placed at (${wx}, ${wy}) — now click where its velocity arrow points!`;
        drawDgAng();
      } else {
        const vx = snap(wx - dgAngPending.x), vy = snap(wy - dgAngPending.y);
        const count = $('dgAngList').value.trim().split('\n').filter(Boolean).length;
        const lbl = String.fromCharCode(65 + (count % 26));
        const cur = $('dgAngList').value.trim();
        $('dgAngList').value = (cur ? cur + '\n' : '') + `${lbl}, 1, ${dgAngPending.x}, ${dgAngPending.y}, ${vx}, ${vy}`;
        dgAngPending = null;
        $('dgAngHint').textContent = 'Click grid to place a particle position (snaps to 0.25), then click velocity arrow tip.';
        drawDgAng();
      }
    });

    const mech = MechanicsBuilder($('dg-mech'), { colors: kit.colors, presets: this.mechanics });
    const graph = GraphBuilder($('dg-graph'), { colors: kit.colors, presets: this.graphs });
    const figures = FigurePads(root, { colors: kit.colors, data: this.figures });

    return {
      draw: {
        'dg-elec': drawDgElec, 'dg-wires': drawDgWires, 'dg-btraj': drawDgBtraj,
        'dg-ang': drawDgAng, 'dg-torque': drawDgTorque, 'dg-fbd': drawDgFbd,
        'dg-kin': drawDgKin, 'dg-pulley': drawDgPulley, 'dg-orbit': drawDgOrbit,
        'dg-induct': drawDgInduct, 'dg-efield': () => { drawDgEfield(); drawDgThermo(); },
        'dg-mech': mech.draw, 'dg-graph': graph.draw, ...figures.draw,
      },
      actions: { calcBBox, clearDgAng, clearDgElec, drawDgAng, drawDgBtraj, drawDgEfield, drawDgElec, drawDgFbd, drawDgInduct, drawDgKin, drawDgOrbit, drawDgPulley, drawDgThermo, drawDgTorque, drawDgWires, presetDgAng2024Q10, presetDgBt2024Q21, presetDgBt2024Q25, presetDgBt2025Q21, presetDgBtTrainQ20, presetDgElec2025Q19, presetDgElecW1Ex1, presetDgElecW2Ex1, presetDgElecW2Ex6, presetDgFbd2024Q7, presetDgFbd2025Jun13, presetDgFbd2025Q6, presetDgInd2024Q26, presetDgInd2025Jun24, presetDgInd2025Q23, presetDgKin2025Q3, presetDgKin2026Q5, presetDgMoi2017, presetDgMoi2026, presetDgOrb2024Q9, presetDgPul2024Q5, presetDgPul2026Q7, presetDgTq2025Q9, presetDgWire2025Q20, presetDgWireW4Ex3, presetDgWireW4Ex4, presetDgWireW4Ex6, presetDgXvaBird, presetDgXvaThrow, toggleDgKinMode, toggleDgPulMode, toggleDgTqMode, toggleDgWireMode },
    };
  },
};
