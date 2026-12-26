// Additions to the build for this course, so the printed compendium can be used without links:
//   <a href="#id" data-p></a>    in a chapter becomes "section 3.4, p. 27"
//   data-p="page"               gives only "p. 27"
//   <span class="ix" data-t="term" data-id="id"></span> lines in a chapter become an alphabetical index with page numbers
// Section and page numbers come from the build before (out/sections.json), so build twice after changing the chapters.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), 'out/sections.json');
const at = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const errors = [];
let unknown = 0;
const place = id => { if (!at[id]) unknown++; return at[id] || { n: '?', p: '?' }; };

export default {
  errors,
  chapter(html) {
    html = html.replaceAll('<p class="h">', '<p class="h" style="break-after:avoid">');   // a box title never stands alone at the foot of a page
    html = html.replace(/<a href="#([^"]+)" data-p><\/a>/g, (_, id) => {
      const s = place(id);
      return `<a href="#${id}">${s.n ? `section ${s.n}, ` : ''}p.&nbsp;${s.p}</a>`;
    });
    html = html.replace(/<a href="#([^"]+)" data-p="page"><\/a>/g, (_, id) => `<a href="#${id}">p.&nbsp;${place(id).p}</a>`);
    const words = [...html.matchAll(/<span class="ix" data-t="([^"]+)" data-id="([^"]+)"><\/span>\n?/g)];
    if (!words.length) return html;
    const entries = {};
    for (const [, t, ids] of words) (entries[t] ||= []).push(...ids.split(' '));
    let letter = '', out = '<div style="columns:3;column-gap:14pt;font-size:8.8pt;line-height:1.4">';
    for (const t of Object.keys(entries).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))) {
      const first = /[a-z]/i.test(t[0]) ? t[0].toUpperCase() : '#';
      if (first !== letter) { out += `<div style="font-weight:700;color:var(--navy);margin-top:5pt;break-after:avoid">${first}</div>`; letter = first; }
      const pages = [...new Map(entries[t].map(id => [place(id).p, id])).entries()].sort((a, b) => a[0] - b[0]);
      out += `<div style="break-inside:avoid;padding-left:8pt;text-indent:-8pt">${t}, ${pages.map(([p, id]) => `<a href="#${id}">${p}</a>`).join(', ')}</div>`;
    }
    const start = html.indexOf(words[0][0]);
    html = html.slice(0, start) + '@@INDEX@@' + html.slice(start);
    for (const [w] of words) html = html.replace(w, '');
    return html.replace('@@INDEX@@', out + '</div>');
  },
  finish: () => unknown ? `${unknown} page references not known yet: build once more` : 'all page references filled in',
};
