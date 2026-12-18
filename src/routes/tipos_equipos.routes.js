const express = require("express");
const router = express.Router();
const db = require("../config/db");
const query = (sql, parametros) => db.promise().query(sql, parametros).then(([filas]) => filas);



// ============================================================================
// GET - Obtener los nombres de los tipos de equipos
// ============================================================================
router.get("/", async (req, res) => {

    const texto = req.query.texto || "";
    const estadoFiltro = req.query.estado || "activo";

    const ordenesPermitidos = {
        te_nombre: "c.te_nombre ASC",
    };

    // toma el orden que viene en la URL "query.orden", si viene en blanco va con "nombre"
    const orden = ordenesPermitidos[req.query.orden] || "c.te_nombre ASC";

    const condiciones = [];
    const parametros = [];

    // Agregamos el parametros de busqueda en las condiciones y en que campos de la tabla
    if (texto !== "") {
        condiciones.push("(c.te_nombre LIKE ?)");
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
            c.te_nombre, 
            c.estado
        FROM tipos_equipos c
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


// // ============================================================================
// // GET - Lista simple de tipos de equipos activos para los combos (select)
// // ============================================================================
// router.get("/combo", async (req, res) => {

//     const sql = `
//         SELECT
//             id,
//             ma_nombre AS nombre
//         FROM marcas
//         WHERE estado = 'activo'
//         ORDER BY ma_nombre ASC
//     `;

//     try {

//         const resultados = await query(sql);
//         res.json(resultados);

//     } catch (error) {

//         console.error("Error al obtener marcas para el combo:", error);
//         res.status(500).json({ error: "Error interno del servidor" });
//     }
// });


// ============================================================================
// POST - Genera el nuevo registro en la tabla de tipos de equipos
// ============================================================================
router.post("/", async (req, res) => {

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").
    const te_nombre = (req.body.te_nombre || "").trim();
    const estado = "activo"

    const datos = {
        te_nombre,
        estado
    };

    // Validaciones
    if (te_nombre === "") {
        return res.status(400).json({ error: "Debe existir un nombre para el tipo de equipo" });
    }

    try {

        const resultado = await query("INSERT INTO tipos_equipos SET ?", [datos])
        res.json({ id: resultado.insertId });

    } catch (error) {
        console.error("Error al insertar el tipo de equipo:", error);
        res.status(500).json({ error: "No se pudo guardar el tipo de equipo" });
    }

});



// ============================================================================
// PUT - Actualiza un tipo de equipo
// ============================================================================
router.put("/:id", async (req, res) => {

    const id = req.params.id;

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").

    const te_nombre = (req.body.te_nombre || "").trim();

    const datos = {
        te_nombre
    };

    // Validaciones
    if (te_nombre === "") {
        return res.status(400).json({ error: "Debe existir un nombre para el tipo de equipo" });
    }

    try {
        const sql = `UPDATE tipos_equipos SET ? WHERE id = ?`;
        const resultado = await query(sql, [datos, id])
        if (resultado.affectedRows == 0) {
            return res.status(404).json({ error: "El tipo de equipo no existe" });
        }
        res.json({ mensaje: "Tipo de equipo actualizado correctamente" });
    } catch (error) {
        console.error("Error al modificar el tipo de equipo:", error);
        return res.status(500).json({ error: "No se pudo modificar el tipo de equipo" });
    }
});



// ============================================================================
// DELETE - Desactiva un tipo de equipo
// ============================================================================
router.delete("/:id", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM tipos_equipos WHERE id = ?", [id]);

        // constato que el tipo de equipo exista y tenga estado activo para poder borrarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "El tipo de equipo no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "inactivo") {
            return res.status(409).json({ error: "El tipo de equipo ya está inactivo" });
        }

        const sql = "UPDATE tipos_equipos SET estado = 'inactivo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Tipo de equipo desactivada correctamente" });

    } catch (error) {

        console.error("Error al desactivar el tipo de equipo:", error);
        res.status(500).json({ error: "Error al desactivar el tipo de equipo" });

    }

});



// ============================================================================
// PUT - Reactivar un tipo de equipo
// ============================================================================
router.put("/:id/reactivar", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM tipos_equipos WHERE id = ?", [id]);

        // constato que el tipo de equipo exista y tenga estado inactivo para poder reactivarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "El tipo de equipo no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "activo") {
            return res.status(409).json({ error: "El tipo de equipo ya está activo" });
        }

        const sql = "UPDATE tipos_equipos SET estado = 'activo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "El tipo de equipo se activó correctamente" });


    } catch (error) {

        console.error("Error al activar el tipo de equipo:", error);
        res.status(500).json({ error: "Error al activar el tipo de equipo" });

    }
});

module.exports = router;
