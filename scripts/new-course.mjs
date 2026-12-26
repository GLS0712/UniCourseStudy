// Sets up a course's folder from templates/course/: npm run new-course -- <course id>
// The course must be in courses/courses.js first. Files that are already there are left alone.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { ROOT, findCourse } from './courses.mjs';

const c = findCourse(process.argv[2]);
const from = join(ROOT, 'templates/course');
for (const f of readdirSync(from, { recursive: true, withFileTypes: true }).filter(f => f.isFile())) {
  const rel = join(f.parentPath ?? f.path, f.name).slice(from.length + 1).replaceAll('\\', '/'), to = join(ROOT, c.path, rel);
  if (existsSync(to)) { console.log(`Kept  ${c.path}${rel}`); continue; }
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, readFileSync(join(from, rel), 'utf8').replaceAll('{{id}}', c.id).replaceAll('{{name}}', c.name).replaceAll('{{path}}', c.path));
  console.log(`Added ${c.path}${rel}`);
}
