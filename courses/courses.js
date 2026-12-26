// The course menu: categories, with their courses. This file is only the list. Everything about one course is in its
// own folder, courses/<folder>/, and starts from the course.js there, which is loaded when the course is opened.
// To add a course, see courses/README.md.
//
// Category:  id, name, and color, the page colour of its courses: [light mode, dark mode].
// Course:    id      Used in the address (#mat-a) and in saved progress. Never change it later.
//            name    Course name.
//            code    Optional course number, shown above the name.
//            folder  Optional: its folder in courses/, when that is not the same as the id.
const CATEGORIES = [
  {
    id: 'math', name: 'Math', color: ['#f3e2b3', '#24211a'],
    courses: [
      { id: 'mat-a', name: 'Mat A' },
      { id: 'mat-b', name: 'Mat B' },
      { id: 'statistics', name: 'Statistics' },
    ],
  },
  {
    id: 'science', name: 'Natural sciences', color: ['#cfe6c6', '#14291a'],
    courses: [
      { id: '10060', code: '10060', name: 'Physics', folder: '10060-physics' },
      { id: 'chemistry', name: 'Chemistry' },
    ],
  },
  {
    id: 'computing', name: 'Computer science', color: ['#a9d7e5', '#0b2730'],
    courses: [
      { id: 'algorithms-1', name: 'Algorithms and data structures 1' },
      { id: 'algorithms-2', name: 'Algorithms and data structures 2' },
      { id: 'functional-programming', name: 'Functional programming' },
      { id: 'data-modelling', name: 'Data modelling' },
      { id: '02132', code: '02132', name: 'Computer systems', folder: '02132-computer-systems' },
    ],
  },
  {
    id: 'society', name: 'Society', color: ['#f2d3cc', '#301b18'],
    courses: [
      { id: 'sts', name: 'Science, Technology and Society' },
    ],
  },
];

// Every course, in menu order, with its folder's path and its category.
const COURSES = CATEGORIES.flatMap(category => category.courses.map(c =>
  ({ color: category.color, ...c, category, path: `courses/${c.folder || c.id}/` })));

// A course's course.js calls this with its study tools: COURSE('mat-a', { features: [...] }). It may also set color.
function COURSE(id, settings) {
  const course = COURSES.find(c => c.id === id);
  if (!course) throw new Error(`Course "${id}" is not in courses/courses.js.`);
  Object.assign(course, settings);
}

// The tools every new course starts with: flashcards and a compendium, reading the standard files in the course's folder.
function standardTools(id) {
  const { path } = COURSES.find(c => c.id === id);
  return [
    { type: 'flashcards', id: 'flashcards', scripts: [path + 'cards.js', path + 'compendium.js'], deck: id, compendium: id, images: path + 'img/' },
    { type: 'compendium', id: 'compendium', scripts: [path + 'compendium.js', path + 'compendium-search.js'], compendium: id },
  ];
}
