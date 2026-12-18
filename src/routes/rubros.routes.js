const express = require("express");
const router = express.Router();
const db = require("../config/db");
const query = (sql, parametros) => db.promise().query(sql, parametros).then(([filas]) => filas);



// ============================================================================
// GET - Obtener los nombres de los rubros
// ============================================================================
router.get("/", async (req, res) => {

    const texto = req.query.texto || "";
    const estadoFiltro = req.query.estado || "activo";

    const ordenesPermitidos = {
        ru_nombre: "c.ru_nombre ASC",
    };

    // toma el orden que viene en la URL "query.orden", si viene en blanco va con "denominacion"
    const orden = ordenesPermitidos[req.query.orden] || "c.ru_nombre ASC";

    const condiciones = [];
    const parametros = [];

    // Agregamos el parametros de busqueda en las condiciones y en que campos de la tabla
    if (texto !== "") {
        condiciones.push("(c.ru_nombre LIKE ?)");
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
            c.ru_nombre, 
            c.estado
        FROM rubros c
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
            ru_nombre AS nombre
        FROM rubros
        WHERE estado = 'activo'
        ORDER BY ru_nombre ASC
    `;

    try {

        const resultados = await query(sql);
        res.json(resultados);

    } catch (error) {

        console.error("Error al obtener rubros para el combo:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});



// ============================================================================
// POST - Genera el nuevo registro en la tabla de rubros
// ============================================================================
router.post("/", async (req, res) => {

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").
    const ru_nombre = (req.body.ru_nombre || "").trim();
    const estado = "activo"

    const datos = {
        ru_nombre,
        estado
    };

    // Validaciones
    if (ru_nombre === "") {
        return res.status(400).json({ error: "Debe existir un nombre para la rubro" });
    }

    try {

        const resultado = await query("INSERT INTO rubros SET ?", [datos])
        res.json({ id: resultado.insertId });

    } catch (error) {
        console.error("Error al insertar la rubro:", error);
        res.status(500).json({ error: "No se pudo guardar la rubro" });
    }

});



// ============================================================================
// PUT - Actualiza un rubro
// ============================================================================
router.put("/:id", async (req, res) => {

    const id = req.params.id;

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").

    const ru_nombre = (req.body.ru_nombre || "").trim();

    const datos = {
        ru_nombre
    };

    // Validaciones
    if (ru_nombre === "") {
        return res.status(400).json({ error: "Debe existir un nombre para la rubro" });
    }

    try {
        const sql = `UPDATE rubros SET ? WHERE id = ?`;
        const resultado = await query(sql, [datos, id])
        if (resultado.affectedRows == 0) {
            return res.status(404).json({ error: "El rubro no existe" });
        }
        res.json({ mensaje: "Rubro actualizado correctamente" });
    } catch (error) {
        console.error("Error al modificar la rubro:", error);
        return res.status(500).json({ error: "No se pudo modificar la rubro" });
    }
});



// ============================================================================
// DELETE - Desactiva un rubro
// ============================================================================
router.delete("/:id", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM rubros WHERE id = ?", [id]);

        // constato que el rubro exista y tenga estado activo para poder borrarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "El rubro no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "inactivo") {
            return res.status(409).json({ error: "El rubro ya está inactivo" });
        }

        const sql = "UPDATE rubros SET estado = 'inactivo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Rubro desactivado correctamente" });

    } catch (error) {

        console.error("Error al desactivar el rubro:", error);
        res.status(500).json({ error: "Error al desactivar el rubro" });

    }

});



// ============================================================================
// PUT - Reactivar un rubro
// ============================================================================
router.put("/:id/reactivar", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM rubros WHERE id = ?", [id]);

        // constato que el rubro  exista y tenga estado inactivo para poder reactivarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "El rubro no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "activo") {
            return res.status(409).json({ error: "El rubro ya está activo" });
        }

        const sql = "UPDATE rubros SET estado = 'activo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Rubro activado correctamente" });


    } catch (error) {

        console.error("Error al activar el rubro:", error);
        res.status(500).json({ error: "Error al activar el rubro" });

    }
});



module.exports = router;
