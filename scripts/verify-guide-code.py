"""Verifica el código de una Guía de repaso y apoyo: ejecuta en orden los bloques ```python y ```sql de
clases/<NN>/guia-repaso.md en un mismo intérprete (los bloques SQL usan la conexión `con` creada en un bloque
Python previo) y compara cada salida con el bloque ```text que le sigue.
Uso: python scripts/verify-guide-code.py <NN> [--fill]
  --fill  reescribe los bloques text con la salida real (revisar el diff antes de aceptar).
Sale con código 1 si hay diferencias, bloques sin salida esperada o líneas de más de 96 caracteres.
Versión versionada (Fase 3C) del script usado en la Fase 3B (tmp/c03/agente-guia/verificar.py)."""
import contextlib, io, re, sqlite3, sys, traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(ARGS) != 1 or not re.fullmatch(r"\d\d", ARGS[0]):
    raise SystemExit("uso: python scripts/verify-guide-code.py <NN> [--fill]")
SRC = ROOT / "clases" / ARGS[0] / "guia-repaso.md"
FILL = "--fill" in sys.argv
MAXW = 96

def parse(text):
    segs, cur, lang, buf = [], [], None, []
    for line in text.split("\n"):
        if line.startswith("```"):
            if lang is None:
                if cur: segs.append(("md", cur)); cur = []
                lang, buf = line[3:].strip().lower(), []
            else:
                segs.append(("code", lang, buf)); lang = None
        elif lang is not None: buf.append(line)
        else: cur.append(line)
    if cur: segs.append(("md", cur))
    return segs

def fmt_rows(cur):
    cols = [d[0] for d in cur.description]
    rows = [["NULL" if v is None else str(v) for v in r] for r in cur.fetchall()]
    w = [max(len(c), *(len(r[i]) for r in rows)) if rows else len(c) for i, c in enumerate(cols)]
    out = ["  ".join(c.ljust(w[i]) for i, c in enumerate(cols)).rstrip()]
    out += ["  ".join(v.ljust(w[i]) for i, v in enumerate(r)).rstrip() for r in rows]
    return "\n".join(out)

def run_sql(code, ns):
    con, outs, acc = ns["con"], [], ""
    for line in code.split("\n"):
        acc += line + "\n"
        if sqlite3.complete_statement(acc):
            cur = con.execute(acc.strip())
            if cur.description: outs.append(fmt_rows(cur))
            acc = ""
    if acc.strip(): raise SystemExit("SQL sin terminar: " + acc)
    con.commit()
    return "\n\n".join(outs)

def main():
    segs = parse(SRC.read_text(encoding="utf-8"))
    ns, out, bad, nexec, i = {"__name__": "guia"}, [], 0, 0, 0
    pending = None  # indice en out del bloque ejecutable anterior
    result = []
    while i < len(segs):
        s = segs[i]
        if s[0] == "code" and s[1] in ("python", "sql"):
            nexec += 1
            buf = io.StringIO()
            try:
                with contextlib.redirect_stdout(buf):
                    if s[1] == "python": exec(compile("\n".join(s[2]), f"bloque{nexec}", "exec"), ns)
                    else: print(run_sql("\n".join(s[2]), ns))
            except Exception:
                print(f"ERROR en bloque {nexec} ({s[1]}):\n" + "\n".join(s[2][:6]) + "\n..."); traceback.print_exc(); sys.exit(1)
            real = "\n".join(l.rstrip() for l in buf.getvalue().rstrip().split("\n")) if buf.getvalue().strip() else ""
            for l in s[2] + real.split("\n"):
                if len(l) > MAXW: print(f"AVISO ancho {len(l)} bloque {nexec}: {l[:60]}"); bad += 1
            # siguiente bloque text (saltando lineas en blanco)
            j = i + 1
            if j < len(segs) and segs[j][0] == "md" and not "".join(segs[j][1]).strip(): j += 1
            has = j < len(segs) and segs[j][0] == "code" and segs[j][1] == "text"
            result.append(s)
            if has:
                exp = "\n".join(l.rstrip() for l in segs[j][2]).rstrip()
                if exp != real:
                    bad += 1; print(f"DIFERENCIA bloque {nexec}"); 
                    if not FILL:
                        print("--- esperado\n" + exp + "\n--- real\n" + real)
                if real or FILL:
                    if i + 1 < j: result.append(segs[i + 1])
                    result.append(("code", "text", real.split("\n")) if FILL else segs[j])
                i = j + 1
                if FILL and not real: pass
                continue
            if real:
                bad += 1; print(f"FALTA bloque text tras bloque {nexec}")
                if FILL:
                    result.append(("md", [""])); result.append(("code", "text", real.split("\n")))
            i += 1; continue
        result.append(s); i += 1
    if FILL:
        buf = []
        for s in result:
            if s[0] == "md": buf.append("\n".join(s[1]))
            else: buf.append("```" + s[1] + "\n" + "\n".join(s[2]) + "\n```")
        txt = "\n".join(buf)
        txt = re.sub(r"```\n(?=```)", "```\n", txt)
        with open(SRC, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(txt)
    print(f"bloques ejecutados: {nexec}; discrepancias/avisos: {bad}")
    sys.exit(1 if bad and not FILL else 0)

main()
