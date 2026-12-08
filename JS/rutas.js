const formFiltros = document.getElementById('rutas-form-filtros');
const tbody = document.getElementById('rutas-cuerpo');
const outputResumen = document.getElementById('rutas-resumen');
const pSinResultados = document.getElementById('rutas-sin-resultados');
const celdaTotalKm = document.getElementById('rutas-total-km');
const iframeMapa = document.getElementById('rutas-mapa');
const tituloMapa = document.getElementById('rutas-mapa-titulo');
const thead = document.querySelector('#rutas-tabla thead');
const nav = document.querySelector('nav');
const btnContraste = document.getElementById('btn-contraste');
const btnLectura = document.getElementById('btn-lectura');
const filas = document.querySelectorAll('.rutas-fila');

// Variables de estado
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
        fila.hidden = false;
        visibles += 1;
        kmTotales += Number(fila.dataset.km);
    } else {
        fila.hidden = true;
        // Si la fila activa queda oculta, limpiamos la selección
        if (fila === filaSeleccionada) {
        fila.classList.remove('rutas-fila-activa');
        filaSeleccionada = null;
        }
    }
    });

    outputResumen.textContent = `Mostrando ${visibles} de ${filas.length} rutas · ${kmTotales} km`;
    celdaTotalKm.textContent = kmTotales;
    if (visibles === 0) {
        pSinResultados.hidden = false;
    } else {
        pSinResultados.hidden = true;
    }
}

formFiltros.addEventListener('change', aplicarFiltros);

function ordenarPor(criterio, boton) {
  if (criterioOrden === criterio) {
    ordenAscendente = !ordenAscendente;
  } else {
    ordenAscendente = true;
    criterioOrden = criterio;
  }

  const arrayFilas = [];
  filas.forEach(function (fila) {
    arrayFilas.push(fila);
  });

arrayFilas.sort(function (a, b) {
    const valorA = Number(a.dataset[criterio]);
    const valorB = Number(b.dataset[criterio]);
    const diferencia = valorA - valorB;

    if (ordenAscendente) {
        return diferencia;
    } else {
        return -diferencia;
    }
});

    arrayFilas.forEach(function (fila) {
    tbody.appendChild(fila);
    });

    const todosLosTh = thead.querySelectorAll('th');
    todosLosTh.forEach(function (th) {
        th.classList.remove('orden-asc');
        th.classList.remove('orden-desc');
    });

    const thActual = boton.parentElement;
    if (ordenAscendente) {
        thActual.classList.add('orden-asc');
    } else {
        thActual.classList.add('orden-desc');
    }
}

thead.addEventListener('click', function (event) {
  if (event.target.dataset.orden) {
    ordenarPor(event.target.dataset.orden, event.target);
  }
});


function actualizarMapa(fila) {
  const lat = Number(fila.dataset.lat);
  const lon = Number(fila.dataset.lon);

  const oeste = (lon - 0.05).toFixed(4);
  const este = (lon + 0.05).toFixed(4);
  const sur = (lat - 0.03).toFixed(4);
  const norte = (lat + 0.03).toFixed(4);

  iframeMapa.src = `https://www.openstreetmap.org/export/embed.html?bbox=${oeste},${sur},${este},${norte}&layer=mapnik&marker=${lat},${lon}`;
  tituloMapa.textContent = `Ubicación: ${fila.dataset.nombre}`;
}


function seleccionarFila(fila) {
  if (filaSeleccionada) {
    filaSeleccionada.classList.remove('rutas-fila-activa');
  }
  fila.classList.add('rutas-fila-activa');
  filaSeleccionada = fila;
  actualizarMapa(fila);
}

tbody.addEventListener('click', function (event) {
    const elemento = event.target;

    if (elemento.tagName === 'A') {
        return;
    }

    if (elemento.tagName === 'TD' || elemento.tagName === 'TH') {
        seleccionarFila(elemento.parentElement);
    }
});

tbody.addEventListener('keydown', function (event) {
  if (event.key === 'Enter' && event.target.classList.contains('rutas-fila')) {
    seleccionarFila(event.target);
  }
});

function aplicarContraste(activo) {
    contrasteActivo = activo;

    if (activo) {
        document.body.classList.add('alto-contraste');
        btnContraste.setAttribute('aria-pressed', 'true');
        localStorage.setItem('altoContraste', 'true');
    } else {
        document.body.classList.remove('alto-contraste');
        btnContraste.setAttribute('aria-pressed', 'false');
        localStorage.setItem('altoContraste', 'false');
    }
}

function cambiarContraste() {
  aplicarContraste(!contrasteActivo);
}

// Recuperar preferencia guardada al cargar
if (localStorage.getItem('altoContraste') === 'true') {
  aplicarContraste(true);
}

function gestionarLectura() {
    if (!('speechSynthesis' in window)) {
    alert('Tu navegador no soporta la lectura en voz alta.');
    return;
    }

    if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    btnLectura.setAttribute('aria-pressed', 'false');
    return;
    }

    const textoIntro = document.querySelector('.rutas-intro').textContent;
    const textoResumen = outputResumen.textContent;
    const locucion = new SpeechSynthesisUtterance(`${textoIntro}. ${textoResumen}`);
    locucion.lang = 'es-ES';

    locucion.onend = function () {
        btnLectura.setAttribute('aria-pressed', 'false');
    };

    btnLectura.setAttribute('aria-pressed', 'true');
    window.speechSynthesis.speak(locucion);
}

nav.addEventListener('click', function (event) {
    switch (event.target.id) {
        case 'btn-contraste':
            cambiarContraste();
            break;
        case 'btn-lectura':
            gestionarLectura();
            break;
    }
});

aplicarFiltros();
seleccionarFila(filas[0]);