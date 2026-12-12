"""Ejecuta cada fragmento de snippets/ y guarda su salida real en out/. Python 3.13, pandas 2.3, scikit-learn 1.8."""
import subprocess, sys, os, pathlib
base = pathlib.Path(__file__).parent
# Los fragmentos leen dataset.json, experimentos.json y expected.json desde su directorio de trabajo: la fuente canónica de la clase.
snip, out, run = base/'snippets', base/'out', base.parents[2]/'tests'/'fixtures'/'c05'
out.mkdir(exist_ok=True)
only = sys.argv[1:]
fallo = False
for p in sorted(snip.iterdir()):
    if p.suffix != '.py' or (only and p.stem not in only): continue
    r = subprocess.run([sys.executable, str(p.resolve())], cwd=run, capture_output=True, text=True, encoding='utf-8',
                       env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    t = r.stdout + (('\n[STDERR]\n' + r.stderr) if r.returncode else '')
    fallo = fallo or r.returncode != 0
    (out/(p.stem + '.txt')).write_text(t.rstrip('\n'), encoding='utf-8')
    print('=====', p.name); print(t)
sys.exit(1 if fallo else 0)
