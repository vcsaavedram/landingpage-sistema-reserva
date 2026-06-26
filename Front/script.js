
// ESTADO GLOBAL DE LA APLICACIÓN

let fechaActual = new Date(); 
let diaSeleccionado = null;
let horaSeleccionada = null;
let servicioSeleccionado = null;
let reservasActivas = [];

// LÓGICA DEL CARRUSEL DE CERTIFICACIONES

let indiceCarrusel = 0;

function actualizarCarrusel() {
    const track = document.getElementById('carrusel-track');
    const imagenes = document.querySelectorAll('.imagen-carrusel');
    
    if (!track || imagenes.length === 0) return;
    
    // Calcula cuántas imágenes se ven según el tamaño de la pantalla
    const itemsVisibles = window.innerWidth <= 768 ? 1 : 3;
    const maxIndice = imagenes.length - itemsVisibles;

    // Lógica de bucle infinito (vuelve al inicio/final)
    if (indiceCarrusel > maxIndice) indiceCarrusel = 0;
    if (indiceCarrusel < 0) indiceCarrusel = maxIndice;

    // Calcula el desplazamiento considerando el margen (gap de 15px)
    const anchoItem = imagenes[0].getBoundingClientRect().width;
    const desplazamiento = indiceCarrusel * (anchoItem + 15);
    track.style.transform = `translateX(-${desplazamiento}px)`;
}

// SISTEMA DE RESERVAS 

// Función central para gestionar qué paso se muestra en pantalla
function mostrarPasoReserva(indiceVisible) {
    const pasos = [
        document.getElementById('paso-1-calendario'),
        document.getElementById('paso-2-horas'),
        document.getElementById('paso-3-servicio'),
        document.getElementById('paso-4-formulario'),
        document.getElementById('paso-5-exito')
    ];

    pasos.forEach((paso, i) => {
        if (paso) {
            if (i === indiceVisible) {
                paso.classList.remove('oculto');
            } else {
                paso.classList.add('oculto');
            }
        }
    });
}

// Genera dinámicamente la cuadrícula del calendario
function renderizarCalendario() {
    const grillaDias = document.getElementById('grilla-dias');
    const textoMesActual = document.getElementById('mes-actual-texto');
    
    if (!grillaDias || !textoMesActual) return;
    
    grillaDias.innerHTML = '';
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();
    const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    textoMesActual.textContent = `${nombresMeses[mes]} ${año}`;
    
    // Cálculo de días para armar la grilla
    let primerDia = new Date(año, mes, 1).getDay();
    primerDia = primerDia === 0 ? 6 : primerDia - 1; // Ajustamos para que Lunes = 0
    const diasEnMes = new Date(año, mes + 1, 0).getDate();
    
    // 1. Inyectamos los espacios vacíos antes del día 1
    for (let i = 0; i < primerDia; i++) {
        const divVacio = document.createElement('div');
        divVacio.classList.add('dia-calendario', 'vacio');
        grillaDias.appendChild(divVacio);
    }
    
    // 2. Inyectamos los días del mes
    for (let dia = 1; dia <= diasEnMes; dia++) {
        const divDia = document.createElement('div');
        divDia.textContent = dia;
        
        const horasDisponibles = agendaSimulada.obtenerHoras(dia);
        
        // Si hay horas, lo hacemos clickeable
        if (horasDisponibles.length > 0) {
            divDia.classList.add('dia-calendario', 'con-horas');
            divDia.addEventListener('click', () => {
                seleccionarDia(dia, nombresMeses[mes], año, horasDisponibles);
            });
        } else {
            divDia.classList.add('dia-calendario', 'sin-horas');
        }
        
        grillaDias.appendChild(divDia);
    }
}

// Acciones al seleccionar opciones en el flujo
function seleccionarDia(dia, mes, año, arregloHoras) {
    diaSeleccionado = `${dia} de ${mes} de ${año}`;
    document.getElementById('texto-dia-seleccionado').textContent = diaSeleccionado;
    
    // Limpiamos e inyectamos los botones de horas
    const contenedorHoras = document.getElementById('contenedor-horas');
    contenedorHoras.innerHTML = '';
    
    arregloHoras.forEach(hora => {
        const btnHora = document.createElement('button');
        btnHora.textContent = hora;
        btnHora.classList.add('btn-hora');
        btnHora.addEventListener('click', () => seleccionarHora(hora));
        contenedorHoras.appendChild(btnHora);
    });
    
    mostrarPasoReserva(1); // Muestra paso 2 (Horas)
}

function seleccionarHora(hora) {
    horaSeleccionada = hora;
    document.getElementById('texto-hora-seleccionada').textContent = `${diaSeleccionado} a las ${horaSeleccionada} hrs.`;
    mostrarPasoReserva(2); // Muestra paso 3 (Servicio)
}

function reiniciarReserva() {
    const formReserva = document.getElementById('formulario-reserva');
    if (formReserva) formReserva.reset();
    
    diaSeleccionado = null;
    horaSeleccionada = null;
    servicioSeleccionado = null;
    
    renderizarCalendario();
    mostrarPasoReserva(0); // Vuelve al paso 1
}

//  VALIDACIÓN DE FORMULARIOS

