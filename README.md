# UniCourseStudy

Study tools for my university courses, in one page. Pick a course with **Change course**; each course has its own set of study tools, shown as tabs when there is more than one.

| Course | Study tools |
| --- | --- |
| 02132 Computer systems | Flashcards: 323 cards from the 2026 lecture slides and past exams (2009 to 2025) |

## Use it

Open `index.html` in a browser. There is no build step and nothing to install.

To run it from a local web server instead, run `npm start` (needs Node.js).

- The address remembers where you are: `index.html#02132` opens Computer systems, and `#02132/flashcards` opens a specific tab. The page also reopens the course you used last.
- Progress is saved in the browser's local storage, separately for each course and tool. It stays on that browser and device.

## How it's organised

```
index.html              Page frame: course header, Change course menu, tabs
style.css               Shared look (colours, buttons, header, menu, tabs)
app/app.js              Loads the chosen course and starts its study tools
courses/courses.js      The list of courses and which tools each one has
courses/<course>/       A course's own data: flashcard decks, images, ...
features/<tool>/        One study tool: its .js and .css
scripts/check.mjs       Checks courses and decks for mistakes (npm run check)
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

- **Source**: `L5` for lecture 5, `E24 Q3` for exam 2024 question 3. Several sources are separated by `, `. The "From" menu filters on these.
- **Options**: always four, with the correct answer first. The page shuffles them.
- **Extras** (optional): `{c: "code block"}` shows code under the question, `{i: "name"}` shows `<images>name.png`.
- **Only add new cards at the end of a topic.** A card's id is its topic plus its position (`limits7`), and saved progress uses that id. Inserting or deleting cards in the middle moves saved progress onto the wrong cards.
- A new topic is a new key. It shows up in the topic menu and the progress list by itself.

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
