// The list of courses. Add a course by adding an entry here; see README.md, "Add a course".
//
// id        Short id, used in the address (#02132) and in saved progress. Never change it later.
// code      Course number shown in the course menu.
// name      Course name.
// color     Optional page colour for this course: [light mode, dark mode].
// features  The study tools this course has, in tab order. Each one:
//             type     Which tool, from the features/ folder (for now: "flashcards").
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
];
