// The list of courses. Add a course by adding an entry here; see README.md, "Add a course".
//
// id        Short id, used in the address (#02132) and in saved progress. Never change it later.
// code      Course number shown in the course menu.
// name      Course name.
// color     Optional page colour for this course: [light mode, dark mode].
// features  The study tools this course has, in tab order. Each one:
//             type     Which tool, from the features/ folder: "flashcards", "compendium", "solver", "code",
//                      "sheet", "diagrams", "guide" or "pyguide".
//             label    Optional tab name. Defaults to the tool's own name.
//             scripts  Data files to load before the tool starts.
//             ...      Any other settings the tool reads (see that tool's section in README.md).
const COURSES = [
  {
    id: '02132',
    code: '02132',
    name: 'Computer systems',
    color: ['#a9d7e5', '#0b2730'],
    features: [
      {
        type: 'flashcards',
        scripts: ['courses/02132-computer-systems/cards.js'],
        deck: '02132',
        images: 'courses/02132-computer-systems/img/',
        // Kept from the first version of the flashcards, so progress saved there carries over.
        storageKey: 'cs-cards-1',
      },
    ],
  },
  {
    id: '10060',
    code: '10060',
    name: 'Physics',
    color: ['#d9d2f3', '#1f1a38'],
    features: [
      {
        type: 'flashcards',
        scripts: ['courses/10060-physics/cards.js', 'courses/10060-physics/compendium.js', 'courses/10060-physics/code.js'],
        deck: '10060',
        compendium: '10060',
        library: '10060',
        images: 'courses/10060-physics/img/',
      },
      {
        type: 'compendium',
        id: 'compendium',
        // compendium-search.js: the text and search words of each section, for the search bar (after compendium.js).
        scripts: ['courses/10060-physics/compendium.js', 'courses/10060-physics/compendium-search.js', 'courses/10060-physics/code.js'],
        compendium: '10060',
        library: '10060',
        // Where a question with arrays of data in it goes (and where the sections about fits have a link to).
        arrays: { at: '#10060/solver/curve-fit', sections: ['exp-powerlaw', 'exp-regression', 'exp-residuals', 'exp-fit-check'] },
      },
      {
        // Question guide: from the words of a question to the theory, and to one or several formulas. The solver's,
        // compendium's and sketchpads' data are here for the names on the links.
        type: 'guide',
        id: 'guide',
        scripts: ['courses/10060-physics/guide.js', 'courses/10060-physics/guide-mechanics.js', 'courses/10060-physics/guide-fields.js', 'courses/10060-physics/solver.js', 'courses/10060-physics/formulas.js', 'courses/10060-physics/formulas-basics.js', 'courses/10060-physics/formulas-general.js', 'courses/10060-physics/diagrams.js', 'courses/10060-physics/diagrams-figures.js', 'courses/10060-physics/compendium.js'],
        guide: '10060',
        arrays: { at: '#10060/solver/curve-fit' },
        solver: '10060',
        formulas: '10060',
        diagrams: '10060',
        compendium: '10060',
      },
      {
        // The solver, with the Python code library as its second view (Solver / Python code switch).
        type: 'solver',
        id: 'solver',
        scripts: ['courses/10060-physics/solver.js', 'courses/10060-physics/solver-groups.js', 'courses/10060-physics/solver-layout.js', 'courses/10060-physics/arrays.js', 'courses/10060-physics/formulas.js', 'courses/10060-physics/formulas-basics.js', 'courses/10060-physics/formulas-general.js', 'courses/10060-physics/lookup.js', 'courses/10060-physics/code.js', 'courses/10060-physics/compendium.js'],
        solver: '10060',
        // Extra fill-in-what-you-know calculators for the Python functions the solver didn't have, and the general
        // building-block formulas of each topic (formulas-basics.js).
        formulas: '10060',
        // Formula lookup: pick the quantities you have and need, get the calculators that connect them.
        lookup: '10060',
        library: '10060',
        compendium: '10060',
        // The code view keeps the saved console and file of the old Code tab.
        codeStorageKey: 'ucs:10060:code',
      },
      {
        // NumPy and SymPy guide: recipes, functions and error messages, each with an example and its output.
        // code.js and compendium.js are here for the links.
        type: 'pyguide',
        id: 'python',
        label: 'NumPy & SymPy',
        scripts: ['courses/10060-physics/pyguide.js', 'courses/10060-physics/code.js', 'courses/10060-physics/compendium.js'],
        guide: '10060',
        library: '10060',
        compendium: '10060',
      },
      {
        // The exam calculator workbook (10060_Fysik_Eksamensberegner.xlsx), in the page and as the Excel file.
        type: 'sheet',
        id: 'calculator',
        label: 'Exam calculator',
        scripts: ['courses/10060-physics/exam-calculator.js'],
        sheet: '10060',
      },
      {
        // Diagram Studio: sketchpads for the questions you answer by drawing (charges, wires, forces, orbits, B(t), ...).
        type: 'diagrams',
        id: 'diagrams',
        scripts: ['courses/10060-physics/diagrams.js', 'courses/10060-physics/diagrams-figures.js'],
        diagrams: '10060',
      },
    ],
  },
];
