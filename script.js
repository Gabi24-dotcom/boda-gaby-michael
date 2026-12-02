
const sobre = document.querySelector(".sobre");
const boton = document.querySelector(".sello");
const contenido = document.querySelector("#contenido");
// Música de nuestra boda
const musicaBoda = document.querySelector("#musica-boda");

musicaBoda.volume = 0.45;
// Control para pausar y reanudar la música
const controlMusica = document.querySelector("#control-musica");

controlMusica.addEventListener("click", function() {

    if (musicaBoda.paused) {
        musicaBoda.play();
        controlMusica.textContent = "♫ Pausar música";
    } else {
        musicaBoda.pause();
        controlMusica.textContent = "♫ Reanudar música";
    }

});
// Abrir el sobre
boton.addEventListener("click", function () {
    sobre.classList.add("abierto");
        controlMusica.classList.remove("oculto");
    musicaBoda.currentTime = 240;

musicaBoda.play().catch(function(error) {
    console.log("No se pudo reproducir la música:", error);
});

    setTimeout(function () {
        contenido.classList.remove("oculto");

    }, 1000);
});

// Mostrar u ocultar el campo del acompañante
const respuesta = document.querySelector("#respuesta");
const campoAcompanante = document.querySelector("#campo-acompanante");
const nombreAcompanante = document.querySelector("#nombre-acompanante");

respuesta.addEventListener("change", function () {

    if (respuesta.value === "Ambos") {
        campoAcompanante.classList.remove("oculto");
        nombreAcompanante.required = true;
    } else {
        campoAcompanante.classList.add("oculto");
        nombreAcompanante.required = false;
        nombreAcompanante.value = "";
    }

});
// Conectar con la lista de invitados
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbxpIOwVbSuIrvINmjDnquDfXVM8Pk5mVf32CqgISlbw_gO9rWKbJ_LJki4RtL_CUdmr/exec";
// Fecha de cierre de las confirmaciones
const fechaCierre = new Date("2026-12-10T00:00:00-05:00");
const invitacionCerrada = new Date() >= fechaCierre;
const parametrosURL = new URLSearchParams(window.location.search);
const codigoInvitacion = parametrosURL.get("codigo");

const nombreInvitado = document.querySelector("#nombre-invitado");
const mensajeInvitacion = document.querySelector("#mensaje-invitacion");

let modalidadInvitacion = "";
let acompananteAsignado = "";
let intentoConsulta = 0;
let temporizadorConsulta;

function procesarInvitacion(datos) {
    clearTimeout(temporizadorConsulta);

    if (!datos || datos.error) {
        nombreInvitado.textContent = "Invitación no encontrada";
        mensajeInvitacion.textContent =
            datos?.error || "No pudimos recuperar los datos de tu invitación.";
        return;
    }

    modalidadInvitacion = datos.modalidad;
    acompananteAsignado = datos.acompananteAsignado || "";

    nombreInvitado.textContent = datos.invitado;

    if (modalidadInvitacion === "Definido") {
        if (acompananteAsignado.toLowerCase() === "sin acompañante") {
            mensajeInvitacion.textContent = "Esta invitación es personal.";

            const opcionAmbos = respuesta.querySelector('option[value="Ambos"]');

            if (opcionAmbos) {
                opcionAmbos.remove();
            }
        } else {
            mensajeInvitacion.textContent =
                "Tu invitación incluye a " + acompananteAsignado + ".";
        }
    } else if (modalidadInvitacion === "Puede elegir") {
        mensajeInvitacion.textContent =
            "Puedes elegir a tu acompañante y escribir su nombre al confirmar.";
    }

    const respuestaGuardada = datos.respuestaRegistrada;

    if (respuestaGuardada && respuestaGuardada !== "Pendiente") {
        respuesta.value = respuestaGuardada;
        respuesta.disabled = true;
        nombreAcompanante.disabled = true;

        const botonEnviar = formulario.querySelector("button[type='submit']");
        botonEnviar.disabled = true;

        const acompananteRegistrado =
            datos.nombreAcompananteRegistrado || acompananteAsignado;

        const tieneAcompanante =
            respuestaGuardada === "Ambos" &&
            modalidadInvitacion === "Puede elegir";

        campoAcompanante.classList.toggle("oculto", !tieneAcompanante);

        if (tieneAcompanante) {
            nombreAcompanante.value = acompananteRegistrado;
        }

        if (respuestaGuardada === "Ambos") {
            mensajeResultado.textContent =
                "Tu confirmación ya fue registrada. " +
                "Tu acompañante es " + acompananteRegistrado +
                ". ¡Los esperamos con mucha ilusión!";
        } else if (respuestaGuardada === "Solo principal") {
            mensajeResultado.textContent =
                "Tu respuesta ya fue registrada. ¡Gracias por confirmarnos!";
        } else {
            mensajeResultado.textContent =
                "Hemos recibido tu respuesta. Sentimos que no puedas acompañarnos.";
        }
    }
}

