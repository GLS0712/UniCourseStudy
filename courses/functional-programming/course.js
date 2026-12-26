// Functional programming: its study tools. Flashcards and a compendium, from the standard files in this folder, and the
// F# code library: examples to look up and copy, each with its types and output. The examples are in fsharp/*.fsx;
// `npm run build-fsguide -- functional-programming` runs them and writes fsharp.js.
COURSE('functional-programming', {
  features: [
    ...standardTools('functional-programming'),
    {
      type: 'pyguide',
      id: 'fsharp',
      label: 'F# code',
      scripts: ['courses/functional-programming/fsharp.js', 'courses/functional-programming/compendium.js'],
      guide: 'functional-programming',
      compendium: 'functional-programming',
      placeholder: 'reverse, tree height, træ, |>',
    },
  ],
});
