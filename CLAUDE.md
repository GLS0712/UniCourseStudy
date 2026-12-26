# UniCourseStudy

Study app: plain HTML and JavaScript, no build step, works when `index.html` is opened from disk (so classic scripts, no modules in the page).

- **Working on one course:** read `courses/README.md`, then only `courses/<that course>/`. Never read another course's folder. Course ids and folders are in `courses/courses.js`.
- **Search before opening.** Never open whole: `compendium.pdf`, `compendium-pdf.js`, `compendium-search.js`, `compendium.js`, and in Physics `code.js`, `solver.js`, `pyguide.js`. `cards.js` files are long: search for the topic key.
- `features/flashcards/` and `features/compendium/` are shared by all courses; the other `features/` are used by Physics only. No course data in `features/`, `scripts/` or `templates/`.
- **Branches:** course work on `course/<id>`, in its own git worktree, changing only that course's folder. Shared changes on `main`. Merge to `main` locally when done; don't push unless asked.
- New courses have only flashcards and a compendium until Gustav says what each exam allows.
- Run `npm run check` (or `npm run check -- <id>`) before committing.
- `computer-systems-flashcards/` is the old standalone version, not part of the app.
