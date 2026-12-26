// Chemistry: its study tools. Flashcards and a compendium, from the standard files in this folder. Another tool is one more
// entry in the list: features: [...standardTools('chemistry'), { type: '...', ... }].
COURSE('chemistry', {
  features: [
    ...standardTools('chemistry'),
    // Diagram Studio: draw and analyse molecules, Lewis structures, complexes, ... (features/diagrams).
    { type: 'diagrams', id: 'diagrams', scripts: ['courses/chemistry/studio-engine.js', 'courses/chemistry/diagrams.js'], diagrams: 'chemistry', checks: 'courses/chemistry/studio-cases.js' },
  ],
});
