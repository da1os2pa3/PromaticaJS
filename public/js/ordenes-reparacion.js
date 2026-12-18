// CONTROL DE VISTAS -------------------------------------------------------------------------
const vistaListado = document.getElementById("vistaListado");              // tabla
const vistaFormulario = document.getElementById("vistaFormulario");        // formulario de carga/edición


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// BARRA SUPERIOR ----------------------------------------------------------------------------
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

const controlesSuperiores = document.getElementById('controlesSuperiores');

// barra de búsqueda - linea superior
const contenedorTabla = document.querySelector(".tabla-contenedor");
const ordenarPor = document.getElementById("ordenarPor");
const filtrarEstado = document.getElementById("filtrarEstado");
const filtrarRetiradas = document.getElementById("filtrarRetiradas");

// const filtrarOrdenes = document.getElementById("filtrarOrdenes");
const textoBuscar = document.getElementById("textoBuscar");


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// BOTONES TABLA 
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

// Botones sobre la tabla de clientes
const btnNuevo = document.getElementById("btnNuevo");
const btnEditar = document.getElementById("btnEditar");
const btnBorrar = document.getElementById("btnBorrar");
const btnSalir = document.getElementById("btnSalir");
const btnReactivar = document.getElementById("btnReactivar");

// estado inicial botones
btnEditar.disabled = false;
btnBorrar.disabled = false;
btnReactivar.disabled = false;


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// FORMULARIO DE ORDENES --------------------------------------------------------------------
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

const formulario = document.getElementById("formOrdenesReparacion");

// Botones del formulario de carga de clientes 
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
// Otros campos del formulario
const campoSaldoCliente = document.getElementById("saldo_cliente");
const campoIdCliente = document.getElementById('cod_cliente')
const inputNombreCliente = document.getElementById('cliente')
// const fechaIngreso = document.getElementById("fecha_ingreso");
// const fechaEgreso = document.getElementById("fecha_egreso");
const nroOrden = document.getElementById("numorden");


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// FORMULARIO SEL 
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

// Botones del formulario SEL - selector de items
const modalSeleccion = document.getElementById("modalSeleccion");
const buscarItemSel = document.getElementById("buscarItemSel");
const btnBuscarSel = document.getElementById("btnBuscarSel");
const btnCancelarSel = document.getElementById("btnCancelarSel");
const btnSeleccionarSel = document.getElementById("btnSeleccionarSel");
const tablaSeleccionCuerpo = document.getElementById("cuerpoTablaSeleccion");
const tituloSeleccion = document.getElementById("tituloSeleccion");
const btnSelectCliente = document.getElementById("btnSelectCliente");
const cabeceraSeleccion = document.getElementById("cabeceraSeleccion");
let clienteSel = null;


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// PANTALLA MODAL DE CONFIRMACION DE< BORRADO
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

// botones borrado de Ordenes
const modalConfirmacion = document.getElementById("modalConfirmacion");
const textoConfirmacion = document.getElementById("textoConfirmacion");
const btnCancelarBorrado = document.getElementById("btnCancelarBorrado");
const btnConfirmarBorrado = document.getElementById("btnConfirmarBorrado");


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// MENSAJES Y OTRAS --------------------------------------------------------------------------
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

// mostrar mensaje
const mensaje = document.getElementById("mensaje");

// const audioContext = new AudioContext();


// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// Variables Globales
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

let ordenSeleccionada = null;
let modo = "nuevo"; // para saber si es alta o edicion
let idSeleccionado = null;
let indiceFilaActual = -1; // 👈 Agregado por seguridad para el control de teclado




// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// TABLA - Carga de la tabla
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

