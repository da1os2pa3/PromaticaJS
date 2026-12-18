// CONTROL DE VISTAS -------------------------------------------------------------------------
const vistaListado = document.getElementById("vistaListado");              // tabla
const vistaFormulario = document.getElementById("vistaFormulario");        // formulario de carga/edición

// Botones sobre la tabla de proveedores
const btnNuevo = document.getElementById("btnNuevo");
const btnEditar = document.getElementById("btnEditar");
const btnBorrar = document.getElementById("btnBorrar");
const btnSalir = document.getElementById("btnSalir");
const btnReactivar = document.getElementById("btnReactivar");
const btnEstadoCuenta = document.getElementById("btnEstadoCuenta");

// Botones del formulario de carga de proveedores 
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");

// barra de búsqueda - linea superior
const contenedorTabla = document.querySelector(".tabla-contenedor");
const ordenarPor = document.getElementById("ordenarPor");
const filtrarEstado = document.getElementById("filtrarEstado");
const filtrarProveedores = document.getElementById("filtrarProveedor");
const textoBuscar = document.getElementById("textoBuscar");

// formulario
const formulario = document.getElementById("formProveedor");

// barra superior
const controlesSuperiores = document.getElementById('controlesSuperiores');

// mostrar mensaje
const mensaje = document.getElementById("mensaje");

// BORRADO PANTALLA CONFIRMACION MENSAJE ACEPTACION ------------------------------------------
const modalConfirmacion = document.getElementById("modalConfirmacion");
const textoConfirmacion = document.getElementById("textoConfirmacion");
const btnCancelarBorrado = document.getElementById("btnCancelarBorrado");
const btnConfirmarBorrado = document.getElementById("btnConfirmarBorrado");

// Estados iniciales de los botones ----------------------------------------------------------
btnEditar.disabled = false;
btnBorrar.disabled = false;
btnReactivar.disabled = false;

// Variables globales ------------------------------------------------------------------------
let proveedorSeleccionado = null;
let modo = "nuevo"; // para saber si es alta o edicion
let idSeleccionado = null;
let indiceFilaActual = -1; // 👈 Agregado por seguridad para el control de teclado

// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// TABLA - Carga de la tabla
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::


// Carga la tabla en el HTML -----------------------------------------------------------------
function renderizarFilas(proveedores) {

    const cuerpoTabla = document.querySelector("#tablaProveedores tbody");

    if (!cuerpoTabla) return;

    cuerpoTabla.innerHTML = "";
    proveedorSeleccionado = null;
    indiceFilaActual = -1;

    const formatearMoneda = (valor) => {
        if (valor === null || valor === undefined || isNaN(valor)) return "$0,00";
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            minimumFractionDigits: 2
        }).format(valor);
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return "-";
        const [anio, mes, dia] = fecha.substring(0, 10).split("-");
        return `${dia}/${mes}/${anio}`;
    };

    const fragmento = document.createDocumentFragment();

    proveedores.forEach(proveedor => {

        const fila = document.createElement("tr");

        const fechaAlta = formatearFecha(proveedor.fecha_alta);

        fila.innerHTML = `
            <td>${proveedor.id}</td>
            <td>${proveedor.codigo}</td>
            <td>${proveedor.denominacion}</td>
            <td>${proveedor.direccion}</td>
            <td>${proveedor.localidad}</td>
            <td>${proveedor.provincia}</td>
            <td>${proveedor.postal}</td>
            <td>${proveedor.telefono1}</td>
            <td>${proveedor.telefono2}</td>
            <td>${proveedor.mail}</td>
            <td>${fechaAlta}</td>
            <td>${proveedor.contacto}</td>
            <td>${proveedor.observaciones}</td>
        `;

        fila.addEventListener("click", function () {

            const todasLasFilas = Array.from(cuerpoTabla.querySelectorAll("tr"));
            indiceFilaActual = todasLasFilas.indexOf(fila);

            const filaAnterior = document.querySelector(".fila-seleccionada");
            if (filaAnterior) {
                filaAnterior.classList.remove("fila-seleccionada");
            }

            fila.classList.add("fila-seleccionada");
            proveedorSeleccionado = proveedor;

        });

        fragmento.appendChild(fila);

    });

    cuerpoTabla.appendChild(fragmento);
}

// GET Carga los usuarios desde el servidor -------------------------------------------------------------
async function cargarProveedores(orden = ordenarPor.value) {

    const estadoSeleccionado = filtrarEstado.value;
    const texto = textoBuscar.value.trim();

    const url = `http://localhost:3000/api/proveedores?texto=${encodeURIComponent(texto)}&estado=${estadoSeleccionado}&orden=${orden}`;

    try {

        const response = await fetch(url)

        if (!response.ok) throw new Error("ERROR_SERVIDOR");
        const proveedores = await response.json();

        renderizarFilas(proveedores);

        if (idSeleccionado) {

            const filas = document.querySelectorAll("#tablaProveedores tbody tr");

            filas.forEach(fila => {
                const idFila = parseInt(fila.querySelector("td").textContent);
                if (idFila === idSeleccionado) {
                    document.querySelectorAll("#tablaProveedores tbody tr").forEach(f => {
                        f.classList.remove("fila-seleccionada");
                    });
                    fila.classList.add("fila-seleccionada");
                    proveedorSeleccionado = proveedores.find(u => u.id === idSeleccionado);
                    fila.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    idSeleccionado = null;
                }
            });
        }

    } catch (error) {

        console.error("Error al cargar:", error);
        renderizarFilas([]);
        mostrarAviso("✕ No se pudo conectar con el servidor.", "error");
    }

};


