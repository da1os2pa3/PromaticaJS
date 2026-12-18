const express = require("express");
const router = express.Router();
const db = require("../config/db");
const query = (sql, parametros) => db.promise().query(sql, parametros).then(([filas]) => filas);


// ============================================================================
// GET - Listar en tabla ordenes de reparacion
// ============================================================================
router.get("/", async (req, res) => {

    const texto = (req.query.texto || "").trim();
    const estadoFiltro = req.query.estado || "activo";
    const filtro_retiradas = req.query.filtro_retiradas || "no_retiradas";

    const ordenesPermitidos = {
        fecha_ingreso: "c.fecha_ingreso ASC",
        // rubro_marca_descripcion: "r.ru_nombre ASC, m.ma_nombre ASC, c.descripcion ASC",
    };

    // toma el orden que viene en la URL "query.orden", si viene en blanco va con "fecha de ingreso"
    const orden = ordenesPermitidos[req.query.orden] || "c.fecha_ingreso ASC";

    const condiciones = [];
    const parametros = [];

    // Agregamos el parametros de busqueda en las condiciones y en que campos de la tabla
    if (texto !== "") {
        condiciones.push("(c.or_nombre_cliente LIKE ?)");
        parametros.push(`%${texto}%`);
    }

    // Agregamos el parametros de estado en las condiciones para filtrar
    if (estadoFiltro === "activo") {
        condiciones.push("c.estado = 'activo'");
    } else if (estadoFiltro === "inactivo") {
        condiciones.push("c.estado = 'inactivo'");
    }

    // Agregamos el parametros de no retiradas en las condiciones para filtrar
    if (filtro_retiradas === "no_retiradas") {
        condiciones.push("c.fecha_egreso IS NULL");
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const sql = `
        SELECT 
            c.id, 
            c.or_num_orden, 
            c.fecha_ingreso, 
            c.fecha_egreso, 
            c.or_nombre_cliente,
            c.tot_partes + c.tot_mano_obra AS total,
            c.tot_partes,
            c.tot_mano_obra,
            c.estado
        FROM ordenes_reparacion c
        ${where} 
        ORDER BY ${orden}
        `;

    // LEFT JOIN marcas m ON m.id = c.marca_id LEFT JOIN rubros r ON r.id = c.rubro_id

    try {

        const resultados = await query(sql, parametros);

        res.json(resultados);

    } catch (error) {
        console.error("Error al obtener registros:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});


// ============================================================================
// GET - Aqui se obtiene el proximo numero de orden
// ============================================================================
router.get("/proximo-numero", async (req, res) => {
    try {

        const filas = await query("SELECT MAX(or_num_orden) AS ultimo FROM ordenes_reparacion");
        const proximo = (filas[0].ultimo || 0) + 1;
        res.json({ proximo });

    } catch (error) {

        console.error("Error al obtener el próximo numero de orden:", error);
        res.status(500).json({ error: "Error interno del servidor" });

    }
});


// ============================================================================
// DELETE - Desactiva una orden de reparacion
// ============================================================================
router.delete("/:id", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM ordenes_reparacion WHERE id = ?", [id]);

        // constato que la orden exista y tenga estado activo para poder borrarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "La orden no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "inactivo") {
            return res.status(409).json({ error: "La orden ya está inactiva" });
        }

        const sql = "UPDATE ordenes_reparacion SET estado = 'inactivo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Orden desactivada correctamente" });

    } catch (error) {

        console.error("Error al desactivar orden:", error);
        res.status(500).json({ error: "Error al desactivar orden" });

    }

});



// ============================================================================
// PUT - Reactivar una Orden de reparacion
// ============================================================================
router.put("/:id/reactivar", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM ordenes_reparacion WHERE id = ?", [id]);

        // constato que la orden exista y tenga estado inactivo para poder reactivarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "La orden no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "activo") {
            return res.status(409).json({ error: "La orden ya está activa" });
        }

        const sql = "UPDATE ordenes_reparacion SET estado = 'activo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Orden activada correctamente" });


    } catch (error) {

        console.error("Error al activar la orden:", error);
        res.status(500).json({ error: "Error al activar la orden" });

    }
});








module.exports = router;
