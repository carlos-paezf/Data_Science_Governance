CREATE TABLE dim_cliente (customer_id TEXT PRIMARY KEY, segmento TEXT, ciudad TEXT);
INSERT INTO dim_cliente VALUES ('C01','Hogar','Bogotá'),('C02','Empresa','Medellín'),('C03','Hogar','Cali'),
 ('C04','Hogar','Bogotá'),('C05','Empresa','Tunja'),('C06','Hogar','Bogotá'),('C07','Hogar','Medellín'),
 ('C08','Empresa','Cali'),('C09','Hogar','Tunja'),('C10','Empresa','Bogotá');
CREATE TABLE dim_plan (plan_cod TEXT PRIMARY KEY, plan TEXT, precio_lista INTEGER);
INSERT INTO dim_plan VALUES ('P1','Básico',45900),('P2','Plus',79900),('P3','Empresa',189900);
-- Hecho al grano «una fila por factura (cliente x periodo)»; la medida aditiva es valor
CREATE TABLE fact_facturacion (factura TEXT PRIMARY KEY, customer_id TEXT, periodo TEXT, plan_cod TEXT, valor INTEGER);
INSERT INTO fact_facturacion VALUES
 ('F01','C01','2026-10','P1',45900),('F02','C01','2026-11','P1',45900),('F03','C02','2026-10','P3',189900),
 ('F04','C02','2026-11','P3',189900),('F05','C03','2026-11','P2',79900),('F06','C04','2026-10','P2',79900),
 ('F07','C04','2026-11','P2',79900),('F08','C05','2026-11','P3',189900),('F09','C06','2026-11','P1',45900),
 ('F10','C07','2026-10','P2',79900),('F11','C08','2026-11','P3',189900),('F12','C10','2026-11','P3',189900),
 ('F15','C03','2026-10','P2',NULL);
-- Tickets: otro hecho, otro grano (una fila por ticket asignado)
CREATE TABLE fact_tickets (ticket TEXT PRIMARY KEY, customer_id TEXT, minutos INTEGER);
INSERT INTO fact_tickets VALUES ('T01','C01',12),('T02','C01',30),('T03','C01',25),('T04','C02',8),('T05','C04',40),('T06','C07',15);

SELECT c.segmento, COUNT(*) AS facturas, SUM(f.valor) AS suma_valor
FROM fact_facturacion f JOIN dim_cliente c ON c.customer_id = f.customer_id
GROUP BY c.segmento ORDER BY c.segmento;

SELECT p.plan, COUNT(*) AS facturas, SUM(f.valor) AS suma_valor, p.precio_lista
FROM fact_facturacion f JOIN dim_plan p ON p.plan_cod = f.plan_cod
GROUP BY p.plan, p.precio_lista ORDER BY p.plan;

-- Error de granularidad: unir dos hechos de grano distinto por cliente y sumar la medida
SELECT c.segmento, COUNT(*) AS filas, SUM(f.valor) AS suma_valor
FROM fact_facturacion f
JOIN dim_cliente c ON c.customer_id = f.customer_id
LEFT JOIN fact_tickets t ON t.customer_id = f.customer_id
GROUP BY c.segmento ORDER BY c.segmento;
