# Working on a course

Everything about a course is in its own folder, `courses/<folder>/`. To work on one course, open only that folder and this file. The other course folders are never needed, and some of their files are very large.

## Add a course

1. **On `main`:** if the course isn't in `courses/courses.js` yet, add a line to the category it belongs to (or add a category). Nothing else in the shared files has to change.
2. **On the course's own branch, in its own worktree** (several courses can be worked on at the same time, and they would otherwise overwrite each other's files):
   ```
   git worktree add .claude/worktrees/mat-a -b course/mat-a main
   ```
3. In that worktree, run `npm run new-course -- mat-a`. It copies `templates/course/` to `courses/mat-a/`, with an empty deck and an empty compendium. Files that exist are kept.
4. Fill in the flashcards and the compendium (below), and run `npm run check -- mat-a`.
5. Commit, then merge from the main folder, which has `main` checked out: `git merge course/mat-a`. Don't push unless Gustav asks. Afterwards: `git worktree remove .claude/worktrees/mat-a`.

A course branch only changes files in its own course folder, so course branches never conflict. Changes to shared files (`app/`, `features/`, `scripts/`, `templates/`, `courses/courses.js`, `style.css`) go on `main`.

## The files of a course

```
course.js              Its study tools. New courses use standardTools(id): flashcards and a compendium
cards.js               The flashcards
img/                   Figures for the flashcards (.png)
compendium-src/        What you write for the compendium
  config.json          Title, introduction, and "parts": {"10": "Heading above chapter file 10-..."}
  chapters/            One HTML file per chapter, in order of the number: 10-limits.html, 11-derivatives.html
  refs/                Which section explains each card, one file per topic: {"limits1": "lim-standard"}
  search/              Optional: keywords.json (section id -> extra search words) and synonyms.json (groups of words)
  style.css, hooks.mjs Optional: extra styles, and additions to the build that only this course needs
compendium.pdf, compendium.js, compendium-search.js, compendium-pdf.js   Written by the build; don't open or edit them
```

A course with more tools than the standard two lists them in its `course.js`: `features: [...standardTools('mat-a'), { type: 'sheet', ... }]`. The settings of a tool are described at the top of `features/<type>/<type>.js`. The same tool can be listed twice, with an `id` and a `label`; each gets its own tab and saved progress.

## Flashcards

The deck is `cards.js`:

```js
DECKS['mat-a'] = {
  limits: ["Limits", [
    ["L2", "Question text, with `code` in backticks", ["Correct answer", "Wrong", "Wrong", "Wrong"], "Explanation shown after answering."],
    ["E24 Q3", "Question with a figure", ["Correct", "Wrong", "Wrong", "Wrong"], "Explanation.", {i: "e24"}],
  ]],
};
```

- **Source**: `B` for a baseline card, written from the learning goals before the course has slides; `L5` for lecture 5, `E24 Q3` for exam 2024 question 3. When a year has more than one exam, add the month: `E2412 Q3` is the December 2024 exam, and `E2412T Q3` a training exam. Several sources are separated by `, `. The "From" menu filters on these.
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

## Compendium

A chapter is plain HTML, without `<html>` or `<body>`:

```html
<h1 id="lim">Limits</h1>
<p>Text with math \(x^2\) in a line.</p>
<h2 id="lim-standard">Standard limits</h2>
<div class="formula">\[ \lim_{x\to0}\frac{\sin x}{x}=1 \]</div>
<h3 id="lim-sine-example">Example</h3>
<div class="example"><p class="h">Example title</p><p>...</p></div>
```

- `h1` is a chapter and `h2` a section; both are numbered by the build and need an `id`. An `h3` with an `id` can be linked to and searched. Ids are unique in the whole compendium.
- Boxes: `formula`, `example` (add `long` if it may break over pages), `note` (a warning), `tip`. Also `cols` (two columns), `src` (source), `answer`. The styles are `scripts/compendium/style.css`.
- A solved exam question has the id `ex-e2412-q3` (exam December 2024, question 3). Cards with the source `E2412 Q3` then link to it by themselves.
- Once a compendium is built, every card must have a section in `refs/`; `npm run check` lists the ones that don't.

**Build it:** `npm run compendium -- mat-a` writes the PDF and the files the app reads. Run `npm install --prefix scripts/compendium` first, once per worktree. It needs Chrome or Edge. After changing only `search/`, `npm run compendium -- mat-a search` is enough (after a full build in the same worktree).
