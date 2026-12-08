
const formFiltros = document.getElementById('rutas-form-filtros');
const tbody = document.getElementById('rutas-cuerpo');
const outputResumen = document.getElementById('rutas-resumen');
const pSinResultados = document.getElementById('rutas-sin-resultados');
const celdaTotalKm = document.getElementById('rutas-total-km');
const iframeMapa = document.getElementById('rutas-mapa');
const tituloMapa = document.getElementById('rutas-mapa-titulo');
const btnContraste = document.getElementById('btn-contraste');
const btnLectura = document.getElementById('btn-lectura');
const filas = document.querySelectorAll('.rutas-fila');
const botonesOrden = document.querySelectorAll('#rutas-tabla thead button');
const cabeceras = document.querySelectorAll('#rutas-tabla thead th');

// ---------- Variables de estado ----------
let filaSeleccionada = null;
let contrasteActivo = false;
let criterioOrden = '';
let ordenAscendente = true;


function aplicarFiltros() {
    const provinciaElegida = formFiltros.querySelector('input[name="provincia"]:checked').value;
    const evitarSaturadas = document.getElementById('rutas-evitar-saturadas').checked;

    let visibles = 0;
    let kmTotales = 0;

    filas.forEach(function (fila) {
        const cumpleProvincia = provinciaElegida === 'todas' || fila.dataset.provincia === provinciaElegida;
        const cumpleAfluencia = !evitarSaturadas || fila.dataset.afluencia !== 'alta';

        if (cumpleProvincia && cumpleAfluencia) {
            // Cadena vacía: la fila vuelve a su presentación por defecto
            fila.style.display = '';
            visibles += 1;
            kmTotales += Number(fila.dataset.km);
        } else {
            // display none: la fila desaparece y no ocupa espacio
            fila.style.display = 'none';

            // Si la fila seleccionada queda oculta, se quita la selección
            if (fila === filaSeleccionada) {
                fila.setAttribute('class', 'rutas-fila');
                filaSeleccionada = null;
            }
        }
    });

    outputResumen.textContent = `Mostrando ${visibles} de ${filas.length} rutas · ${kmTotales} km`;
    celdaTotalKm.textContent = kmTotales;

    if (visibles === 0) {
        pSinResultados.style.display = 'block';
    } else {
        pSinResultados.style.display = 'none';
    }
}

// El evento input salta cada vez que cambia un control del formulario
formFiltros.addEventListener('input', aplicarFiltros);


function ordenarPor(criterio, thPulsado) {
    // Mismo criterio: se invierte el sentido. Criterio nuevo: ascendente.
    if (criterioOrden === criterio) {
        ordenAscendente = !ordenAscendente;
    } else {
        criterioOrden = criterio;
        ordenAscendente = true;
    }

    // Copia de las filas en un vector que se irá vaciando
    const pendientes = [];
    filas.forEach(function (fila) {
        pendientes.push(fila);
    });

    // Ordenación por selección: en cada vuelta se busca la fila con el
    // valor menor (o mayor si el orden es descendente), se mueve al final
    // del tbody con appendChild y se quita del vector con splice.
    while (pendientes.length > 0) {
        let posElegida = 0;

        for (let i = 1; i < pendientes.length; i++) {
            const valorActual = Number(pendientes[i].dataset[criterio]);
            const valorElegido = Number(pendientes[posElegida].dataset[criterio]);

            if (ordenAscendente && valorActual < valorElegido) {
                posElegida = i;
            }
            if (!ordenAscendente && valorActual > valorElegido) {
                posElegida = i;
            }
        }

        // appendChild con un nodo que ya está en el DOM lo cambia de sitio
        tbody.appendChild(pendientes[posElegida]);
        pendientes.splice(posElegida, 1);
    }

    // Indicador visual del orden (las flechas las pone rutas.css)
    cabeceras.forEach(function (th) {
        th.removeAttribute('class');
    });

    if (ordenAscendente) {
        thPulsado.setAttribute('class', 'orden-asc');
    } else {
        thPulsado.setAttribute('class', 'orden-desc');
    }
}

// Cada botón de la cabecera ordena por su atributo data-orden
botonesOrden.forEach(function (boton) {
    boton.addEventListener('click', function () {
        ordenarPor(boton.dataset.orden, boton.parentElement);
    });
});


function actualizarMapa(fila) {
    const lat = Number(fila.dataset.lat);
    const lon = Number(fila.dataset.lon);

    // Recuadro del mapa alrededor del punto de inicio de la ruta
    const oeste = (lon - 0.05).toFixed(4);
    const este = (lon + 0.05).toFixed(4);
    const sur = (lat - 0.03).toFixed(4);
    const norte = (lat + 0.03).toFixed(4);

    iframeMapa.src = `https://www.openstreetmap.org/export/embed.html?bbox=${oeste},${sur},${este},${norte}&layer=mapnik&marker=${lat},${lon}`;
    tituloMapa.textContent = `Ubicación: ${fila.dataset.nombre}`;
}

function seleccionarFila(fila) {
    // Se quita el resaltado de la fila anterior
    if (filaSeleccionada) {
        filaSeleccionada.setAttribute('class', 'rutas-fila');
    }

    fila.setAttribute('class', 'rutas-fila rutas-fila-activa');
    filaSeleccionada = fila;
    actualizarMapa(fila);
}

// Cada fila escucha sus clics. El botón con el nombre de la ruta permite
// llegar con el tabulador: al pulsar Enter sobre él se produce un click
// que sube hasta la fila, así que también funciona con teclado.
filas.forEach(function (fila) {
    fila.addEventListener('click', function () {
        seleccionarFila(fila);
    });
});

function cambiarContraste() {
    contrasteActivo = !contrasteActivo;

    if (contrasteActivo) {
        document.body.setAttribute('class', 'alto-contraste');
    } else {
        document.body.removeAttribute('class');
    }
}

function gestionarLectura() {
    if (!window.speechSynthesis) {
        alert('Tu navegador no soporta la lectura en voz alta.');
        return;
    }

    // Si ya está leyendo, el mismo botón detiene la lectura
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        return;
    }

    const textoIntro = document.querySelector('.rutas-intro').textContent;
    const locucion = new SpeechSynthesisUtterance(`${textoIntro}. ${outputResumen.textContent}`);
    locucion.lang = 'es-ES';
    window.speechSynthesis.speak(locucion);
}

btnContraste.addEventListener('click', cambiarContraste);
btnLectura.addEventListener('click', gestionarLectura);


// Estado inicial de la página 
aplicarFiltros();
seleccionarFila(filas[0]);
