const express = require("express");
const router = express.Router();
const db = require("../config/db");
const query = (sql, parametros) => db.promise().query(sql, parametros).then(([filas]) => filas);



// ============================================================================
// GET - Obtener los nombres de las marcas
// ============================================================================
router.get("/", async (req, res) => {

    const texto = req.query.texto || "";
    const estadoFiltro = req.query.estado || "activo";

    const ordenesPermitidos = {
        ma_nombre: "c.ma_nombre ASC",
    };

    // toma el orden que viene en la URL "query.orden", si viene en blanco va con "denominacion"
    const orden = ordenesPermitidos[req.query.orden] || "c.ma_nombre ASC";

    const condiciones = [];
    const parametros = [];

    // Agregamos el parametros de busqueda en las condiciones y en que campos de la tabla
    if (texto !== "") {
        condiciones.push("(c.ma_nombre LIKE ?)");
        parametros.push(`%${texto}%`);
    }

    // Agregamos el parametro de estado en las condiciones para filtrar
    if (estadoFiltro === "activo") {
        condiciones.push("c.estado = 'activo'");
    } else if (estadoFiltro === "inactivo") {
        condiciones.push("c.estado = 'inactivo'");
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const sql = `
        SELECT 
            c.id, 
            c.ma_nombre, 
            c.estado
        FROM marcas c
        ${where} 
        ORDER BY ${orden}
        `;

    try {

        const resultados = await query(sql, parametros);
        res.json(resultados);

    } catch (error) {

        console.error("Error al obtener registros:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});


// ============================================================================
// GET - Lista simple de marcas activas para los combos (select)
// ============================================================================
router.get("/combo", async (req, res) => {

    const sql = `
        SELECT
            id,
            ma_nombre AS nombre
        FROM marcas
        WHERE estado = 'activo'
        ORDER BY ma_nombre ASC
    `;

    try {

        const resultados = await query(sql);
        res.json(resultados);

    } catch (error) {

        console.error("Error al obtener marcas para el combo:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});


// ============================================================================
// POST - Genera el nuevo registro en la tabla de marcas
// ============================================================================
router.post("/", async (req, res) => {

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").
    const ma_nombre = (req.body.ma_nombre || "").trim();
    const estado = "activo"

    const datos = {
        ma_nombre,
        estado
    };

    // Validaciones
    if (ma_nombre === "") {
        return res.status(400).json({ error: "Debe existir un nombre para la marca" });
    }

    try {

        const resultado = await query("INSERT INTO marcas SET ?", [datos])
        res.json({ id: resultado.insertId });

    } catch (error) {
        console.error("Error al insertar la marca:", error);
        res.status(500).json({ error: "No se pudo guardar la marca" });
    }

});



// ============================================================================
// PUT - Actualiza una marca
// ============================================================================
router.put("/:id", async (req, res) => {

    const id = req.params.id;

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").

    const ma_nombre = (req.body.ma_nombre || "").trim();

    const datos = {
        ma_nombre
    };

    // Validaciones
    if (ma_nombre === "") {
        return res.status(400).json({ error: "Debe existir un nombre para la marca" });
    }

    try {
        const sql = `UPDATE marcas SET ? WHERE id = ?`;
        const resultado = await query(sql, [datos, id])
        if (resultado.affectedRows == 0) {
            return res.status(404).json({ error: "La marca no existe" });
        }
        res.json({ mensaje: "Marca actualizada correctamente" });
    } catch (error) {
        console.error("Error al modificar la marca:", error);
        return res.status(500).json({ error: "No se pudo modificar la marca" });
    }
});



// ============================================================================
// DELETE - Desactiva una marca
// ============================================================================
router.delete("/:id", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM marcas WHERE id = ?", [id]);

        // constato que la marca exista y tenga estado activo para poder borrarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "La marca no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "inactivo") {
            return res.status(409).json({ error: "La marca ya está inactiva" });
        }

        const sql = "UPDATE marcas SET estado = 'inactivo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Marca desactivada correctamente" });

    } catch (error) {

        console.error("Error al desactivar la marca:", error);
        res.status(500).json({ error: "Error al desactivar la marca" });

    }

});



// ============================================================================
// PUT - Reactivar una marca
// ============================================================================
router.put("/:id/reactivar", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM marcas WHERE id = ?", [id]);

        // constato que la marca exista y tenga estado inactivo para poder reactivarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "La marca no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "activo") {
            return res.status(409).json({ error: "La marca ya está activa" });
        }

        const sql = "UPDATE marcas SET estado = 'activo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Marca activada correctamente" });


    } catch (error) {

        console.error("Error al activar la marca:", error);
        res.status(500).json({ error: "Error al activar la marca" });

    }
});



module.exports = router;
