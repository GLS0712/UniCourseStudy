# UniCourseStudy

Study tools for my university courses, in one page. Pick a course with **Change course**; each course has its own set of study tools, shown as tabs when there is more than one.

| Course | Study tools |
| --- | --- |
| 02132 Computer systems | Flashcards: 323 cards from the 2026 lecture slides and past exams (2009 to 2025) |
| 10060 Physics | Flashcards: 294 cards from the spring and fall lecture slides and past exams (2017 to 2025), 66 of them calculations. Compendium: a 249-page PDF with the theory, formulas and examples from the slides and all six past exams solved; every card links to the section that explains it. Solver: calculators for every topic that pick the formula from what you fill in, with units, constants, a unit converter and a Danish–English glossary, and the Python library (about 610 functions) as a second view you can read, change and run. Exam calculator: the Excel workbook `10060_Fysik_Eksamensberegner.xlsx`, in the page and as the file |

## Use it

Open `index.html` in a browser. There is no build step and nothing to install.

To run it from a local web server instead, run `npm start` (needs Node.js).

- The address remembers where you are: `index.html#02132` opens Computer systems, and `#02132/flashcards` opens a specific tab. The page also reopens the course you used last.
- Progress is saved in the browser's local storage, separately for each course and tool. It stays on that browser and device.

## Compendium

Physics has a **Compendium** tab with the PDF and its contents. On each flashcard, the buttons under the question open the compendium in a pop-up at the section that explains the card, and exam cards also get a button for the solved exam question. They work before and after answering, and closing the pop-up leaves the card where it was.

**Search.** The bar above the PDF (press `/` to jump to it) suggests sections as you type: a topic, a formula or a whole question, in English or Danish, and typos are fine. The best match is on top; click a suggestion, or pick it with the arrow keys and Enter, and the PDF opens at that section. It searches each section's title, its text and a list of extra search words, matches other forms of a word, the start of a word, Danish compounds and words a letter or two off, and knows synonyms in both languages ("kraftmoment" finds Torque, "F=ma" finds Newton's second law). It runs in the page, offline. The engine is `features/compendium/search.js`; the data is `courses/10060-physics/compendium-search.js`, built from the chapters by `compendium-src/search_index.mjs` with the extra search words per section in `compendium-src/search/keywords.json` and the synonym groups in `compendium-src/search/synonyms.json`. After editing the chapters or those files, run `npm run search` in `compendium-src` (no Chrome needed; `npm run build` runs it too). `npm run check` checks that every section has search data and that searching for a section's title finds it.

