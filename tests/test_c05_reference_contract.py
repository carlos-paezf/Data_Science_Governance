"""Contrato de precisión de `tests/support/c05_reference.py --check` (Fase 4, OPT-01).

Reproduce el defecto original (math.log de la libm de Windows y de glibc difería en 1 ULP en el PSI) y
comprueba que el cálculo actual no depende de la libm y que el comparador distingue diferencias materiales.
"""
import math
import runpy
import unittest
from decimal import Decimal, localcontext
from fractions import Fraction
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
REF = runpy.run_path(str(RAIZ / "tests/support/c05_reference.py"), run_name="c05_reference")


class ContratoPrecision(unittest.TestCase):
    def test_valores_del_defecto_original_difieren_en_un_ulp(self):
        # Valor versionado en Windows y valor producido por glibc antes de la corrección (CI 48904852484).
        win, linux = 0.025447604983502167, 0.02544760498350217
        self.assertEqual(REF["ulps"](win, linux), 1)

    def test_exp_y_ln_no_dependen_de_la_libm(self):
        for x in (-30.5, -1.25, 0.0, 1e-9, 0.7, 12.0):
            with localcontext() as c:
                c.prec = 60
                exacto = float(Decimal(x).exp())
            self.assertEqual(REF["exp_det"](x), exacto)
        self.assertEqual(float(REF["ln_dec"](Fraction(1, 1))), 0.0)

    def test_psi_independiente_de_math_log(self):
        original = math.log
        try:
            math.log = lambda *a: (_ for _ in ()).throw(AssertionError("math.log usado"))
            v = REF["psi"]([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [9, 9, 10, 10, 10, 11, 11, 12, 12, 1], [3, 6, 9])
        finally:
            math.log = original
        self.assertGreater(v, 0)

    def test_comparador_discretos_exactos(self):
        mat, men = REF["comparar"]({"n": 3, "id": "A", "ok": True}, {"n": 4, "id": "B", "ok": False})
        self.assertEqual(len(mat), 3)
        self.assertEqual(men, [])

    def test_comparador_tipo_y_estructura(self):
        mat, _ = REF["comparar"]({"a": [1, 2], "b": 1}, {"a": [1], "c": 1})
        self.assertEqual(len(mat), 3)  # longitud, clave b solo en versionado, clave c solo en generado
        mat, _ = REF["comparar"]({"x": 1}, {"x": 1.0})
        self.assertEqual(len(mat), 1)

    def test_comparador_float_en_ulp(self):
        a = 0.1
        # Por defecto (contrato de la CI) se exige 0 ULP: incluso 2 ULP son materiales.
        mat, men = REF["comparar"]({"v": a}, {"v": a + 2 * math.ulp(a)})
        self.assertEqual((len(mat), len(men)), (1, 0))
        self.assertEqual(REF["comparar"]({"v": a}, {"v": a})[0], [])
        # Diagnóstico local explícito (C05_MAX_ULP=4): 2 ULP pasan a aviso.
        mat, men = REF["comparar"]({"v": a}, {"v": a + 2 * math.ulp(a)}, max_ulp=4)
        self.assertEqual((len(mat), len(men)), (0, 1))
        mat, men = REF["comparar"]({"v": a}, {"v": a + 1e-12}, max_ulp=4)
        self.assertEqual((len(mat), len(men)), (1, 0))
        mat, _ = REF["comparar"]({"v": a}, {"v": float("nan")})
        self.assertEqual(len(mat), 1)


if __name__ == "__main__":
    unittest.main()
