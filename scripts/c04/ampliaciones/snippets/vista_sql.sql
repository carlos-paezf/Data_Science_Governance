CREATE TABLE crm_clientes (customer_id TEXT, nombre TEXT, segmento TEXT);
INSERT INTO crm_clientes VALUES ('C01','Ana Ruiz','Hogar'),('C02','Luis Peña','Empresa'),('C09','Elena Ríos','Hogar');
CREATE TABLE erp_facturas (factura TEXT, id_cliente INTEGER, valor INTEGER);
INSERT INTO erp_facturas VALUES ('F01',1,45900),('F02',1,45900),('F03',2,189900);

-- Vista unificada: no copia datos; cada consulta lee las tablas de origen en ese momento
CREATE VIEW vista_cliente AS
SELECT c.customer_id, c.nombre, c.segmento,
       COUNT(f.factura) AS n_facturas, COALESCE(SUM(f.valor), 0) AS valor_total
FROM crm_clientes c
LEFT JOIN erp_facturas f ON f.id_cliente = CAST(SUBSTR(c.customer_id, 2) AS INTEGER)
GROUP BY c.customer_id, c.nombre, c.segmento;

SELECT * FROM vista_cliente ORDER BY customer_id;

INSERT INTO erp_facturas VALUES ('F99', 9, 79900);
SELECT customer_id, n_facturas, valor_total FROM vista_cliente WHERE customer_id = 'C09';
