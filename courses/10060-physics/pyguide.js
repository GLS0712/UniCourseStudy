// Made by `npm run build-pyguide` from the files in pyguide/. Do not edit by hand.
PYGUIDES['10060'] = {
 "files": {
  "1_recipes.py": "eb2fc8a738fcb8f7071e391c84fbd51fe3b350f2033305efe39e496e2ff1dfe4",
  "2_numpy.py": "fc27ab623056c345b1dbaa6815a7b7eb688204699690a9d9cfea3ec3bebd1530",
  "3_sympy.py": "cf2d0768de929f64689bcfb508f720545a5af045d92d54877a0326b7bbba2fe3",
  "4_scipy_plots.py": "b0a1e7efe5a62388d844459b41a72922787b0008a99affa3228c8a84e112bf40",
  "5_errors.py": "0e88b43db78fc6c3348ae8aac70044a674f0f78b6387f50ac58784240f10f8dc"
 },
 "groups": [
  {
   "title": "Data from a table or a file",
   "part": "Recipes",
   "items": [
    {
     "title": "Find the exponent of a power law, y = A·xᵅ",
     "note": [
      "Why it works: ln y = α·ln x + ln A is a straight line with slope α.",
      "Use np.log for both lists. The base doesn't matter for the slope, but use np.exp to get A back when you used np.log."
     ],
     "link": [
      "solver/curve-fit Solver: type in the numbers instead"
     ],
     "id": "power-law",
     "fn": "np.polyfit(np.log(x), np.log(y), 1)",
     "for": "\"T is proportional to k to the power α. What is α?\" Take the logarithm of both lists; the slope is the exponent.",
     "words": "alpha exponent proportional power law potens eksponent proportionalitet loglog oscillation time svingningstid k T june 2025 q3 log slope",
     "see": "np-polyfit np-log plt-loglog cmp:exp-powerlaw code:data_files.py:fit_relation",
     "code": "import numpy as np\n\nk = np.array([1.2, 1.5, 2.2, 2.4, 3.4])\nT = np.array([2.56, 2.29, 1.89, 1.81, 1.52])\n\nalpha, lnA = np.polyfit(np.log(k), np.log(T), 1)\nprint(f'alpha = {alpha:.2f}')\nprint(f'A = {np.exp(lnA):.2f}')",
     "out": "alpha = -0.50\nA = 2.80"
    },
    {
     "title": "Use a formula on a whole list of values",
     "note": [
      "A normal Python list doesn't work: [1, 2]*2 gives [1, 2, 1, 2]. Turn it into np.array first.",
      "Use np.sin, np.sqrt and so on, not math.sin. The math versions only take one number."
     ],
     "link": [],
     "id": "formula-on-list",
     "fn": "result = formula written with arrays",
     "for": "The question gives many values of one variable. Put them in np.array and write the formula once; you get one result per value.",
     "words": "array list many values table column calculate each liste værdier tabel beregn formel for every value vectorized",
     "see": "np-array np-column-stack np-math py-files code:data_files.py:solve_rows",
     "code": "import numpy as np\n\nm = 1200                                  # kg, the same every time\nv = np.array([10, 20, 30, 50]) / 3.6      # km/h -> m/s\nmu, g = 0.7, 9.82\n\nK = 0.5 * m * v**2                        # J, one for each speed\nd = v**2 / (2 * mu * g)                   # m, braking distance\nprint('K (kJ) =', np.round(K / 1000, 2))\nprint('d (m)  =', np.round(d, 2))\nprint('K at 30 km/h =', round(K[2] / 1000, 2), 'kJ')",
     "out": "K (kJ) = [  4.63  18.52  41.67 115.74]\nd (m)  = [ 0.56  2.24  5.05 14.03]\nK at 30 km/h = 41.67 kJ"
    },
    {
     "title": "Straight line through data: slope and intercept with ±",
     "note": [
      "np.sqrt(np.diag(cov)) gives the uncertainties, in the same order as the parameters.",
      "If every point has a known uncertainty dy, add sigma=dy, absolute_sigma=True."
     ],
     "link": [],
     "id": "line-fit",
     "fn": "param, cov = curve_fit(f, x, y)",
     "for": "Find a and v₀ from measured t and v (or any straight line y = A + B·x), with uncertainties.",
     "words": "regression linear fit slope intercept hældning skæring lineær acceleration start velocity best line usikkerhed trend",
     "see": "sc-curve-fit np-polyfit residuals plt-errorbar cmp:exp-regression code:experiments.py:fit_line",
     "code": "import numpy as np\nfrom scipy.optimize import curve_fit\n\nt = np.array([0.0, 1.0, 2.0, 3.0, 4.0])        # s\nv = np.array([3.1, 4.9, 7.0, 9.1, 10.9])       # m/s\n\ndef f(t, v0, a):\n    return v0 + a*t\n\nparam, cov = curve_fit(f, t, v)\ndparam = np.sqrt(np.diag(cov))\nprint(f'v0 = {param[0]:.2f} ± {dparam[0]:.2f} m/s')\nprint(f'a  = {param[1]:.2f} ± {dparam[1]:.2f} m/s^2')",
     "out": "v0 = 3.04 ± 0.08 m/s\na  = 1.98 ± 0.03 m/s^2"
    },
    {
     "title": "Fit any formula to data",
     "note": [
      "Give rough guesses in p0. Without them every guess is 1, and the fit often fails (\"Optimal parameters not found\") or lands on nonsense.",
      "Check the fit by plotting it on top of the points."
     ],
     "link": [],
     "id": "any-fit",
     "fn": "curve_fit(f, x, y, p0=[guesses])",
     "for": "Find the constants in a formula of any shape, here T = T_room + D·e^(−t/τ) for something that cools.",
     "words": "curve fit model exponential cooling decay time constant tau newton afkøling eksponentiel henfald nonlinear parameters",
     "see": "sc-curve-fit np-math residuals code:experiments.py:fit_curve",
     "code": "import numpy as np\nfrom scipy.optimize import curve_fit\n\nt = np.array([0, 5, 10, 15, 20, 30])                       # min\nT = np.array([80.0, 56.5, 42.1, 33.5, 28.0, 23.1])         # °C\n\ndef f(t, T_room, D, tau):\n    return T_room + D * np.exp(-t / tau)\n\nparam, cov = curve_fit(f, t, T, p0=[20, 60, 8])\nd = np.sqrt(np.diag(cov))\nprint(f'T_room = {param[0]:.1f} ± {d[0]:.1f} °C')\nprint(f'D      = {param[1]:.1f} ± {d[1]:.1f} °C')\nprint(f'tau    = {param[2]:.1f} ± {d[2]:.1f} min')",
     "out": "T_room = 20.0 ± 0.2 °C\nD      = 60.0 ± 0.2 °C\ntau    = 10.0 ± 0.1 min"
    },
    {
     "title": "Mean, spread and uncertainty of the mean",
     "note": [
      "ddof=1 is needed: NumPy divides by N without it, and the course divides by N − 1.",
      "The spread s says how much one measurement varies. s/√N says how well you know the mean."
     ],
     "link": [],
     "id": "series",
     "fn": "np.mean(x), np.std(x, ddof=1), np.std(x, ddof=1)/np.sqrt(np.size(x))",
     "for": "The same thing is measured many times. Give the result as mean ± uncertainty of the mean.",
     "words": "average middelværdi gennemsnit standard deviation spredning standardafvigelse sdom measurement series måleserie usikkerhed",
     "see": "np-std new-sample cmp:unc-series code:uncertainty.py:mean_std_sdom",
     "code": "import numpy as np\n\nT = np.array([2.03, 2.01, 2.05, 2.04, 2.02, 2.04])     # s\nmean = np.mean(T)\ns = np.std(T, ddof=1)              # spread of one measurement\nsdom = s / np.sqrt(np.size(T))     # uncertainty of the mean\nprint(f's = {s:.4f} s')\nprint(f'T = {mean:.3f} ± {sdom:.3f} s')",
     "out": "s = 0.0147 s\nT = 2.032 ± 0.006 s"
    },
    {
     "title": "Does a new measurement fit the series?",
     "note": [
      "For one new measurement, divide by s. To compare the mean with a table value, divide by s/√N."
     ],
     "link": [],
     "id": "new-sample",
     "fn": "z = abs(new - mean) / s",
     "for": "Count how many standard deviations the new value is from the mean. Below 2 is normal; above 3 it doesn't belong.",
     "words": "standard score z outlier sample fit series passer måling afvigelse compare reference june 2025 q2",
     "see": "series np-std cmp:exp-compare code:uncertainty.py:standard_score",
     "code": "import numpy as np\n\nx = np.array([12.1, 12.4, 11.9, 12.2, 12.3, 12.0])\nnew = 12.5\nz = abs(new - np.mean(x)) / np.std(x, ddof=1)\nprint(f'z = {z:.1f}')\nprint('fits the series' if z < 2 else 'does not fit')",
     "out": "z = 1.9\nfits the series"
    },
    {
     "title": "Distance from a table of speeds (area under the graph)",
     "note": [
      "y comes first, then x.",
      "The area between straight pieces is exact. For a curve it is an estimate that gets better with more points."
     ],
     "link": [],
     "id": "area-table",
     "fn": "trapezoid(y, x)",
     "for": "Area under measured points: v(t) gives distance, a(t) gives Δv, F(x) gives work, p(V) gives work, F(t) gives impulse, P(t) gives energy.",
     "words": "integrate area under curve graph areal distance strækning work arbejde impulse integral numerical trapez data points",
     "see": "sc-trapezoid sc-cumtrapz slope-table sp-integrate cmp:kin-graphs",
     "code": "import numpy as np\nfrom scipy.integrate import trapezoid\n\n# v(t) made of straight pieces: only the corners are needed\nt = np.array([0, 4, 10])          # s\nv = np.array([10, 10, 0])         # m/s\nx0 = -2                           # m, start position\n\nprint('distance =', trapezoid(v, t), 'm')\nprint('position =', x0 + trapezoid(v, t), 'm')",
     "out": "distance = 70.0 m\nposition = 68.0 m"
    },
    {
     "title": "Speed and acceleration from a table of positions (slope)",
     "note": [
      "np.gradient gives one value per point. np.diff(x)/np.diff(t) gives the average speed between points, so one value fewer.",
      "Noise in the data gets much worse in a derivative. With noisy data, fit a curve first and use its slope."
     ],
     "link": [],
     "id": "slope-table",
     "fn": "np.gradient(x, t)",
     "for": "Slope of measured points: x(t) gives v, v(t) gives a, Φ(t) gives the induced voltage, U(x) gives −F.",
     "words": "derivative differentiate slope hældning velocity acceleration hastighed numerical data differentier emf",
     "see": "np-gradient np-diff area-table sp-diff",
     "code": "import numpy as np\n\nt = np.array([0.0, 1.0, 2.0, 3.0, 4.0])       # s\nx = np.array([0.0, 2.0, 8.0, 18.0, 32.0])     # m\nv = np.gradient(x, t)\nprint('v at the points =', v)\nprint('v between them  =', np.diff(x) / np.diff(t))",
     "out": "v at the points = [ 2.  4.  8. 12. 14.]\nv between them  = [ 2.  6. 10. 14.]"
    },
    {
     "title": "When does it reach a value? Where is it largest?",
     "note": [
      "np.interp needs its second input to go up all the way. Here that is the speed. For a falling list, turn both around: np.interp(5, y[::-1], x[::-1])."
     ],
     "link": [],
     "id": "when-value",
     "fn": "np.interp(value, y, x), np.argmax(y), x[y > value]",
     "for": "Read a time or a place off a table: between two rows, at the top, or the first time a limit is passed.",
     "words": "find time crossing threshold maximum top highest between points interpolate aflæs største hvornår limit first",
     "see": "np-interp np-argmax np-mask",
     "code": "import numpy as np\n\nt = np.array([0.0, 1.0, 2.0, 3.0, 4.0])        # s\nv = np.array([0.0, 6.0, 10.0, 13.0, 15.0])     # m/s\nprint('v = 9 at t =', np.interp(9, v, t), 's')\n\nh = np.array([1.5, 6.2, 8.9, 7.1, 1.0])        # m\ni = np.argmax(h)\nprint('highest point:', h[i], 'm at t =', t[i], 's')\nprint('first time above 6 m:', t[h > 6][0], 's')",
     "out": "v = 9 at t = 1.75 s\nhighest point: 8.9 m at t = 2.0 s\nfirst time above 6 m: 1.0 s"
    },
    {
     "title": "Results as a table",
     "note": [],
     "link": [],
     "id": "result-table",
     "fn": "for a, b in zip(x, y): print(f'{a:8.2f} {b:8.2f}')",
     "for": "Print inputs and results next to each other, so you can find the row a question asks for.",
     "words": "print table columns format rows tabel udskriv zip loop",
     "see": "np-print formula-on-list",
     "code": "import numpy as np\n\nL = np.array([0.25, 0.50, 1.00, 2.00])     # m\nT = 2 * np.pi * np.sqrt(L / 9.82)          # s\nprint('   L (m)    T (s)')\nfor a, b in zip(L, T):\n    print(f'{a:8.2f} {b:8.2f}')",
     "out": "   L (m)    T (s)\n    0.25     1.00\n    0.50     1.42\n    1.00     2.01\n    2.00     2.84"
    }
   ]
  },
  {
   "title": "Equations and answers with letters",
   "part": "Recipes",
   "items": [
    {
     "title": "Solve a formula for any letter",
     "note": [
      "sp.solve always gives a list, because there can be more than one answer. Take [0], or pick the one that makes sense.",
      "positive=True on the letters removes negative answers and makes square roots simpler."
     ],
     "link": [],
     "id": "solve-letter",
     "fn": "sp.solve(sp.Eq(left, right), letter)",
     "for": "Turn a formula around, or put the numbers in and get the unknown.",
     "words": "isolate rearrange unknown isoler ubekendt ligning equation solve one",
     "see": "sp-solve sp-symbols sp-subs",
     "code": "import sympy as sp\n\nh, g, t = sp.symbols('h g t', positive=True)\nformula = sp.Eq(h, sp.Rational(1, 2) * g * t**2)\nanswer = sp.solve(formula, t)[0]\nprint('t =', answer)\nprint('t =', answer.subs({h: 20, g: 9.82}).evalf(3), 's')",
     "out": "t = sqrt(2)*sqrt(h)/sqrt(g)\nt = 2.02 s"
    },
    {
     "title": "Several equations with several unknowns",
     "note": [
      "dict=True gives a list of answers where you look each one up by its letter: sol[0][a]."
     ],
     "link": [],
     "id": "solve-system",
     "fn": "sp.solve([eq1, eq2], [x, y], dict=True)",
     "for": "Two or more unknowns need as many equations. Here: two masses on a rope over a pulley, a and S in letters.",
     "words": "system simultaneous two unknowns to ligninger ubekendte atwood pulley rope tension snor trisse newton",
     "see": "sp-solve sp-linsolve np-linalg-solve cmp:force-n2",
     "code": "import sympy as sp\n\nm1, m2, g = sp.symbols('m1 m2 g', positive=True)\na, S = sp.symbols('a S')\neq1 = sp.Eq(S - m1*g, m1*a)       # m1 goes up\neq2 = sp.Eq(m2*g - S, m2*a)       # m2 goes down\n\nsol = sp.solve([eq1, eq2], [a, S], dict=True)[0]\nprint('a =', sp.factor(sol[a]))\nprint('S =', sp.simplify(sol[S]))\nprint('a =', sol[a].subs({m1: 1.0, m2: 1.5, g: 9.82}).evalf(3), 'm/s^2')",
     "out": "a = -g*(m1 - m2)/(m1 + m2)\nS = 2*g*m1*m2/(m1 + m2)\na = 1.96 m/s^2"
    },
    {
     "title": "Which option is the same as my answer?",
     "note": [
      "No SymPy at hand: put the same easy numbers in both (m = 1, L = 2, g = 10) and compare.",
      "mine == option only checks if they are written the same way, so it often says False for equal formulas."
     ],
     "link": [],
     "id": "compare-options",
     "fn": "sp.simplify(mine - option) == 0",
     "for": "The answer is a formula and the options look different from yours. If the difference is 0, they are the same.",
     "words": "multiple choice options equal same expression svarmulighed ens compare check letters formula answer",
     "see": "sp-simplify sp-subs",
     "code": "import sympy as sp\n\nm, M, u = sp.symbols('m M u', positive=True)\nmine = sp.Rational(1, 2) * (m + M) * (m*u / (m + M))**2\noptions = {\n    'A': m*M*u**2 / (2*(m + M)),\n    'B': m**2 * u**2 / (2*(m + M)),\n    'C': m*u**2 / 2,\n}\nfor name, option in options.items():\n    print(name, 'is the same:', sp.simplify(mine - option) == 0)",
     "out": "A is the same: False\nB is the same: True\nC is the same: False"
    },
    {
     "title": "Largest or smallest value of a formula",
     "note": [
      "The ends of the interval can be larger than the point where the slope is 0. Check them too."
     ],
     "link": [],
     "id": "max-min",
     "fn": "sp.solve(sp.diff(f, x), x)",
     "for": "At a top or a bottom the slope is 0. Differentiate, set equal to 0 and solve.",
     "words": "maximum minimum optimise extremum toppunkt største mindste optimum highest lowest derivative zero",
     "see": "sp-diff sp-solve np-argmax sc-minimize",
     "code": "import sympy as sp\n\nv0, g, th = sp.symbols('v0 g theta', positive=True)\nR = v0**2 * sp.sin(2*th) / g                 # range of a throw\ntop = sp.solve(sp.diff(R, th), th)[0]\nprint('angle =', top, 'rad')\nprint('angle =', float(sp.deg(top)), 'degrees')\nprint('R_max =', R.subs(th, top))",
     "out": "angle = pi/4 rad\nangle = 45.0 degrees\nR_max = v0**2/g"
    },
    {
     "title": "An equation you can't solve by hand",
     "note": [
      "Make a plot or try a few numbers first, so your guess is near the answer you want. There can be more than one."
     ],
     "link": [],
     "id": "solve-numeric",
     "fn": "sp.nsolve(equation, x, guess), brentq(f, a, b)",
     "for": "Equations with x both inside and outside a sine, an exponential and so on. The computer searches for the number.",
     "words": "numerical root find zero transcendental numerisk nulpunkt fsolve brentq nsolve guess drag",
     "see": "sp-nsolve sc-brentq sc-fsolve",
     "code": "import numpy as np\nimport sympy as sp\nfrom scipy.optimize import brentq\n\n# Fall with air drag: h = vt*t - vt**2/g*(1 - e^(-g*t/vt)). When is h = 20 m?\ng, vt, h = 9.82, 20.0, 20.0\ndef f(t):\n    return vt*t - vt**2/g * (1 - np.exp(-g*t/vt)) - h\n\nprint('brentq:', round(brentq(f, 0.1, 10), 3), 's')      # f changes sign between 0.1 and 10\n\nt = sp.symbols('t')\neq = vt*t - vt**2/g * (1 - sp.exp(-g*t/vt)) - h\nprint('nsolve:', round(float(sp.nsolve(eq, t, 2)), 3), 's')",
     "out": "brentq: 2.414 s\nnsolve: 2.414 s"
    },
    {
     "title": "Throw: time in the air and how far",
     "note": [
      "Two answers for t: take the positive one. Declaring t positive does that for you."
     ],
     "link": [],
     "id": "throw",
     "fn": "sp.solve(y(t), t) and then x(t)",
     "for": "Solve the height equation for t, and put that t into the horizontal one. The same way works when the start is above the ground.",
     "words": "projectile kast range flight time skråt kast landing height vandret nedslag",
     "see": "solve-letter np-radians code:kinematics.py cmp:kin-projectile",
     "code": "import sympy as sp\n\nt = sp.symbols('t', positive=True)\nv0, angle, y0, g = 15, sp.rad(45), 1.5, 9.82\nx = v0 * sp.cos(angle) * t\ny = y0 + v0 * sp.sin(angle) * t - g * t**2 / 2\n\nt_land = sp.solve(y, t)[0]\nprint('t =', t_land.evalf(3), 's')\nprint('R =', x.subs(t, t_land).evalf(3), 'm')",
     "out": "t = 2.29 s\nR = 24.3 m"
    },
    {
     "title": "Collision: both speeds after an elastic hit",
     "note": [
      "The answer where the speeds are the same as before is the solution without a hit. Take the other one."
     ],
     "link": [],
     "id": "collision",
     "fn": "sp.solve([momentum, energy], [v1, v2])",
     "for": "Momentum and kinetic energy give two equations. SymPy finds both answers; one of them is \"nothing happened\".",
     "words": "elastic momentum kinetic energy stød elastisk impuls bevægelsesmængde before after",
     "see": "solve-system cmp:mom",
     "code": "import sympy as sp\n\nu = sp.symbols('u', positive=True)\nv1, v2 = sp.symbols('v1 v2')\nm1, m2 = 1, 4                        # m hits 4m, which is at rest\nmomentum = sp.Eq(m1*u, m1*v1 + m2*v2)\nenergy = sp.Eq(m1*u**2, m1*v1**2 + m2*v2**2)\nfor answer in sp.solve([momentum, energy], [v1, v2]):\n    print(answer)",
     "out": "(-3*u/5, 2*u/5)\n(u, 0)"
    },
    {
     "title": "Moment of inertia, work and other integrals with letters",
     "note": [
      "Declare lengths, masses and volumes positive. Otherwise you get long answers with conditions (Piecewise)."
     ],
     "link": [],
     "id": "letter-integral",
     "fn": "sp.integrate(f, (x, a, b))",
     "for": "Integrals where the answer is a formula: I = ∫r² dm, W = ∫F dx, W = ∫p dV, Δx = ∫v dt.",
     "words": "integral moment of inertia inertimoment work spring fjeder isothermal gas arbejde entropy",
     "see": "sp-integrate area-table",
     "code": "import sympy as sp\n\nm, L, x = sp.symbols('m L x', positive=True)\nI = sp.integrate(x**2 * m/L, (x, 0, L))            # rod about its end, dm = m/L dx\nprint('I =', I)\n\nn, R, T, V, V1, V2 = sp.symbols('n R T V V1 V2', positive=True)\nW = sp.integrate(n*R*T/V, (V, V1, V2))             # isothermal gas\nprint('W =', sp.factor(W))",
     "out": "I = L**2*m/3\nW = -R*T*n*(log(V1) - log(V2))"
    }
   ]
  },
  {
   "title": "Uncertainty",
   "part": "Recipes",
   "items": [
    {
     "title": "Uncertainty of a result, from any formula",
     "note": [
      "This is for independent inputs. If two inputs come from the same measurement, write the formula with that one measurement first."
     ],
     "link": [],
     "id": "propagation",
     "fn": "dy = sqrt(Σ (∂f/∂x · δx)²)",
     "for": "Every input has a ± and you need the ± of the answer. Works for any formula.",
     "words": "error propagation usikkerhed ophobningsloven fejlophobning plus minus partial derivative",
     "see": "propagation-quick contributions sp-diff cmp:unc-general code:uncertainty.py:propagate_symbolic",
     "code": "import sympy as sp\n\nm, a = sp.symbols('m a')\nF = m * a                                      # the formula\nvalue = {m: 1.7, a: 12}                        # tonnes, m/s^2 -> kN\ndelta = {m: 0.1, a: 1}                         # the uncertainties\n\ndF = sp.sqrt(sum((sp.diff(F, x) * delta[x])**2 for x in value))\nprint(f'F = {float(F.subs(value)):.2f} ± {float(dF.subs(value)):.2f} kN')",
     "out": "F = 20.40 ± 2.08 kN"
    },
    {
     "title": "Uncertainty of a result, the quick way",
     "note": [
      "sin, sqrt and so on must come from uncertainties.umath, not from NumPy or math.",
      "It also handles inputs that are used twice (dependent uncertainties) correctly."
     ],
     "link": [],
     "id": "propagation-quick",
     "fn": "ufloat(value, uncertainty)",
     "for": "Write each number with its ± and calculate as usual. The uncertainties package keeps track of the rest.",
     "words": "uncertainties ufloat error propagation usikkerhed quick umath plus minus",
     "see": "un-ufloat propagation cmp:unc-general",
     "code": "from uncertainties import ufloat\nfrom uncertainties.umath import sqrt\n\n# Stone thrown up from height h: time until it hits the ground\nh, v0, g = ufloat(1.60, 0.05), ufloat(4.20, 0.05), ufloat(9.82, 0.01)\nt = (v0 + sqrt(v0**2 + 2*g*h)) / g\nprint('t =', t, 's')\nprint('value:', round(t.nominal_value, 4), ' uncertainty:', round(t.std_dev, 4))",
     "out": "t = 1.141+/-0.011 s\nvalue: 1.141  uncertainty: 0.0109"
    },
    {
     "title": "Which input gives most of the uncertainty?",
     "note": [],
     "link": [],
     "id": "contributions",
     "fn": "abs(sp.diff(f, x)) * dx, for one input at a time",
     "for": "Work out |∂f/∂x|·δx for each input. The largest one matters most.",
     "words": "contribution most uncertainty bidrag størst may 2024 q2 input which",
     "see": "propagation cmp:unc-contrib code:uncertainty.py:uncertainty_contributions",
     "code": "import sympy as sp\n\nL, T = sp.symbols('L T', positive=True)\ng = 4 * sp.pi**2 * L / T**2                    # g from a pendulum\nvalue = {L: 0.98, T: 1.985}\ndelta = {L: 0.001, T: 0.005}\nfor x in value:\n    part = abs(sp.diff(g, x)) * delta[x]\n    print(x, round(float(part.subs(value)), 4))",
     "out": "L 0.01\nT 0.0495"
    }
   ]
  },
  {
   "title": "Motion, vectors and units",
   "part": "Recipes",
   "items": [
    {
     "title": "Motion with drag or a spring (simulate it)",
     "note": [
      "f gives back the derivatives in the same order as the list: [x, v] → [v, a].",
      "Set max_step or t_eval for a smooth curve. Otherwise you only get the few points it needed."
     ],
     "link": [],
     "id": "simulate",
     "fn": "solve_ivp(f, [t0, t1], [x0, v0])",
     "for": "The force changes on the way (drag, spring, pendulum), so the four equations for constant acceleration don't work.",
     "words": "differential equation ode simulation drag luftmodstand differentialligning bevægelsesligning spring numerical solve_ivp",
     "see": "sc-solve-ivp sp-dsolve cmp:eom-solve-ivp code:simulation.py:solve_motion_1d",
     "code": "import numpy as np\nfrom scipy.integrate import solve_ivp\n\nm, g, D = 80.0, 9.82, 0.25              # kg, m/s^2, drag = D*v^2\n\ndef f(t, s):\n    x, v = s\n    return [v, g - D/m * v * abs(v)]    # x' = v, v' = a\n\nsol = solve_ivp(f, [0, 30], [0, 0], max_step=0.1)\nx, v = sol.y\nprint('after 30 s: v =', round(v[-1], 1), 'm/s, fallen', round(x[-1]), 'm')\nprint('top speed from the formula:', round(np.sqrt(m*g/D), 1), 'm/s')",
     "out": "after 30 s: v = 56.1 m/s, fallen 1460 m\ntop speed from the formula: 56.1 m/s"
    },
    {
     "title": "Vectors: size, angle, dot and cross product",
     "note": [
      "The order matters: np.cross(a, b) = −np.cross(b, a). For an electron q is negative, which turns the force around."
     ],
     "link": [],
     "id": "vectors",
     "fn": "np.linalg.norm(a), np.dot(a, b), np.cross(a, b)",
     "for": "Magnetic force F = q·v×B, torque τ = r×F, work W = F·s, and the angle between two vectors.",
     "words": "vector cross product krydsprodukt prikprodukt length længde angle vinkel right hand rule magnetic force torque direction",
     "see": "np-cross np-dot np-norm np-arctan2 cmp:magforce",
     "code": "import numpy as np\n\nq = -1.6e-19                          # C, electron\nv = np.array([2e5, 0, 0])             # m/s, along +x\nB = np.array([0, 0, 0.5])             # T, along +z\nF = q * np.cross(v, B)\nprint('F =', F + 0.0, 'N')\nprint(f'size = {np.linalg.norm(F):.3g} N')\n\nforce, s = np.array([3.0, 4.0]), np.array([5.0, 0.0])\nW = np.dot(force, s)\nangle = np.degrees(np.arccos(W / (np.linalg.norm(force) * np.linalg.norm(s))))\nprint('W =', W, 'J, angle =', round(angle, 1), 'degrees')",
     "out": "F = [0.0e+00 1.6e-14 0.0e+00] N\nsize = 1.6e-14 N\nW = 15.0 J, angle = 53.1 degrees"
    },
    {
     "title": "Natural scale: which powers give a length or a time?",
     "note": [
      "One column per quantity, one row per unit. The matrix must be square: as many quantities as units."
     ],
     "link": [],
     "id": "dimensions",
     "fn": "np.linalg.solve(matrix, wanted)",
     "for": "Combine quantities into something with the unit m or s. Each unit gives one equation for the powers.",
     "words": "dimensional analysis natural scale unit dimension enheder dimensionsanalyse naturlig skala exponent matrix",
     "see": "np-linalg-solve cmp:exp-dim-matrix code:experiments.py:natural_scales_solver",
     "code": "import numpy as np\n\n#              v   g\nA = np.array([[1,  1],      # metres:  v has m^1, g has m^1\n              [-1, -2]])    # seconds: v has s^-1, g has s^-2\nlength, time = [1, 0], [0, 1]\nfor name, wanted in [('length', length), ('time', time)]:\n    a, b = np.linalg.solve(A, wanted)\n    print(f'{name}: v^{a:.0f} * g^{b:.0f}')",
     "out": "length: v^2 * g^-1\ntime: v^1 * g^-1"
    }
   ]
  },
  {
   "title": "NumPy: make arrays",
   "part": "NumPy",
   "items": [
    {
     "title": "np.array",
     "note": [
      "Decimal point, not comma: 1.5. The comma separates the numbers.",
      "4.2·10⁻³ is written 4.2e-3."
     ],
     "link": [],
     "id": "np-array",
     "fn": "np.array([1.2, 1.5, 2.2])",
     "for": "Turn a list of numbers into an array, so you can calculate with all of them at once.",
     "words": "list data input values liste tal import numpy",
     "see": "formula-on-list np-asarray err-comma",
     "code": "import numpy as np\n\nk = np.array([1.2, 1.5, 2.2])\nprint(k * 2)\nprint(k**2)\nprint(1 / k)",
     "out": "[2.4 3.  4.4]\n[1.44 2.25 4.84]\n[0.83333333 0.66666667 0.45454545]"
    },
    {
     "title": "np.linspace",
     "note": [
      "Both ends are included. 11 points give 10 steps."
     ],
     "link": [],
     "id": "np-linspace",
     "fn": "np.linspace(start, stop, number)",
     "for": "Evenly spaced numbers when you know how many you want. Used for smooth curves in a plot.",
     "words": "range evenly spaced points interval jævnt fordelt",
     "see": "np-arange plt-plot",
     "code": "import numpy as np\n\nt = np.linspace(0, 2, 5)\nprint(t)\nprint(3 + 9.82 * t)",
     "out": "[0.  0.5 1.  1.5 2. ]\n[ 3.    7.91 12.82 17.73 22.64]"
    },
    {
     "title": "np.arange",
     "note": [
      "The stop value is not included. Go a bit past it if you want it with."
     ],
     "link": [],
     "id": "np-arange",
     "fn": "np.arange(start, stop, step)",
     "for": "Evenly spaced numbers when you know the step.",
     "words": "range step steps interval skridt",
     "see": "np-linspace",
     "code": "import numpy as np\n\nprint(np.arange(0, 1, 0.25))\nprint(np.arange(0, 91, 15))",
     "out": "[0.   0.25 0.5  0.75]\n[ 0 15 30 45 60 75 90]"
    },
    {
     "title": "np.zeros, np.ones, np.full",
     "note": [],
     "link": [],
     "id": "np-zeros",
     "fn": "np.zeros(n), np.ones(n), np.full(n, value)",
     "for": "An array of a fixed length to fill in later, or the same uncertainty for every point.",
     "words": "empty start fill constant nul ens",
     "see": "np-array",
     "code": "import numpy as np\n\nprint(np.zeros(3))\nprint(np.ones(3))\nprint(np.full(4, 0.02))",
     "out": "[0. 0. 0.]\n[1. 1. 1.]\n[0.02 0.02 0.02 0.02]"
    },
    {
     "title": "Number of values: np.size, len, shape",
     "note": [],
     "link": [],
     "id": "np-size",
     "fn": "np.size(x), len(x), A.shape",
     "for": "How many measurements N there are, or how many rows and columns a table has.",
     "words": "count length number N antal længde rows columns",
     "code": "import numpy as np\n\nx = np.array([2.1, 2.3, 2.2, 2.4])\nprint(np.size(x), len(x))\nA = np.array([[1, 2, 3], [4, 5, 6]])\nprint(A.shape)          # (rows, columns)",
     "out": "4 4\n(2, 3)"
    },
    {
     "title": "Turn text or a list into numbers",
     "note": [],
     "link": [],
     "id": "np-asarray",
     "fn": "np.array(text.split(), dtype=float)",
     "for": "Numbers copied from the exam paper or a file as text, maybe with Danish commas.",
     "words": "convert string text paste copy comma komma dansk decimal split float astype",
     "see": "np-genfromtxt err-comma",
     "code": "import numpy as np\n\ntext = '1,2 1,5 2,2 2,4'\nx = np.array(text.replace(',', '.').split(), dtype=float)\nprint(x)",
     "out": "[1.2 1.5 2.2 2.4]"
    },
    {
     "title": "Join arrays or add values: np.append, np.concatenate",
     "note": [
      "x itself doesn't change. Save the result: x = np.append(x, 5)."
     ],
     "link": [],
     "id": "np-append",
     "fn": "np.append(x, value), np.concatenate([x, y])",
     "for": "Add one more measurement, or put two series together.",
     "words": "join combine add extend tilføj sæt sammen",
     "code": "import numpy as np\n\nx = np.array([1.0, 2.0])\nprint(np.append(x, 3.0))\nprint(np.concatenate([x, [7.0, 8.0]]))",
     "out": "[1. 2. 3.]\n[1. 2. 7. 8.]"
    },
    {
     "title": "Columns side by side: np.column_stack",
     "note": [],
     "link": [],
     "id": "np-column-stack",
     "fn": "np.column_stack([x, y])",
     "for": "Put lists next to each other as a table, for printing or saving.",
     "words": "table columns tabel kolonner",
     "see": "result-table np-savetxt",
     "code": "import numpy as np\n\nt = np.array([1.0, 2.0, 3.0])\nx = np.array([2.0, 8.0, 18.0])\nprint(np.column_stack([t, x]))",
     "out": "[[ 1.  2.]\n [ 2.  8.]\n [ 3. 18.]]"
    }
   ]
  },
  {
   "title": "NumPy: pick values",
   "part": "NumPy",
   "items": [
    {
     "title": "Pick values: x[0], x[-1], x[1:4]",
     "note": [
      "Counting starts at 0, so the third value is x[2].",
      "x[1:4] gives numbers 1, 2 and 3. The end is not included."
     ],
     "link": [],
     "id": "np-index",
     "fn": "x[0], x[-1], x[a:b], x[::-1]",
     "for": "First, last, a part of the list, or the list backwards.",
     "words": "index slice first last part element udvælg første sidste reverse omvendt",
     "see": "np-table-index np-mask err-index",
     "code": "import numpy as np\n\nx = np.array([10, 20, 30, 40, 50])\nprint(x[0], x[-1])\nprint(x[1:4])\nprint(x[::-1])",
     "out": "10 50\n[20 30 40]\n[50 40 30 20 10]"
    },
    {
     "title": "Pick a row or a column: A[:, 0]",
     "note": [],
     "link": [],
     "id": "np-table-index",
     "fn": "A[:, column], A[row, :], A[row, column]",
     "for": "Get one column out of a table of data, for example t and v from a file.",
     "words": "table column row kolonne række matrix 2d data",
     "see": "np-genfromtxt np-index",
     "code": "import numpy as np\n\nA = np.array([[0.0, 3.1], [1.0, 4.9], [2.0, 7.0]])\nt = A[:, 0]\nv = A[:, 1]\nprint('t =', t)\nprint('v =', v)\nprint('row 1:', A[1, :], ' one number:', A[1, 1])",
     "out": "t = [0. 1. 2.]\nv = [3.1 4.9 7. ]\nrow 1: [1.  4.9]  one number: 4.9"
    },
    {
     "title": "Pick the values that fit a condition",
     "note": [
      "Use & for \"and\", | for \"or\", and brackets round each condition."
     ],
     "link": [],
     "id": "np-mask",
     "fn": "x[x > limit], x[(x > a) & (x < b)]",
     "for": "Keep only part of the data: the time after the collision, or without a bad point.",
     "words": "filter mask condition where boolean betingelse filtrer select remove outlier",
     "see": "np-where np-index err-truth",
     "code": "import numpy as np\n\nt = np.array([0, 1, 2, 3, 4, 5])\nv = np.array([0.0, 2.1, 4.0, 6.2, 7.9, 3.0])\npart = (t >= 2) & (t < 5)\nprint(t[part])\nprint(v[part])",
     "out": "[2 3 4]\n[4.  6.2 7.9]"
    },
    {
     "title": "np.where",
     "note": [
      "np.where(x > 3)[0] gives the index numbers where the condition is true."
     ],
     "link": [],
     "id": "np-where",
     "fn": "np.where(condition, value_if_true, value_if_false)",
     "for": "A formula with two cases, such as one acceleration before t = 4 s and another after. With only a condition it gives the places.",
     "words": "if else piecewise two cases stykvis funktion betingelse",
     "see": "np-mask np-piecewise-graph",
     "code": "import numpy as np\n\nt = np.array([0, 2, 4, 6, 8])\nprint(np.where(t <= 4, 2.5, -5.0))\nprint('places with t > 4:', np.where(t > 4)[0])",
     "out": "[ 2.5  2.5  2.5 -5.  -5. ]\nplaces with t > 4: [3 4]"
    },
    {
     "title": "Largest and smallest: np.max, np.argmax",
     "note": [],
     "link": [],
     "id": "np-argmax",
     "fn": "np.max(x), np.min(x), np.argmax(x), np.argmin(x)",
     "for": "The largest value, and where it is. Use the place to look up the time that goes with it.",
     "words": "maximum minimum top peak største mindste index place hvor",
     "see": "when-value max-min",
     "code": "import numpy as np\n\nt = np.array([0.0, 1.0, 2.0, 3.0])\nh = np.array([1.5, 6.2, 8.9, 7.1])\nprint(np.max(h), 'at t =', t[np.argmax(h)])",
     "out": "8.9 at t = 2.0"
    },
    {
     "title": "The value nearest to a number",
     "note": [],
     "link": [],
     "id": "np-nearest",
     "fn": "np.argmin(np.abs(x - value))",
     "for": "Find the row in the data that is closest to, say, t = 2.5 s.",
     "words": "closest nearest nærmest lookup row find",
     "see": "np-interp np-argmax",
     "code": "import numpy as np\n\nt = np.array([0.0, 0.9, 2.1, 2.9, 4.2])\nv = np.array([3.0, 4.9, 7.1, 8.8, 11.4])\ni = np.argmin(np.abs(t - 2.4))\nprint('closest t:', t[i], ' v there:', v[i])",
     "out": "closest t: 2.1  v there: 7.1"
    },
    {
     "title": "Sort: np.sort, np.argsort",
     "note": [
      "Backwards: np.sort(x)[::-1]."
     ],
     "link": [],
     "id": "np-sort",
     "fn": "np.sort(x), np.argsort(x)",
     "for": "Put values in order, or rank the options from smallest to largest. argsort gives the order, so you can sort another list the same way.",
     "words": "order rank sorter rækkefølge smallest largest",
     "code": "import numpy as np\n\nnames = np.array(['A', 'B', 'C'])\nforce = np.array([3.2, 0.8, 1.9])\nprint(np.sort(force))\nprint(names[np.argsort(force)])",
     "out": "[0.8 1.9 3.2]\n['B' 'C' 'A']"
    }
   ]
  },
  {
   "title": "NumPy: maths",
   "part": "NumPy",
   "items": [
    {
     "title": "Square root, exponential, absolute value",
     "note": [
      "Powers are ** and not ^. e^x is np.exp(x).",
      "1/2*m*v**2 is fine, but 1/2*m means (1/2)·m. For \"divide by 2m\", write 1/(2*m)."
     ],
     "link": [],
     "id": "np-math",
     "fn": "np.sqrt(x), np.exp(x), np.abs(x), x**2, np.cbrt(x)",
     "for": "Everyday maths on one number or a whole array.",
     "words": "square root kvadratrod exponential eksponentiel power potens absolute numerisk pi cube",
     "see": "np-log np-sin err-caret",
     "code": "import numpy as np\n\nprint(round(np.sqrt(2 * 9.82 * 2.0), 2))\nprint(round(np.exp(-1), 4))\nprint(np.abs(-3.5), np.cbrt(27.0), 2**10, np.pi)",
     "out": "6.27\n0.3679\n3.5 3.0 1024 3.141592653589793"
    },
    {
     "title": "Logarithms: np.log (ln), np.log10",
     "note": [
      "np.log(x) is ln, even though it is called log. np.ln doesn't exist.",
      "The number must be positive. log(0) gives -inf and log of a negative number gives nan."
     ],
     "link": [],
     "id": "np-log",
     "fn": "np.log(x), np.log10(x)",
     "for": "np.log is the natural logarithm, ln. np.log10 is the one with base 10.",
     "words": "ln natural logarithm logaritme log10 naturlig entropy power law",
     "see": "power-law np-math err-nan",
     "code": "import numpy as np\n\nprint('ln 2 =', round(np.log(2), 4))\nprint('log10 1000 =', np.log10(1000))\n# Entropy change when 0.5 mol gas doubles its volume at constant T\nprint('dS =', round(0.5 * 8.314 * np.log(2), 2), 'J/K')",
     "out": "ln 2 = 0.6931\nlog10 1000 = 3.0\ndS = 2.88 J/K"
    },
    {
     "title": "Sine, cosine, tangent",
     "note": [
      "np.sin(30) is −0.988, not 0.5, because it reads 30 as radians. Always wrap degrees in np.radians."
     ],
     "link": [],
     "id": "np-sin",
     "fn": "np.sin(np.radians(angle)), np.cos(...), np.tan(...)",
     "for": "Parts of forces and velocities. The angle must be in radians.",
     "words": "sinus cosinus tangens angle degrees vinkel grader radianer trigonometry components komposant",
     "see": "np-radians np-arctan2 cmp:force",
     "code": "import numpy as np\n\nprint(round(np.sin(np.radians(30)), 3))\nm, g, angle = 2.0, 9.82, np.radians(25)\nprint('along the slope:', round(m*g*np.sin(angle), 2), 'N')\nprint('normal force:   ', round(m*g*np.cos(angle), 2), 'N')",
     "out": "0.5\nalong the slope: 8.3 N\nnormal force:    17.8 N"
    },
    {
     "title": "Degrees and radians",
     "note": [],
     "link": [],
     "id": "np-radians",
     "fn": "np.radians(degrees), np.degrees(radians)",
     "for": "Change between degrees and radians.",
     "words": "degrees radians grader radianer convert omregn deg2rad rpm",
     "see": "np-sin",
     "code": "import numpy as np\n\nprint(round(np.radians(180), 4))\nprint(round(np.degrees(1.0), 1))\nprint('3000 rpm =', round(3000 * 2*np.pi / 60, 1), 'rad/s')",
     "out": "3.1416\n57.3\n3000 rpm = 314.2 rad/s"
    },
    {
     "title": "Angle from sides: np.arctan2, np.arcsin, np.arccos",
     "note": [
      "y comes first. np.arctan(y/x) gives the wrong direction when x is negative.",
      "arcsin and arccos give nan when the number is outside −1 to 1. That often means the thing can't happen."
     ],
     "link": [],
     "id": "np-arctan2",
     "fn": "np.degrees(np.arctan2(y, x))",
     "for": "The direction of a vector from its x and y parts. arctan2 gets the right quadrant by itself.",
     "words": "inverse angle direction tan-1 sin-1 cos-1 arcsin arccos arctan vinkel retning",
     "see": "np-sin vectors",
     "code": "import numpy as np\n\nvx, vy = -3.0, 4.0\nprint('arctan2:', round(np.degrees(np.arctan2(vy, vx)), 1), 'degrees')\nprint('arctan: ', round(np.degrees(np.arctan(vy / vx)), 1), 'degrees (wrong quadrant)')\nprint('arcsin: ', round(np.degrees(np.arcsin(0.5)), 1), 'degrees')",
     "out": "arctan2: 126.9 degrees\narctan:  -53.1 degrees (wrong quadrant)\narcsin:  30.0 degrees"
    },
    {
     "title": "Rounding: np.round",
     "note": [
      "f'{x:.3g}' gives 3 significant figures. f'{x:.2f}' gives 2 decimals."
     ],
     "link": [],
     "id": "np-round",
     "fn": "np.round(x, decimals), f'{x:.3g}'",
     "for": "Round for the answer, not on the way.",
     "words": "decimals significant figures afrund betydende cifre digits",
     "see": "np-print",
     "code": "import numpy as np\n\nx = np.array([1.23456, 45.6789])\nprint(np.round(x, 2))\nprint(f'{0.00456789:.3g}')",
     "out": "[ 1.23 45.68]\n0.00457"
    },
    {
     "title": "Sum and running sum",
     "note": [],
     "link": [],
     "id": "np-sum",
     "fn": "np.sum(x), np.cumsum(x), np.prod(x)",
     "for": "Add everything up, or get the total so far after each value.",
     "words": "sum total add cumulative samlet læg sammen running centre of mass",
     "see": "sc-cumtrapz",
     "code": "import numpy as np\n\nm = np.array([1.0, 2.0, 2.0])        # kg\nx = np.array([0.0, 0.5, 1.25])       # m\nprint('centre of mass:', np.sum(m*x) / np.sum(m), 'm')\nprint(np.cumsum(m))",
     "out": "centre of mass: 0.7 m\n[1. 3. 5.]"
    }
   ]
  },
  {
   "title": "NumPy: statistics",
   "part": "NumPy",
   "items": [
    {
     "title": "np.mean",
     "note": [],
     "link": [],
     "id": "np-mean",
     "fn": "np.mean(x), np.average(x, weights=w)",
     "for": "The average. With weights, some values count more: w = 1/δx² for measurements with different uncertainties.",
     "words": "average middelværdi gennemsnit mean weighted vægtet median",
     "see": "series np-std",
     "code": "import numpy as np\n\nx = np.array([2.1, 2.3, 2.2])\ndx = np.array([0.1, 0.1, 0.05])\nprint(round(np.mean(x), 3))\nprint('weighted:', round(np.average(x, weights=1/dx**2), 3))",
     "out": "2.2\nweighted: 2.2"
    },
    {
     "title": "np.std",
     "note": [
      "Always write ddof=1 for measurements. Without it NumPy divides by N, and the result is too small.",
      "For what is left after a fit, ddof is the number of constants you fitted: 2 for a straight line."
     ],
     "link": [],
     "id": "np-std",
     "fn": "np.std(x, ddof=1)",
     "for": "The standard deviation: how far one measurement usually is from the mean.",
     "words": "standard deviation spread spredning standardafvigelse variance varians ddof",
     "see": "series residuals cmp:unc-n-minus-1",
     "code": "import numpy as np\n\nx = np.array([2.1, 2.3, 2.2, 2.4])\nprint('ddof=1:', round(np.std(x, ddof=1), 4), ' <- use this one')\nprint('ddof=0:', round(np.std(x), 4))",
     "out": "ddof=1: 0.1291  <- use this one\nddof=0: 0.1118"
    },
    {
     "title": "np.histogram",
     "note": [],
     "link": [],
     "id": "np-histogram",
     "fn": "counts, edges = np.histogram(x, bins=n)",
     "for": "Count how many measurements fall in each interval. To draw it, use plt.hist.",
     "words": "distribution fordeling bins count interval histogram",
     "see": "plt-hist",
     "code": "import numpy as np\n\nx = np.array([1.9, 2.0, 2.1, 2.1, 2.15, 2.18, 2.25, 2.3])\ncounts, edges = np.histogram(x, bins=3, range=(1.875, 2.325))\nprint(counts)\nprint(np.round(edges, 3))",
     "out": "[2 3 3]\n[1.875 2.025 2.175 2.325]"
    },
    {
     "title": "Random numbers: np.random.default_rng",
     "note": [
      "The number in default_rng(1) makes you get the same random numbers every time."
     ],
     "link": [],
     "id": "np-random",
     "fn": "rng = np.random.default_rng(1); rng.normal(mean, s, n)",
     "for": "Make test data with noise, or work out an uncertainty by trying many random inputs.",
     "words": "random noise monte carlo tilfældig støj normal distribution normalfordeling uniform simulate",
     "see": "np-std propagation",
     "code": "import numpy as np\n\nrng = np.random.default_rng(1)\nm = rng.normal(1.7, 0.1, 100000)\na = rng.normal(12, 1, 100000)\nF = m * a\nprint(f'F = {np.mean(F):.1f} ± {np.std(F):.1f} kN')",
     "out": "F = 20.4 ± 2.1 kN"
    }
   ]
  },
  {
   "title": "NumPy: fits and calculus on data",
   "part": "NumPy",
   "items": [
    {
     "title": "np.polyfit",
     "note": [
      "The highest power comes first: slope, then intercept. curve_fit gives them in the order you wrote in f.",
      "np.polyfit(x, y, 1, cov=True) also gives the covariance matrix, for the uncertainties."
     ],
     "link": [],
     "id": "np-polyfit",
     "fn": "a, b = np.polyfit(x, y, 1)",
     "for": "Straight line (degree 1) or parabola (degree 2) through data. The quickest fit there is.",
     "words": "regression linear fit polynomial line parabola hældning tendenslinje slope intercept",
     "see": "np-polyval line-fit power-law",
     "code": "import numpy as np\n\nt = np.array([0.0, 1.0, 2.0, 3.0, 4.0])\nv = np.array([3.1, 4.9, 7.0, 9.1, 10.9])\na, v0 = np.polyfit(t, v, 1)\nprint('a =', round(a, 3), ' v0 =', round(v0, 3))\n\np, cov = np.polyfit(t, v, 1, cov=True)\nprint('uncertainties:', np.round(np.sqrt(np.diag(cov)), 3))",
     "out": "a = 1.98  v0 = 3.04\nuncertainties: [0.035 0.085]"
    },
    {
     "title": "np.polyval",
     "note": [],
     "link": [],
     "id": "np-polyval",
     "fn": "np.polyval([a, b], x)",
     "for": "Put x into the polynomial you just fitted, to predict a value or draw the line.",
     "words": "evaluate predict polynomial line value beregn",
     "see": "np-polyfit residuals",
     "code": "import numpy as np\n\np = np.polyfit([0, 1, 2, 3], [3.0, 5.0, 7.0, 9.0], 1)\nprint(round(np.polyval(p, 5), 3))",
     "out": "13.0"
    },
    {
     "title": "np.roots",
     "note": [
      "The numbers go from the highest power down. Write 0 for a power that is missing.",
      "Answers with a j in them are complex: the equation has no real solution."
     ],
     "link": [],
     "id": "np-roots",
     "fn": "np.roots([a, b, c])",
     "for": "Solve a·x² + b·x + c = 0, or a higher power, with numbers.",
     "words": "quadratic second degree andengradsligning rødder polynomial solve nulpunkt",
     "see": "sp-solve",
     "code": "import numpy as np\n\n# 0 = 2 + 10t - 4.91t^2: when does it land?\nt = np.roots([-4.91, 10, 2])\nprint(np.round(t, 3))\nprint('lands at', round(t.max(), 3), 's')",
     "out": "[ 2.22  -0.183]\nlands at 2.22 s"
    },
    {
     "title": "Residuals: is the model good?",
     "note": [],
     "link": [],
     "id": "residuals",
     "fn": "r = y - f(x, *param)",
     "for": "Data minus fit. They should jump around 0. A curve or a slope in them means the formula is wrong.",
     "words": "residual model check good fit afvigelse r2 goodness forklaringsgrad",
     "see": "line-fit np-std cmp:exp-residuals code:experiments.py:plot_residuals",
     "code": "import numpy as np\n\nx = np.array([0.0, 1.0, 2.0, 3.0, 4.0])\ny = np.array([3.1, 4.9, 7.0, 9.1, 10.9])\np = np.polyfit(x, y, 1)\nr = y - np.polyval(p, x)\nprint('residuals =', np.round(r, 2))\nprint('spread    =', round(np.std(r, ddof=2), 3))\nprint('R^2       =', round(1 - np.sum(r**2) / np.sum((y - np.mean(y))**2), 4))",
     "out": "residuals = [ 0.06 -0.12 -0.    0.12 -0.06]\nspread    = 0.11\nR^2       = 0.9991"
    },
    {
     "title": "np.interp",
     "note": [
      "x must go upwards. Outside the table it just gives the first or last value, with no warning."
     ],
     "link": [],
     "id": "np-interp",
     "fn": "np.interp(x_new, x, y)",
     "for": "Read a value between two points of a table, on the straight line between them.",
     "words": "interpolate between table steam aflæs mellem interpolation lookup",
     "see": "when-value np-nearest",
     "code": "import numpy as np\n\nt = np.array([0.0, 1.0, 2.0, 3.0])\nv = np.array([3.0, 5.0, 7.1, 9.0])\nprint(round(np.interp(1.5, t, v), 3))",
     "out": "6.05"
    },
    {
     "title": "A graph made of straight pieces",
     "note": [],
     "link": [],
     "id": "np-piecewise-graph",
     "fn": "np.interp(t, t_corners, v_corners)",
     "for": "Type in only the corners of the graph from the exam paper, and get v at any time, the slope and the area.",
     "words": "piecewise graph corners straight lines stykvis lineær graf knæk v(t)",
     "see": "area-table np-interp sc-cumtrapz",
     "code": "import numpy as np\nfrom scipy.integrate import trapezoid\n\ntc = np.array([0.0, 4.0, 10.0])        # corners\nvc = np.array([0.0, 12.0, 12.0])\nt = np.linspace(0, 7, 7001)            # many points, up to the time asked for\nv = np.interp(t, tc, vc)\nprint('v at t = 2:', np.interp(2, tc, vc))\nprint('slopes a =', np.diff(vc) / np.diff(tc))\nprint('x at t = 7:', round(trapezoid(v, t), 2) + 6)       # started at x = 6",
     "out": "v at t = 2: 6.0\nslopes a = [3. 0.]\nx at t = 7: 66.0"
    },
    {
     "title": "np.gradient",
     "note": [
      "y first, then x. Without x it assumes that the points are 1 apart."
     ],
     "link": [],
     "id": "np-gradient",
     "fn": "np.gradient(y, x)",
     "for": "Slope at every point of the data.",
     "words": "derivative slope differentiate afledt hældning numerical",
     "see": "slope-table np-diff",
     "code": "import numpy as np\n\nt = np.linspace(0, 0.4, 5)                       # s\nflux = np.array([0.0, 0.02, 0.04, 0.02, 0.0])    # Wb\nprint('emf =', np.round(-np.gradient(flux, t), 3) + 0.0, 'V')",
     "out": "emf = [-0.2 -0.2  0.   0.2  0.2] V"
    },
    {
     "title": "np.diff",
     "note": [
      "The result has one value fewer than the list."
     ],
     "link": [],
     "id": "np-diff",
     "fn": "np.diff(x)",
     "for": "The change from each value to the next. np.diff(x)/np.diff(t) is the average speed in each interval.",
     "words": "difference delta change forskel ændring interval average velocity",
     "see": "np-gradient slope-table",
     "code": "import numpy as np\n\nx = np.array([0.0, 2.0, 8.0, 12.0])\nprint(np.diff(x))",
     "out": "[2. 6. 4.]"
    },
    {
     "title": "np.trapezoid",
     "note": [
      "It is called np.trapz in NumPy before version 2, and np.trapezoid from version 2. SciPy's trapezoid works with both, so use that one if you are unsure."
     ],
     "link": [],
     "id": "np-trapezoid",
     "fn": "np.trapezoid(y, x)",
     "for": "Area under data, the same as SciPy's trapezoid.",
     "words": "trapz integrate area areal integral numerical",
     "see": "sc-trapezoid area-table err-attribute",
     "code": "import numpy as np\n\nprint(np.trapezoid([10, 10, 0], [0, 4, 10]))",
     "out": "70.0"
    }
   ]
  },
  {
   "title": "NumPy: vectors and matrices",
   "part": "NumPy",
   "items": [
    {
     "title": "Length of a vector: np.linalg.norm",
     "note": [
      "a/np.linalg.norm(a) is the unit vector, which only gives the direction."
     ],
     "link": [],
     "id": "np-norm",
     "fn": "np.linalg.norm(a)",
     "for": "The size of a vector: speed from vx and vy, or a distance between two points.",
     "words": "magnitude length size længde størrelse pythagoras distance speed hypot unit vector enhedsvektor",
     "see": "vectors",
     "code": "import numpy as np\n\nv = np.array([3.0, 4.0])\nprint(np.linalg.norm(v))\nprint('unit vector:', v / np.linalg.norm(v))\nA, B = np.array([1.0, 2.0]), np.array([4.0, 6.0])\nprint('distance:', np.linalg.norm(B - A))",
     "out": "5.0\nunit vector: [0.6 0.8]\ndistance: 5.0"
    },
    {
     "title": "np.dot",
     "note": [
      "a*b multiplies one by one and gives an array. That is not the dot product."
     ],
     "link": [],
     "id": "np-dot",
     "fn": "np.dot(a, b) or a @ b",
     "for": "Dot product: work W = F·s, flux Φ = B·A, and angles between vectors.",
     "words": "dot scalar product prikprodukt skalarprodukt work flux",
     "see": "vectors np-cross",
     "code": "import numpy as np\n\nF = np.array([3.0, 4.0, 0.0])\ns = np.array([2.0, 5.0, 1.0])\nprint(np.dot(F, s))",
     "out": "26.0"
    },
    {
     "title": "np.cross",
     "note": [
      "Give both vectors three numbers, with 0 for z when everything is in the plane."
     ],
     "link": [],
     "id": "np-cross",
     "fn": "np.cross(a, b)",
     "for": "Cross product: τ = r×F, L = r×p, F = q·v×B, F = I·L×B.",
     "words": "cross vector product krydsprodukt torque kraftmoment angular momentum impulsmoment magnetic lorentz",
     "see": "vectors sp-matrix",
     "code": "import numpy as np\n\nr = np.array([2.0, 0.0, 0.0])      # m\nF = np.array([1.0, 5.0, 0.0])      # N\nprint('torque =', np.cross(r, F), 'N m  (+z: anticlockwise)')",
     "out": "torque = [ 0.  0. 10.] N m  (+z: anticlockwise)"
    },
    {
     "title": "Field from several point charges",
     "note": [],
     "link": [],
     "id": "point-charges",
     "fn": "E = sum of k·q·r/|r|³ over the charges",
     "for": "Add up vectors in a loop: E-field, gravity, or force from several sources.",
     "words": "superposition loop electric field point charge coulomb elektrisk felt ladning punktladning gravitation sum vector",
     "see": "np-norm cmp:efield code:electric.py",
     "code": "import numpy as np\n\nk = 8.99e9\ncharges = [(2e-9, [0.0, 0.0]), (-2e-9, [0.10, 0.0])]     # (q, place)\nP = np.array([0.05, 0.05])\n\nE = np.zeros(2)\nfor q, place in charges:\n    r = P - np.array(place)                 # from the charge to P\n    E += k * q * r / np.linalg.norm(r)**3\nprint('E =', np.round(E), 'V/m, size', round(np.linalg.norm(E)), 'V/m')",
     "out": "E = [5086.    0.] V/m, size 5086 V/m"
    },
    {
     "title": "np.linalg.solve",
     "note": [
      "One row per equation, one column per unknown, and the right-hand sides in b.",
      "\"Singular matrix\" means two of the equations say the same thing."
     ],
     "link": [],
     "id": "np-linalg-solve",
     "fn": "np.linalg.solve(A, b)",
     "for": "Several linear equations with numbers: circuits with Kirchhoff's laws, force balance, natural scales.",
     "words": "linear equations system matrix ligningssystem kirchhoff circuit kredsløb unknowns lineær",
     "see": "solve-system sp-linsolve dimensions",
     "code": "import numpy as np\n\n# I1 = I2 + I3,  8 = 4*I1 + 4*I2,  0 = 4*I2 - 8*I3\nA = np.array([[1, -1, -1],\n              [4,  4,  0],\n              [0,  4, -8]])\nb = np.array([0, 8, 0])\nprint(np.round(np.linalg.solve(A, b), 3), 'A')",
     "out": "[1.2 0.8 0.4] A"
    },
    {
     "title": "np.diag",
     "note": [],
     "link": [],
     "id": "np-diag",
     "fn": "np.sqrt(np.diag(cov))",
     "for": "The numbers on the diagonal of a matrix. After curve_fit this gives the uncertainty of each constant.",
     "words": "diagonal covariance kovarians uncertainty curve_fit",
     "see": "line-fit sc-curve-fit",
     "code": "import numpy as np\n\ncov = np.array([[0.01, 0.003], [0.003, 0.04]])\nprint(np.sqrt(np.diag(cov)))",
     "out": "[0.1 0.2]"
    }
   ]
  },
  {
   "title": "NumPy: files and printing",
   "part": "NumPy",
   "items": [
    {
     "title": "Read a text or CSV file: np.genfromtxt",
     "note": [
      "Danish files often use ; between columns and , as decimal: use delimiter=';', and decimal comma as in the second example.",
      "Lots of nan in the result means the wrong delimiter, or text in the column.",
      "Excel files need pandas: pd.read_excel('data.xlsx')."
     ],
     "link": [],
     "id": "np-genfromtxt",
     "fn": "np.genfromtxt('data.csv', delimiter=',', skip_header=1)",
     "for": "Get columns of numbers out of a file. The file must be in the same folder as your code.",
     "words": "load file csv txt import data read indlæs fil loadtxt semicolon",
     "see": "np-table-index np-asarray py-files code:data_files.py:read_table",
     "code": "import io\nimport numpy as np\n\n# io.StringIO plays the part of a file here. With a real file, write its name instead: 'data.csv'\nfile = io.StringIO('t,v\\n0,3.1\\n1,4.9\\n2,7.0')\ndata = np.genfromtxt(file, delimiter=',', skip_header=1)\nt, v = data[:, 0], data[:, 1]\nprint('v =', v)\n\ndanish = 't;v\\n0,5;3,1\\n1,5;4,9'          # with a real file: open('data.csv').read()\ndata = np.genfromtxt(io.StringIO(danish.replace(',', '.')), delimiter=';', skip_header=1)\nprint(data)",
     "out": "v = [3.1 4.9 7. ]\n[[0.5 3.1]\n [1.5 4.9]]"
    },
    {
     "title": "Save to a file: np.savetxt",
     "note": [],
     "link": [],
     "id": "np-savetxt",
     "fn": "np.savetxt('out.csv', table, delimiter=',', header='t,v')",
     "for": "Save your results as a file that Excel can open.",
     "words": "write export save gem file csv fil",
     "see": "np-column-stack",
     "code": "import io\nimport numpy as np\n\ntable = np.column_stack([[0.0, 1.0], [3.1, 4.9]])\nout = io.StringIO()                        # a real file: 'out.csv'\nnp.savetxt(out, table, delimiter=',', header='t,v', comments='', fmt='%.3f')\nprint(out.getvalue())",
     "out": "t,v\n0.000,3.100\n1.000,4.900"
    },
    {
     "title": "Print numbers nicely",
     "note": [
      ".2f gives 2 decimals, .3e gives powers of ten, .3g gives 3 significant figures.",
      "Output such as np.float64(2.5) is just the number 2.5. Use print() or float() to get rid of it."
     ],
     "link": [],
     "id": "np-print",
     "fn": "print(f'{x:.2f}'), print(f'{x:.3e}')",
     "for": "Choose decimals, powers of ten or significant figures in the output.",
     "words": "format f-string decimals scientific notation udskriv print tierpotens significant figures cifre set_printoptions",
     "see": "np-round result-table",
     "code": "import numpy as np\n\nx = 271234.567\nprint(f'{x:.2f}')\nprint(f'{x:.2e}')\nprint(f'{x:.3g}')\nnp.set_printoptions(precision=3, suppress=True)      # for all arrays from here on\nprint(np.array([0.000123456, 1.23456, 123.456]))",
     "out": "271234.57\n2.71e+05\n2.71e+05\n[  0.      1.235 123.456]"
    }
   ]
  },
  {
   "title": "SymPy: letters and numbers",
   "part": "SymPy",
   "items": [
    {
     "title": "sp.symbols",
     "note": [
      "Without this line you get NameError.",
      "positive=True is a good habit for masses, lengths and times: sqrt(x**2) becomes x. Leave it out for things that can be negative, such as a speed after a collision.",
      "Don't write m = 3 afterwards: that replaces the letter with a number. Put numbers in with subs."
     ],
     "link": [],
     "id": "sp-symbols",
     "fn": "m, v = sp.symbols('m v', positive=True)",
     "for": "Tell Python which names are letters. This is always the first step in SymPy.",
     "words": "variables letters define bogstaver variable symboler positive real assumption",
     "see": "sp-subs sp-eq err-name",
     "code": "import sympy as sp\n\nm, v = sp.symbols('m v', positive=True)\nK = m * v**2 / 2\nprint('K =', K)\nprint(sp.sqrt(v**2))\n\nalpha, w0 = sp.symbols('alpha omega_0')      # Greek letters and indices by name\nprint(alpha * w0)",
     "out": "K = m*v**2/2\nv\nalpha*omega_0"
    },
    {
     "title": "Fractions: sp.Rational",
     "note": [
      "1/2*m gives 0.5*m. m/2 is exact, because m is a letter.",
      "sp.nsimplify(0.7083333333, rational=True, tolerance=1e-6) turns a decimal back into a fraction."
     ],
     "link": [],
     "id": "sp-rational",
     "fn": "sp.Rational(1, 2)",
     "for": "Keep a fraction exact, so the answer is 1/2 and not 0.5.",
     "words": "fraction brøk exact half decimal nsimplify",
     "see": "sp-evalf",
     "code": "import sympy as sp\n\nprint(sp.Rational(1, 3) + sp.Rational(1, 2))\nprint(sp.nsimplify(0.9444444444, rational=True, tolerance=1e-6))",
     "out": "5/6\n17/18"
    },
    {
     "title": "Put numbers in: subs",
     "note": [
      "The formula itself is not changed. Save the result if you need it: E2 = E.subs(...).",
      "The { } need the letters themselves, not their names in quotes."
     ],
     "link": [],
     "id": "sp-subs",
     "fn": "expr.subs({m: 2, v: 3})",
     "for": "Replace letters with numbers, or with other letters or formulas.",
     "words": "insert values substitute indsæt værdier replace numbers tal",
     "see": "sp-evalf sp-lambdify",
     "code": "import sympy as sp\n\nm, v, p = sp.symbols('m v p', positive=True)\nK = m * v**2 / 2\nprint(K.subs({m: 2, v: 3}))\nprint(K.subs(v, p/m))",
     "out": "9\np**2/(2*m)"
    },
    {
     "title": "Get a decimal number: evalf, float",
     "note": [
      "evalf(3) means 3 significant figures, not 3 decimals.",
      "float() only works when there are no letters left."
     ],
     "link": [],
     "id": "sp-evalf",
     "fn": "expr.evalf(3), float(expr)",
     "for": "Turn an exact answer such as sqrt(2)·π/3 into a decimal number.",
     "words": "decimal number numerical N approximate decimaltal kommatal round significant",
     "see": "sp-subs np-round err-float",
     "code": "import sympy as sp\n\nx = sp.sqrt(2) * sp.pi / 3\nprint(x)\nprint(x.evalf(3))\nprint(float(x))",
     "out": "sqrt(2)*pi/3\n1.48\n1.480960979386122"
    },
    {
     "title": "Functions and constants in SymPy",
     "note": [
      "sp.log is ln. Angles are in radians: sp.rad(30) turns degrees into radians.",
      "sp.oo (two small o's) is infinity."
     ],
     "link": [],
     "id": "sp-functions",
     "fn": "sp.sin, sp.sqrt, sp.exp, sp.log, sp.pi, sp.oo",
     "for": "With letters, use SymPy's own versions: sp.sin and not np.sin.",
     "words": "sin cos tan sqrt exp log ln pi infinity uendelig degrees rad funktioner asin atan2 abs",
     "see": "sp-symbols err-ufunc np-sin",
     "code": "import sympy as sp\n\nx = sp.symbols('x')\nprint(sp.sin(sp.rad(60)), sp.cos(sp.pi/3), sp.exp(1), sp.log(sp.E))\nprint(sp.deg(sp.asin(sp.Rational(1, 2))), 'degrees')\nprint(sp.sqrt(12), sp.sin(x)**2)",
     "out": "sqrt(3)/2 1/2 E 1\n30 degrees\n2*sqrt(3) sin(x)**2"
    },
    {
     "title": "From SymPy to NumPy: sp.lambdify",
     "note": [
      "Several inputs: sp.lambdify([x, y], expr, 'numpy').",
      "Put the other letters in with subs first, so only x is left."
     ],
     "link": [],
     "id": "sp-lambdify",
     "fn": "f = sp.lambdify(x, expr, 'numpy')",
     "for": "Turn a formula with letters into a function that takes a whole array, to calculate many values or plot it.",
     "words": "convert function array plot many values list funktion numpy lambdify",
     "see": "sp-subs formula-on-list plt-plot",
     "code": "import numpy as np\nimport sympy as sp\n\nL, g = sp.symbols('L g', positive=True)\nT = 2 * sp.pi * sp.sqrt(L/g)\nf = sp.lambdify(L, T.subs(g, 9.82), 'numpy')\nprint(np.round(f(np.array([0.0, 0.25, 0.50])), 3))",
     "out": "[0.    1.003 1.418]"
    },
    {
     "title": "Pretty output: sp.pprint, display",
     "note": [
      "display(expr) only works in Jupyter, and looks best. sp.pprint works everywhere."
     ],
     "link": [],
     "id": "sp-pprint",
     "fn": "display(expr), sp.pprint(expr), sp.latex(expr)",
     "for": "Show a formula with real fractions and roots, so it's easier to compare with the options.",
     "words": "print show formula display nice latex vis pænt jupyter",
     "see": "compare-options",
     "code": "import sympy as sp\n\nm, v, r = sp.symbols('m v r', positive=True)\nsp.pprint(m * v**2 / r, use_unicode=True)\nprint(sp.latex(m * v**2 / r))",
     "out": "   2\nm⋅v \n────\n r  \n\\frac{m v^{2}}{r}"
    }
   ]
  },
  {
   "title": "SymPy: rewrite a formula",
   "part": "SymPy",
   "items": [
    {
     "title": "sp.simplify",
     "note": [],
     "link": [],
     "id": "sp-simplify",
     "fn": "sp.simplify(expr)",
     "for": "Make a long answer shorter. Also the way to check that two formulas are the same: the difference becomes 0.",
     "words": "reduce shorten forenkl reducer reduktion simplify trigsimp",
     "see": "compare-options sp-factor sp-expand",
     "code": "import sympy as sp\n\nx, m, g, L = sp.symbols('x m g L', positive=True)\nprint(sp.simplify(sp.sin(x)**2 + sp.cos(x)**2))\nprint(sp.simplify((m*g*L + 3*m*g*L) / (2*m*L)))",
     "out": "1\n2*g"
    },
    {
     "title": "sp.expand",
     "note": [],
     "link": [],
     "id": "sp-expand",
     "fn": "sp.expand(expr)",
     "for": "Multiply out brackets.",
     "words": "multiply out brackets gang ud parentes",
     "see": "sp-factor",
     "code": "import sympy as sp\n\nv0, a, t = sp.symbols('v0 a t')\nprint(sp.expand((v0 + a*t)**2))",
     "out": "a**2*t**2 + 2*a*t*v0 + v0**2"
    },
    {
     "title": "sp.factor",
     "note": [],
     "link": [],
     "id": "sp-factor",
     "fn": "sp.factor(expr)",
     "for": "Put common factors outside brackets, the way answers in the exam are usually written.",
     "words": "factorise common factor faktoriser sæt uden for parentes",
     "see": "sp-expand sp-collect",
     "code": "import sympy as sp\n\nm, g, h, L = sp.symbols('m g h L')\nprint(sp.factor(m*g*h + m*g*L))",
     "out": "g*m*(L + h)"
    },
    {
     "title": "sp.collect, sp.together, sp.apart",
     "note": [],
     "link": [],
     "id": "sp-collect",
     "fn": "sp.collect(expr, x), sp.together(expr)",
     "for": "Gather everything with x in it, or put fractions over one denominator.",
     "words": "collect terms common denominator fællesnævner saml led fraction brøk apart",
     "see": "sp-factor",
     "code": "import sympy as sp\n\nx, a, b, R1, R2 = sp.symbols('x a b R1 R2')\nprint(sp.collect(a*x + b*x + a, x))\nprint(sp.together(1/R1 + 1/R2))",
     "out": "a + x*(a + b)\n(R1 + R2)/(R1*R2)"
    },
    {
     "title": "Left and right side of an equation",
     "note": [],
     "link": [],
     "id": "sp-lhs",
     "fn": "eq.lhs, eq.rhs",
     "for": "Take one side out of an equation, for example the solution from dsolve.",
     "words": "side equation left right venstre højre",
     "see": "sp-eq sp-dsolve",
     "code": "import sympy as sp\n\nF, m, a = sp.symbols('F m a')\neq = sp.Eq(F, m*a)\nprint(eq.lhs, ' and ', eq.rhs)",
     "out": "F  and  a*m"
    }
   ]
  },
  {
   "title": "SymPy: solve equations",
   "part": "SymPy",
   "items": [
    {
     "title": "sp.Eq",
     "note": [
      "sp.solve also takes an expression without Eq, and then sets it equal to 0."
     ],
     "link": [],
     "id": "sp-eq",
     "fn": "sp.Eq(left, right)",
     "for": "Write an equation. One = gives a name to something, so it can't be used for \"is equal to\".",
     "words": "equation equals ligning lig med",
     "see": "sp-solve",
     "code": "import sympy as sp\n\nF, m, a = sp.symbols('F m a', positive=True)\nnewton2 = sp.Eq(F, m*a)\nprint(newton2)\nprint(sp.solve(newton2, a))",
     "out": "Eq(F, a*m)\n[F/m]"
    },
    {
     "title": "sp.solve",
     "note": [
      "You get a list. An empty list [] means no solution, often because positive=True ruled it out.",
      "If it takes forever, put the numbers in first or use sp.nsolve."
     ],
     "link": [],
     "id": "sp-solve",
     "fn": "sp.solve(equation, x), sp.solve([eq1, eq2], [x, y], dict=True)",
     "for": "Find an unknown, in letters or numbers.",
     "words": "isolate unknown equation solve løs ligning isoler ubekendt quadratic root",
     "see": "solve-letter solve-system sp-nsolve err-empty",
     "code": "import sympy as sp\n\nx = sp.symbols('x')\nprint(sp.solve(x**2 - 5*x + 6, x))\n\nv, r, G, M, m = sp.symbols('v r G M m', positive=True)\nprint(sp.solve(sp.Eq(G*M*m/r**2, m*v**2/r), v))      # speed in a circular orbit",
     "out": "[2, 3]\n[sqrt(G)*sqrt(M)/sqrt(r)]"
    },
    {
     "title": "sp.nsolve",
     "note": [
      "Another guess can give another solution.",
      "For two unknowns: sp.nsolve([eq1, eq2], [x, y], [1, 1])."
     ],
     "link": [],
     "id": "sp-nsolve",
     "fn": "sp.nsolve(equation, x, guess)",
     "for": "Search for the number when sp.solve can't do it.",
     "words": "numerical root guess numerisk nulpunkt transcendental",
     "see": "solve-numeric sc-brentq",
     "code": "import sympy as sp\n\nx = sp.symbols('x')\nprint(round(sp.nsolve(sp.cos(x) - x, x, 1), 4))",
     "out": "0.7391"
    },
    {
     "title": "sp.linsolve",
     "note": [],
     "link": [],
     "id": "sp-linsolve",
     "fn": "sp.linsolve([eq1, eq2], x, y)",
     "for": "Linear equations with letters, such as the currents in a circuit.",
     "words": "linear system circuit kirchhoff currents kredsløb strøm lineær",
     "see": "solve-system np-linalg-solve",
     "code": "import sympy as sp\n\nU, R1, R2 = sp.symbols('U R1 R2', positive=True)\nI, U2 = sp.symbols('I U2')\nanswer = sp.linsolve([sp.Eq(U, R1*I + U2), sp.Eq(U2, R2*I)], I, U2)\nprint(list(answer)[0])",
     "out": "(U/(R1 + R2), R2*U/(R1 + R2))"
    },
    {
     "title": "Remove an unknown you don't need",
     "note": [],
     "link": [],
     "id": "sp-eliminate",
     "fn": "sp.solve([eq1, eq2], [wanted, not_needed], dict=True)",
     "for": "You know p and not v, or T isn't given. Solve for both and read off only the one you want.",
     "words": "eliminate combine formulas eliminer unknown without time uden tid derive formula",
     "see": "solve-system",
     "code": "import sympy as sp\n\nx, t = sp.symbols('x t')\nv, v0, a = sp.symbols('v v0 a', positive=True)\nsol = sp.solve([sp.Eq(v, v0 + a*t), sp.Eq(x, v0*t + a*t**2/2)], [x, t], dict=True)[0]\nprint('x =', sp.simplify(sol[x]))",
     "out": "x = (v - v0)*(v + v0)/(2*a)"
    }
   ]
  },
  {
   "title": "SymPy: calculus",
   "part": "SymPy",
   "items": [
    {
     "title": "sp.diff",
     "note": [
      "The last number says how many times: sp.diff(x, t, 2) is the acceleration."
     ],
     "link": [],
     "id": "sp-diff",
     "fn": "sp.diff(f, x), sp.diff(f, x, 2)",
     "for": "Differentiate: v = dx/dt, a = d²x/dt², F = −dU/dx, emf = −dΦ/dt, and ∂f/∂x in error propagation.",
     "words": "derivative differentiate slope differentier afledt partial induced voltage force from potential",
     "see": "propagation max-min slope-table",
     "code": "import sympy as sp\n\nt = sp.symbols('t')\nx = 2*t**3 - 2*t**2 + 5\nprint('v =', sp.diff(x, t))\nprint('a =', sp.diff(x, t, 2))\nprint('v at t = 3:', sp.diff(x, t).subs(t, 3))\n\nB0, A, w = sp.symbols('B_0 A omega')\nprint('emf =', -sp.diff(B0*A*sp.cos(w*t), t))",
     "out": "v = 6*t**2 - 4*t\na = 4*(3*t - 1)\nv at t = 3: 42\nemf = A*B_0*omega*sin(omega*t)"
    },
    {
     "title": "sp.integrate",
     "note": [
      "Without limits SymPy leaves out the + C. Add your start value yourself."
     ],
     "link": [],
     "id": "sp-integrate",
     "fn": "sp.integrate(f, x), sp.integrate(f, (x, a, b))",
     "for": "Integrate, with or without limits: Δx = ∫v dt, W = ∫F dx, W = ∫p dV.",
     "words": "integral area antiderivative stamfunktion integrer limits grænser arbejde",
     "see": "letter-integral area-table sc-quad",
     "code": "import sympy as sp\n\nk, x, x1 = sp.symbols('k x x1', positive=True)\nprint('W =', sp.integrate(k*x, (x, 0, x1)))\n\nt = sp.symbols('t')\nv = 3*t**2 + 2\nprint('without limits:', sp.integrate(v, t))\nprint('from 0 to 2:   ', sp.integrate(v, (t, 0, 2)))",
     "out": "W = k*x1**2/2\nwithout limits: t**3 + 2*t\nfrom 0 to 2:    12"
    },
    {
     "title": "sp.dsolve",
     "note": [
      "The unknown is a function: v = sp.Function('v'), and then v(t).",
      "If it can't be solved with a formula, use solve_ivp."
     ],
     "link": [],
     "id": "sp-dsolve",
     "fn": "sp.dsolve(equation, v(t), ics={v(0): v0})",
     "for": "Find a formula for the motion from a differential equation, for example drag proportional to v.",
     "words": "differential equation ode differentialligning drag exponential spring oscillation initial conditions begyndelsesbetingelse",
     "see": "simulate sc-solve-ivp sp-lhs",
     "code": "import sympy as sp\n\nt, m, g, k = sp.symbols('t m g k', positive=True)\nv = sp.Function('v')\neq = sp.Eq(m * v(t).diff(t), m*g - k*v(t))\nsol = sp.dsolve(eq, v(t), ics={v(0): 0})\nprint('v(t) =', sp.simplify(sol.rhs))",
     "out": "v(t) = g*m/k - g*m*exp(-k*t/m)/k"
    },
    {
     "title": "sp.limit",
     "note": [],
     "link": [],
     "id": "sp-limit",
     "fn": "sp.limit(f, x, sp.oo)",
     "for": "What happens after a long time, far away, or when a mass is very large? Good for checking an answer.",
     "words": "limit infinity long time grænseværdi uendelig extreme case check terminal velocity",
     "see": "sp-dsolve sp-series",
     "code": "import sympy as sp\n\nt, m, g, k = sp.symbols('t m g k', positive=True)\nv = m*g/k * (1 - sp.exp(-k*t/m))\nprint('top speed:', sp.limit(v, t, sp.oo))",
     "out": "top speed: g*m/k"
    },
    {
     "title": "sp.series",
     "note": [
      ".removeO() takes away the O(x**4) at the end, so you can calculate with the rest."
     ],
     "link": [],
     "id": "sp-series",
     "fn": "sp.series(f, x, 0, n)",
     "for": "A simple formula that is good for small x, such as sin θ ≈ θ for a pendulum.",
     "words": "taylor approximation small angle tilnærmelse små vinkler rækkeudvikling",
     "see": "sp-limit",
     "code": "import sympy as sp\n\nx = sp.symbols('x')\nprint(sp.series(sp.sin(x), x, 0, 4))\nprint(sp.series(sp.sqrt(1 + x), x, 0, 2).removeO())",
     "out": "x - x**3/6 + O(x**4)\nx/2 + 1"
    },
    {
     "title": "Formulas with several cases: sp.Piecewise",
     "note": [],
     "link": [],
     "id": "sp-piecewise",
     "fn": "sp.Piecewise((f1, x < a), (f2, True))",
     "for": "A force or acceleration that is different in two intervals.",
     "words": "piecewise two cases stykvis interval if",
     "see": "np-where",
     "code": "import sympy as sp\n\nt = sp.symbols('t')\nv = sp.Piecewise((2*t, t < 4), (8 - 2*(t - 4), True))      # up to 8 m/s, then braking\nprint('distance:', sp.integrate(v, (t, 0, 6)), 'm')",
     "out": "distance: 28 m"
    }
   ]
  },
  {
   "title": "SymPy: vectors",
   "part": "SymPy",
   "items": [
    {
     "title": "sp.Matrix",
     "note": [],
     "link": [],
     "id": "sp-matrix",
     "fn": "a = sp.Matrix([x, y, z]); a.dot(b), a.cross(b), a.norm()",
     "for": "Vectors with letters: torque, magnetic force and work as formulas.",
     "words": "vector matrix cross dot norm krydsprodukt prikprodukt vektor component",
     "see": "np-cross vectors",
     "code": "import sympy as sp\n\nq, v, B = sp.symbols('q v B', positive=True)\nvelocity = sp.Matrix([v, 0, 0])\nfield = sp.Matrix([0, 0, B])\nF = q * velocity.cross(field)\nprint(F)\nprint('size:', F.norm())\nprint('dot:', velocity.dot(field))",
     "out": "Matrix([[0], [-B*q*v], [0]])\nsize: B*q*v\ndot: 0"
    }
   ]
  },
  {
   "title": "SciPy: fits, integrals and simulation",
   "part": "SciPy, plots and ±",
   "items": [
    {
     "title": "curve_fit",
     "note": [
      "sigma=dy uses the uncertainty of each point. absolute_sigma=True says that they are real uncertainties and not just weights."
     ],
     "link": [],
     "id": "sc-curve-fit",
     "fn": "param, cov = curve_fit(f, x, y, p0=None, sigma=dy, absolute_sigma=True)",
     "for": "Fit your own formula to data. The first input of f must be x, and the rest are the constants to find.",
     "words": "regression fit model parameters konstanter tilpasning covariance sigma weighted",
     "see": "line-fit any-fit np-diag cmp:exp-fit-check",
     "code": "import numpy as np\nfrom scipy.optimize import curve_fit\n\nh = np.array([0.50, 1.00, 1.50, 2.00])           # m\nt = np.array([0.320, 0.450, 0.554, 0.637])       # s\ndt = np.full(4, 0.005)\n\ndef f(h, g):\n    return np.sqrt(2*h/g)\n\nparam, cov = curve_fit(f, h, t, p0=[10], sigma=dt, absolute_sigma=True)\nprint(f'g = {param[0]:.2f} ± {np.sqrt(cov[0, 0]):.2f} m/s^2')",
     "out": "g = 9.83 ± 0.10 m/s^2"
    },
    {
     "title": "trapezoid",
     "note": [
      "y first, then x. If x goes down (a gas being compressed), the area is negative, which is right for W."
     ],
     "link": [],
     "id": "sc-trapezoid",
     "fn": "trapezoid(y, x)",
     "for": "Area under data points.",
     "words": "area integral numerical areal trapz work p V",
     "see": "area-table sc-cumtrapz np-trapezoid",
     "code": "import numpy as np\nfrom scipy.integrate import trapezoid\n\nV = np.array([1.0, 2.0, 3.0]) * 1e-3          # L -> m^3\np = np.array([2.0, 1.5, 1.0]) * 1e5           # Pa\nprint('W =', round(trapezoid(p, V), 3), 'J')",
     "out": "W = 300.0 J"
    },
    {
     "title": "cumulative_trapezoid",
     "note": [
      "initial=0 makes the result as long as the list. Then add the start value."
     ],
     "link": [],
     "id": "sc-cumtrapz",
     "fn": "cumulative_trapezoid(y, x, initial=0)",
     "for": "The area so far at every point: from a table of a(t) to v(t), and once more to x(t).",
     "words": "running integral velocity from acceleration position from velocity a(t) v(t) x(t) kumuleret stamfunktion sensor data",
     "see": "area-table slope-table np-sum",
     "code": "import numpy as np\nfrom scipy.integrate import cumulative_trapezoid\n\nt = np.array([0.0, 1.0, 2.0, 3.0, 4.0])\na = np.array([2.0, 2.0, 2.0, -2.0, -6.0])\nv = 5.0 + cumulative_trapezoid(a, t, initial=0)       # v0 = 5 m/s\nx = 0.0 + cumulative_trapezoid(v, t, initial=0)\nprint('v =', v)\nprint('x =', x)",
     "out": "v = [5. 7. 9. 9. 5.]\nx = [ 0.  6. 14. 23. 30.]"
    },
    {
     "title": "quad",
     "note": [
      "You get two numbers. The second is how far off it may be."
     ],
     "link": [],
     "id": "sc-quad",
     "fn": "value, error = quad(f, a, b)",
     "for": "The integral of a formula, as a number, when SymPy can't do it.",
     "words": "integral numerical definite bestemt integral pendulum period",
     "see": "sp-integrate",
     "code": "import numpy as np\nfrom scipy.integrate import quad\n\n# Exact period of a pendulum: L = 0.70 m, let go at 45 degrees\nL, g, th0 = 0.70, 9.82, np.radians(45)\nk = np.sin(th0 / 2)\nvalue, error = quad(lambda u: 1 / np.sqrt(1 - k**2 * np.sin(u)**2), 0, np.pi/2)\nprint('T =', round(4 * np.sqrt(L/g) * value, 3), 's')\nprint('small angles:', round(2*np.pi * np.sqrt(L/g), 3), 's')",
     "out": "T = 1.745 s\nsmall angles: 1.678 s"
    },
    {
     "title": "solve_ivp",
     "note": [
      "An event is a function that is 0 when something happens, here when y = 0. With terminal = True the simulation stops there.",
      "Projectile with drag: the list is [x, y, vx, vy], and f gives [vx, vy, ax, ay]."
     ],
     "link": [],
     "id": "sc-solve-ivp",
     "fn": "sol = solve_ivp(f, [t0, t1], start, t_eval=..., events=...)",
     "for": "Simulate a motion step by step. sol.t is the times and sol.y has one row per variable.",
     "words": "simulate differential equation ode event stop land hits ground bevægelse simulering terminal",
     "see": "simulate sp-dsolve cmp:eom-events code:simulation.py:projectile_quadratic_drag",
     "code": "import numpy as np\nfrom scipy.integrate import solve_ivp\n\ng, k = 9.82, 0.02                       # k = D/m in 1/m\ndef f(t, s):\n    x, y, vx, vy = s\n    v = np.hypot(vx, vy)\n    return [vx, vy, -k*v*vx, -g - k*v*vy]\n\ndef ground(t, s):\n    return s[1]                         # the height y\nground.terminal, ground.direction = True, -1\n\nstart = [0, 0, 20*np.cos(np.radians(45)), 20*np.sin(np.radians(45))]\nsol = solve_ivp(f, [0, 10], start, events=ground, max_step=0.01)\nprint('lands at t =', round(sol.t[-1], 2), 's, x =', round(sol.y[0, -1], 1), 'm')\nprint('without drag: x =', round(20**2 / g, 1), 'm')",
     "out": "lands at t = 2.51 s, x = 25.8 m\nwithout drag: x = 40.7 m"
    },
    {
     "title": "brentq",
     "note": [
      "f(a) and f(b) must have different signs. If not: \"f(a) and f(b) must have different signs\", so try other limits.",
      "To solve left = right, use f(x) = left − right."
     ],
     "link": [],
     "id": "sc-brentq",
     "fn": "brentq(f, a, b)",
     "for": "The number x between a and b where f(x) = 0. Safe and quick, when you know roughly where it is.",
     "words": "root zero find numerical nulpunkt crossing intersection equation",
     "see": "solve-numeric sp-nsolve",
     "code": "import numpy as np\nfrom scipy.optimize import brentq\n\nprint(round(brentq(lambda x: np.cos(x) - x, 0, 1), 4))",
     "out": "0.7391"
    },
    {
     "title": "fsolve",
     "note": [
      "Put the answer back into the equations and check. fsolve can stop at something that isn't a solution."
     ],
     "link": [],
     "id": "sc-fsolve",
     "fn": "fsolve(f, guess)",
     "for": "Like brentq but from a guess, and it can handle several unknowns at once.",
     "words": "root equations system numerical ligninger nulpunkt several unknowns",
     "see": "sc-brentq solve-system",
     "code": "import numpy as np\nfrom scipy.optimize import fsolve\n\n# A throw lands after 1.9405 s, 10.6728 m away: which angle and speed?\ndef f(s):\n    angle, v = s\n    a = np.radians(angle)\n    return [v*np.cos(a)*1.9405 - 10.6728, 2*v*np.sin(a)/9.82 - 1.9405]\n\nprint(np.round(fsolve(f, [50, 10]), 2))",
     "out": "[60. 11.]"
    },
    {
     "title": "minimize_scalar",
     "note": [],
     "link": [],
     "id": "sc-minimize",
     "fn": "minimize_scalar(f, bounds=(a, b), method='bounded')",
     "for": "The x that makes f smallest. For the largest, use −f.",
     "words": "optimum maximum minimum best angle optimise største mindste",
     "see": "max-min",
     "code": "import numpy as np\nfrom scipy.optimize import minimize_scalar\n\n# Best angle for a throw from 2 m above the ground, 10 m/s\ndef R(angle):\n    a, v, h, g = np.radians(angle), 10, 2, 9.82\n    return v*np.cos(a) * (v*np.sin(a) + np.sqrt((v*np.sin(a))**2 + 2*g*h)) / g\n\nbest = minimize_scalar(lambda angle: -R(angle), bounds=(0, 90), method='bounded')\nprint('best angle:', round(best.x, 1), 'degrees, range:', round(R(best.x), 2), 'm')",
     "out": "best angle: 40.3 degrees, range: 12.02 m"
    },
    {
     "title": "Physical constants: scipy.constants",
     "note": [
      "c.g is 9.80665, not the 9.82 the course uses."
     ],
     "link": [],
     "id": "sc-constants",
     "fn": "from scipy import constants as c",
     "for": "Constants with many digits. In the exam, use the values from the exam paper if it gives them.",
     "words": "constants G k_B e epsilon0 mu0 R avogadro electron mass konstanter naturkonstanter",
     "see": "code:constants.py",
     "code": "from scipy import constants as c\n\nprint(f'G = {c.G:.4g}, R = {c.R:.4g}, k_B = {c.k:.4g}')\nprint(f'e = {c.e:.4g}, eps0 = {c.epsilon_0:.4g}, mu0 = {c.mu_0:.4g}')\nprint(f'm_e = {c.m_e:.4g}, m_p = {c.m_p:.4g}, N_A = {c.N_A:.4g}')",
     "out": "G = 6.674e-11, R = 8.314, k_B = 1.381e-23\ne = 1.602e-19, eps0 = 8.854e-12, mu0 = 1.257e-06\nm_e = 9.109e-31, m_p = 1.673e-27, N_A = 6.022e+23"
    }
   ]
  },
  {
   "title": "Plots with matplotlib",
   "part": "SciPy, plots and ±",
   "items": [
    {
     "title": "plt.plot",
     "note": [
      "Use many points (np.linspace) for the formula, so that the curve is smooth.",
      "To save the picture, write plt.savefig('plot.png') before plt.show()."
     ],
     "link": [],
     "id": "plt-plot",
     "fn": "plt.plot(x, y, 'o'), plt.plot(x, y, '-')",
     "for": "Points for data ('o'), a line for a formula ('-').",
     "words": "graph draw figure curve tegn graf plot axis label legend akser xlabel ylabel grid",
     "see": "np-linspace plt-errorbar",
     "code": "import numpy as np\nimport matplotlib.pyplot as plt\n\nt = np.array([0.0, 1.0, 2.0, 3.0, 4.0])\nv = np.array([3.1, 4.9, 7.0, 9.1, 10.9])\na, v0 = np.polyfit(t, v, 1)\ntt = np.linspace(0, 4, 100)\n\nplt.plot(t, v, 'o', label='data')\nplt.plot(tt, v0 + a*tt, '-', label='fit')\nplt.xlabel('$t$ (s)')\nplt.ylabel('$v$ (m/s)')\nplt.legend()\nplt.grid()\nplt.show()",
     "out": "",
     "img": [
      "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"
     ]
    },
    {
     "title": "plt.errorbar",
     "note": [
      "A good fit goes through about two thirds of the bars."
     ],
     "link": [],
     "id": "plt-errorbar",
     "fn": "plt.errorbar(x, y, yerr=dy, xerr=dx, fmt='o', capsize=4)",
     "for": "Data points with their uncertainty.",
     "words": "error bars uncertainty usikkerhed fejlbjælker plot",
     "see": "plt-plot line-fit cmp:exp-fit-check",
     "code": "import numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.array([1.0, 2.0, 3.0, 4.0])\ny = np.array([2.1, 3.9, 6.3, 7.8])\nplt.errorbar(x, y, yerr=0.3, fmt='o', capsize=4)\nplt.plot(x, 2*x, '--')\nplt.xlabel('$x$ (m)')\nplt.ylabel('$F$ (N)')\nplt.show()",
     "out": "",
     "img": [
      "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IiLiIhTaIiIiLkKhLSIi4iLcehnTrKwsAOLi4myuRERE5Fxn8+lsXl2IW4d2fHw8AJGRkTZXIiIiUrD4+Hjq1Klzwe08jDGm5MuxR1paGjt37iQ4OBhv70v/+yQuLo7IyEg2bdpEzZo1HVChaynr3z/oZ1DWv3/Qz6Csf//g2J9BVlYW8fHxtGzZEn9//wtu79YjbX9/f9q3b+/w161Zsybh4eEOf11XUda/f9DPoKx//6CfQVn//sFxP4OijLDP0kQ0ERERF6HQFhERcREK7YsQGBjI888/T2BgoN2l2KKsf/+gn0FZ//5BP4Oy/v2DvT8Dt56IJiIi4k400hYREXERCm0REREXodAWERFxEQptERERF6HQFhERcREKbREREReh0BYREXERbr32eHFs2rSJqKgo2rdvT9u2bQvcLjs7m5UrV7J582bq169Pr169qFq1ailWWjKMMfzvf/8jISGB4cOHF7h4wG+//cbKlSvP6W/dujUdOnQo6TJLzKpVq1i/fj0VKlSgT58+NG7c+IL7nDp1iuXLl/Pbb7/Rvn17rrrqKofcoMYOqampzJs3j+joaOrWrcv1119PhQoVCt3n+++/Jzo6+pz+gQMHuuQNJX7//XeWLl3KiRMnaN26NQMGDMDTs/DxTWJiIitWrGDPnj20bduWq6++Gl9f31Kq2PFWrVrFhg0b8PPz46qrrqJ169aFbv/TTz/xyy+/nNPfp0+fi1pX2xl98cUXnDp1ihEjRuDh4VHgdsYYVq9ezYYNG4iIiKB3795Ur17d8QUZMcYYk52dbV555RXj7e1tPDw8zMsvv1zgtmlpaea6664zfn5+pkuXLiY4ONjUqlXL7N27txQrdrxjx46Z3r17G09PTwOY3377rcBt33zzTePj42OaNGmS72vSpEmlWLFj3XLLLcbX19d069bNtGzZ0vj4+JgPP/yw0H2io6NN3bp1TbVq1cwVV1xh/P39zYABA0xKSkopVe04sbGxpm7duqZGjRqmV69eJiQkxISFhRX6OTDGmL59+5pKlSqd81nYtGlTKVXuOO+++67x8fExISEhpl27dgYw3bp1MxkZGQXuExMTY5o2bWoqVapkunbtagICAkyPHj1MQkJCKVbuGJmZmebaa681gLnssstMrVq1jKenp5k4cWKh+w0bNswEBgae8xn47rvvSqnykrFs2TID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4uPjmTFjBsHBwWzdutXl/rI+KykpKfd73r59e76vs4d/Q0JCGDBgAD169Mjd7+abb2bRokWkpqby6aef0rRpU3766ad85/tdRUBAAH379iUmJuacn0FGRgYAHTp0oH///jRo0ACwzmcuX76ce++9l/Xr1/PFF18wcOBAtmzZcsHlT51N5cqVWbduHbfffjvbtm3jvffew8fHh3Xr1jFkyJDcbQYOHEjv3r1z97v22mtZtmwZnp6efPzxx9SuXZu1a9cWugyys7r66qvZsGEDDRs2ZO7cucybN49+/foRFRVFSEgIAG3atKFfv340a9YMAE9PTxYtWsRDDz1EVFQUs2fPpnv37mzfvt3ljjScT0hICH379s23hOnAgQMZMmQIPj4+AISGhrJu3To6duzI7NmzOXr0KJ9//jkPPvigw+vxMMaFr8sQEREpQzTSFhERcREKbREREReh0BYREXERCm0REREXodAWERFxEQptERERF6HQFhERcREKbREREReh0BYREXERCm0REREXodAWERFxEQptEbmg9PR0hg0bxpo1a4r9Gh9++CGPP/64A6sSKXsU2iJyQR999BELFizIvZ9wcdSrV48JEyawdetWB1YmUrboLl8ickGXX3459erV48svvyz2axhjqFu3Lv369WP69OkOrE6k7NBIW6SMyMjIYPXq1Rw6dChf//Hjx1m9enXufcP/6eDBg2zbto077rgjty86Opo9e/ZgjGHTpk1s2rQp97mUlBS+/fZb1q5dy9/HBB4eHtx2223MmzcPjRVEikcjbZEypFu3bqSkpLB582YATp06xZVXXkmNGjX4+uuv8fPzO2efzz77jLvvvpukpCT8/f0BuOuuuzh58iQeHh5s2LCBY8eOcdtttzFmzBh69+6Nr68v8fHxDBo0iAULFuS+1qpVq7jqqqvYs2cPTZo0KZXvWcSdaKQtUoZMnDiRrVu38tVXX5GSksI111xDhQoVWLhw4XkDG2Dr1q20aNEiN7DP+v777xk7dixHjx5lzZo1zJw5kxtuuIGdO3fy559/MnfuXBYuXMhPP/2Uu0/9+vVzX1NELp5CW6QMad++PTfddBPPPvssQ4YMITk5mW+++Yby5csXuE9sbCy1a9c+p7958+b07NkTgK5du9KqVSu6du1KREQEANdffz0BAQH8+uuvufuEh4fj5+fH4cOHHfydiZQN3nYXICKl67nnnqNZs2akpqayYcMGKleuXOj2SUlJ1KhR45z+f+5Xrlw5goOD8/X5+vqSmZmZ2/b09CQsLIzExMRL+A5Eyi6NtEXKkMzMTB577DH8/PzynaMuTHh4OLGxsQ55f2MMR48ezR2Ni8jFUWiLlBE5OTnccccd7Nq1i61bt2KMYfz48Rfcr2HDhuzbt88hNRw5coSUlBQaNWrkkNcTKWsU2iJlxAMPPMDKlStZsWIFzZs358knn2TKlCn88ccfhe7XqFEjDh8+TEJCwiXXsHv37tzXFJGLp9AWKQOefPJJPv/8c5YtW0bDhg0BGDNmDNWrV+epp54qdN+rr76aihUrsnjx4kuuY+HChbRv356wsLBLfi2RskjXaYu4OWMMR44cISAg4JzJY6dOnSI1NZXQ0NBCX+Ohhx5i165drFixIne/7OxsqlWrlrtNfHw8vr6+BAUF5fYdOXKEoKAgypcvT3p6OhEREbz11lsMHz7cgd+hSNmh0BaRC9q/fz+NGzcmKiqKli1bFus1PvzwQ5577jkOHDiAj4+PgysUKRsU2iJSJHv27KFatWrnXNZVVGfPnZ/vmm8RKRqFtoiIiIvQRDQREREXodAWERFxEQptERERF6HQFhERcREKbREREReh0BYREXERCm0REREXodAWERFxEQptERERF6HQFhERcREKbRERERfx//ASMSZPKek1AAAAAElFTkSuQmCC"
     ]
    },
    {
     "title": "plt.loglog, plt.semilogy",
     "note": [],
     "link": [],
     "id": "plt-loglog",
     "fn": "plt.loglog(x, y, 'o'), plt.semilogy(x, y, 'o')",
     "for": "Which kind of formula is it? A straight line in loglog means a power law. A straight line in semilogy means an exponential.",
     "words": "logarithmic axis power law exponential logaritmisk akse potens eksponentiel straight line",
     "see": "power-law any-fit cmp:exp-powerlaw",
     "code": "import numpy as np\nimport matplotlib.pyplot as plt\n\nk = np.array([1.2, 1.5, 2.2, 2.4, 3.4])\nT = np.array([2.56, 2.29, 1.89, 1.81, 1.52])\nkk = np.linspace(1.1, 3.6, 50)\nplt.loglog(k, T, 'o')\nplt.loglog(kk, 2.80 * kk**-0.5, '-')\nplt.xlabel('$k$')\nplt.ylabel('$T$')\nplt.show()",
     "out": "",
     "img": [
      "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qEDnzp3p3bs3kyZNIn/+/EyaNIlHjx690Nd8mZZZRMTGde3a1VygQIEU/7N69eoUz0lISEjV+GNxcXHmAgUKmFesWJFkfPny5WZPT0+zvb29uWzZsuY5c+a82A8jaeLSpUvmN954w5wjRw6zyWQyFy1a1Pz555+bo6Ojn3hOSv/sn/X7YDabzStWrDAXKFDAHBcXlzgWHR1tHj58uDl//vxmFxcXc6NGjcynT59+sR8mkzKZzf/zJZaIiDxRXFzcE++0EGPExMTg5ORk2Pvrd+LFqICIiIiI1enLSxEREbE6FRARERGxOhUQERERsToVEBEREbE6FRARERGxOhUQERERsToVEBEREbE6FRARERGxOhUQERERsToVEBEREbE6FRARERGxOhUQEcl0Ro8ezdy5c42OIZKpqYCISKaSkJDArFmziIuLMzqKSKamAiIimcqZM2d4+PAhXl5eRkcRydRUQEQkUzl06BD29vZUqlQpcezatWv88MMP+Pv7G5hMJHNRARGRTOXQoUOUK1eOLFmyALBu3Tq8vLy4dOkSNWrUMDidSObhYHQAERFrOnToEF5eXsTFxfHBBx8wZ84cfv75Zzp37mx0NJFMRQVERDINs9nMkSNHqFq1Kg0aNODRo0cEBgZSsmRJo6OJZDoms9lsNjqEiIg1nD9/nlKlSuHg4ED58uUJCAjAxcXF6FgimZLmgIhIpnHo0CFMJhPLly/n9OnT/PLLL0ZHEsm0VEBEJNM4fPgwpUqVonPnzsycOZNhw4bh4+NjdCyRTElzQEQk0zh06BBVq1YFYMCAAVy+fJlu3bqxc+fOxHERsQ5dARGRTOPatWvUrVs3cfuzzz6jW7du9O3bl5s3bxqYTCTz0SRUERERsTpdARERERGrUwERERERq1MBEREREatTARERERGrUwERERERq1MBEREREatTARERERGrUwERERERq1MBEREREatTARERERGrUwERERERq1MBEREREatTARERERGrUwERERERq/s/HOf5zmrZ7KQAAAAASUVORK5CYII="
     ]
    },
    {
     "title": "plt.hist",
     "note": [],
     "link": [],
     "id": "plt-hist",
     "fn": "plt.hist(x, bins=20)",
     "for": "See how repeated measurements are spread out.",
     "words": "histogram distribution fordeling normal spredning",
     "see": "np-histogram np-std cmp:unc-normal",
     "code": "import numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.random.default_rng(1).normal(9.82, 0.05, 500)\nplt.hist(x, bins=20, edgecolor='white')\nplt.xlabel('$g$ (m/s$^2$)')\nplt.ylabel('number')\nplt.show()",
     "out": "",
     "img": [
      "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"
     ]
    },
    {
     "title": "Several graphs above each other: plt.subplots",
     "note": [
      "On ax the names are ax.set_xlabel and ax.set_ylabel, with set_ in front."
     ],
     "link": [],
     "id": "plt-subplots",
     "fn": "fig, ax = plt.subplots(2, 1, sharex=True)",
     "for": "x(t), v(t) and a(t) with the same time axis, to match graphs in a question.",
     "words": "several graphs subplot x(t) v(t) a(t) flere grafer figure match",
     "see": "plt-plot sc-cumtrapz",
     "code": "import numpy as np\nimport matplotlib.pyplot as plt\n\nt = np.linspace(0, 6, 200)\nv = np.where(t < 4, 3*t, 12.0)\na = np.where(t < 4, 3.0, 0.0)\nfig, ax = plt.subplots(2, 1, sharex=True)\nax[0].plot(t, v)\nax[0].set_ylabel('$v$ (m/s)')\nax[1].plot(t, a)\nax[1].set_ylabel('$a$ (m/s$^2$)')\nax[1].set_xlabel('$t$ (s)')\nplt.show()",
     "out": "",
     "img": [
      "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"
     ]
    }
   ]
  },
  {
   "title": "uncertainties: numbers with ±",
   "part": "SciPy, plots and ±",
   "items": [
    {
     "title": "ufloat",
     "note": [
      "'{:.1u}'.format(x) shows the uncertainty with 1 digit, .2u with 2."
     ],
     "link": [],
     "id": "un-ufloat",
     "fn": "x = ufloat(3.0, 0.1); x.nominal_value, x.std_dev",
     "for": "A number with an uncertainty that follows along in every calculation.",
     "words": "uncertainty plus minus usikkerhed nominal std_dev propagate",
     "see": "propagation-quick propagation un-arrays",
     "code": "from uncertainties import ufloat\n\nx = ufloat(3.0, 0.1)\ng = ufloat(9.82, 0.01)\nE = x**2 * g\nprint(E)\nprint('{:.2u}'.format(E))\nprint(E.nominal_value, E.std_dev)\nprint(x - x)                # the same measurement: it knows that this is exactly 0",
     "out": "88+/-6\n88.4+/-5.9\n88.38 5.892687332618285\n0.0+/-0"
    },
    {
     "title": "A whole list with ±: unumpy",
     "note": [
      "Use unp.sqrt, unp.sin and unp.log on these, not np.sqrt."
     ],
     "link": [],
     "id": "un-arrays",
     "fn": "unp.uarray(values, uncertainties)",
     "for": "The same as ufloat, for an array.",
     "words": "array list uncertainties usikkerhed unumpy uarray many values",
     "see": "un-ufloat formula-on-list",
     "code": "import numpy as np\nfrom uncertainties import unumpy as unp\n\nv = unp.uarray([2.0, 3.0, 4.0], [0.1, 0.1, 0.2])\nK = 0.5 * 1.5 * v**2\nprint('K  =', np.round(unp.nominal_values(K), 2), 'J')\nprint('dK =', np.round(unp.std_devs(K), 2), 'J')",
     "out": "K  = [ 3.    6.75 12.  ] J\ndK = [0.3  0.45 1.2 ] J"
    },
    {
     "title": "Read Excel and other files",
     "note": [
      "The file must be in the same folder as your notebook, or you need the whole path.",
      "Look at df.head() first, so you know the column names."
     ],
     "link": [],
     "id": "py-files",
     "fn": "pd.read_excel('data.xlsx'), pd.read_csv('data.csv', sep=';', decimal=',')",
     "for": "Data given as a file. pandas reads it into a table, and to_numpy() gives you the array.",
     "words": "excel xlsx csv file pandas read import data fil indlæs regneark read_excel",
     "see": "np-genfromtxt formula-on-list code:data_template.py code:data_files.py:read_table",
     "code": "import io\nimport pandas as pd\n\n# io.StringIO plays the part of a file here. With a real file, write its name instead\nfile = io.StringIO('t (s);v (m/s)\\n0,0;3,1\\n1,0;4,9\\n2,0;7,0')\ndf = pd.read_csv(file, sep=';', decimal=',')\nprint(list(df.columns))\nt = df['t (s)'].to_numpy()\nv = df.iloc[:, 1].to_numpy()         # or by number: the second column\nprint(t, v)",
     "out": "['t (s)', 'v (m/s)']\n[0. 1. 2.] [3.1 4.9 7. ]"
    }
   ]
  },
  {
   "title": "Error messages and wrong answers",
   "part": "When it goes wrong",
   "items": [
    {
     "title": "NameError: name 'x' is not defined",
     "note": [],
     "link": [],
     "id": "err-name",
     "for": "Python doesn't know the name yet. Either the import line or the sp.symbols line is missing, or the cell with it hasn't been run.",
     "words": "nameerror not defined import missing np fejl",
     "see": "sp-symbols",
     "code": "import sympy as sp\nm, v = sp.symbols('m v')\nK = m * v**2 / 2\nprint(K)",
     "bad": "import sympy as sp\nK = m * v**2 / 2",
     "msg": "NameError: name 'm' is not defined",
     "out": "m*v**2/2"
    },
    {
     "title": "TypeError: unsupported operand type(s) for ^",
     "note": [],
     "link": [],
     "id": "err-caret",
     "for": "^ is not \"to the power of\" in Python. Use **.",
     "words": "typeerror power caret hat potens fejl unsupported operand float int",
     "see": "np-math",
     "code": "v = 3.0\nprint(v**2)",
     "bad": "v = 3.0\nprint(v^2)",
     "msg": "TypeError: unsupported operand type(s) for ^: 'float' and 'int'",
     "out": "9.0"
    },
    {
     "title": "Decimal comma: 1,5 becomes two numbers",
     "note": [],
     "link": [],
     "id": "err-comma",
     "for": "With a comma you get two numbers, (1, 5), and strange results or errors later. Use a point.",
     "words": "comma komma decimal tuple dansk fejl typeerror can't multiply sequence",
     "see": "np-asarray",
     "code": "m = 1.5\nprint(m * 9.82)",
     "bad": "m = 1,5\nprint(m * 9.82)",
     "msg": "TypeError: can't multiply sequence by non-int of type 'float'",
     "out": "14.73"
    },
    {
     "title": "TypeError: loop of ufunc does not support argument 0 of type Symbol",
     "note": [],
     "link": [],
     "id": "err-ufunc",
     "for": "You used np.sin (or np.sqrt, np.exp ...) on a SymPy letter. Use sp.sin on letters and np.sin on numbers.",
     "words": "typeerror ufunc symbol has no callable sin method numpy sympy mix fejl",
     "see": "sp-functions sp-lambdify",
     "code": "import sympy as sp\nx = sp.symbols('x')\nprint(sp.sin(x))",
     "bad": "import numpy as np\nimport sympy as sp\nx = sp.symbols('x')\nprint(np.sin(x))",
     "msg": "TypeError: loop of ufunc does not support argument 0 of type Symbol which has no callable sin method",
     "out": "sin(x)"
    },
    {
     "title": "TypeError: Cannot convert expression to float",
     "note": [],
     "link": [],
     "id": "err-float",
     "for": "There is still a letter in the formula. Put a number in for every letter first.",
     "words": "typeerror convert expression float letters left fejl bogstav",
     "see": "sp-subs sp-evalf",
     "code": "import sympy as sp\nm, v = sp.symbols('m v')\nK = m * v**2 / 2\nprint((K.subs(v, 3)).free_symbols, 'is still missing')\nprint(float(K.subs({v: 3, m: 2})))",
     "bad": "import sympy as sp\nm, v = sp.symbols('m v')\nK = m * v**2 / 2\nprint(float(K.subs(v, 3)))",
     "msg": "TypeError: Cannot convert expression to float",
     "out": "{m} is still missing\n9.0"
    },
    {
     "title": "ValueError: operands could not be broadcast together",
     "note": [],
     "link": [],
     "id": "err-shape",
     "for": "The two arrays don't have the same number of values. Check with np.size. Often one number was left out when typing, or np.diff made the list one shorter.",
     "words": "valueerror broadcast shape shapes length different længde forskellig fejl",
     "see": "np-size np-diff",
     "code": "import numpy as np\nt = np.array([0, 1, 2, 3])\nv = np.array([3.1, 4.9, 7.0])\nprint(np.size(t), np.size(v))\nprint(v * t[:3])",
     "bad": "import numpy as np\nt = np.array([0, 1, 2, 3])\nv = np.array([3.1, 4.9, 7.0])\nprint(v * t)",
     "msg": "ValueError: operands could not be broadcast together with shapes (3,) (4,) ",
     "out": "4 3\n[ 0.   4.9 14. ]"
    },
    {
     "title": "ValueError: The truth value of an array is ambiguous",
     "note": [],
     "link": [],
     "id": "err-truth",
     "for": "\"if\" needs one True or False, and an array gives many. Use np.where or a condition in square brackets, and & instead of \"and\".",
     "words": "valueerror truth value array ambiguous if any all fejl",
     "see": "np-where np-mask",
     "code": "import numpy as np\nx = np.array([1, 5, 9])\nprint(x[x > 3])\nprint(np.where(x > 3, x, 0))",
     "bad": "import numpy as np\nx = np.array([1, 5, 9])\nif x > 3:\n    print(x)",
     "msg": "ValueError: The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()",
     "out": "[5 9]\n[0 5 9]"
    },
    {
     "title": "IndexError: index 3 is out of bounds",
     "note": [],
     "link": [],
     "id": "err-index",
     "for": "Counting starts at 0, so a list of 3 numbers has the places 0, 1 and 2. The last one is always x[-1]. After sp.solve it means that the list is shorter than you think.",
     "words": "indexerror out of bounds range list index fejl",
     "see": "np-index sp-solve",
     "code": "import numpy as np\nx = np.array([2.1, 2.3, 2.2])\nprint(x[2], x[-1])",
     "bad": "import numpy as np\nx = np.array([2.1, 2.3, 2.2])\nprint(x[3])",
     "msg": "IndexError: index 3 is out of bounds for axis 0 with size 3",
     "out": "2.2 2.2"
    },
    {
     "title": "AttributeError: module 'numpy' has no attribute 'ln'",
     "note": [],
     "link": [],
     "id": "err-attribute",
     "for": "That name doesn't exist in NumPy. The natural logarithm is np.log. In other cases it is a spelling mistake, or the name is different in your version, like np.trapz and np.trapezoid.",
     "words": "attributeerror no attribute module numpy ln trapz version fejl",
     "see": "np-log np-trapezoid",
     "code": "import numpy as np\nprint(np.log(2))",
     "bad": "import numpy as np\nprint(np.ln(2))",
     "msg": "AttributeError: module 'numpy' has no attribute 'ln'",
     "out": "0.6931471805599453"
    },
    {
     "title": "The answer is nan or inf",
     "note": [
      "np.nanmean and np.nanstd skip empty values. x[~np.isnan(x)] removes them."
     ],
     "link": [],
     "id": "err-nan",
     "for": "nan means \"not a number\": the square root or logarithm of something negative, arcsin of more than 1, or an empty cell in the data. inf means that you divided by 0.",
     "words": "nan inf runtimewarning invalid value divide by zero not a number empty cell ikke et tal nanmean",
     "see": "np-log np-arctan2 np-mask",
     "code": "import numpy as np\n\nx = np.array([2.1, np.nan, 2.3])\nprint('mean:', np.mean(x))\nprint('without empty values:', round(np.nanmean(x), 2))\nprint('cleaned:', x[~np.isnan(x)])",
     "out": "mean: nan\nwithout empty values: 2.2\ncleaned: [2.1 2.3]"
    },
    {
     "title": "sp.solve gives an empty list []",
     "note": [],
     "link": [],
     "id": "err-empty",
     "for": "SymPy found no solution that fits. Usually the answer is negative and the letter was declared positive=True.",
     "words": "empty list no solution tom liste ingen løsning positive fejl",
     "see": "sp-solve sp-symbols",
     "code": "import sympy as sp\n\na = sp.symbols('a', positive=True)\nprint('with positive:', sp.solve(sp.Eq(0, 20 + a), a))\n\na = sp.symbols('a')\nprint('without positive:', sp.solve(sp.Eq(0, 20 + a), a))      # braking: a is negative",
     "out": "with positive: []\nwithout positive: [-20]"
    },
    {
     "title": "The number is wildly wrong",
     "note": [],
     "link": [],
     "id": "err-units",
     "for": "No error, but the answer can't be right. Check these: degrees in np.sin, km/h, grams, cm, litres, °C in a gas law, and 1/2*m where you meant 1/(2*m).",
     "words": "wrong answer units degrees celsius kelvin km/h forkert svar enheder too big too small brackets parentes",
     "see": "np-sin np-radians np-math",
     "code": "import numpy as np\n\nprint('wrong: sin(30) =', round(np.sin(30), 3), '   right:', round(np.sin(np.radians(30)), 3))\nprint('90 km/h =', 90 / 3.6, 'm/s')\nprint('20 °C =', 20 + 273.15, 'K')\nprint('5 L =', 5e-3, 'm^3,  3 cm^2 =', 3e-4, 'm^2,  250 g =', 0.250, 'kg')",
     "out": "wrong: sin(30) = -0.988    right: 0.5\n90 km/h = 25.0 m/s\n20 °C = 293.15 K\n5 L = 0.005 m^3,  3 cm^2 = 0.0003 m^2,  250 g = 0.25 kg"
    }
   ]
  }
 ]
};