// Carga la tabla en el HTML -----------------------------------------------------------------
function renderizarFilas(ordenes) {

    const cuerpoTabla = document.querySelector("#tablaOrdenesReparacion tbody");

    if (!cuerpoTabla) return;

    cuerpoTabla.innerHTML = "";
    ordenSeleccionada = null;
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

    ordenes.forEach(orden => {

        const fila = document.createElement("tr");

        const fechaIngresoLocal = formatearFecha(orden.fecha_ingreso);
        const fechaEgresoLocal = formatearFecha(orden.fecha_egreso);

        fila.innerHTML = `
            <td>${orden.id}</td>
            <td>${orden.or_num_orden}</td>
            <td>${fechaIngresoLocal}</td>
            <td>${fechaEgresoLocal}</td>
            <td>${orden.or_nombre_cliente}</td>
            <td class="col-total">${formatearMoneda(orden.total)}</td>
            <td class="col-tot_partes">${formatearMoneda(orden.tot_partes)}</td>
            <td class="col-tot_mano_obra">${formatearMoneda(orden.tot_mano_obra)}</td>
        `;

        fila.addEventListener("click", function () {

            const todasLasFilas = Array.from(cuerpoTabla.querySelectorAll("tr"));
            indiceFilaActual = todasLasFilas.indexOf(fila);

            const filaAnterior = document.querySelector(".fila-seleccionada");
            if (filaAnterior) {
                filaAnterior.classList.remove("fila-seleccionada");
            }

            fila.classList.add("fila-seleccionada");
            ordenSeleccionada = orden;

        });

        fragmento.appendChild(fila);

    });

    cuerpoTabla.appendChild(fragmento);
}



