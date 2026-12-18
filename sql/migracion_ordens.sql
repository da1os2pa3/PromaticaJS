-- =====================================================================
-- CLIENTE EN ÓRDENES: columna or_idcliente + clave foránea
-- (hacer SOLO el día de la migración real)
-- =====================================================================
-- Situación: las órdenes que vienen de Python guardan en or_cod_cliente el
-- CÓDIGO del cliente (clientes.codigo). Este sistema usa el id del cliente,
-- que va en or_idcliente. or_cod_cliente NO se pisa: queda con el código
-- original (igual que cc_codcli en ctacte). Los pasos 5 y 7 se pueden repetir
-- sin riesgo, pero el orden de los pasos es obligatorio.

-- PASO 1. Respaldo (copiar la tabla antes de tocar nada)
CREATE TABLE ordenes_reparacion_respaldo AS
SELECT * FROM ordenes_reparacion;

-- PASO 2. Importar a la tabla clientes los clientes nuevos de Python
-- (los dados de alta después de la última vez que se pasó la tabla clientes),
-- cada uno con su campo codigo. Este paso se hace a mano, según cómo se exporte.

-- PASO 3. Agregar la columna nueva, vacía por ahora
ALTER TABLE ordenes_reparacion
  ADD COLUMN or_idcliente INT(5) NULL AFTER or_cod_cliente;

-- PASO 4. Verificación previa. Correr a mano estas consultas y mirar el resultado:
--   SELECT
--     COUNT(*) AS total_ordenes,
--     SUM(clientes.id IS NOT NULL) AS cruzan,
--     SUM(clientes.id IS NULL) AS no_cruzan
--   FROM ordenes_reparacion
--   LEFT JOIN clientes ON ordenes_reparacion.or_cod_cliente = clientes.codigo;
-- Resultado esperado: no_cruzan = 0 y cruzan = total_ordenes.
-- Si no_cruzan es mayor que 0, NO seguir: esas órdenes tienen un código que
-- no existe en clientes. Se resuelven una por una antes del paso 5.
--   SELECT codigo FROM clientes GROUP BY codigo HAVING COUNT(*) > 1;
-- Esta segunda consulta tiene que dar 0 filas (ningún código repetido).

-- PASO 5. Llenar or_idcliente con el id del cliente que tiene ese código
UPDATE ordenes_reparacion AS o
JOIN clientes AS c ON o.or_cod_cliente = c.codigo
SET o.or_idcliente = c.id
WHERE o.Id > 0;

-- PASO 6. Control: elegir algunas órdenes y comprobar que el nombre guardado
-- en la orden (or_nombre_cliente) es el mismo que el del cliente al que apunta.
--   SELECT o.Id, o.or_num_orden, o.or_idcliente, o.or_nombre_cliente, c.apenombre
--   FROM ordenes_reparacion AS o
--   JOIN clientes AS c ON o.or_idcliente = c.id
--   WHERE o.Id IN (100, 300, 500, 700);   -- cambiar por Ids que existan
-- Pueden diferir en un error de tipeo, pero tiene que ser la misma persona.
-- También: SELECT COUNT(*) FROM ordenes_reparacion WHERE or_idcliente IS NULL;
-- tiene que dar 0.

-- PASO 7. Columna obligatoria y clave foránea
-- (las dos columnas deben ser int(5), mismo tipo, y las dos tablas InnoDB)
ALTER TABLE ordenes_reparacion
  MODIFY or_idcliente INT(5) NOT NULL,
  ADD CONSTRAINT fk_ordenes_idcliente
  FOREIGN KEY (or_idcliente) REFERENCES clientes (id);

-- PASO 8. Cuando todo esté verificado, borrar el respaldo.
-- DROP TABLE ordenes_reparacion_respaldo;

-- NOTA: or_cod_cliente y clientes.codigo se conservan, por ahora.
-- Si algún día se eliminan (cuando ninguna ruta ni consulta los use), se hace
-- DESPUÉS del paso 7, nunca antes, porque el paso 5 necesita ambos.