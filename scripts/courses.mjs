// Reads the course list for the scripts, the same way the page does.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import vm from 'node:vm';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

// The courses of courses/courses.js, run in ctx. `ready` is false for a course that has no course.js yet.
export function readCourses(ctx = vm.createContext({})) {
  const run = f => vm.runInContext(readFileSync(join(ROOT, f), 'utf8'), ctx, { filename: f });
  run('courses/courses.js');
  const courses = vm.runInContext('COURSES', ctx);
  for (const c of courses) if (c.ready = existsSync(join(ROOT, c.path, 'course.js'))) run(c.path + 'course.js');
  return courses;
}

// A course by its id or its folder's name; stops the script with the list of ids when there is none.
export function findCourse(name, courses = readCourses()) {
  const c = courses.find(c => c.id === name || c.path === `courses/${name}/`);
  if (c) return c;
  console.error(`${name ? `There is no course "${name}"` : 'Name a course'}. The ids in courses/courses.js are: ${courses.map(c => c.id).join(', ')}`);
  process.exit(1);
}
