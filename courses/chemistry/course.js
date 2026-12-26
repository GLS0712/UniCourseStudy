// Chemistry: its study tools. Flashcards and a compendium, from the standard files in this folder, and the Solver.
// Another tool is one more entry in the list.
COURSE('chemistry', {
  features: [
    ...standardTools('chemistry'),
    {
      // The solver, chosen from the question types of the past exams. All its data tables are in solver-data.js, so it
      // works without internet. compendium.js is for the links to the sections that explain a calculator.
      type: 'solver',
      id: 'solver',
      scripts: ['courses/chemistry/solver-data.js', 'courses/chemistry/solver-engine.js', 'courses/chemistry/solver-cards.js', 'courses/chemistry/solver-exams.js', 'courses/chemistry/solver.js', 'courses/chemistry/solver-groups.js', 'courses/chemistry/formulas.js', 'courses/chemistry/lookup.js', 'courses/chemistry/compendium.js'],
      solver: 'chemistry',
      formulas: 'chemistry',
      lookup: 'chemistry',
      compendium: 'chemistry',
    },
  ],
});