cargarProveedores();

// BUSQUEDA GRID -------------------------------------------------------------------------------------------
document.getElementById("btnBuscar").addEventListener("click", () => { cargarProveedores(); });
textoBuscar.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        cargarProveedores();
    }
});


// Recarga el GRID segun parametros ---------------------------------------------------------------------
function recargarSegunBusqueda() {
    cargarProveedores(ordenarPor.value);
    document.activeElement.blur();
}

// ORDEN Y FILTRO DE ESTADO -----------------------------------------------------------------------------
// Escuchan los dos "select" de la barra superior
ordenarPor.addEventListener("change", recargarSegunBusqueda);
filtrarEstado.addEventListener("change", recargarSegunBusqueda);

// MOSTRAR GRID COMPLETO - Boton con el simbolo de recarga ----------------------------------------------
btnMostrarTodos.addEventListener("click", function () {
    textoBuscar.value = "";
    cargarProveedores(ordenarPor.value);
});

// TOP y BOTTON de archivo ------------------------------------------------------------------------------
document.getElementById("btnIrArriba").addEventListener("click", () => {
    contenedorTabla.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("btnIrAbajo").addEventListener("click", () => {
    contenedorTabla.scrollTo({ top: contenedorTabla.scrollHeight, behavior: "smooth" });
});


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// BOTONES CRUD (Nuevo, Editar, Borrar, Reactivar)
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::


// Rellena (o vacía) todos los campos del formulario ---------------------------------------------------------
// Busca en la página todos los elementos que estén dentro del elemento con id vistaFormulario y que tengan 
// el atributo name. Es decir, todos los <input>, <select> y <textarea> con name="algo". Devuelve una lista (NodeList).
function cargarFormulario(datos) {
    document.querySelectorAll("#vistaFormulario [name]").forEach(campo => {
        let valor = datos ? datos[campo.name] : "";
        if (valor === null || valor === undefined) valor = "";
        if (campo.type === "date") valor = String(valor).slice(0, 10);
        campo.value = valor;
    });
}


// BOTON NUEVO ----------------------------------------------------------------------------------------
btnNuevo.addEventListener("click", async function () {

    modo = "nuevo";

    // 1) Limpiar todos los campos
    cargarFormulario(null);

    // Valores iniciales de algunos inputs
    formulario.elements.fecha_alta.value = new Date().toLocaleDateString("en-CA");
    formulario.elements.provincia.value = "Cordoba";
    formulario.elements.postal.value = "5000";

    // 2) Mostrar el formulario
    vistaListado.style.display = "none";
    vistaFormulario.style.display = "block";

    // Desactiva la barra superior
    controlesSuperiores.classList.add('desactivada');
    controlesSuperiores.inert = true;

    denominacion.focus();
    denominacion.select();

    // 3) Traer el próximo código y escribirlo
    try {
        const response = await fetch("http://localhost:3000/api/proveedores/proximo-codigo");
        if (!response.ok) throw new Error("ERROR_SERVIDOR");
        const data = await response.json();
        document.getElementById("codigo").value = data.proximo;
    } catch (error) {
        console.error("Error al obtener el código:", error);
    }
});


// BOTON EDITAR --------------------------------------------------------------------------------------
btnEditar.addEventListener("click", async function () {

    if (proveedorSeleccionado === null) {
        mostrarAviso('Seleccioná un proveedor para editar', 'alerta');
        return;
    }

    modo = "editar";

    vistaListado.style.display = "none";
    vistaFormulario.style.display = "block";

    // Desactiva la barra superior
    controlesSuperiores.classList.add('desactivada');
    controlesSuperiores.inert = true;

    denominacion.focus();
    denominacion.select();

    cargarFormulario(proveedorSeleccionado);
});


// BOTON BORRAR --------------------------------------------------------------------------------------
btnBorrar.addEventListener("click", function () {

    if (proveedorSeleccionado === null) {
        mostrarAviso('Seleccioná un proveedor para borrar', 'alerta');
        return;
    }
    textoConfirmacion.textContent =
        `¿Está seguro que desea borrar al proveedor "${proveedorSeleccionado.denominacion}"?`;
    modalConfirmacion.style.display = "flex";
})


// BOTON CONFIRMA BORRADO ----------------------------------------------------------------------------
btnConfirmarBorrado.addEventListener("click", async function () {

    try {

        const response = await fetch(`http://localhost:3000/api/proveedores/${proveedorSeleccionado.id}`, {
            method: "DELETE"
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error)
        }

        modalConfirmacion.style.display = "none";
        mostrarAviso("✓ Proveedor borrado correctamente", "exito");
        await cargarProveedores();
        proveedorSeleccionado = null;

    } catch (error) {

        console.error("Error al borrar:", error);
        modalConfirmacion.style.display = "none";
        mostrarAviso("✕ " + error.message, "error");
    }

});


// BOTON REACTIVAR -----------------------------------------------------------------------------------
btnReactivar.addEventListener("click", async function () {

    // 1) Verificar si hay un proveedor seleccionado
    if (proveedorSeleccionado === null) {
        mostrarAviso('Seleccioná un proveedor para reactivar', 'alerta');
        return;
    }
    // VALIDACIÓN: Si ya está activo, frenamos acá
    if (proveedorSeleccionado.estado === 'activo') {
        mostrarAviso('Este proveedor ya se encuentra activo', 'alerta');
        return;
    }

    try {

        const response = await fetch(`http://localhost:3000/api/proveedores/${proveedorSeleccionado.id}/reactivar`, {
            method: "PUT"
        })

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error)
        }

        mostrarAviso("✓ Proveedor reactivado correctamente", "exito");
        idSeleccionado = proveedorSeleccionado.id;
        await cargarProveedores();

    } catch (error) {

        console.error("Error al reactivar:", error);
        mostrarAviso("✕ " + error.message, "error");

    }
});