// GET Carga las ordenes desde el servidor ----------------------------------------------------------
async function cargarOrdenes(orden = ordenarPor.value) {

    const estadoSeleccionado = filtrarEstado.value;
    const retiradasSeleccionadas = filtrarRetiradas.value;
    const texto = textoBuscar.value.trim();

    const url = `http://localhost:3000/api/ordenes-reparacion?texto=${encodeURIComponent(texto)}&estado=${estadoSeleccionado}&filtro_retiradas=${retiradasSeleccionadas}&orden=${orden}`;

    try {

        const response = await fetch(url)

        if (!response.ok) throw new Error("ERROR_SERVIDOR");

        const ordenes = await response.json();

        renderizarFilas(ordenes);

        if (idSeleccionado) {

            const filas = document.querySelectorAll("#tablaOrdenesReparacion tbody tr");

            filas.forEach(fila => {
                const idFila = parseInt(fila.querySelector("td").textContent);
                if (idFila === idSeleccionado) {
                    document.querySelectorAll("#tablaOrdenesReparacion tbody tr").forEach(f => {
                        f.classList.remove("fila-seleccionada");
                    });
                    fila.classList.add("fila-seleccionada");
                    ordenSeleccionada = ordenes.find(u => u.id === idSeleccionado);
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


cargarOrdenes();


// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// LISTENERS ORDEN,FILTRO DE ESTADOS y RETIRADAS (Barra superior) 
// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::


// Escuchan los dos "select" de la barra superior
ordenarPor.addEventListener("change", recargarSegunBusqueda);
filtrarEstado.addEventListener("change", recargarSegunBusqueda);
filtrarRetiradas.addEventListener("change", recargarSegunBusqueda);

// BUSQUEDA Barra superior en la tabla 
document.getElementById("btnBuscar").addEventListener("click", () => {
    ejecutarBusqueda();
});
// Enter
textoBuscar.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        ejecutarBusqueda();
    }
});

function ejecutarBusqueda() {

    const textoNoVacio = textoBuscar.value.trim();

    // si no hay texto: aviso y return
    if (textoNoVacio === "") {
        mostrarAviso("Debe ingresar un valor para buscar.", "alerta");
        return;
    }

    // si hay: los dos filtros en "todo" y recargarSegunBusqueda()
    filtrarRetiradas.value = "todas";
    filtrarEstado.value = "todos";
    cargarOrdenes();

};


// MOSTRAR GRID COMPLETO - Boton con el simbolo de recarga 
btnMostrarTodos.addEventListener("click", function () {
    textoBuscar.value = "";
    filtrarRetiradas.value = "no_retiradas";
    filtrarEstado.value = "activo";
    cargarOrdenes(ordenarPor.value);
});

// TOP y BOTTON de archivo
document.getElementById("btnIrArriba").addEventListener("click", () => {
    contenedorTabla.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("btnIrAbajo").addEventListener("click", () => {
    contenedorTabla.scrollTo({ top: contenedorTabla.scrollHeight, behavior: "smooth" });
});

// Recarga el GRID segun parametros 
function recargarSegunBusqueda() {
    cargarOrdenes(ordenarPor.value);
    document.activeElement.blur();
}



// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// BOTONES CRUD (Nuevo, Editar, Borrar, Reactivar, Salir)
// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::


// Rellena (o vacía) todos los campos del formulario
// Busca en la página todos los elementos que estén dentro del elemento con id vistaFormulario y que tengan 
// el atributo name. Es decir, todos los <input>, <select> y <textarea> con name="algo". Devuelve una lista (NodeList).
function cargarFormulario(datos) {
    document.querySelectorAll("#vistaFormulario [name]").forEach(campo => {
        let valor = datos ? datos[campo.name] : "";
        if (valor === null || valor === undefined) valor = "";
        if (campo.type === "date") valor = String(valor).slice(0, 10);
        campo.value = valor;
    });
    limpiarSaldoCliente()
}

// BOTON SALIR ------------------------------------------------------------------------------------------
btnSalir.addEventListener("click", function () {
    location.href = "/";
});

// BOTON NUEVO ------------------------------------------------------------------------------------------
btnNuevo.addEventListener("click", async function () {

    modo = "nuevo";

    // 1) Limpiar todos los campos
    cargarFormulario(null);

    const ahora = new Date();
    const pad = (n) => String(n).padStart(2, "0");

    const fechaTexto = `${ahora.getFullYear()}-${pad(ahora.getMonth() + 1)}-${pad(ahora.getDate())}`;
    const horaTexto = `${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`;

    formulario.elements.fecha_ingreso.value = `${fechaTexto}T${horaTexto}`;

    nroOrden.value = "Pendiente";

    // Valores iniciales de algunos inputs
    // formulario.elements.fecha_ingreso.value = new Date().toLocaleDateString("en-CA");
    // formulario.elements.localidad.value = "Villa Carlos Paz";
    // formulario.elements.provincia.value = "Cordoba";
    // formulario.elements.postal.value = "5152";

    // 2) Mostrar el formulario
    vistaListado.style.display = "none";
    vistaFormulario.style.display = "block";

    // Desactiva la barra superior
    controlesSuperiores.classList.add('desactivada');
    controlesSuperiores.inert = true;

    formulario.elements.or_nombre_cliente.focus();
    formulario.elements.or_nombre_cliente.select();



    // // 3) Traer el próximo código y escribirlo
    // try {
    //     const response = await fetch("http://localhost:3000/api/clientes/proximo-codigo");
    //     if (!response.ok) throw new Error("ERROR_SERVIDOR");
    //     const data = await response.json();
    //     document.getElementById("codigo").value = data.proximo;
    // } catch (error) {
    //     console.error("Error al obtener el código:", error);
    // }

});


// BOTON BORRAR --------------------------------------------------------------------------------------
btnBorrar.addEventListener("click", function () {

    if (ordenSeleccionada === null) {
        mostrarAviso('Seleccioná una orden para borrar', 'alerta');
        return;
    }
    textoConfirmacion.textContent =
        `¿Está seguro que desea borrar esta orden ${ordenSeleccionada.or_nombre_cliente}?`;
    modalConfirmacion.style.display = "flex";

})


// BOTON CONFIRMA BORRADO -------------------------------------------------------------------------------
btnConfirmarBorrado.addEventListener("click", async function () {

    try {

        const response = await fetch(`http://localhost:3000/api/ordenes-reparacion/${ordenSeleccionada.id}`, {
            method: "DELETE"
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error)
        }

        modalConfirmacion.style.display = "none";
        mostrarAviso("✓ Orden borrada correctamente", "exito");
        await cargarOrdenes();
        ordenSeleccionada = null;

    } catch (error) {

        console.error("Error al borrar:", error);
        modalConfirmacion.style.display = "none";
        mostrarAviso("✕ " + error.message, "error");
    }

});


// BOTON REACTIVAR -----------------------------------------------------------------------------------
btnReactivar.addEventListener("click", async function () {

    // 1) Verificar si hay una orden seleccionada
    if (ordenSeleccionada === null) {
        mostrarAviso('Seleccioná una orden para reactivar', 'alerta');
        return;
    }
    // VALIDACIÓN: Si ya está activo, frenamos acá
    if (ordenSeleccionada.estado === 'activo') {
        mostrarAviso('Esta orden ya se encuentra activa', 'alerta');
        return;
    }

    try {

        const response = await fetch(`http://localhost:3000/api/ordenes-reparacion/${ordenSeleccionada.id}/reactivar`, {
            method: "PUT"
        })

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error)
        }

        mostrarAviso("✓ Orden reactivada correctamente", "exito");
        idSeleccionado = ordenSeleccionada.id;
        await cargarOrdenes();

    } catch (error) {

        console.error("Error al reactivar:", error);
        mostrarAviso("✕ " + error.message, "error");

    }
});


// BOTON CANCELAR BORRADO BARRA MODAL ----------------------------------------------------------------
btnCancelarBorrado.addEventListener("click", function () {
    modalConfirmacion.style.display = "none";
});


// BOTON CANCELAR FORMULARIO DE INGRESO DE ORDENES ---------------------------------------------------
btnCancelar.addEventListener("click", function () {

    vistaFormulario.style.display = "none";
    vistaListado.style.display = "block";

    // Desactiva la barra superior
    controlesSuperiores.classList.remove('desactivada');
    controlesSuperiores.inert = false;

    ordenSeleccionada = null;
    btnEditar.disabled = false;
    btnBorrar.disabled = false;
    const filaSeleccionada = document.querySelector(".fila-seleccionada");

    if (filaSeleccionada) {
        filaSeleccionada.classList.remove("fila-seleccionada");
    }
});





// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// SECTOR DE ELEMENTOS QUE PARTICIPAN EN EL SEL 
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::




// Todos los addEventListener ----------------------------------------------------------------

// Boton para abrir la ventana de seleccion de cliente ---------------------------------------
btnSelectCliente.addEventListener("click", abrirVentanaCliente);

// Boton que oculta la ventana de busqueda de cliente ----------------------------------------
btnCancelarSel.addEventListener("click", function () {
    modalSeleccion.style.display = "none";
});

// Boton para confirmar la seleccion de cliente ----------------------------------------------
btnSeleccionarSel.addEventListener("click", confirmarItem);

// Escucho teclas en el inputo del nombre del ciente a buscar --------------------------------
inputNombreCliente.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        abrirVentanaCliente();
    }
});

