CREATE TABLE facturas (factura TEXT, plan_cod TEXT, valor INTEGER);
INSERT INTO facturas VALUES ('F01','P1',45900),('F03','P3',189900),('F04','P3',189900),('F05','P2',79900);
CREATE TABLE promociones (promo TEXT, plan_cod TEXT);
INSERT INTO promociones VALUES ('PR1','P1'),('PR2','P3'),('PR3','P3');

-- Antes de unir: cuántas filas hay por clave en cada lado
SELECT plan_cod, COUNT(*) AS facturas, (SELECT COUNT(*) FROM promociones p WHERE p.plan_cod = f.plan_cod) AS promos
FROM facturas f GROUP BY plan_cod ORDER BY plan_cod;

SELECT 'antes' AS momento, COUNT(*) AS filas, SUM(valor) AS suma_valor FROM facturas
UNION ALL
SELECT 'inner', COUNT(*), SUM(f.valor) FROM facturas f JOIN promociones p ON p.plan_cod = f.plan_cod
UNION ALL
SELECT 'left', COUNT(*), SUM(f.valor) FROM facturas f LEFT JOIN promociones p ON p.plan_cod = f.plan_cod;
