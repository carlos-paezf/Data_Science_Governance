"""Ejecuta cada fragmento de snippets/ y guarda su salida real en out/. Python 3.13, pandas 2.3, SQLite, scikit-learn."""
import sqlite3, subprocess, sys, pathlib
base = pathlib.Path(__file__).parent
# Los fragmentos leen dataset.json desde su directorio de trabajo: la fuente canónica de la clase.
snip, out, run = base/'snippets', base/'out', base.parents[2]/'tests'/'fixtures'/'c04'
def tabla(cols, rows):
    celdas = [[('NULL' if v is None else str(v)) for v in r] for r in rows]
    w = [max(len(c), *(len(r[i]) for r in celdas)) if celdas else len(c) for i, c in enumerate(cols)]
    lin = lambda xs: ' | '.join(x.ljust(w[i]) for i, x in enumerate(xs)).rstrip()
    return '\n'.join([lin(cols), '-+-'.join('-'*x for x in w)] + [lin(r) for r in celdas])
def sql(path):
    con = sqlite3.connect(':memory:'); buf=''; res=[]
    for linea in path.read_text(encoding='utf-8').splitlines():
        if linea.strip().startswith('--') or not linea.strip(): continue
        buf += linea + '\n'
        if sqlite3.complete_statement(buf):
            cur = con.execute(buf)
            if buf.lstrip().upper().startswith(('SELECT','WITH')):
                res.append(tabla([d[0] for d in cur.description], cur.fetchall()))
            buf = ''
    return '\n\n'.join(res)
for p in sorted(snip.iterdir()):
    only = sys.argv[1:] 
    if only and p.stem not in only: continue
    if p.suffix == '.sql': t = sql(p)
    else:
        r = subprocess.run([sys.executable, str(p.resolve())], cwd=run, capture_output=True, text=True, encoding='utf-8', env={**__import__('os').environ,'PYTHONIOENCODING':'utf-8'})
        t = r.stdout + (('\n[STDERR]\n'+r.stderr) if r.returncode else '')
    (out/(p.stem+'.txt')).write_text(t.rstrip('\n'), encoding='utf-8')
    print('=====', p.name); print(t)
