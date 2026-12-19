# UniCourseStudy

Study tools for my university courses, in one page. Pick a course with **Change course**; each course has its own set of study tools, shown as tabs when there is more than one.

| Course | Study tools |
| --- | --- |
| 02132 Computer systems | Flashcards: 323 cards from the 2026 lecture slides and past exams (2009 to 2025) |
| 10060 Physics | Flashcards: 294 cards from the spring and fall lecture slides and past exams (2017 to 2025), 66 of them calculations. Compendium: a 235-page PDF with the theory, formulas and examples from the slides and all six past exams solved; every card links to the section that explains it. Code: a Python library with about 580 functions for every topic, which you can read and run in the page |

## Use it

Open `index.html` in a browser. There is no build step and nothing to install.

To run it from a local web server instead, run `npm start` (needs Node.js).

- The address remembers where you are: `index.html#02132` opens Computer systems, and `#02132/flashcards` opens a specific tab. The page also reopens the course you used last.
- Progress is saved in the browser's local storage, separately for each course and tool. It stays on that browser and device.

## Compendium

Physics has a **Compendium** tab with the PDF and its contents. On each flashcard, the buttons under the question open the compendium in a pop-up at the section that explains the card, and exam cards also get a button for the solved exam question. They work before and after answering, and closing the pop-up leaves the card where it was.

The PDF is built from `courses/10060-physics/compendium-src/`: one HTML file per chapter in `chapters/`, and in `refs/` the section each card links to (`{"kin1": "kin-graphs", ...}`). To rebuild after editing, run `npm install` and then `npm run build` in that folder. It needs Chrome (set `CHROME` to its path), Python with `pypdf` (set `PYTHON` if it isn't `python3`) and `pdfinfo`. The build writes `compendium.pdf` and `compendium.js` (section numbers, titles and pages, and the card links) next to the deck. `npm run check` reports any card without a section.

## Code

Physics has a **Code** tab with a Python library for every calculation in the course: the code from the course notebooks, and new code in the same style for the topics that had none (momentum, rotation, heat, gases, thermodynamics, gravitation, electric and magnetic fields, induction). There is one file per topic, in course order, in `courses/10060-physics/code/`:

`constants` · `kinematics` · `uncertainty` · `experiments` · `forces` · `simulation` · `work_energy` · `momentum` · `rotation` · `heat` · `gas` · `thermodynamics` · `gravitation` · `electric` · `magnetism` · `induction`, and `physics.py`, which imports them all.

- Every function has a docstring with the formula, the units and an `Example:` line. The bottom of each file solves the past exam questions and lecture examples of that topic with the functions, and prints the compendium's answer next to the result.
- In the tab: search the functions, read the code, and run Python in the page. **Try** runs a function's example, **Edit a copy** copies a function into the console so you can change it for a question that's a bit different, and **Run worked examples** runs the file's exam solutions. Plots are shown as pictures.
- Python runs in the browser with [Pyodide](https://pyodide.org). The first run downloads it with numpy, scipy, sympy, matplotlib and uncertainties (about 40 MB, then cached), so it needs internet the first time.
- To use the library in Jupyter or VS Code, click **Download all files (.zip)** or copy the `code` folder next to your notebook, then `from physics import *` (or one topic, `from rotation import *`). The `# %%` lines split each file into cells in VS Code.
- **Links between the three tabs.** Each flashcard has **Code** buttons next to its compendium buttons: one shows the code for the card's topic, and exam cards also get the worked solution of that exam question. In the Compendium tab, the `</>` button next to a section shows its code, and the PDF itself says under each heading which file, section and line has the code ("Python code: kinematics.py › Projectile motion (line 554)"). In the Code tab, tagged sections and worked exam questions have buttons that open the compendium there. The code opens in a pop-up with a link to the Code tab at that line, where you can run it.
- The links come from the code itself: a `# %%` line names its compendium sections, like `# %% Projectile motion   [compendium: kin-projectile]`, and a worked example whose heading says `print('--- Exam June 2025, Q13: ...')` links to that exam question. After changing them, run `npm run build-code`, and rebuild the compendium for the references in the PDF.
- After editing a `.py` file, run `npm run build-code` so the app shows the new version (`npm run check` tells you when you forgot).

## How it's organised

```
index.html              Page frame: course header, Change course menu, tabs
style.css               Shared look (colours, buttons, header, menu, tabs)
app/app.js              Loads the chosen course and starts its study tools
courses/courses.js      The list of courses and which tools each one has
courses/<course>/       A course's own data: flashcard decks, images, ...
features/<tool>/        One study tool: its .js and .css (flashcards, compendium, code)
scripts/check.mjs       Checks courses and decks for mistakes (npm run check)
scripts/build-code.mjs  Bundles a course's .py files for the Code tab (npm run build-code)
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