function limpiarErrores(formId) {
    const contenedor = document.getElementById(formId);
    if (!contenedor) return;
    contenedor.querySelectorAll('.error-texto').forEach(span => span.textContent = '');
}

function validarFormularioReserva(evento) {
    evento.preventDefault(); // Evita que la página recargue
    limpiarErrores('formulario-reserva');
    let valido = true;

    const nombre = document.getElementById('nombre-reserva').value.trim();
    const telefono = document.getElementById('telefono-reserva').value.trim();

    if (nombre.length < 3) {
        document.getElementById('error-nombre-reserva').textContent = 'El nombre debe tener al menos 3 caracteres.';
        valido = false;
    }

    // Expresión regular para 9 dígitos numéricos
    if (!/^[0-9]{9}$/.test(telefono)) {
        document.getElementById('error-telefono-reserva').textContent = 'Ingresa un teléfono válido de 9 dígitos.';
        valido = false;
    }

    if (valido) {

        const nuevaReserva = {
            id: Date.now(), // Crea un identificador único basado en la fecha actual
            paciente: nombre,
            contacto: telefono,
            fecha: diaSeleccionado,
            hora: horaSeleccionada,
            servicio: servicioSeleccionado,
            estado: "Confirmada"
        };

        reservasActivas.push(nuevaReserva);

        console.log("Nueva reserva agendada exitosamente:");
        console.table(reservasActivas); 

        mostrarPasoReserva(4); // Muestra el mensaje final de éxito
    }
}

function validarFormularioContacto(evento) {
    evento.preventDefault();
    limpiarErrores('formulario-contacto');
    let valido = true;

    const nombre = document.getElementById('nombre-contacto').value.trim();
    const correo = document.getElementById('correo-contacto').value.trim();
    const mensaje = document.getElementById('mensaje-contacto').value.trim();

    if (nombre.length < 3) {
        document.getElementById('error-nombre-contacto').textContent = 'El nombre es obligatorio.';
        valido = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        document.getElementById('error-correo-contacto').textContent = 'Ingresa un correo electrónico válido.';
        valido = false;
    }

    if (mensaje.length < 10) {
        document.getElementById('error-mensaje-contacto').textContent = 'Tu consulta debe tener al menos 10 caracteres.';
        valido = false;
    }

    if (valido) {
        const msjExito = document.getElementById('mensaje-exito-contacto');
        msjExito.textContent = '¡Mensaje enviado correctamente! Te responderemos pronto.';
        msjExito.classList.remove('oculto');
        
        document.getElementById('formulario-contacto').reset();
        
        // Oculta el mensaje de éxito después de 4 segundos
        setTimeout(() => msjExito.classList.add('oculto'), 4000);
    }
}

// INICIALIZACIÓN DE EVENTOS AL CARGAR LA PÁGINA

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Iniciar Componentes Visuales ---
    renderizarCalendario();
    actualizarCarrusel();

    // --- Eventos del Carrusel ---
    document.getElementById('btn-carrusel-next')?.addEventListener('click', () => {
        indiceCarrusel++;
        actualizarCarrusel();
    });

    document.getElementById('btn-carrusel-prev')?.addEventListener('click', () => {
        indiceCarrusel--;
        actualizarCarrusel();
    });

    // Ajusta el carrusel si el usuario rota el celular o cambia el tamaño de ventana
    window.addEventListener('resize', actualizarCarrusel);

    // --- Eventos del Calendario (Meses) ---
    document.getElementById('btn-mes-anterior')?.addEventListener('click', () => {
        fechaActual.setMonth(fechaActual.getMonth() - 1);
        renderizarCalendario();
    });

    document.getElementById('btn-mes-siguiente')?.addEventListener('click', () => {
        fechaActual.setMonth(fechaActual.getMonth() + 1);
        renderizarCalendario();
    });

    // --- Eventos de Selección de Servicios (Paso 3) ---
    document.querySelectorAll('.btn-servicio-opcion').forEach(boton => {
        boton.addEventListener('click', (e) => {
            servicioSeleccionado = e.target.textContent;
            document.getElementById('texto-servicio-seleccionado').textContent = servicioSeleccionado;
            mostrarPasoReserva(3); // Muestra formulario de datos
        });
    });

    // --- Eventos de Navegación "Volver" ---
    document.getElementById('btn-volver-calendario')?.addEventListener('click', () => mostrarPasoReserva(0));
    document.getElementById('btn-volver-horas')?.addEventListener('click', () => mostrarPasoReserva(1));
    document.getElementById('btn-volver-servicio')?.addEventListener('click', () => mostrarPasoReserva(2));
    document.getElementById('btn-nueva-reserva')?.addEventListener('click', reiniciarReserva);

    // --- Eventos de Formularios (Validaciones) ---
    document.getElementById('formulario-reserva')?.addEventListener('submit', validarFormularioReserva);
    document.getElementById('formulario-contacto')?.addEventListener('submit', validarFormularioContacto);
});

// CONFIGURACIÓN Y SIMULACIÓN DE API

// Simulamos una consulta a una base de datos de horas disponibles
const agendaSimulada = {
    obtenerHoras: function(dia) {
        if (dia % 2 === 0) return ["09:00", "11:30", "15:00", "16:30"];
        if (dia === 15 || dia === 25) return ["10:00", "12:00"];
        return [];
    }
};