function consultarInvitacion() {
    intentoConsulta++;

    mensajeInvitacion.textContent = "Estamos preparando tu invitación...";

    const nombreCallback = "recibirInvitacion_" + intentoConsulta;

    window[nombreCallback] = function(datos) {
        procesarInvitacion(datos);
    };

    const consulta = document.createElement("script");

    consulta.src =
        URL_APPS_SCRIPT +
        "?codigo=" + encodeURIComponent(codigoInvitacion) +
        "&callback=" + nombreCallback +
        "&t=" + Date.now();

    consulta.onerror = function() {
        clearTimeout(temporizadorConsulta);
        consulta.remove();
        manejarFalloConsulta();
    };

    document.body.appendChild(consulta);

    temporizadorConsulta = setTimeout(function() {
        consulta.remove();
        manejarFalloConsulta();
    }, 12000);
}

function manejarFalloConsulta() {
    if (intentoConsulta < 2) {
        consultarInvitacion();
    } else {
        nombreInvitado.textContent = "Estamos teniendo dificultades";
        mensajeInvitacion.textContent =
            "No pudimos cargar tu invitación. Por favor, vuelve a intentarlo en unos momentos.";
    }
}
if (invitacionCerrada) {
    nombreInvitado.textContent = "Confirmaciones cerradas";

    mensajeInvitacion.textContent =
        "Agradecemos de corazón tu interés en acompañarnos. " +
        "El plazo para confirmar asistencia ha finalizado. " +
        "¡Nos vemos muy pronto! ♡";

    const formularioCerrado =
        document.querySelector("#formulario-confirmacion");

    if (formularioCerrado) {
        formularioCerrado.style.display = "none";
    }

} else if (!codigoInvitacion) {
    nombreInvitado.textContent = "Invitación no identificada";

    mensajeInvitacion.textContent =
        "Por favor, utiliza el enlace personal que recibiste.";

} else {
    consultarInvitacion();
}


// Mostrar el campo del acompañante solo cuando sea necesario
respuesta.addEventListener("change", function() {

    const puedeEscribirAcompanante =
        respuesta.value === "Ambos" &&
        modalidadInvitacion === "Puede elegir";

    campoAcompanante.classList.toggle(
        "oculto",
        !puedeEscribirAcompanante
    );

    nombreAcompanante.required = puedeEscribirAcompanante;

    if (!puedeEscribirAcompanante) {
        nombreAcompanante.value = "";
    }
});
// Enviar confirmación a Google Sheets
const formulario = document.querySelector("#formulario-confirmacion");
const mensajeResultado = document.querySelector("#mensaje-confirmacion");

formulario.addEventListener("submit", async function(evento) {
    evento.preventDefault();

    const decision = respuesta.value;
    const nombreNuevo = nombreAcompanante.value.trim();

    if (!decision) {
        mensajeResultado.textContent = "Selecciona una respuesta.";
        return;
    }

    if (decision === "Ambos" &&
        modalidadInvitacion === "Puede elegir" &&
        !nombreNuevo) {
        mensajeResultado.textContent =
            "Escribe el nombre de tu acompañante.";
        return;
    }

    const datos = new URLSearchParams({
        codigo: codigoInvitacion,
        decision: decision,
        nombreAcompanante: nombreNuevo
    });

    try {
        await fetch(URL_APPS_SCRIPT, {
            method: "POST",
            mode: "no-cors",
            body: datos
        });

       if (decision === "No asistirá") {
    mensajeResultado.textContent =
        "Tu respuesta fue enviada. Sentimos que no puedas acompañarnos. ¡Gracias por avisarnos! ♡";
} else {
    mensajeResultado.textContent =
        "¡Tu respuesta fue enviada! Y no tan rápido... 😂 No olvides que también tenemos lluvia de sobres. ¡Que no se te quede el sobrecito en casa! 💌";
}

        formulario.querySelector("button[type='submit']").disabled = true;

    } catch (error) {
        mensajeResultado.textContent =
            "No pudimos enviar tu respuesta. Inténtalo nuevamente.";
    }
});
// Cuenta regresiva para la boda
const fechaBoda = new Date("2026-12-27T17:00:00-05:00").getTime();

function actualizarCuentaRegresiva() {

    const ahora = new Date().getTime();
    const diferencia = fechaBoda - ahora;

    if (diferencia <= 0) {
        document.querySelector(".contador").innerHTML =
            "<p>¡Hoy comienza nuestro para siempre! ♡</p>";
        return;
    }

    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
    const segundos = Math.floor((diferencia / 1000) % 60);

    document.querySelector("#dias").textContent = String(dias).padStart(2, "0");
    document.querySelector("#horas").textContent = String(horas).padStart(2, "0");
    document.querySelector("#minutos").textContent = String(minutos).padStart(2, "0");
    document.querySelector("#segundos").textContent = String(segundos).padStart(2, "0");
}

actualizarCuentaRegresiva();
setInterval(actualizarCuentaRegresiva, 1000);
