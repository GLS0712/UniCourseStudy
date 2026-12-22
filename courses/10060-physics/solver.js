// The 10060 Physics solver: calculators for every topic, which pick the formula from the values you fill in
// and leave blank, with units on the inputs, plus constants, a unit converter, the Danish-English glossary,
// a calculator and the past exams worked through. The tool around it is features/solver/solver.js.
//
// Made from Physics_solver.html. The functions are plain globals because the buttons in the page call them
// by name (onclick="calcSuvat()"). Everything starts in svInit() at the bottom.
const SOLVER_HTML = `
<div class="app-shell">
  <aside class="sidebar" id="sidebar">
    <div class="search-wrap">
      <label for="globalSearch">Search</label>
      <input id="globalSearch" class="search-input" type="search" placeholder="Calculators, formulas, Danish words, exam questions" autocomplete="off" />
      <span class="search-kbd">Ctrl+K</span>
      <div id="searchResults" class="search-results"></div>
    </div>
    <button class="btn main" id="openScratchBtn" type="button">Calculator</button>
    <nav aria-label="Solver topics">
      <div class="nav-group">Reference</div>
      <button class="nav-btn active" aria-current="true" data-mod="mod-overview"><span>Constants, units &amp; glossary</span><span class="nav-code">00</span></button>
      <button class="nav-btn" data-mod="mod-exam"><span>Past exams, solved</span><span class="nav-code">EX</span></button>

      <div class="nav-group">Spring: mechanics &amp; data</div>
      <button class="nav-btn" data-mod="mod-kinematics"><span>Kinematics 1D &amp; 2D</span><span class="nav-code">L1–2</span></button>
      <button class="nav-btn" data-mod="mod-uncertainty"><span>Uncertainty &amp; dimensions</span><span class="nav-code">L3–4</span></button>
      <button class="nav-btn" data-mod="mod-forces"><span>Forces, friction &amp; drag</span><span class="nav-code">L5–6</span></button>
      <button class="nav-btn" data-mod="mod-ode"><span>Equations of motion &amp; oscillations</span><span class="nav-code">L7</span></button>
      <button class="nav-btn" data-mod="mod-energy"><span>Work, energy &amp; collisions</span><span class="nav-code">L8–10</span></button>
      <button class="nav-btn" data-mod="mod-rotation"><span>Rotation, torque &amp; flywheels</span><span class="nav-code">L11–13</span></button>

      <div class="nav-group">Fall: thermo, gravitation &amp; EM</div>
      <button class="nav-btn" data-mod="mod-thermo1"><span>Heat, gas &amp; kinetic theory</span><span class="nav-code">E1–2</span></button>
      <button class="nav-btn" data-mod="mod-thermo2"><span>pV cycles, engines &amp; entropy</span><span class="nav-code">E3–5</span></button>
      <button class="nav-btn" data-mod="mod-grav"><span>Gravitation &amp; orbits</span><span class="nav-code">E6</span></button>
      <button class="nav-btn" data-mod="mod-elec"><span>Electrostatics &amp; circuits</span><span class="nav-code">E7–8</span></button>
      <button class="nav-btn" data-mod="mod-mag"><span>Magnetism, induction &amp; motors</span><span class="nav-code">E9–12</span></button>
    </nav>
    <div class="g-toggle-box">
      <label for="globalG"><span>g used everywhere</span><span class="mono" id="gBadge">9.82 m/s²</span></label>
      <select id="globalG">
        <option value="9.82" selected>9.82 m/s² (Denmark, course value)</option>
        <option value="9.81">9.81 m/s²</option>
        <option value="9.80665">9.80665 m/s² (standard)</option>
        <option value="9.8">9.8 m/s²</option>
      </select>
    </div>
  </aside>

  <div class="sv-main" id="mainWorkspace">
    <section class="module active" id="mod-overview">
      <div class="mod-header">
        <div>
          <h1>Constants, units &amp; glossary</h1>
          <p>The course's values (the same as <code>constants.py</code>), a unit converter, SI prefixes and the Danish–English word list.</p>
        </div>
        <span class="mod-lectures">4-hour exam · all aids except internet</span>
      </div>

      <div class="callout ok">
        <strong>Exam strategy:</strong> No negative marking for wrong answers, so answer every question. Some multiple-choice questions have <strong>more than one correct option</strong>. Always check: (1) kelvin vs °C, (2) radians vs degrees, (3) dependent vs independent uncertainties, (4) the sign of the charge (<code>q = −e</code> for electrons) in the right-hand rule.
      </div>

      <label class="ov-filter">
        <span>Find a constant, prefix or word</span>
        <input id="ovFilter" type="search" placeholder="e.g. kraftmoment, permittivity, kWh, mu0" autocomplete="off" />
        <small id="ovCount"></small>
      </label>

      <div class="card">
          <div class="card-head">
            <h2 class="card-title">Physical constants</h2>
            <span class="card-sub">Click a symbol to use it in the calculator</span>
          </div>
          <div class="tbl-wrap">
            <table class="data-tbl" id="constantsTable">
              <thead><tr><th>Constant</th><th>Symbol</th><th>Value</th><th>Unit</th><th>In Python</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>


      <div class="grid-2" style="margin-top:16px">
          <div class="card">
            <div class="card-head">
              <h2 class="card-title">Unit converter</h2>
              <span class="card-sub">Converts as you type</span>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="ucCat">Quantity</label>
                <select id="ucCat">
                  <option value="length">Length</option>
                  <option value="area">Area</option>
                  <option value="volume">Volume</option>
                  <option value="mass">Mass</option>
                  <option value="time">Time</option>
                  <option value="speed">Speed</option>
                  <option value="angle">Angle / angular speed</option>
                  <option value="force">Force</option>
                  <option value="pressure">Pressure</option>
                  <option value="energy">Energy</option>
                  <option value="power">Power</option>
                  <option value="temp">Temperature</option>
                  <option value="charge">Charge</option>
                  <option value="bfield">Magnetic field</option>
                </select>
              </div>
              <div class="field">
                <label for="ucVal">Value</label>
                <input id="ucVal" type="text" inputmode="decimal" value="1" />
              </div>
              <div class="field">
                <label for="ucFrom">From</label>
                <select id="ucFrom"></select>
              </div>
              <div class="field">
                <label for="ucTo">To</label>
                <select id="ucTo"></select>
              </div>
            </div>
            <div class="btn-row"><button class="btn btn-sm" id="ucSwap" type="button">Swap ⇄</button></div>
            <div class="out-box ok" id="ucOut"></div>
            <div class="uc-all" id="ucAll"></div>
          </div>

          <div class="card">
            <div class="card-head">
              <h2 class="card-title">SI prefixes</h2>
            </div>
            <div class="tbl-wrap">
              <table class="data-tbl" id="prefixTable">
                <thead><tr><th>Prefix</th><th>Symbol</th><th>Factor</th><th>Prefix</th><th>Symbol</th><th>Factor</th></tr></thead>
                <tbody class="mono">
                  <tr><td>peta</td><td>P</td><td>10¹⁵</td><td>deci</td><td>d</td><td>10⁻¹</td></tr>
                  <tr><td>tera</td><td>T</td><td>10¹²</td><td>centi</td><td>c</td><td>10⁻²</td></tr>
                  <tr><td>giga</td><td>G</td><td>10⁹</td><td>milli</td><td>m</td><td>10⁻³</td></tr>
                  <tr><td>mega</td><td>M</td><td>10⁶</td><td>micro</td><td>µ</td><td>10⁻⁶</td></tr>
                  <tr><td>kilo</td><td>k</td><td>10³</td><td>nano</td><td>n</td><td>10⁻⁹</td></tr>
                  <tr><td>hecto</td><td>h</td><td>10²</td><td>pico</td><td>p</td><td>10⁻¹²</td></tr>
                  <tr><td>deca</td><td>da</td><td>10¹</td><td>femto</td><td>f</td><td>10⁻¹⁵</td></tr>
                </tbody>
              </table>
            </div>
          </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-head">
          <h2 class="card-title">Danish ↔ English glossary</h2>
          <span class="card-sub">The course's official word list (ordliste) and the terms from the lecture slides</span>
        </div>
        <div class="tbl-wrap">
          <table class="data-tbl" id="glossaryTable">
            <thead><tr><th>Danish (slides)</th><th>English (exam)</th><th>Notes</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ==================== MODULE 01: KINEMATICS 1D & 2D ==================== -->
    <section class="module" id="mod-kinematics">
      <div class="mod-header">
        <div>
          <h1>Kinematics — 1D, Graph Integration, 2D Projectile &amp; Circular</h1>
          <p>Constant acceleration (SUVAT), piecewise a(t)/v(t) area integration, arbitrary-height projectiles, circular &amp; relative motion.</p>
        </div>
        <span class="mod-lectures">Spring L1 &amp; L2 • OpenStax Ch. 3–4</span>
      </div>

      <div class="grid-2">
        <!-- SUVAT 1D WITH UNITS -->
        <div class="card" data-card="suvat">
          <div class="card-head">
            <h2 class="card-title">1D Constant Acceleration (SUVAT) Solver (Unit-Aware)</h2>
            <span class="card-sub">Leave unknowns blank — enter any 3 of (Δx, v₀, v, a, t) in any units!</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>x₀</label>
              <div class="input-unit-row"><input id="suvX0" type="number" step="any" value="0" /><select id="suvX0u"><option value="1" selected>m</option><option value="1e3">km</option><option value="1e-2">cm</option><option value="1e-3">mm</option></select></div>
            </div>
            <div class="field"><label>x (final)</label>
              <div class="input-unit-row"><input id="suvX" type="number" step="any" placeholder="blank" /><select id="suvXu"><option value="1" selected>m</option><option value="1e3">km</option><option value="1e-2">cm</option><option value="1e-3">mm</option></select></div>
            </div>
            <div class="field"><label>v₀</label>
              <div class="input-unit-row"><input id="suvV0" type="number" step="any" value="10" /><select id="suvV0u"><option value="1" selected>m/s</option><option value="0.2777777778">km/h</option><option value="0.01">cm/s</option></select></div>
            </div>
            <div class="field"><label>v (final)</label>
              <div class="input-unit-row"><input id="suvV" type="number" step="any" value="0" /><select id="suvVu"><option value="1" selected>m/s</option><option value="0.2777777778">km/h</option><option value="0.01">cm/s</option></select></div>
            </div>
            <div class="field"><label>a</label>
              <div class="input-unit-row"><input id="suvA" type="number" step="any" value="-2" /><select id="suvAu"><option value="1" selected>m/s²</option><option value="g">g</option><option value="0.01">cm/s²</option></select></div>
            </div>
            <div class="field"><label>t</label>
              <div class="input-unit-row"><input id="suvT" type="number" step="any" placeholder="blank" /><select id="suvTu"><option value="1" selected>s</option><option value="60">min</option><option value="3600">h</option><option value="1e-3">ms</option></select></div>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcSuvat()">Solve SUVAT</button>
            <button class="btn btn-sm" onclick="preset2025Q7()">Dec 2025 Q7 (280 km/h)</button>
            <button class="btn btn-sm" onclick="preset2025Q16()">Dec 2025 Q16 (20 cm)</button>
            <button class="btn btn-sm" onclick="clearInputs(['suvX','suvV0','suvV','suvA','suvT']); document.getElementById('suvX0').value=0;">Clear</button>
          </div>
          <div class="out-box" id="suvOut"></div>
          <canvas id="suvCanvas" class="plot"></canvas>
        </div>

        <!-- Piecewise Graph Integrator (a(t)->v(t)->x(t) AND v(t)->x(t)!) -->
        <div class="card" data-card="graph-integrator">
          <div class="card-head">
            <h2 class="card-title">Piecewise Graph Integrator — a(t) → v(t) &amp; Distance x, or v(t) → x</h2>
            <span class="card-sub">Supports step jumps (repeat t) &amp; ramps — solves Dec 2025 Q2 &amp; Dec 2024 Q1!</span>
          </div>
          <div class="form-grid" style="margin-bottom:8px">
            <div class="field"><label>What is the y-axis?</label>
              <select id="graphMode">
                <option value="at" selected>a(t) Acceleration (m/s²) → v(t) &amp; Distance x!</option>
                <option value="vt">v(t) Velocity (m/s) → Displacement &amp; Distance x</option>
              </select>
            </div>
            <div class="field"><label>Initial position x₀ <span class="unit">m</span></label><input id="graphX0" type="number" step="any" value="0" /></div>
          </div>
          <div class="field">
            <label>Vertices: one <code>t, y</code> per line (for step jumps, repeat same <code>t</code> on two lines!)</label>
            <textarea id="graphPts" rows="5">0, 1.0
1, 1.0
1, 0.5
2, 0.5</textarea>
          </div>
          <div class="form-grid" style="margin-top:8px">
            <div class="field"><label>Known initial v₀ (or x₀ in v-t)</label><input id="graphInit" type="number" step="any" value="0" placeholder="blank if final known" /></div>
            <div class="field"><label>Known final v_f (if v₀ blank)</label><input id="graphFinal" type="number" step="any" placeholder="optional" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcGraphIntegral()">Integrate Graph</button>
            <button class="btn btn-sm" onclick="preset2025Q2()">Dec 2025 Q2 (Step a-t)</button>
            <button class="btn btn-sm" onclick="presetQ1()">Dec 2024 Q1 (Tri a-t)</button>
          </div>
          <div class="out-box" id="graphOut"></div>
          <canvas id="graphCanvas" class="plot"></canvas>
        </div>
      </div>

      <!-- Two-Object 1D Catch-Up / Meeting Solver (June 2026 Q2 & June 2025 Q4) -->
      <div class="card" data-card="catch-up" style="margin-top:16px">
        <div class="card-head">
          <h2 class="card-title">Two-Object 1D Catch-Up / Meeting Solver (x₁(t) = x₂(t))</h2>
          <span class="card-sub">Solves bike vs motorcycle (June 2026 Q2) &amp; two-ball vertical throw/drop (June 2025 Q4)!</span>
        </div>
        <div class="form-grid">
          <div class="field"><label>Obj 1: x₁₀ <span class="unit">m</span></label><input id="m1X0" type="number" step="any" value="0" /></div>
          <div class="field"><label>Obj 1: v₁₀ <span class="unit">m/s</span></label><input id="m1V0" type="number" step="any" value="6" /></div>
          <div class="field"><label>Obj 1: a₁ <span class="unit">m/s²</span></label><input id="m1A" type="number" step="any" value="0" /></div>
          <div class="field"><label>Obj 2: x₂₀ <span class="unit">m</span></label><input id="m2X0" type="number" step="any" value="0" /></div>
          <div class="field"><label>Obj 2: v₂₀ <span class="unit">m/s</span></label><input id="m2V0" type="number" step="any" value="0" /></div>
          <div class="field"><label>Obj 2: a₂ <span class="unit">m/s²</span></label><input id="m2A" type="number" step="any" value="0.5" /></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" onclick="calcMeet1D()">Solve Meeting Time &amp; Position</button>
          <button class="btn btn-sm" onclick="presetMeet2025()">June 2025 Q4 (Ball Up 50 m/s vs Drop 100 m)</button>
        </div>
        <div class="out-box" id="meetOut"></div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- 2D Projectile -->
        <div class="card" data-card="projectile">
          <div class="card-head">
            <h2 class="card-title">2D Projectile Motion (Arbitrary Launch &amp; Landing Height)</h2>
            <span class="card-sub">No air drag (for drag, use L7 ODE Solver)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>v₀ <span class="unit">m/s</span></label><input id="projV0" type="number" step="any" value="25" /></div>
            <div class="field"><label>Launch angle θ₀ <span class="unit">deg</span></label><input id="projAng" type="number" step="any" value="40" /></div>
            <div class="field"><label>Initial height y₀ <span class="unit">m</span></label><input id="projY0" type="number" step="any" value="0" /></div>
            <div class="field"><label>Landing height y_f <span class="unit">m</span></label><input id="projYf" type="number" step="any" value="0" /></div>
            <div class="field"><label>Query at time t <span class="unit">s (opt)</span></label><input id="projTq" type="number" step="any" placeholder="optional" /></div>
            <div class="field"><label>Query at x <span class="unit">m (opt)</span></label><input id="projXq" type="number" step="any" placeholder="optional" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcProjectile()">Calculate Trajectory</button>
          </div>
          <div class="out-box" id="projOut"></div>
          <canvas id="projCanvas" class="plot"></canvas>
        </div>

        <!-- Circular & Relative Motion -->
        <div class="card" data-card="circular-relative">
          <div class="card-head">
            <h2 class="card-title">Circular Motion &amp; 2D Relative Velocity</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>Radius r <span class="unit">m</span></label><input id="circR" type="number" step="any" value="2" /></div>
            <div class="field"><label>Speed v <span class="unit">m/s</span></label><input id="circV" type="number" step="any" value="6" /></div>
            <div class="field"><label>OR Period T <span class="unit">s</span></label><input id="circT" type="number" step="any" placeholder="optional" /></div>
            <div class="field"><label>Tangential a_t <span class="unit">m/s²</span></label><input id="circAt" type="number" step="any" value="0" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcCircular()">Compute Circular</button>
          </div>
          <div class="out-box" id="circOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:16px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:8px">Relative Velocity: v_PS = v_PS' + v_S'S</div>
          <div class="form-grid">
            <div class="field"><label>v_PS' (x, y) <span class="unit">m/s</span></label><input id="rel1" type="text" value="10, 0" /></div>
            <div class="field"><label>v_S'S (x, y) <span class="unit">m/s</span></label><input id="rel2" type="text" value="0, 4" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" onclick="calcRelative()">Add Vectors</button>
          </div>
          <div class="out-box" id="relOut"></div>
        </div>
      </div>

      <details class="note-block" open>
        <summary>Complete Notes &amp; Formulas — Kinematics 1D &amp; 2D</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">General 1D Calculus Relations</div><div class="f-eq">v(t) = v₀ + ∫a(t)dt &nbsp;|&nbsp; x(t) = x₀ + ∫v(t)dt</div><div class="f-note">Signed area under a(t) graph equals Δv = v(t₂) − v(t₁). Signed area under v(t) equals Δx.</div></div>
            <div class="f-card"><div class="f-name">4 Constant-Acceleration Equations</div><div class="f-eq">v = v₀ + at &nbsp;|&nbsp; x = x₀ + ½(v₀+v)t<br>x = x₀ + v₀t + ½at² &nbsp;|&nbsp; v² = v₀² + 2a(x−x₀)</div><div class="f-note">Valid ONLY when acceleration a is constant!</div></div>
            <div class="f-card"><div class="f-name">2D Projectile (Level Ground y = y₀)</div><div class="f-eq">T_tof = 2v₀sinθ/g &nbsp;|&nbsp; H = (v₀sinθ)²/(2g)<br>R = v₀²sin(2θ)/g</div><div class="f-note">Max range at θ = 45° (level ground). General trajectory: y(x) = y₀ + x·tanθ − g·x² / (2v₀²cos²θ).</div></div>
            <div class="f-card"><div class="f-name">Circular Motion</div><div class="f-eq">v = 2πr/T = ωr &nbsp;|&nbsp; a_c = v²/r = ω²r<br>a_t = dv/dt = rα &nbsp;|&nbsp; |a| = √(a_c² + a_t²)</div><div class="f-note">Centripetal acceleration always points radially inward toward the center!</div></div>
          </div>
          <div class="callout trap"><strong>Common Exam Trap:</strong> On an a(t) graph (like Q1), if a car brakes to a stop (v_f = 0) with negative acceleration area Δv = −9 m/s, then v_f − v₀ = −9 ⇒ v₀ = +9 m/s (positive, not negative!).</div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 02: UNCERTAINTY & DIMENSIONAL ANALYSIS ==================== -->
    <section class="module" id="mod-uncertainty">
      <div class="mod-header">
        <div>
          <h1>Uncertainty, Error Propagation, Statistics &amp; Dimensional Analysis</h1>
          <p>Symbolic/numerical partial-derivative propagation (independent vs dependent), DTU 1-2-3 rounding rule, SDOM, Z-score, and natural scales.</p>
        </div>
        <span class="mod-lectures">Spring L3 &amp; L4 • Exam Q2 &amp; Q3</span>
      </div>

      <div class="card" data-card="error-propagation">
        <div class="card-head">
          <h2 class="card-title">General Error Propagation Engine (Supports <code>%</code> &amp; Unknown Values <code>?</code>!)</h2>
          <span class="card-sub">Independent (quadrature) &amp; Dependent (worst-case) + Relative % + Error Components + DTU 1-2-3 Rounding</span>
        </div>
        <div class="field">
          <label>Formula f(vars) — supports + - * / ^, sin, cos, tan, sqrt, log, ln, exp, pi (angles in rad unless <code>*pi/180</code>)</label>
          <input id="errExpr" type="text" value="rho * l / A" />
        </div>
        <div class="field" style="margin-top:10px">
          <label>Variables (one per line: <code>name = value, unc</code> OR <code>name = ?, 2%</code> when value is unknown &amp; uncertainty is relative %!)</label>
          <textarea id="errVars" rows="4">rho = ?, 1%
l = ?, 2%
A = ?, 2%</textarea>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" onclick="calcErrorProp()">Propagate Uncertainty</button>
          <button class="btn btn-sm" onclick="presetErr2025Q4()">Dec 2025 Q4 (1%, 2%, 2%)</button>
          <button class="btn btn-sm" onclick="presetErrQ2()">Dec 2024 Q2 (Shared L!)</button>
          <button class="btn btn-sm" onclick="presetErrSlope()">L3 Slide: a = g·sin(θ)</button>
          <button class="btn btn-sm" onclick="presetErrArea()">L3 Slide: Area b·d</button>
          <button class="btn btn-sm" onclick="presetErrOhm()">L3 Slide: R = V/I</button>
        </div>
        <div class="out-box" id="errOut"></div>
      </div>

      <!-- NEW: Multi-Instrument Reading & Uncertainty Comparator (Dec 2025 Q5!) -->
      <div class="grid-2" style="margin-top:16px">
        <div class="card" data-card="instruments">
          <div class="card-head">
            <h2 class="card-title">Multi-Instrument Reading &amp; Uncertainty Comparator</h2>
            <span class="card-sub">Compare random (s) vs systematic (bias) across instruments — Solves Dec 2025 Q5!</span>
          </div>
          <div class="field">
            <label>One instrument per line: <code>Name: v1, v2, v3, ...</code> (first line = Reliable Reference by default)</label>
            <textarea id="multiInstData" rows="4">A: 1.1, 1.2, 1.1, 1.2, 1.0
B: 1.8, 0.73, 0.42, 1.5, 1.7
C: 1.05, 2.2, 0.40, 1.25, 0.60, 0.50, 1.7</textarea>
          </div>
          <div class="form-grid" style="margin-top:8px">
            <div class="field"><label>Optional True Value (overrides 1st line ref)</label><input id="multiInstTrue" type="number" step="any" placeholder="blank = use 1st line" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcMultiInst()">Compare Instruments</button>
            <button class="btn btn-sm" onclick="preset2025Q5()">Dec 2025 Q5</button>
          </div>
          <div class="out-box" id="multiInstOut"></div>
        </div>

        <!-- NEW: Power-Law & Linear Regression Curve Fitter (June 2025 Q3!) -->
        <div class="card" data-card="curve-fit">
          <div class="card-head">
            <h2 class="card-title">Power-Law (y = A·xᵖ) &amp; Linear (y = m·x + b) Data Fitter</h2>
            <span class="card-sub">Finds scaling exponent p via log-log regression — Solves June 2025 Q3!</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>x values (comma/space sep)</label><input id="fitX" type="text" value="1, 2, 4, 8, 16" /></div>
            <div class="field"><label>y values (comma/space sep)</label><input id="fitY" type="text" value="2.0, 2.83, 4.0, 5.66, 8.0" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcCurveFit()">Fit Linear &amp; Power Law</button>
          </div>
          <div class="out-box" id="fitOut"></div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- Measurement Series & Z-Score -->
        <div class="card" data-card="measurement-series">
          <div class="card-head">
            <h2 class="card-title">Measurement Series (Mean, Std, SDOM) &amp; Instrument Error</h2>
          </div>
          <div class="field">
            <label>Data series (comma or space separated)</label>
            <textarea id="statData" rows="2">1.2, 1.3, 1.4, 1.15, 1.3</textarea>
          </div>
          <div class="form-grid" style="margin-top:8px">
            <div class="field"><label>Systematic δ_sys <span class="unit">optional</span></label><input id="statSys" type="number" step="any" value="0" /></div>
            <div class="field"><label>Test new value x_new <span class="unit">Z-score</span></label><input id="statNew" type="number" step="any" placeholder="optional" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcStats()">Analyze Series</button>
          </div>
          <div class="out-box" id="statOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:14px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:8px">Compare Two Measurements (Standard Score) &amp; Analog/Digital Width</div>
          <div class="form-grid">
            <div class="field"><label>x ± δx</label><input id="cmpX" type="text" value="9.75, 0.08" /></div>
            <div class="field"><label>y ± δy</label><input id="cmpY" type="text" value="9.82, 0.01" /></div>
            <div class="field"><label>Scale Interval Width</label><input id="instW" type="number" step="any" value="0.1" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" onclick="calcCompare()">Compare &amp; Instrument δ</button>
          </div>
          <div class="out-box" id="cmpOut"></div>
        </div>

        <!-- Dimensional Analysis & Natural Scales (Exam Q3!) -->
        <div class="card" data-card="dimensions">
          <div class="card-head">
            <h2 class="card-title">Dimensional Analysis &amp; Natural Scales Solver</h2>
            <span class="card-sub">Check expression units &amp; solve dimensional matrix [M, L, T]</span>
          </div>
          <div class="field">
            <label>Check dimensions of ANY expression (e.g. <code>v^2/g</code>, <code>v/g</code>, <code>sqrt(l/g)</code>, <code>m*g/(B*l)</code>)</label>
            <input id="dimExpr" type="text" value="v^2 / g" />
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcDimCheck()">Check Dimensions</button>
            <button class="btn btn-sm" onclick="document.getElementById('dimExpr').value='v/g'; calcDimCheck();">v/g</button>
            <button class="btn btn-sm" onclick="document.getElementById('dimExpr').value='v^2/g'; calcDimCheck();">v²/g</button>
            <button class="btn btn-sm" onclick="document.getElementById('dimExpr').value='m*g/(B*l)'; calcDimCheck();">mg/(Bl)</button>
          </div>
          <div class="out-box" id="dimCheckOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:14px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Solve Natural Scale X = Aᵃ · Bᵇ · Cᶜ (e.g., find Time or Length scale from v, g)</div>
          <div class="form-grid">
            <div class="field"><label>Target Dimension</label>
              <select id="dimTarget">
                <option value="0,1,0">Length [L]</option>
                <option value="0,0,1">Time [T]</option>
                <option value="1,0,0">Mass [M]</option>
                <option value="0,1,-1">Speed [L·T⁻¹]</option>
                <option value="0,1,-2">Acceleration [L·T⁻²]</option>
                <option value="1,1,-2">Force [M·L·T⁻²]</option>
                <option value="1,2,-2">Energy [M·L²·T⁻²]</option>
              </select>
            </div>
            <div class="field"><label>Base Vars (2 or 3, comma sep)</label><input id="dimBases" type="text" value="v, g" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" onclick="calcNaturalScale()">Find Natural Scale</button>
            <button class="btn btn-sm" onclick="document.getElementById('dimBases').value='m, g, k_lin'; calcNaturalScale();">L4 Drag (m, g, k_lin)</button>
          </div>
          <div class="out-box" id="dimScaleOut"></div>
        </div>
      </div>

      <details class="note-block" open>
        <summary>Complete Notes &amp; Exam Traps — Uncertainty &amp; Dimensional Analysis</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">DTU 1-2-3 Rounding Rule</div><div class="f-eq">First sig fig of δx is 1, 2, or 3 → keep 2 sig figs<br>First sig fig is 4–9 → keep 1 sig fig</div><div class="f-note">Match decimal places of best estimate x to δx! Example: 0.2652 ± 0.0260 → 0.265 ± 0.026.</div></div>
            <div class="f-card"><div class="f-name">Independent vs Dependent (CRITICAL!)</div><div class="f-eq">Indep: δf = √[ Σ (∂f/∂xᵢ · δxᵢ)² ]<br>Dep (worst-case): δf = Σ |∂f/∂xᵢ| · δxᵢ</div><div class="f-note"><strong>EXAM TRAP (Q2):</strong> If the SAME measured quantity L appears in two terms (e.g., v₁=L/t₁ and v₂=L/t₂), write f directly in terms of L BEFORE propagating! That automatically treats the shared variable L as correlated!</div></div>
            <div class="f-card"><div class="f-name">Statistics &amp; Distributions</div><div class="f-eq">s_x = √[ Σ(xᵢ−x̄)² / (N−1) ] &nbsp;|&nbsp; δx̄ = s_x / √N<br>Analog (triangle): width / √24<br>Digital (uniform): width / √12</div><div class="f-note">Combined random + systematic: δx = √(δx_rand² + δx_sys²). Normal dist: 1σ=68%, 2σ=95%, 3σ=99.7%.</div></div>
            <div class="f-card"><div class="f-name">Z-Score (Standard Score)</div><div class="f-eq">z = |x − y| / √(δx² + δy²)</div><div class="f-note">z &lt; 2: Good agreement • 2 &lt; z &lt; 3: Grey zone • z &gt; 3: Reject / significant discrepancy.</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 03: FORCES, FRICTION, SPRINGS & DRAG ==================== -->
    <section class="module" id="mod-forces">
      <div class="mod-header">
        <div>
          <h1>Forces, Newton's Laws, Friction, Pulleys, Springs &amp; Drag</h1>
          <p>Inclined planes, rough table + hanging mass pulleys, elevators, springs, fluid drag, and conical pendulum / banked curves.</p>
        </div>
        <span class="mod-lectures">Spring L5 &amp; L6 • Exam Q5, Q6 &amp; Q7</span>
      </div>

      <div class="grid-2">
        <!-- Inclined Plane -->
        <div class="card" data-card="incline">
          <div class="card-head">
            <h2 class="card-title">Inclined Plane with Static &amp; Kinetic Friction</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="incM" type="number" step="any" value="5" /></div>
            <div class="field"><label>Angle θ <span class="unit">deg</span></label><input id="incAng" type="number" step="any" value="30" /></div>
            <div class="field"><label>Static μ_s</label><input id="incMus" type="number" step="any" value="0.4" /></div>
            <div class="field"><label>Kinetic μ_k</label><input id="incMuk" type="number" step="any" value="0.3" /></div>
            <div class="field"><label>Applied F_up slope <span class="unit">N</span></label><input id="incF" type="number" step="any" value="0" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcIncline()">Solve Incline</button></div>
          <div class="out-box" id="incOut"></div>
        </div>

        <!-- Table-Pulley & Atwood & Elevator -->
        <div class="card" data-card="pulley-atwood">
          <div class="card-head">
            <h2 class="card-title">Table-Pulley, Atwood Machine &amp; Elevator</h2>
            <span class="card-sub">Directly explains Exam Q5 (reversing friction) &amp; Q6</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>System Type</label>
              <select id="pulType">
                <option value="table">Rough Table m₁ + Hanging m₂ (Q5 / Rep p.7)</option>
                <option value="atwood">Atwood Machine (m₁ left, m₂ right)</option>
                <option value="elevator">Elevator Tension (M + N·m, accel a)</option>
              </select>
            </div>
            <div class="field"><label>m₁ (table / left / M_elev) <span class="unit">kg</span></label><input id="pulM1" type="number" step="any" value="4" /></div>
            <div class="field"><label>m₂ (hanging / right / m_person) <span class="unit">kg</span></label><input id="pulM2" type="number" step="any" value="2" /></div>
            <div class="field"><label>μ_k (table) OR a_elev <span class="unit">m/s²</span></label><input id="pulMu" type="number" step="any" value="0.2" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcPulley()">Solve System</button></div>
          <div class="out-box" id="pulOut"></div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- Drag & Terminal Velocity -->
        <div class="card" data-card="drag">
          <div class="card-head">
            <h2 class="card-title">Air/Fluid Drag &amp; Terminal Velocity</h2>
            <span class="card-sub">Quadratic (½ρC_D A v²) &amp; Stokes (6πηrv)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="drgM" type="number" step="any" value="75" /></div>
            <div class="field"><label>Fluid density ρ <span class="unit">kg/m³</span></label><input id="drgRho" type="number" step="any" value="1.225" /></div>
            <div class="field"><label>Drag coeff C_D</label><input id="drgCd" type="number" step="any" value="0.9" /></div>
            <div class="field"><label>Area A <span class="unit">m²</span></label><input id="drgA" type="number" step="any" value="0.5" /></div>
            <div class="field"><label>Slope angle θ <span class="unit">deg (90=free fall)</span></label><input id="drgAng" type="number" step="any" value="90" /></div>
            <div class="field"><label>Speed v (to eval F_d) <span class="unit">m/s</span></label><input id="drgV" type="number" step="any" value="20" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcDrag()">Calculate Drag &amp; v_t</button></div>
          <div class="out-box" id="drgOut"></div>
        </div>

        <!-- Conical Pendulum / Rotor / Springs -->
        <div class="card" data-card="conical-springs">
          <div class="card-head">
            <h2 class="card-title">Conical Pendulum, Rotor Wall &amp; Springs</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>String L / Rotor R <span class="unit">m</span></label><input id="conL" type="number" step="any" value="1.5" /></div>
            <div class="field"><label>Angle θ (conical) <span class="unit">deg</span></label><input id="conAng" type="number" step="any" value="30" /></div>
            <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="conM" type="number" step="any" value="2" /></div>
            <div class="field"><label>Rotor μ_s (wall)</label><input id="conMu" type="number" step="any" value="0.4" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcConical()">Solve Circular Dynamics</button></div>
          <div class="out-box" id="conOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Spring System (Two-End Stretch Q7 / Series / Parallel)</div>
          <div class="form-grid">
            <div class="field"><label>k₁ <span class="unit">N/m</span></label><input id="sprK1" type="number" step="any" value="100" /></div>
            <div class="field"><label>k₂ (opt) <span class="unit">N/m</span></label><input id="sprK2" type="number" step="any" value="200" /></div>
            <div class="field"><label>Δx_A <span class="unit">m</span></label><input id="sprX1" type="number" step="any" value="0.1" /></div>
            <div class="field"><label>Δx_B <span class="unit">m</span></label><input id="sprX2" type="number" step="any" value="0.15" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcSpring()">Compute Springs</button></div>
          <div class="out-box" id="sprOut"></div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Exam Traps — Forces &amp; Newton's Laws</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Newton's Laws</div><div class="f-eq">N1: ΣF = 0 ⇔ v = const<br>N2: ΣF = ma &nbsp;|&nbsp; N3: F_AB = −F_BA</div><div class="f-note">Action-reaction pairs ALWAYS act on two DIFFERENT bodies.</div></div>
            <div class="f-card"><div class="f-name">Friction &amp; Hooke's Law</div><div class="f-eq">f_s ≤ μ_s·N &nbsp;|&nbsp; f_k = μ_k·N<br>F_spring = −k(x − x₀)</div><div class="f-note"><strong>Q7 Trap:</strong> A massless spring pulled Δx_A on the left and Δx_B on the right stretches by Δx_A + Δx_B, exerting F = k(Δx_A + Δx_B) on BOTH ends!</div></div>
            <div class="f-card"><div class="f-name">Table + Hanging Mass (Q5 Trap!)</div><div class="f-eq">Moving away: a = −(m₂g + μ_k m₁g)/(m₁+m₂)<br>Moving toward: a = −(m₂g − μ_k m₁g)/(m₁+m₂)</div><div class="f-note">Kinetic friction ALWAYS opposes velocity! When velocity reverses sign, acceleration jumps in magnitude (smaller |a| once moving toward pulley).</div></div>
            <div class="f-card"><div class="f-name">Conical Pendulum &amp; Rotor</div><div class="f-eq">Conical: ω = √(g / (L cosθ)), T = mg/cosθ<br>Rotor wall: v_min = √(gR / μ_s)</div><div class="f-note">Banked curve (no friction): tanθ = v²/(Rg).</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 04: ODE SOLVER & OSCILLATIONS (L7) ==================== -->
    <section class="module" id="mod-ode">
      <div class="mod-header">
        <div>
          <h1>Numerical ODE Simulator (RK4 / Euler) &amp; Oscillations</h1>
          <p>Solves nonlinear pendulums (Dec 2024 Q4!), damped/driven oscillators, 2D projectile with drag &amp; wind, and custom 2nd-order ODEs.</p>
        </div>
        <span class="mod-lectures">Spring L7 • OpenStax Ch. 15 • Exam Q4</span>
      </div>

      <div class="grid-2">
        <!-- 1D / Rotational 2nd-order ODE Solver -->
        <div class="card" data-card="ode-solver">
          <div class="card-head">
            <h2 class="card-title">2nd-Order ODE Solver (RK4 + Period &amp; Event Finder)</h2>
            <span class="card-sub">Solves y'' = f(t, y, v) — exact large-angle period!</span>
          </div>
          <div class="btn-row" style="margin-top:0; margin-bottom:10px">
            <button class="btn btn-sm btn-primary" onclick="presetOdeQ4()">Dec 2024 Q4: Ruler Pendulum (45°)</button>
            <button class="btn btn-sm" onclick="presetOdeSimple()">Simple Pendulum</button>
            <button class="btn btn-sm" onclick="presetOdeDriven()">Damped &amp; Driven Oscillator</button>
          </div>
          <div class="field">
            <label>Acceleration expression y'' = f(t, y, v) &nbsp;<span class="unit">vars: t, y, v, g, pi, sin, cos, abs</span></label>
            <input id="odeExpr" type="text" value="-(3*g/(2*1.00)) * sin(y)" />
          </div>
          <div class="form-grid" style="margin-top:8px">
            <div class="field"><label>Initial y₀ <span class="unit">(rad or m)</span></label><input id="odeY0" type="number" step="any" value="0.7853981633974483" /></div>
            <div class="field"><label>OR y₀ in degrees <span class="unit">auto-converts</span></label><input id="odeDeg" type="number" step="any" value="45" data-nounc oninput="document.getElementById('odeY0').value=(parseFloat(this.value||0)*Math.PI/180).toFixed(10)" /></div>
            <div class="field"><label>Initial v₀ = y'(0)</label><input id="odeV0" type="number" step="any" value="0" /></div>
            <div class="field"><label>t_end <span class="unit">s</span></label><input id="odeTend" type="number" step="any" value="6" data-nounc /></div>
            <div class="field"><label>Step dt <span class="unit">s</span></label><input id="odeDt" type="number" step="any" value="0.001" data-nounc /></div>
            <div class="field"><label>Method</label>
              <select id="odeMethod">
                <option value="rk4" selected>RK4 (4th-order — high accuracy)</option>
                <option value="ec">Euler-Cromer (symplectic)</option>
                <option value="euler">Forward Euler</option>
              </select>
            </div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="runOde1D()">Simulate &amp; Find Exact Period</button></div>
          <div class="out-box" id="odeOut"></div>
          <canvas id="odeCanvas" class="plot"></canvas>
        </div>

        <!-- Harmonic Oscillator & 2D Drag Projectile -->
        <div class="stack">
          <div class="card" data-card="oscillator">
            <div class="card-head">
              <h2 class="card-title">Harmonic Oscillator &amp; Physical Pendulum Quick Calc</h2>
            </div>
            <div class="form-grid">
              <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="oscM" type="number" step="any" value="1" /></div>
              <div class="field"><label>Spring k <span class="unit">N/m</span></label><input id="oscK" type="number" step="any" value="25" /></div>
              <div class="field"><label>Damping b <span class="unit">kg/s</span></label><input id="oscB" type="number" step="any" value="0.5" /></div>
              <div class="field"><label>Driving F₀ <span class="unit">N</span></label><input id="oscF0" type="number" step="any" value="5" /></div>
              <div class="field"><label>Driving ω_d <span class="unit">rad/s</span></label><input id="oscWd" type="number" step="any" value="4.8" /></div>
            </div>
            <div class="btn-row"><button class="btn btn-primary" onclick="calcOscillator()">Compute SHM &amp; Resonance</button></div>
            <div class="out-box" id="oscOut"></div>
          </div>

          <div class="card" data-card="projectile-drag">
            <div class="card-head">
              <h2 class="card-title">2D Projectile with Air Drag &amp; Wind (RK4 Simulator)</h2>
              <span class="card-sub">F_drag = −D·|v_rel|·v_rel (Lecture 7)</span>
            </div>
            <div class="form-grid">
              <div class="field"><label>v₀ <span class="unit">m/s</span></label><input id="dpV0" type="number" step="any" value="30" /></div>
              <div class="field"><label>Angle θ₀ <span class="unit">deg</span></label><input id="dpAng" type="number" step="any" value="45" /></div>
              <div class="field"><label>y₀ <span class="unit">m</span></label><input id="dpY0" type="number" step="any" value="0" /></div>
              <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="dpM" type="number" step="any" value="0.145" /></div>
              <div class="field"><label>Drag D = ½ρC_D A <span class="unit">kg/m</span></label><input id="dpD" type="number" step="any" value="0.0013" /></div>
              <div class="field"><label>Wind v_wind,x <span class="unit">m/s</span></label><input id="dpWind" type="number" step="any" value="0" /></div>
            </div>
            <div class="btn-row"><button class="btn btn-primary" onclick="runDragProj()">Simulate Drag vs Vacuum</button></div>
            <div class="out-box" id="dpOut"></div>
            <canvas id="dpCanvas" class="plot" style="height:190px"></canvas>
          </div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Formulas — Equations of Motion &amp; Oscillations</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Euler vs Euler-Cromer</div><div class="f-eq">Euler: v_{n+1}=v_n+a_n·dt; x_{n+1}=x_n+v_n·dt<br>Euler-Cromer: x_{n+1}=x_n+v_{n+1}·dt</div><div class="f-note">Euler adds artificial energy to oscillators; Euler-Cromer conserves energy on average; RK4 (used above) is 4th-order accurate (error ~ dt⁴).</div></div>
            <div class="f-card"><div class="f-name">Physical Pendulum (Small vs Large Angle)</div><div class="f-eq">d²θ/dt² = −(mgd/I)·sinθ<br>T₀ = 2π√(I / (mgd))</div><div class="f-note"><strong>Q4 Ruler Trap:</strong> For a uniform rod pivoted at end, I = ml²/3, d = l/2 ⇒ mgd/I = 3g/(2l). At θ₀ = 45°, small-angle gives 1.64 s (WRONG!), exact nonlinear period is 1.70 s!</div></div>
            <div class="f-card"><div class="f-name">Damped &amp; Driven Oscillator</div><div class="f-eq">m·x'' + b·x' + k·x = F₀·sin(ω_d t)<br>A(ω_d) = F₀ / √[(k−mω_d²)² + (bω_d)²]</div><div class="f-note">Natural freq ω₀ = √(k/m). Underdamped if b &lt; 2√(km), critically damped if b = 2√(km).</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 05: WORK, ENERGY & COLLISIONS ==================== -->
    <section class="module" id="mod-energy">
      <div class="mod-header">
        <div>
          <h1>Work, Energy, Lennard-Jones, Momentum &amp; Collisions</h1>
          <p>Work-energy theorem with springs &amp; friction, Lennard-Jones potential, 1D/2D elastic &amp; inelastic collisions, and double-block penetration.</p>
        </div>
        <span class="mod-lectures">Spring L8, L9 &amp; L10 • Exam Q8</span>
      </div>

      <div class="grid-2">
        <!-- Work-Energy Conservation -->
        <div class="card" data-card="energy-conservation">
          <div class="card-head">
            <h2 class="card-title">Mechanical Energy Conservation (Gravity + Spring + Friction)</h2>
            <span class="card-sub">½mv₁² + mgy₁ + ½kx₁² + W_other = ½mv₂² + mgy₂ + ½kx₂²</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="enM" type="number" step="any" value="2" /></div>
            <div class="field"><label>Spring k <span class="unit">N/m</span></label><input id="enK" type="number" step="any" value="0" /></div>
            <div class="field"><label>v₁ <span class="unit">m/s</span></label><input id="enV1" type="number" step="any" value="0" /></div>
            <div class="field"><label>y₁ <span class="unit">m</span></label><input id="enY1" type="number" step="any" value="5" /></div>
            <div class="field"><label>x₁ (spring) <span class="unit">m</span></label><input id="enX1" type="number" step="any" value="0" /></div>
            <div class="field"><label>y₂ <span class="unit">m</span></label><input id="enY2" type="number" step="any" value="0" /></div>
            <div class="field"><label>x₂ (spring) <span class="unit">m</span></label><input id="enX2" type="number" step="any" value="0" /></div>
            <div class="field"><label>W_other (e.g. −f_k·d) <span class="unit">J</span></label><input id="enW" type="number" step="any" value="0" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcEnergy()">Solve Final Speed v₂</button></div>
          <div class="out-box" id="enOut"></div>
        </div>

        <!-- 1D Collisions (Elastic, Inelastic, Docking, 2-Block) -->
        <div class="card" data-card="collision-1d">
          <div class="card-head">
            <h2 class="card-title">1D Collision &amp; Docking Solver</h2>
            <span class="card-sub">Solves Elastic, Completely Inelastic (Exam Q8), and Partial (e)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>m₁ <span class="unit">kg</span></label><input id="colM1" type="number" step="any" value="7500" /></div>
            <div class="field"><label>v₁ (initial) <span class="unit">m/s or km/h</span></label><input id="colV1" type="number" step="any" value="10" /></div>
            <div class="field"><label>m₂ <span class="unit">kg</span></label><input id="colM2" type="number" step="any" value="30000" /></div>
            <div class="field"><label>v₂ (initial) <span class="unit">same unit</span></label><input id="colV2" type="number" step="any" value="0" /></div>
            <div class="field"><label>Kind of collision <span class="unit">e</span></label><input id="colE" type="number" step="any" value="0" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcCollision()">Solve Collision</button>
            <button class="btn btn-sm" onclick="presetColQ8()">Dec 2024 Q8 (Docking)</button>
            <button class="btn btn-sm" onclick="document.getElementById('colE').value=1; calcCollision();">Set Elastic (e=1)</button>
          </div>
          <div class="out-box" id="colOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Double-Block Bullet Penetration (Repetition Slide p.10–11)</div>
          <div class="form-grid">
            <div class="field"><label>Bullet m <span class="unit">kg</span></label><input id="blkM" type="number" step="any" value="0.01" /></div>
            <div class="field"><label>v_bullet <span class="unit">m/s</span></label><input id="blkV" type="number" step="any" value="400" /></div>
            <div class="field"><label>Block M₁ <span class="unit">kg</span></label><input id="blkM1" type="number" step="any" value="1" /></div>
            <div class="field"><label>Block M₂ <span class="unit">kg</span></label><input id="blkM2" type="number" step="any" value="2" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcDoubleBlock()">Solve v₁ &amp; v₂</button></div>
          <div class="out-box" id="blkOut"></div>
        </div>
      </div>

      <!-- Lennard-Jones Potential (L9) -->
      <div class="card" data-card="lennard-jones" style="margin-top:16px">
        <div class="card-head">
          <h2 class="card-title">Lennard-Jones Potential Explorer (Lecture 9)</h2>
          <span class="card-sub">U(x) = 4U₀[(x₀/x)¹² − (x₀/x)⁶] &nbsp;|&nbsp; F(x) = −dU/dx</span>
        </div>
        <div class="form-grid">
          <div class="field"><label>U₀ <span class="unit">J (e.g. 1.7e-21)</span></label><input id="ljU0" type="number" step="any" value="1.7e-21" /></div>
          <div class="field"><label>x₀ <span class="unit">nm (e.g. 0.34)</span></label><input id="ljX0" type="number" step="any" value="0.34" /></div>
          <div class="field"><label>Query distance x <span class="unit">nm</span></label><input id="ljX" type="number" step="any" value="0.40" /></div>
        </div>
        <div class="btn-row"><button class="btn btn-primary" onclick="calcLJ()">Compute U(x), F(x) &amp; Equilibrium</button></div>
        <div class="out-box" id="ljOut"></div>
        <canvas id="ljCanvas" class="plot" style="height:210px"></canvas>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Formulas — Work, Energy &amp; Momentum</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Work &amp; Power</div><div class="f-eq">W = F·s·cosφ = ∫F·dl &nbsp;|&nbsp; P = dW/dt = F·v</div><div class="f-note">Work-Energy Theorem: W_tot = ΔK = ½mv₂² − ½mv₁². 1 kWh = 3.6 MJ.</div></div>
            <div class="f-card"><div class="f-name">Conservative Forces &amp; Potential</div><div class="f-eq">F_x(x) = −dU(x)/dx &nbsp;|&nbsp; ΔU = −W_cons</div><div class="f-note">Stable equilibrium where dU/dx = 0 and d²U/dx² &gt; 0 (local minimum of U). Turning points where E = U(x).</div></div>
            <div class="f-card"><div class="f-name">Momentum &amp; Impulse</div><div class="f-eq">p = mv &nbsp;|&nbsp; K = p²/(2m) &nbsp;|&nbsp; J = ∫Fdt = Δp</div><div class="f-note">Momentum is conserved whenever ΣF_ext = 0. Elastic collisions conserve BOTH p and K; inelastic collisions conserve p ONLY!</div></div>
            <div class="f-card"><div class="f-name">1D Elastic Collision Formulas</div><div class="f-eq">v₁f = [(m₁−m₂)v₁ + 2m₂v₂]/(m₁+m₂)<br>v₂f = [2m₁v₁ + (m₂−m₁)v₂]/(m₁+m₂)</div><div class="f-note">Relative speed reverses: v₂f − v₁f = −(v₂ − v₁).</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 06: ROTATION, TORQUE, ANGULAR MOMENTUM & FLYWHEELS ==================== -->
    <section class="module" id="mod-rotation">
      <div class="mod-header">
        <div>
          <h1>Rotation, Moment of Inertia, Torque, Angular Momentum &amp; Flywheels</h1>
          <p>Composite inertia &amp; cutout-hole builder (parallel-axis theorem), rolling race down incline, 3D torque &amp; L = r × mv comparison (Q10), and flywheel energy storage (L13).</p>
        </div>
        <span class="mod-lectures">Spring L11, L12 &amp; L13 • Exam Q10</span>
      </div>

      <div class="grid-2">
        <!-- Composite Moment of Inertia & Parallel Axis Builder -->
        <div class="card" data-card="inertia-builder">
          <div class="card-head">
            <h2 class="card-title">Composite Moment of Inertia &amp; Hole-Subtraction Builder</h2>
            <span class="card-sub">I = Σ (I_cm + M·d²) — use NEGATIVE mass for drilled holes!</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Shape</label>
              <select id="moiShape">
                <option value="disk">Solid Cylinder / Disk (½MR²)</option>
                <option value="hoop">Thin Hoop / Ring (MR²)</option>
                <option value="annular">Annular Cylinder ½M(R₁²+R₂²)</option>
                <option value="rod_c">Thin Rod — Center (1/12 ML²)</option>
                <option value="rod_e">Thin Rod — End (1/3 ML²)</option>
                <option value="sphere">Solid Sphere (2/5 MR²)</option>
                <option value="shell">Spherical Shell (2/3 MR²)</option>
                <option value="slab">Rectangular Slab 1/12 M(a²+b²)</option>
                <option value="point">Point Mass (0 + Md²)</option>
              </select>
            </div>
            <div class="field"><label>Mass M <span class="unit">kg (neg = hole)</span></label><input id="moiM" type="number" step="any" value="1" /></div>
            <div class="field"><label>R or L or a <span class="unit">m</span></label><input id="moiR1" type="number" step="any" value="6" /></div>
            <div class="field"><label>R₂ or b <span class="unit">m (annular/slab)</span></label><input id="moiR2" type="number" step="any" value="0" /></div>
            <div class="field"><label>Axis offset d <span class="unit">m</span></label><input id="moiD" type="number" step="any" value="0" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="addMoiPart()">+ Add Component</button>
            <button class="btn btn-sm" onclick="presetMoiHole()">Rep p.15: Disk (6R) − Hole (R)</button>
            <button class="btn btn-sm" onclick="clearMoi()">Clear List</button>
          </div>
          <div class="tbl-wrap" style="margin-top:10px">
            <table class="data-tbl" id="moiTable"><thead><tr><th>Shape</th><th>M</th><th>Dims</th><th>d</th><th>I_part</th><th></th></tr></thead><tbody></tbody></table>
          </div>
          <div class="out-box ok" id="moiOut"></div>
        </div>

        <!-- Rolling Without Slipping + Hinged Rod + Angular Momentum Conservation -->
        <div class="stack">
          <div class="card" data-card="rolling-race">
            <div class="card-head">
              <h2 class="card-title">Rolling Without Slipping Down Incline (Race Solver)</h2>
              <span class="card-sub">a = g·sinθ / (1 + c), where I_cm = c·MR²</span>
            </div>
            <div class="form-grid">
              <div class="field"><label>Body Shape (c = I/MR²)</label>
                <select id="rollC">
                  <option value="0">Frictionless Slide (c = 0)</option>
                  <option value="0.4" selected>Solid Sphere (c = 2/5 = 0.4)</option>
                  <option value="0.5">Solid Cylinder / Disk (c = 1/2 = 0.5)</option>
                  <option value="0.6666667">Hollow Spherical Shell (c = 2/3)</option>
                  <option value="1">Thin Hoop / Ring (c = 1)</option>
                </select>
              </div>
              <div class="field"><label>Incline Angle θ <span class="unit">deg</span></label><input id="rollAng" type="number" step="any" value="30" /></div>
              <div class="field"><label>Drop Height h <span class="unit">m</span></label><input id="rollH" type="number" step="any" value="2" /></div>
              <div class="field"><label>Mass M <span class="unit">kg</span></label><input id="rollM" type="number" step="any" value="3" /></div>
              <div class="field"><label>Radius R <span class="unit">m</span></label><input id="rollR" type="number" step="any" value="0.2" /></div>
            </div>
            <div class="btn-row"><button class="btn btn-primary" onclick="calcRolling()">Solve Rolling</button></div>
            <div class="out-box" id="rollOut"></div>
          </div>

          <div class="card" data-card="angmom-conservation">
            <div class="card-head">
              <h2 class="card-title">Angular Momentum Conservation (I₁ω₁ = I₂ω₂)</h2>
            </div>
            <div class="form-grid">
              <div class="field"><label>I₁ <span class="unit">kg·m²</span></label><input id="angI1" type="number" step="any" value="4" /></div>
              <div class="field"><label>ω₁ <span class="unit">rad/s</span></label><input id="angW1" type="number" step="any" value="2" /></div>
              <div class="field"><label>I₂ <span class="unit">kg·m²</span></label><input id="angI2" type="number" step="any" value="1.5" /></div>
            </div>
            <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcAngCons()">Solve ω₂ &amp; ΔK</button></div>
            <div class="out-box" id="angConsOut"></div>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- Multi-Particle Angular Momentum Comparator (Exam Q10!) -->
        <div class="card" data-card="angmom-particles">
          <div class="card-head">
            <h2 class="card-title">Particle Angular Momentum L = r × (m·v) Comparator</h2>
            <span class="card-sub">Ranks multiple particles — directly solves Exam Q10!</span>
          </div>
          <div class="field">
            <label>One particle per line: <code>Label, m, rx, ry, rz, vx, vy, vz</code></label>
            <textarea id="angParts" rows="5">A, 1, -1, 1, 0, 0, 1, 0
B, 1, 1, 1, 0, 2, 0, 0
C, 1, -1, -1, 0, -1.41421356, -1.41421356, 0
D, 1, 1, -1, 0, 1.41421356, 1.41421356, 0</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcAngParticles()">Compute &amp; Rank |L|</button>
            <button class="btn btn-sm" onclick="presetQ10()">Load Dec 2024 Q10</button>
          </div>
          <div class="out-box" id="angPartsOut"></div>
        </div>

        <!-- Flywheel Energy Storage & Material Stress (Lecture 13 Sustainability) -->
        <div class="card" data-card="flywheel">
          <div class="card-head">
            <h2 class="card-title">Flywheel Energy Storage &amp; Stress (Lecture 13 Sustainability)</h2>
            <span class="card-sub">Rim stress σ = ρR²ω² • Max energy density E/m = K·σ/ρ</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Material Preset</label>
              <select id="fwMat" onchange="applyFwPreset()">
                <option value="custom">Custom</option>
                <option value="steel" selected>High-Strength Steel (ρ=7850, σ=1.0 GPa)</option>
                <option value="carbon">Carbon Fiber (ρ=1600, σ=3.5 GPa)</option>
                <option value="titanium">Titanium Alloy (ρ=4500, σ=0.9 GPa)</option>
                <option value="jet">JET Flywheel (775 t, 225 rpm, R=4.5 m)</option>
              </select>
            </div>
            <div class="field"><label>Density ρ <span class="unit">kg/m³</span></label><input id="fwRho" type="number" step="any" value="7850" /></div>
            <div class="field"><label>Max Stress σ_max <span class="unit">MPa</span></label><input id="fwSig" type="number" step="any" value="1000" /></div>
            <div class="field"><label>Radius R <span class="unit">m</span></label><input id="fwR" type="number" step="any" value="0.5" /></div>
            <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="fwM" type="number" step="any" value="50" /></div>
            <div class="field"><label>Shape Factor (Thin Rim=0.5, Disk=0.25)</label>
              <select id="fwShape">
                <option value="rim" selected>Thin Rim / Hoop (I = MR², E/m = ½σ/ρ)</option>
                <option value="disk">Solid Disk (I = ½MR², E/m ≈ ¼σ/ρ)</option>
              </select>
            </div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcFlywheel()">Calculate Max ω &amp; Energy</button></div>
          <div class="out-box" id="fwOut"></div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Reference Table — Rotational Mechanics &amp; Moments of Inertia</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Rotational Kinematics &amp; Rolling</div><div class="f-eq">ω = dθ/dt &nbsp;|&nbsp; α = dω/dt<br>s_cm = Rθ, v_cm = Rω, a_cm = Rα</div><div class="f-note">Constant α: θ = θ₀ + ω₀t + ½αt², ω² = ω₀² + 2αΔθ.</div></div>
            <div class="f-card"><div class="f-name">Rotational Energy &amp; Parallel Axis</div><div class="f-eq">K = ½Mv_cm² + ½I_cm ω²<br>I = I_cm + Md²</div><div class="f-note">For a hole cut from a disk of radius 6R and mass M, hole mass is m_h = M·(R/6R)² = M/36, shifted by d = 5R: subtract I_hole = ½m_h R² + m_h(5R)².</div></div>
            <div class="f-card"><div class="f-name">Torque, Angular Momentum &amp; Statics</div><div class="f-eq">τ = r × F (|τ| = rFsinφ) &nbsp;|&nbsp; Στ = Iα<br>L = r × mv = Iω &nbsp;|&nbsp; dL/dt = Στ</div><div class="f-note">Static equilibrium: BOTH ΣF = 0 AND Στ = 0 about ANY pivot! Work: W = ∫τ dθ = ΔK_rot; Power: P = τω.</div></div>
            <div class="f-card"><div class="f-name">Rolling Race Ranking (Fastest → Slowest)</div><div class="f-eq">Slide (0) &gt; Sphere (2/5) &gt; Disk (1/2) &gt; Shell (2/3) &gt; Hoop (1)</div><div class="f-note">Independent of mass M and radius R! Depends ONLY on dimensionless shape factor c = I/(MR²).</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 07: THERMODYNAMICS I ==================== -->
    <section class="module" id="mod-thermo1">
      <div class="mod-header">
        <div>
          <h1>Thermodynamics I — Heat, Expansion, Ideal Gas &amp; Kinetic Theory</h1>
          <p>Unit-aware Ideal Gas Law (Q12!), Van der Waals, Maxwell-Boltzmann speeds, Equipartition, Multi-phase Heating Curve (Q11!), Conduction &amp; Radiation.</p>
        </div>
        <span class="mod-lectures">Autumn E1 &amp; E2 • Exam Q11 &amp; Q12</span>
      </div>

      <div class="grid-2">
        <!-- Ideal Gas Law Universal Solver (Exam Q12!) -->
        <div class="card" data-card="ideal-gas">
          <div class="card-head">
            <h2 class="card-title">Ideal Gas Law Solver (pV = nRT = Nk_B T)</h2>
            <span class="card-sub">Leave ONE variable blank to solve — auto converts atm, bar, L, °C!</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Pressure p</label>
              <div class="input-unit-row"><input id="igP" type="number" step="any" value="1.35" /><select id="igPu"><option value="1">Pa</option><option value="1e3">kPa</option><option value="1e5">bar</option><option value="101325" selected>atm</option></select></div>
            </div>
            <div class="field"><label>Volume V</label>
              <div class="input-unit-row"><input id="igV" type="number" step="any" value="3.20" /><select id="igVu"><option value="1">m³</option><option value="1e-3" selected>L</option><option value="1e-6">cm³</option></select></div>
            </div>
            <div class="field"><label>Moles n</label>
              <div class="input-unit-row"><input id="igN" type="number" step="any" value="0.0200" /><select id="igNu"><option value="mol" selected>mol</option><option value="N">molecules</option></select></div>
            </div>
            <div class="field"><label>Temperature T</label>
              <div class="input-unit-row"><input id="igT" type="number" step="any" placeholder="blank = solve" /><select id="igTu"><option value="K" selected>K</option><option value="C">°C</option></select></div>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcIdealGas()">Solve Ideal Gas</button>
            <button class="btn btn-sm" onclick="presetQ12()">Dec 2024 Q12</button>
          </div>
          <div class="out-box" id="igOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Combined Gas Law (p₁V₁/T₁ = p₂V₂/T₂ — Dec 2025 Q11 Snack Bag!)</div>
          <div class="form-grid">
            <div class="field"><label>p₁ <span class="unit">any unit</span></label><input id="cgP1" type="number" step="any" value="1.0" /></div>
            <div class="field"><label>V₁ <span class="unit">any unit</span></label><input id="cgV1" type="number" step="any" value="250" /></div>
            <div class="field"><label>T₁ <span class="unit">°C</span></label><input id="cgT1" type="number" step="any" value="10" /></div>
            <div class="field"><label>p₂ <span class="unit">blank=solve</span></label><input id="cgP2" type="number" step="any" placeholder="blank" /></div>
            <div class="field"><label>V₂ <span class="unit">same as V₁</span></label><input id="cgV2" type="number" step="any" value="350" /></div>
            <div class="field"><label>T₂ <span class="unit">°C</span></label><input id="cgT2" type="number" step="any" value="22" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" onclick="calcCombinedGas()">Solve State 2</button>
            <button class="btn btn-sm" onclick="preset2025Q11()">Dec 2025 Q11</button>
          </div>
          <div class="out-box" id="cgOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Kinetic Theory, Maxwell-Boltzmann &amp; Two-Gas Comparator (Dec 2025 Q12!)</div>
          <div class="form-grid">
            <div class="field"><label>Temperature T <span class="unit">K</span></label><input id="ktT" type="number" step="any" value="300" /></div>
            <div class="field"><label>Gas <span class="unit">M in g/mol</span></label><input id="ktM" type="number" step="any" value="28.01" /></div>
            <div class="field"><label>Degrees of freedom d</label>
              <select id="ktD"><option value="3">Monatomic (d=3, He/Ar)</option><option value="5" selected>Diatomic (d=5, H₂/N₂/O₂)</option><option value="6">Polyatomic (d=6)</option></select>
            </div>
          </div>
          <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcKineticGas()">Compute Speeds &amp; C_V/C_P</button></div>
          <div class="out-box" id="ktOut"></div>
        </div>

        <!-- Calorimetry, Phase Changes & Thermal Equilibrium -->
        <div class="stack">
          <div class="card" data-card="water-heating">
            <div class="card-head">
              <h2 class="card-title">Multi-Phase Water Heating / Freezing (With Freezer COP!)</h2>
              <span class="card-sub">Q = mcΔT ± mL, time = |Q| / (P·COP) — Solves Dec 2025 Q10 &amp; Dec 2024 Q11!</span>
            </div>
            <div class="form-grid">
              <div class="field"><label>Mass m <span class="unit">kg (1 L = 1 kg)</span></label><input id="calM" type="number" step="any" value="1" /></div>
              <div class="field"><label>T_initial <span class="unit">°C</span></label><input id="calT1" type="number" step="any" value="20" /></div>
              <div class="field"><label>T_final <span class="unit">°C</span></label><input id="calT2" type="number" step="any" value="0" /></div>
              <div class="field"><label>Include 0°C Freeze/Melt?</label>
                <select id="calPhase"><option value="auto">Auto (crosses 0°C/100°C)</option><option value="freeze" selected>Yes — Freeze completely at 0°C</option><option value="boil">Yes — Boil completely at 100°C</option></select>
              </div>
              <div class="field"><label>Electric Power P <span class="unit">W</span></label><input id="calP" type="number" step="any" value="150" /></div>
              <div class="field"><label>Heater, fridge or heat pump <span class="unit">COP / K_R</span></label><input id="calCop" type="number" step="any" value="2.50" /></div>
            </div>
            <div class="btn-row">
              <button class="btn btn-primary" onclick="calcWaterHeating()">Compute Q &amp; Time</button>
              <button class="btn btn-sm" onclick="preset2025Q10()">Dec 2025 Q10 (Freezer)</button>
            </div>
            <div class="out-box" id="calOut"></div>
          </div>

          <div class="card" data-card="expansion-transfer">
            <div class="card-head">
              <h2 class="card-title">Thermal Expansion &amp; Heat Transfer (Conduction / Series Rod / Radiation)</h2>
            </div>
            <div class="form-grid">
              <div class="field"><label>L₀ / V₀ <span class="unit">m or m³</span></label><input id="expL0" type="number" step="any" value="10" /></div>
              <div class="field"><label>Linear α <span class="unit">1/K (e.g. 1.2e-5)</span></label><input id="expA" type="number" step="any" value="1.2e-5" /></div>
              <div class="field"><label>ΔT <span class="unit">K or °C</span></label><input id="expDT" type="number" step="any" value="50" /></div>
            </div>
            <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcExpansion()">Compute ΔL, ΔA, ΔV</button></div>
            <div class="out-box" id="expOut"></div>

            <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
            <div class="form-grid">
              <div class="field"><label>Area A <span class="unit">m²</span></label><input id="htA" type="number" step="any" value="2" /></div>
              <div class="field"><label>T_hot <span class="unit">K</span></label><input id="htTh" type="number" step="any" value="300" /></div>
              <div class="field"><label>T_cold / env <span class="unit">K</span></label><input id="htTc" type="number" step="any" value="273.15" /></div>
              <div class="field"><label>Cond. k₁ <span class="unit">W/(m·K)</span></label><input id="htK" type="number" step="any" value="0.8" /></div>
              <div class="field"><label>Thickness d₁ <span class="unit">m</span></label><input id="htD" type="number" step="any" value="0.01" /></div>
              <div class="field"><label>Series 2nd layer k₂, d₂ <span class="unit">opt</span></label><input id="htK2" type="text" placeholder="e.g. 205, 0.5" /></div>
              <div class="field"><label>Emissivity e <span class="unit">0–1</span></label><input id="htE" type="number" step="any" value="0.9" /></div>
            </div>
            <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcHeatTransfer()">Compute Conduction &amp; Radiation</button></div>
            <div class="out-box" id="htOut"></div>
          </div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Formulas — Temperature, Heat &amp; Kinetic Theory</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Temperature &amp; Expansion</div><div class="f-eq">T_K = T_C + 273.15<br>ΔL = αL₀ΔT | ΔA = 2αA₀ΔT | ΔV = 3αV₀ΔT</div><div class="f-note">Zeroth Law: Thermal equilibrium is transitive (defines temperature).</div></div>
            <div class="f-card"><div class="f-name">Heating Curve Phases (Exam Q11!)</div><div class="f-eq">Slope 1: Solid → Plateau 1: Melting (S+L)<br>Slope 2: Pure Liquid → Plateau 2: Boiling (L+G) → Slope 3: Gas</div><div class="f-note">Water: c_ice=2100, L_f=334 kJ/kg, c_water=4186, L_v=2256 kJ/kg, c_steam=2010 J/(kg·K). For freezer cooling rate: Q̇_C = K_R · P_elec!</div></div>
            <div class="f-card"><div class="f-name">Maxwell-Boltzmann &amp; Comparing Gases (2025 Q12!)</div><div class="f-eq">v_rms = √(3RT/M) ∝ 1/√M &nbsp;|&nbsp; p = nRT/V ∝ n<br>E_int = (d/2)nRT ∝ d·n·T</div><div class="f-note">Same T &amp; V: lighter molecules (H₂ vs O₂) have HIGHER v_rms; more moles (10 vs 5 mol) have HIGHER p and HIGHER E_int!</div></div>
            <div class="f-card"><div class="f-name">Equipartition &amp; Heat Capacities</div><div class="f-eq">C_V = (d/2)R | C_P = C_V + R = ((d+2)/2)R<br>γ = C_P/C_V = (d+2)/d</div><div class="f-note">Monatomic: d=3 (C_V=1.5R, C_P=2.5R, γ=5/3≈1.67). Diatomic: d=5 (C_V=2.5R, C_P=3.5R, γ=7/5=1.40).</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 08: THERMODYNAMICS II ==================== -->
    <section class="module" id="mod-thermo2">
      <div class="mod-header">
        <div>
          <h1>Thermodynamics II — 1st &amp; 2nd Laws, Curved pV Diagrams, Engines &amp; Entropy</h1>
          <p>4 ideal-gas processes, Curved Open/Closed pV Process Builder (2025 Q13 &amp; Training Q15–17!), pV-Cycle with System Entropy ΔS (2025 Q15 &amp; 2024 Q14!), Carnot, COP &amp; Entropy.</p>
        </div>
        <span class="mod-lectures">Autumn E3, E4 &amp; E5 • 2024 Q13–18 &amp; 2025 Q13–15</span>
      </div>

      <!-- NEW DEDICATED TOOL: Curved & Open/Closed pV-Diagram Process Builder! -->
      <div class="card" data-card="pv-builder" style="margin-bottom:16px">
        <div class="card-head">
          <h2 class="card-title">Curved &amp; Open/Closed pV-Diagram Process Builder (Graph Ideal-Gas Solver!)</h2>
          <span class="card-sub">Draws exact curves (Isobaric, Isochoric, Isothermal p∝1/V, Adiabatic p∝1/V^γ, Linear) — branching open paths OR closed cycles + exact W, ΔE, Q &amp; ΔS!</span>
        </div>
        <div class="form-grid">
          <div class="field"><label>Gas Type (d, γ)</label>
            <select id="pvbD"><option value="3">Monatomic (d=3, γ=5/3)</option><option value="5" selected>Diatomic (d=5, γ=1.4)</option><option value="6">Polyatomic (d=6, γ=4/3)</option></select>
          </div>
          <div class="field"><label>Moles n <span class="unit">mol (opt, for J/K)</span></label><input id="pvbN" type="number" step="any" value="1" /></div>
          <div class="field"><label>Start State Name</label><input id="pvbName0" type="text" value="A" /></div>
          <div class="field"><label>Start V₀ <span class="unit">m³</span></label><input id="pvbV0" type="number" step="any" value="1.0" /></div>
          <div class="field"><label>Start p₀ <span class="unit">Pa (or leave blank if T₀)</span></label><input id="pvbP0" type="number" step="any" value="2.0" /></div>
          <div class="field"><label>OR Start T₀ <span class="unit">K (opt)</span></label><input id="pvbT0" type="number" step="any" placeholder="auto from p₀,V₀" /></div>
        </div>
        <div class="field" style="margin-top:10px">
          <label>Segments (one per line): <code>From -&gt; To, type, target=value</code> &nbsp;(types: <code>isobaric</code>, <code>isochoric</code>, <code>isothermal</code>, <code>adiabatic</code>, <code>linear</code>; target: <code>V=..</code>, <code>p=..</code>, <code>T=..</code>, or <code>V=.., p=..</code> for linear!)</label>
          <textarea id="pvbSegs" rows="4">A -> B, isobaric, V=3.0
A -> C, isothermal, V=3.0
A -> D, adiabatic, V=3.0</textarea>
        </div>
        <div class="btn-row">
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:600; cursor:pointer; margin-right:6px">
            <input type="checkbox" id="pvbClose" /> Auto-close loop back to Start (linear)
          </label>
          <button class="btn btn-primary" onclick="calcPvBuilder()">Build &amp; Graph pV Processes</button>
          <button class="btn btn-sm" onclick="presetPvb2025Q13()">Dec 2025 Q13 (3 Branches from A)</button>
          <button class="btn btn-sm" onclick="presetPvbTrain()">Training 2025 Q15–17 (4-Leg Curved Cycle)</button>
          <button class="btn btn-sm" onclick="presetPvbCarnot()">Carnot Cycle (2 IsoT + 2 Adiab)</button>
        </div>
        <div class="out-box" id="pvbOut"></div>
        <canvas id="pvbCanvas" class="plot" style="height:265px"></canvas>
      </div>

      <div class="grid-2">
        <!-- 4 Thermodynamic Processes Solver (Exam Q15!) -->
        <div class="card" data-card="gas-process">
          <div class="card-head">
            <h2 class="card-title">Single Ideal-Gas Process Solver (Isobaric / Isochoric / Isothermal / Adiabatic)</h2>
            <span class="card-sub">Solves Dec 2024 Q15 &amp; all 4 process types</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Process Type</label>
              <select id="tpType">
                <option value="isobaric" selected>Isobaric (Constant p)</option>
                <option value="isochoric">Isochoric (Constant V)</option>
                <option value="isothermal">Isothermal (Constant T)</option>
                <option value="adiabatic">Adiabatic (Q = 0)</option>
              </select>
            </div>
            <div class="field"><label>Gas Type (d)</label>
              <select id="tpD">
                <option value="3">Monatomic (d=3, γ=5/3)</option>
                <option value="5" selected>Diatomic (d=5, γ=1.4)</option>
                <option value="6">Polyatomic (d=6, γ=4/3)</option>
              </select>
            </div>
            <div class="field"><label>Moles n <span class="unit">mol</span></label><input id="tpN" type="number" step="any" value="0.78" /></div>
            <div class="field"><label>p₁ <span class="unit">Pa (opt)</span></label><input id="tpP1" type="number" step="any" value="1500" /></div>
            <div class="field"><label>V₁ <span class="unit">m³ (opt)</span></label><input id="tpV1" type="number" step="any" placeholder="auto from p,T" /></div>
            <div class="field"><label>T₁ <span class="unit">K (74°C=347.15)</span></label><input id="tpT1" type="number" step="any" value="347.15" /></div>
            <div class="field"><label>p₂ <span class="unit">Pa (opt)</span></label><input id="tpP2" type="number" step="any" placeholder="auto" /></div>
            <div class="field"><label>V₂ <span class="unit">m³ (opt)</span></label><input id="tpV2" type="number" step="any" value="0.85" /></div>
            <div class="field"><label>T₂ <span class="unit">K (opt)</span></label><input id="tpT2" type="number" step="any" placeholder="auto" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcThermoProcess()">Solve Process (W, Q, ΔE, ΔS)</button>
            <button class="btn btn-sm" onclick="presetQ15()">Load Dec 2024 Q15</button>
          </div>
          <div class="out-box" id="tpOut"></div>
        </div>

        <!-- Polygon pV-Cycle Diagram & W/Q/ΔS Sign Analyzer (Exam 2024 Q14 & 2025 Q15!) -->
        <div class="card" data-card="pv-cycle">
          <div class="card-head">
            <h2 class="card-title">Polygon pV-Cycle Diagram &amp; W / Q / ΔS Sign Analyzer</h2>
            <span class="card-sub">Now includes System Entropy Change ΔS per leg! Solves 2025 Q15 &amp; 2024 Q14</span>
          </div>
          <div class="form-grid" style="margin-bottom:8px">
            <div class="field"><label>Gas d (for Q, ΔE, ΔS)</label>
              <select id="cycD"><option value="3">Monatomic (d=3)</option><option value="5" selected>Diatomic (d=5)</option></select>
            </div>
            <div class="field"><label>Moles n <span class="unit">mol (opt, for ΔS J/K)</span></label><input id="cycN" type="number" step="any" placeholder="optional" /></div>
            <div class="field"><label>Close Loop?</label>
              <select id="cycClose"><option value="1" selected>Yes (Closed Cycle)</option><option value="0">No (Open Path)</option></select>
            </div>
          </div>
          <div class="field">
            <label>Vertices in order: <code>Label, V (m³), p (Pa)</code> (straight-line segments)</label>
            <textarea id="cycPts" rows="4">A, 2, 4
B, 6, 5
C, 6, 3
D, 2, 2</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcPvCycle()">Analyze Cycle &amp; ΔS</button>
            <button class="btn btn-sm" onclick="preset2025Q15()">Dec 2025 Q15 (CCW Fridge)</button>
            <button class="btn btn-sm" onclick="presetQ14()">Dec 2024 Q14 (CW Engine)</button>
          </div>
          <div class="out-box" id="cycOut"></div>
          <canvas id="cycCanvas" class="plot"></canvas>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- Heat Engines, Carnot, Refrigerators, Heat Pumps & Cascaded Engines (Q13, Q16, Q17) -->
        <div class="card" data-card="engines">
          <div class="card-head">
            <h2 class="card-title">Heat Engines, Refrigerators, Heat Pumps &amp; Carnot</h2>
            <span class="card-sub">Solves Exam Q13 (Freezer vs Carnot), Q16 (Combined), Q17 (K_P ↔ K_R)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>T_cold <span class="unit">°C or K</span></label>
              <div class="input-unit-row"><input id="engTc" type="number" step="any" value="-18" /><select id="engTcu"><option value="C" selected>°C</option><option value="K">K</option></select></div>
            </div>
            <div class="field"><label>T_hot <span class="unit">°C or K</span></label>
              <div class="input-unit-row"><input id="engTh" type="number" step="any" value="23" /><select id="engThu"><option value="C" selected>°C</option><option value="K">K</option></select></div>
            </div>
            <div class="field"><label>|Q_H| or P_hot <span class="unit">J or W</span></label><input id="engQh" type="number" step="any" placeholder="opt" /></div>
            <div class="field"><label>|Q_C| or P_cool <span class="unit">J or W</span></label><input id="engQc" type="number" step="any" value="192" /></div>
            <div class="field"><label>|W| or P_in <span class="unit">J or W</span></label><input id="engW" type="number" step="any" value="60" /></div>
            <div class="field"><label>Known K_P or K_R <span class="unit">opt</span></label><input id="engKp" type="number" step="any" placeholder="e.g. 4.3" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcEngines()">Solve Engine / Carnot / COP</button>
            <button class="btn btn-sm" onclick="presetQ13()">Dec 2024 Q13 (Freezer)</button>
            <button class="btn btn-sm" onclick="presetQ17()">Dec 2024 Q17 (K_P=4.3)</button>
          </div>
          <div class="out-box" id="engOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Combined / Cascaded Two-Stage Heat Engine (Exam Q16!)</div>
          <div class="form-grid">
            <div class="field"><label>|Q_h| (input) <span class="unit">J</span></label><input id="casQh" type="number" step="any" value="1000" /></div>
            <div class="field"><label>|Q_c| (between) <span class="unit">J</span></label><input id="casQc" type="number" step="any" value="500" /></div>
            <div class="field"><label>|Q_c2| (exhaust) <span class="unit">J</span></label><input id="casQc2" type="number" step="any" value="300" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcCascaded()">Solve Combined Efficiency</button></div>
          <div class="out-box" id="casOut"></div>
        </div>

        <!-- Entropy Calculator (Exam Q18!) -->
        <div class="card" data-card="entropy">
          <div class="card-head">
            <h2 class="card-title">Entropy Change ΔS &amp; Second Law Checker</h2>
            <span class="card-sub">System, Surroundings &amp; Universe (Explains Exam Q18!)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Mode</label>
              <select id="entMode">
                <option value="gas" selected>Ideal Gas (n, d, T₁→T₂, V₁→V₂)</option>
                <option value="iso">Isothermal Reservoir (Q at T)</option>
                <option value="heat">Solid/Liquid Heating (m·c·ln(T₂/T₁))</option>
              </select>
            </div>
            <div class="field"><label>n (mol) / m (kg) / Q (J)</label><input id="entA" type="number" step="any" value="1" /></div>
            <div class="field"><label>Kind of gas (d) / c (J/kgK)</label><input id="entB" type="number" step="any" value="5" /></div>
            <div class="field"><label>T₁ <span class="unit">K</span></label><input id="entT1" type="number" step="any" value="300" /></div>
            <div class="field"><label>T₂ <span class="unit">K</span></label><input id="entT2" type="number" step="any" value="300" /></div>
            <div class="field"><label>V₁ <span class="unit">m³</span></label><input id="entV1" type="number" step="any" value="2" /></div>
            <div class="field"><label>V₂ <span class="unit">m³</span></label><input id="entV2" type="number" step="any" value="1" /></div>
            <div class="field"><label>Process Reversibility</label>
              <select id="entRev"><option value="rev" selected>Reversible (slow, in eq. with reservoir)</option><option value="irrev">Irreversible (spontaneous / free exp.)</option></select>
            </div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcEntropy()">Compute ΔS_sys &amp; ΔS_univ</button></div>
          <div class="out-box" id="entOut"></div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Sign Conventions — 1st &amp; 2nd Laws of Thermodynamics</summary>
        <div class="note-body">
          <div class="callout trap"><strong>DTU Sign Convention (CRITICAL!):</strong> <code>ΔE = Q − W</code> where <strong>Q &gt; 0</strong> is heat ADDED to the gas and <strong>W = ∫p dV &gt; 0</strong> is work DONE BY the gas (expansion: V₂ &gt; V₁). Compression (V₂ &lt; V₁) gives W &lt; 0 (work done ON the gas).</div>
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">4 Key Processes (Ideal Gas)</div><div class="f-eq">Isobaric: W = pΔV, Q = nC_P ΔT<br>Isochoric: W = 0, Q = ΔE = nC_V ΔT<br>Isothermal: ΔE = 0, Q = W = nRT·ln(V₂/V₁)<br>Adiabatic: Q = 0, pV^γ = const, TV^(γ−1) = const</div><div class="f-note">Adiabatic work: W = −ΔE = nC_V(T₁−T₂) = (p₁V₁ − p₂V₂)/(γ − 1).</div></div>
            <div class="f-card"><div class="f-name">Engines, Refrigerators &amp; Heat Pumps</div><div class="f-eq">e = W/|Q_H| = 1 − |Q_C|/|Q_H| ≤ 1 − T_C/T_H<br>K_R = |Q_C|/|W| ≤ T_C/(T_H − T_C)<br>K_P = |Q_H|/|W| = K_R + 1 ≤ T_H/(T_H − T_C)</div><div class="f-note">ALWAYS convert T_C and T_H to Kelvin before computing Carnot efficiency or COP!</div></div>
            <div class="f-card"><div class="f-name">Entropy &amp; 2nd Law (Exam Q18!)</div><div class="f-eq">ΔS = ∫(dQ_rev / T) &nbsp;|&nbsp; ΔS_universe ≥ 0</div><div class="f-note">Slow isothermal compression of ideal gas in thermal equilibrium with reservoir: ΔS_gas = nR·ln(V₂/V₁) &lt; 0, ΔS_surr = −ΔS_gas &gt; 0, so ΔS_universe = 0 (constant)!</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 09: GRAVITATION & ORBITS ==================== -->
    <section class="module" id="mod-grav">
      <div class="mod-header">
        <div>
          <h1>Gravitation, Circular &amp; Elliptical Orbits, Kepler's Laws &amp; Black Holes</h1>
          <p>Newton's law of gravity, exact potential energy, escape speed, Schwarzschild radius, orbital period, and Kepler's 1st–3rd laws (Exam Q9!).</p>
        </div>
        <span class="mod-lectures">Autumn E6 • Exam Q9</span>
      </div>

      <div class="grid-2">
        <div class="card" data-card="central-body">
          <div class="card-head">
            <h2 class="card-title">Central Body, Circular Orbit, Escape &amp; Black Hole Solver</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>Central Body Preset</label>
              <select id="grBody" onchange="applyGravPreset()">
                <option value="earth" selected>Earth (M=5.972e24, R=6.371e6)</option>
                <option value="sun">Sun (M=1.989e30, R=6.957e8)</option>
                <option value="moon">Moon (M=7.342e22, R=1.737e6)</option>
                <option value="mars">Mars (M=6.417e23, R=3.390e6)</option>
                <option value="jupiter">Jupiter (M=1.898e27, R=6.991e7)</option>
              </select>
            </div>
            <div class="field"><label>Central Mass M <span class="unit">kg</span></label><input id="grM" type="number" step="any" value="5.972e24" /></div>
            <div class="field"><label>Body Radius R <span class="unit">m</span></label><input id="grR" type="number" step="any" value="6.371e6" /></div>
            <div class="field"><label>Satellite mass m <span class="unit">kg</span></label><input id="grSatM" type="number" step="any" value="1000" /></div>
            <div class="field"><label>Altitude h above R <span class="unit">m</span></label><input id="grH" type="number" step="any" value="400000" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcGrav()">Solve Orbit &amp; Gravity</button></div>
          <div class="out-box" id="grOut"></div>
        </div>

        <div class="card" data-card="elliptical-orbit">
          <div class="card-head">
            <h2 class="card-title">Elliptical Orbit (Kepler's Laws &amp; Vis-Viva) &amp; Period↔Radius</h2>
            <span class="card-sub">Explains Exam Q9 (fastest at perigee → focus closest to longest arrows!)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Perigee r_p <span class="unit">m</span></label><input id="ellRp" type="number" step="any" value="7.0e6" /></div>
            <div class="field"><label>Apogee r_a <span class="unit">m</span></label><input id="ellRa" type="number" step="any" value="1.4e7" /></div>
            <div class="field"><label>OR Target Period T <span class="unit">s (e.g. 86164 geo)</span></label><input id="ellT" type="number" step="any" value="86164" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcElliptical()">Solve Ellipse &amp; Geostationary r</button></div>
          <div class="out-box" id="ellOut"></div>
          <canvas id="ellCanvas" class="plot" style="height:200px"></canvas>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Formulas — Gravitation &amp; Kepler's Laws</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Force, g(r) &amp; Potential Energy</div><div class="f-eq">F_G = GMm/r² &nbsp;|&nbsp; g(r) = GM/r²<br>U(r) = −GMm/r (U(∞) = 0)</div><div class="f-note">Use U = mgh ONLY when h ≪ R! For rockets/orbits always use U = −GMm/r.</div></div>
            <div class="f-card"><div class="f-name">Escape Speed &amp; Schwarzschild Radius</div><div class="f-eq">v_esc = √(2GM/R) &nbsp;|&nbsp; R_S = 2GM/c²</div><div class="f-note">Escape occurs when total mechanical energy E = K + U = 0.</div></div>
            <div class="f-card"><div class="f-name">Circular Orbit &amp; Kepler's 3rd Law</div><div class="f-eq">v_orb = √(GM/r) &nbsp;|&nbsp; T = 2πr^(3/2)/√(GM)<br>E_tot = K + U = −GMm/(2r) = −K</div><div class="f-note">Note: v_esc = √2 · v_orb at the same radius r!</div></div>
            <div class="f-card"><div class="f-name">Kepler's 1st &amp; 2nd Laws (Exam Q9!)</div><div class="f-eq">r_p·v_p = r_a·v_a &nbsp;|&nbsp; v² = GM(2/r − 1/a)</div><div class="f-note">Planet/Earth sits at ONE focus (along the major axis, NOT center or minor axis!). By L conservation, speed is GREATEST at perigee (closest to the occupied focus).</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 10: ELECTROSTATICS & CIRCUITS ==================== -->
    <section class="module" id="mod-elec">
      <div class="mod-header">
        <div>
          <h1>Electrostatics, Electric Potential, Current &amp; Resistance</h1>
          <p>3D point-charge superposition (E, V, F, W_assembly), infinite line/plane/capacitor fields, uniform-E pendulum (Q20!), resistance ratios (Q19!), drift speed &amp; Ohm's law.</p>
        </div>
        <span class="mod-lectures">Autumn E7 &amp; E8 • Exam Q19 &amp; Q20</span>
      </div>

      <div class="grid-2">
        <!-- Point Charge Superposition -->
        <div class="card" data-card="point-charges">
          <div class="card-head">
            <h2 class="card-title">3D Point-Charge Superposition &amp; Assembly Energy</h2>
            <span class="card-sub">Computes E(P), V(P), F on q₀, and W = ½k Σ qᵢqⱼ/rᵢⱼ</span>
          </div>
          <div class="field">
            <label>Source charges (one per line: <code>q (C), x (m), y (m), z (m)</code>)</label>
            <textarea id="chgList" rows="4">1e-6, -0.5, 0, 0
-1e-6, 0.5, 0, 0</textarea>
          </div>
          <div class="form-grid" style="margin-top:8px">
            <div class="field"><label>Field Point P (x, y, z) <span class="unit">m</span></label><input id="chgP" type="text" value="0, 0.5, 0" /></div>
            <div class="field"><label>Test charge q₀ at P <span class="unit">C</span></label><input id="chgQ0" type="number" step="any" value="1.602176634e-19" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcCharges()">Compute E, V, F &amp; U_sys</button></div>
          <div class="out-box" id="chgOut"></div>
        </div>

        <!-- Continuous Distributions + Particle Acceleration + Q20 String Tension -->
        <div class="card" data-card="field-shapes">
          <div class="card-head">
            <h2 class="card-title">Infinite Line, Plane, Parallel Plates &amp; Potential Drop ΔV</h2>
            <span class="card-sub">Also solves Charged Pendulum / String in Uniform E (Exam Q20!)</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Line density λ <span class="unit">C/m</span></label><input id="edLam" type="number" step="any" value="1e-6" /></div>
            <div class="field"><label>Dist z from line <span class="unit">m</span></label><input id="edZ" type="number" step="any" value="0.1" /></div>
            <div class="field"><label>Surface density σ <span class="unit">C/m²</span></label><input id="edSig" type="number" step="any" value="1e-6" /></div>
            <div class="field"><label>Accel. Potential ΔV <span class="unit">V</span></label><input id="edDV" type="number" step="any" value="200" /></div>
            <div class="field"><label>Particle Preset</label>
              <select id="edPart">
                <option value="proton" selected>Proton (+e, 1.6726e-27 kg)</option>
                <option value="electron">Electron (−e, 9.1094e-31 kg)</option>
                <option value="alpha">Alpha (+2e, 6.6447e-27 kg)</option>
              </select>
            </div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcFieldDist()">Compute E &amp; Speed v</button></div>
          <div class="out-box" id="edOut"></div>
          <div class="callout ok" style="margin-top:10px; font-size:12.5px">
            <strong>Exam Q20 (2024) Exact Result (String length l in uniform E):</strong> Block starts perpendicular to E (90° away) and swings to parallel to E: <code>W = qEl = ½mv² ⇒ mv²/l = 2qE</code>. Radial N2: <code>T − qE = 2qE ⇒ T = 3qE</code>! (General release angle θ₀ from E: <code>T = qE(3 − 2cosθ₀)</code>.)
          </div>
        </div>
      </div>

      <!-- NEW: Charged Particle Falling in Uniform E-Field + Gravity (Dec 2025 Q16, Q17, Q18 & June 2025 Q20!) -->
      <div class="card" data-card="charged-ball" style="margin-top:16px">
        <div class="card-head">
          <h2 class="card-title">Charged Ball Falling in Uniform E-Field + Gravity</h2>
          <span class="card-sub">Solves Dec 2025 Q16–Q18 (a, v, direction of E, and |E| = m|g − a|/|q|) &amp; June 2025 Q20!</span>
        </div>
        <div class="form-grid">
          <div class="field"><label>Mass m <span class="unit">g</span></label><input id="efM" type="number" step="any" value="53" /></div>
          <div class="field"><label>Charge q <span class="unit">mC (signed!)</span></label><input id="efQ" type="number" step="any" value="0.13" /></div>
          <div class="field"><label>Fall height h <span class="unit">cm</span></label><input id="efH" type="number" step="any" value="20" /></div>
          <div class="field"><label>Fall time t <span class="unit">s</span></label><input id="efT" type="number" step="any" value="0.65" /></div>
          <div class="field"><label>Initial v₀ <span class="unit">m/s (down)</span></label><input id="efV0" type="number" step="any" value="0" /></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" onclick="calcEFieldFall()">Solve a, v, E Direction &amp; |E|</button>
          <button class="btn btn-sm" onclick="preset2025Q16_18()">Dec 2025 Q16–Q18</button>
        </div>
        <div class="out-box" id="efOut"></div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- Resistance Ratio (Exam Q19!), Geometry & Temp Dependence -->
        <div class="card" data-card="resistance">
          <div class="card-head">
            <h2 class="card-title">Resistance R = ρL/A, Ratio R_A/R_B (Exam Q19!) &amp; Temp</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>L_A <span class="unit">any unit</span></label><input id="rrLa" type="number" step="any" value="10" /></div>
            <div class="field"><label>d_A (diameter) <span class="unit">any unit</span></label><input id="rrDa" type="number" step="any" value="1" /></div>
            <div class="field"><label>L_B <span class="unit">same as L_A</span></label><input id="rrLb" type="number" step="any" value="50" /></div>
            <div class="field"><label>d_B (diameter) <span class="unit">same as d_A</span></label><input id="rrDb" type="number" step="any" value="2" /></div>
            <div class="field"><label>ρ_A / ρ_B ratio</label><input id="rrRho" type="number" step="any" value="1" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcResRatio()">Compute Ratio R_A / R_B</button>
            <button class="btn btn-sm" onclick="presetQ19()">Load Dec 2024 Q19</button>
          </div>
          <div class="out-box" id="rrOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Wire Resistance, Temp ρ(T) &amp; Drift Velocity v_d = I/(nqA)</div>
          <div class="form-grid">
            <div class="field"><label>ρ₀ <span class="unit">Ω·m (Cu=1.68e-8)</span></label><input id="wrRho" type="number" step="any" value="1.68e-8" /></div>
            <div class="field"><label>Length L <span class="unit">m</span></label><input id="wrL" type="number" step="any" value="100" /></div>
            <div class="field"><label>Diameter d <span class="unit">mm</span></label><input id="wrD" type="number" step="any" value="2" /></div>
            <div class="field"><label>Temp coeff α <span class="unit">1/K (Cu=0.0039)</span></label><input id="wrAlp" type="number" step="any" value="0.0039" /></div>
            <div class="field"><label>ΔT = T − T₀ <span class="unit">K</span></label><input id="wrDT" type="number" step="any" value="0" /></div>
            <div class="field"><label>Current I <span class="unit">A</span></label><input id="wrI" type="number" step="any" value="5" /></div>
            <div class="field"><label>Carrier n <span class="unit">m⁻³ (Cu=8.5e28)</span></label><input id="wrN" type="number" step="any" value="8.5e28" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcWire()">Compute R, V, P &amp; v_d</button></div>
          <div class="out-box" id="wrOut"></div>
        </div>

        <!-- Ohm's Law, Power & Resistor Combinations -->
        <div class="card" data-card="ohm">
          <div class="card-head">
            <h2 class="card-title">Ohm's Law, Electric Power &amp; Series / Parallel Resistors</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>Voltage V <span class="unit">V (opt)</span></label><input id="ohmV" type="number" step="any" value="12" /></div>
            <div class="field"><label>Current I <span class="unit">A (opt)</span></label><input id="ohmI" type="number" step="any" placeholder="blank" /></div>
            <div class="field"><label>Resistance R <span class="unit">Ω (opt)</span></label><input id="ohmR" type="number" step="any" value="4" /></div>
            <div class="field"><label>Power P <span class="unit">W (opt)</span></label><input id="ohmP" type="number" step="any" placeholder="blank" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcOhm()">Solve Any 2 → All 4</button></div>
          <div class="out-box" id="ohmOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="field">
            <label>Resistors list (Ω, comma separated — computes BOTH Series &amp; Parallel R_eq)</label>
            <input id="resList" type="text" value="10, 20, 30" />
          </div>
          <div class="btn-row"><button class="btn btn-sm btn-primary" onclick="calcResNet()">Compute R_series &amp; R_parallel</button></div>
          <div class="out-box" id="resNetOut"></div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes &amp; Formulas — Electrostatics, Potential &amp; Ohm's Law</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">Coulomb, Field &amp; Potential</div><div class="f-eq">F = k·qQ/r² r̂ | E = k·Q/r² r̂<br>V = k·Q/r | U = qV | E = −∇V</div><div class="f-note">k = 1/(4πε₀) = 8.98755×10⁹ N·m²/C². Electric field ALWAYS points from HIGH potential to LOW potential!</div></div>
            <div class="f-card"><div class="f-name">Continuous Distributions</div><div class="f-eq">Infinite line: E = λ / (2πε₀ r)<br>Single infinite plane: E = σ / (2ε₀)<br>Two opposite plates (±σ): E = σ / ε₀</div><div class="f-note"><strong>EXAM TRAP (Q23):</strong> Between TWO oppositely charged infinite plates (+σ and −σ), the fields ADD: σ/(2ε₀) + σ/(2ε₀) = σ/ε₀ (no factor of 2!).</div></div>
            <div class="f-card"><div class="f-name">Current, Resistance &amp; Power</div><div class="f-eq">I = dQ/dt = nqAv_d | V = IR<br>R = ρL/A | ρ(T) = ρ₀(1 + α(T−T₀))<br>P = IV = I²R = V²/R</div><div class="f-note">Circular wire: A = πr² = πd²/4, so R ∝ L/d². Doubling diameter reduces resistance by a factor of 4!</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 11: MAGNETISM, BIOT-SAVART, LENZ & MOTORS ==================== -->
    <section class="module" id="mod-mag">
      <div class="mod-header">
        <div>
          <h1>Magnetism, 3D Right-Hand Rule, Biot-Savart, Induction, Lenz's Law &amp; Motors</h1>
          <p>3D vector cross-product &amp; RHR checker (Q21, Q24, Q25!), Velocity Selector (Q23!), Coaxial Solenoids (Q22!), Interactive Lenz's Law (Q26!), and Generators/Motors.</p>
        </div>
        <span class="mod-lectures">Autumn E9, E10, E11 &amp; E12 • Exam Q21–Q26</span>
      </div>

      <div class="grid-2">
        <!-- 3D Right-Hand Rule & Cross Product Workbench (Q21, Q24, Q25!) -->
        <div class="card" data-card="right-hand-rule">
          <div class="card-head">
            <h2 class="card-title">3D Right-Hand Rule &amp; Cross-Product Solver</h2>
            <span class="card-sub">Handles q &lt; 0 electrons automatically! Solves Exam Q21 &amp; Q25</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Formula</label>
              <select id="rhrMode">
                <option value="lorentz" selected>Lorentz: F = q (v × B)</option>
                <option value="wire">Wire Force: F = I (l × B)</option>
                <option value="dipole">Dipole Torque: τ = μ × B</option>
                <option value="torque">Mech Torque: τ = r × F</option>
              </select>
            </div>
            <div class="field"><label>Charge or current <span class="unit">q or I</span></label><input id="rhrS" type="number" step="any" value="-1" data-nounc /></div>
            <div class="field"><label>Vector A (v, l, μ, r)</label>
              <select id="rhrA">
                <option value="0,1,0" selected>+y (Up ↑)</option>
                <option value="0,-1,0">−y (Down ↓)</option>
                <option value="1,0,0">+x (Right →)</option>
                <option value="-1,0,0">−x (Left ←)</option>
                <option value="0,0,1">+z (Out of screen ⊙)</option>
                <option value="0,0,-1">−z (Into screen ⊗)</option>
              </select>
            </div>
            <div class="field"><label>Vector B (B or F)</label>
              <select id="rhrB">
                <option value="0,0,1" selected>+z (Out of screen ⊙)</option>
                <option value="0,0,-1">−z (Into screen ⊗)</option>
                <option value="1,0,0">+x (Right →)</option>
                <option value="-1,0,0">−x (Left ←)</option>
                <option value="0,1,0">+y (Up ↑)</option>
                <option value="0,-1,0">−y (Down ↓)</option>
              </select>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcRHR()">Evaluate Direction &amp; Cross Product</button>
            <button class="btn btn-sm" onclick="presetQ21()">Dec 2024 Q21 (CCW e⁻)</button>
            <button class="btn btn-sm" onclick="presetQ25()">Dec 2024 Q25 (Spiral e⁻)</button>
          </div>
          <div class="out-box" id="rhrOut"></div>
        </div>

        <!-- Velocity Selector, Cyclotron, Mass Spec & Hall Effect (Exam Q23!) -->
        <div class="card" data-card="velocity-selector">
          <div class="card-head">
            <h2 class="card-title">Velocity Selector (Crossed E &amp; B), Cyclotron &amp; Hall Probe</h2>
            <span class="card-sub">Full ΔV → v → E → B pipeline! Solves Exam Q23 in 1 click</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Particle</label>
              <select id="vsPart" onchange="applyVsPart()">
                <option value="proton" selected>Proton (+e, 1.67e-27 kg)</option>
                <option value="electron">Electron (−e, 9.109e-31 kg)</option>
                <option value="custom">Custom q, m</option>
              </select>
            </div>
            <div class="field"><label>|q| <span class="unit">C</span></label><input id="vsQ" type="number" step="any" value="1.602176634e-19" /></div>
            <div class="field"><label>Mass m <span class="unit">kg</span></label><input id="vsM" type="number" step="any" value="1.67e-27" /></div>
            <div class="field"><label>Accel. ΔV <span class="unit">V</span></label><input id="vsDV" type="number" step="any" value="200" /></div>
            <div class="field"><label>Plates ±σ <span class="unit">C/m² (E=σ/ε₀)</span></label><input id="vsSig" type="number" step="any" value="1.00e-6" /></div>
            <div class="field"><label>OR direct E <span class="unit">V/m (opt)</span></label><input id="vsE" type="number" step="any" placeholder="overrides σ" /></div>
            <div class="field"><label>B (for cyclotron r, T) <span class="unit">T (opt)</span></label><input id="vsB" type="number" step="any" placeholder="uses B_sel if blank" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcVelSelector()">Solve Velocity Selector &amp; Cyclotron</button>
            <button class="btn btn-sm" onclick="presetQ23()">Load Dec 2024 Q23</button>
          </div>
          <div class="out-box" id="vsOut"></div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <!-- Magnetic Fields from Currents (Wire, Loop, Solenoid, Toroid, Coaxial Q22, Dipole Flip) -->
        <div class="card" data-card="b-fields">
          <div class="card-head">
            <h2 class="card-title">B-Fields from Currents, Core Materials &amp; Dipole Flip Work</h2>
            <span class="card-sub">Wire, Parallel Wires, Loop on Axis, Solenoid (χ), Toroid, Rep p.42</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Geometry</label>
              <select id="bfType">
                <option value="wire">Long Straight Wire: μ₀I / (2πR)</option>
                <option value="parallel">Two Parallel Wires: F/l = μ₀I₁I₂/(2πr)</option>
                <option value="loop" selected>Circular Loop on Axis: μ₀NIR² / [2(R²+y²)^(3/2)]</option>
                <option value="solenoid">Solenoid w/ Core: B = (1+χ)μ₀(N/L)I</option>
                <option value="toroid">Toroid: B = (1+χ)μ₀NI / (2πr)</option>
                <option value="concentric">Concentric Loops Flip 180° (Rep p.42–43)</option>
              </select>
            </div>
            <div class="field"><label>I or I₁ <span class="unit">A</span></label><input id="bfI1" type="number" step="any" value="2" /></div>
            <div class="field"><label>I₂ (parallel/concentric) <span class="unit">A</span></label><input id="bfI2" type="number" step="any" value="5" /></div>
            <div class="field"><label>Radius R or a_in <span class="unit">m</span></label><input id="bfR" type="number" step="any" value="0.01" /></div>
            <div class="field"><label>Axis y / Length L / b_out <span class="unit">m</span></label><input id="bfY" type="number" step="any" value="2" /></div>
            <div class="field"><label>Turns N</label><input id="bfN" type="number" step="any" value="1" /></div>
            <div class="field"><label>Susceptibility χ <span class="unit">0=vacuum</span></label><input id="bfChi" type="number" step="any" value="0" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" onclick="calcBField()">Compute B / F / Work</button>
            <button class="btn btn-sm" onclick="presetRep42()">Rep p.42 Concentric Flip</button>
          </div>
          <div class="out-box" id="bfOut"></div>
        </div>

        <!-- Faraday's Law, Interactive Lenz's Law Matrix (Q26!), Motional EMF & Generators -->
        <div class="card" data-card="lenz-faraday">
          <div class="card-head">
            <h2 class="card-title">Interactive Lenz's Law Checker (Q26!), Faraday &amp; Generators</h2>
          </div>
          <div class="form-grid">
            <div class="field"><label>External B Direction</label>
              <select id="lenzB">
                <option value="out" selected>Out of screen (⊙, +z)</option>
                <option value="in">Into screen (⊗, −z)</option>
                <option value="zero">B = 0 (crossing zero)</option>
              </select>
            </div>
            <div class="field"><label>How is B changing (dB/dt)?</label>
              <select id="lenzChg">
                <option value="pos">dB/dt &gt; 0 (Becoming more Out ⊙ / less In ⊗)</option>
                <option value="neg" selected>dB/dt &lt; 0 (Becoming less Out ⊙ / more In ⊗)</option>
                <option value="zero">dB/dt = 0 (Peak / Trough / Constant)</option>
              </select>
            </div>
          </div>
          <div class="btn-row"><button class="btn btn-primary" onclick="calcLenz()">Determine Induced Current Direction</button></div>
          <div class="out-box" id="lenzOut"></div>

          <hr style="border:none; border-top:1px solid var(--sv-border); margin:12px 0" />
          <div class="card-sub" style="font-weight:700; color:var(--sv-ink); margin-bottom:6px">Faraday EMF, Linear B(t) (2025 Q23–24!), Motional Rail, Rotating Rod &amp; AC Generator</div>
          <div class="form-grid">
            <div class="field"><label>Mode</label>
              <select id="farMode">
                <option value="lin" selected>Square/Loop Linear B(t) = B₀(c + ωt) (2025 Q23–24)</option>
                <option value="exp">Exponential B(t) = B₀·e^(−αt) (L12 Ex 13.2)</option>
                <option value="rail">Sliding Rail: ε = Blv, I = Blv/R</option>
                <option value="rod">Rotating Rod on Arc: ε = ½Br²ω (L12 Ex 13.5)</option>
                <option value="ac">AC Generator: ε_max = NBAω</option>
                <option value="hall">Hall Probe: V_H = IBl/(neA)</option>
              </select>
            </div>
            <div class="field"><label>B or B₀ <span class="unit">T</span></label><input id="farB" type="number" step="any" value="0.21" /></div>
            <div class="field"><label>Side a / l / r / Area A <span class="unit">m or m²</span></label><input id="farL" type="number" step="any" value="0.10" /></div>
            <div class="field"><label>ω (s⁻¹) / v / α / I <span class="unit">SI</span></label><input id="farV" type="number" step="any" value="6.0" /></div>
            <div class="field"><label>Resistance R <span class="unit">Ω (35 mΩ = 0.035)</span></label><input id="farR" type="number" step="any" value="0.035" /></div>
            <div class="field"><label>N turns / t (exp) / c / A</label><input id="farExtra" type="number" step="any" value="1" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" onclick="calcFaraday()">Compute ε, I, E_ind &amp; Power</button>
            <button class="btn btn-sm" onclick="preset2025Q24()">Dec 2025 Q23–24</button>
          </div>
          <div class="out-box" id="farOut"></div>
        </div>
      </div>

      <!-- NEW: 4-Wire Square Zero-B Solver (Dec 2025 Q20) & Square Loop near Long Wire (Training 2025 Q19) -->
      <div class="grid-2" style="margin-top:16px">
        <div class="card" data-card="four-wires">
          <div class="card-head">
            <h2 class="card-title">4-Wire Square Center B-Field &amp; Zero-Field Solver (Dec 2025 Q20!)</h2>
            <span class="card-sub">Equidistant left, right, top &amp; bottom long straight wires → finds Wire #4 for B_center = 0!</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Wire #1 (Left): I₁ <span class="unit">A (+Up, −Down)</span></label><input id="sqW1" type="number" step="any" value="7" /></div>
            <div class="field"><label>Wire #2 (Right): I₂ <span class="unit">A (+Up, −Down)</span></label><input id="sqW2" type="number" step="any" value="13" /></div>
            <div class="field"><label>Wire #3 (Top): I₃ <span class="unit">A (+Right, −Left)</span></label><input id="sqW3" type="number" step="any" value="5" /></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" onclick="calcFourWires()">Solve Wire #4 (Bottom) for B = 0</button>
            <button class="btn btn-sm" onclick="preset2025Q20()">Dec 2025 Q20</button>
          </div>
          <div class="out-box" id="sqWOut"></div>
        </div>

        <div class="card" data-card="loop-near-wire">
          <div class="card-head">
            <h2 class="card-title">Square Current Loop Near Long Straight Wire (Training 2025 Q19)</h2>
            <span class="card-sub">Net force F = (μ₀ I i a / 2π) · (1/h − 1/(h + a))</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Wire current I <span class="unit">A</span></label><input id="lwI" type="number" step="any" value="7.0" /></div>
            <div class="field"><label>Loop current i <span class="unit">A</span></label><input id="lwLoopI" type="number" step="any" value="3.0" /></div>
            <div class="field"><label>Loop side a <span class="unit">m</span></label><input id="lwA" type="number" step="any" value="0.30" /></div>
            <div class="field"><label>Gap distance h <span class="unit">m</span></label><input id="lwH" type="number" step="any" value="0.10" /></div>
          </div>
          <div class="btn-row"><button class="btn btn-primary btn-sm" onclick="calcLoopWire()">Compute Net Force on Loop</button></div>
          <div class="out-box" id="lwOut"></div>
        </div>
      </div>

      <details class="note-block">
        <summary>Complete Notes — Right-Hand Rules, Lenz's Law, Motors &amp; Maxwell's Equations</summary>
        <div class="note-body">
          <div class="formula-grid">
            <div class="f-card"><div class="f-name">All 4 Right-Hand Rules (Repetition p.46)</div><div class="f-eq">1. Cross Product C = A × B: Thumb=A, Index=B, Middle=C<br>2. Straight Wire B: Thumb=I → Fingers curl along B<br>3. Loop/Solenoid B: Fingers curl along I → Thumb=B<br>4. Dipole μ = NIA n̂: Fingers curl along I → Thumb=μ</div><div class="f-note"><strong>ELECTRON TRAP:</strong> For q = −e, ALWAYS flip the direction of v × B!</div></div>
            <div class="f-card"><div class="f-name">Magnetic Materials (E11)</div><div class="f-eq">μ = (1 + χ)μ₀ &nbsp;|&nbsp; B = μnI</div><div class="f-note">Paramagnetic (χ &gt; 0): temporary alignment • Diamagnetic (χ &lt; 0): temporary opposition • Ferromagnetic (χ ≫ 0): permanent alignment.</div></div>
            <div class="f-card"><div class="f-name">3 Electric Motor Types (E12)</div><div class="f-eq">τ = μ × B &nbsp;|&nbsp; U = −μ · B</div><div class="f-note"><strong>1. Ørsted / Stepper:</strong> Switches stator electromagnets to step rotor accurately. <strong>2. DC Motor:</strong> Split-ring <em>commutator</em> reverses current in rotor every ½ turn so torque keeps same sign. <strong>3. Induction Motor:</strong> 3-phase AC creates rotating stator B-field → induces currents &amp; μ in shorted rotor bars → torque (brushless, high efficiency, EVs).</div></div>
            <div class="f-card"><div class="f-name">Maxwell's 4 Equations &amp; Faraday Scaling (2025 Q23!)</div><div class="f-eq">∇·E = ρ/ε₀ | ∇·B = 0 | ∇×E = −∂B/∂t<br>ε = −dΦ/dt = −a²·dB/dt (INDEPENDENT of R!)</div><div class="f-note">Doubling square side a multiplies area a² and EMF ε by 4×! Doubling resistance R halves induced current I = ε/R, but does NOT change EMF ε!</div></div>
          </div>
        </div>
      </details>
    </section>

    <!-- ==================== MODULE 12: EXAM REFERENCE HUB (DEC 2025, DEC 2024 & 2024–2026 PATTERNS) ==================== -->
    <section class="module" id="mod-exam">
      <div class="mod-header">
        <div>
          <h1>DTU 10060 Exam Reference Hub — Dec 2025, Dec 2024 &amp; 2024–2026 Patterns</h1>
          <p>Complete worked solutions, official answer keys, distractor trap warnings, and 1-click "Open in Calculator" buttons.</p>
        </div>
        <span class="mod-lectures">Dec 2025 (24 Q) • Dec 2024 (26 Q) • 2024–2026 Archive</span>
      </div>

      <div class="subtabs" id="examSetTabs">
        <button class="subtab active" onclick="switchExamSet('2025', this)">Dec 2025 Exam (Q1–Q24)</button>
        <button class="subtab" onclick="switchExamSet('2024', this)">Dec 2024 Exam (Q1–Q26)</button>
        <button class="subtab" onclick="switchExamSet('patterns', this)">2024–2026 High-Yield Patterns &amp; Exercises</button>
      </div>

      <div class="btn-row" id="examFilterRow" style="margin-top:0; margin-bottom:14px">
        <button class="pill-btn active" onclick="filterExam('all', this)">All</button>
        <button class="pill-btn" onclick="filterExam('mech', this)">Mechanics &amp; Data</button>
        <button class="pill-btn" onclick="filterExam('thermo', this)">Thermodynamics</button>
        <button class="pill-btn" onclick="filterExam('em', this)">Electromagnetism</button>
      </div>

      <div id="examList"></div>
    </section>

  </div>
</div>

<div class="drawer-backdrop" id="drawerBackdrop"></div>
<aside class="drawer" id="scratchDrawer" aria-label="Calculator">
  <div class="drawer-head">
    <div>
      <strong>Calculator</strong>
      <div class="drawer-sub">Knows the constants: g, G, c, R, kB, NA, e, me, mp, eps0, mu0, kC, sigma, atm, cw, Lf, Lv, ME, RE, pi and ans</div>
    </div>
    <button class="btn btn-sm" id="closeScratchBtn" type="button" aria-label="Close the calculator">✕</button>
  </div>
  <div class="drawer-body">
    <div class="field">
      <label for="scrInput">Expression (Enter evaluates · ^, sqrt, ln, log10, and sind/cosd/tand for degrees)</label>
      <input id="scrInput" type="text" placeholder="e.g. sqrt(2*e*200/mp) or 1.35*atm*3.2e-3/(0.02*R)" autocomplete="off" />
    </div>
    <div class="btn-row" style="margin-top:0">
      <button class="btn btn-primary btn-sm" onclick="evalScratch()">Evaluate (=)</button>
      <button class="btn btn-sm" onclick="clearScratch()">Clear history</button>
    </div>
    <div class="pills">
      <button class="pill-btn mono" onclick="insScr('g')">g</button>
      <button class="pill-btn mono" onclick="insScr('R')">R</button>
      <button class="pill-btn mono" onclick="insScr('kB')">kB</button>
      <button class="pill-btn mono" onclick="insScr('NA')">NA</button>
      <button class="pill-btn mono" onclick="insScr('e')">e</button>
      <button class="pill-btn mono" onclick="insScr('me')">me</button>
      <button class="pill-btn mono" onclick="insScr('mp')">mp</button>
      <button class="pill-btn mono" onclick="insScr('eps0')">eps0</button>
      <button class="pill-btn mono" onclick="insScr('mu0')">mu0</button>
      <button class="pill-btn mono" onclick="insScr('kC')">kC</button>
      <button class="pill-btn mono" onclick="insScr('G')">G</button>
      <button class="pill-btn mono" onclick="insScr('c')">c</button>
      <button class="pill-btn mono" onclick="insScr('sigma')">sigma</button>
      <button class="pill-btn mono" onclick="insScr('atm')">atm</button>
      <button class="pill-btn mono" onclick="insScr('cw')">cw</button>
      <button class="pill-btn mono" onclick="insScr('Lf')">Lf</button>
      <button class="pill-btn mono" onclick="insScr('pi')">pi</button>
      <button class="pill-btn mono" onclick="insScr('ans')">ans</button>
    </div>
    <div id="scrHistory" class="scr-history"></div>
  </div>
</aside>
`;

/* ============================================================================
   DTU 10060 / 10063 PHYSICS EXAM MASTER TOOLKIT — 100% OFFLINE ENGINE
   ============================================================================ */

// ---------- CONSTANTS & HELPERS ----------
const PHYS = {
  get g() { return parseFloat(document.getElementById('globalG')?.value || '9.82'); },
  g0: 9.80665,
  G: 6.67430e-11,
  c: 299792458,
  R: 8.314462618,
  kB: 1.380649e-23,
  NA: 6.02214076e23,
  e: 1.602176634e-19,
  me: 9.1093837015e-31,
  mp: 1.67262192369e-27,
  mn: 1.67492749804e-27,
  u: 1.66053906660e-27,
  eps0: 8.8541878128e-12,
  mu0: 4 * Math.PI * 1e-7,
  kC: 8.9875517923e9,
  sigma: 5.670374419e-8,
  atm: 101325,
  ME: 5.9722e24,
  RE: 6.371e6,
  MS: 1.9885e30,
  AU: 1.495978707e11
};

const $ = id => document.getElementById(id);
const num = id => {
  const s = ($(id)?.value ?? '').trim();
  if (s === '') return NaN;
  const x = Number(s);
  return UNC.mode ? uncRead(id, x) : x;
};
const isNum = x => typeof x === 'number' && Number.isFinite(x);

function fmt(x, sig = 5) {
  if (UNC.mode && !UNC.mute) { const t = uncTape(x); if (t !== undefined) return t; }
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const ax = Math.abs(x);
  if (ax >= 1e5 || (ax > 0 && ax < 1e-3)) return x.toExponential(sig - 1);
  return Number(x.toPrecision(sig)).toString();
}

function resGrid(items) {
  return '<div class="res-grid">' + items.map(([label, val, hi]) =>
    `<div class="res-item${hi ? ' hi' : ''}"><div class="res-label">${label}</div><div class="res-val mono">${val}</div></div>`
  ).join('') + '</div>';
}

function setOut(id, html, cls = '') {
  if (UNC.mode === 'rec' || UNC.mode === 'nudge') return;   // a silent pass of the uncertainty propagation
  if (UNC.mode === 'show') UNC.outs.push(id);               // the ± note goes under the box the function wrote to
  const el = $(id);
  el.className = 'out-box' + (cls ? ' ' + cls : '');
  el.innerHTML = html;
}

function clearInputs(ids) { ids.forEach(i => { if ($(i)) $(i).value = ''; }); }

// DTU 1-2-3 uncertainty rounding rule
function formatDTU(val, unc) {
  if (!Number.isFinite(val) || !Number.isFinite(unc) || unc <= 0) return `${fmt(val)} ± ${fmt(unc)}`;
  const exp = Math.floor(Math.log10(unc));
  const lead = unc / Math.pow(10, exp);
  const sig = (lead < 3.5) ? 2 : 1; // 1, 2, or 3 -> 2 sig figs
  const decimals = Math.max(0, -(exp - (sig - 1)));
  const factor = Math.pow(10, exp - (sig - 1));
  const rUnc = Math.round(unc / factor) * factor;
  const rVal = Math.round(val / factor) * factor;
  if (exp >= 4 || exp <= -4) {
    return `(${(rVal / Math.pow(10, exp)).toFixed(sig - 1)} ± ${(rUnc / Math.pow(10, exp)).toFixed(sig - 1)}) × 10^${exp}`;
  }
  return `${rVal.toFixed(decimals)} ± ${rUnc.toFixed(decimals)}`;
}

// ---------- UNCERTAINTIES (the ± Uncertainties switch at the top of the solver) ----------
// With the switch on, every number input of a card gets a σ box (id = the input's id + '_unc', in the same unit as
// the input). Every calc*/run* function is wrapped by uncWrap: if a σ box of an input it reads with num() is filled
// in, it is run again, silently, with that input nudged a little up and down, and every number it shows with fmt()
// gets its propagated uncertainty (independent inputs, linear: σ_f = √Σ(∂f/∂x·σₓ)²), written with the course's
// 1-2-3 rounding rule. So a card gets uncertainties for free if it
//   - reads its inputs with num('id') (not parseFloat($('id').value)), and
//   - shows its results with fmt(x), and does the same steps for nearby inputs (same number of fmt calls).
// data-nounc on an <input> (or on a whole card) gives it no σ box: use it for counts, indices and settings.
// A calc function can also call uncSigma('id') and uncOn() itself for a result it shows another way.
const UNC = { on: false, mode: null, mute: 0, tape: null, sig: null, idx: 0, read: null, nudge: null, owner: new Map(), cur: null, ran: new Set(), outs: [] };
const uncOn = () => UNC.on;
// σ typed in the box next to input id (NaN when empty or the switch is off).
function uncSigma(id) {
  if (!UNC.on) return NaN;
  const el = $(id + '_unc'); if (!el) return NaN;
  const s = el.value.trim().replace(',', '.'); if (!s) return NaN;
  const x = Math.abs(Number(s));
  return x > 0 ? x : NaN;
}
// Called by num() during a wrapped run: remembers which inputs were read, and nudges the one being varied.
function uncRead(id, x) {
  if (UNC.cur) UNC.owner.set(id, UNC.cur);
  if (!Number.isFinite(x)) return x;
  if (UNC.read && !UNC.read.has(id)) UNC.read.set(id, x);
  return UNC.nudge && UNC.nudge.id === id ? x + UNC.nudge.h : x;
}
// Called by fmt(): records the number shown (silent passes), or shows it with its uncertainty (last pass).
function uncTape(x) {
  if (UNC.mode === 'rec' || UNC.mode === 'nudge') { UNC.tape.push(x); return undefined; }
  if (UNC.mode !== 'show') return undefined;
  const s = UNC.sig[UNC.idx++];
  if (!(s > 0) || !Number.isFinite(x) || s <= 1e-9 * Math.abs(x)) return undefined;
  return uncFmt(x, s);
}
// x ± σ with the course's rounding (from the formula cards, features/solver/formulas.js).
function uncFmt(x, s) {
  return typeof FormulaCards != 'undefined' ? FormulaCards.roundUnc(x, s) : formatDTU(x, s);
}
function uncWrap(f, name) {
  const w = function (...args) {
    if (UNC.mode || !UNC.on) {   // switched off, or called from inside another wrapped run: just run it
      const prev = UNC.cur; if (!UNC.mode) { UNC.cur = w; UNC.mode = 'plain'; }
      try { return f.apply(this, args); } finally { if (UNC.mode === 'plain' && UNC.cur === w) UNC.mode = null; UNC.cur = prev; }
    }
    UNC.ran.add(w);
    UNC.cur = w;
    const pass = (mode, nudge) => {
      UNC.mode = mode; UNC.tape = []; UNC.nudge = nudge || null; UNC.read = mode === 'rec' ? new Map() : null;
      try { f.apply(this, args); } catch { UNC.tape = null; } finally { UNC.mode = null; UNC.nudge = null; }
      return UNC.tape;
    };
    let base, inputs = [];
    try {
      base = pass('rec');
      if (base) inputs = [...UNC.read].map(([id, x]) => ({ id, x, s: uncSigma(id) })).filter(v => v.s > 0);
    } finally { UNC.read = null; }
    if (!base || !inputs.length) {
      UNC.mode = 'plain';
      try { return f.apply(this, args); } finally { UNC.mode = null; UNC.cur = null; }
    }
    const sig2 = base.map(() => 0), failed = [];
    for (const v of inputs) {
      const h = Math.max(v.s * 1e-4, Math.abs(v.x) * 1e-9, 1e-300);
      const up = pass('nudge', { id: v.id, h }), dn = pass('nudge', { id: v.id, h: -h });
      if (!up || !dn || up.length !== base.length || dn.length !== base.length) { failed.push(v); continue; }
      base.forEach((_, k) => { const d = (up[k] - dn[k]) / (2 * h) * v.s; if (Number.isFinite(d)) sig2[k] += d * d; });
    }
    UNC.mode = 'show'; UNC.sig = sig2.map(Math.sqrt); UNC.idx = 0; UNC.outs = [];
    try { return f.apply(this, args); }
    finally {
      UNC.mode = null; UNC.sig = null; UNC.cur = null;
      uncNote(inputs, failed);
    }
  };
  w.uncName = name;
  return w;
}
// A line under the card's result: which σ were used (and which could not be propagated).
function uncNote(inputs, failed) {
  const card = $(inputs[0].id)?.closest('.card'); if (!card) return;
  const outs = [...card.querySelectorAll('.out-box')]; if (!outs.length) return;
  const wrote = UNC.outs.map(id => $(id)).filter(o => o && o.innerHTML.trim());
  const label = id => {
    const f = $(id)?.closest('.field')?.querySelector('label');
    const t = f ? [...f.childNodes].filter(n => n.nodeType === 3 || !n.classList?.contains('unit')).map(n => n.textContent).join('').trim() : '';
    return t || id;
  };
  const ok = inputs.filter(v => !failed.includes(v));
  let h = `± from ${ok.map(v => `${label(v.id)} ± ${fmt(v.s, 3)}`).join(', ') || 'nothing'}: independent uncertainties, σ = √Σ(∂f/∂x·σₓ)², rounded with the 1-2-3 rule.`;
  if (failed.length) h += ` Could not propagate ${failed.map(v => label(v.id)).join(', ')}: the calculation changes form near that value.`;
  // setOut replaces a box's content, so only boxes written now lose their old note; the note goes under the last.
  const out = wrote.at(-1) || outs.find(o => o.innerHTML.trim()) || outs[0];
  out.querySelector(':scope > .unc-note')?.remove();
  const p = document.createElement('p');
  p.className = 'unc-note' + (failed.length ? ' warn' : '');
  p.textContent = h;
  out.append(p);
}
// Adds a σ box next to every number input of the cards (not in the reference, uncertainty and exam parts).
function uncAddBoxes() {
  document.querySelectorAll('.sv .module:not(#mod-overview):not(#mod-uncertainty):not(#mod-exam) .card[data-card]:not([data-nounc]) input[type=number][id]:not([data-nounc])').forEach(inp => {
    if ($(inp.id + '_unc')) return;
    const box = document.createElement('input');
    box.type = 'text'; box.inputMode = 'decimal'; box.autocomplete = 'off';
    box.id = inp.id + '_unc'; box.className = 'unc-in'; box.placeholder = '± uncertainty';
    const lab = inp.closest('.field')?.querySelector('label')?.textContent.trim();
    box.setAttribute('aria-label', `Uncertainty of ${lab || inp.id}`);
    box.title = 'Uncertainty (±), in the same unit as the value';
    if (inp.parentElement.classList.contains('input-unit-row')) inp.after(box);
    else { const wrap = document.createElement('div'); wrap.className = 'unc-wrap'; inp.before(wrap); wrap.append(inp, box); }
  });
}
// Wraps every calc*/run* function (they are globals, so the buttons' onclick="calcX()" get the wrapped one).
function uncWrapAll() {
  for (const name of Object.keys(globalThis)) {
    if (!/^(calc|run)[A-Z]/.test(name) || name === 'runSearch' || typeof globalThis[name] != 'function' || globalThis[name].uncName) continue;
    globalThis[name] = uncWrap(globalThis[name], name);
  }
}
// The switch: show or hide the σ boxes, and work every card out again.
function uncSet(on) {
  UNC.on = !!on;
  for (const w of [...UNC.owner.values()].filter((w, i, a) => a.indexOf(w) === i)) { try { w(); } catch (err) { console.warn('Solver:', w.uncName, err); } }
  if (!UNC.on) document.querySelectorAll('.sv .unc-note').forEach(p => p.remove());
}

// Safe math evaluator with physics constants and optional extra scope
let lastAns = 0;
function evalMath(expr, extraScope = {}) {
  const clean = expr.replace(/\^/g, '**').replace(/π/g, 'pi');
  const scope = {
    g: PHYS.g, g0: PHYS.g0, G: PHYS.G, c: PHYS.c, R: PHYS.R, kB: PHYS.kB, NA: PHYS.NA,
    e: PHYS.e, me: PHYS.me, mp: PHYS.mp, mn: PHYS.mn, u: PHYS.u,
    eps0: PHYS.eps0, mu0: PHYS.mu0, kC: PHYS.kC, sigma: PHYS.sigma, atm: PHYS.atm,
    ME: PHYS.ME, RE: PHYS.RE, MS: PHYS.MS, AU: PHYS.AU,
    cw: 4190, cice: 2100, Lf: 334e3, Lv: 2256e3, rhow: 1000, rhoair: 1.2, MM: 7.35e22, RM: 1.737e6,
    pi: Math.PI, PI: Math.PI, E: Math.E, ans: lastAns,
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2,
    sind: x => Math.sin(x * Math.PI / 180),
    cosd: x => Math.cos(x * Math.PI / 180),
    tand: x => Math.tan(x * Math.PI / 180),
    asind: x => Math.asin(x) * 180 / Math.PI,
    acosd: x => Math.acos(x) * 180 / Math.PI,
    atand: x => Math.atan(x) * 180 / Math.PI,
    sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp,
    ln: Math.log, log: Math.log, log10: Math.log10, pow: Math.pow,
    min: Math.min, max: Math.max, floor: Math.floor, ceil: Math.ceil, round: Math.round,
    ...extraScope
  };
  const keys = Object.keys(scope);
  const vals = Object.values(scope);
  const fn = new Function(...keys, `"use strict"; return (${clean});`);
  return fn(...vals);
}

// ---------- CANVAS PLOTTING UTILITY ----------
function getCanvasColors() {
  // The colours are light-dark() values, so let the browser resolve them and turn the result into #rrggbb.
  const root = document.querySelector('.sv') || document.body;
  const probe = document.createElement('span');
  probe.hidden = true;
  root.append(probe);
  const hex = v => {
    probe.style.color = `var(${v})`;
    const s = getComputedStyle(probe).color;
    let n = (s.match(/-?[\d.]+/g) || ['0', '0', '0']).map(Number);
    if (s.startsWith('color(')) n = n.slice(0, 3).map(x => x * 255);
    return '#' + n.slice(0, 3).map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  };
  const col = {
    bg: hex('--sv-canvas-bg'), grid: hex('--sv-canvas-grid'), axis: hex('--sv-canvas-axis'), ink: hex('--sv-ink'),
    accent: hex('--sv-plot-1'), ok: hex('--sv-plot-2'), warn: hex('--sv-plot-3'), err: hex('--sv-plot-4')
  };
  probe.remove();
  return col;
}

function drawPlot(canvasId, series, opts = {}) {
  if (UNC.mode === 'rec' || UNC.mode === 'nudge') return;
  UNC.mute++;
  try { drawPlotNow(canvasId, series, opts); } finally { UNC.mute--; }
}
function drawPlotNow(canvasId, series, opts) {
  const c = $(canvasId);
  if (!c) return;
  const dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth || 520;
  const h = c.clientHeight || 230;
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const col = getCanvasColors();

  ctx.fillStyle = col.bg;
  ctx.fillRect(0, 0, w, h);

  let xs = [], ys = [];
  series.forEach(s => {
    s.pts.forEach(p => {
      if (Number.isFinite(p[0]) && Number.isFinite(p[1])) { xs.push(p[0]); ys.push(p[1]); }
    });
  });
  if (!xs.length) return;
  let xmin = opts.xmin ?? Math.min(...xs), xmax = opts.xmax ?? Math.max(...xs);
  let ymin = opts.ymin ?? Math.min(...ys), ymax = opts.ymax ?? Math.max(...ys);
  if (xmax === xmin) { xmin -= 1; xmax += 1; }
  if (ymax === ymin) { ymin -= 1; ymax += 1; }
  const ypad = (ymax - ymin) * 0.1;
  ymin -= ypad; ymax += ypad;
  const xpad = (xmax - xmin) * 0.05;
  if (opts.xpad !== false) { xmin -= xpad; xmax += xpad; }

  const padL = 52, padR = 16, padT = 22, padB = 32;
  const pw = w - padL - padR, ph = h - padT - padB;
  const sx = x => padL + (x - xmin) / (xmax - xmin) * pw;
  const sy = y => padT + ph - (y - ymin) / (ymax - ymin) * ph;

  // Grid lines
  ctx.strokeStyle = col.grid; ctx.lineWidth = 1;
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = col.axis;
  for (let i = 0; i <= 4; i++) {
    const gx = xmin + (xmax - xmin) * i / 4;
    const px = sx(gx);
    ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, padT + ph); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillText(fmt(gx, 3), px, h - 14);
    const gy = ymin + (ymax - ymin) * i / 4;
    const py = sy(gy);
    ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(padL + pw, py); ctx.stroke();
    ctx.textAlign = 'right'; ctx.fillText(fmt(gy, 3), padL - 6, py + 4);
  }

  // Zero axes
  ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2;
  if (ymin <= 0 && ymax >= 0) {
    ctx.beginPath(); ctx.moveTo(padL, sy(0)); ctx.lineTo(padL + pw, sy(0)); ctx.stroke();
  }
  if (xmin <= 0 && xmax >= 0) {
    ctx.beginPath(); ctx.moveTo(sx(0), padT); ctx.lineTo(sx(0), padT + ph); ctx.stroke();
  }

  // Axis labels
  ctx.fillStyle = col.ink; ctx.font = '600 12px Figtree, system-ui, sans-serif';
  if (opts.xlabel) { ctx.textAlign = 'center'; ctx.fillText(opts.xlabel, padL + pw / 2, h - 2); }
  if (opts.ylabel) { ctx.textAlign = 'left'; ctx.fillText(opts.ylabel, 6, 14); }

  const palette = [col.accent, col.ok, col.warn, col.err];
  series.forEach((s, idx) => {
    const sc = s.color || palette[idx % palette.length];
    ctx.strokeStyle = sc; ctx.lineWidth = s.width || 2.2;
    ctx.setLineDash(s.dashed ? [5, 4] : []);
    ctx.beginPath();
    s.pts.forEach((p, i) => {
      const px = sx(p[0]), py = sy(p[1]);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    if (s.fillZero && s.pts.length > 1) {
      ctx.save();
      ctx.lineTo(sx(s.pts[s.pts.length - 1][0]), sy(0));
      ctx.lineTo(sx(s.pts[0][0]), sy(0));
      ctx.closePath();
      ctx.fillStyle = sc + '22';
      ctx.fill();
      ctx.restore();
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Optional arrows on segments (for straight polygon pV cycles)
    const drawArrowAt = (x1, y1, x2, y2) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      if (!Number.isFinite(ang)) return;
      ctx.fillStyle = sc;
      ctx.beginPath();
      ctx.moveTo(mx + 7 * Math.cos(ang), my + 7 * Math.sin(ang));
      ctx.lineTo(mx - 6 * Math.cos(ang - 0.5), my - 6 * Math.sin(ang - 0.5));
      ctx.lineTo(mx - 6 * Math.cos(ang + 0.5), my - 6 * Math.sin(ang + 0.5));
      ctx.closePath(); ctx.fill();
    };
    if (s.arrows) {
      for (let i = 0; i < s.pts.length - 1; i++) {
        drawArrowAt(sx(s.pts[i][0]), sy(s.pts[i][1]), sx(s.pts[i + 1][0]), sy(s.pts[i + 1][1]));
      }
    } else if (s.midArrow && s.pts.length >= 2) {
      const m = Math.max(0, Math.min(s.pts.length - 2, Math.floor((s.pts.length - 1) / 2)));
      drawArrowAt(sx(s.pts[m][0]), sy(s.pts[m][1]), sx(s.pts[m + 1][0]), sy(s.pts[m + 1][1]));
    }
    if (s.labels) {
      ctx.fillStyle = col.ink; ctx.font = '600 12px Figtree, system-ui, sans-serif';
      s.labels.forEach(([x, y, txt]) => {
        const px = sx(x), py = sy(y);
        ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
        const nearRight = px > w - 85;
        ctx.textAlign = nearRight ? 'right' : 'left';
        ctx.fillText(txt, nearRight ? px - 7 : px + 7, py < padT + 16 ? py + 14 : py - 6);
      });
    }
  });

  // Legend (right-aligned so it never overlaps top-left ylabel)
  if (series.some(s => s.name)) {
    ctx.font = '11px Figtree, system-ui, sans-serif'; ctx.textAlign = 'left';
    let rx = w - padR;
    for (let idx = series.length - 1; idx >= 0; idx--) {
      const s = series[idx];
      if (!s.name) continue;
      const tw = ctx.measureText(s.name).width;
      rx -= (tw + 16);
      ctx.fillStyle = s.color || palette[idx % palette.length];
      ctx.fillRect(rx, 7, 10, 8);
      ctx.fillStyle = col.ink;
      ctx.fillText(s.name, rx + 14, 15);
      rx -= 12;
    }
  }
}

// ---------- MODULE 00: CONSTANTS, UNITS, GLOSSARY & SCRATCHPAD ----------
// [name, symbol in the calculator, value, unit, name in constants.py]
const CONST_LIST = [
  ['Gravitational acceleration (Denmark)', 'g', '9.82', 'm/s²', 'g'],
  ['Gravitational constant', 'G', '6.674 × 10⁻¹¹', 'N·m²/kg²', 'G'],
  ['Speed of light', 'c', '2.998 × 10⁸', 'm/s', 'c'],
  ['Gas constant', 'R', '8.314', 'J/(mol·K)', 'R'],
  ['Boltzmann constant', 'kB', '1.381 × 10⁻²³', 'J/K', 'k_B'],
  ['Avogadro constant', 'NA', '6.022 × 10²³', 'mol⁻¹', 'N_A'],
  ['Stefan–Boltzmann constant', 'sigma', '5.670 × 10⁻⁸', 'W/(m²·K⁴)', 'sigma_SB'],
  ['Standard atmosphere', 'atm', '1.013 × 10⁵', 'Pa', 'atm'],
  ['Atomic mass unit', 'u', '1.661 × 10⁻²⁷', 'kg', 'u'],
  ['Elementary charge', 'e', '1.602 × 10⁻¹⁹', 'C', 'e'],
  ['Electron mass', 'me', '9.11 × 10⁻³¹', 'kg', 'm_e'],
  ['Proton mass', 'mp', '1.67 × 10⁻²⁷', 'kg', 'm_p'],
  ['Vacuum permittivity ε₀', 'eps0', '8.854 × 10⁻¹²', 'C²/(N·m²) = F/m', 'epsilon_0'],
  ['Coulomb constant 1/(4πε₀)', 'kC', '8.988 × 10⁹', 'N·m²/C²', 'k_e'],
  ['Vacuum permeability μ₀', 'mu0', '4π × 10⁻⁷', 'T·m/A', 'mu_0'],
  ['Specific heat of water', 'cw', '4190', 'J/(kg·K)', 'c_water'],
  ['Specific heat of ice', 'cice', '2100', 'J/(kg·K)', 'c_ice'],
  ['Heat of fusion, water', 'Lf', '334 × 10³', 'J/kg', 'L_f_water'],
  ['Heat of vaporisation, water', 'Lv', '2256 × 10³', 'J/kg', 'L_v_water'],
  ['Density of water', 'rhow', '1000', 'kg/m³', 'rho_water'],
  ['Density of air', 'rhoair', '1.2', 'kg/m³', 'rho_air'],
  ['Earth: mass', 'ME', '5.97 × 10²⁴', 'kg', 'M_earth'],
  ['Earth: radius', 'RE', '6.37 × 10⁶', 'm', 'R_earth'],
  ['Moon: mass', 'MM', '7.35 × 10²²', 'kg', 'M_moon'],
  ['Moon: radius', 'RM', '1.737 × 10⁶', 'm', 'R_moon'],
  ['Sun: mass', 'MS', '1.99 × 10³⁰', 'kg', 'M_sun'],
  ['Earth–Sun distance (1 AU)', 'AU', '1.50 × 10¹¹', 'm', 'AU']
];

// [Danish, English, notes]. The first part is the course's official word list (ordliste_fysik.pdf);
// the rest are terms from the lecture slides.
const GLOSSARY = [
  ['Acceleration', 'Acceleration', 'Vector'],
  ['Vinkelacceleration', 'Angular acceleration', 'Vector'],
  ['Impulsmoment, angulært moment, bevægelsesmængdemoment', 'Angular momentum', 'Vector, L = r × p = Iω'],
  ['Vinkel', 'Angular position', 'Scalar'],
  ['Vinkelhastighed', 'Angular velocity', 'Vector'],
  ['Massemidtpunkt, tyngdepunkt', 'Center of mass', 'Vector'],
  ['Virkningsgrad', 'Coefficient of performance', 'Scalar (also: ydelsesfaktor, COP, K)'],
  ['Komposant', 'Component', 'Scalar'],
  ['Kosmisk mikrobølgebaggrundsstråling', 'Cosmic microwave background radiation', ''],
  ['Dæmpning', 'Damping', ''],
  ['Mørkt stof', 'Dark matter', ''],
  ['Forskydning', 'Displacement', 'Vector'],
  ['Afstand', 'Distance', 'Non-negative scalar'],
  ['Elastisk stød', 'Elastic collision', 'Kinetic energy is conserved'],
  ['Ligevægt', 'Equilibrium', ''],
  ['Ligefordelingsloven', 'Equipartition', ''],
  ['Undvigelsesfart', 'Escape speed', 'Scalar'],
  ['Fiktiv kraft', 'Fictitious force', 'Vector'],
  ['Kraft (kræfter)', 'Force(s)', 'Vector'],
  ['Mål', 'Gauge', ''],
  ['Tyngdekraft', 'Gravity', 'Vector'],
  ['Kraftens impuls', 'Impulse', 'Vector, J = Δp = F·Δt'],
  ['Uelastisk stød', 'Inelastic collision', 'Kinetic energy is lost'],
  ['Inertialsystem', 'Inertial frame', 'Coordinate system'],
  ['Isentrop, dvs. konstant entropi', 'Isentropic process', 'Constant entropy'],
  ['Isobar, dvs. konstant tryk', 'Isobaric process', 'Constant pressure'],
  ['Isokor, dvs. konstant volumen', 'Isochoric process', 'Constant volume'],
  ['Isoterm, dvs. konstant temperatur', 'Isothermal process', 'Constant temperature'],
  ['Kinematisk friktion', 'Kinetic friction', 'When the surfaces slide'],
  ['Latent varme', 'Latent heat', 'Positive scalar'],
  ['Arm, momentarm', 'Lever arm', 'Scalar'],
  ['Impuls, bevægelsesmængde', 'Linear momentum, momentum', 'Vector, p = mv. Careful: "impuls" is momentum, not impulse'],
  ['Middelfri vejlængde', 'Mean free path', 'Scalar'],
  ['Inertimoment', 'Moment of inertia', 'Non-negative scalar'],
  ['Resulterende kraft, summen af kræfter', 'Net force, total force, resultant force, sum of forces', 'Vector'],
  ['Svingning', 'Oscillation', ''],
  ['Parallelakseteoremet, Steiners sætning', 'Parallel-axis theorem', 'I = I_cm + Md²'],
  ['Fuldstændig uelastisk stød', 'Perfectly inelastic collision', 'The objects stick together'],
  ['Planetbevægelse', 'Planetary motion', ''],
  ['Position, sted', 'Position', 'Vector'],
  ['Effekt', 'Power', 'Scalar'],
  ['Rulning, ren rulning', 'Pure rolling, rolling without slipping', 'v = ωR'],
  ['Reynolds tal', 'Reynolds number', 'Positive scalar'],
  ['Stift legeme', 'Rigid object', ''],
  ['Prikprodukt, skalarprodukt, indre produkt', 'Scalar product, dot product', 'Scalar'],
  ['Forskydningsspænding', 'Shear stress', 'Scalar'],
  ['Harmonisk svingning', 'Simple harmonic motion', ''],
  ['Faststof', 'Solid', ''],
  ['Specifik varmekapacitet', 'Specific heat', 'Positive scalar'],
  ['Fart', 'Speed', 'Non-negative scalar'],
  ['Fjeder', 'Spring', ''],
  ['Statisk ligevægt', 'Static equilibrium', ''],
  ['Tøjning', 'Strain', 'Usually a scalar, a tensor in general'],
  ['Mekanisk spænding', 'Stress', 'Usually a scalar, a tensor in general'],
  ['Spænding (snor)', 'Tension', 'Non-negative scalar. In circuits, "spænding" means voltage'],
  ['Termisk energi', 'Thermal energy', 'Positive scalar'],
  ['Kraftmoment', 'Torque', 'Vector, τ = r × F'],
  ['Jævn cirkelbevægelse', 'Uniform circular motion', ''],
  ['Fordampning', 'Vaporization', ''],
  ['Krydsprodukt, ydre produkt', 'Vector product, cross product', 'Vector'],
  ['Hastighed', 'Velocity', 'Vector'],
  ['Viskositet', 'Viscosity', 'Positive scalar'],
  ['Tyngdekraft', 'Weight', 'Vector (a force)'],
  ['Arbejde', 'Work', 'Scalar'],
  // Lecture slides
  ['Tyngdeacceleration', 'Gravitational acceleration', 'g = 9.82 m/s² in Denmark'],
  ['Normalkraft', 'Normal force', ''],
  ['Snorkraft', 'Tension (in a rope)', ''],
  ['Statisk / kinetisk gnidning (friktion)', 'Static / kinetic friction', 'f_s ≤ μ_s·N, f_k = μ_k·N'],
  ['Gnidningskoefficient', 'Coefficient of friction', 'μ'],
  ['Skråplan', 'Inclined plane', ''],
  ['Trisse', 'Pulley', ''],
  ['Luftmodstand', 'Air resistance, drag', ''],
  ['Bevægelsesligning', 'Equation of motion', ''],
  ['Kinetisk / potentiel energi', 'Kinetic / potential energy', ''],
  ['Energibevarelse', 'Conservation of energy', ''],
  ['Impulsbevarelse', 'Conservation of momentum', ''],
  ['Stød', 'Collision', ''],
  ['Svingningstid, periode', 'Period', 'T'],
  ['Frekvens', 'Frequency', 'f = 1/T'],
  ['Vinkelfrekvens', 'Angular frequency', 'ω = 2πf'],
  ['Fejlophobningsloven', 'Law of error propagation', ''],
  ['Afhængige / uafhængige usikkerheder', 'Dependent / independent uncertainties', ''],
  ['Måleusikkerhed', 'Measurement uncertainty', ''],
  ['Middelværdi', 'Mean', ''],
  ['Standardafvigelse', 'Standard deviation', 's'],
  ['Usikkerhed på middelværdien', 'Standard deviation of the mean (SDOM)', 's/√N'],
  ['Betydende cifre', 'Significant figures', ''],
  ['Varmekapacitet', 'Heat capacity', 'C = mc'],
  ['Smeltevarme', 'Latent heat of fusion', 'L_f'],
  ['Fordampningsvarme', 'Latent heat of vaporization', 'L_v'],
  ['Varmeledning', 'Heat conduction', ''],
  ['Varmestråling', 'Thermal radiation', 'P = εσAT⁴'],
  ['Længdeudvidelseskoefficient', 'Coefficient of linear expansion', 'α'],
  ['Stofmængde', 'Amount of substance', 'n, in mol'],
  ['Kinetisk gasteori', 'Kinetic theory of gases', ''],
  ['Indre energi', 'Internal energy', 'U'],
  ['Termodynamikkens første hovedsætning', 'First law of thermodynamics', 'ΔU = Q − W'],
  ['Termodynamikkens anden hovedsætning', 'Second law of thermodynamics', ''],
  ['Adiabatisk', 'Adiabatic', 'No heat exchange, Q = 0'],
  ['Kredsproces', 'Thermodynamic cycle', ''],
  ['Varmemaskine', 'Heat engine', ''],
  ['Kølemaskine, køleskab', 'Refrigerator', ''],
  ['Varmepumpe', 'Heat pump', ''],
  ['Ydelsesfaktor', 'Coefficient of performance (COP)', 'K'],
  ['Nyttevirkning', 'Efficiency', 'η = W/Q_H'],
  ['Omløbstid', 'Orbital period', ''],
  ['Undvigelseshastighed', 'Escape velocity', 'v = √(2GM/r)'],
  ['Ladning', 'Charge', 'q, in coulomb'],
  ['Elektrisk felt', 'Electric field', 'E, in N/C = V/m'],
  ['Elektrisk potential', 'Electric potential', 'V'],
  ['Spænding, potentialforskel', 'Voltage, potential difference', 'ΔV, in volt'],
  ['Strøm, strømstyrke', 'Current', 'I, in ampere'],
  ['Modstand', 'Resistance', 'R = ρL/A'],
  ['Resistivitet', 'Resistivity', 'ρ'],
  ['Kondensator', 'Capacitor', ''],
  ['Serie- / parallelforbindelse', 'Series / parallel connection', ''],
  ['Jævnstrøm / vekselstrøm', 'Direct / alternating current (DC / AC)', ''],
  ['Magnetfelt, magnetisk flukstæthed', 'Magnetic field', 'B, in tesla'],
  ['Magnetisk flux', 'Magnetic flux', 'Φ = B·A'],
  ['Strømførende ledning', 'Current-carrying wire', ''],
  ['Spole, solenoide', 'Coil, solenoid', ''],
  ['Højrehåndsreglen', 'Right-hand rule', ''],
  ['Lorentzkraften', 'Lorentz force', 'F = qv × B'],
  ['Hastighedsfilter', 'Velocity selector', 'v = E/B'],
  ['Massespektrometer', 'Mass spectrometer', ''],
  ['Elektromotorisk kraft (emk)', 'Electromotive force (emf)', 'ε'],
  ['Induktion', 'Induction', ''],
  ["Lenz' lov", "Lenz's law", ''],
  ['Generator / elektromotor', 'Generator / electric motor', ''],
  ['Kommutator', 'Commutator', '']
];

const ovEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderConstants() {
  const tb = document.querySelector('#constantsTable tbody');
  tb.innerHTML = CONST_LIST.map(([name, sym, val, unit, py]) =>
    `<tr><td>${ovEsc(name)}</td><td><button class="pill-btn mono" type="button" data-sym="${ovEsc(sym)}" title="Use ${ovEsc(sym)} in the calculator">${ovEsc(sym)}</button></td><td class="mono">${ovEsc(val)}</td><td class="mono">${ovEsc(unit)}</td><td class="mono">${ovEsc(py)}</td></tr>`
  ).join('');
  tb.addEventListener('click', e => { const b = e.target.closest('button[data-sym]'); if (b) copyToScratch(b.dataset.sym); });
  document.querySelector('#glossaryTable tbody').innerHTML = GLOSSARY.map(([da, en, note]) =>
    `<tr><td><strong>${ovEsc(da)}</strong></td><td>${ovEsc(en)}</td><td class="note">${ovEsc(note)}</td></tr>`
  ).join('');
}

// Hides the rows of the three tables that don't contain every word of the search.
function filterOverview(q) {
  q = (q ?? $('ovFilter').value).trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  let shown = 0, total = 0;
  document.querySelectorAll('#constantsTable tbody tr, #glossaryTable tbody tr, #prefixTable tbody tr').forEach(tr => {
    const ok = words.every(w => tr.textContent.toLowerCase().includes(w));
    tr.hidden = !ok; total++; if (ok) shown++;
  });
  $('ovCount').textContent = words.length ? `${shown} of ${total} rows match` : '';
}

function copyToScratch(sym) {
  openDrawer();
  insScr(sym);
}

const UNIT_DEFS = {
  length: { m: 1, km: 1e3, cm: 1e-2, mm: 1e-3, 'µm': 1e-6, nm: 1e-9, 'Å': 1e-10, inch: 0.0254, ft: 0.3048, mile: 1609.344, AU: 1.495978707e11, 'light-year': 9.4607e15 },
  area: { 'm²': 1, 'cm²': 1e-4, 'mm²': 1e-6, 'km²': 1e6, hectare: 1e4 },
  volume: { 'm³': 1, L: 1e-3, dL: 1e-4, mL: 1e-6, 'cm³': 1e-6, 'mm³': 1e-9 },
  mass: { kg: 1, g: 1e-3, mg: 1e-6, tonne: 1e3, 'u (amu)': 1.66053906660e-27 },
  time: { s: 1, ms: 1e-3, 'µs': 1e-6, min: 60, h: 3600, day: 86400, year: 3.15576e7 },
  speed: { 'm/s': 1, 'km/h': 1 / 3.6, 'cm/s': 0.01, 'km/s': 1e3, mph: 0.44704, knot: 0.514444, c: 299792458 },
  angle: { rad: 1, deg: Math.PI / 180, rev: 2 * Math.PI, 'rad/s': 1, 'deg/s': Math.PI / 180, rpm: 2 * Math.PI / 60, 'Hz (rev/s)': 2 * Math.PI },
  force: { N: 1, kN: 1e3, mN: 1e-3, dyn: 1e-5, 'kgf (kg·g)': 9.82 },
  pressure: { Pa: 1, kPa: 1e3, MPa: 1e6, hPa: 100, bar: 1e5, atm: 101325, mmHg: 133.322368, 'N/mm²': 1e6 },
  energy: { J: 1, kJ: 1e3, MJ: 1e6, Wh: 3600, kWh: 3.6e6, eV: 1.602176634e-19, keV: 1.602176634e-16, MeV: 1.602176634e-13, cal: 4.184, kcal: 4184 },
  power: { W: 1, mW: 1e-3, kW: 1e3, MW: 1e6, GW: 1e9, hp: 745.7, 'J/s': 1, 'kWh/year': 3.6e6 / 3.15576e7 },
  temp: { K: 'K', '°C': 'C', '°F': 'F' },
  charge: { C: 1, mC: 1e-3, 'µC': 1e-6, nC: 1e-9, pC: 1e-12, e: 1.602176634e-19, Ah: 3600, mAh: 3.6 },
  bfield: { T: 1, mT: 1e-3, 'µT': 1e-6, nT: 1e-9, gauss: 1e-4 }
};

function populateUnits() {
  const cat = $('ucCat').value;
  const keys = Object.keys(UNIT_DEFS[cat]);
  $('ucFrom').innerHTML = keys.map(k => `<option value="${ovEsc(k)}">${ovEsc(k)}</option>`).join('');
  $('ucTo').innerHTML = keys.map((k, i) => `<option value="${ovEsc(k)}"${i === 1 ? ' selected' : ''}>${ovEsc(k)}</option>`).join('');
  updateUnitConv();
}
function convertUnit(cat, v, f, t) {
  if (cat !== 'temp') return v * UNIT_DEFS[cat][f] / UNIT_DEFS[cat][t];
  const K = f === 'K' ? v : f === '°C' ? v + 273.15 : (v - 32) * 5 / 9 + 273.15;
  return t === 'K' ? K : t === '°C' ? K - 273.15 : (K - 273.15) * 9 / 5 + 32;
}
function updateUnitConv() {
  const cat = $('ucCat').value, raw = $('ucVal').value.trim().replace(',', '.'), f = $('ucFrom').value, t = $('ucTo').value;
  let v = NaN;
  try { if (raw) v = evalMath(raw); } catch (e) {}
  if (!isNum(v)) { $('ucOut').textContent = 'Type a number (or a calculation like 72/3.6)'; $('ucAll').innerHTML = ''; return; }
  $('ucOut').textContent = `${fmt(v, 7)} ${f}  =  ${fmt(convertUnit(cat, v, f, t), 7)} ${t}`;
  $('ucAll').innerHTML = Object.keys(UNIT_DEFS[cat]).filter(k => k !== f).map(k =>
    `<span><b class="mono">${fmt(convertUnit(cat, v, f, k), 5)}</b> ${ovEsc(k)}</span>`).join('');
}
function swapUnits() {
  const f = $('ucFrom').value;
  $('ucFrom').value = $('ucTo').value;
  $('ucTo').value = f;
  updateUnitConv();
}

function openDrawer() { $('scratchDrawer').classList.add('open'); $('drawerBackdrop').classList.add('open'); $('scrInput').focus(); }
function closeDrawer() { $('scratchDrawer').classList.remove('open'); $('drawerBackdrop').classList.remove('open'); }
function insScr(tok) { const inp = $('scrInput'); inp.value += tok; inp.focus(); }
function evalScratch() {
  const expr = $('scrInput').value.trim();
  if (!expr) return;
  try {
    const val = evalMath(expr);
    if (!Number.isFinite(val)) throw new Error('Non-finite result');
    lastAns = val;
    const item = document.createElement('div');
    item.className = 'res-item hi';
    item.innerHTML = `<div class="res-label mono">${expr}</div><div class="res-val mono">= ${fmt(val, 8)} <span style="font-size:11px;color:var(--sv-ink-muted)">(${val.toExponential(4)})</span></div>`;
    $('scrHistory').prepend(item);
  } catch (e) {
    const item = document.createElement('div');
    item.className = 'out-box err';
    item.style.marginTop = '0';
    item.textContent = `Error: ${e.message}`;
    $('scrHistory').prepend(item);
  }
}
function clearScratch() { $('scrHistory').innerHTML = ''; }

// ---------- MODULE 01: KINEMATICS ----------
function calcSuvat() {
  const uX0 = parseFloat($('suvX0u')?.value || '1');
  const uX = parseFloat($('suvXu')?.value || '1');
  const uV0 = parseFloat($('suvV0u')?.value || '1');
  const uV = parseFloat($('suvVu')?.value || '1');
  const rawAu = $('suvAu')?.value || '1';
  const uA = rawAu === 'g' ? PHYS.g : parseFloat(rawAu);
  const uT = parseFloat($('suvTu')?.value || '1');

  let x0 = num('suvX0'); x0 = isNum(x0) ? x0 * uX0 : 0;
  let x = num('suvX'); x = isNum(x) ? x * uX : NaN;
  let v0 = num('suvV0'); v0 = isNum(v0) ? v0 * uV0 : NaN;
  let v = num('suvV'); v = isNum(v) ? v * uV : NaN;
  let a = num('suvA'); a = isNum(a) ? a * uA : NaN;
  let t = num('suvT'); t = isNum(t) ? t * uT : NaN;

  let dx = isNum(x) ? x - x0 : NaN;
  const known = [dx, v0, v, a, t].filter(isNum).length;
  if (known < 3) { setOut('suvOut', 'Please enter at least 3 of (x, v₀, v, a, t).', 'err'); return; }

  for (let iter = 0; iter < 5; iter++) {
    if (!isNum(v) && isNum(v0) && isNum(a) && isNum(t)) v = v0 + a * t;
    if (!isNum(v0) && isNum(v) && isNum(a) && isNum(t)) v0 = v - a * t;
    if (!isNum(a) && isNum(v) && isNum(v0) && isNum(t) && t !== 0) a = (v - v0) / t;
    if (!isNum(t) && isNum(v) && isNum(v0) && isNum(a) && a !== 0) t = (v - v0) / a;
    if (!isNum(dx) && isNum(v0) && isNum(v) && isNum(t)) dx = 0.5 * (v0 + v) * t;
    if (!isNum(dx) && isNum(v0) && isNum(a) && isNum(t)) dx = v0 * t + 0.5 * a * t * t;
    if (!isNum(t) && isNum(dx) && isNum(v0) && isNum(v) && (v0 + v) !== 0) t = 2 * dx / (v0 + v);
    if (!isNum(v) && isNum(v0) && isNum(a) && isNum(dx)) {
      const disc = v0 * v0 + 2 * a * dx;
      if (disc >= 0) v = Math.sqrt(disc);
    }
    if (!isNum(v0) && isNum(v) && isNum(a) && isNum(dx)) {
      const disc = v * v - 2 * a * dx;
      if (disc >= 0) v0 = Math.sqrt(disc);
    }
    if (!isNum(a) && isNum(v) && isNum(v0) && isNum(dx) && dx !== 0) a = (v * v - v0 * v0) / (2 * dx);
    if (!isNum(a) && isNum(dx) && isNum(v0) && isNum(t) && t !== 0) a = 2 * (dx - v0 * t) / (t * t);
    if (!isNum(v0) && isNum(dx) && isNum(a) && isNum(t) && t !== 0) v0 = (dx - 0.5 * a * t * t) / t;
    if (!isNum(t) && isNum(dx) && isNum(v0) && isNum(a)) {
      if (a === 0 && v0 !== 0) t = dx / v0;
      else if (a !== 0) {
        const disc = v0 * v0 + 2 * a * dx;
        if (disc >= 0) {
          const t1 = (-v0 + Math.sqrt(disc)) / a, t2 = (-v0 - Math.sqrt(disc)) / a;
          t = (t1 >= 0 && t2 >= 0) ? Math.min(t1, t2) : Math.max(t1, t2);
        }
      }
    }
  }
  x = x0 + dx;
  if (![x, v0, v, a, t].every(isNum)) { setOut('suvOut', 'No real solution found for these inputs (check signs!).', 'err'); return; }

  setOut('suvOut', resGrid([
    ['Displacement Δx', `${fmt(dx)} m (${fmt(dx / 1e3, 4)} km)`, true],
    ['Final x', `${fmt(x)} m`],
    ['v₀', `${fmt(v0)} m/s (${fmt(v0 * 3.6, 4)} km/h)`],
    ['v (final)', `${fmt(v)} m/s (${fmt(v * 3.6, 4)} km/h)`, true],
    ['Acceleration a', `${fmt(a)} m/s² (${fmt(a / PHYS.g, 3)} g)`],
    ['Time t', `${fmt(t)} s (${fmt(t / 60, 3)} min)`, true]
  ]), 'ok');

  const ptsX = [], ptsV = [];
  const tmax = Math.max(Math.abs(t), 0.1);
  for (let i = 0; i <= 60; i++) {
    const ti = tmax * i / 60;
    ptsX.push([ti, x0 + v0 * ti + 0.5 * a * ti * ti]);
    ptsV.push([ti, v0 + a * ti]);
  }
  drawPlot('suvCanvas', [
    { name: 'x(t) [m]', pts: ptsX },
    { name: 'v(t) [m/s]', pts: ptsV }
  ], { xlabel: 'Time t (s)', ylabel: 'x(t), v(t)' });
}
function preset2025Q7() {
  $('suvX0').value = '0'; $('suvX0u').value = '1';
  $('suvX').value = ''; $('suvXu').value = '1';
  $('suvV0').value = '0'; $('suvV0u').value = '1';
  $('suvV').value = '280'; $('suvVu').value = '0.2777777778';
  $('suvA').value = (400000 / 242000).toFixed(6); $('suvAu').value = '1';
  $('suvT').value = ''; $('suvTu').value = '1';
  calcSuvat();
}
function preset2025Q16() {
  $('suvX0').value = '0'; $('suvX0u').value = '1';
  $('suvX').value = '20'; $('suvXu').value = '1e-2';
  $('suvV0').value = '0'; $('suvV0u').value = '1';
  $('suvV').value = ''; $('suvVu').value = '1';
  $('suvA').value = ''; $('suvAu').value = '1';
  $('suvT').value = '0.65'; $('suvTu').value = '1';
  calcSuvat();
}

function calcGraphIntegral() {
  const mode = $('graphMode')?.value || 'at';
  const lines = $('graphPts').value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const pts = [];
  for (const l of lines) {
    const p = l.split(/[,\s]+/).map(Number);
    if (p.length >= 2 && isNum(p[0]) && isNum(p[1])) pts.push([p[0], p[1]]);
  }
  if (pts.length < 2) { setOut('graphOut', 'Enter at least 2 (t, y) points.', 'err'); return; }
  // Preserve user order for same-t step jumps! Only verify non-decreasing t
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] < pts[i - 1][0]) { pts.sort((a, b) => a[0] - b[0]); break; }
  }

  let signedArea = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const dt = pts[i + 1][0] - pts[i][0];
    if (dt === 0) continue; // vertical step jump
    signedArea += 0.5 * (pts[i][1] + pts[i + 1][1]) * dt;
  }

  const initIn = num('graphInit'), finIn = num('graphFinal');
  const x0 = isNum(num('graphX0')) ? num('graphX0') : 0;

  if (mode === 'vt') {
    // y-axis is v(t): integrate signed displacement Δx AND total distance ∫|v|dt
    let dist = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dt = pts[i + 1][0] - pts[i][0];
      if (dt === 0) continue;
      const v1 = pts[i][1], v2 = pts[i + 1][1];
      if (v1 * v2 >= 0) dist += Math.abs(0.5 * (v1 + v2) * dt);
      else {
        const frac = Math.abs(v1) / (Math.abs(v1) + Math.abs(v2));
        dist += 0.5 * Math.abs(v1) * dt * frac + 0.5 * Math.abs(v2) * dt * (1 - frac);
      }
    }
    const baseX0 = isNum(initIn) ? initIn : x0;
    const items = [
      ['Displacement Δx (Signed Area)', `${fmt(signedArea, 5)} m`, true],
      ['Total Distance Traveled ∫|v|dt', `${fmt(dist, 5)} m`, true],
      ['Final Position x_f = x₀ + Δx', `${fmt(baseX0 + signedArea, 5)} m`]
    ];
    if (isNum(finIn)) items.push(['Initial x₀ (from x_f − Δx)', `${fmt(finIn - signedArea, 5)} m`]);
    setOut('graphOut', resGrid(items), 'ok');
    drawPlot('graphCanvas', [{ name: 'v(t) [m/s]', pts, fillZero: true }], { xlabel: 't (s)', ylabel: 'v(t) [m/s]' });
    return;
  }

  // mode === 'at': y-axis is a(t) — integrate ONCE to v(t), AND TWICE to displacement Δx & total distance!
  let v0 = isNum(initIn) ? initIn : (isNum(finIn) ? finIn - signedArea : 0);
  const vFinal = v0 + signedArea;

  // Build exact v(t) and integrate x(t) via fine sub-stepping on each linear a(t) segment (exact for cubic x(t) & sign-change distance!)
  let vCur = v0, dxTot = 0, distTot = 0;
  const vPts = [[pts[0][0], v0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const t1 = pts[i][0], t2 = pts[i + 1][0], dt = t2 - t1;
    if (dt === 0) continue;
    const a1 = pts[i][1], a2 = pts[i + 1][1], slope = (a2 - a1) / dt;
    // Exact analytical Δx on [t1, t2] where a(u) = a1 + slope*u, v(u) = vCur + a1*u + 0.5*slope*u^2:
    // Δx = vCur*dt + 0.5*a1*dt^2 + (1/6)*slope*dt^3
    const segDx = vCur * dt + 0.5 * a1 * dt * dt + (slope * dt * dt * dt) / 6;
    dxTot += segDx;

    // Fine sampling for plotting smooth v(t) and exact total distance ∫|v(t)|dt
    const N = 40, du = dt / N;
    for (let k = 1; k <= N; k++) {
      const uPrev = (k - 1) * du, u = k * du;
      const vp = vCur + a1 * uPrev + 0.5 * slope * uPrev * uPrev;
      const vc = vCur + a1 * u + 0.5 * slope * u * u;
      distTot += 0.5 * (Math.abs(vp) + Math.abs(vc)) * du;
      if (k % 2 === 0 || k === N) vPts.push([t1 + u, vc]);
    }
    vCur += 0.5 * (a1 + a2) * dt;
  }

  const items = [
    ['Velocity Change Δv (Area)', `${fmt(signedArea, 5)} m/s`, true],
    ['Initial v₀ / Final v_f', `${fmt(v0, 5)} → ${fmt(vFinal, 5)} m/s`, true],
    ['Displacement Δx (∫v dt)', `${fmt(dxTot, 5)} m`, true],
    ['Total Distance Traveled (∫|v| dt)', `${fmt(distTot, 5)} m`, true],
    ['Final Position x_f = x₀ + Δx', `${fmt(x0 + dxTot, 5)} m`]
  ];
  setOut('graphOut', resGrid(items), 'ok');
  drawPlot('graphCanvas', [
    { name: 'a(t) [m/s²]', pts, fillZero: true },
    { name: 'v(t) [m/s]', pts: vPts }
  ], { xlabel: 't (s)', ylabel: 'a(t), v(t)' });
}
function preset2025Q2() {
  $('graphMode').value = 'at';
  $('graphX0').value = '0';
  $('graphPts').value = '0, 1.0\n1, 1.0\n1, 0.5\n2, 0.5';
  $('graphInit').value = '0';
  $('graphFinal').value = '';
  calcGraphIntegral();
}
function presetQ1() {
  $('graphMode').value = 'at';
  $('graphX0').value = '0';
  $('graphPts').value = '0, 0\n2, 0\n5, -3\n8, 0\n10, 0';
  $('graphInit').value = '';
  $('graphFinal').value = '0';
  calcGraphIntegral();
}

function calcMeet1D() {
  const x1 = num('m1X0'), v1 = num('m1V0'), a1 = num('m1A');
  const x2 = num('m2X0'), v2 = num('m2V0'), a2 = num('m2A');
  const A = 0.5 * (a1 - a2), B = v1 - v2, C = x1 - x2;
  let roots = [];
  if (Math.abs(A) < 1e-12) {
    if (Math.abs(B) > 1e-12) roots.push(-C / B);
  } else {
    const disc = B * B - 4 * A * C;
    if (disc >= 0) {
      roots.push((-B + Math.sqrt(disc)) / (2 * A), (-B - Math.sqrt(disc)) / (2 * A));
    }
  }
  const posRoots = roots.filter(t => t > 1e-9).sort((a, b) => a - b);
  if (!posRoots.length) { setOut('meetOut', 'Objects do not meet for t > 0.', 'err'); return; }
  const t = posRoots[0];
  const xm = x1 + v1 * t + 0.5 * a1 * t * t;
  const v1f = v1 + a1 * t, v2f = v2 + a2 * t;
  setOut('meetOut', resGrid([
    ['Meeting Time t', `${fmt(t, 5)} s`, true],
    ['Meeting Position x', `${fmt(xm, 5)} m`, true],
    ['Velocities at meeting (v₁, v₂)', `${fmt(v1f, 4)} / ${fmt(v2f, 4)} m/s`]
  ]), 'ok');
}
function presetMeet2025() {
  $('m1X0').value = '0'; $('m1V0').value = '50'; $('m1A').value = (-PHYS.g).toFixed(2);
  $('m2X0').value = '100'; $('m2V0').value = '0'; $('m2A').value = (-PHYS.g).toFixed(2);
  calcMeet1D();
}

function calcProjectile() {
  const v0 = num('projV0'), ang = num('projAng'), y0 = num('projY0'), yf = num('projYf'), g = PHYS.g;
  if (![v0, ang, y0, yf].every(isNum)) { setOut('projOut', 'Fill v₀, angle, y₀, and y_f.', 'err'); return; }
  const rad = ang * Math.PI / 180;
  const vx = v0 * Math.cos(rad), vy0 = v0 * Math.sin(rad);
  const disc = vy0 * vy0 - 2 * g * (yf - y0);
  if (disc < 0) { setOut('projOut', 'Projectile never reaches landing height y_f!', 'err'); return; }
  const tFlight = (vy0 + Math.sqrt(disc)) / g;
  const range = vx * tFlight;
  const tPeak = Math.max(0, vy0 / g);
  const yMax = y0 + vy0 * tPeak - 0.5 * g * tPeak * tPeak;
  const vyEnd = vy0 - g * tFlight;
  const vEnd = Math.hypot(vx, vyEnd);
  const angEnd = Math.atan2(vyEnd, vx) * 180 / Math.PI;

  const items = [
    ['Time of Flight T', `${fmt(tFlight)} s`, true],
    ['Horizontal Range R', `${fmt(range)} m`, true],
    ['Max Height y_max', `${fmt(yMax)} m`],
    ['Impact Speed |v_f|', `${fmt(vEnd)} m/s`],
    ['Impact Angle', `${fmt(angEnd)}°`],
    ['v₀x / v₀y', `${fmt(vx)} / ${fmt(vy0)} m/s`]
  ];
  const tq = num('projTq');
  if (isNum(tq)) {
    const xq = vx * tq, yq = y0 + vy0 * tq - 0.5 * g * tq * tq;
    items.push([`At t=${tq}s: (x, y)`, `(${fmt(xq)}, ${fmt(yq)}) m`]);
  }
  const xq = num('projXq');
  if (isNum(xq) && vx !== 0) {
    const tAtX = xq / vx;
    const yAtX = y0 + vy0 * tAtX - 0.5 * g * tAtX * tAtX;
    items.push([`At x=${xq}m: y(x)`, `${fmt(yAtX)} m (t=${fmt(tAtX)}s)`]);
  }
  setOut('projOut', resGrid(items), 'ok');

  const pts = [];
  for (let i = 0; i <= 70; i++) {
    const ti = tFlight * i / 70;
    pts.push([vx * ti, y0 + vy0 * ti - 0.5 * g * ti * ti]);
  }
  drawPlot('projCanvas', [{ name: 'Trajectory y(x)', pts }], { xlabel: 'x (m)', ylabel: 'y (m)' });
}

function calcCircular() {
  const r = num('circR'), at = num('circAt') || 0;
  let v = num('circV'), T = num('circT');
  if (!isNum(r) || r <= 0) { setOut('circOut', 'Radius r must be > 0.', 'err'); return; }
  if (!isNum(v) && isNum(T) && T > 0) v = 2 * Math.PI * r / T;
  if (!isNum(T) && isNum(v) && v > 0) T = 2 * Math.PI * r / v;
  if (!isNum(v)) { setOut('circOut', 'Enter v or T.', 'err'); return; }
  const omega = v / r, ac = v * v / r, atot = Math.hypot(ac, at), f = 1 / T;
  setOut('circOut', resGrid([
    ['Speed v', `${fmt(v)} m/s`],
    ['Period T / Freq f', `${fmt(T)} s / ${fmt(f)} Hz`],
    ['Angular speed ω', `${fmt(omega)} rad/s`],
    ['Centripetal a_c', `${fmt(ac)} m/s² (${fmt(ac / PHYS.g, 3)} g)`, true],
    ['Total |a|', `${fmt(atot)} m/s²`]
  ]), 'ok');
}

function calcRelative() {
  const a = $('rel1').value.split(/[,\s]+/).map(Number);
  const b = $('rel2').value.split(/[,\s]+/).map(Number);
  if (a.length < 2 || b.length < 2) { setOut('relOut', 'Enter "vx, vy" for both vectors.', 'err'); return; }
  const vx = a[0] + b[0], vy = a[1] + b[1], mag = Math.hypot(vx, vy), ang = Math.atan2(vy, vx) * 180 / Math.PI;
  setOut('relOut', resGrid([
    ['v_PS = (vx, vy)', `(${fmt(vx)}, ${fmt(vy)}) m/s`, true],
    ['Magnitude |v_PS|', `${fmt(mag)} m/s`],
    ['Angle from +x', `${fmt(ang)}°`]
  ]), 'ok');
}

// ---------- MODULE 02: UNCERTAINTY, MULTI-INSTRUMENT, CURVE FIT & DIMENSIONAL ANALYSIS ----------
function calcErrorProp() {
  const expr = $('errExpr').value.trim();
  const lines = $('errVars').value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const vars = [];
  let hasUnknownNominal = false;
  for (const l of lines) {
    const m = l.match(/^([a-zA-Z_]\w*)\s*=\s*([^,]*)(?:,\s*(.+))?$/);
    if (!m) { setOut('errOut', `Invalid line: "${l}". Use: name = value, uncertainty (or name = ?, 2%)`, 'err'); return; }
    const valStr = m[2].trim();
    const unknown = (valStr === '' || valStr === '?');
    if (unknown) hasUnknownNominal = true;
    const val = unknown ? 1.0 : evalMath(valStr);
    const uncStr = (m[3] || '0').trim();
    let unc = 0, isPct = false;
    if (uncStr.endsWith('%')) {
      isPct = true;
      const pct = Math.abs(evalMath(uncStr.slice(0, -1).trim()));
      unc = Math.abs(val) * (pct / 100);
    } else {
      unc = Math.abs(evalMath(uncStr));
    }
    vars.push({ name: m[1], val, unc, unknown, isPct });
  }
  const baseScope = {};
  vars.forEach(v => baseScope[v.name] = v.val);
  let f0;
  try { f0 = evalMath(expr, baseScope); } catch (e) { setOut('errOut', `Formula error: ${e.message}`, 'err'); return; }
  if (!isNum(f0)) { setOut('errOut', 'Formula evaluated to non-finite number.', 'err'); return; }

  let sumSq = 0, sumAbs = 0;
  const comps = [];
  for (const v of vars) {
    if (v.unc === 0) { comps.push({ ...v, dfdx: 0, contrib: 0, relContrib: 0 }); continue; }
    const h = Math.max(Math.abs(v.val) * 1e-6, 1e-9);
    const sPlus = { ...baseScope, [v.name]: v.val + h };
    const sMinus = { ...baseScope, [v.name]: v.val - h };
    const dfdx = (evalMath(expr, sPlus) - evalMath(expr, sMinus)) / (2 * h);
    const contrib = Math.abs(dfdx * v.unc);
    const relContrib = f0 !== 0 ? (contrib / Math.abs(f0)) * 100 : 0;
    sumSq += contrib * contrib;
    sumAbs += contrib;
    comps.push({ ...v, dfdx, contrib, relContrib });
  }
  const dInd = Math.sqrt(sumSq);
  const dDep = sumAbs;
  const relInd = f0 !== 0 ? (dInd / Math.abs(f0)) * 100 : 0;
  const relDep = f0 !== 0 ? (dDep / Math.abs(f0)) * 100 : 0;

  let html = '';
  if (hasUnknownNominal) {
    const hasAdd = /[+-]/.test(expr.replace(/[eE][+-]\d+/g, '').replace(/\^\s*[+-]?\d+/g, ''));
    html += `<div class="callout ${hasAdd ? 'trap' : 'ok'}" style="margin-top:0; margin-bottom:10px; font-size:12.5px">
      <strong>Relative-Only Mode (Nominal = 1 for <code>?</code>):</strong> Exact for any multiplicative / quotient / power-law formula (e.g. <code>ρ·l/A</code>, <code>m·v²</code>).${hasAdd ? ' Warning: formula contains + or −, where relative error depends on actual nominal values!' : ''}
    </div>`;
  }

  html += resGrid(hasUnknownNominal ? [
    ['Relative δf / |f| (Independent)', `${fmt(relInd, 4)}%`, true],
    ['Relative δf / |f| (Dependent)', `${fmt(relDep, 4)}%`, true]
  ] : [
    ['Nominal Value f', fmt(f0, 7)],
    ['Independent δf (Quadrature)', `${fmt(dInd, 5)} (${fmt(relInd, 3)}%)`, true],
    ['DTU 1-2-3 Rounded (Indep)', formatDTU(f0, dInd), true],
    ['Dependent δf (Worst-case Σ|·|)', `${fmt(dDep, 5)} (${fmt(relDep, 3)}%)`],
    ['DTU 1-2-3 Rounded (Dep)', formatDTU(f0, dDep)]
  ]);

  html += `<div class="tbl-wrap" style="margin-top:10px"><table class="data-tbl">
    <thead><tr><th>Variable</th><th>Input</th><th>Abs Contrib</th><th>Rel Contrib (%)</th><th>% of Variance</th></tr></thead><tbody>`;
  comps.forEach(c => {
    const pct = sumSq > 0 ? (c.contrib * c.contrib / sumSq) * 100 : 0;
    const inpStr = c.unknown ? `? ± ${fmt(c.unc * 100, 3)}%` : `${fmt(c.val, 5)} ± ${fmt(c.unc, 4)}`;
    html += `<tr class="mono"><td>${c.name}</td><td>${inpStr}</td><td>${c.unknown ? '—' : fmt(c.contrib, 5)}</td><td><strong>${fmt(c.relContrib, 3)}%</strong></td><td>${pct.toFixed(1)}%</td></tr>`;
  });
  html += '</tbody></table></div>';
  setOut('errOut', html, 'ok');
}
function presetErr2025Q4() {
  $('errExpr').value = 'rho * l / A';
  $('errVars').value = 'rho = ?, 1%\nl = ?, 2%\nA = ?, 2%';
  calcErrorProp();
}
function presetErrQ2() {
  $('errExpr').value = '0.5 * (L/t1 + L/t2)';
  $('errVars').value = 'L = 10.00, 0.10\nt1 = 2, 0\nt2 = 5, 0';
  calcErrorProp();
}
function presetErrSlope() {
  $('errExpr').value = 'g_val * sin(theta * pi / 180)';
  $('errVars').value = 'g_val = 9.82, 0.01\ntheta = 30.5, 0.5';
  calcErrorProp();
}
function presetErrArea() {
  $('errExpr').value = 'b * d';
  $('errVars').value = 'b = 0.51, 0.01\nd = 0.52, 0.05';
  calcErrorProp();
}
function presetErrOhm() {
  $('errExpr').value = 'V / I';
  $('errVars').value = 'V = 14.35, 2%\nI = 5.91, 2%';
  calcErrorProp();
}

function calcMultiInst() {
  const lines = $('multiInstData').value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const insts = [];
  for (const l of lines) {
    const parts = l.split(':');
    const name = parts.length > 1 ? parts[0].trim() : `Inst ${insts.length + 1}`;
    const vals = (parts.length > 1 ? parts[1] : parts[0]).trim().split(/[\s,;]+/).filter(Boolean).map(Number).filter(isNum);
    if (vals.length < 2) continue;
    const N = vals.length;
    const mean = vals.reduce((a, b) => a + b, 0) / N;
    const s = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / (N - 1));
    const sdom = s / Math.sqrt(N);
    insts.push({ name, N, mean, s, sdom });
  }
  if (insts.length < 2) { setOut('multiInstOut', 'Enter at least 2 instruments (each with ≥ 2 readings).', 'err'); return; }
  const trueIn = num('multiInstTrue');
  const refMean = isNum(trueIn) ? trueIn : insts[0].mean;
  const refSdom = isNum(trueIn) ? 0 : insts[0].sdom;
  const refName = isNum(trueIn) ? `True (${trueIn})` : insts[0].name;

  insts.forEach(it => {
    it.bias = Math.abs(it.mean - refMean);
    it.z = (it.sdom > 0 || refSdom > 0) ? it.bias / Math.hypot(it.sdom, refSdom) : 0;
  });

  let html = `<div class="tbl-wrap"><table class="data-tbl">
    <thead><tr><th>Inst</th><th>N</th><th>Mean x̄</th><th>Random (s)</th><th>SDOM</th><th>Sys Bias |Δx̄|</th><th>Z vs ${refName}</th></tr></thead><tbody>`;
  insts.forEach(it => {
    html += `<tr class="mono"><td><strong>${it.name}</strong></td><td>${it.N}</td><td>${fmt(it.mean, 4)}</td><td><strong>${fmt(it.s, 4)}</strong></td><td>${fmt(it.sdom, 4)}</td><td><strong>${fmt(it.bias, 4)}</strong></td><td>${fmt(it.z, 2)}</td></tr>`;
  });
  html += '</tbody></table></div>';

  const byRand = [...insts].sort((a, b) => a.s - b.s);
  const nonRef = isNum(trueIn) ? insts : insts.slice(1);
  const bySys = [...nonRef].sort((a, b) => b.bias - a.bias);
  html += `<div class="callout ok" style="margin-bottom:0; font-size:12.5px">
    <strong>Random Uncertainty (smallest → largest):</strong> ${byRand.map(x => `${x.name} (${fmt(x.s, 3)})`).join(' < ')}<br>
    <strong>Systematic Offset vs ${refName} (largest → smallest):</strong> ${bySys.map(x => `${x.name} (|Δx̄|=${fmt(x.bias, 3)})`).join(' > ')}
  </div>`;
  setOut('multiInstOut', html, 'ok');
}
function preset2025Q5() {
  $('multiInstData').value = 'A: 1.1, 1.2, 1.1, 1.2, 1.0\nB: 1.8, 0.73, 0.42, 1.5, 1.7\nC: 1.05, 2.2, 0.40, 1.25, 0.60, 0.50, 1.7';
  $('multiInstTrue').value = '';
  calcMultiInst();
}

function linReg(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let numS = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    numS += (xs[i] - mx) * (ys[i] - my);
    denX += (xs[i] - mx) ** 2;
    denY += (ys[i] - my) ** 2;
  }
  const m = numS / denX, b = my - m * mx;
  const r2 = denY > 0 ? (numS * numS) / (denX * denY) : 1;
  return { m, b, r2 };
}
function calcCurveFit() {
  const xs = $('fitX').value.trim().split(/[\s,;]+/).filter(Boolean).map(Number).filter(isNum);
  const ys = $('fitY').value.trim().split(/[\s,;]+/).filter(Boolean).map(Number).filter(isNum);
  if (xs.length < 2 || xs.length !== ys.length) { setOut('fitOut', 'x and y must have the same length (≥ 2).', 'err'); return; }
  const lin = linReg(xs, ys);
  const items = [
    ['Linear Fit y = m·x + b', `y = ${fmt(lin.m, 4)}·x + ${fmt(lin.b, 4)} (R²=${fmt(lin.r2, 4)})`]
  ];
  if (xs.every(v => v > 0) && ys.every(v => v > 0)) {
    const pwr = linReg(xs.map(Math.log), ys.map(Math.log));
    const A = Math.exp(pwr.b);
    items.unshift(['Power Law y = A · xᵖ', `A = ${fmt(A, 4)},  p = ${fmt(pwr.m, 4)}  (R²=${fmt(pwr.r2, 5)})`, true]);
  }
  setOut('fitOut', resGrid(items), 'ok');
}

function calcStats() {
  const arr = $('statData').value.trim().split(/[\s,;]+/).map(Number).filter(isNum);
  if (arr.length < 2) { setOut('statOut', 'Enter at least 2 numeric values.', 'err'); return; }
  const N = arr.length;
  const mean = arr.reduce((a, b) => a + b, 0) / N;
  const s = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / (N - 1));
  const sdom = s / Math.sqrt(N);
  const sys = num('statSys') || 0;
  const tot = Math.hypot(sdom, sys);
  const items = [
    ['Count N', `${N}`],
    ['Mean x̄', fmt(mean, 6), true],
    ['Sample Std Dev s_x (ddof=1)', fmt(s, 5)],
    ['SDOM δx̄ = s_x/√N', fmt(sdom, 5), true],
    ['Mean ± Total δ (DTU 1-2-3)', formatDTU(mean, tot), true]
  ];
  const xnew = num('statNew');
  if (isNum(xnew) && s > 0) {
    const z = Math.abs(xnew - mean) / s;
    const verdict = z < 2 ? 'Good (< 2σ)' : z < 3 ? 'Grey zone (2–3σ)' : 'Outlier (> 3σ)';
    items.push([`Z-score of ${xnew}`, `${fmt(z, 3)} — ${verdict}`]);
  }
  setOut('statOut', resGrid(items), 'ok');
}

function calcCompare() {
  const a = $('cmpX').value.split(/[,\s]+/).map(Number);
  const b = $('cmpY').value.split(/[,\s]+/).map(Number);
  const w = num('instW');
  const items = [];
  if (a.length >= 2 && b.length >= 2 && isNum(a[0]) && isNum(b[0])) {
    const dz = Math.hypot(a[1], b[1]);
    const z = Math.abs(a[0] - b[0]) / dz;
    const verdict = z < 2 ? 'GOOD (consistent, z < 2)' : z < 3 ? 'GREY ZONE (2 < z < 3)' : 'REJECT (inconsistent, z > 3)';
    items.push(['Difference |x − y|', `${fmt(Math.abs(a[0] - b[0]))} ± ${fmt(dz)}`]);
    items.push(['Standard Score z', `${fmt(z, 3)} → ${verdict}`, true]);
  }
  if (isNum(w) && w > 0) {
    items.push(['Analog δ = width/√24', fmt(w / Math.sqrt(24), 4)]);
    items.push(['Digital δ = width/√12', fmt(w / Math.sqrt(12), 4)]);
  }
  setOut('cmpOut', resGrid(items), 'ok');
}

// Dimensional analysis dictionary [M, L, T, I]
const DIM_DICT = {
  m: [1, 0, 0, 0], M: [1, 0, 0, 0],
  l: [0, 1, 0, 0], L: [0, 1, 0, 0], x: [0, 1, 0, 0], h: [0, 1, 0, 0], r: [0, 1, 0, 0], d: [0, 1, 0, 0], R_len: [0, 1, 0, 0],
  t: [0, 0, 1, 0], T_time: [0, 0, 1, 0],
  v: [0, 1, -1, 0], c: [0, 1, -1, 0],
  a: [0, 1, -2, 0], g: [0, 1, -2, 0],
  F: [1, 1, -2, 0],
  E_en: [1, 2, -2, 0], W: [1, 2, -2, 0], K: [1, 2, -2, 0], U: [1, 2, -2, 0], tau: [1, 2, -2, 0],
  P: [1, 2, -3, 0],
  p: [1, -1, -2, 0], sigma_s: [1, -1, -2, 0],
  rho: [1, -3, 0, 0], A: [0, 2, 0, 0], V_vol: [0, 3, 0, 0],
  k: [1, 0, -2, 0], k_spr: [1, 0, -2, 0], k_lin: [1, 0, -1, 0], D_drag: [1, -1, 0, 0],
  eta: [1, -1, -1, 0], omega: [0, 0, -1, 0], f: [0, 0, -1, 0],
  G: [-1, 3, -2, 0],
  I: [0, 0, 0, 1], q: [0, 0, 1, 1],
  V: [1, 2, -3, -1], emf: [1, 2, -3, -1],
  R: [1, 2, -3, -2], E: [1, 1, -3, -1], B: [1, 0, -2, -1],
  Phi: [1, 2, -2, -1], mu0: [1, 1, -2, -2], eps0: [-1, -3, 4, 2]
};

function parseDimExpr(expr) {
  // Simple recursive descent parser for products/quotients/powers/sqrt of symbols
  let s = expr.replace(/\s+/g, '');
  let pos = 0;
  function parseTerm() {
    let vec = parseFactor();
    while (pos < s.length && (s[pos] === '*' || s[pos] === '/')) {
      const op = s[pos++];
      const rhs = parseFactor();
      vec = vec.map((v, i) => op === '*' ? v + rhs[i] : v - rhs[i]);
    }
    return vec;
  }
  function parseFactor() {
    let base;
    if (s.startsWith('sqrt(', pos)) {
      pos += 5;
      base = parseTerm().map(v => v * 0.5);
      if (s[pos] === ')') pos++;
    } else if (s[pos] === '(') {
      pos++;
      base = parseTerm();
      if (s[pos] === ')') pos++;
    } else {
      const m = s.slice(pos).match(/^[a-zA-Z0-9_.]+/);
      if (!m) throw new Error(`Unexpected token near "${s.slice(pos)}"`);
      pos += m[0].length;
      if (!isNaN(Number(m[0]))) base = [0, 0, 0, 0];
      else if (DIM_DICT[m[0]]) base = [...DIM_DICT[m[0]]];
      else throw new Error(`Unknown variable "${m[0]}". Try: m, l, h, t, v, g, a, F, P, p, rho, k, k_lin, G, q, I, V, R, E, B`);
    }
    if (s[pos] === '^') {
      pos++;
      const em = s.slice(pos).match(/^[+-]?\d+(?:\.\d+)?/);
      if (!em) throw new Error('Expected numeric exponent after ^');
      pos += em[0].length;
      const p = Number(em[0]);
      base = base.map(v => v * p);
    }
    return base;
  }
  return parseTerm();
}

function fmtDimVec(v) {
  const names = ['M', 'L', 'T', 'I'];
  const parts = [];
  v.forEach((e, i) => {
    if (Math.abs(e) > 1e-9) parts.push(Math.abs(e - 1) < 1e-9 ? names[i] : `${names[i]}^${fmt(e, 3)}`);
  });
  return parts.length ? parts.join(' · ') : 'Dimensionless [1]';
}

function identifyDim(v) {
  const sig = v.map(x => Math.round(x * 100) / 100).join(',');
  const map = {
    '0,0,0,0': 'Dimensionless', '1,0,0,0': 'Mass [kg]', '0,1,0,0': 'Length [m]', '0,0,1,0': 'Time [s]',
    '0,0,-1,0': 'Frequency [Hz / s⁻¹]', '0,1,-1,0': 'Speed / Velocity [m/s]', '0,1,-2,0': 'Acceleration [m/s²]',
    '1,1,-2,0': 'Force [N]', '1,2,-2,0': 'Energy / Work / Torque [J]', '1,2,-3,0': 'Power [W]',
    '1,-1,-2,0': 'Pressure / Stress [Pa]', '1,1,-1,0': 'Momentum [kg·m/s]', '0,0,0,1': 'Current [A]',
    '0,0,1,1': 'Charge [C]', '1,2,-3,-1': 'Voltage / EMF [V]', '1,0,-2,-1': 'Magnetic Field B [T]'
  };
  return map[sig] || 'Derived quantity';
}

function calcDimCheck() {
  try {
    const v = parseDimExpr($('dimExpr').value);
    setOut('dimCheckOut', resGrid([
      ['Dimensions [M, L, T, I]', fmtDimVec(v), true],
      ['Physical Quantity', identifyDim(v), true]
    ]), 'ok');
  } catch (e) { setOut('dimCheckOut', e.message, 'err'); }
}

function solveLinear3(A, b) {
  // Gaussian elimination for n x n (n=2 or 3)
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let piv = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
    if (Math.abs(M[piv][i]) < 1e-12) return null;
    [M[i], M[piv]] = [M[piv], M[i]];
    const d = M[i][i];
    for (let c = i; c <= n; c++) M[i][c] /= d;
    for (let r = 0; r < n; r++) if (r !== i) {
      const f = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  }
  return M.map(r => r[n]);
}

function calcNaturalScale() {
  const target = $('dimTarget').value.split(',').map(Number);
  const bases = $('dimBases').value.split(/[,\s]+/).filter(Boolean);
  if (bases.length < 2 || bases.length > 3) { setOut('dimScaleOut', 'Enter 2 or 3 base variables (e.g. "v, g" or "m, g, k_lin").', 'err'); return; }
  const cols = bases.map(b => DIM_DICT[b]);
  if (cols.some(c => !c)) { setOut('dimScaleOut', 'Unknown base variable in list.', 'err'); return; }

  // Select active rows matching bases.length
  let sol = null;
  if (bases.length === 3) {
    const A = [[cols[0][0], cols[1][0], cols[2][0]], [cols[0][1], cols[1][1], cols[2][1]], [cols[0][2], cols[1][2], cols[2][2]]];
    sol = solveLinear3(A, target);
  } else {
    // Try all 2-row subsets and verify 3rd row
    const pairs = [[1, 2], [0, 1], [0, 2]];
    for (const [r1, r2] of pairs) {
      const s = solveLinear3([[cols[0][r1], cols[1][r1]], [cols[0][r2], cols[1][r2]]], [target[r1], target[r2]]);
      if (s) {
        const r3 = 3 - r1 - r2;
        if (Math.abs(cols[0][r3] * s[0] + cols[1][r3] * s[1] - target[r3]) < 1e-9) { sol = s; break; }
      }
    }
  }
  if (!sol) { setOut('dimScaleOut', 'Target dimension cannot be formed uniquely from these base variables.', 'err'); return; }
  const expr = bases.map((b, i) => Math.abs(sol[i]) < 1e-9 ? '' : (Math.abs(sol[i] - 1) < 1e-9 ? b : `${b}^(${fmt(sol[i], 3)})`)).filter(Boolean).join(' · ') || '1';
  setOut('dimScaleOut', resGrid([['Natural Scale Expression', expr, true]]), 'ok');
}

// ---------- MODULE 03: FORCES ----------
function calcIncline() {
  const m = num('incM'), ang = num('incAng'), mus = num('incMus'), muk = num('incMuk'), Fapp = num('incF') || 0, g = PHYS.g;
  const rad = ang * Math.PI / 180;
  const N = m * g * Math.cos(rad);
  const Fg_par = m * g * Math.sin(rad); // downhill
  const fsMax = mus * N, fk = muk * N;
  const FnetNoFric = Fapp - Fg_par; // positive = uphill
  let status, a;
  if (Math.abs(FnetNoFric) <= fsMax) {
    status = `STAYS AT REST (static f_s = ${fmt(-FnetNoFric)} N ≤ ${fmt(fsMax)} N)`;
    a = 0;
  } else if (FnetNoFric > 0) {
    a = (FnetNoFric - fk) / m;
    status = `SLIDES UPHILL (a = +${fmt(a)} m/s²)`;
  } else {
    a = (FnetNoFric + fk) / m;
    status = `SLIDES DOWNHILL (a = ${fmt(a)} m/s²)`;
  }
  setOut('incOut', resGrid([
    ['Normal Force N', `${fmt(N)} N`],
    ['Gravity along slope mg·sinθ', `${fmt(Fg_par)} N`],
    ['Max Static f_s,max / Kinetic f_k', `${fmt(fsMax)} / ${fmt(fk)} N`],
    ['State & Acceleration (+ uphill)', status, true],
    ['Critical slip angle atan(μ_s)', `${fmt(Math.atan(mus) * 180 / Math.PI)}°`]
  ]), 'ok');
}

function calcPulley() {
  const type = $('pulType').value, m1 = num('pulM1'), m2 = num('pulM2'), p3 = num('pulMu') || 0, g = PHYS.g;
  if (type === 'table') {
    const fk = p3 * m1 * g;
    const a_away = -(m2 * g + fk) / (m1 + m2);
    const a_toward = -(m2 * g - fk) / (m1 + m2);
    const T_toward = m2 * (g + a_toward); // wait a_toward is negative (toward left pulley = down for m2)
    const T_down = m2 * (g - Math.abs(a_toward));
    setOut('pulOut', resGrid([
      ['Moving AWAY from pulley (Q5 t<t_stop)', `a = ${fmt(a_away)} m/s² (friction + tension same dir!)`, true],
      ['Moving TOWARD pulley (Q5 t>t_stop)', m2 * g > fk ? `a = ${fmt(a_toward)} m/s² (smaller |a|!)` : 'Stops (m₂g ≤ μ_k m₁g)', true],
      ['Tension T (moving toward pulley)', `${fmt(T_down)} N`],
      ['Frictionless table (μ_k=0)', `a = ${fmt(m2 * g / (m1 + m2))} m/s²`]
    ]), 'ok');
  } else if (type === 'atwood') {
    const a = (m2 - m1) * g / (m1 + m2);
    const T = 2 * m1 * m2 * g / (m1 + m2);
    setOut('pulOut', resGrid([
      ['Acceleration a (+ toward m₂)', `${fmt(a)} m/s²`, true],
      ['String Tension T', `${fmt(T)} N`, true]
    ]), 'ok');
  } else {
    const T1 = (m1 + m2) * (g + p3), T2 = (m1 + 2 * m2) * (g + p3);
    setOut('pulOut', resGrid([
      ['Tension w/ 1 person T₁', `${fmt(T1)} N`],
      ['Tension w/ 2 people T₂', `${fmt(T2)} N`],
      ['Difference T₂ − T₁ = m(g + a) (Q6!)', `${fmt(T2 - T1)} N`, true]
    ]), 'ok');
  }
}

function calcDrag() {
  const m = num('drgM'), rho = num('drgRho'), Cd = num('drgCd'), A = num('drgA'), ang = num('drgAng'), v = num('drgV'), g = PHYS.g;
  const D = 0.5 * rho * Cd * A;
  const Fd = D * v * v;
  const Fdrive = m * g * Math.sin(ang * Math.PI / 180);
  const vt = Math.sqrt(Fdrive / D);
  setOut('drgOut', resGrid([
    ['Drag Coefficient D = ½ρC_D A', `${fmt(D)} kg/m`],
    [`Drag Force at v=${v} m/s`, `${fmt(Fd)} N`],
    ['Terminal Speed v_t', `${fmt(vt)} m/s (${fmt(vt * 3.6)} km/h)`, true],
    ['Net Accel at v', `${fmt((Fdrive - Fd) / m)} m/s²`]
  ]), 'ok');
}

function calcConical() {
  const L = num('conL'), ang = num('conAng'), m = num('conM'), mu = num('conMu'), g = PHYS.g;
  const rad = ang * Math.PI / 180;
  const R = L * Math.sin(rad);
  const T = m * g / Math.cos(rad);
  const omega = Math.sqrt(g / (L * Math.cos(rad)));
  const v = omega * R;
  const period = 2 * Math.PI / omega;
  const vRotorMin = Math.sqrt(g * L / mu);
  setOut('conOut', resGrid([
    ['Conical Orbit Radius R = L·sinθ', `${fmt(R)} m`],
    ['String Tension T = mg/cosθ', `${fmt(T)} N`],
    ['Angular Speed ω / Period', `${fmt(omega)} rad/s | ${fmt(period)} s`, true],
    ['Tangential Speed v', `${fmt(v)} m/s`],
    ['Rotor Wall v_min = √(gR/μ_s)', `${fmt(vRotorMin)} m/s`, true]
  ]), 'ok');
}

function calcSpring() {
  const k1 = num('sprK1'), k2 = num('sprK2'), x1 = num('sprX1') || 0, x2 = num('sprX2') || 0;
  const F_twoEnd = k1 * (x1 + x2);
  const kPar = k1 + (isNum(k2) ? k2 : 0);
  const kSer = isNum(k2) && k2 > 0 ? (k1 * k2) / (k1 + k2) : k1;
  setOut('sprOut', resGrid([
    ['Two-End Stretch Force k₁(Δx_A+Δx_B) (Q7!)', `${fmt(F_twoEnd)} N on BOTH ends`, true],
    ['Stored Energy ½k₁(Δx_A+Δx_B)²', `${fmt(0.5 * k1 * (x1 + x2) ** 2)} J`],
    ['Parallel k_eq = k₁ + k₂', `${fmt(kPar)} N/m`],
    ['Series k_eq = k₁k₂/(k₁+k₂)', `${fmt(kSer)} N/m`]
  ]), 'ok');
}

// ---------- MODULE 04: ODE SOLVER (RK4 / EULER-CROMER / EULER) & OSCILLATIONS ----------
function runOde1D() {
  const expr = $('odeExpr').value.trim();
  let y = num('odeY0'), v = num('odeV0'), tend = num('odeTend'), dt = num('odeDt');
  const method = $('odeMethod').value;
  if (![y, v, tend, dt].every(isNum) || dt <= 0 || tend <= 0) { setOut('odeOut', 'Check numeric parameters.', 'err'); return; }
  const steps = Math.min(Math.ceil(tend / dt), 200000);
  const accel = (t, yv, vv) => evalMath(expr, { t, y: yv, v: vv });

  try { const test = accel(0, y, v); if (!isNum(test)) throw new Error('Non-numeric acceleration'); }
  catch (e) { setOut('odeOut', `ODE expression error: ${e.message}`, 'err'); return; }

  const pts = [[0, y]];
  const sampleEvery = Math.max(1, Math.floor(steps / 400));
  let yMax = y, yMin = y, vMax = Math.abs(v);
  const upCrossings = [], peaks = [];
  let prevY = y, prevV = v;

  for (let i = 0; i < steps; i++) {
    const t = i * dt;
    let ny, nv;
    if (method === 'rk4') {
      const k1y = v, k1v = accel(t, y, v);
      const k2y = v + 0.5 * dt * k1v, k2v = accel(t + 0.5 * dt, y + 0.5 * dt * k1y, k2y);
      const k3y = v + 0.5 * dt * k2v, k3v = accel(t + 0.5 * dt, y + 0.5 * dt * k2y, k3y);
      const k4y = v + dt * k3v, k4v = accel(t + dt, y + dt * k3y, k4y);
      ny = y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
      nv = v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    } else if (method === 'ec') {
      nv = v + accel(t, y, v) * dt;
      ny = y + nv * dt;
    } else {
      const a = accel(t, y, v);
      ny = y + v * dt;
      nv = v + a * dt;
    }
    if (!Number.isFinite(ny)) break;

    // Detect upward zero-crossing with linear interpolation
    if (prevY < 0 && ny >= 0) {
      const frac = -prevY / (ny - prevY);
      upCrossings.push(t + frac * dt);
    }
    // Detect local maxima (v crosses from + to -)
    if (prevV > 0 && nv <= 0) {
      const frac = prevV / (prevV - nv);
      peaks.push(t + frac * dt);
    }

    y = ny; v = nv; prevY = y; prevV = v;
    if (y > yMax) yMax = y;
    if (y < yMin) yMin = y;
    if (Math.abs(v) > vMax) vMax = Math.abs(v);
    if ((i + 1) % sampleEvery === 0) pts.push([(i + 1) * dt, y]);
  }

  let T_est = NaN;
  if (upCrossings.length >= 2) T_est = upCrossings[upCrossings.length - 1] - upCrossings[upCrossings.length - 2];
  else if (peaks.length >= 2) T_est = peaks[peaks.length - 1] - peaks[peaks.length - 2];
  // (the typed v₀, not num(): a nudged v₀ for the ± must not switch this branch)
  else if (peaks.length === 1 && Number($('odeV0').value) === 0) T_est = peaks[0];

  const items = [
    ['Exact Simulated Period T', isNum(T_est) ? `${fmt(T_est, 5)} s` : 'No full cycle in t_end', true],
    ['Frequency f = 1/T', isNum(T_est) ? `${fmt(1 / T_est, 4)} Hz` : '—'],
    ['y_min / y_max', `${fmt(yMin, 4)} / ${fmt(yMax, 4)}`],
    ['Max |v|', fmt(vMax, 4)],
    ['Final y(t_end)', fmt(y, 5)]
  ];
  setOut('odeOut', resGrid(items), 'ok');
  drawPlot('odeCanvas', [{ name: 'y(t)', pts }], { xlabel: 'Time t (s)', ylabel: 'y(t) [rad or m]' });
}
function presetOdeQ4() {
  $('odeExpr').value = '-(3*g/(2*1.00)) * sin(y)';
  $('odeDeg').value = '45';
  $('odeY0').value = (45 * Math.PI / 180).toFixed(10);
  $('odeV0').value = '0';
  $('odeTend').value = '6';
  $('odeDt').value = '0.001';
  $('odeMethod').value = 'rk4';
  runOde1D();
}
function presetOdeSimple() {
  $('odeExpr').value = '-(g/1.00) * sin(y)';
  $('odeDeg').value = '30';
  $('odeY0').value = (30 * Math.PI / 180).toFixed(10);
  $('odeV0').value = '0'; $('odeTend').value = '8'; $('odeDt').value = '0.001';
  runOde1D();
}
function presetOdeDriven() {
  $('odeExpr').value = '(-25*y - 0.5*v + 5*sin(4.8*t)) / 1.0';
  $('odeDeg').value = ''; $('odeY0').value = '0'; $('odeV0').value = '0';
  $('odeTend').value = '20'; $('odeDt').value = '0.005';
  runOde1D();
}

function calcOscillator() {
  const m = num('oscM'), k = num('oscK'), b = num('oscB') || 0, F0 = num('oscF0') || 0, wd = num('oscWd') || 0;
  const w0 = Math.sqrt(k / m), T0 = 2 * Math.PI / w0, bCrit = 2 * Math.sqrt(k * m);
  const zeta = b / bCrit;
  const regime = b === 0 ? 'Undamped' : zeta < 1 ? 'Underdamped' : Math.abs(zeta - 1) < 1e-6 ? 'Critically damped' : 'Overdamped';
  const amp = F0 / Math.hypot(k - m * wd * wd, b * wd);
  setOut('oscOut', resGrid([
    ['Natural ω₀ / Period T₀', `${fmt(w0)} rad/s | ${fmt(T0)} s`, true],
    ['Damping Ratio ζ (Regime)', `${fmt(zeta, 3)} (${regime})`],
    ['Critical Damping b_c', `${fmt(bCrit)} kg/s`],
    ['Steady-State Driven Amp A(ω_d)', `${fmt(amp)} m`, true]
  ]), 'ok');
}

function runDragProj() {
  const v0 = num('dpV0'), ang = num('dpAng'), y0 = num('dpY0'), m = num('dpM'), D = num('dpD'), vw = num('dpWind') || 0, g = PHYS.g;
  const rad = ang * Math.PI / 180;
  let x = 0, y = y0, vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad), t = 0, dt = 0.005;
  const ptsDrag = [[x, y]];
  let yMax = y, prev = null;
  while (y >= 0 && t < 120) {
    prev = { x, y, vx, vy };
    const vrx = vx - vw, vry = vy, vr = Math.hypot(vrx, vry);
    const ax = -(D / m) * vr * vrx, ay = -g - (D / m) * vr * vry;
    vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; t += dt;
    if (y > yMax) yMax = y;
    if (Math.round(t / dt) % 4 === 0) ptsDrag.push([x, Math.max(0, y)]);
  }
  // With the ± switch on: land exactly at y = 0 (interpolate inside the last step), so range, flight time and impact
  // speed change smoothly with the inputs instead of in jumps of one step dt (which would give a zero or huge σ).
  if (uncOn() && prev && y < 0 && prev.y >= 0) {
    const f = prev.y / (prev.y - y), lerp = (p, q) => p + (q - p) * f;
    t += (f - 1) * dt; x = lerp(prev.x, x); vx = lerp(prev.vx, vx); vy = lerp(prev.vy, vy);
  }
  // Vacuum comparison
  const tVac = (v0 * Math.sin(rad) + Math.sqrt((v0 * Math.sin(rad)) ** 2 + 2 * g * y0)) / g;
  const ptsVac = [];
  for (let i = 0; i <= 50; i++) {
    const ti = tVac * i / 50;
    ptsVac.push([v0 * Math.cos(rad) * ti, y0 + v0 * Math.sin(rad) * ti - 0.5 * g * ti * ti]);
  }
  setOut('dpOut', resGrid([
    ['Range w/ Drag (vs Vacuum)', `${fmt(x)} m (vac: ${fmt(v0 * Math.cos(rad) * tVac)} m)`, true],
    ['Flight Time w/ Drag', `${fmt(t)} s (vac: ${fmt(tVac)} s)`],
    ['Max Height w/ Drag', `${fmt(yMax)} m`],
    ['Impact Speed w/ Drag', `${fmt(Math.hypot(vx, vy))} m/s`]
  ]), 'ok');
  drawPlot('dpCanvas', [
    { name: 'With Drag & Wind', pts: ptsDrag },
    { name: 'Vacuum (no drag)', pts: ptsVac, dashed: true }
  ], { xlabel: 'x (m)', ylabel: 'y (m)' });
}

// ---------- MODULE 05: WORK, ENERGY, COLLISIONS & LENNARD-JONES ----------
function calcEnergy() {
  const m = num('enM'), k = num('enK') || 0, v1 = num('enV1') || 0, y1 = num('enY1') || 0, x1 = num('enX1') || 0;
  const y2 = num('enY2') || 0, x2 = num('enX2') || 0, W = num('enW') || 0, g = PHYS.g;
  const E1 = 0.5 * m * v1 * v1 + m * g * y1 + 0.5 * k * x1 * x1;
  const U2 = m * g * y2 + 0.5 * k * x2 * x2;
  const K2 = E1 + W - U2;
  if (K2 < 0) { setOut('enOut', `Impossible! Final K₂ = ${fmt(K2)} J < 0 (not enough energy to reach state 2).`, 'err'); return; }
  const v2 = Math.sqrt(2 * K2 / m);
  setOut('enOut', resGrid([
    ['Initial Mechanical E₁', `${fmt(E1)} J`],
    ['Final Potential U₂', `${fmt(U2)} J`],
    ['Final Kinetic K₂', `${fmt(K2)} J`],
    ['Final Speed v₂', `${fmt(v2)} m/s`, true]
  ]), 'ok');
}

function calcCollision() {
  const m1 = num('colM1'), v1 = num('colV1'), m2 = num('colM2'), v2 = num('colV2'), e = num('colE');
  if (![m1, v1, m2, v2, e].every(isNum) || (m1 + m2) <= 0) { setOut('colOut', 'Check inputs.', 'err'); return; }
  const pTot = m1 * v1 + m2 * v2;
  const v1f = (m1 * v1 + m2 * v2 + m2 * e * (v2 - v1)) / (m1 + m2);
  const v2f = (m1 * v1 + m2 * v2 + m1 * e * (v1 - v2)) / (m1 + m2);
  const Ki = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const Kf = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
  const dK = Kf - Ki;
  const pctLost = Ki > 0 ? (-dK / Ki) * 100 : 0;
  setOut('colOut', resGrid([
    ['Final v₁f', `${fmt(v1f, 5)}`, true],
    ['Final v₂f', `${fmt(v2f, 5)}`, true],
    ['Total Momentum p', `${fmt(pTot, 5)}`],
    ['ΔK = K_f − K_i', `${fmt(dK, 4)} (${fmt(pctLost, 3)}% lost)`]
  ]), 'ok');
}
function presetColQ8() {
  $('colM1').value = '7500'; $('colV1').value = '10';
  $('colM2').value = '30000'; $('colV2').value = '0'; $('colE').value = '0';
  calcCollision();
}

function calcDoubleBlock() {
  const m = num('blkM'), v = num('blkV'), M1 = num('blkM1'), M2 = num('blkM2');
  const v2 = (m / (M1 + M2 + m)) * v;
  const v1 = ((M2 + m) / (M1 + M2 + m)) * v;
  setOut('blkOut', resGrid([
    ['Bullet speed after M₁: v₁', `${fmt(v1)} m/s`, true],
    ['Common speed of M₁ & (M₂+m): v₂', `${fmt(v2)} m/s`, true]
  ]), 'ok');
}

function calcLJ() {
  const U0 = num('ljU0'), x0 = num('ljX0'), x = num('ljX');
  if (![U0, x0, x].every(isNum) || x <= 0 || x0 <= 0) { setOut('ljOut', 'Inputs must be positive.', 'err'); return; }
  const r = x0 / x;
  const U = 4 * U0 * (Math.pow(r, 12) - Math.pow(r, 6));
  // F = -dU/dx = 4U0 * [ 12*x0^12/x^13 - 6*x0^6/x^7 ]
  const F = 4 * U0 * (12 * Math.pow(r, 12) - 6 * Math.pow(r, 6)) / (x * 1e-9);
  const xEq = Math.pow(2, 1 / 6) * x0;
  const dir = F > 0 ? 'Repulsive (+x)' : F < 0 ? 'Attractive (−x)' : 'Equilibrium (F = 0)';
  setOut('ljOut', resGrid([
    ['Equilibrium x_eq = 2^(1/6)·x₀', `${fmt(xEq, 4)} nm (U_min = −U₀ = ${fmt(-U0, 3)} J)`, true],
    [`U(${x} nm)`, `${fmt(U, 4)} J`],
    [`Force F(${x} nm)`, `${fmt(F, 4)} N — ${dir}`, true]
  ]), 'ok');

  const pts = [];
  for (let i = 0; i <= 100; i++) {
    const xi = x0 * (0.94 + 1.56 * i / 100);
    const ri = x0 / xi;
    const ui = 4 * (Math.pow(ri, 12) - Math.pow(ri, 6));
    pts.push([xi, Math.min(ui, 3)]);
  }
  drawPlot('ljCanvas', [{ name: 'U(x) / U₀', pts }], { xlabel: 'Distance x (nm)', ylabel: 'U / U₀', ymin: -1.2, ymax: 3 });
}

// ---------- MODULE 06: ROTATION & FLYWHEELS ----------
let moiParts = [];
function partInertia(shape, M, r1, r2, d) {
  let icm = 0;
  if (shape === 'disk') icm = 0.5 * M * r1 * r1;
  else if (shape === 'hoop') icm = M * r1 * r1;
  else if (shape === 'annular') icm = 0.5 * M * (r1 * r1 + r2 * r2);
  else if (shape === 'rod_c') icm = (1 / 12) * M * r1 * r1;
  else if (shape === 'rod_e') icm = (1 / 3) * M * r1 * r1;
  else if (shape === 'sphere') icm = 0.4 * M * r1 * r1;
  else if (shape === 'shell') icm = (2 / 3) * M * r1 * r1;
  else if (shape === 'slab') icm = (1 / 12) * M * (r1 * r1 + r2 * r2);
  else if (shape === 'point') icm = 0;
  return icm + M * d * d;
}
function addMoiPart() {
  const shape = $('moiShape').value, M = num('moiM'), r1 = num('moiR1') || 0, r2 = num('moiR2') || 0, d = num('moiD') || 0;
  if (!isNum(M)) return;
  const I = partInertia(shape, M, r1, r2, d);
  // With the ± switch on: σ of this part's I from the σ boxes (central differences), kept with the part.
  const x = { M, r1, r2, d }, sx = { M: uncSigma('moiM'), r1: uncSigma('moiR1'), r2: uncSigma('moiR2'), d: uncSigma('moiD') };
  let sI2 = 0;
  for (const k in x) {
    if (!(sx[k] > 0)) continue;
    const h = Math.max(sx[k] * 1e-4, Math.abs(x[k]) * 1e-9, 1e-300);
    const up = { ...x, [k]: x[k] + h }, dn = { ...x, [k]: x[k] - h };
    const dI = (partInertia(shape, up.M, up.r1, up.r2, up.d) - partInertia(shape, dn.M, dn.r1, dn.r2, dn.d)) / (2 * h);
    sI2 += (dI * sx[k]) ** 2;
  }
  moiParts.push({ shape, M, r1, r2, d, I, sM: sx.M > 0 ? sx.M : 0, sI: Math.sqrt(sI2) });
  renderMoi();
}
function removeMoiPart(idx) { moiParts.splice(idx, 1); renderMoi(); }
function clearMoi() { moiParts = []; renderMoi(); }
function renderMoi() {
  // σ (if the part was added with the ± switch on and σ boxes filled in): parts taken as independent, summed in quadrature.
  const pm = (x, s, n) => uncOn() && s > 0 ? uncFmt(x, s) : fmt(x, n);
  const tb = document.querySelector('#moiTable tbody');
  tb.innerHTML = moiParts.map((p, i) =>
    `<tr class="mono"><td>${p.shape}</td><td>${pm(p.M, p.sM, 4)}</td><td>${fmt(p.r1, 3)}${p.r2 ? ',' + fmt(p.r2, 3) : ''}</td><td>${fmt(p.d, 3)}</td><td><strong>${pm(p.I, p.sI, 5)}</strong></td><td><button class="btn btn-sm btn-ghost" onclick="removeMoiPart(${i})">✕</button></td></tr>`
  ).join('');
  const Itot = moiParts.reduce((s, p) => s + p.I, 0);
  const Mtot = moiParts.reduce((s, p) => s + p.M, 0);
  const sItot = Math.sqrt(moiParts.reduce((s, p) => s + (p.sI || 0) ** 2, 0));
  const sMtot = Math.sqrt(moiParts.reduce((s, p) => s + (p.sM || 0) ** 2, 0));
  setOut('moiOut', resGrid([
    ['Total Moment of Inertia I', `${pm(Itot, sItot, 6)} kg·m²`, true],
    ['Net Mass ΣM', `${pm(Mtot, sMtot, 5)} kg`]
  ]) + (uncOn() && sItot > 0 ? '<p class="unc-note">± from the σ boxes when each part was added: parts independent, σ_I = √Σσ_part², rounded with the 1-2-3 rule.</p>' : ''), 'ok');
}
function presetMoiHole() {
  // Repetition p.15: disk mass M=1, radius 6R=6, minus hole mass -1/36, radius R=1 at d=5 => 415/24 = 17.29167
  moiParts = [
    { shape: 'disk', M: 1, r1: 6, r2: 0, d: 0, I: partInertia('disk', 1, 6, 0, 0) },
    { shape: 'disk', M: -1 / 36, r1: 1, r2: 0, d: 5, I: partInertia('disk', -1 / 36, 1, 0, 5) }
  ];
  renderMoi();
}

function calcRolling() {
  const c = parseFloat($('rollC').value), ang = num('rollAng'), h = num('rollH'), M = num('rollM'), R = num('rollR'), g = PHYS.g;
  const rad = ang * Math.PI / 180;
  const a = g * Math.sin(rad) / (1 + c);
  const v = Math.sqrt(2 * g * h / (1 + c));
  const omega = v / R;
  const s = h / Math.sin(rad);
  const t = Math.sqrt(2 * s / a);
  const fMin = M * g * Math.sin(rad) * (c / (1 + c));
  const muMin = Math.tan(rad) * (c / (1 + c));
  setOut('rollOut', resGrid([
    ['Acceleration a_cm', `${fmt(a)} m/s²`, true],
    ['Speed at bottom v', `${fmt(v)} m/s (ω = ${fmt(omega)} rad/s)`, true],
    ['Time to bottom t', `${fmt(t)} s (dist = ${fmt(s)} m)`],
    ['Min Static Friction μ_s', `${fmt(muMin, 4)} (f_s = ${fmt(fMin)} N)`],
    ['K_trans / K_rot split', `${(100 / (1 + c)).toFixed(1)}% / ${(100 * c / (1 + c)).toFixed(1)}%`]
  ]), 'ok');
}

function calcAngCons() {
  const I1 = num('angI1'), w1 = num('angW1'), I2 = num('angI2');
  const L = I1 * w1, w2 = L / I2;
  const K1 = 0.5 * I1 * w1 * w1, K2 = 0.5 * I2 * w2 * w2;
  setOut('angConsOut', resGrid([
    ['Conserved L = I₁ω₁', `${fmt(L)} kg·m²/s`],
    ['Final ω₂', `${fmt(w2)} rad/s`, true],
    ['ΔK_rot = K₂ − K₁', `${fmt(K2 - K1)} J (${K2 > K1 ? 'internal work added!' : 'energy dissipated'})`]
  ]), 'ok');
}

function calcAngParticles() {
  const lines = $('angParts').value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const rows = [];
  for (const l of lines) {
    const p = l.split(/[,\s]+/);
    if (p.length < 8) continue;
    const lbl = p[0], m = +p[1], rx = +p[2], ry = +p[3], rz = +p[4], vx = +p[5], vy = +p[6], vz = +p[7];
    const Lx = m * (ry * vz - rz * vy), Ly = m * (rz * vx - rx * vz), Lz = m * (rx * vy - ry * vx);
    const Lmag = Math.hypot(Lx, Ly, Lz);
    rows.push({ lbl, Lx, Ly, Lz, Lmag });
  }
  const sorted = [...rows].sort((a, b) => a.Lmag - b.Lmag);
  const rankStr = sorted.map(r => `${r.lbl} (${fmt(r.Lmag, 4)})`).join('  <  ');
  let html = `<div class="callout ok" style="margin-top:0"><strong>Ranking:</strong> <span class="mono">${rankStr}</span></div>`;
  html += `<table class="data-tbl"><thead><tr><th>Particle</th><th>L = (Lx, Ly, Lz)</th><th>Magnitude |L|</th></tr></thead><tbody>`;
  rows.forEach(r => { html += `<tr class="mono"><td><strong>${r.lbl}</strong></td><td>(${fmt(r.Lx, 3)}, ${fmt(r.Ly, 3)}, ${fmt(r.Lz, 3)})</td><td><strong>${fmt(r.Lmag, 4)}</strong></td></tr>`; });
  html += '</tbody></table>';
  setOut('angPartsOut', html, 'ok');
}
function presetQ10() {
  $('angParts').value = 'A, 1, -1, 1, 0, 0, 1, 0\nB, 1, 1, 1, 0, 2, 0, 0\nC, 1, -1, -1, 0, -1.41421356, -1.41421356, 0\nD, 1, 1, -1, 0, 1.41421356, 1.41421356, 0';
  calcAngParticles();
}

function applyFwPreset() {
  const m = $('fwMat').value;
  if (m === 'steel') { $('fwRho').value = 7850; $('fwSig').value = 1000; $('fwR').value = 0.5; $('fwM').value = 50; }
  else if (m === 'carbon') { $('fwRho').value = 1600; $('fwSig').value = 3500; $('fwR').value = 0.5; $('fwM').value = 50; }
  else if (m === 'titanium') { $('fwRho').value = 4500; $('fwSig').value = 900; $('fwR').value = 0.5; $('fwM').value = 50; }
  else if (m === 'jet') { $('fwRho').value = 7850; $('fwSig').value = 500; $('fwR').value = 4.5; $('fwM').value = 775000; }
  calcFlywheel();
}
function calcFlywheel() {
  const rho = num('fwRho'), sigMPa = num('fwSig'), R = num('fwR'), m = num('fwM'), shape = $('fwShape').value;
  const sig = sigMPa * 1e6;
  const vRimMax = Math.sqrt(sig / rho);
  const wMax = vRimMax / R;
  const rpmMax = wMax * 60 / (2 * Math.PI);
  const K = shape === 'rim' ? 0.5 : 0.25;
  const eSpec = K * sig / rho; // J/kg
  const Etot = eSpec * m;
  setOut('fwOut', resGrid([
    ['Max Rim Speed √(σ/ρ)', `${fmt(vRimMax)} m/s`],
    ['Max ω_max / RPM', `${fmt(wMax)} rad/s (${fmt(rpmMax, 4)} rpm)`, true],
    ['Energy Density E/m', `${fmt(eSpec / 1e3)} kJ/kg (${fmt(eSpec / 3600)} Wh/kg)`, true],
    ['Total Stored Energy', `${fmt(Etot / 1e6)} MJ (${fmt(Etot / 3.6e6)} kWh)`]
  ]), 'ok');
}

// ---------- MODULE 07: THERMODYNAMICS I ----------
function calcIdealGas() {
  const pRaw = num('igP'), pU = parseFloat($('igPu').value);
  const vRaw = num('igV'), vU = parseFloat($('igVu').value);
  const nRaw = num('igN'), nU = $('igNu').value;
  const tRaw = num('igT'), tU = $('igTu').value;
  let p = isNum(pRaw) ? pRaw * pU : NaN;
  let V = isNum(vRaw) ? vRaw * vU : NaN;
  let n = isNum(nRaw) ? (nU === 'mol' ? nRaw : nRaw / PHYS.NA) : NaN;
  let T = isNum(tRaw) ? (tU === 'K' ? tRaw : tRaw + 273.15) : NaN;
  const blanks = [p, V, n, T].filter(x => !isNum(x)).length;
  if (blanks !== 1) { setOut('igOut', 'Leave EXACTLY ONE of (p, V, n, T) blank to solve.', 'err'); return; }
  if (!isNum(p)) p = n * PHYS.R * T / V;
  else if (!isNum(V)) V = n * PHYS.R * T / p;
  else if (!isNum(n)) n = p * V / (PHYS.R * T);
  else if (!isNum(T)) T = p * V / (n * PHYS.R);
  setOut('igOut', resGrid([
    ['Pressure p', `${fmt(p)} Pa (${fmt(p / PHYS.atm, 4)} atm)`, !isNum(pRaw)],
    ['Volume V', `${fmt(V)} m³ (${fmt(V * 1e3, 4)} L)`, !isNum(vRaw)],
    ['Amount n / N', `${fmt(n, 5)} mol (${fmt(n * PHYS.NA, 4)} molec.)`, !isNum(nRaw)],
    ['Temperature T', `${fmt(T, 5)} K (${fmt(T - 273.15, 4)} °C)`, !isNum(tRaw)]
  ]), 'ok');
}
function presetQ12() {
  $('igP').value = '1.35'; $('igPu').value = '101325';
  $('igV').value = '3.20'; $('igVu').value = '1e-3';
  $('igN').value = '0.0200'; $('igNu').value = 'mol';
  $('igT').value = ''; $('igTu').value = 'K';
  calcIdealGas();
}

function calcCombinedGas() {
  let p1 = num('cgP1'), V1 = num('cgV1'), T1c = num('cgT1');
  let p2 = num('cgP2'), V2 = num('cgV2'), T2c = num('cgT2');
  let T1 = isNum(T1c) ? T1c + 273.15 : NaN;
  let T2 = isNum(T2c) ? T2c + 273.15 : NaN;
  const blanks = [p1, V1, T1, p2, V2, T2].filter(x => !isNum(x)).length;
  if (blanks !== 1) { setOut('cgOut', 'Leave EXACTLY ONE of (p₁, V₁, T₁, p₂, V₂, T₂) blank to solve.', 'err'); return; }
  let solvedName = '', solvedVal = '';
  if (!isNum(p2)) { p2 = p1 * (V1 / V2) * (T2 / T1); solvedName = 'Final Pressure p₂'; solvedVal = `${fmt(p2, 5)} (same unit as p₁)`; }
  else if (!isNum(V2)) { V2 = V1 * (p1 / p2) * (T2 / T1); solvedName = 'Final Volume V₂'; solvedVal = `${fmt(V2, 5)} (same unit as V₁)`; }
  else if (!isNum(T2)) { T2 = T1 * (p2 * V2) / (p1 * V1); solvedName = 'Final Temp T₂'; solvedVal = `${fmt(T2, 5)} K (${fmt(T2 - 273.15, 4)} °C)`; }
  else if (!isNum(p1)) { p1 = p2 * (V2 / V1) * (T1 / T2); solvedName = 'Initial Pressure p₁'; solvedVal = `${fmt(p1, 5)} (same unit as p₂)`; }
  else if (!isNum(V1)) { V1 = V2 * (p2 / p1) * (T1 / T2); solvedName = 'Initial Volume V₁'; solvedVal = `${fmt(V1, 5)} (same unit as V₂)`; }
  else if (!isNum(T1)) { T1 = T2 * (p1 * V1) / (p2 * V2); solvedName = 'Initial Temp T₁'; solvedVal = `${fmt(T1, 5)} K (${fmt(T1 - 273.15, 4)} °C)`; }
  setOut('cgOut', resGrid([
    [solvedName, solvedVal, true],
    ['Kelvin Temps T₁ → T₂', `${fmt(T1, 5)} K → ${fmt(T2, 5)} K`],
    ['Ratios (V₁/V₂) & (T₂/T₁)', `${fmt(V1 / V2, 4)} × ${fmt(T2 / T1, 4)} = ${fmt((V1 / V2) * (T2 / T1), 5)}`]
  ]), 'ok');
}
function preset2025Q11() {
  $('cgP1').value = '1.0'; $('cgV1').value = '250'; $('cgT1').value = '10';
  $('cgP2').value = ''; $('cgV2').value = '350'; $('cgT2').value = '22';
  calcCombinedGas();
}

function calcKineticGas() {
  const T = num('ktT'), M_g = num('ktM'), d = parseFloat($('ktD').value);
  const M = M_g * 1e-3; // kg/mol
  const vmp = Math.sqrt(2 * PHYS.R * T / M);
  const vav = Math.sqrt(8 * PHYS.R * T / (Math.PI * M));
  const vrms = Math.sqrt(3 * PHYS.R * T / M);
  const Kavg = 1.5 * PHYS.kB * T;
  const CV = 0.5 * d * PHYS.R, CP = CV + PHYS.R, gamma = CP / CV;
  setOut('ktOut', resGrid([
    ['v_mp / v_av / v_rms', `${fmt(vmp, 4)} / ${fmt(vav, 4)} / ${fmt(vrms, 4)} m/s`, true],
    ['Mean Trans. KE (3/2 k_B T)', `${fmt(Kavg, 4)} J (${fmt(Kavg / PHYS.e, 4)} eV)`],
    ['C_V / C_P', `${fmt(CV, 4)} / ${fmt(CP, 4)} J/(mol·K)`],
    ['Adiabatic Index γ = C_P/C_V', `${fmt(gamma, 4)}`, true]
  ]), 'ok');
}

function calcWaterHeating() {
  const m = num('calM'), T1 = num('calT1'), T2 = num('calT2');
  const P = num('calP') || 1000;
  const cop = isNum(num('calCop')) && num('calCop') > 0 ? num('calCop') : 1;
  const phase = $('calPhase') ? $('calPhase').value : 'auto';
  if (![m, T1, T2].every(isNum) || m <= 0) { setOut('calOut', 'Enter valid m, T₁, T₂.', 'err'); return; }
  const cIce = 2100, Lf = 334000, cW = 4186, Lv = 2256000, cS = 2010;
  const dir = T2 >= T1 ? 1 : -1;
  const lo = Math.min(T1, T2), hi = Math.max(T1, T2);
  // With ± on, an end temperature sitting on 0 °C / 100 °C must not flip the phase steps when nudged (eps = 0 when off)
  const eps = 1e-3 * Math.max(uncSigma('calT1') || 0, uncSigma('calT2') || 0);
  let Q_ice = 0, Q_melt = 0, Q_liq = 0, Q_boil = 0, Q_stm = 0;
  if (lo < 0) Q_ice = m * cIce * (Math.min(hi, 0) - lo);
  if ((lo < -eps && hi > eps) || (phase === 'freeze' && lo <= eps && hi >= -eps)) Q_melt = m * Lf;
  if (lo < 100 && hi > 0) Q_liq = m * cW * (Math.min(hi, 100) - Math.max(lo, 0));
  if ((lo < 100 - eps && hi > 100 + eps) || (phase === 'boil' && lo <= 100 + eps && hi >= 100 - eps)) Q_boil = m * Lv;
  if (hi > 100) Q_stm = m * cS * (hi - Math.max(lo, 100));
  const Qtot = dir * (Q_ice + Q_melt + Q_liq + Q_boil + Q_stm);
  const Qdot = P * cop;
  const time = Math.abs(Qtot) / Qdot;
  setOut('calOut', resGrid([
    ['Total Heat Q (|Q|)', `${fmt(Qtot / 1e3, 5)} kJ (${fmt(Math.abs(Qtot) / 1e6, 4)} MJ)`, true],
    [`Heat Rate Q̇ = P·COP (${P}×${cop})`, `${fmt(Qdot, 5)} W`],
    ['Required Time t = |Q| / Q̇', `${fmt(time, 5)} s = ${fmt(time / 60, 4)} min`, true],
    ['Sensible Liquid / Latent Freeze (0°C)', `${fmt(dir * Q_liq / 1e3, 4)} / ${fmt(dir * Q_melt / 1e3, 4)} kJ`],
    ['Ice / Boil (100°C) / Steam', `${fmt(dir * Q_ice / 1e3, 3)} / ${fmt(dir * Q_boil / 1e3, 3)} / ${fmt(dir * Q_stm / 1e3, 3)} kJ`]
  ]), 'ok');
}
function preset2025Q10() {
  $('calM').value = '1'; $('calT1').value = '20'; $('calT2').value = '0';
  $('calPhase').value = 'freeze'; $('calP').value = '150'; $('calCop').value = '2.50';
  calcWaterHeating();
}

function calcExpansion() {
  const L0 = num('expL0'), a = num('expA'), dT = num('expDT');
  const dL = a * L0 * dT, dA = 2 * a * L0 * dT, dV = 3 * a * L0 * dT;
  setOut('expOut', resGrid([
    ['Linear ΔL (L_f)', `${fmt(dL)} (${fmt(L0 + dL, 6)})`, true],
    ['Area ΔA (if A₀=input)', `${fmt(dA)} (+${fmt(2 * a * dT * 100, 3)}%)`],
    ['Volume ΔV (β=3α)', `${fmt(dV)} (+${fmt(3 * a * dT * 100, 3)}%)`]
  ]), 'ok');
}

function calcHeatTransfer() {
  const A = num('htA'), Th = num('htTh'), Tc = num('htTc'), k = num('htK'), d = num('htD'), e = num('htE');
  const Pcond = k * A * (Th - Tc) / d;
  const Prad = A * e * PHYS.sigma * Math.pow(Th, 4);
  const PradNet = A * e * PHYS.sigma * (Math.pow(Th, 4) - Math.pow(Tc, 4));
  const items = [
    ['Single-Layer Conduction k₁AΔT/d₁', `${fmt(Pcond)} W`, true],
    ['Emitted Radiation AeσT_h⁴', `${fmt(Prad)} W`],
    ['Net Radiation Aeσ(T_h⁴−T_c⁴)', `${fmt(PradNet)} W`, true]
  ];
  const k2raw = ($('htK2')?.value || '').trim();
  if (k2raw) {
    const parts = k2raw.split(/[,\s]+/).map(Number);
    if (parts.length >= 2 && isNum(parts[0]) && isNum(parts[1]) && parts[0] > 0 && parts[1] > 0) {
      const [k2, d2] = parts;
      const R1 = d / (k * A), R2 = d2 / (k2 * A);
      const Pser = (Th - Tc) / (R1 + R2);
      const Tj = Th - Pser * R1;
      items.push(['Series 2-Layer Heat Flow P_series', `${fmt(Pser, 5)} W (R_th = ${fmt(R1 + R2, 4)} K/W)`, true]);
      items.push(['Junction Temperature T_junction', `${fmt(Tj, 5)} K (${fmt(Tj - 273.15, 4)} °C)`, true]);
    }
  }
  setOut('htOut', resGrid(items), 'ok');
}

// ---------- MODULE 08: THERMODYNAMICS II ----------
function parsePvTargetVal(raw) {
  const s = raw.trim();
  const mC = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*°?c$/i);
  if (mC) return parseFloat(mC[1]) + 273.15;
  return parseFloat(s);
}

function calcPvBuilder() {
  const d = parseFloat($('pvbD').value);
  const nIn = num('pvbN');
  const n = isNum(nIn) && nIn > 0 ? nIn : 1;
  const name0 = ($('pvbName0').value || 'A').trim();
  let V0 = num('pvbV0'), p0 = num('pvbP0'), T0 = num('pvbT0');
  const autoClose = $('pvbClose').checked;
  const gamma = (d + 2) / d;

  let nR = n * PHYS.R;
  if (isNum(p0) && isNum(V0) && !isNum(T0)) T0 = p0 * V0 / nR;
  else if (isNum(V0) && isNum(T0) && !isNum(p0)) p0 = nR * T0 / V0;
  else if (isNum(p0) && isNum(T0) && !isNum(V0)) V0 = nR * T0 / p0;
  else if (isNum(p0) && isNum(V0) && isNum(T0)) nR = p0 * V0 / T0;
  if (![p0, V0, T0].every(x => isNum(x) && x > 0)) {
    setOut('pvbOut', 'Provide positive Start State values: at least 2 of (V₀, p₀, T₀).', 'err');
    return;
  }

  const states = {};
  const stateOrder = [name0];
  states[name0] = { V: V0, p: p0, T: T0 };

  const rawLines = $('pvbSegs').value.trim().split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  if (!rawLines.length) { setOut('pvbOut', 'Enter at least one segment line (e.g. A -> B, isothermal, V=3.0).', 'err'); return; }

  const segDefs = [];
  for (const line of rawLines) {
    const parts = line.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length < 2) { setOut('pvbOut', `Cannot parse line: "${line}". Use: From -> To, type, target=value`, 'err'); return; }
    const arrowM = parts[0].match(/^([^\->→]+?)\s*(?:->|→)\s*([^\->→]+)$/);
    if (!arrowM) { setOut('pvbOut', `Expected "From -> To" in "${parts[0]}".`, 'err'); return; }
    const from = arrowM[1].trim(), to = arrowM[2].trim();
    const tRaw = parts[1].toLowerCase().replace(/[^a-z]/g, '');
    let type = '';
    if (tRaw.startsWith('isobar') || tRaw === 'p') type = 'isobaric';
    else if (tRaw.startsWith('isochor') || tRaw.startsWith('isovol') || tRaw === 'v') type = 'isochoric';
    else if (tRaw.startsWith('isotherm') || tRaw === 't') type = 'isothermal';
    else if (tRaw.startsWith('adiab') || tRaw === 'q0') type = 'adiabatic';
    else if (tRaw.startsWith('lin') || tRaw.startsWith('str')) type = 'linear';
    else { setOut('pvbOut', `Unknown process type "${parts[1]}". Use isobaric, isochoric, isothermal, adiabatic, or linear.`, 'err'); return; }

    const targets = {};
    for (let k = 2; k < parts.length; k++) {
      const kv = parts[k].split('=');
      if (kv.length === 2) {
        const key = kv[0].trim().toUpperCase();
        const val = parsePvTargetVal(kv[1]);
        if (isNum(val)) targets[key] = val;
      }
    }
    segDefs.push({ from, to, type, targets });
  }

  const col = getCanvasColors();
  const segPalette = [col.accent, col.ok, col.warn, col.err, '#0284c7', '#0f766e'];
  const solvedSegs = [];
  let lastTo = name0;

  const evalSegment = (def) => {
    const s1 = states[def.from];
    if (!s1) throw new Error(`Start state "${def.from}" is not defined yet! Define it in an earlier line or as Start State.`);
    const t = def.targets;
    const existing = states[def.to];
    let p2 = isNum(t.P) ? t.P : NaN;
    let V2 = isNum(t.V) ? t.V : NaN;
    let T2 = isNum(t.T) ? t.T : NaN;

    // If destination state already exists and no explicit target was supplied, target it!
    if (!isNum(p2) && !isNum(V2) && !isNum(T2) && existing) {
      if (def.type === 'isobaric' || def.type === 'isothermal' || def.type === 'adiabatic') V2 = existing.V;
      else if (def.type === 'isochoric') p2 = existing.p;
      else if (def.type === 'linear') { V2 = existing.V; p2 = existing.p; }
    }

    if (def.type === 'isobaric') {
      p2 = s1.p;
      if (isNum(V2)) T2 = p2 * V2 / nR;
      else if (isNum(T2)) V2 = nR * T2 / p2;
    } else if (def.type === 'isochoric') {
      V2 = s1.V;
      if (isNum(p2)) T2 = p2 * V2 / nR;
      else if (isNum(T2)) p2 = nR * T2 / V2;
    } else if (def.type === 'isothermal') {
      T2 = s1.T;
      if (isNum(V2)) p2 = s1.p * s1.V / V2;
      else if (isNum(p2)) V2 = s1.p * s1.V / p2;
    } else if (def.type === 'adiabatic') {
      if (isNum(V2)) { p2 = s1.p * Math.pow(s1.V / V2, gamma); T2 = s1.T * Math.pow(s1.V / V2, gamma - 1); }
      else if (isNum(p2)) { V2 = s1.V * Math.pow(s1.p / p2, 1 / gamma); T2 = p2 * V2 / nR; }
      else if (isNum(T2)) { V2 = s1.V * Math.pow(s1.T / T2, 1 / (gamma - 1)); p2 = nR * T2 / V2; }
    } else if (def.type === 'linear') {
      if (isNum(V2) && isNum(p2)) T2 = p2 * V2 / nR;
      else if (isNum(V2) && isNum(T2)) p2 = nR * T2 / V2;
      else if (isNum(p2) && isNum(T2)) V2 = nR * T2 / p2;
    }

    if (![p2, V2, T2].every(x => isNum(x) && x > 0)) {
      throw new Error(`Segment ${def.from}→${def.to} (${def.type}) needs a valid positive target (V=..., p=..., or T=...).`);
    }
    if (!states[def.to]) stateOrder.push(def.to);
    states[def.to] = { V: V2, p: p2, T: T2 };
    lastTo = def.to;

    const dE = 0.5 * d * (p2 * V2 - s1.p * s1.V);
    let W = 0, Q = 0;
    if (def.type === 'isobaric') { W = s1.p * (V2 - s1.V); Q = dE + W; }
    else if (def.type === 'isochoric') { W = 0; Q = dE; }
    else if (def.type === 'isothermal') { W = s1.p * s1.V * Math.log(V2 / s1.V); Q = W; }
    else if (def.type === 'adiabatic') { Q = 0; W = -dE; }
    else if (def.type === 'linear') { W = 0.5 * (s1.p + p2) * (V2 - s1.V); Q = dE + W; }

    const dS_nR = def.type === 'adiabatic' ? 0 : (0.5 * d * Math.log(T2 / s1.T) + Math.log(V2 / s1.V));
    const dS = nR * dS_nR;

    // Generate smooth curve points
    const pts = [];
    const Npts = (def.type === 'isothermal' || def.type === 'adiabatic') ? 44 : 16;
    for (let i = 0; i <= Npts; i++) {
      const f = i / Npts;
      if (def.type === 'isothermal') {
        const V = s1.V + f * (V2 - s1.V);
        pts.push([V, s1.p * s1.V / V]);
      } else if (def.type === 'adiabatic') {
        const V = s1.V + f * (V2 - s1.V);
        pts.push([V, s1.p * Math.pow(s1.V / V, gamma)]);
      } else {
        pts.push([s1.V + f * (V2 - s1.V), s1.p + f * (p2 - s1.p)]);
      }
    }
    return { ...def, s1, s2: { V: V2, p: p2, T: T2 }, W, dE, Q, dS, dS_nR, pts };
  };

  try {
    for (const def of segDefs) solvedSegs.push(evalSegment(def));
    if (autoClose && lastTo !== name0) {
      solvedSegs.push(evalSegment({ from: lastTo, to: name0, type: 'linear', targets: { V: V0, p: p0 } }));
    }
  } catch (err) {
    setOut('pvbOut', err.message, 'err');
    return;
  }

  // Check if chained closed cycle
  let isChained = solvedSegs.length >= 2;
  for (let i = 1; i < solvedSegs.length; i++) {
    if (solvedSegs[i].from !== solvedSegs[i - 1].to) { isChained = false; break; }
  }
  const isClosedCycle = isChained && solvedSegs[0].from === solvedSegs[solvedSegs.length - 1].to;

  let Wtot = 0, dEtot = 0, Qin = 0, Qout = 0, dStot = 0;
  const sgn = (x, sym) => Math.abs(x) < 1e-9 ? `${sym}=0` : x > 0 ? `${sym}>0` : `${sym}<0`;

  let rows = '';
  solvedSegs.forEach((sg, idx) => {
    Wtot += sg.W; dEtot += sg.dE; dStot += sg.dS;
    if (sg.Q > 0) Qin += sg.Q; else Qout += sg.Q;
    const badgeCol = segPalette[idx % segPalette.length];
    const verdict = `${sgn(sg.W, 'W')}, ${sgn(sg.dE, 'ΔE')}, ${sgn(sg.Q, 'Q')}, ${sgn(sg.dS_nR, 'ΔS')}`;
    rows += `<tr class="mono">
      <td><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${badgeCol};margin-right:5px"></span><strong>${sg.from}→${sg.to}</strong></td>
      <td style="font-family:inherit;font-size:12px">${sg.type}</td>
      <td>${fmt(sg.W, 4)}</td>
      <td>${fmt(sg.dE, 4)}</td>
      <td>${fmt(sg.Q, 4)}</td>
      <td>${fmt(sg.dS, 4)} <span style="color:var(--sv-ink-muted);font-size:11px">(${fmt(sg.dS_nR, 3)} nR)</span></td>
      <td style="font-family:inherit;font-size:11.5px;font-weight:600">${verdict}</td>
    </tr>`;
  });

  const summaryItems = [];
  if (isClosedCycle) {
    const eff = Qin > 0 ? (Wtot / Qin) * 100 : 0;
    const copR = Wtot < 0 ? Math.abs(Qin / Wtot) : NaN;
    summaryItems.push(['Topology', `CLOSED CYCLE (${Wtot >= 0 ? 'CW = Heat Engine' : 'CCW = Refrigerator / Heat Pump'})`, true]);
    summaryItems.push(['Net Work W_net = Q_net', `${fmt(Wtot, 5)} J (Q_in = ${fmt(Qin, 5)} J)`, true]);
    summaryItems.push([Wtot >= 0 ? 'Thermal Efficiency e = W_net/Q_in' : 'Fridge COP K_R = Q_in/|W_net|', Wtot >= 0 ? `${fmt(eff, 4)}%` : fmt(copR, 4), true]);
    summaryItems.push(['Cycle Checks (ΔE_cyc, ΔS_cyc)', `ΔE = ${fmt(dEtot, 3)} J | ΔS = ${fmt(dStot, 3)} J/K`]);
  } else {
    summaryItems.push(['Topology', isChained ? 'OPEN CHAIN (non-looping path)' : 'BRANCHING / COMPARISON PATHS (e.g. Dec 2025 Q13!)', true]);
    summaryItems.push(['Start State ' + name0, `V=${fmt(V0, 4)} m³, p=${fmt(p0, 4)} Pa, T=${fmt(T0, 4)} K`]);
    if (isChained) {
      summaryItems.push(['Total Path Work / Heat', `W = ${fmt(Wtot, 5)} J | Q = ${fmt(Qin + Qout, 5)} J`, true]);
      summaryItems.push(['Total Path ΔE / ΔS', `ΔE = ${fmt(dEtot, 5)} J | ΔS = ${fmt(dStot, 4)} J/K`]);
    } else {
      summaryItems.push(['Adiabatic γ & Gas d', `d = ${d}, γ = ${fmt(gamma, 4)} (steepest curve = Adiabatic!)`]);
    }
  }

  let stateRows = stateOrder.map(k => {
    const st = states[k];
    return `<span><strong>${k}</strong>(V=${fmt(st.V, 4)}, p=${fmt(st.p, 4)}, T=${fmt(st.T, 4)} K)</span>`;
  }).join(' &nbsp;•&nbsp; ');

  let html = resGrid(summaryItems);
  html += `<div style="font-size:11.5px;color:var(--sv-ink-2);margin-top:6px;line-height:1.5"><strong>States:</strong> ${stateRows}</div>`;
  html += `<div class="tbl-wrap" style="margin-top:8px"><table class="data-tbl"><thead><tr><th>Leg</th><th>Process</th><th>W (J)</th><th>ΔE (J)</th><th>Q (J)</th><th>ΔS (J/K)</th><th>Signs</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  setOut('pvbOut', html, 'ok');

  const plotSeries = solvedSegs.map((sg, idx) => ({
    name: `${sg.from}→${sg.to} (${sg.type.slice(0, 4)})`,
    pts: sg.pts,
    color: segPalette[idx % segPalette.length],
    midArrow: true,
    labels: idx === solvedSegs.length - 1 ? stateOrder.map(k => [states[k].V, states[k].p, k]) : undefined
  }));
  drawPlot('pvbCanvas', plotSeries, { xlabel: 'Volume V (m³)', ylabel: 'Pressure p (Pa)' });
}

function presetPvb2025Q13() {
  $('pvbD').value = '5'; $('pvbN').value = '1'; $('pvbName0').value = 'A';
  $('pvbV0').value = '1.0'; $('pvbP0').value = '2.0'; $('pvbT0').value = '';
  $('pvbClose').checked = false;
  $('pvbSegs').value = 'A -> B, isobaric, V=3.0\nA -> C, isothermal, V=3.0\nA -> D, adiabatic, V=3.0';
  calcPvBuilder();
}
function presetPvbTrain() {
  $('pvbD').value = '3'; $('pvbN').value = '1.3'; $('pvbName0').value = 'a';
  $('pvbV0').value = '0.00110'; $('pvbP0').value = ''; $('pvbT0').value = '350.15';
  $('pvbClose').checked = false;
  $('pvbSegs').value = 'a -> b, isochoric, T=290.15\nb -> c, isobaric, T=335.15\nc -> d, adiabatic, T=350.15\nd -> a, isothermal';
  calcPvBuilder();
}
function presetPvbCarnot() {
  $('pvbD').value = '3'; $('pvbN').value = '1'; $('pvbName0').value = '1';
  $('pvbV0').value = '0.01'; $('pvbP0').value = ''; $('pvbT0').value = '600';
  $('pvbClose').checked = false;
  $('pvbSegs').value = '1 -> 2, isothermal, V=0.02\n2 -> 3, adiabatic, T=300\n3 -> 4, isothermal, V=0.028284\n4 -> 1, adiabatic';
  calcPvBuilder();
}

function calcThermoProcess() {
  const type = $('tpType').value, d = parseFloat($('tpD').value);
  const n = num('tpN');
  let p1 = num('tpP1'), V1 = num('tpV1'), T1 = num('tpT1');
  let p2 = num('tpP2'), V2 = num('tpV2'), T2 = num('tpT2');
  const CV = 0.5 * d * PHYS.R, CP = CV + PHYS.R, gamma = CP / CV;
  if (!isNum(n) || n <= 0) { setOut('tpOut', 'Enter positive moles n.', 'err'); return; }

  // Complete state 1 via ideal gas law
  if (isNum(p1) && isNum(V1) && !isNum(T1)) T1 = p1 * V1 / (n * PHYS.R);
  if (isNum(p1) && isNum(T1) && !isNum(V1)) V1 = n * PHYS.R * T1 / p1;
  if (isNum(V1) && isNum(T1) && !isNum(p1)) p1 = n * PHYS.R * T1 / V1;
  if (![p1, V1, T1].every(isNum)) { setOut('tpOut', 'Provide at least 2 of (p₁, V₁, T₁).', 'err'); return; }

  // Apply process constraint to state 2
  if (type === 'isobaric') {
    p2 = p1;
    if (isNum(V2) && !isNum(T2)) T2 = p2 * V2 / (n * PHYS.R);
    else if (isNum(T2) && !isNum(V2)) V2 = n * PHYS.R * T2 / p2;
  } else if (type === 'isochoric') {
    V2 = V1;
    if (isNum(p2) && !isNum(T2)) T2 = p2 * V2 / (n * PHYS.R);
    else if (isNum(T2) && !isNum(p2)) p2 = n * PHYS.R * T2 / V2;
  } else if (type === 'isothermal') {
    T2 = T1;
    if (isNum(V2) && !isNum(p2)) p2 = p1 * V1 / V2;
    else if (isNum(p2) && !isNum(V2)) V2 = p1 * V1 / p2;
  } else if (type === 'adiabatic') {
    if (isNum(V2)) { p2 = p1 * Math.pow(V1 / V2, gamma); T2 = T1 * Math.pow(V1 / V2, gamma - 1); }
    else if (isNum(p2)) { V2 = V1 * Math.pow(p1 / p2, 1 / gamma); T2 = p2 * V2 / (n * PHYS.R); }
    else if (isNum(T2)) { V2 = V1 * Math.pow(T1 / T2, 1 / (gamma - 1)); p2 = n * PHYS.R * T2 / V2; }
  }
  if (![p2, V2, T2].every(isNum)) { setOut('tpOut', 'Provide at least 1 final state variable (p₂, V₂, or T₂).', 'err'); return; }

  const dE = n * CV * (T2 - T1);
  let W = 0, Q = 0;
  if (type === 'isobaric') { W = p1 * (V2 - V1); Q = n * CP * (T2 - T1); }
  else if (type === 'isochoric') { W = 0; Q = dE; }
  else if (type === 'isothermal') { W = n * PHYS.R * T1 * Math.log(V2 / V1); Q = W; }
  else if (type === 'adiabatic') { Q = 0; W = -dE; }
  const dS = n * CV * Math.log(T2 / T1) + n * PHYS.R * Math.log(V2 / V1);

  setOut('tpOut', resGrid([
    ['Heat Added Q', `${fmt(Q, 5)} J (${fmt(Q / 1e3, 4)} kJ)`, true],
    ['Work BY Gas W', `${fmt(W, 5)} J (${fmt(W / 1e3, 4)} kJ)`, true],
    ['Internal Energy ΔE', `${fmt(dE, 5)} J (${fmt(dE / 1e3, 4)} kJ)`],
    ['Entropy Change ΔS', `${fmt(dS, 4)} J/K`],
    ['State 1 (p₁, V₁, T₁)', `${fmt(p1, 3)} Pa, ${fmt(V1, 3)} m³, ${fmt(T1, 4)} K`],
    ['State 2 (p₂, V₂, T₂)', `${fmt(p2, 3)} Pa, ${fmt(V2, 3)} m³, ${fmt(T2, 4)} K`]
  ]), 'ok');
}
function presetQ15() {
  $('tpType').value = 'isobaric'; $('tpD').value = '5'; $('tpN').value = '0.78';
  $('tpP1').value = '1500'; $('tpV1').value = ''; $('tpT1').value = '347.15';
  $('tpP2').value = ''; $('tpV2').value = '0.85'; $('tpT2').value = '';
  calcThermoProcess();
}

function calcPvCycle() {
  const d = parseFloat($('cycD').value);
  const nOpt = num('cycN');
  const hasN = isNum(nOpt) && nOpt > 0;
  const closeLoop = !$('cycClose') || $('cycClose').value === '1';
  const lines = $('cycPts').value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const verts = [];
  for (const l of lines) {
    const p = l.split(/[,\s]+/);
    if (p.length >= 3 && isNum(+p[1]) && isNum(+p[2]) && +p[1] > 0 && +p[2] > 0) {
      verts.push({ lbl: p[0], V: +p[1], p: +p[2] });
    }
  }
  const minV = closeLoop ? 3 : 2;
  if (verts.length < minV) { setOut('cycOut', `Enter at least ${minV} vertices with positive V, p: Label, V, p`, 'err'); return; }

  const legCount = closeLoop ? verts.length : verts.length - 1;
  let Wnet = 0, dEnet = 0, Qin = 0, Qout = 0, dSnet_nR = 0;
  let rows = '';
  for (let i = 0; i < legCount; i++) {
    const a = verts[i], b = verts[(i + 1) % verts.length];
    const W = 0.5 * (a.p + b.p) * (b.V - a.V);
    const dE = 0.5 * d * (b.p * b.V - a.p * a.V); // since nRT = pV => ΔE = (d/2) Δ(pV)
    const Q = dE + W;
    // Ideal gas system entropy change: ΔS/(nR) = (d/2)ln(p2/p1) + ((d+2)/2)ln(V2/V1)
    const dS_nR = 0.5 * d * Math.log(b.p / a.p) + 0.5 * (d + 2) * Math.log(b.V / a.V);
    Wnet += W; dEnet += dE; dSnet_nR += dS_nR;
    if (Q > 0) Qin += Q; else Qout += Q;
    const wTxt = Math.abs(W) < 1e-12 ? 'W=0' : W > 0 ? 'W>0' : 'W<0';
    const qTxt = Math.abs(Q) < 1e-12 ? 'Q=0' : Q > 0 ? 'Q>0' : 'Q<0';
    const sTxt = Math.abs(dS_nR) < 1e-12 ? 'ΔS=0' : dS_nR > 0 ? 'ΔS>0' : 'ΔS<0';
    const dSdisp = hasN ? `${fmt(nOpt * PHYS.R * dS_nR, 4)} J/K` : `${fmt(dS_nR, 4)} nR`;
    rows += `<tr class="mono"><td><strong>${a.lbl}→${b.lbl}</strong></td><td>${fmt(W, 4)}</td><td>${fmt(dE, 4)}</td><td>${fmt(Q, 4)}</td><td>${dSdisp}</td><td style="font-family:inherit;font-size:11.5px;font-weight:600">${wTxt} • ${qTxt} • ${sTxt}</td></tr>`;
  }
  const eff = Qin > 0 ? (Wnet / Qin) * 100 : 0;
  const dSnetDisp = hasN ? `${fmt(nOpt * PHYS.R * dSnet_nR, 4)} J/K` : `${fmt(dSnet_nR, 4)} nR`;
  const summary = closeLoop ? [
    ['Net Work W_net = Q_net', `${fmt(Wnet, 5)} J (${Wnet > 0 ? 'CW = Engine' : 'CCW = Fridge'})`, true],
    ['Heat Absorbed Q_in', `${fmt(Qin, 5)} J`],
    ['Cycle Efficiency / Type', Wnet >= 0 ? `e = ${fmt(eff, 4)}%` : `CCW Fridge (K_R = ${fmt(Math.abs(Qin / Wnet), 3)})`, true],
    ['Net Cycle ΔE & ΔS_sys', `ΔE = ${fmt(dEnet, 3)} J | ΔS_sys = ${dSnetDisp} (0 = state fn!)`]
  ] : [
    ['Open Path Total Work W', `${fmt(Wnet, 5)} J`, true],
    ['Total ΔE / Total Q', `ΔE = ${fmt(dEnet, 5)} J | Q = ${fmt(Qin + Qout, 5)} J`],
    ['Net System Entropy ΔS_sys', `${dSnetDisp} (${Math.abs(dSnet_nR) < 1e-12 ? '0' : dSnet_nR > 0 ? 'INCREASES > 0' : 'DECREASES < 0'})`, true]
  ];
  let html = resGrid(summary);
  html += `<div class="tbl-wrap" style="margin-top:8px"><table class="data-tbl"><thead><tr><th>Leg</th><th>W (J)</th><th>ΔE (J)</th><th>Q (J)</th><th>ΔS_sys</th><th>Signs (2024 Q14 &amp; 2025 Q15!)</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  setOut('cycOut', html, 'ok');

  const plotPts = (closeLoop ? [...verts, verts[0]] : verts).map(v => [v.V, v.p]);
  const labels = verts.map(v => [v.V, v.p, v.lbl]);
  drawPlot('cycCanvas', [{ name: closeLoop ? 'pV Cycle' : 'Open pV Path', pts: plotPts, arrows: true, labels }], { xlabel: 'Volume V (m³)', ylabel: 'Pressure p (Pa)' });
}
function presetQ14() {
  $('cycClose').value = '1'; $('cycN').value = '';
  $('cycPts').value = 'A, 2, 4\nB, 6, 5\nC, 6, 3\nD, 2, 2';
  calcPvCycle();
}
function preset2025Q15() {
  $('cycClose').value = '1'; $('cycN').value = '';
  $('cycPts').value = 'A, 1, 1\nB, 3, 1\nC, 3, 3\nD, 1, 3';
  calcPvCycle();
}

function calcEngines() {
  const TcR = num('engTc'), ThR = num('engTh');
  const Tc = isNum(TcR) ? ($('engTcu').value === 'C' ? TcR + 273.15 : TcR) : NaN;
  const Th = isNum(ThR) ? ($('engThu').value === 'C' ? ThR + 273.15 : ThR) : NaN;
  let Qh = num('engQh'), Qc = num('engQc'), W = num('engW');
  const kpIn = num('engKp');
  const items = [];

  if (isNum(kpIn)) {
    items.push(['If Heat Pump K_P = ' + kpIn, `Fridge K_R = K_P − 1 = ${fmt(kpIn - 1, 4)}`, true]);
    items.push(['If Fridge K_R = ' + kpIn, `Heat Pump K_P = K_R + 1 = ${fmt(kpIn + 1, 4)}`]);
  }
  if (isNum(Tc) && isNum(Th) && Th > Tc && Tc > 0) {
    const eC = 1 - Tc / Th;
    const krC = Tc / (Th - Tc);
    const kpC = Th / (Th - Tc);
    items.push(['Carnot Engine e_carnot', `${fmt(eC * 100, 4)}% (${fmt(eC, 4)})`]);
    items.push(['Carnot Fridge K_R,carnot', fmt(krC, 4)]);
    items.push(['Carnot Heat Pump K_P,carnot', fmt(kpC, 4)]);

    if (isNum(Qc) && isNum(W) && !isNum(Qh)) Qh = Qc + W;
    if (isNum(Qh) && isNum(W) && !isNum(Qc)) Qc = Qh - W;
    if (isNum(Qh) && isNum(Qc) && !isNum(W)) W = Qh - Qc;
    if (isNum(Qh) && isNum(Qc) && isNum(W) && W > 0) {
      const krReal = Qc / W, kpReal = Qh / W, eReal = W / Qh;
      items.push(['Actual Fridge K_R = Q_C/W', `${fmt(krReal, 4)} (${fmt(krReal / krC * 100, 3)}% of Carnot!)`, true]);
      items.push(['Actual Heat Pump K_P = Q_H/W', `${fmt(kpReal, 4)} (${fmt(kpReal / kpC * 100, 3)}% of Carnot)`]);
      items.push(['If Engine: e = W/Q_H', `${fmt(eReal * 100, 3)}% (${fmt(eReal / eC * 100, 3)}% of Carnot)`]);
    }
  }
  if (!items.length) { setOut('engOut', 'Enter valid temperatures (T_h > T_c) or COP value.', 'err'); return; }
  setOut('engOut', resGrid(items), 'ok');
}
function presetQ13() {
  $('engTc').value = '-18'; $('engTcu').value = 'C';
  $('engTh').value = '23'; $('engThu').value = 'C';
  $('engQh').value = ''; $('engQc').value = '192'; $('engW').value = '60'; $('engKp').value = '';
  calcEngines();
}
function presetQ17() {
  $('engKp').value = '4.3';
  calcEngines();
}

function calcCascaded() {
  const Qh = num('casQh'), Qc = num('casQc'), Qc2 = num('casQc2');
  const W1 = Qh - Qc, W2 = Qc - Qc2, Wtot = W1 + W2, e = Wtot / Qh;
  setOut('casOut', resGrid([
    ['Stage 1 Work W₁ = Q_h − Q_c', `${fmt(W1)} J (e₁ = ${fmt(W1 / Qh * 100, 3)}%)`],
    ['Stage 2 Work W₂ = Q_c − Q_c2', `${fmt(W2)} J (e₂ = ${fmt(W2 / Qc * 100, 3)}%)`],
    ['Combined Efficiency e = (Q_h−Q_c2)/Q_h', `${fmt(e, 5)} = ${fmt(e * 100, 3)}%`, true]
  ]), 'ok');
}

function calcEntropy() {
  const mode = $('entMode').value, a = num('entA'), b = num('entB'), T1 = num('entT1'), T2 = num('entT2'), V1 = num('entV1'), V2 = num('entV2'), rev = $('entRev').value;
  let dS_sys = 0;
  if (mode === 'gas') {
    const CV = 0.5 * b * PHYS.R;
    dS_sys = a * CV * Math.log(T2 / T1) + a * PHYS.R * Math.log(V2 / V1);
  } else if (mode === 'iso') {
    dS_sys = a / T1;
  } else {
    dS_sys = a * b * Math.log(T2 / T1);
  }
  const sysTrend = Math.abs(dS_sys) < 1e-12 ? 'Constant (0)' : dS_sys > 0 ? 'INCREASES (> 0)' : 'DECREASES (< 0)';
  const univTxt = rev === 'rev' ? '0 (CONSTANT — reversible process in eq. with reservoir!)' : '> 0 (INCREASES — irreversible process!)';
  setOut('entOut', resGrid([
    ['ΔS_system', `${fmt(dS_sys, 5)} J/K → ${sysTrend}`, true],
    ['ΔS_surroundings (if rev)', `${fmt(-dS_sys, 5)} J/K`],
    ['ΔS_universe (2nd Law)', univTxt, true]
  ]), 'ok');
}

// ---------- MODULE 09: GRAVITATION & ORBITS ----------
function applyGravPreset() {
  const b = $('grBody').value;
  const map = { earth: [5.9722e24, 6.371e6], sun: [1.9885e30, 6.957e8], moon: [7.342e22, 1.7374e6], mars: [6.417e23, 3.3895e6], jupiter: [1.898e27, 6.9911e7] };
  $('grM').value = map[b][0]; $('grR').value = map[b][1];
  calcGrav();
}
function calcGrav() {
  const M = num('grM'), R = num('grR'), m = num('grSatM'), h = num('grH') || 0;
  const r = R + h;
  const gSurf = PHYS.G * M / (R * R);
  const gAlt = PHYS.G * M / (r * r);
  const Fg = m * gAlt;
  const vEsc = Math.sqrt(2 * PHYS.G * M / R);
  const vOrb = Math.sqrt(PHYS.G * M / r);
  const T = 2 * Math.PI * Math.pow(r, 1.5) / Math.sqrt(PHYS.G * M);
  const U = -PHYS.G * M * m / r, K = 0.5 * m * vOrb * vOrb, Etot = K + U;
  const Rs = 2 * PHYS.G * M / (PHYS.c * PHYS.c);
  setOut('grOut', resGrid([
    ['Surface g / Orbit g(r)', `${fmt(gSurf, 4)} / ${fmt(gAlt, 4)} m/s²`],
    ['Escape Speed v_esc (from R)', `${fmt(vEsc, 5)} m/s (${fmt(vEsc / 1e3, 4)} km/s)`, true],
    ['Circular Orbit Speed v_orb', `${fmt(vOrb, 5)} m/s (${fmt(vOrb / 1e3, 4)} km/s)`, true],
    ['Orbital Period T', `${fmt(T, 5)} s (${fmt(T / 60, 4)} min = ${fmt(T / 3600, 4)} h)`, true],
    ['Gravity Force F_G', `${fmt(Fg, 4)} N`],
    ['K / U / E_tot', `${fmt(K, 3)} / ${fmt(U, 3)} / ${fmt(Etot, 3)} J`],
    ['Schwarzschild Radius R_S', `${fmt(Rs, 4)} m`]
  ]), 'ok');
}

function calcElliptical() {
  const M = num('grM'), rp = num('ellRp'), ra = num('ellRa'), Ttarget = num('ellT');
  const a = 0.5 * (rp + ra);
  const cFoc = 0.5 * (ra - rp);
  const ecc = cFoc / a;
  const vp = Math.sqrt(PHYS.G * M * (2 / rp - 1 / a));
  const va = Math.sqrt(PHYS.G * M * (2 / ra - 1 / a));
  const Tell = 2 * Math.PI * Math.pow(a, 1.5) / Math.sqrt(PHYS.G * M);
  const rFromT = isNum(Ttarget) ? Math.cbrt(PHYS.G * M * Ttarget * Ttarget / (4 * Math.PI * Math.PI)) : NaN;
  setOut('ellOut', resGrid([
    ['Semi-major a / Eccentricity e', `${fmt(a, 4)} m | e = ${fmt(ecc, 4)}`],
    ['Perigee Speed v_p (FASTEST!)', `${fmt(vp, 5)} m/s`, true],
    ['Apogee Speed v_a (SLOWEST)', `${fmt(va, 5)} m/s`],
    ['Speed Ratio v_p / v_a = r_a / r_p', `${fmt(vp / va, 4)}`],
    ['Elliptical Period T', `${fmt(Tell / 3600, 4)} h (${fmt(Tell, 4)} s)`],
    ['Radius for Target T (Kepler 3)', isNum(rFromT) ? `${fmt(rFromT, 5)} m (alt ${fmt((rFromT - num('grR')) / 1e3, 4)} km)` : '—', true]
  ]), 'ok');

  const b = a * Math.sqrt(1 - ecc * ecc);
  const pts = [];
  for (let i = 0; i <= 100; i++) {
    const th = 2 * Math.PI * i / 100;
    pts.push([a * Math.cos(th), b * Math.sin(th)]);
  }
  drawPlot('ellCanvas', [{
    name: 'Elliptical Orbit', pts,
    labels: [[cFoc, 0, 'Occupied Focus (Fastest nearby!)'], [a, 0, 'Perigee'], [-a, 0, 'Apogee']]
  }], { xlabel: 'x (m)', ylabel: 'y (m)' });
}

// ---------- MODULE 10: ELECTROSTATICS & CIRCUITS ----------
function calcCharges() {
  const lines = $('chgList').value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const qs = [];
  for (const l of lines) {
    const p = l.split(/[,\s]+/).map(Number);
    if (p.length >= 4 && p.every(isNum)) qs.push({ q: p[0], x: p[1], y: p[2], z: p[3] });
  }
  const P = $('chgP').value.split(/[,\s]+/).map(Number);
  const q0 = num('chgQ0') || 0;
  if (!qs.length || P.length < 3) { setOut('chgOut', 'Enter source charges and field point P(x,y,z).', 'err'); return; }
  let Ex = 0, Ey = 0, Ez = 0, V = 0;
  for (const c of qs) {
    const dx = P[0] - c.x, dy = P[1] - c.y, dz = P[2] - c.z;
    const r = Math.hypot(dx, dy, dz);
    if (r === 0) continue;
    const f = PHYS.kC * c.q / (r * r * r);
    Ex += f * dx; Ey += f * dy; Ez += f * dz;
    V += PHYS.kC * c.q / r;
  }
  let Usys = 0;
  for (let i = 0; i < qs.length; i++) {
    for (let j = i + 1; j < qs.length; j++) {
      const r = Math.hypot(qs[i].x - qs[j].x, qs[i].y - qs[j].y, qs[i].z - qs[j].z);
      if (r > 0) Usys += PHYS.kC * qs[i].q * qs[j].q / r;
    }
  }
  const Emag = Math.hypot(Ex, Ey, Ez);
  setOut('chgOut', resGrid([
    ['E(P) Vector', `(${fmt(Ex, 4)}, ${fmt(Ey, 4)}, ${fmt(Ez, 4)}) N/C`, true],
    ['Magnitude |E(P)|', `${fmt(Emag, 5)} N/C (V/m)`, true],
    ['Electric Potential V(P)', `${fmt(V, 5)} V`, true],
    ['Force on q₀ at P: |q₀E|', `${fmt(Math.abs(q0) * Emag, 4)} N`],
    ['System Assembly Work W_sys', `${fmt(Usys, 5)} J`]
  ]), 'ok');
}

function calcFieldDist() {
  const lam = num('edLam'), z = num('edZ'), sig = num('edSig'), dV = num('edDV'), part = $('edPart').value;
  const Eline = lam / (2 * Math.PI * PHYS.eps0 * z);
  const Eplane = sig / (2 * PHYS.eps0);
  const Eplates = sig / PHYS.eps0;
  const pmap = { proton: [PHYS.e, PHYS.mp], electron: [PHYS.e, PHYS.me], alpha: [2 * PHYS.e, 6.644657e-27] };
  const [q, m] = pmap[part];
  const v = Math.sqrt(2 * q * Math.abs(dV) / m);
  setOut('edOut', resGrid([
    ['Infinite Line E = λ/(2πε₀z)', `${fmt(Eline, 5)} V/m`],
    ['Single Plane E = σ/(2ε₀)', `${fmt(Eplane, 5)} V/m`],
    ['Parallel Plates (±σ): E = σ/ε₀', `${fmt(Eplates, 5)} V/m`, true],
    [`Speed after ΔV=${dV} V (${part})`, `${fmt(v, 5)} m/s (${fmt(v / PHYS.c * 100, 3)}% c)`, true]
  ]), 'ok');
}

function calcEFieldFall() {
  const m = num('efM') * 1e-3; // g -> kg
  const q = num('efQ') * 1e-3; // mC -> C (signed)
  const h = num('efH') * 1e-2; // cm -> m
  const t = num('efT');
  const v0 = num('efV0') || 0;
  if (![m, q, h, t].every(isNum) || m <= 0 || t <= 0 || q === 0) {
    setOut('efOut', 'Enter positive m, t, h and non-zero signed charge q.', 'err');
    return;
  }
  const g = PHYS.g;
  const a = 2 * (h - v0 * t) / (t * t); // downward +
  const v = v0 + a * t;
  // Downward +: m*g + q*E_down = m*a => E_down = m*(a - g)/q
  const Fe_down = m * (a - g);
  const E_down = Fe_down / q;
  const Emag = Math.abs(E_down);
  const dirF = Math.abs(Fe_down) < 1e-12 ? 'ZERO' : (Fe_down < 0 ? 'UPWARDS ↑ (opposes gravity)' : 'DOWNWARDS ↓ (aids gravity)');
  const dirE = Math.abs(E_down) < 1e-12 ? 'ZERO (free fall a = g)' : (E_down < 0 ? 'UPWARDS ↑' : 'DOWNWARDS ↓');
  setOut('efOut', resGrid([
    ['Downward Acceleration a', `${fmt(a, 5)} m/s² (vs g = ${g} m/s²)`, true],
    ['Impact Velocity v = v₀ + at', `${fmt(v, 5)} m/s`, true],
    ['Electric Force F_E = m(a−g)', `${fmt(Math.abs(Fe_down), 5)} N — ${dirF}`],
    ['E-Field Direction (q ' + (q > 0 ? '> 0' : '< 0') + ')', dirE, true],
    ['E-Field Magnitude |E| = m|g−a|/|q|', `${fmt(Emag, 5)} V/m = ${fmt(Emag / 1e3, 4)} kV/m`, true]
  ]), 'ok');
}
function preset2025Q16_18() {
  $('efM').value = '53'; $('efQ').value = '0.13'; $('efH').value = '20'; $('efT').value = '0.65'; $('efV0').value = '0';
  calcEFieldFall();
}

function calcResRatio() {
  const La = num('rrLa'), Da = num('rrDa'), Lb = num('rrLb'), Db = num('rrDb'), rRatio = num('rrRho') || 1;
  const ratio = rRatio * (La / Lb) * Math.pow(Db / Da, 2);
  setOut('rrOut', resGrid([
    ['Resistance Ratio R_A / R_B', `${fmt(ratio, 5)}  (inverse R_B/R_A = ${fmt(1 / ratio, 5)})`, true],
    ['Formula', '(ρ_A/ρ_B) · (L_A/L_B) · (d_B/d_A)²']
  ]), 'ok');
}
function presetQ19() {
  $('rrLa').value = '10'; $('rrDa').value = '1'; $('rrLb').value = '50'; $('rrDb').value = '2'; $('rrRho').value = '1';
  calcResRatio();
}

function calcWire() {
  const rho0 = num('wrRho'), L = num('wrL'), dmm = num('wrD'), alp = num('wrAlp'), dT = num('wrDT') || 0, I = num('wrI'), n = num('wrN');
  const A = Math.PI * Math.pow((dmm * 1e-3) / 2, 2);
  const rho = rho0 * (1 + alp * dT);
  const R = rho * L / A;
  const V = I * R, P = I * V;
  const vd = I / (n * PHYS.e * A);
  setOut('wrOut', resGrid([
    ['Resistance R(T)', `${fmt(R, 5)} Ω (ρ = ${fmt(rho, 4)} Ω·m)`, true],
    ['Voltage Drop V / Power P', `${fmt(V, 4)} V | ${fmt(P, 4)} W`],
    ['Drift Velocity v_d = I/(nqA)', `${fmt(vd, 4)} m/s (${fmt(vd * 1e3, 4)} mm/s)`, true]
  ]), 'ok');
}

function calcOhm() {
  let V = num('ohmV'), I = num('ohmI'), R = num('ohmR'), P = num('ohmP');
  const k = [V, I, R, P].filter(isNum).length;
  if (k < 2) { setOut('ohmOut', 'Enter any 2 of (V, I, R, P).', 'err'); return; }
  if (isNum(V) && isNum(R)) { I = V / R; P = V * I; }
  else if (isNum(V) && isNum(I)) { R = V / I; P = V * I; }
  else if (isNum(I) && isNum(R)) { V = I * R; P = I * I * R; }
  else if (isNum(P) && isNum(V)) { I = P / V; R = V / I; }
  else if (isNum(P) && isNum(I)) { V = P / I; R = V / I; }
  else if (isNum(P) && isNum(R)) { I = Math.sqrt(P / R); V = I * R; }
  setOut('ohmOut', resGrid([
    ['Voltage V', `${fmt(V, 5)} V`, true],
    ['Current I', `${fmt(I, 5)} A`, true],
    ['Resistance R', `${fmt(R, 5)} Ω`, true],
    ['Power P', `${fmt(P, 5)} W`, true]
  ]), 'ok');
}

function calcResNet() {
  const arr = $('resList').value.split(/[\s,;]+/).map(Number).filter(x => isNum(x) && x > 0);
  if (!arr.length) return;
  const Rs = arr.reduce((a, b) => a + b, 0);
  const Rp = 1 / arr.reduce((a, b) => a + 1 / b, 0);
  setOut('resNetOut', resGrid([
    ['Series R_eq = ΣRᵢ', `${fmt(Rs, 5)} Ω`, true],
    ['Parallel R_eq = (Σ1/Rᵢ)⁻¹', `${fmt(Rp, 5)} Ω`, true]
  ]), 'ok');
}

// ---------- MODULE 11: MAGNETISM, RHR, VELOCITY SELECTOR, BIOT-SAVART, LENZ & FARADAY ----------
function vecName(v) {
  const [x, y, z] = v;
  const m = Math.hypot(x, y, z);
  if (m < 1e-12) return 'ZERO (parallel vectors → no cross product!)';
  const dirs = [];
  if (Math.abs(x) > 1e-9) dirs.push(x > 0 ? '+x (Right →)' : '−x (Left ←)');
  if (Math.abs(y) > 1e-9) dirs.push(y > 0 ? '+y (Up ↑)' : '−y (Down ↓)');
  if (Math.abs(z) > 1e-9) dirs.push(z > 0 ? '+z (Out of screen ⊙)' : '−z (Into screen ⊗)');
  return dirs.join(' + ');
}

function calcRHR() {
  const mode = $('rhrMode').value, s = num('rhrS');
  const A = $('rhrA').value.split(',').map(Number);
  const B = $('rhrB').value.split(',').map(Number);
  const cx = A[1] * B[2] - A[2] * B[1];
  const cy = A[2] * B[0] - A[0] * B[2];
  const cz = A[0] * B[1] - A[1] * B[0];
  const mult = (mode === 'lorentz' || mode === 'wire') ? s : 1;
  const R = [mult * cx, mult * cy, mult * cz];
  const flipNote = (mode === 'lorentz' && s < 0) ? 'YES — negative charge (electron) REVERSED A × B!' : 'No sign flip (positive scalar).';
  setOut('rhrOut', resGrid([
    ['Raw Cross Product A × B', `${vecName([cx, cy, cz])}  (${cx}, ${cy}, ${cz})`],
    ['Sign Flip Applied?', flipNote],
    ['FINAL Force / Torque Direction', `${vecName(R)}  (${fmt(R[0], 3)}, ${fmt(R[1], 3)}, ${fmt(R[2], 3)})`, true]
  ]), 'ok');
}
function presetQ21() {
  $('rhrMode').value = 'lorentz'; $('rhrS').value = '-1';
  $('rhrA').value = '0,1,0'; $('rhrB').value = '0,0,1';
  calcRHR();
}
function presetQ25() {
  $('rhrMode').value = 'lorentz'; $('rhrS').value = '-1';
  $('rhrA').value = '0,1,0'; $('rhrB').value = '0,0,-1';
  calcRHR();
}

function applyVsPart() {
  const p = $('vsPart').value;
  if (p === 'proton') { $('vsQ').value = '1.602176634e-19'; $('vsM').value = '1.67e-27'; }
  else if (p === 'electron') { $('vsQ').value = '1.602176634e-19'; $('vsM').value = '9.1093837e-31'; }
}
function calcVelSelector() {
  const q = num('vsQ'), m = num('vsM'), dV = num('vsDV'), sig = num('vsSig'), Edir = num('vsE'), Bin = num('vsB');
  const v = Math.sqrt(2 * q * dV / m);
  const E = isNum(Edir) ? Edir : sig / PHYS.eps0;
  const Bsel = E / v;
  const Bcyc = isNum(Bin) ? Bin : Bsel;
  const r = m * v / (q * Bcyc);
  const T = 2 * Math.PI * m / (q * Bcyc);
  setOut('vsOut', resGrid([
    ['Speed from ΔV: v = √(2qΔV/m)', `${fmt(v, 5)} m/s`, true],
    ['Electric Field E (between ±σ plates)', `${fmt(E, 5)} V/m`],
    ['Required B = E / v (Straight Line!)', `${fmt(Bsel, 5)} T`, true],
    ['Cyclotron Radius r = mv/(qB)', `${fmt(r, 4)} m`],
    ['Cyclotron Period T = 2πm/(qB)', `${fmt(T, 4)} s (f = ${fmt(1 / T, 4)} Hz)`]
  ]), 'ok');
}
function presetQ23() {
  $('vsPart').value = 'proton'; $('vsQ').value = '1.602176634e-19'; $('vsM').value = '1.67e-27';
  $('vsDV').value = '200'; $('vsSig').value = '1.00e-6'; $('vsE').value = ''; $('vsB').value = '';
  calcVelSelector();
}

function calcBField() {
  const t = $('bfType').value, I1 = num('bfI1'), I2 = num('bfI2'), R = num('bfR'), y = num('bfY'), N = num('bfN') || 1, chi = num('bfChi') || 0;
  const mu = (1 + chi) * PHYS.mu0;
  if (t === 'wire') {
    const B = mu * I1 / (2 * Math.PI * R);
    setOut('bfOut', resGrid([['B (Straight Wire)', `${fmt(B, 5)} T`, true]]), 'ok');
  } else if (t === 'parallel') {
    const Fpl = PHYS.mu0 * I1 * I2 / (2 * Math.PI * R);
    setOut('bfOut', resGrid([
      ['Force per Length F/l', `${fmt(Fpl, 5)} N/m`, true],
      ['Direction', 'Same current direction → ATTRACT; Opposite → REPEL']
    ]), 'ok');
  } else if (t === 'loop') {
    const B = mu * N * I1 * R * R / (2 * Math.pow(R * R + y * y, 1.5));
    const B0 = mu * N * I1 / (2 * R);
    setOut('bfOut', resGrid([
      [`B on axis at y=${y} m`, `${fmt(B, 5)} T`, true],
      ['B at center (y = 0)', `${fmt(B0, 5)} T`]
    ]), 'ok');
  } else if (t === 'solenoid') {
    const B = mu * (N / y) * I1;
    const mat = chi > 10 ? 'Ferromagnetic' : chi > 0 ? 'Paramagnetic' : chi < 0 ? 'Diamagnetic' : 'Vacuum / Air';
    setOut('bfOut', resGrid([
      ['Solenoid B = (1+χ)μ₀(N/L)I', `${fmt(B, 5)} T`, true],
      ['Material Type', `${mat} (μ_r = ${fmt(1 + chi, 4)})`]
    ]), 'ok');
  } else if (t === 'toroid') {
    const B = mu * N * I1 / (2 * Math.PI * R);
    setOut('bfOut', resGrid([['Toroid B = μNI/(2πr)', `${fmt(B, 5)} T`, true]]), 'ok');
  } else if (t === 'concentric') {
    // Rep p.42-43: outer radius b=y, inner radius a=R, currents I1, I2
    const Bout = PHYS.mu0 * I1 / (2 * y);
    const muIn = Math.PI * R * R * I2;
    const W = 2 * muIn * Bout;
    setOut('bfOut', resGrid([
      ['Outer Loop B at center', `${fmt(Bout, 5)} T`],
      ['Inner Dipole μ = πa²I₂', `${fmt(muIn, 5)} A·m²`],
      ['Work to Flip 180°: W = 2μB', `${fmt(W, 5)} J (${fmt(W * 1e9, 4)} nJ)`, true]
    ]), 'ok');
  }
}
function presetRep42() {
  $('bfType').value = 'concentric'; $('bfI1').value = '2'; $('bfI2').value = '5'; $('bfR').value = '0.01'; $('bfY').value = '2';
  calcBField();
}

function calcLenz() {
  const bDir = $('lenzB').value, chg = $('lenzChg').value;
  if (chg === 'zero') {
    setOut('lenzOut', resGrid([
      ['Induced EMF & Current', 'ZERO (I = 0) — because dB/dt = 0!', true],
      ['Why', 'Even if B is at its maximum, an extremum has slope dB/dt = 0 → no flux change → ε = 0.']
    ]), 'ok');
    return;
  }
  // Convention: +z = out of screen (⊙). If dB/dt > 0, change points OUT (+z) -> induced B opposes -> INTO (-z) -> CLOCKWISE!
  // If dB/dt < 0, change points IN (-z) -> induced B opposes -> OUT (+z) -> ANTI-CLOCKWISE!
  const bInd = chg === 'pos' ? 'INTO screen (⊗, −z)' : 'OUT of screen (⊙, +z)';
  const curDir = chg === 'pos' ? 'CLOCKWISE (↻)' : 'ANTI-CLOCKWISE / CCW (↺)';
  setOut('lenzOut', resGrid([
    ['Induced B_ind (opposes dB/dt!)', bInd],
    ['Induced Current Direction', curDir, true],
    ['Key Insight (Q26!)', 'Lenz depends ONLY on the sign of dB/dt, NOT on the sign of B itself! (Even at B = 0, if dB/dt ≠ 0, current is NON-ZERO!)']
  ]), 'ok');
}

function calcFaraday() {
  const mode = $('farMode').value, B = num('farB'), L = num('farL'), V = num('farV'), R = num('farR'), ex = num('farExtra') || 0;
  if (mode === 'lin') {
    // B(t) = B0 * (c + omega * t), square loop side a = L, dB/dt = B0 * omega (V), N = ex || 1
    const N = ex > 0 ? ex : 1;
    const A = L * L;
    const dBdt = B * V;
    const emf = Math.abs(N * A * dBdt);
    const I = emf / R;
    const P = emf * I;
    setOut('farOut', resGrid([
      ['Flux Rate |dΦ/dt| = a²·B₀ω', `${fmt(A * Math.abs(dBdt), 5)} Wb/s (Area a² = ${fmt(A, 4)} m²)`],
      ['Induced EMF |ε| = N·a²·B₀ω', `${fmt(emf, 5)} V (${fmt(emf * 1e3, 4)} mV)`, true],
      ['Induced Current I = ε / R', `${fmt(I, 5)} A (${fmt(I * 1e3, 4)} mA)`, true],
      ['Power P = εI & Scaling (Q23!)', `${fmt(P * 1e3, 4)} mW • 2a → 4ε & 4I | 2R → same ε, ½I`]
    ]), 'ok');
  } else if (mode === 'rail') {
    const emf = B * L * V, I = emf / R, Fm = B * I * L, P = emf * I;
    setOut('farOut', resGrid([
      ['Motional EMF ε = Blv', `${fmt(emf, 5)} V`, true],
      ['Induced Current I = ε/R', `${fmt(I, 5)} A`, true],
      ['Braking Force F_m = B²l²v/R', `${fmt(Fm, 5)} N`],
      ['Dissipated Power P = I²R', `${fmt(P, 5)} W`]
    ]), 'ok');
  } else if (mode === 'rod') {
    const emf = 0.5 * B * L * L * V, I = emf / R, tau = 0.5 * I * B * L * L, P = emf * I;
    setOut('farOut', resGrid([
      ['Rotating Rod EMF ε = ½Br²ω', `${fmt(emf, 5)} V`, true],
      ['Current I = Br²ω/(2R)', `${fmt(I, 5)} A`, true],
      ['Magnetic Torque τ = ½IBr²', `${fmt(tau, 5)} N·m`],
      ['Power P = B²r⁴ω²/(4R)', `${fmt(P, 5)} W`]
    ]), 'ok');
  } else if (mode === 'exp') {
    // B(t) = B0 * exp(-alpha * t), circular coil radius r=L, alpha=V, R=R, t=ex
    const A = Math.PI * L * L;
    const Bt = B * Math.exp(-V * ex);
    const emf = Math.abs(A * B * V * Math.exp(-V * ex));
    const I = emf / R;
    const Eind = emf / (2 * Math.PI * L);
    setOut('farOut', resGrid([
      [`B(t=${ex}s)`, `${fmt(Bt, 4)} T`],
      ['Induced EMF |ε| = α·πr²B(t)', `${fmt(emf, 5)} V`, true],
      ['Current I = ε/R', `${fmt(I, 5)} A`],
      ['Induced E-field = ε/(2πr)', `${fmt(Eind, 5)} V/m`, true]
    ]), 'ok');
  } else if (mode === 'ac') {
    const N = ex || 1, emfMax = N * B * L * V, Imax = emfMax / R;
    setOut('farOut', resGrid([
      ['Peak AC EMF ε_max = NBAω', `${fmt(emfMax, 5)} V`, true],
      ['RMS EMF ε_rms = ε_max/√2', `${fmt(emfMax / Math.SQRT2, 5)} V`],
      ['Peak Current I_max', `${fmt(Imax, 5)} A`]
    ]), 'ok');
  } else if (mode === 'hall') {
    // V_H = I*B*l / (n*e*A), where B=B, width l=L, I=V, n=R, A=ex
    const A = ex || 2e-5;
    const VH = (V * B * L) / (R * PHYS.e * A);
    const vd = V / (R * PHYS.e * A);
    setOut('farOut', resGrid([
      ['Hall Voltage V_H = IBl/(neA)', `${fmt(VH, 5)} V (${fmt(VH * 1e6, 4)} µV)`, true],
      ['Drift Velocity v_d', `${fmt(vd, 4)} m/s`]
    ]), 'ok');
  }
}
function preset2025Q24() {
  $('farMode').value = 'lin'; $('farB').value = '0.21'; $('farL').value = '0.10';
  $('farV').value = '6.0'; $('farR').value = '0.035'; $('farExtra').value = '1';
  calcFaraday();
}

function calcFourWires() {
  const I1 = num('sqW1'), I2 = num('sqW2'), I3 = num('sqW3');
  if (![I1, I2, I3].every(isNum)) { setOut('sqWOut', 'Enter signed currents for Wires #1, #2, and #3.', 'err'); return; }
  // +z = OUT of screen (⊙), -z = INTO screen (⊗) at square center:
  // Left wire (#1, +Up) -> INTO (-I1); Right wire (#2, +Up) -> OUT (+I2); Top wire (#3, +Right) -> INTO (-I3); Bottom wire (#4, +Right) -> OUT (+I4)
  const b1 = -I1, b2 = +I2, b3 = -I3;
  const sum123 = b1 + b2 + b3;
  const I4 = -sum123; // + means Right, - means Left
  const zLbl = x => Math.abs(x) < 1e-12 ? '0' : `${fmt(Math.abs(x), 4)} A ${x > 0 ? '⊙ OUT' : '⊗ INTO'}`;
  const dir4 = Math.abs(I4) < 1e-12 ? '0 A (already cancelled!)' : `${fmt(Math.abs(I4), 4)} A directed ${I4 > 0 ? 'RIGHT (→)' : 'LEFT (←)'}`;
  setOut('sqWOut', resGrid([
    ['Wire #1 (Left) / #2 (Right) / #3 (Top)', `${zLbl(b1)} | ${zLbl(b2)} | ${zLbl(b3)}`],
    ['Net B from Wires #1–#3 (∝ ΣI_z)', zLbl(sum123)],
    ['Required Wire #4 (Bottom) for B=0', dir4, true]
  ]), 'ok');
}
function preset2025Q20() {
  $('sqW1').value = '7'; $('sqW2').value = '13'; $('sqW3').value = '5';
  calcFourWires();
}

function calcLoopWire() {
  const I = num('lwI'), i = num('lwLoopI'), a = num('lwA'), h = num('lwH');
  if (![I, i, a, h].every(isNum) || a <= 0 || h <= 0) { setOut('lwOut', 'Enter positive a and h.', 'err'); return; }
  const Fnear = (PHYS.mu0 * I * i * a) / (2 * Math.PI * h);
  const Ffar = (PHYS.mu0 * I * i * a) / (2 * Math.PI * (h + a));
  const Fnet = Fnear - Ffar;
  setOut('lwOut', resGrid([
    ['Near-Side Force F_near', `${fmt(Fnear, 5)} N (${fmt(Fnear * 1e6, 4)} µN)`],
    ['Far-Side Force F_far', `${fmt(Ffar, 5)} N (${fmt(Ffar * 1e6, 4)} µN)`],
    ['Net Force F_net = F_near − F_far', `${fmt(Fnet, 5)} N (${fmt(Fnet * 1e6, 4)} µN)`, true],
    ['Direction Rule', 'Near side parallel to wire I → ATTRACTED; antiparallel → REPELLED (side legs cancel!)']
  ]), 'ok');
}

// ---------- MODULE 12: ALL 26 DEC 2024 EXAM SOLUTIONS ----------
const EXAM_QS = [
  { q: 1, cat: 'mech', title: 'Car braking a(t) triangle graph → initial velocity v(0)', ans: 'H) v = 9 m/s',
    steps: 'Signed area under a(t) from t=2 to t=8 is a triangle of base 6 s and height −3.0 m/s²: Δv = ½ × 6 × (−3.0) = −9 m/s. Since v(8) = 0, v(8) − v(0) = −9 ⇒ v(0) = +9 m/s.',
    trap: 'Do NOT pick −9 m/s! Deceleration to rest means Δv is negative, so initial velocity was POSITIVE.',
    load: () => { switchMod('mod-kinematics'); presetQ1(); } },
  { q: 2, cat: 'mech', title: 'Uncertainty on average velocity of two objects sharing distance L = 10.00 ± 0.10 m', ans: 'F) δv̄ = 0.035 (m/s)',
    steps: 'Both velocities use the SAME measured length L: v̄ = ½(L/t₁ + L/t₂) = L · ½(1/2 + 1/5) = 0.35·L. Because L is shared, the uncertainties in v₁ and v₂ are DEPENDENT! δv̄ = |∂v̄/∂L|·δL = 0.35 × 0.10 = 0.035.',
    trap: 'Treating v₁ and v₂ as independent gives √(0.025² + 0.01²) = 0.027 (distractor D) — classic DTU trap!',
    load: () => { switchMod('mod-uncertainty'); presetErrQ2(); } },
  { q: 3, cat: 'mech', title: 'Natural time and length scales from speed v and gravity g', ans: 'D) v/g (time) AND H) v²/g (length)',
    steps: '[v] = L·T⁻¹ and [g] = L·T⁻². Dividing: [v/g] = (L·T⁻¹)/(L·T⁻²) = T (natural time scale). Squaring v: [v²/g] = (L²·T⁻²)/(L·T⁻²) = L (natural length scale).',
    trap: 'Multiple correct answers! Select BOTH D and H.',
    load: () => { switchMod('mod-uncertainty'); $('dimExpr').value = 'v^2/g'; calcDimCheck(); } },
  { q: 4, cat: 'mech', title: 'Oscillation period of 1.00 m ruler oscillating with 45.0° amplitude (g = 9.82)', ans: 'G) T = 1.70 s',
    steps: 'Solve dθ/dt = ω, dω/dt = −(3g/2l)sinθ numerically (RK4) with θ(0) = 45° = π/4 rad, ω(0) = 0 → exact period T = 1.7026 s ≈ 1.70 s.',
    trap: 'Small-angle approximation T₀ = 2π√(2l/(3g)) = 1.637 s gives distractor E (1.64 s)! Always integrate numerically for large angles (≥ 15°)!',
    load: () => { switchMod('mod-ode'); presetOdeQ4(); } },
  { q: 5, cat: 'mech', title: 'Acceleration graph of block m₁ on rough table pulled by hanging m₂ (reversing direction)', ans: 'D) Graph D',
    steps: 'Positive x is right; pulley pulls left (−x). Initially moving right (v>0): BOTH tension and friction pull left ⇒ large negative acceleration a₁ = −(m₂g + μ_k m₁g)/(m₁+m₂). After stopping and moving left (v<0): friction flips to right (+x), opposing tension ⇒ smaller negative acceleration a₂ = −(m₂g − μ_k m₁g)/(m₁+m₂) < 0. Still negative, smaller magnitude → Graph D.',
    trap: 'Acceleration does NOT become positive when the block reverses — it starts from rest and accelerates LEFT (negative)!',
    load: () => { switchMod('mod-forces'); $('pulType').value = 'table'; calcPulley(); } },
  { q: 6, cat: 'mech', title: 'Elevator accelerating upward: tension difference T₂ − T₁ (2 people vs 1 person)', ans: 'G) T₂ − T₁ = m(a + g)',
    steps: 'Upward Newton 2nd law: T − M_tot·g = M_tot·a ⇒ T = M_tot(g + a). Thus T₂ = (M + 2m)(g + a) and T₁ = (M + m)(g + a) ⇒ T₂ − T₁ = m(a + g).',
    load: () => { switchMod('mod-forces'); $('pulType').value = 'elevator'; calcPulley(); } },
  { q: 7, cat: 'mech', title: 'Two people A and B pull opposite ends of a horizontal spring by Δx_A and Δx_B', ans: 'E) and F) — BOTH experience k(Δx_A + Δx_B)',
    steps: 'Total extension of the spring is Δx = Δx_A + Δx_B. By Hooke\'s law, spring tension is F = k(Δx_A + Δx_B). A massless spring pulls BOTH ends with the exact same force magnitude!',
    trap: 'Multiple correct options (E and F). Neither person feels just kΔx_A or kΔx_B alone.',
    load: () => { switchMod('mod-forces'); calcSpring(); } },
  { q: 8, cat: 'mech', title: 'Spaceship (7500 kg, 10 km/h) docks with stationary station (30000 kg)', ans: 'E) 2 km/h',
    steps: 'Completely inelastic collision (momentum conserved): v_f = m·v / (m + M) = 7500 × 10 / (7500 + 30000) = 75000 / 37500 = 2 km/h.',
    load: () => { switchMod('mod-energy'); presetColQ8(); } },
  { q: 9, cat: 'mech', title: 'Elliptical satellite orbit with velocity vectors — where is Earth located?', ans: 'D) Focus D',
    steps: 'By Kepler\'s 1st law, Earth is at a focus on the major axis (B or D). By Kepler\'s 2nd law (r×v = const), speed is largest at perigee (closest to Earth). The longest velocity arrows are on the right → Earth is at D.',
    load: () => { switchMod('mod-grav'); calcElliptical(); } },
  { q: 10, cat: 'mech', title: 'Compare angular momenta L_A, L_B, L_C, L_D of 4 particles about origin', ans: 'B, C, F, G, J, L  (L_C < L_A < L_B < L_D)',
    steps: 'L = m|r×v|. A=(-1,1), v=(0,v) ⇒ L_A = mv. B=(1,1), v=(2v,0) ⇒ L_B = 2mv. C=(-1,-1), v parallel to r ⇒ L_C = 0. D=(1,-1), v⊥r at r=√2 with speed 2v ⇒ L_D = 2√2·mv ≈ 2.83mv. Order: C (0) < A (1) < B (2) < D (2.83).',
    trap: '6 true pairwise inequalities! Check every pair systematically with the Comparator tool.',
    load: () => { switchMod('mod-rotation'); presetQ10(); } },
  { q: 11, cat: 'thermo', title: 'Heating curve T(t) starting from solid — when is substance pure liquid?', ans: 'C) CD',
    steps: 'AB = solid warming, BC = melting plateau (solid+liquid), CD = pure liquid warming, DE = boiling plateau (liquid+gas), EF = gas warming.',
    load: () => { switchMod('mod-thermo1'); calcWaterHeating(); } },
  { q: 12, cat: 'thermo', title: 'Ideal gas: n = 0.0200 mol, p = 1.35 atm, V = 3.20 L → find T', ans: 'A) 2633 K',
    steps: 'Convert to SI: p = 1.35 × 101325 = 136788.75 Pa, V = 3.20×10⁻³ m³. T = pV/(nR) = 437.724 / (0.0200 × 8.31446) = 2632.3 K ≈ 2633 K.',
    load: () => { switchMod('mod-thermo1'); presetQ12(); } },
  { q: 13, cat: 'thermo', title: 'Freezer (−18 °C to 23 °C) uses 60 W and cools at 192 W — % of Carnot?', ans: 'G) 51%',
    steps: 'Convert to K: T_C = 255.15 K, T_H = 296.15 K. Real K_R = 192/60 = 3.20. Carnot K_R,carnot = T_C/(T_H − T_C) = 255.15/41 = 6.223. Ratio = 3.20/6.223 = 51.4% ≈ 51%.',
    trap: 'Do NOT use °C in T_C! Using −18 instead of 255.15 K ruins the Carnot COP.',
    load: () => { switchMod('mod-thermo2'); presetQ13(); } },
  { q: 14, cat: 'thermo', title: 'pV-diagram cyclic process A→B→C→D→A — signs of W and Q on each leg', ans: 'A, D, F, G',
    steps: 'AB: V increases (2→6) ⇒ gas expands, performs work W_AB > 0 (A). BC: V const, p drops (5→3) ⇒ T drops, ΔE<0, W=0 ⇒ Q_BC < 0 releases heat (D). CD: V decreases (6→2) ⇒ work done ON gas, W_CD < 0 (F). DA: V const, p rises (2→4) ⇒ T rises, Q_DA > 0 heat added (G).',
    load: () => { switchMod('mod-thermo2'); presetQ14(); } },
  { q: 15, cat: 'thermo', title: 'Diatomic ideal gas (0.78 mol, 1.5×10³ Pa) cooled isobarically from 74°C to 0.85 m³ → Q?', ans: 'D) −3.4 kJ',
    steps: 'Diatomic: C_P = (7/2)R. T₁ = 74 + 273.15 = 347.15 K. T₂ = pV₂/(nR) = 1500×0.85/(0.78×8.3145) = 196.60 K. Q = n·C_P·(T₂ − T₁) = 0.78 × 3.5 × 8.3145 × (196.60 − 347.15) = −3417 J ≈ −3.4 kJ.',
    trap: 'Use C_P = 7/2 R (isobaric!), NOT C_V = 5/2 R, and keep the negative sign (cooling releases heat)!',
    load: () => { switchMod('mod-thermo2'); presetQ15(); } },
  { q: 16, cat: 'thermo', title: 'Combined two-stage heat engine: Q_h = 1000 J, Q_c = 500 J, Q_c2 = 300 J → e?', ans: 'D) e = 7/10',
    steps: 'Treat both engines as one combined system: total heat in = Q_h = 1000 J, final waste heat out = Q_c2 = 300 J. Total work = W₁ + W₂ = 500 + 200 = 700 J. e = 700/1000 = 7/10.',
    load: () => { switchMod('mod-thermo2'); calcCascaded(); } },
  { q: 17, cat: 'thermo', title: 'Heat pump with K_P = 4.3 used as a DIY refrigerator → K_R?', ans: 'E) K_R = 3.3',
    steps: 'Energy conservation gives |Q_H| = |Q_C| + |W| ⇒ K_P = |Q_H|/|W| = |Q_C|/|W| + 1 = K_R + 1. Thus K_R = K_P − 1 = 4.3 − 1 = 3.3.',
    load: () => { switchMod('mod-thermo2'); presetQ17(); } },
  { q: 18, cat: 'thermo', title: 'Ideal gas slowly (reversibly) compressed at constant T in contact with reservoir → ΔS?', ans: 'C) Gas entropy decreases AND E) Universe entropy is constant',
    steps: 'Isothermal compression (V₂ < V₁): ΔS_gas = nR·ln(V₂/V₁) < 0 (C). Because compression is SLOW (reversible) at the same T as the reservoir, ΔS_surr = −ΔS_gas ⇒ ΔS_universe = 0 (E).',
    trap: 'Multiple correct answers (C and E)! Reversible processes have ΔS_universe = 0, NOT > 0.',
    load: () => { switchMod('mod-thermo2'); calcEntropy(); } },
  { q: 19, cat: 'em', title: 'Resistance ratio R_A / R_B (same material: A is 10 km, d=1 cm; B is 50 km, d=2 cm)', ans: 'E) R_A / R_B = 4/5',
    steps: 'R = ρL / (πd²/4) ∝ L/d². Thus R_A/R_B = (L_A/L_B)·(d_B/d_A)² = (10/50)·(2/1)² = (1/5)×4 = 4/5.',
    load: () => { switchMod('mod-elec'); presetQ19(); } },
  { q: 20, cat: 'em', title: 'Charged block (+q) on string length l swings 90° in uniform E-field → tension T when parallel to E?', ans: 'C) T = 3qE',
    steps: 'Like a pendulum released horizontally in gravity g_eff = qE/m! Energy: ½mv² = qEl ⇒ mv²/l = 2qE. Radial Newton 2nd law when parallel to E: T − qE = mv²/l = 2qE ⇒ T = 3qE.',
    trap: 'Don\'t forget the static electric force qE pulling outward in addition to the centripetal term 2qE!',
    card: 'efield-uniform', load: () => { switchMod('mod-elec'); } },
  { q: 21, cat: 'em', title: 'Electron (−e) in CCW uniform circular motion around C — which fields can cause it?', ans: 'B) Fixed positive point charge in C  AND  F) Homogeneous B out of plane',
    steps: 'Centripetal force must point radially INWARD toward C. (1) Fixed +Q at C attracts −e inward (B). (2) At rightmost point, v is UP (+y), need F LEFT (−x). Since q = −e < 0, need v × B = +x ⇒ (+y) × (+z) = +x ⇒ B points OUT of plane (F).',
    trap: 'Multiple correct answers (B and F)! Watch the minus sign on the electron charge!',
    load: () => { switchMod('mod-mag'); presetQ21(); } },
  { q: 22, cat: 'em', title: 'Two coaxial solenoids with opposite current arrows I₁ and I₂ — total B at midpoint?', ans: 'E) Direction depends on the ratio between I₁ and I₂',
    steps: 'By right-hand rule, the two loops carry currents circulating in OPPOSITE directions around the x-axis, producing opposite axial B-fields (+x and −x) at the midpoint. Without knowing whether I₁ > I₂ or I₁ < I₂, the net direction depends on I₁/I₂.',
    card: 'mag-coils', load: () => { switchMod('mod-mag'); } },
  { q: 23, cat: 'em', title: 'Proton accelerated across 200 V enters velocity selector (±1.00×10⁻⁶ C/m² plates) → B?', ans: 'D) B = 0.577 T',
    steps: 'Speed: v = √(2e·200 / 1.67×10⁻²⁷) = 1.9590×10⁵ m/s. Field between TWO opposite plates: E = σ/ε₀ = 10⁻⁶ / 8.8542×10⁻¹² = 1.1294×10⁵ V/m. Straight-line condition qE = qvB ⇒ B = E/v = 0.5765 T ≈ 0.577 T.',
    trap: 'Using σ/(2ε₀) (single plate!) gives 0.288 T (distractor B)! Two opposite plates ADD to σ/ε₀!',
    load: () => { switchMod('mod-mag'); presetQ23(); } },
  { q: 24, cat: 'em', title: 'Mass m balanced via 3 pulleys by square current loop (side l) in B-field → current I?', ans: 'B) I = 2mg / (Bl)',
    steps: 'Hanging mass m sets string tension T = mg. The lower movable pulley holding the loop has TWO vertical string segments pulling UP (total upward force = 2T = 2mg). Magnetic force pulls bottom wire DOWN: F_mag = IlB. Equilibrium: IlB = 2mg ⇒ I = 2mg/(Bl).',
    trap: 'Count the two upward strings on the movable pulley! Missing the factor of 2 gives distractor A.',
    card: 'mag-wire-loop', load: () => { switchMod('mod-mag'); } },
  { q: 25, cat: 'em', title: 'Electron shoots UP (+y), curves RIGHT (+x) in inward spiral in time-varying B', ans: 'D) B is INTO the screen  AND  G) |B| is INCREASING with time',
    steps: 'At entry, v = +y, force curves electron RIGHT (+x). For q = −e < 0, need v × B = −x ⇒ (+y) × (−z) = −x ⇒ B points INTO screen (D). Cyclotron radius r = mv/(eB) shrinks with time ⇒ B must be INCREASING (G).',
    load: () => { switchMod('mod-mag'); presetQ25(); } },
  { q: 26, cat: 'em', title: 'Circular loop in B(t) (positive OUT of screen) — induced current at peak A, downward zero B, rising neg C', ans: 'C) Zero at A,  E) Anti-clockwise at B,  G) Clockwise at C',
    steps: 'At A (peak): dB/dt = 0 ⇒ I = 0 (C). At B (dB/dt < 0): outward B decreasing → induced B points OUT (⊙) → CCW (E). At C (dB/dt > 0): inward B decreasing → induced B points IN (⊗) → CW (G).',
    trap: 'At B, B(t)=0 momentarily, yet |dB/dt| is MAXIMUM so induced current is NOT zero!',
    load: () => { switchMod('mod-mag'); $('lenzChg').value = 'neg'; calcLenz(); } }
];

const EXAM_2025 = [
  { q: 1, cat: 'mech', title: 'Language selection (English / Danish exam version)', ans: 'Choice of language (no physics calculation)',
    steps: 'Administrative question selecting English or Danish exam text.',
    load: () => { switchMod('mod-overview'); } },
  { q: 2, cat: 'mech', title: 'Distance traveled with two constant accelerations after each other (a=1.00 for [0,1]s, a=0.500 for [1,2]s, v₀=0)', ans: 'E) 1.75 m',
    steps: 'Integrate a(t) ONCE to get v(t): v(1) = 0 + 1.00×1 = 1.00 m/s, v(2) = 1.00 + 0.500×1 = 1.50 m/s. Integrate v(t) AGAIN to get distance: Δx₁ = ½(0+1.00)(1) = 0.50 m, Δx₂ = ½(1.00+1.50)(1) = 1.25 m ⇒ Total x = 0.50 + 1.25 = 1.75 m!',
    trap: 'Do NOT just take the area under a(t)! Area under a(t) is Δv = 1.50 m/s (distractor D), NOT distance! Use the a(t) → v(t) → x(t) mode in Kinematics!',
    load: () => { switchMod('mod-kinematics'); preset2025Q2(); } },
  { q: 3, cat: 'mech', title: 'Direction of average acceleration when velocity turns from right (+x) to down (−y) at constant speed', ans: 'F) Down-left (↙, 225°)',
    steps: 'Average acceleration points along Δv = v₂ − v₁ = (0, −v) − (v, 0) = (−v, −v), which points diagonally DOWN-LEFT (45° below −x axis → arrow F).',
    trap: 'Acceleration is v₂ − v₁ (NOT v₂ + v₁, which points down-right)!',
    card: 'kin-average', load: () => { switchMod('mod-kinematics'); } },
  { q: 4, cat: 'mech', title: 'Relative uncertainty of wire resistance R = ρ·l / A with unknown nominal values (δρ/ρ=1%, δl/l=2%, δA/A=2%)', ans: 'C) 3%',
    steps: 'For pure products/quotients R = ρ·l·A⁻¹, relative uncertainties add in quadrature: δR/R = √((δρ/ρ)² + (δl/l)² + (δA/A)²) = √(1² + 2² + 2²) = √9 = 3%! Unknown nominal values cancel out completely (putting ? sets each nominal value to 1).',
    trap: 'Do NOT add linearly (1%+2%+2%=5%, distractor E) because ρ, l, A are measured independently!',
    load: () => { switchMod('mod-uncertainty'); presetErr2025Q4(); } },
  { q: 5, cat: 'mech', title: 'Compare three instruments A (reference), B, and C measuring the same quantity — random vs systematic error', ans: 'A, C, E',
    steps: 'Compute mean & sample std dev (ddof=1): A (ref): x̄=1.12, s=0.0837. B: x̄=1.23 (bias +0.11 → largest systematic offset!), s=0.6174. C: x̄=1.10 (tiny bias −0.02), s=0.6702 (largest random scatter!). Both B and C have far larger random uncertainty than A.',
    trap: 'Random uncertainty = spread s around the series own mean; systematic error = bias |mean − reference|! Check all options with the Multi-Instrument Comparator.',
    load: () => { switchMod('mod-uncertainty'); preset2025Q5(); } },
  { q: 6, cat: 'mech', title: 'Free-body diagram of block pulled horizontally LEFT on a rough incline while accelerating DOWN the slope', ans: 'B, E, G, H',
    steps: 'Four forces act on the block: Weight mg straight DOWN (E), Normal force N perpendicular to incline up-left (H), External pulling force F_ext horizontally LEFT (G), and Kinetic friction f_k opposing motion UP-RIGHT along the incline (B).',
    trap: 'Kinetic friction ALWAYS opposes the velocity (down the slope → friction points UP the slope, B)! Do not include "ma" as a force!',
    load: () => { switchMod('mod-forces'); calcIncline(); } },
  { q: 7, cat: 'mech', title: 'Airbus A330 takeoff distance (m = 242 tonnes, 2 engines × 200 kN = 400 kN, v = 280 km/h from rest)', ans: 'B) 1830 m',
    steps: 'Convert units: m = 242,000 kg, F = 400,000 N ⇒ a = F/m = 1.6529 m/s². Convert v = 280 km/h ÷ 3.6 = 77.778 m/s. From v² = 2ad: d = v²/(2a) = 77.778² / (2 × 1.6529) = 1829.9 m ≈ 1830 m.',
    trap: 'Remember there are TWO engines (2 × 200 kN = 400 kN) and convert 280 km/h → m/s (or use the km/h selector directly in the SUVAT solver!).',
    load: () => { switchMod('mod-kinematics'); preset2025Q7(); } },
  { q: 8, cat: 'mech', title: 'Work done by wind on 70 kg cyclist riding up 5.0 m hill as speed drops from 45 km/h to 30 km/h', ans: 'A) 399 J',
    steps: 'v₁ = 45/3.6 = 12.50 m/s, v₂ = 30/3.6 = 8.3333 m/s. ΔK = ½(70)(8.3333² − 12.50²) = −3038.2 J. ΔU = mgh = 70 × 9.82 × 5.0 = +3437.0 J. By energy conservation, W_wind = ΔK + ΔU = −3038.2 + 3437.0 = +398.8 J ≈ 399 J (tailwind!).',
    trap: 'Because ΔU > |ΔK|, mechanical energy INCREASED (+399 J), meaning the wind did POSITIVE work (pushing from behind)!',
    card: 'energy-conservation', load: () => { switchMod('mod-energy'); } },
  { q: 9, cat: 'mech', title: 'Compare net torque magnitudes of force pairs applied to a circular disk of radius R', ans: 'B, D, E, H (all give max torque τ = 2RF)',
    steps: 'Torque τ = r·F·sinθ. Tangential force F at rim gives RF; two opposing rim forces adding in same sense give 2RF (B, E, H). A force √2·F at 45° to radius has tangential component (√2·F)·sin45° = F ⇒ pair gives 2RF (D)!',
    trap: 'Check sin(45°) = 1/√2 so √2·F at 45° gives the exact same torque as F tangentially!',
    card: 'rot-torque', load: () => { switchMod('mod-rotation'); } },
  { q: 10, cat: 'thermo', title: 'Time to cool 1.0 L water from 20 °C to 0 °C AND freeze it in a freezer (P = 150 W, K_R = 2.50)', ans: 'C) 18.6 min',
    steps: 'Heat to remove: Q = mcΔT + mL_f = 1×4186×20 + 1×334,000 = 83,720 + 334,000 = 417,720 J. Freezer cooling rate: Q̇_C = K_R · P = 2.50 × 150 = 375 W. Time t = Q / Q̇_C = 417,720 / 375 = 1113.9 s = 18.57 min ≈ 18.6 min.',
    trap: 'Do NOT divide by P = 150 W directly — multiply by COP K_R = 2.50! And do NOT forget the 334 kJ/kg latent heat of freezing!',
    load: () => { switchMod('mod-thermo1'); preset2025Q10(); } },
  { q: 11, cat: 'thermo', title: 'Sealed snack bag (1.0 atm, 250 mL, 10 °C) expands to 350 mL at 22 °C → new pressure p₂?', ans: 'C) 0.74 atm',
    steps: 'Convert temperatures to Kelvin: T₁ = 283.15 K, T₂ = 295.15 K. Combined gas law: p₂ = p₁·(V₁/V₂)·(T₂/T₁) = 1.0 × (250/350) × (295.15/283.15) = 0.7446 atm ≈ 0.74 atm.',
    trap: 'NEVER plug Celsius (22/10) into the gas law! Always convert to Kelvin first.',
    load: () => { switchMod('mod-thermo1'); preset2025Q11(); } },
  { q: 12, cat: 'thermo', title: 'Two identical containers at same T: A has 5 mol H₂ (M=2), B has 10 mol O₂ (M=32) — compare v_rms, p, E_int', ans: 'A, F, I  (v_rms,A > v_rms,B ; p_A < p_B ; E_int,A < E_int,B)',
    steps: 'v_rms = √(3RT/M): H₂ is 16× lighter ⇒ v_rms,A = 4·v_rms,B (A). Pressure p = nRT/V ∝ n: 5 mol < 10 mol ⇒ p_A < p_B (F). Internal energy E_int = (5/2)nRT ∝ n (both diatomic, d=5) ⇒ E_int,A < E_int,B (I).',
    load: () => { switchMod('mod-thermo1'); calcKineticGas(); } },
  { q: 13, cat: 'thermo', title: 'Ideal gas expands from A to same final volume along B (isobaric), C (isothermal), D (adiabatic) → ΔE signs?', ans: 'A, E, I  (ΔE_AB > 0, ΔE_AC = 0, ΔE_AD < 0)',
    steps: 'Internal energy ΔE = (d/2)nRΔT depends ONLY on ΔT (i.e. Δ(pV)). Isobaric B: p const, V↑ ⇒ T↑ ⇒ ΔE > 0 (A). Isothermal C: T const ⇒ ΔE = 0 (E). Adiabatic D: steeper curve (pV^γ=const), Q=0, W>0 ⇒ ΔE = −W < 0 (I).',
    load: () => { switchMod('mod-thermo2'); presetPvb2025Q13(); } },
  { q: 14, cat: 'thermo', title: 'Heat pump energy balance Q_H = Q_C + W (with Q_C > 0, W > 0) — which inequalities are possible/always true?', ans: 'A, C, E, F, G',
    steps: 'Since Q_H = Q_C + W with both Q_C > 0 and W > 0, we ALWAYS have Q_H > Q_C (A) and Q_H > W (C). Between Q_C and W, any relation is physically allowed depending on COP K_R = Q_C/W: Q_C > W (E), Q_C < W (F), or Q_C = W (G)!',
    load: () => { switchMod('mod-thermo2'); calcEngines(); } },
  { q: 15, cat: 'thermo', title: 'CCW rectangular pV cycle A→B→C→D→A — check ΔE_cyc, W_AB, Q_BC, ΔS_DA, and cycle type', ans: 'A, D, E, G',
    steps: 'Closed cycle: ΔE_cyc = 0 (A). CCW loop ⇒ W_net < 0 ⇒ Refrigerator/Heat Pump (G). Leg A→B (bottom, V↑): W_AB > 0 (D). Leg B→C (right, V const, p↑): T↑ ⇒ Q_BC > 0 (E). Leg D→A (left, V const, p↓): T↓ ⇒ ΔS_DA = nC_V·ln(T_A/T_D) < 0 (so option F "ΔS_DA > 0" is FALSE!).',
    trap: 'Use the ΔS_sys column in the Polygon pV-Cycle tool to verify entropy sign on every leg immediately!',
    load: () => { switchMod('mod-thermo2'); preset2025Q15(); } },
  { q: 16, cat: 'em', title: 'Charged ball (m=53 g, q=+0.13 mC) falls h=20 cm from rest in t=0.65 s inside uniform vertical E-field → a and v?', ans: 'B) a = 0.95 m/s²  AND  H) v = 0.62 m/s',
    steps: 'Constant acceleration from rest: h = ½at² ⇒ a = 2h/t² = 2(0.20)/(0.65²) = 0.9467 m/s² ≈ 0.95 m/s² (B). Impact speed: v = at = 0.9467 × 0.65 = 0.6154 m/s ≈ 0.62 m/s (H).',
    load: () => { switchMod('mod-elec'); preset2025Q16_18(); } },
  { q: 17, cat: 'em', title: 'Same falling +0.13 mC ball (a = 0.95 m/s² < g = 9.82 m/s²) — direction of uniform E-field?', ans: 'B) Vertically UPWARDS (↑)',
    steps: 'Since downward acceleration a = 0.95 m/s² is much smaller than free-fall g = 9.82 m/s², the electric force F_E = qE must push UPWARDS against gravity. Because q = +0.13 mC > 0, E points in the SAME direction as F_E → UPWARDS (B).',
    load: () => { switchMod('mod-elec'); preset2025Q16_18(); } },
  { q: 18, cat: 'em', title: 'Same falling ball — magnitude of the uniform electric field |E|?', ans: 'C) 3.6 kV/m',
    steps: 'Downward Newton 2nd Law: mg − qE = ma ⇒ E = m(g − a)/q = 0.053 × (9.82 − 0.9467) / (0.13×10⁻³) = 3617.6 V/m ≈ 3.6 kV/m.',
    trap: 'Use g = 9.82 m/s² and convert 53 g → 0.053 kg, 0.13 mC → 1.3×10⁻⁴ C!',
    load: () => { switchMod('mod-elec'); preset2025Q16_18(); } },
  { q: 19, cat: 'em', title: 'Equilateral triangle with +q (top), −q (bottom-left), −q (bottom-right) — E, V, work & force on −q₀ at center', ans: 'C, D, F',
    steps: 'All 3 vertices are at equal distance r from center. Potential V = k(+q − q − q)/r = −kq/r < 0. Field E: +q pushes down, both −q pull down-left/down-right ⇒ net E points straight DOWN (C). Placing −q₀ at V < 0 gives U = (−q₀)(V) > 0 ⇒ external work W_ext > 0 (D). Force on −q₀ is F = −q₀E → points UP (F).',
    load: () => { switchMod('mod-elec'); calcCharges(); } },
  { q: 20, cat: 'em', title: '4 long wires forming a square (#1 left 7A up, #2 right 13A up, #3 top 5A right) → #4 bottom for B_center = 0?', ans: 'D) 1 A directed LEFT (←)',
    steps: 'At square center (all equidistant), use RHR (+z = ⊙ OUT, −z = ⊗ INTO): #1 (left, 7A up) → −7 (⊗); #2 (right, 13A up) → +13 (⊙); #3 (top, 5A right) → −5 (⊗). Sum = −7 + 13 − 5 = +1 A (⊙). Wire #4 (bottom) must produce −1 A (⊗) ⇒ 1 A directed LEFT!',
    load: () => { switchMod('mod-mag'); preset2025Q20(); } },
  { q: 21, cat: 'em', title: 'Particle shoots UP (+y) into B₁ (⊗ into plane), curves LEFT; then enters upper region B₂ and curves RIGHT', ans: 'A) q > 0  AND  D) B₂ points OUT of plane (⊙)',
    steps: 'In B₁ (⊗, −z): v = +y ⇒ v × B₁ = (+y)×(−z) = −x (LEFT). Since particle curves LEFT, q > 0 (A)! In upper region B₂, +q curves RIGHT (+x) while still moving up (+y), so v × B₂ = +x ⇒ B₂ = +z (OUT of plane ⊙, D).',
    load: () => { switchMod('mod-mag'); $('rhrMode').value='lorentz'; $('rhrS').value='1'; $('rhrA').value='0,1,0'; $('rhrB').value='0,0,-1'; calcRHR(); } },
  { q: 22, cat: 'em', title: 'Same particle in regions B₁ and B₂ (smaller circular radius in B₂) — compare |B₁| and |B₂|', ans: 'C) |B₁| < |B₂|',
    steps: 'Magnetic force does zero work, so speed v is constant! Cyclotron radius r = mv/(q|B|) ∝ 1/|B|. Smaller radius r₂ < r₁ in region 2 immediately implies stronger field |B₂| > |B₁|.',
    load: () => { switchMod('mod-mag'); calcVelSelector(); } },
  { q: 23, cat: 'em', title: 'Square loop (side a = 10 cm, R = 35 mΩ) in B(t) = 0.21(2 + 6t) INTO plane — Lenz direction & scaling of ε', ans: 'B) CCW induced current  AND  D) Doubling side a quadruples EMF ε',
    steps: 'B points INTO screen (⊗) and is INCREASING (dB/dt > 0 into screen). By Lenz, induced B points OUT (⊙) ⇒ CCW current (B). EMF ε = a²·dB/dt is proportional to a² (doubling a → 4× ε, D) and is completely INDEPENDENT of resistance R!',
    trap: 'Changing R changes current I = ε/R, NOT induced EMF ε!',
    load: () => { switchMod('mod-mag'); preset2025Q24(); } },
  { q: 24, cat: 'em', title: 'Same square loop (a = 0.10 m, R = 0.035 Ω, B(t) = 0.21(2 + 6t) T) — magnitude of induced current I?', ans: 'C) 360 mA',
    steps: 'dB/dt = 0.21 × 6 = 1.26 T/s. Area A = 0.10² = 0.010 m². EMF ε = A·(dB/dt) = 0.010 × 1.26 = 0.0126 V = 12.6 mV. Current I = ε/R = 0.0126 / 0.035 = 0.360 A = 360 mA.',
    load: () => { switchMod('mod-mag'); preset2025Q24(); } }
];

const EXAM_PATTERNS = [
  { q: 1, cat: 'mech', title: 'Two-Object 1D Catch-Up / Meeting Problem (June 2025, Training 2025, Ch. 3)', ans: 'Solve x₁(t) = x₂(t) → quadratic',
    steps: 'Set ½(a₁−a₂)t² + (v₀₁−v₀₂)t + (x₀₁−x₀₂) = 0. Check both positive roots (overtaking twice if accelerating vs constant speed) and compute meeting position x_meet and relative speed!',
    trap: 'Don\'t forget to convert km/h to m/s first, or check head-start x₀ offset!',
    load: () => { switchMod('mod-kinematics'); presetMeet2025(); } },
  { q: 2, cat: 'mech', title: 'Power-Law & Log-Log Regression (June 2026, Uncertainty & Experiments Notebooks)', ans: 'y = A·x^n  ⇔  ln(y) = ln(A) + n·ln(x)',
    steps: 'Taking logs linearizes any power law: slope of ln(y) vs ln(x) is the exponent n, and exp(intercept) is the prefactor A. Check R² to confirm linear vs power-law model!',
    load: () => { switchMod('mod-uncertainty'); calcCurveFit(); } },
  { q: 3, cat: 'mech', title: 'Rolling Without Slipping Race Down Incline (Summer 2024, Ch. 10–11, June 2026)', ans: 'a = g·sinθ / (1 + c),  c = I/(mR²)',
    steps: 'Smaller shape factor c wins the race regardless of mass m or radius R! Solid sphere (c=2/5) beats solid cylinder (c=1/2) beats hollow sphere (c=2/3) beats hoop (c=1). Frictionless sliding (c=0) beats all rollers!',
    trap: 'Mass m and radius R completely cancel out of rolling acceleration and bottom speed!',
    load: () => { switchMod('mod-rotation'); calcRolling(); } },
  { q: 4, cat: 'thermo', title: '4-Leg Curved Ideal-Gas Cycle (Exam Training 2025 Q15–17 & June 2025)', ans: 'Isochoric + Isobaric + Adiabatic + Isothermal',
    steps: 'Use the Curved pV-Diagram Process Builder to chain arbitrary curves (e.g. a→b isochoric, b→c isobaric, c→d adiabatic, d→a isothermal) and get exact state (p,V,T), W, ΔE, Q, ΔS, and efficiency e!',
    load: () => { switchMod('mod-thermo2'); presetPvbTrain(); } },
  { q: 5, cat: 'thermo', title: '2-Layer Series Thermal Conduction & Junction Temperature (Thermo 1 Exercises, June 2025)', ans: 'P = (T_h − T_c) / (R₁ + R₂),  T_j = T_h − P·R₁',
    steps: 'In steady state, the SAME heat current P flows through both layers in series: R₁ = d₁/(k₁A), R₂ = d₂/(k₂A). Enter k₂, d₂ in the Heat Transfer tool to get P_series and T_junction directly!',
    load: () => { switchMod('mod-thermo1'); $('htK2').value = '205, 0.5'; calcHeatTransfer(); } },
  { q: 6, cat: 'thermo', title: 'Carnot Cycle & Carnot Bounds (Summer 2024, May/Aug 2017, Thermo 4)', ans: 'e_C = 1 − T_C/T_H,  K_R = T_C/(T_H−T_C),  K_P = K_R + 1',
    steps: 'A Carnot cycle consists of 2 isotherms (T_H, T_C) and 2 adiabats (Q=0, ΔS=0). Load the Carnot preset in the Curved pV Builder to verify e = 1 − T_C/T_H numerically!',
    load: () => { switchMod('mod-thermo2'); presetPvbCarnot(); } },
  { q: 7, cat: 'em', title: 'Square Current Loop Near Long Straight Wire (Exam Training 2025 Q19, EM Week 4)', ans: 'F_net = (μ₀ I i a / 2π) · (1/h − 1/(h + a))',
    steps: 'The two perpendicular sides experience equal and opposite forces that cancel. The near parallel side (distance h) feels a stronger force than the far parallel side (distance h+a).',
    load: () => { switchMod('mod-mag'); calcLoopWire(); } },
  { q: 8, cat: 'em', title: 'Multi-Point Electrostatics & Assembly Energy (June 2025, EM Week 1–2)', ans: 'E = Σ k·qᵢ r̂/r²,  V = Σ k·qᵢ/r,  U = Σ_{i<j} k·qᵢqⱼ/rᵢⱼ',
    steps: 'Superpose E as a 3D VECTOR and V as a SCALAR! External work to bring q₀ from infinity to P is W_ext = q₀·V(P). Enter coordinates in the 3D Superposition tool.',
    load: () => { switchMod('mod-elec'); calcCharges(); } }
];

let currentExamSet = '2025';
let currentExamCat = 'all';

function getActiveExamArray() {
  if (currentExamSet === '2025') return EXAM_2025;
  if (currentExamSet === '2024') return EXAM_QS;
  return EXAM_PATTERNS;
}

function renderExam(filter = currentExamCat) {
  currentExamCat = filter;
  const arr = getActiveExamArray();
  const list = filter === 'all' ? arr : arr.filter(x => x.cat === filter);
  const arrName = currentExamSet === '2025' ? 'EXAM_2025' : currentExamSet === '2024' ? 'EXAM_QS' : 'EXAM_PATTERNS';
  const prefix = currentExamSet === 'patterns' ? 'Pattern ' : 'Q';
  $('examList').innerHTML = list.map(q => {
    const origIdx = arr.indexOf(q);
    return `
    <div class="exam-q">
      <div class="exam-q-head">
        <strong>${prefix}${q.q}. ${q.title}</strong>
        <span class="exam-ans">${q.ans}</span>
      </div>
      <div style="font-size:13px; color:var(--sv-ink-2); margin-bottom:6px">${q.steps}</div>
      ${q.trap ? `<div class="callout trap" style="padding:7px 10px; margin:6px 0; font-size:12.5px"><strong>Exam Trap:</strong> ${q.trap}</div>` : ''}
      <button class="btn btn-sm" onclick="svRunLoad(${arrName}[${origIdx}])">Open in Calculator →</button>
      ${currentExamSet === '2024' ? `<button class="btn btn-sm ref-cmp" type="button" data-cmp="ex-e2412-q${q.q}">Solved in the compendium</button>` : ''}
    </div>`;
  }).join('');
}

// "Open in Calculator": runs the question's loader, then shows the calculator it filled in (opening its subcategory):
// q.card if the question names one (a data-card key or a formula card id), else the one svCardForLoad finds.
function svRunLoad(q) {
  q.load();
  const card = (q.card && document.querySelector(`.sv .card[data-card="${q.card}"], .sv .card[data-fc="${q.card}"]`)) || svCardForLoad(q.load);
  if (card) svHooks.reveal?.(card);
}

// The calculator a loader fills in: in the topic it switches to, the card with an input it sets ($('id')) or with a
// button that calls one of the functions it calls (looking one step into those functions too).
function svCardForLoad(load) {
  const src = String(load);
  const mod = $((src.match(/switchMod\('([\w-]+)'\)/) || [])[1] || '');
  if (!mod) return null;
  const handlers = [...mod.querySelectorAll('[onclick], [oninput], [onchange]')];
  const seen = new Set();
  const look = (code, depth) => {
    for (const [, id] of code.matchAll(/\$\('([\w-]+)'\)/g)) { const c = $(id)?.closest('.card'); if (c && mod.contains(c)) return c; }
    for (const [, fn] of code.matchAll(/\b([A-Za-z_]\w*)\(/g)) {
      if (seen.has(fn) || fn === 'switchMod') continue;
      seen.add(fn);
      const h = handlers.find(x => ['onclick', 'oninput', 'onchange'].some(a => (x.getAttribute(a) || '').includes(fn + '(')));
      if (h?.closest('.card')) return h.closest('.card');
      if (depth < 1 && typeof window[fn] === 'function') { const c = look(String(window[fn]), depth + 1); if (c) return c; }
    }
    return null;
  };
  return look(src, 0);
}

function switchExamSet(set, btn) {
  currentExamSet = set;
  document.querySelectorAll('#examSetTabs .subtab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderExam(currentExamCat);
}

function filterExam(cat, btn) {
  document.querySelectorAll('#examFilterRow .pill-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderExam(cat);
}

// ---------- NAVIGATION, GLOBAL SEARCH & THEME ----------
const SEARCH_INDEX = [
  { title: 'Constants, SI Prefixes, Unit Converter & Danish-English Glossary', tags: 'konstanter enheder glossary g R kB eps0 mu0', mod: 'mod-overview', cat: 'Overview' },
  { title: '1D Kinematics (Unit-Aware SUVAT km/h↔m/s), a(t)→v(t)→x(t) Distance Integrator & Catch-Up', tags: 'kinematik acceleration velocity displacement distance a-t graph area km/h catch up 2025 Q2 Q7', mod: 'mod-kinematics', cat: 'L1–L2', card: 'suvat' },
  { title: '2D Projectile Motion, Circular & Relative Velocity', tags: 'skrå kast projektil cirkelbevægelse relativ bevægelse 2025 Q3', mod: 'mod-kinematics', cat: 'L2', card: 'projectile' },
  { title: 'Error Propagation (Independent/Dependent, % Relative & Unknown ?) + DTU 1-2-3 Rounding', tags: 'usikkerhed fejlophobning procent percent unknown relative uncertainties 2024 Q2 2025 Q4', mod: 'mod-uncertainty', cat: 'L3', card: 'error-propagation' },
  { title: 'Multi-Instrument Reading Comparator (Random s vs Systematic Bias), Stats & Curve Fitter', tags: 'måleserie sammenlign readings systematic random standardafvigelse power law fit 2025 Q5', mod: 'mod-uncertainty', cat: 'L3–L4', card: 'instruments' },
  { title: 'Dimensional Analysis & Natural Scales Matrix Solver', tags: 'naturlige skalaer dimensionsanalyse matrix Q3', mod: 'mod-uncertainty', cat: 'L4', card: 'dimensions' },
  { title: 'Inclined Plane, Static/Kinetic Friction, Table-Pulley & Atwood', tags: 'kræfter gnidning skråplan trisse newton elevator 2024 Q5 Q6 2025 Q6', mod: 'mod-forces', cat: 'L5–L6', card: 'incline' },
  { title: 'Springs (Hooke Law), Air Drag, Terminal Velocity, Conical Pendulum & Rotor', tags: 'fjeder luftmodstand stokes drag terminal hastighed konisk pendul Q7', mod: 'mod-forces', cat: 'L6', card: 'conical-springs' },
  { title: 'Numerical RK4 / Euler ODE Solver & Nonlinear Physical Pendulum', tags: 'bevægelsesligninger euler solve_ivp pendul svingninger resonans Q4', mod: 'mod-ode', cat: 'L7', card: 'ode-solver' },
  { title: 'Work, Energy Conservation, Lennard-Jones Potential & 1D Collisions', tags: 'arbejde energi impuls stød kollision elastisk uelastisk docking wind cyclist 2024 Q8 2025 Q8', mod: 'mod-energy', cat: 'L8–L10', card: 'energy-conservation' },
  { title: 'Composite Moment of Inertia, Parallel-Axis Theorem & Hole Subtraction', tags: 'inertimoment parallelaksesætningen cylinder hul rotation', mod: 'mod-rotation', cat: 'L11', card: 'inertia-builder' },
  { title: 'Rolling Without Slipping, Torque, Angular Momentum & Flywheel Stress', tags: 'rulning kraftmoment impulsmoment flywheel svinghjul stress 2024 Q10 2025 Q9', mod: 'mod-rotation', cat: 'L11–L13', card: 'rolling-race' },
  { title: 'Ideal Gas Law (pV=nRT), Combined Gas Law (p₁V₁/T₁=p₂V₂/T₂) & Kinetic Theory', tags: 'idealgas combined snack bag kinetisk gasteori maxwell boltzmann vrms 2024 Q12 2025 Q11 Q12', mod: 'mod-thermo1', cat: 'E1–E2', card: 'ideal-gas' },
  { title: 'Multi-Phase Calorimetry + Freezer COP, Expansion, Series Conduction & Radiation', tags: 'temperatur varme faseovergang freezer cop smeltevarme varmeledning stråling 2024 Q11 2025 Q10', mod: 'mod-thermo1', cat: 'E1', card: 'water-heating' },
  { title: 'Curved & Open/Closed pV-Diagram Process Builder (Isobaric, Isochoric, Isothermal, Adiabatic)', tags: 'curved pv diagram open closed branch isothermal adiabatic carnot training 2025 Q13', mod: 'mod-thermo2', cat: 'E3–E4', card: 'pv-builder' },
  { title: 'Polygon pV-Cycle Diagram with System Entropy Change ΔS & Work/Heat Sign Analyzer', tags: 'kredsproces cyklisk pv diagram arbejde varme entropy entropi delta S 2024 Q14 2025 Q15', mod: 'mod-thermo2', cat: 'E3–E4', card: 'pv-cycle' },
  { title: 'Heat Engines, Cascaded Engines, Carnot, Refrigerators, Heat Pumps & Entropy', tags: 'anden hovedsætning varmemaskine kølemaskine varmepumpe carnot entropi cop 2024 Q13 Q16 Q17 Q18 2025 Q14', mod: 'mod-thermo2', cat: 'E4–E5', card: 'engines' },
  { title: 'Gravitation, Escape Velocity, Schwarzschild Black Hole & Kepler Orbits', tags: 'gravitation kredsløb undvigelseshastighed sort hul kepler ellipse Q9', mod: 'mod-grav', cat: 'E6', card: 'central-body' },
  { title: 'Electrostatics (3D Superposition), Charged Ball Falling in Uniform E-Field + Gravity', tags: 'coulomb elektrisk felt potential ladning falling ball uniform E 2024 Q20 2025 Q16 Q17 Q18 Q19', mod: 'mod-elec', cat: 'E7–E8', card: 'point-charges' },
  { title: 'Resistance Ratio, Resistivity R(T), Drift Velocity, Ohm Law & Power', tags: 'modstand resistivitet drifthastighed ohm effekt strøm Q19', mod: 'mod-elec', cat: 'E8', card: 'resistance' },
  { title: '3D Right-Hand Rule, Lorentz Force, Velocity Selector, Cyclotron & Hall Probe', tags: 'højrehåndsregel lorentz magnetfelt hall massespektrometer 2024 Q21 Q23 Q24 Q25 2025 Q21 Q22', mod: 'mod-mag', cat: 'E9–E10', card: 'right-hand-rule' },
  { title: '4-Wire Square Zero-B Solver, Loop Near Wire, Biot-Savart, Core χ & Dipole Flip', tags: 'biot savart 4 wires square loop near wire spole solenoide toroide 2024 Q22 2025 Q20', mod: 'mod-mag', cat: 'E10–E11', card: 'four-wires' },
  { title: 'Interactive Lenz Law, Faraday Linear B(t) Induction, Motional EMF, Generators & Motors', tags: 'induktion faraday linear lenz generator elektromotor kommutator maxwell 2024 Q26 2025 Q23 Q24', mod: 'mod-mag', cat: 'E11–E12', card: 'lenz-faraday' },
  ...EXAM_2025.map(q => ({ title: `Dec 2025 Q${q.q}: ${q.title}`, tags: `2025 exam Q${q.q} ${q.ans} ${q.steps}`, mod: 'mod-exam', cat: `2025 Q${q.q}`, action: () => svRunLoad(q) })),
  ...EXAM_QS.map(q => ({ title: `Dec 2024 Q${q.q}: ${q.title}`, tags: `2024 exam Q${q.q} ${q.ans} ${q.steps}`, mod: 'mod-exam', cat: `2024 Q${q.q}`, action: () => svRunLoad(q) })),
  ...EXAM_PATTERNS.map(q => ({ title: `Pattern ${q.q}: ${q.title}`, tags: `pattern training 2026 2025 ${q.ans} ${q.steps}`, mod: 'mod-exam', cat: `Pattern ${q.q}`, action: () => svRunLoad(q) }))
];

SEARCH_INDEX.push(
  ...GLOSSARY.map(([da, en, note]) => ({ title: `${ovEsc(da)} = ${ovEsc(en)}`, tags: note, mod: 'mod-overview', cat: 'Glossary',
    action: () => { switchMod('mod-overview'); $('ovFilter').value = da.split(/[,(/]/)[0].trim(); filterOverview(); } })),
  ...CONST_LIST.map(([name, sym, val, unit, py]) => ({ title: `${ovEsc(name)}: ${ovEsc(sym)} = ${ovEsc(val)} ${ovEsc(unit)}`, tags: `constant ${py}`, mod: 'mod-overview', cat: 'Constant',
    action: () => { switchMod('mod-overview'); $('ovFilter').value = name; filterOverview(); } }))
);

function switchMod(modId, quiet) {
  document.querySelectorAll('.sv .module').forEach(m => m.classList.remove('active'));
  document.querySelectorAll('.sv .nav-btn').forEach(b => { b.classList.remove('active'); b.removeAttribute('aria-current'); });
  const target = $(modId);
  if (target) target.classList.add('active');
  const btn = document.querySelector(`.sv .nav-btn[data-mod="${modId}"]`);
  if (btn) { btn.classList.add('active'); btn.setAttribute('aria-current', 'true'); }
  svHooks.switched?.(modId);
  if (!quiet) svHooks.scrollTop?.();
  redrawVisibleCanvases(modId);
}

function redrawVisibleCanvases(modId) {
  if (modId === 'mod-kinematics') { calcSuvat(); calcGraphIntegral(); calcProjectile(); }
  else if (modId === 'mod-ode') { runOde1D(); runDragProj(); }
  else if (modId === 'mod-energy') { calcLJ(); }
  else if (modId === 'mod-thermo2') { calcPvBuilder(); calcPvCycle(); }
  else if (modId === 'mod-grav') { calcElliptical(); }
}

function runSearch() {
  const q = $('globalSearch').value.trim().toLowerCase();
  const box = $('searchResults');
  if (!q) { box.classList.remove('open'); return; }
  const terms = q.split(/\s+/);
  const hits = SEARCH_INDEX.filter(it => {
    const hay = (it.title + ' ' + it.tags + ' ' + it.cat).toLowerCase();
    return terms.every(t => hay.includes(t));
  }).slice(0, 10);
  if (!hits.length) {
    box.innerHTML = '<div class="sr-item"><div class="sr-title" style="color:var(--sv-ink-muted)">No matches found</div></div>';
  } else {
    box.innerHTML = hits.map((h, i) => `
      <div class="sr-item" data-idx="${i}">
        <div><div class="sr-title">${h.title}</div><div class="sr-meta">${h.tags.slice(0, 72)}</div></div>
        <span class="sr-tag">${h.cat}</span>
      </div>`).join('');
    box.querySelectorAll('.sr-item').forEach((el, idx) => {
      el.addEventListener('click', () => {
        const hit = hits[idx];
        box.classList.remove('open');
        $('globalSearch').value = '';
        const card = hit.card && document.querySelector(`.sv .card[data-card="${hit.card}"]`);
        if (hit.action) hit.action();
        else if (card && svHooks.reveal) svHooks.reveal(card);
        else switchMod(hit.mod);
      });
    });
  }
  box.classList.add('open');
}

// ---------- START & STOP (called by features/solver/solver.js) ----------
let svHooks = {};
function svRedraw() {
  const active = document.querySelector('.sv .module.active')?.id;
  if (active) redrawVisibleCanvases(active);
}

// Draws the solver into the page. hooks: { module, g, switched(modId), gChanged(value), scrollTop() }.
// Returns a function that removes the page-wide listeners again.
function svInit(hooks = {}) {
  svHooks = hooks;
  uncWrapAll();
  uncAddBoxes();
  if (hooks.g && [...$('globalG').options].some(o => o.value === hooks.g)) $('globalG').value = hooks.g;
  $('gBadge').textContent = `${$('globalG').value} m/s²`;
  renderConstants();
  populateUnits();
  renderExam('all');

  document.querySelectorAll('.sv .nav-btn').forEach(b => b.addEventListener('click', () => switchMod(b.dataset.mod)));
  $('openScratchBtn').addEventListener('click', openDrawer);
  $('closeScratchBtn').addEventListener('click', closeDrawer);
  $('drawerBackdrop').addEventListener('click', closeDrawer);
  $('scrInput').addEventListener('keydown', e => { if (e.key === 'Enter') evalScratch(); });

  $('ucCat').addEventListener('change', populateUnits);
  $('ucVal').addEventListener('input', updateUnitConv);
  $('ucFrom').addEventListener('change', updateUnitConv);
  $('ucTo').addEventListener('change', updateUnitConv);
  $('ucSwap').addEventListener('click', swapUnits);
  $('ovFilter').addEventListener('input', () => filterOverview());

  $('globalG').addEventListener('change', () => {
    $('gBadge').textContent = `${$('globalG').value} m/s²`;
    svHooks.gChanged?.($('globalG').value);
  });

  $('globalSearch').addEventListener('input', runSearch);
  $('globalSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') { const first = $('searchResults').querySelector('.sr-item[data-idx]'); if (first) { e.preventDefault(); first.click(); } }
  });
  const onClick = e => { if (!e.target.closest('.search-wrap')) $('searchResults').classList.remove('open'); };
  const onKey = e => {
    if (!$('globalSearch') || !$('globalSearch').offsetParent) return;   // the solver is hidden (code view)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); $('globalSearch').focus(); $('globalSearch').select();
    } else if (e.key === 'Escape') {
      $('searchResults').classList.remove('open'); closeDrawer();
    }
  };
  // Plots are drawn in the page's colours, so redraw them when light/dark mode changes.
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const themeWatch = new MutationObserver(svRedraw);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  scheme.addEventListener('change', svRedraw);
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);

  // Pre-compute defaults so every module opens with results
  const all = [calcSuvat, calcGraphIntegral, calcMeet1D, calcProjectile, calcCircular, calcRelative,
    calcErrorProp, calcStats, calcCompare, calcMultiInst, calcCurveFit, calcDimCheck, calcNaturalScale,
    calcIncline, calcPulley, calcDrag, calcConical, calcSpring,
    runOde1D, calcOscillator, runDragProj,
    calcEnergy, calcCollision, calcDoubleBlock, calcLJ,
    presetMoiHole, calcRolling, calcAngCons, calcAngParticles, calcFlywheel,
    calcIdealGas, calcCombinedGas, calcKineticGas, calcWaterHeating, calcExpansion, calcHeatTransfer,
    calcPvBuilder, calcThermoProcess, calcPvCycle, calcEngines, calcCascaded, calcEntropy,
    calcGrav, calcElliptical,
    calcCharges, calcFieldDist, calcEFieldFall, calcResRatio, calcWire, calcOhm, calcResNet,
    calcRHR, calcVelSelector, calcBField, calcLenz, calcFaraday, calcFourWires, calcLoopWire];
  for (const f of all) { try { f(); } catch (err) { console.warn('Solver:', f.uncName || f.name, err); } }
  // A σ box changed: work out again the card that last read its input.
  const onUnc = e => { const b = e.target.closest?.('.sv .unc-in[id]'); if (!b) return; const w = UNC.owner.get(b.id.slice(0, -4)); if (w) w(); };
  document.querySelector('.sv')?.addEventListener('input', onUnc);

  if (hooks.module && $(hooks.module)) switchMod(hooks.module, true);

  return () => {
    document.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    scheme.removeEventListener('change', svRedraw);
    themeWatch.disconnect();
    svHooks = {};
  };
}

SOLVERS['10060'] = {
  init: svInit,
  uncertainty: uncSet,
  // Number inputs that stand for a choice get a menu (see features/solver/solver.js); the names are lists in formulas.js.
  picks: {
    colE: { list: { items: [[0, 'They stick together (e = 0)'], [1, 'Elastic, no energy lost (e = 1)']], other: 'In between: type e' } },
    calCop: { list: { items: [[1, 'Electric heater (1)']], other: 'Fridge, freezer or heat pump: type its COP' } },
    rhrS: { list: { items: [[-1, 'Electron or other negative charge (−1)'], [1, 'Proton, positive charge or current (+1)']], other: 'Type a value of q or I' } },
    ktM: { list: 'molarMassG' },
    entB: { list: 'dof', when: ['entMode', 'gas'] },
  },
  // Works out again the card that last read this input.
  recalc: id => UNC.owner.get(id)?.(),
  redraw: svRedraw,
  // The Python files that go with each part of the solver: buttons in each part's header open them in the code view.
  code: {
    'mod-overview': ['constants.py'],
    'mod-kinematics': ['kinematics.py'],
    'mod-uncertainty': ['uncertainty.py', 'experiments.py'],
    'mod-forces': ['forces.py'],
    'mod-ode': ['simulation.py'],
    'mod-energy': ['work_energy.py', 'momentum.py'],
    'mod-rotation': ['rotation.py'],
    'mod-thermo1': ['heat.py', 'gas.py'],
    'mod-thermo2': ['thermodynamics.py'],
    'mod-grav': ['gravitation.py'],
    'mod-elec': ['electric.py'],
    'mod-mag': ['magnetism.py', 'induction.py']
  },
  // The compendium sections that explain each part: whole chapters for a topic, and sections for its calculators
  // (matched by the start of the calculator's title).
  cmp: {
    modules: {
      'mod-overview': ['lookup-formulas'],
      'mod-kinematics': ['kin'],
      'mod-uncertainty': ['unc', 'exp'],
      'mod-forces': ['force'],
      'mod-ode': ['eom'],
      'mod-energy': ['work', 'mom'],
      'mod-rotation': ['rot', 'store'],
      'mod-thermo1': ['heat', 'gas'],
      'mod-thermo2': ['first', 'second', 'pump'],
      'mod-grav': ['grav'],
      'mod-elec': ['efield', 'circuit'],
      'mod-mag': ['magforce', 'magfield', 'induct'],
      'mod-exam': ['exam-topics', 'exam-strategy'],
    },
    cards: [
      ['1D Constant Acceleration', ['kin-const-acc', 'kin-which-eq']],
      ['Piecewise Graph Integrator', ['kin-graphs', 'kin-varying-acc']],
      ['Two-Object 1D Catch-Up', ['kin-chase', 'kin-meet']],
      ['2D Projectile Motion', ['kin-projectile', 'kin-proj-formulas']],
      ['Circular Motion', ['kin-circ', 'kin-relative']],
      ['General Error Propagation', ['unc-general', 'unc-sum', 'unc-product']],
      ['Multi-Instrument Reading', ['unc-random-systematic', 'exp-compare-two']],
      ['Power-Law', ['exp-regression', 'exp-powerlaw', 'exp-residuals']],
      ['Measurement Series', ['unc-series', 'unc-sdom', 'unc-instrument']],
      ['Dimensional Analysis', ['exp-scales', 'exp-dim-matrix']],
      ['Inclined Plane', ['force-incline', 'force-friction-incline']],
      ['Table-Pulley', ['force-atwood', 'force-elevator']],
      ['Air/Fluid Drag', ['force-drag', 'force-terminal']],
      ['Conical Pendulum', ['force-conical', 'force-rotor', 'force-hooke']],
      ['2nd-Order ODE Solver', ['eom-solve-ivp', 'eom-events', 'eom-pendulum', 'eom-euler']],
      ['Harmonic Oscillator', ['eom-osc', 'rot-pendulum']],
      ['2D Projectile with Air Drag', ['eom-drag']],
      ['Mechanical Energy Conservation', ['work-conservation', 'work-extended']],
      ['1D Collision', ['mom-collisions', 'mom-inelastic', 'mom-elastic', 'mom-conservation']],
      ['Lennard-Jones', ['work-lj', 'work-force-potential']],
      ['Composite Moment of Inertia', ['rot-inertia-table', 'rot-parallel', 'rot-inertia']],
      ['Rolling Without Slipping', ['rot-rolling', 'rot-race']],
      ['Angular Momentum Conservation', ['rot-conservation']],
      ['Particle Angular Momentum', ['rot-angmom']],
      ['Flywheel Energy Storage', ['store-flywheel', 'store-hoop', 'store-density']],
      ['Ideal Gas Law', ['gas-ideal', 'gas-ratios']],
      ['Multi-Phase Water Heating', ['heat-curve', 'heat-phase', 'second-fridge']],
      ['Thermal Expansion', ['heat-expansion', 'heat-transfer']],
      ['Curved &', ['first-work', 'first-path']],
      ['Single Ideal-Gas Process', ['first-processes', 'first-table']],
      ['Polygon pV-Cycle', ['second-engine', 'first-table']],
      ['Heat Engines', ['second-engine', 'second-fridge', 'second-carnot']],
      ['Entropy Change', ['second-entropy', 'second-entropy-law']],
      ['Central Body', ['grav-orbit', 'grav-escape', 'grav-einstein']],
      ['Elliptical Orbit', ['grav-kepler', 'grav-period']],
      ['3D Point-Charge', ['efield-coulomb', 'efield-energy']],
      ['Infinite Line', ['efield-dist', 'circuit-potential', 'circuit-field']],
      ['Charged Ball Falling', ['efield-floor']],
      ['Resistance R', ['circuit-resistance']],
      ['Ohm', ['circuit-ohm', 'circuit-power']],
      ['3D Right-Hand Rule', ['magforce-cross', 'magfield-rhr']],
      ['Velocity Selector', ['magfield-crossed', 'magfield-hall', 'magfield-selector']],
      ['B-Fields from Currents', ['magfield-wire', 'magfield-solenoid', 'induct-materials', 'magfield-biot']],
      ['Interactive Lenz', ['induct-lenz', 'induct-faraday-law', 'induct-generator']],
      ['4-Wire Square', ['magfield-several']],
      ['Square Current Loop', ['magfield-parallel']],
    ],
  },
  // Extra search entries (the formula cards), replacing any from an earlier start.
  search(items) {
    for (let i = SEARCH_INDEX.length - 1; i >= 0; i--) if (SEARCH_INDEX[i].extra) SEARCH_INDEX.splice(i, 1);
    SEARCH_INDEX.push(...items.map(it => ({ ...it, extra: true })));
  },
  html: SOLVER_HTML
};
