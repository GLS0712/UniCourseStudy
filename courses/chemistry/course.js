// Chemistry: its study tools. Flashcards and a compendium, from the standard files in this folder, the Question guide, the Solver and Diagram Studio.
// Another tool is one more entry in the list.
COURSE('chemistry', {
  features: [
    ...standardTools('chemistry'),
    {
      // Question guide: from the words of a question to the theory, and to one or several formulas. The solver's,
      // compendium's and sketchpads' data are here for the names on the links.
      type: 'guide',
      id: 'guide',
      scripts: ['courses/chemistry/guide.js', 'courses/chemistry/guide-substances.js', 'courses/chemistry/guide-physical.js', 'courses/chemistry/guide-equilibria.js', 'courses/chemistry/solver-data.js', 'courses/chemistry/solver-engine.js', 'courses/chemistry/solver-cards.js', 'courses/chemistry/solver-exams.js', 'courses/chemistry/solver.js', 'courses/chemistry/formulas.js', 'courses/chemistry/studio-engine.js', 'courses/chemistry/diagrams.js', 'courses/chemistry/compendium.js'],
      guide: 'chemistry',
      solver: 'chemistry',
      formulas: 'chemistry',
      diagrams: 'chemistry',
      compendium: 'chemistry',
    },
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
    // Diagram Studio: draw and analyse molecules, Lewis structures, complexes, ... (features/diagrams).
    { type: 'diagrams', id: 'diagrams', scripts: ['courses/chemistry/studio-engine.js', 'courses/chemistry/diagrams.js'], diagrams: 'chemistry', checks: 'courses/chemistry/studio-cases.js' },
  ],
});