// Cuando ingreso y hay un cambio en el input de nombre de cliente, borro el id y el saldo ---
inputNombreCliente.addEventListener("input", function () {
    campoIdCliente.value = ""
    limpiarSaldoCliente();
});

// Limpia el saldo escrito y el color de fondo del campo saldo al ingresar al formulario -----
function limpiarSaldoCliente() {
    campoSaldoCliente.value = ""
    campoSaldoCliente.classList.remove("saldo-deudor");
}

// Escuchar un click en el contenedor y llama a la funcion que marca el seleccionado ----------
tablaSeleccionCuerpo.addEventListener("click", marcarItem)

// Escucha el boton buscar y lanza la funcion searchItemsSel ----------------------------------
btnBuscarSel.addEventListener("click", searchItemsSel);
// Enter idem
buscarItemSel.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        searchItemsSel();
    }
});



// Abre la ventana de seleccion de cliente ----------------------------------------------------
async function abrirVentanaCliente() {

    clienteSel = null;
    tablaSeleccionCuerpo.innerHTML = "";
    cabeceraSeleccion.innerHTML = "";
    buscarItemSel.value = inputNombreCliente.value;
    modalSeleccion.style.display = "flex";
    tituloSeleccion.textContent = 'Buscar Cliente';
    buscarItemSel.focus();
    await searchItemsSel();

}

