const express = require("express");
const router = express.Router();
const db = require("../config/db");
const query = (sql, parametros) => db.promise().query(sql, parametros).then(([filas]) => filas);


// ============================================================================
// GET - Tabla de Proveedores
// ============================================================================

router.get("/", async (req, res) => {

    const texto = req.query.texto || "";
    const estadoFiltro = req.query.estado || "activo";

    const ordenesPermitidos = {
        apenombre: "c.denominacion ASC",
        codigo: "c.codigo ASC",
    };

    // toma el orden que viene en la URL "query.orden", si viene en blanco va con "denominacion"
    const orden = ordenesPermitidos[req.query.orden] || "c.denominacion ASC";

    const condiciones = [];
    const parametros = [];

    // Agregamos el parametros de busqueda en las condiciones y en que campos de la tabla
    if (texto !== "") {
        condiciones.push("(c.denominacion LIKE ?)");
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
            c.codigo, 
            c.denominacion, 
            c.direccion, 
            c.localidad, 
            c.provincia,
            c.postal,
            c.telefono1,
            c.telefono2,
            c.mail,
            c.fecha_alta, 
            c.contacto,
            c.observaciones,
            c.estado
        FROM proved c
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
// GET - Aqui se obtiene el proximo numeo de codigo para el proveedor
// ============================================================================
router.get("/proximo-codigo", async (req, res) => {

    try {

        const filas = await query("SELECT MAX(codigo) AS ultimo FROM proved");
        const proximo = (filas[0].ultimo || 0) + 1;
        res.json({ proximo });

    } catch (error) {

        console.error("Error al obtener el próximo código:", error);
        res.status(500).json({ error: "Error interno del servidor" });

    }
});




// ============================================================================
// POST - Genera el nuevo registro en la tabla de proveedores
// ============================================================================
router.post("/", async (req, res) => {

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").
    const codigo = Number(req.body.codigo) || 0;
    const denominacion = (req.body.denominacion || "").trim();
    const direccion = (req.body.direccion || "").trim();
    const localidad = (req.body.localidad || "").trim();
    const provincia = (req.body.provincia || "").trim();
    const postal = (req.body.postal || "").trim();
    const telefono1 = (req.body.telefono1 || "").trim();
    const telefono2 = (req.body.telefono2 || "").trim();
    const mail = (req.body.mail || "").trim();
    const fecha_alta = (req.body.fecha_alta || "");
    const contacto = (req.body.contacto || "").trim();
    const observaciones = (req.body.observaciones || "").trim();
    const estado = "activo"

    const datos = {
        codigo,
        denominacion,
        direccion,
        localidad,
        provincia,
        postal,
        telefono1,
        telefono2,
        mail,
        fecha_alta,
        contacto,
        observaciones,
        estado
    };

    // Validaciones
    if (codigo <= 0) {
        return res.status(400).json({ error: "El código no puede ser 0" });
    }
    if (denominacion === "") {
        return res.status(400).json({ error: "Debe existir una denominación o  razon social" });
    }
    if (direccion === "") {
        return res.status(400).json({ error: "Debe existir una dirección" });
    }

    try {

        const resultado = await query("INSERT INTO proved SET ?", [datos])
        res.json({ id: resultado.insertId });

    } catch (error) {
        console.error("Error al insertar proveedor:", error);
        res.status(500).json({ error: "No se pudo guardar el proveedor" });
    }

});



// ============================================================================
// PUT - Actualiza un proveedor
// ============================================================================
router.put("/:id", async (req, res) => {

    const id = req.params.id;

    //Garantiza que denominacion (u otro) siempre sea un texto (string) limpio de espacios al principio y 
    //al final, y que si no enviaron nada (o enviaron solo espacios), termine siendo una cadena vacía ("").

    const codigo = Number(req.body.codigo) || 0;
    const denominacion = (req.body.denominacion || "").trim();
    const direccion = (req.body.direccion || "").trim();
    const localidad = (req.body.localidad || "").trim();
    const provincia = (req.body.provincia || "").trim();
    const postal = (req.body.postal || "").trim();
    const telefono1 = (req.body.telefono1 || "").trim();
    const telefono2 = (req.body.telefono2 || "").trim();
    const mail = (req.body.mail || "").trim();
    const fecha_alta = (req.body.fecha_alta || "");
    const contacto = (req.body.contacto || "").trim();
    const observaciones = (req.body.observaciones || "").trim();

    const datos = {
        codigo,
        denominacion,
        direccion,
        localidad,
        provincia,
        postal,
        telefono1,
        telefono2,
        mail,
        fecha_alta,
        contacto,
        observaciones
    };

    // Validaciones
    if (codigo <= 0) {
        return res.status(400).json({ error: "El código no puede ser 0" });
    }
    if (denominacion === "") {
        return res.status(400).json({ error: "Debe existir una denominacion o razon social" });
    }

    try {
        const sql = `UPDATE proved SET ? WHERE id = ?`;
        const resultado = await query(sql, [datos, id])
        if (resultado.affectedRows == 0) {
            return res.status(404).json({ error: "El proveedor no existe" });
        }
        res.json({ mensaje: "Proveedor actualizado correctamente" });
    } catch (error) {
        console.error("Error al modificar el proveedor:", error);
        return res.status(500).json({ error: "No se pudo modificar el proveedor" });
    }
});



// ============================================================================
// DELETE - Desactiva un proveedor
// ============================================================================
router.delete("/:id", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM proved WHERE id = ?", [id]);

        // constato que el proveedor exista y tenga estado activo para poder borrarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "El proveedor no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "inactivo") {
            return res.status(409).json({ error: "El proveedor ya está inactivo" });
        }

        const sql = "UPDATE proved SET estado = 'inactivo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Proveedor desactivado correctamente" });

    } catch (error) {

        console.error("Error al desactivar proveedor:", error);
        res.status(500).json({ error: "Error al desactivar proveedor" });

    }

});



// ============================================================================
// PUT - Reactivar un proveedor
// ============================================================================
router.put("/:id/reactivar", async (req, res) => {

    const id = req.params.id;

    try {

        const existentes = await query("SELECT estado FROM proved WHERE id = ?", [id]);

        // constato que el proveedor exista y tenga estado inactivo para poder reactivarlo.
        if (existentes.length === 0) {
            return res.status(404).json({ error: "El proveedor no existe" });
        }
        const estado = existentes[0].estado;
        if (estado === "activo") {
            return res.status(409).json({ error: "El proveedor ya está activo" });
        }

        const sql = "UPDATE proved SET estado = 'activo' WHERE id = ?";
        await query(sql, [id]);
        res.json({ mensaje: "Proveedor activado correctamente" });


    } catch (error) {

        console.error("Error al activar proveedor:", error);
        res.status(500).json({ error: "Error al activar proveedor" });

    }
});




module.exports = router;
