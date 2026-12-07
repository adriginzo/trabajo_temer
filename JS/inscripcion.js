/***** INICIO DECLARACIÓN DE VARIABLES GLOBALES *****/

// Datos del formulario
let formulario = document.getElementById("formulario-inscripcion");
let nombre = document.getElementById("nombre");
let correo = document.getElementById("correo");
let ruta = document.getElementById("ruta");
let fecha = document.getElementById("fecha");
let plazas = document.getElementById("plazas");

// Medio de transporte
let coche = document.getElementById("coche");
let publico = document.getElementById("publico");
let compartir = document.getElementById("compartir");

// Bloques de información de transporte
let opcion_coche = document.getElementById("opcion-coche");
let opcion_publico = document.getElementById("opcion-publico");

// Normativa y confirmación
let normativa = document.getElementById("normativa");
let aviso_error = document.getElementById("aviso-error");
let confirmacion = document.getElementById("confirmacion");

/***** FIN DECLARACIÓN DE VARIABLES GLOBALES *****/


// Asignación de eventos
coche.oninput = mostrar_transporte;
publico.oninput = mostrar_transporte;
formulario.onsubmit = confirmar_inscripcion;

mostrar_transporte();


// Mostrar u ocultar información según el transporte elegido
function mostrar_transporte() {
    if (coche.checked) {
        opcion_coche.style.display = "block";
        opcion_publico.style.display = "none";
    } else if (publico.checked) {
        opcion_coche.style.display = "none";
        opcion_publico.style.display = "block";
        compartir.checked = false;
    } else {
        opcion_coche.style.display = "none";
        opcion_publico.style.display = "none";
    }
}


// Validación del formulario y creación del pase
function confirmar_inscripcion(e) {
    e.preventDefault();

    aviso_error.innerHTML = "";

    // Comprobar que se ha aceptado la normativa
    if (!normativa.checked) {
        aviso_error.innerHTML = "Debes aceptar las normas de turismo responsable.";
        return;
    }

    // Obtener el medio de transporte seleccionado
    let transporte = "";

    if (coche.checked) {
        transporte = coche.value;

        if (compartir.checked) {
            transporte += " (ofrece plazas compartidas)";
        }

    } else if (publico.checked) {
        transporte = publico.value;
    }

    // Eliminar la confirmación anterior si existe
    confirmacion.innerHTML = "";

    // Crear una nueva tarjeta de confirmación
    let tarjeta = document.createElement("div");
    tarjeta.setAttribute("class", "pase-ecoturista");

    let titulo = document.createElement("h3");
    titulo.textContent = "Tu pase eco-turista";
    tarjeta.appendChild(titulo);

    añadir_dato(tarjeta, "Inscripción confirmada (simulación).");
    añadir_dato(tarjeta, "Nombre: " + nombre.value);
    añadir_dato(tarjeta, "Correo electrónico: " + correo.value);
    añadir_dato(tarjeta, "Ruta seleccionada: " + ruta.value);
    añadir_dato(tarjeta, "Fecha: " + fecha.value);
    añadir_dato(tarjeta, "Número de plazas: " + plazas.value);
    añadir_dato(tarjeta, "Transporte: " + transporte);
    añadir_dato(tarjeta, "Precio de la actividad: Gratuito");
    añadir_dato(tarjeta, "¡Gracias por contribuir al turismo sostenible!");

    // Añadir la tarjeta al documento HTML
    confirmacion.appendChild(tarjeta);
}


// Función para añadir los datos a la tarjeta
function añadir_dato(tarjeta, texto) {
    let parrafo = document.createElement("p");
    parrafo.textContent = texto;
    tarjeta.appendChild(parrafo);
}