// Confirma la seleccion de cliente -----------------------------------------------------------
async function confirmarItem() {

    if (clienteSel === null) {
        mostrarAviso("Debes elegir un cliente", "alerta");
        return
    }

    formOrdenesReparacion.or_nombre_cliente.value = clienteSel.apenombre;
    formOrdenesReparacion.or_idcliente.value = clienteSel.id;

    await buscarSaldoCliente(clienteSel.id)

    modalSeleccion.style.display = "none";
};

// marca el item seleccionado en el SEL -------------------------------------------------------
function marcarItem(e) {

    const fila = e.target.closest("tr");
    if (!fila || !fila.dataset.id) return;

    // 1) Limpieza visual
    const filasActuales = tablaSeleccionCuerpo.querySelectorAll("tr");
    filasActuales.forEach(f => f.classList.remove("fila-seleccionada"));

    // 2) Marcar esta fila
    fila.classList.add("fila-seleccionada");

    // 3) Guardar en memoria
    clienteSel = {
        id: parseInt(fila.dataset.id),
        codigo: fila.querySelector("td:nth-child(1)").textContent.trim(),
        apenombre: fila.querySelector("td:nth-child(2)").textContent.trim()
    };

    console.log(clienteSel)
}

// Manda el fetch con el texto escrito en seleccion de cliente ---------------------------------
async function searchItemsSel() {

    const textoItemsel = buscarItemSel.value.trim();

    if (textoItemsel.length < 3) {
        mostrarAviso('Escribí al menos 3 letras para buscar', 'alerta');
        return
    }

    const url = `/api/clientes?texto=${encodeURIComponent(textoItemsel)}&estado=activo`;

    try {

        const response = await fetch(url)
        if (!response.ok) throw new Error("ERROR_SERVIDOR");
        const itemsSel = await response.json();

        dibujarTablaSel(itemsSel)

    } catch (error) {

        console.error("Error al buscar:", error);
        mostrarAviso("✕ " + error.message, "error");
    }
}

// FUNCIÓN PARA DIBUJAR LA TABLA DE BUSQUEDA DE CLIENTE ----------------------------------------
function dibujarTablaSel(itemsSel) {

    clienteSel = null;

    // limpio la tabla de seleccion
    tablaSeleccionCuerpo.innerHTML = "";

    // Escriba en cabeceraSeleccion una fila de encabezados con las columnas "Código" y "Cliente".
    cabeceraSeleccion.innerHTML = `
        <tr>
            <th>Código</th>
            <th>Cliente</th>
        </tr>
    `;

    // lista sin resultados
    if (itemsSel.length === 0) {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td colspan="2">Sin resultados</td>
        `;
        tablaSeleccionCuerpo.appendChild(fila);
        return;
    }

    // recorro items y dibujo en tabla de seleccion 
    itemsSel.forEach(item => {
        const fila = document.createElement("tr");
        fila.dataset.id = item.id;
        fila.innerHTML = `
        <td>${item.codigo}</td>
        <td>${item.apenombre}</td>
    `;
        tablaSeleccionCuerpo.appendChild(fila);
    });
}

// Pedir el saldo del cliente al servidor --------------------------------------------------------
async function buscarSaldoCliente(idDelCliente) {

    const url = `/api/ctacte/${idDelCliente}/saldo`

    try {

        const response = await fetch(url)
        if (!response.ok) throw new Error("ERROR_SERVIDOR");
        const saldoCliente = await response.json();

        // mandar el saldo al formulario en el id "saldo-cliente"
        // formOrdenesReparacion.saldo_cliente.value = saldoCliente.saldo;
        campoSaldoCliente.value = saldoCliente.saldo;

        campoSaldoCliente.classList.toggle("saldo-deudor", saldoCliente.saldo > 0);

    } catch (error) {

        console.error("Error al buscar el saldo:", error);
        mostrarAviso("✕ Servidor no responde", "error");

    }
};
