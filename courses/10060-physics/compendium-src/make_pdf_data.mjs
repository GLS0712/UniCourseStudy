// Writes the compendium PDF as a script (compendium-pdf.js next to compendium.pdf) for the app's own PDF viewer
// (features/compendium/pdfview.js): a page opened from files on disk may load a script but not read another file.
// Usage: node make_pdf_data.mjs <the PDF> <the script to write> <the PDF's path in the app, e.g. courses/10060-physics/compendium.pdf>
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [, , pdf, outFile, appPath] = process.argv;
const bytes = readFileSync(pdf);
const sha = createHash('sha256').update(bytes).digest('hex');
writeFileSync(outFile, `// Generated from the compendium build: do not edit by hand. The PDF ${appPath} in base64, for the app's PDF viewer.
// sha256 of the PDF: ${sha}
var PDF_DATA = window.PDF_DATA || {}; window.PDF_DATA = PDF_DATA;
PDF_DATA['${appPath}'] = '${bytes.toString('base64')}';
`);
console.log(`Wrote ${outFile} (${(bytes.length / 1e6).toFixed(1)} MB PDF)`);
