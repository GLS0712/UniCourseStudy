# Computer systems flashcards

Multiple-choice flashcards for DTU course 02132 Computer Systems. The cards come from the 2026 lecture slides and past exams (2009 to 2025): 323 cards in 12 topics.

## Use it

Open `index.html` in a browser. There is no build step and nothing to install.

If you would rather run it from a local web server, run `npm start` (needs Node.js).

- Pick a topic, a source (slides or past exams) and a pile (all, not answered yet, missed last time, starred).
- Answer with the mouse or the keys 1 to 4. Enter goes to the next card and S stars a card.
- A card you miss comes back later in the same round.
- Progress is saved in your browser's local storage, so it stays on that browser and device.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page layout |
| `style.css` | All styling (light and dark mode follow your system setting) |
| `app.js` | Quiz logic: filtering, shuffling, scoring, progress, keyboard shortcuts |
| `cards.js` | Every card, grouped by topic |
| `img/` | Figures used by exam cards |
| `scripts/check-cards.mjs` | Checks `cards.js` for mistakes |

## Add or edit cards

Cards live in `cards.js`. Each topic looks like this:

```js
hw: ["Digital hardware", [
  ["L5", "Question text, with `code` in backticks", ["Correct answer", "Wrong", "Wrong", "Wrong"], "Explanation shown after answering."],
  ["E24 Q3", "Question with a figure", ["Correct", "Wrong", "Wrong", "Wrong"], "Explanation.", {i: "e24"}],
]],
```

- **Source**: `L5` for lecture 5, `E24 Q3` for exam 2024 question 3. Several sources are separated by `, `.
- **Options**: always four, with the correct answer first. The page shuffles them.
- **Extras** (optional): `{c: "code block"}` shows code under the question, `{i: "name"}` shows `img/name.png`.
- **Only add new cards at the end of a topic.** A card's id is its topic plus its position (`hw7`), and saved progress uses that id. Inserting or deleting cards in the middle moves saved progress onto the wrong cards.
- To add a new topic, add a new key (for example `os: ["Operating systems", [ ... ]]`). It shows up in the topic menu and the progress list by itself.

After editing, run:

```
npm run check
```

It reports cards with a missing explanation, the wrong number of options, duplicate options, a malformed source, or an image that is not in `img/`.