**The PDF viewer.** The app shows the PDF in a viewer of its own (`features/compendium/pdfview.js`, with [pdf.js](https://mozilla.github.io/pdf.js/) 3.11 in `features/compendium/pdfjs/`), not the browser's: the browsers' viewers don't all follow a link from a PDF on disk to the app (Firefox's doesn't). It has zoom buttons, "Fit width" and a link to the PDF file itself. Because a page opened from files on disk may not read other files, the viewer reads the PDF from `compendium-pdf.js` next to it (the PDF in base64), which `npm run build` writes; after replacing the PDF by hand, run `npm run pdf-data` in `compendium-src`. `npm run check` tells you when the two differ.

**From a formula to the Solver.** Under every general formula in the theory chapters (the grey formula boxes) is a "Solver:" line with the calculators for it, as Topic › Subcategory › Calculator, mostly the topic's Building blocks. Click one and the app opens the Solver at that calculator, with the ± uncertainties if they are on. This works in every browser, offline, in the Compendium tab, in the pop-up and in "Open in a new tab". The worked examples with numbers in them and the exam chapters have no Solver line. In the chapter files, `<div class="formula" data-solver="bb-const-acc suvat">` names the calculators: a formula card's id, a hand-written calculator's `data-card` key or a topic (`mod-overview`), and `data-solver="none"` marks a box with nothing to calculate (a statement or a derivation step). The build writes the links, and `npm run check` checks that every formula box in chapters 10 to 39 has one and that the calculators exist.

The PDF is built from `courses/10060-physics/compendium-src/`: one HTML file per chapter in `chapters/`, and in `refs/` the section each card links to (`{"kin1": "kin-graphs", ...}`). To rebuild after editing, run `npm install` and then `npm run build` in that folder. It needs Chrome (set `CHROME` to its path), Python with `pypdf` (set `PYTHON` if it isn't `python3`) and `pdfinfo`. The build writes `compendium.pdf` and `compendium.js` (section numbers, titles and pages, and the card links) next to the deck. `npm run check` reports any card without a section.

## Solver

Physics has a **Solver** tab (made from `Physics_solver.html`). Pick a topic on the left, or search for a calculator, a formula, a Danish word or an exam question (Ctrl+K).

- **Subcategories.** Each topic is split into a few subcategories (Kinematics: 1D motion, Braking & catching up, Vectors & projectiles, Circular & relative motion, plus its Formula sheet & traps). One is shown at a time: pick it with the buttons under the topic's header or under the topic in the sidebar, or **Show all**. The solver remembers which one was open in each topic. Search, the compendium buttons and **Open in Calculator** open the right subcategory and scroll to the calculator.

- **Fill in what you know, leave the rest blank.** Each calculator works out which formula to use from the values you filled in and the ones you left blank (for example any three of Δx, v₀, v, a and t in the SUVAT solver).
- **Units.** Inputs have a unit menu next to them (km/h, cm, min, g, ...), and the results are shown in more than one unit.
- **Constants, units & glossary.** The course's constants (the same values as `constants.py`, with the Python name of each), a unit converter for 14 kinds of quantity, the SI prefixes, and a Danish–English glossary: the course's official word list (`ordliste_fysik.pdf`) plus the terms from the lecture slides. The search box above them filters all three tables.
- **Calculator** opens a scratchpad that knows the constants (`g`, `R`, `kB`, `eps0`, `mu0`, ...); click a symbol in the constants table to use it there. **g used everywhere** sets g for every calculator (9.82 by default).
- **Past exams, solved**: the worked solutions with the traps, and **Open in Calculator** fills in the right calculator.
- **Formula calculators.** Under each topic's own calculators there are about 115 smaller ones for the formulas in the Python library that the solver didn't have yet (braking distance, curves, bungee jumps, the bowling ball, Otto cycles, the mass spectrometer, ...). Each shows its equations; fill in any values you know and every blank that can be worked out is calculated as you type (the calculated ones are green), with the formula each came from. If the values you gave don't fit together, it says which equation they break. **Example** fills in a worked example and **Clear** goes back to the starting values. Angles are in degrees, and every value has a unit menu (°C works for temperatures).
- **Menus instead of code numbers.** Where a number only stands for a choice (the shape of a rolling body, a ruler or a weight on a string, a monatomic or diatomic gas, the same way or opposite ways, an elastic collision), the calculator has a menu with the choices and the number each one stands for. **Other** brings the number box back, and **Not given: calculate it** leaves the value to be found. The lists are `P` at the top of `courses/10060-physics/formulas.js`; a formula card uses one with `pick: { cf: P.roll }`, and the hand-written calculators are listed in `picks` at the bottom of `solver.js`. `npm run check` checks them.
- **Compendium links.** Each topic's header has buttons for its chapters in the compendium, and each calculator has buttons for the sections that explain it; they open the PDF in a pop-up at that section. The Dec 2024 exam questions under Past exams link to their worked solution.
- **Grouped values.** In the longer calculators, values that belong together are in one group: one row per body (mass, path, shape) or for before and after, so a wrong number is easy to spot, with results in a group of their own. Some tables have a last column with what each row adds up to (its ΔU, its momentum), and rows you don't use are dimmed. The groups are in `courses/10060-physics/solver-layout.js`, one entry per calculator; they only move the boxes, so the formulas and results don't depend on them. The format is at the top of `features/solver/formulas.js` under `layout` (a new formula card can also have its `layout` in the card itself), and `npm run check` finds values a layout forgets.
- **Building blocks.** The first subcategory of each topic holds the general formulas of that topic, one idea per card (F = m·a, friction, Q = m·c·ΔT, pV = nRT, Coulomb, Faraday, ...), so you can chain them to solve a question in any form instead of relying on calculators made for one exam question. They are formula cards like the others, in `courses/10060-physics/formulas-basics.js` and `formulas-general.js`. The second file has the 24 added after working every past exam question through the Solver: set-ups the exams keep varying (two bodies on a rope, a string swinging in any force field, any collision, a sum of torques, a body made of two parts, conducting layers, any straight line in a pV diagram, ratios and power laws, ...). For answers with letters only, put every letter = 1, calculate and compare with the options; **Decimal to fraction** turns 0.944444 back into 17/18. The compendium's "Solver:" links under its formulas open these cards (and the other calculators); the address `#10060/solver/<card id>` opens the Solver at a card, for example `#10060/solver/bb-newton2`.
- **Data arrays** (the `[ ] Data arrays` button at the top, or `#10060/solver/curve-fit`), for questions that give a list of measurements. Paste `k = np.array([1.2, 1.5])`, a column or a table from Excel (decimal commas are fine), CSV, or the whole question into any box; each array gets its own box, with a unit menu. Then choose what you need: an **exponent, slope or constant** (power law, proportional, line, parabola, exponential, logarithm, or your own formula such as `T = 2*pi*sqrt(m/k)` with the unknown letters left blank), **a value for every row** (an equation solved for its one blank letter in each row, with the mean and its ±), **area or slope** of the data, or **mean and spread**. It shows the ±, a plot, which relation fits best, and the same calculation as Python code. The Question guide, the Formula lookup, the Solver's search and the compendium's search all lead to it, and a pasted question takes its arrays along. The page is `features/solver/arrays.js`, the maths `arrays-engine.js` next to it, and the list of physics formulas and the examples `courses/10060-physics/arrays.js`; `npm run check` works out the examples.
- **Formula lookup.** The switch at the top (Solver / Formula lookup / Python code) opens a picker for when you don't know which formula to use. Click each quantity the question gives, once per value (Mass twice for two masses, Start velocity and End velocity for a change of speed), and press **Find** on the one it asks for. The list shows every calculator that connects them, most likely first, with the equations it would use; click one to open that calculator in the Solver, where the boxes to fill in are coloured and the one to find is marked. The tag says whether it uses everything you picked, still needs a value, or takes two steps ("First find acceleration with ..."). The search box also knows Danish words. The address `#10060/solver/lookup` opens it. The ranking is explained at the top of `features/solver/lookup.js`; the quantities, and which quantity each variable is, are in `courses/10060-physics/lookup.js`. A new formula card is sorted by its units and labels, so it shows up by itself; a new hand-written calculator needs an entry in `cards` (or `skip`) there, and `npm run check` says so.
- **± Uncertainties.** The switch at the top shows a "± uncertainty" box under every input (it remembers whether it was on). Fill in the uncertainty of the values you know, and every result gets its propagated uncertainty (independent inputs: σ_f = √Σ(∂f/∂x·σₓ)², with the partial derivatives worked out numerically), rounded with the course's 1-2-3 rule, plus a note saying which uncertainties were used. Exam training Q1: in Newton's 2nd law, m = 1.7e3 ± 0.1e3 kg and a = 12 ± 1 m/s² give F = 20.4 ± 2.1 kN. With the switch off the boxes are hidden and ignored. The formula cards do this in `features/solver/formulas.js`; the hand-written calculators get it from the "UNCERTAINTIES" block in `courses/10060-physics/solver.js`, which reruns a calculation with each input nudged, so a calculator works with it when it reads its inputs with `num()` and shows its results with `fmt()` (`data-nounc` on an input gives it no box). Values typed as lists in text boxes have no uncertainty box.
- **Python code**: the switch at the top shows the course's Python library instead (see Code below), so you can still change and run the code during the exam. Each topic has buttons for its `.py` files, and each formula calculator lists the Python functions it calculates (a click shows the function in the code view). The address `#10060/solver/code` opens that view, and `#10060/solver/kinematics.py:120` opens a file at a line.
- The solver is `courses/10060-physics/solver.js` (the page, its calculators and the compendium sections of each), the formula calculators are `courses/10060-physics/formulas.js`, the subcategories are `courses/10060-physics/solver-groups.js`, and the tool around them is `features/solver/` (`formulas.js` there is the engine that solves the formula cards; its first lines describe how to write one).
- **Adding a calculator to a subcategory.** In `solver-groups.js`, each topic has a list of groups `{ id, title, note, items }`; put the new card in the `items` of the group it belongs to: a formula card by its `id` from `formulas.js` (`'kin-braking'`), a hand-written card in `solver.js` by its `data-card="..."` key (`'suvat'`). The order of `items` is the order on the page. A card that is in no group still shows, under "More calculators" at the end of its topic, and `npm run check` lists it (and any unknown item) until it has a group. The compendium's "Solver: Topic › Subcategory › Calculator" references come from the same file. It remembers the topic, the view and g you used last. `npm run check` checks the formula cards too: names, equations, compendium sections, Python functions and that each example works.

## Question guide

Physics has a **Question guide** tab for questions you haven't seen before. Type or paste a question, in English or Danish. The page shows what the question asks for, the values it gives (in SI units) and what its key words mean, and picks the question type that fits best, with other candidates beside it. For that type it shows the theory, says whether one formula is enough or how many you need and in which order, and links each step to the Solver, the compendium and the sketchpads. Tick or untick a step when the question gives more or less than usual, and the count follows. **Find formulas that use these values** opens the Formula lookup with the values filled in. With an empty box you get a general method, a test for "one formula or several?", and all question types sorted by situation.

- The address `#10060/guide/slope` opens one question type.
- The question types are `courses/10060-physics/guide-mechanics.js` and `guide-fields.js`; the shared lists (words, units, situations) are `guide.js` beside them, and its top comment explains every field. The page is `features/guide/`.
- The type is found by matching words, not by an AI, so it can be wrong: the page shows which words it used. To improve it, add a `cue` to the type and the question to `scripts/guide-cases.json`. `npm run check` tests those questions and all links.

## NumPy & SymPy guide

Physics has a **NumPy & SymPy** tab for looking up how to do something in Python. It has 121 entries: recipes sorted by what a question asks for (an exponent from data, an area, two equations, an uncertainty, ...), the NumPy and SymPy functions that physics questions need, the SciPy, matplotlib and uncertainties functions used with them, and common error messages with the fix. Each entry has an example you can copy and run by itself, and what it prints.

- **Search** (press `/`) takes a function name, a word in English or Danish, or a pasted error message. **Show everything on one page** is for Ctrl+F or printing.
- The outputs are saved in the page, so it works without Python and without internet. The address `#10060/python/np-std` opens one entry.
- The entries are the `.py` files in `courses/10060-physics/pyguide/`; the format is at the top of `scripts/build-pyguide.py`. After editing, run `npm run build-pyguide` (needs numpy, scipy, sympy, matplotlib, uncertainties and pandas). It runs every example and stops if one fails or no longer gives the expected result. `npm run check` tells you when you forgot, and checks the links.

## Exam calculator

Physics has an **Exam calculator** tab with the Excel workbook `courses/10060-physics/10060_Fysik_Eksamensberegner.xlsx`: seven sheets (overview & constants, units & uncertainty, kinematics & dynamics, energy/momentum/rotation, thermodynamics & gases, gravitation, electromagnetism).

- **Open in Excel** downloads the `.xlsx` itself, so you get the real workbook with its formulas, layout and Ctrl+F across sheets. The file in the course folder is the original; the tab never changes it.
- The tab also shows the same sheets in the page, with the workbook's colours: type in the **yellow** cells and the **green** ones are worked out as you type, with the same formulas as Excel. Enter moves to the next yellow cell. Click a cell to see its formula in the bar above the sheet; the cells it uses get a blue frame. On the first sheet, the "Faneblad 2: ..." lines open that sheet.
- What you type is saved in the browser, per sheet. **Reset sheet** goes back to the values in the file.
- After changing the `.xlsx` (save it in Excel, so its values are calculated), run `npm run build-sheet` to update the page's copy (`exam-calculator.js`). It needs Python with `openpyxl` (`pip install openpyxl`). `npm run check` tells you when you forgot, and checks that the page works out every formula to the same value as Excel. The page's formula engine (`features/sheet/sheet.js`) knows the usual maths functions (`SQRT`, `SIN`, `RADIANS`, `PI`, `IF`, `AVERAGE`, `STDEV`, `COUNT`, ...); a formula with one it doesn't know shows `#NAME?` and is reported by the check.

## Diagram Studio

Physics has a **Diagram Studio** tab (from the Visual Diagram Studio of the exam toolkit) for the questions you answer by drawing. It has 20 sketchpads. The first 13 are: charges with V and E at probe points, straight wires and the B-field, a charged particle in one or two B-field regions, angular momentum of particles, torque on a disk and moment of inertia, free-body diagrams with the A–H compass, Δv / x-v-a graphs / 2D collisions, pulleys and F(t) = kt with a(t), elliptical orbits, Lenz's law B(t) ↔ I(t), field-line density with a heat engine / heat pump box, the Mechanics builder, and the Graph builder.

- Click a sketchpad to place charges, wires, probes or particles (each has a click mode menu), or type them in the lists next to it. The answer (directions, rankings, magnitudes) is shown under the fields. Typing redraws by itself.
- The exam buttons (Dec 2025 Q19, EM W2 Ex 1, ...) load that question's drawing.
- **Mechanics builder** (`#10060/diagrams/dg-mech`): place blocks, cylinders, pulleys, slopes and ropes, name their masses, radii, angles and μ with letters, type the values you know, and choose the letter to find. It works out how the ropes tie the speeds together, writes Newton's 2nd law and the energy equation, and gives the formula and the number with ±. The same letter twice means the two are equal, and a value can be an expression (`3/5 ω1`) or have a unit (`8 cm`). "Parts that end up turning together" uses conservation of angular momentum. Things can have a charge, and an electric field can point any way. A body on a string from a fixed point swings: drag it to where it starts and its dashed copy to where you want to look, and energy plus Newton's 2nd law give the speed and the tension (or choose "Hangs at rest" for the angle it hangs at). "From above, no gravity" is for a frictionless table seen from above. It can't do springs, forces between charges, friction on something that swings, other ropes at an angle to the motion, blocks on top of blocks, or wheels that slip while they roll.
- The Mechanics builder is `features/diagrams/mechanics.js` (the drawing) and `mechanics-engine.js` (the equations). Its example buttons are the `mechanics` list in the course's `diagrams.js`, and `npm run check` solves them and compares with `expect`.
- **Graph builder** (`#10060/diagrams/dg-graph`): choose what the axes show (quantity, unit, range), draw a graph of straight pieces by clicking its points, and add what else you know, such as `v = 0` at `t = 8`. Move over the graph (or type a time) to read the curve, its slope and area, and what they mean: a(t) gives v and x, v(t) gives a and x, F(t) gives impulse, P(t) gives work, B(t) gives emf, p(V) gives work, and so on. It shows the working, and a quantity that needs a known value or a mass says so. ± can be put on the points, the known values and the constants, and every field takes a unit (`32 km/h`). It can't do curved graphs; use more points instead.
- The Graph builder is `features/diagrams/graph.js` (the drawing) and `graph-engine.js` (the maths; what each pair of axes gives is the `RULES` table). Its example buttons are the `graphs` list in the course's `diagrams.js`, checked by `npm run check`.
- **Figure sketchpads** (14 to 19), for questions where you read a graph or a drawing. Each has past questions as examples:
  - *pV and TS cycles* (`dg-cycle`): the signs and sizes of W, Q and ΔU for every process, blank p, V and T worked out from the kind of process, engine or refrigerator, e and K.
  - *Which graph fits?* (`dg-match`): the slope and area of a curve you draw, a gallery of curve shapes with their formulas, and energies against distance (bungee, spring, slope with friction).
  - *Compare throws* (`dg-throws`), *Heating curves* (`dg-heat`), *Coils and current loops* (`dg-loops`) and *Stacked boxes* (`dg-stack`: counts the forces on each box, or finds what slides).
- **How to read a figure** (20, `dg-read`): a list of figure types you can search (English and Danish words), with steps, traps, past questions and buttons that open the right sketchpad.
- The figure sketchpads are `features/diagrams/figures.js` (drawing) and `figures-engine.js` (calculations). Their examples, the curve shapes and the list are `courses/10060-physics/diagrams-figures.js`. `npm run check` works out the examples and compares with `expect`.
- The address `#10060/diagrams/dg-fbd` opens one sketchpad, and the one you used last opens next time.
- The sketchpads are `courses/10060-physics/diagrams.js`, and the tool around them is `features/diagrams/`. Buttons name the function they run with `data-act="..."` (or `data-change="..."` on a menu); add a new function to `actions` at the end of that file. `npm run check` tells you when a button names a function that isn't there.

## Code

The Physics **Solver** tab has a **Python code** view with a Python library for every calculation in the course: the code from the course notebooks, and new code in the same style for the topics that had none (momentum, rotation, heat, gases, thermodynamics, gravitation, electric and magnetic fields, induction). There is one file per topic, in course order, in `courses/10060-physics/code/`:

`constants` · `kinematics` · `uncertainty` · `experiments` · `data_files` · `forces` · `simulation` · `work_energy` · `momentum` · `rotation` · `heat` · `gas` · `thermodynamics` · `gravitation` · `electric` · `magnetism` · `induction`, and `physics.py`, which imports them all.

- Every function has a docstring with the formula, the units and an `Example:` line. The bottom of each file solves the past exam questions and lecture examples of that topic with the functions, and prints the compendium's answer next to the result.
- In the tab: search the functions, read the code, and run Python in the page. **Try** runs a function's example, **Edit a copy** copies a function into the console so you can change it for a question that's a bit different, and **Run worked examples** runs the file's exam solutions. Plots are shown as pictures.
- Python runs in the browser with [Pyodide](https://pyodide.org). The first run downloads it with numpy, scipy, sympy, matplotlib and uncertainties (about 40 MB, then cached), so it needs internet the first time.
- **Many values, or a data file.** `data_files.py` reads Excel, CSV, text, JSON, `.npy`/`.npz` and MATLAB files (`read_table`, also with Danish decimal commas), fits a relation such as T ∝ k^α to two columns (`fit_relation`, `compare_relations`), solves an equation for every row (`solve_rows`), and finds areas, slopes and means. `data_template.py` does the same as plain code that needs none of the other files: the lines to change for another file, other columns, units or another relation are marked `<-- CHANGE` in steps 1 to 4. `code/example_data/` has an Excel, a Danish CSV and a text file to practise on. Data files are read in Jupyter or VS Code, not in the page.
- **Without internet (exam).** The page can show and download the code, but running it there needs internet. Use Jupyter or VS Code, and install the packages beforehand: `pip install numpy scipy sympy matplotlib uncertainties pandas openpyxl xlrd`. `check_packages()` in `data_files.py` says what is missing.
- To use the library in Jupyter or VS Code, click **Download all files (.zip)** or copy the `code` folder next to your notebook, then `from physics import *` (or one topic, `from rotation import *`). The `# %%` lines split each file into cells in VS Code.
- **Links between the tabs.** Each flashcard has **Code** buttons next to its compendium buttons: one shows the code for the card's topic, and exam cards also get the worked solution of that exam question. In the Compendium tab, the `</>` button next to a section shows its code, and the PDF itself says under each heading where to find it in the Solver ("Solver: Kinematics 1D & 2D › Braking, two phases & catching up › Braking and stopping distance (with reaction time)"); the list comes from `scripts/solver-links.mjs`. In the code view, tagged sections and worked exam questions have buttons that open the compendium there. The code opens in a pop-up with a link to the code view at that line, where you can run it.
- The links come from the code itself: a `# %%` line names its compendium sections, like `# %% Projectile motion   [compendium: kin-projectile]`, and a worked example whose heading says `print('--- Exam June 2025, Q13: ...')` links to that exam question. After changing them, run `npm run build-code`. Rebuild the compendium after changing these or the Solver's compendium links, for the references in the PDF.
- After editing a `.py` file, run `npm run build-code` so the app shows the new version (`npm run check` tells you when you forgot).

## How it's organised

```
index.html              Page frame: course header, Change course menu, tabs
style.css               Shared look (colours, buttons, header, menu, tabs)
app/app.js              Loads the chosen course and starts its study tools
courses/courses.js      The list of courses and which tools each one has
courses/<course>/       A course's own data: flashcard decks, images, ...
features/<tool>/        One study tool: its .js and .css (flashcards, compendium, code, solver, sheet, diagrams, guide, pyguide)
scripts/check.mjs       Checks courses and decks for mistakes (npm run check)
scripts/guide-cases.json  Example questions the Question guide must recognise (used by npm run check)
scripts/build-code.mjs  Bundles a course's .py files for the code view (npm run build-code)
scripts/solver-links.mjs  Where each compendium section is in the Solver (for the compendium PDF)
scripts/build-pyguide.py  Runs the examples of the NumPy & SymPy guide and saves them for the page (npm run build-pyguide)
scripts/build-sheet.py  Copies an Excel workbook into the app's Spreadsheet tool (npm run build-sheet)
```

Course data and tools are separate, so a tool such as flashcards can be reused by any course with its own deck, and a new tool can be added for the courses where it's useful.

## Add a course

1. Make a folder, for example `courses/01001-mathematics-1/`.
2. Put the course's data in it, for example a flashcard deck `cards.js` (see below).
3. Add an entry to `courses/courses.js`:

```js
{
  id: '01001',                      // used in the address and in saved progress; don't change it later
  code: '01001',
  name: 'Mathematics 1',
  color: ['#e8d9f2', '#26173a'],    // optional page colour: [light mode, dark mode]
  features: [
    {
      type: 'flashcards',
      scripts: ['courses/01001-mathematics-1/cards.js'],
      deck: '01001',
      images: 'courses/01001-mathematics-1/img/',
    },
  ],
},
```

4. Run `npm run check`.

A course can list several tools, and the same tool more than once (for example two flashcard decks with `label: 'Exam drill'` on one). Each gets its own tab and its own saved progress.

## Add or edit flashcards

A deck file registers itself under a name, which the course's `deck` setting points to:

```js
DECKS['01001'] = {
  limits: ["Limits", [
    ["L2", "Question text, with `code` in backticks", ["Correct answer", "Wrong", "Wrong", "Wrong"], "Explanation shown after answering."],
    ["E24 Q3", "Question with a figure", ["Correct", "Wrong", "Wrong", "Wrong"], "Explanation.", {i: "e24"}],
  ]],
};
```

- **Source**: `L5` for lecture 5, `E24 Q3` for exam 2024 question 3. When a year has more than one exam, add the month: `E2412 Q3` is the December 2024 exam, and `E2412T Q3` a training exam. Several sources are separated by `, `. The "From" menu filters on these.
- **Options**: always four, with the correct answer first. The page shuffles them.
- **Extras** (optional): `{c: "code block"}` shows code under the question, `{i: "name"}` shows `<images>name.png`.
- **Calculation cards**: add `{n: [value, "unit"]}`. The four options are then formulas, with the right one first. After picking a formula, a field asks for the result in that unit, which is checked against `value` within 2 % (set `tol: 0.05` for 5 %). The card counts as correct only when both the formula and the result are right. Write the given numbers and the unit in the question, and the worked solution in the explanation. Results can be typed as `3.87e6`, `3,87·10^6` or `3.87·10⁶`.
  ```js
  ["L1", "A car brakes from 25 m/s to rest at 5.0 m/s². Which formula gives the braking distance? Then calculate it in metres.", ["d = v₀²/(2a)", "d = v₀²/a", "d = v₀·a/2", "d = ½·a·v₀"], "d = 25²/(2·5.0) = 62.5 m.", {n: [62.5, "m"]}],
  ```
  When a deck has calculation cards, a Type menu (All cards, Calculations, Other questions) appears.
- **Symbolic calculations**: a card whose answer is a derived expression (like `aT²/3`) stays multiple choice, but add `{k: 1}` so the Type menu counts it as a calculation. "Other questions" should only hold understanding, logic and graph-reading cards.
- **Only add new cards at the end of a topic.** A card's id is its topic plus its position (`limits7`), and saved progress uses that id. Inserting or deleting cards in the middle moves saved progress onto the wrong cards.
- A new topic is a new key. It shows up in the topic menu and the progress list by itself.
- **Semester** (optional): a third item on a topic, `"spring"` or `"fall"`, as in `kin: ["Kinematics", [...], "spring"]`. When a deck has these, a Semester menu (Both, Spring, Fall) appears, and lecture sources show as "Spring lecture 3".

## Add a new study tool

A tool is a script in `features/<tool>/` that registers itself in `FEATURES`:

```js
FEATURES.formulas = {
  label: 'Formula sheet',                 // default tab name
  mount(el, { course, config, store, esc }) {
    // el      the element to draw into
    // course  the course entry from courses/courses.js
    // config  this tool's entry in the course's features list, with any settings you give it
    // store   store.load() and store.save(value) for this course and tool's saved data
    // esc     escapes text for use in HTML
    el.innerHTML = `<p>Hello ${esc(course.name)}</p>`;
    return () => {};                       // optional: undo global listeners when the user leaves the tab
  },
};
```

Then:

1. Add `<script src="features/<tool>/<tool>.js">` and its stylesheet to `index.html`, next to the flashcards ones.
2. Put its styles under one class (flashcards uses `.fc`) so they don't leak into other tools. Use the colour variables in `style.css` (`--card`, `--line`, `--reg`, `--ok`, `--no`, ...) to keep the same look.
3. Add its name to `known` in `scripts/check.mjs`.
4. Add `{ type: '<tool>', ... }` to the courses that should have it.

Scripts are plain scripts, not modules, so `index.html` keeps working when opened straight from a folder.
