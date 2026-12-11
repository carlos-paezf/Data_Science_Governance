CREATE TABLE clientes (cliente TEXT, segmento TEXT);
INSERT INTO clientes VALUES ('C01','Hogar'),('C02','Empresa'),('C03','Hogar'),('C09','Hogar');
CREATE TABLE facturas (factura TEXT, cliente TEXT, valor INTEGER);
INSERT INTO facturas VALUES ('F01','C01',45900),('F02','C01',45900),('F03','C02',189900),
  ('F04','C02',189900),('F05','C03',79900),('F13','C11',45900);

SELECT 'inner' AS tipo, COUNT(*) AS filas, SUM(f.valor) AS suma_valor
FROM clientes c INNER JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'left', COUNT(*), SUM(f.valor)
FROM clientes c LEFT JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'right', COUNT(*), SUM(f.valor)
FROM clientes c RIGHT JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'full', COUNT(*), SUM(f.valor)
FROM clientes c FULL OUTER JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'cross', COUNT(*), SUM(f.valor)
FROM clientes c CROSS JOIN facturas f;

SELECT c.cliente, c.segmento, f.factura, f.valor
FROM clientes c LEFT JOIN facturas f ON f.cliente = c.cliente
ORDER BY c.cliente, f.factura;
