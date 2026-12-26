# UniCourseStudy

Study tools for my university courses, in one page. Pick a course with **Change category**: the courses are sorted by category, and each has its own study tools, shown as tabs.

| Category | Courses |
| --- | --- |
| Math | Mat A, Mat B, Statistics |
| Natural sciences | 10060 Physics, Chemistry |
| Computer science | Algorithms and data structures 1 and 2, Functional programming, Data modelling, 02132 Computer systems |
| Society | Science, Technology and Society |

Every new course starts with flashcards and a compendium. Physics has more tools; they are described in [its own README](courses/10060-physics/README.md). A course in the menu that has no folder yet says "isn't set up yet".

## Use it

Open `index.html` in a browser. There is no build step and nothing to install.

To run it from a local web server instead, run `npm start` (needs Node.js).

- The address remembers where you are: `index.html#02132` opens Computer systems, and `#02132/flashcards` opens a specific tab. The page also reopens the course you used last.
- Progress is saved in the browser's local storage, separately for each course and tool. It stays on that browser and device.

## How it's organised

```
index.html              Page frame: course header, Change category menu, tabs
style.css               Shared look (colours, buttons, header, menu, tabs)
app/app.js              Loads the chosen course and starts its study tools
courses/courses.js      The categories and their courses (only the list)
courses/README.md       How to add and work on a course
courses/<course>/       Everything about one course, starting from its course.js
features/<tool>/        One study tool, without course data (flashcards, compendium, code, solver, sheet, diagrams, guide, pyguide)
templates/course/       The empty course that npm run new-course copies
scripts/new-course.mjs  Sets up a course's folder (npm run new-course -- <id>)
scripts/check.mjs       Checks the courses for mistakes (npm run check, or npm run check -- <id> for one)
scripts/compendium/     Builds a course's compendium (npm run compendium -- <id>)
scripts/build-*, scripts/solver-links.mjs   For the tools only Physics has
```

The page loads only the course that is open, and a course never needs another course's files.

## Add or edit a course

See [courses/README.md](courses/README.md).

## Add a new study tool

A tool is a script in `features/<tool>/` that registers itself in `FEATURES`:

```js
FEATURES.formulas = {
  label: 'Formula sheet',                 // default tab name
  mount(el, { course, config, store, esc }) {
    // el      the element to draw into
    // course  the course: its entry in courses/courses.js and its course.js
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
4. Add `{ type: '<tool>', ... }` to the `course.js` of the courses that should have it.

Scripts are plain scripts, not modules, so `index.html` keeps working when opened straight from a folder.
