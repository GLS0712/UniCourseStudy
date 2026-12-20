"""Turns a course's Excel workbook into a data file the app's Spreadsheet tab can show: run `npm run build-sheet`.

The .xlsx stays the real thing (the tab has a button that opens it in Excel). This copies its cells, formulas,
the values Excel last calculated, colours, borders, column widths and merged cells into a .js file, so the
tab can show the same sheets in the page and recalculate them as you type.

Usage: python scripts/build-sheet.py [workbook.xlsx output.js id]
With no arguments it builds the 10060 Physics exam calculator. Needs openpyxl (pip install openpyxl).
"""
import hashlib
import json
import sys
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
DEFAULT = ('courses/10060-physics/10060_Fysik_Eksamensberegner.xlsx', 'courses/10060-physics/exam-calculator.js', '10060')


def colour(c):
    """An openpyxl colour as '#rrggbb', or None for theme/indexed/unset colours."""
    rgb = getattr(c, 'rgb', None) if c is not None else None
    return '#' + rgb[-6:].lower() if isinstance(rgb, str) and len(rgb) in (6, 8) else None


def style_of(cell):
    s = {}
    if cell.fill and cell.fill.fill_type == 'solid' and colour(cell.fill.fgColor):
        s['bg'] = colour(cell.fill.fgColor)
    f = cell.font
    if f.color is not None and colour(f.color):
        s['fg'] = colour(f.color)
    if f.b:
        s['b'] = 1
    if f.i:
        s['i'] = 1
    if f.sz and f.sz != 11:
        s['sz'] = int(f.sz) if float(f.sz).is_integer() else f.sz
    a = cell.alignment
    if a.horizontal in ('left', 'center', 'right'):
        s['al'] = a.horizontal
    if a.wrap_text:
        s['wrap'] = 1
    for side in ('left', 'right', 'top', 'bottom'):
        b = getattr(cell.border, side)
        if b.style:  # bl, br, bt, bb: 'thin #cbd5e1', 'medium #1b365d', ...
            s['b' + side[0]] = b.style + (' ' + colour(b.color) if colour(b.color) else '')
    if cell.number_format and cell.number_format != 'General':
        s['nf'] = cell.number_format
    return s


def main(src, out, key):
    src, out = ROOT / src, ROOT / out
    wb = load_workbook(src)                    # formulas
    cached = load_workbook(src, data_only=True)  # the values Excel calculated last time it saved
    styles, style_ids, sheets = [], {}, []
    for ws in wb.worksheets:
        vs = cached[ws.title]
        cells = {}
        for row in ws.iter_rows():
            for c in row:
                st = style_of(c)
                if c.value is None and not st:
                    continue
                k = json.dumps(st, sort_keys=True)
                if k not in style_ids:
                    style_ids[k] = len(styles)
                    styles.append(st)
                e = {'s': style_ids[k]}
                v = c.value
                if isinstance(v, str) and v.startswith('='):
                    e['f'] = v[1:]
                    v = vs[c.coordinate].value
                if v is not None:
                    e['v'] = v if isinstance(v, (int, float, str)) else str(v)
                cells[c.coordinate] = e
        ncols = ws.max_column
        widths = [round(ws.column_dimensions[get_column_letter(i)].width or 8.43, 2)
                  if get_column_letter(i) in ws.column_dimensions else 8.43 for i in range(1, ncols + 1)]
        heights = {r: d.height for r, d in ws.row_dimensions.items() if d.height}
        sheets.append({
            'name': ws.title,
            'rows': ws.max_row,
            'cols': widths,
            'heights': heights,
            'merges': sorted(str(m) for m in ws.merged_cells.ranges),
            'cells': cells,
        })
    data = {
        'file': str(src.relative_to(ROOT)).replace('\\', '/'),
        'sha256': hashlib.sha256(src.read_bytes()).hexdigest(),
        'styles': styles,
        'sheets': sheets,
    }
    out.write_text(
        '// Made by scripts/build-sheet.py from ' + data['file'] + '. Do not edit: change the .xlsx and run npm run build-sheet.\n'
        'var SHEETS = typeof SHEETS != "undefined" ? SHEETS : {};\n'
        f'SHEETS[{json.dumps(key)}] = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n',
        encoding='utf-8', newline='\n')
    print(f'Wrote {out.relative_to(ROOT)}: {len(sheets)} sheets, {sum(len(s["cells"]) for s in sheets)} cells.')


if __name__ == '__main__':
    args = sys.argv[1:] or DEFAULT
    if len(args) != 3:
        sys.exit('Usage: python scripts/build-sheet.py [workbook.xlsx output.js id]')
    main(*args)