// BOTON CANCELAR ----------------------------------------------------------------------------------
btnCancelar.addEventListener("click", function () {

    vistaFormulario.style.display = "none";
    vistaListado.style.display = "block";

    // Desactiva la barra superior
    controlesSuperiores.classList.remove('desactivada');
    controlesSuperiores.inert = false;

    proveedorSeleccionado = null;
    btnEditar.disabled = false;
    btnBorrar.disabled = false;
    const filaSeleccionada = document.querySelector(".fila-seleccionada");

    if (filaSeleccionada) {
        filaSeleccionada.classList.remove("fila-seleccionada");
    }
});



// BOTON CANCELAR BARRA MODAL ------------------------------------------------------------------------
btnCancelarBorrado.addEventListener("click", function () {
    modalConfirmacion.style.display = "none";
});


// BOTON SALIR ---------------------------------------------------------------------------------------
btnSalir.addEventListener("click", function () {
    location.href = "/";
});



// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// FORMULARIO (Submit) - GUARDADO
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::


// GUARDAR - Botón guardar del formulario --------------------------------------------------------------
formulario.addEventListener("submit", async function (event) {

    event.preventDefault();

    // const datos = Object.fromEntries(new FormData(formulario));: lee todos los campos del formulario 
    // que tengan name y arma un objeto { nombres: "...", apellido: "...", ... }. Es el objeto que 
    // tu JSON.stringify(datos) va a mandar al servidor.
    const datos = Object.fromEntries(new FormData(formulario));

    for (const clave in datos) {
        const campo = formulario.elements[clave];
        if (datos[clave] === "" && (campo.type === "date" || campo.type === "number")) {
            datos[clave] = null;
        }
    }

    const { url, metodo } = modo === "nuevo"
        ? { url: "http://localhost:3000/api/proveedores", metodo: "POST" }
        : { url: `http://localhost:3000/api/proveedores/${proveedorSeleccionado.id}`, metodo: "PUT" };


    try {

        const response = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        })

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        vistaFormulario.style.display = "none";
        vistaListado.style.display = "block";
        // Desactiva la barra superior
        controlesSuperiores.classList.remove('desactivada');
        controlesSuperiores.inert = false;

        if (modo === "nuevo") {

            mostrarAviso("✓ Datos guardados correctamente", "exito");
            idSeleccionado = data.id;


        } else {

            mostrarAviso("✓ Proveedor modificado correctamente", "exito");
            idSeleccionado = proveedorSeleccionado.id;

        }

        await cargarProveedores();

    } catch (error) {

        console.error("Error al guardar el proveedor:", error);
        mostrarAviso("✕ " + error.message, "error");

    }

});



// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// Bloque funciones variadas
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::


// Teclado -------------------------------------------------------------------------------------------
document.addEventListener("keydown", (e) => {

    if (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "SELECT") {
        return;
    }
    const tbody = document.getElementById("cuerpoTablaClientes");
    if (!tbody) return;
    const filas = tbody.querySelectorAll("tr");
    if (filas.length === 0) return;

    if (e.key === "ArrowDown") {
        e.preventDefault();
        indiceFilaActual = (indiceFilaActual < filas.length - 1) ? indiceFilaActual + 1 : 0;
        filas[indiceFilaActual].click();
        filas[indiceFilaActual].scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        indiceFilaActual = (indiceFilaActual > 0) ? indiceFilaActual - 1 : filas.length - 1;
        filas[indiceFilaActual].click();
        filas[indiceFilaActual].scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
});
