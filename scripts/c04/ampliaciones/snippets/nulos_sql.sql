CREATE TABLE facturas (factura TEXT, cliente TEXT);
INSERT INTO facturas VALUES ('F12','C10'),('F13','C11'),('F14',NULL);
CREATE TABLE tickets (ticket TEXT, cliente TEXT);
INSERT INTO tickets VALUES ('T04','C10'),('T08',NULL);

-- Semántica SQL: NULL = NULL no es verdadero (es desconocido)
SELECT 'inner con =' AS consulta, COUNT(*) AS filas
FROM facturas f JOIN tickets t ON f.cliente = t.cliente
UNION ALL
SELECT 'left con =', COUNT(*)
FROM facturas f LEFT JOIN tickets t ON f.cliente = t.cliente
UNION ALL
SELECT 'inner con IS', COUNT(*)
FROM facturas f JOIN tickets t ON f.cliente IS t.cliente;

SELECT f.factura, t.ticket
FROM facturas f JOIN tickets t ON f.cliente IS t.cliente
ORDER BY f.factura;
