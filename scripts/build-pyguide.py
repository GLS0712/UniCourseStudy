"""Builds the NumPy & SymPy guide: runs every example and saves the code with its output.

Usage:  npm run build-pyguide      (needs numpy, scipy, sympy, matplotlib, uncertainties and pandas)

Reads courses/10060-physics/pyguide/*.py, in name order, and writes courses/10060-physics/pyguide.js.
The outputs are saved in the page, so the guide works without Python and without internet.

A file starts with a comment that has a line `# part: NumPy` (its heading in the contents). Then:

  # %% [group] NumPy: make arrays      starts a group
  # %% np.linspace                     starts an entry; the rest of the line is its title
  # id: np-linspace                    its address, #10060/python/np-linspace. Never change it later
  # fn: np.linspace(start, stop, n)    optional: how to write it
  # for: What you use it for.
  # words: extra search words          optional; Danish ones are welcome
  # note: Something to watch out for.  optional, as many as you like
  # see: np-arange cmp:exp-powerlaw    optional links: entries, cmp:<compendium section>, and
                                       code:<file.py>[:<function>] in the Python code library
  # link: solver/suvat Its text        optional, as many as you like: a link to another tab of the course
  # expect: 0.50                       optional: text the output must contain, or the build stops
  # error: TypeError                   optional: the example fails with this error, and the working code
                                       comes after a line `# --- fix`
  import numpy as np                   the example. It must run by itself, imports included
"""
import ast, base64, contextlib, glob, hashlib, io, json, os, re, sys, warnings

os.environ['MPLBACKEND'] = 'agg'
import matplotlib.pyplot as plt
import numpy as np

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COURSE, FOLDER = '10060', 'courses/10060-physics/pyguide'
KEYS = {'id', 'fn', 'for', 'words', 'note', 'see', 'expect', 'error', 'link'}
PRINT_OPTIONS = np.get_printoptions()


def run(code):
    """Runs an example by itself. Returns (printed text, pictures, the error or None)."""
    np.set_printoptions(**PRINT_OPTIONS)
    plt.close('all')
    pictures, out, error = [], io.StringIO(), None

    def show():
        for n in plt.get_fignums():
            fig, f = plt.figure(n), io.BytesIO()
            fig.set_size_inches(5, 3.4)
            fig.savefig(f, format='png', dpi=110, bbox_inches='tight')
            pictures.append(base64.b64encode(f.getvalue()).decode())
        plt.close('all')

    plt.show = show
    with contextlib.redirect_stdout(out), warnings.catch_warnings():
        warnings.simplefilter('ignore')
        try:
            exec(compile(ast.parse(code), '<example>', 'exec'), {'__name__': '__example__'})
        except Exception as e:
            error = e
    return out.getvalue().rstrip(), pictures, error


def parse(path):
    text = open(path, encoding='utf8').read().replace('\r\n', '\n')
    head, *cells = re.split(r'^# %% ', text, flags=re.M)
    part = re.search(r'^# part: (.+)$', head, re.M).group(1)
    groups = []
    for cell in cells:
        title, _, body = cell.partition('\n')
        if title.startswith('[group] '):
            groups.append({'title': title[8:].strip(), 'part': part, 'items': []})
            continue
        e = {'title': title.strip(), 'note': [], 'link': []}
        lines = body.split('\n')
        while lines and (m := re.match(r'# (\w+): (.*)$', lines[0])) and m[1] in KEYS:
            e[m[1]].append(m[2]) if m[1] in ('note', 'link') else e.__setitem__(m[1], m[2])
            lines.pop(0)
        e['code'] = '\n'.join(lines).strip()
        groups[-1]['items'].append(e)
    return hashlib.sha256(text.encode()).hexdigest(), groups


def build():
    files, groups, problems = {}, [], []
    for path in sorted(glob.glob(os.path.join(HERE, FOLDER, '*.py'))):
        files[os.path.basename(path)], more = parse(path)
        groups += more
    for g in groups:
        for e in g['items']:
            name, want, kind = e.get('id', e['title']), e.pop('expect', None), e.pop('error', None)
            if kind:
                bad, e['code'] = [s.strip() for s in e['code'].split('# --- fix')]
                _, _, error = run(bad)
                if type(error).__name__ != kind:
                    problems.append(f'{name}: should fail with {kind}, but gave {error!r}')
                e['bad'], e['msg'] = bad, f'{type(error).__name__}: {error}'
            out, pictures, error = run(e['code'])
            if error:
                problems.append(f'{name}: {type(error).__name__}: {error}')
            if want and want not in out:
                problems.append(f'{name}: the output should contain "{want}", but is:\n{out}')
            if not out and not pictures:
                problems.append(f'{name}: prints nothing')
            e['out'] = out
            if pictures:
                e['img'] = pictures
    if problems:
        sys.exit('\n'.join(problems))
    data = json.dumps({'files': files, 'groups': groups}, ensure_ascii=False, indent=1)
    with open(os.path.join(HERE, FOLDER + '.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('// Made by `npm run build-pyguide` from the files in pyguide/. Do not edit by hand.\n'
                f"PYGUIDES['{COURSE}'] = {data};\n")
    print(f"{sum(len(g['items']) for g in groups)} entries, all examples run.")


if __name__ == '__main__':
    build()
