CREATE TABLE base (factura TEXT, customer_id TEXT, periodo TEXT, valor INTEGER, plan_cod TEXT, segmento TEXT);
INSERT INTO base VALUES
 ('F01','C01','2026-10',45900,'P1','Hogar'),('F02','C01','2026-11',45900,'P1','Hogar'),
 ('F03','C02','2026-10',189900,'P3','Empresa'),('F04','C02','2026-11',189900,'P3','Empresa'),
 ('F05','C03','2026-11',79900,'P2','Hogar'),('F06','C04','2026-10',79900,'P2','Hogar'),
 ('F07','C04','2026-11',79900,'P2','Hogar'),('F08','C05','2026-11',189900,'P3','Empresa'),
 ('F09','C06','2026-11',45900,'P1','Hogar'),('F10','C07','2026-10',79900,'P2','Hogar'),
 ('F11','C08','2026-11',189900,'P3','Empresa'),('F12','C10','2026-11',189900,'P3','Empresa'),
 ('F15','C03','2026-10',NULL,'P2','Hogar');

SELECT segmento,
       COUNT(*)                    AS filas,
       COUNT(valor)                AS con_valor,
       SUM(valor)                  AS suma,
       ROUND(AVG(valor), 2)        AS promedio,
       COUNT(DISTINCT customer_id) AS clientes
FROM base
GROUP BY segmento
ORDER BY segmento;

SELECT periodo, COUNT(*) AS filas, COUNT(valor) AS con_valor, SUM(valor) AS suma
FROM base WHERE segmento = 'Hogar' GROUP BY periodo ORDER BY periodo;
