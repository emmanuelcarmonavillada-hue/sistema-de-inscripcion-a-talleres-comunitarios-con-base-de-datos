const API_URL = "/api/inscripciones";

const formulario = document.getElementById("formularioInscripcion");

const nombre = document.getElementById("nombre");

const correo = document.getElementById("correo");

const edad = document.getElementById("edad");

const telefono = document.getElementById("telefono");

const taller = document.getElementById("taller");

const observacion = document.getElementById("observacion");

const mensajeGeneral = document.getElementById("mensajeGeneral");

const errorNombre = document.getElementById("errorNombre");

const errorCorreo = document.getElementById("errorCorreo");

const errorEdad = document.getElementById("errorEdad");

const errorTelefono = document.getElementById("errorTelefono");

const errorTaller = document.getElementById("errorTaller");

const listaInscripciones = document.getElementById("listaInscripciones");

function limpiarErrores() {
    errorNombre.textContent = "";
    errorCorreo.textContent = "";
    errorEdad.textContent = "";
    errorTelefono.textContent = "";
    errorTaller.textContent = "";
    mensajeGeneral.className = "mensaje oculto";
    mensajeGeneral.textContent = "";
}

function mostrarMensaje(texto, tipo) {
    mensajeGeneral.textContent = texto;
    mensajeGeneral.className = `mensaje ${tipo}`;
}

function validarFormulario() {
    limpiarErrores();

    let esValido = true;

    const valorNombre = nombre.value.trim();
    const valorCorreo = correo.value.trim();
    const valorEdad = edad.value.trim();
    const valorTelefono = telefono.value.trim();
    const valorTaller = taller.value;

    const reglaCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const reglaTelefono = /^\d{10}$/;

    if (valorNombre === "") {
        errorNombre.textContent = "El nombre completo es obligatorio.";
        esValido = false;
    } else if (valorNombre.length < 3) {
        errorNombre.textContent = "El nombre debe tener minimo 3 caracteres.";
        esValido = false;
    }

    if (valorCorreo === "") {
        errorCorreo.textContent = "El correo electronico es obligatorio.";
        esValido = false;
    } else if (!reglaCorreo.test(valorCorreo)) {
        errorCorreo.textContent = "Escribe un correo valido. Ejemplo: usuario@gmail.com";
        esValido = false;
    }

    if (valorEdad === "") {
        errorEdad.textContent = "La edad es obligatoria.";
        esValido = false;
    } else if (Number(valorEdad) < 12) {
        errorEdad.textContent = "La edad debe ser mayor o igual a 12 anos.";
        esValido = false;
    }

    if (valorTelefono === "") {
        errorTelefono.textContent = "El numero de contacto es obligatorio.";
        esValido = false;
    } else if (!reglaTelefono.test(valorTelefono)) {
        errorTelefono.textContent = "El telefono debe tener exactamente 10 digitos numericos.";
        esValido = false;
    }

    if (valorTaller === "") {
        errorTaller.textContent = "Debes seleccionar un taller.";
        esValido = false;
    }

    return esValido;
}

function obtenerDatosFormulario() {
    return {
        nombre: nombre.value.trim(),
        correo: correo.value.trim(),
        edad: Number(edad.value.trim()),
        telefono: telefono.value.trim(),
        taller: taller.value,
        observacion: observacion.value.trim()
    };
}

async function cargarInscripciones() {
    try {
        const respuesta = await fetch(API_URL);
        const inscripciones = await respuesta.json();
        mostrarInscripciones(inscripciones);
    } catch (error) {
        listaInscripciones.innerHTML = "<p>No fue posible cargar las inscripciones.</p>";
    }
}

function mostrarInscripciones(inscripciones) {
    listaInscripciones.innerHTML = "";

    if (inscripciones.length === 0) {
        listaInscripciones.innerHTML = "<p>Aun no hay inscripciones registradas.</p>";
        return;
    }

    inscripciones.forEach((inscripcion) => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "registro";

        tarjeta.innerHTML = `
            <h3>${inscripcion.nombre}</h3>
            <p><strong>Correo:</strong> ${inscripcion.correo}</p>
            <p><strong>Edad:</strong> ${inscripcion.edad}</p>
            <p><strong>Telefono:</strong> ${inscripcion.telefono}</p>
            <p><strong>Taller:</strong> ${inscripcion.taller}</p>
            <p><strong>Observacion:</strong> ${inscripcion.observacion || "Sin observacion"}</p>
            <button class="boton-eliminar" onclick="eliminarInscripcion(${inscripcion.id})">Eliminar</button>
        `;

        listaInscripciones.appendChild(tarjeta);
    });
}

async function eliminarInscripcion(id) {
    const confirmar = confirm("Deseas eliminar esta inscripcion?");

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje, "fallo");
            return;
        }

        mostrarMensaje(resultado.mensaje, "exito");
        cargarInscripciones();
    } catch (error) {
        mostrarMensaje("No fue posible eliminar la inscripcion.", "fallo");
    }
}

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const formularioValido = validarFormulario();

    if (!formularioValido) {
        mostrarMensaje("Revisa los campos marcados antes de guardar la inscripcion.", "fallo");
        return;
    }

    const datos = obtenerDatosFormulario();

    try {
        const respuesta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje, "fallo");
            return;
        }

        mostrarMensaje(resultado.mensaje, "exito");
        formulario.reset();
        cargarInscripciones();
    } catch (error) {
        mostrarMensaje("No fue posible conectar con el servidor.", "fallo");
    }
});

cargarInscripciones();