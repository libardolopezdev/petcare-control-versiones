/*
 * PetCare - Agenda del proveedor.
 * Actividad 6 - Reingeniería de software.
 *
 * Antes, las citas estaban escritas en agenda.html y los botones solo
 * cambiaban la pantalla. Ahora la agenda lee y guarda las citas en
 * petcare_reservas, la misma clave que usan Mis reservas e Historial.
 */
(function () {
    'use strict';

    const CLAVE = 'petcare_reservas';
    const PROVEEDOR = 'Andrés Rojas';
    const reglas = globalThis.PetCareReglasAgenda;

    // Datos base de Mis reservas (mismos id), por si la agenda se abre primero.
    const BASE = [
        { id: 'r1', servicio: 'Paseo', mascota: 'Max', proveedor: PROVEEDOR, fecha: '2026-10-31', hora: '08:00', estado: 'Confirmada' },
        { id: 'r2', servicio: 'Paseo', mascota: 'Max', proveedor: PROVEEDOR, fecha: '2026-10-24', hora: '08:00', estado: 'Completada' },
        { id: 'r3', servicio: 'Baño', mascota: 'Max', proveedor: 'Peluquería Canina Patitas', fecha: '2026-10-18', hora: '10:00', estado: 'Completada' },
        { id: 'r4', servicio: 'Consulta', mascota: 'Luna', proveedor: 'Clínica Veterinaria Huellitas', fecha: '2026-10-10', hora: '09:00', estado: 'Completada' }
    ];

    // Citas que antes estaban escritas a mano en agenda.html.
    const DEMO_AGENDA = [
        { id: 'a1', servicio: 'Paseo', mascota: 'Rocky', propietario: 'Juan Pérez', raza: 'Criollo', proveedor: PROVEEDOR, fecha: '2026-10-31', hora: '07:00', estado: 'Confirmada' },
        { id: 'a3', servicio: 'Paseo', mascota: 'Toby', propietario: 'Ana Ruiz', raza: 'Beagle', proveedor: PROVEEDOR, fecha: '2026-10-31', hora: '10:00', estado: 'Pendiente' },
        { id: 'a4', servicio: 'Paseo', mascota: 'Kira', propietario: 'Mateo Díaz', raza: 'Labrador', proveedor: PROVEEDOR, fecha: '2026-10-31', hora: '17:00', estado: 'Pendiente' }
    ];

    const AVISOS = {
        Confirmada: 'Cita aceptada. Se le avisó al propietario.',
        Cancelada: 'Cita rechazada. Se le avisó al propietario.',
        Completada: 'Servicio marcado como atendido. Ya aparece en el historial.'
    };

    const lista = document.getElementById('lista-agenda');
    if (!lista || !reglas) return;

    function leer() {
        const datos = localStorage.getItem(CLAVE);
        const reservas = datos === null ? BASE.map(r => ({ ...r })) : JSON.parse(datos);
        if (!Array.isArray(reservas)) throw new Error('Datos de reservas no válidos.');
        return reservas;
    }

    function guardar(reservas) {
        localStorage.setItem(CLAVE, JSON.stringify(reservas));
    }

    function horaVisible(hora) {
        const [h, m] = hora.split(':').map(Number);
        const sufijo = h < 12 ? 'a. m.' : 'p. m.';
        return { hora: (h % 12 || 12) + ':' + String(m).padStart(2, '0'), sufijo };
    }

    function elemento(etiqueta, texto, clase) {
        const nodo = document.createElement(etiqueta);
        if (clase) nodo.className = clase;
        if (texto) nodo.textContent = texto;
        return nodo;
    }

    function boton(texto, clase, accion, id) {
        const b = elemento('button', texto, 'boton boton--pequeno ' + clase);
        b.type = 'button';
        b.dataset.accion = accion;
        b.dataset.id = id;
        return b;
    }

    function fila(cita) {
        const li = elemento('li', '', 'fila-agenda');
        const h = horaVisible(cita.hora);
        const hora = elemento('span', h.hora + ' ', 'fila-agenda__hora');
        hora.append(elemento('small', h.sufijo));

        const datos = elemento('div', '', 'fila-agenda__cita');
        datos.append(elemento('strong', cita.mascota + ', ' + cita.servicio.toLowerCase()));
        const detalle = cita.propietario
            ? cita.propietario + (cita.raza ? ' · ' + cita.raza : '')
            : cita.fecha.split('-').reverse().join('/');
        datos.append(elemento('span', detalle));

        const acciones = elemento('div', '', 'fila-agenda__acciones');
        acciones.append(elemento('span', cita.estado, 'chip chip--' + cita.estado.toLowerCase()));
        if (cita.estado === 'Pendiente') {
            acciones.append(boton('Aceptar', 'boton--principal', 'aceptar', cita.id),
                boton('Rechazar', 'boton--peligro', 'rechazar', cita.id));
        } else {
            acciones.append(boton('Marcar como atendida', 'boton--secundario', 'atender', cita.id));
        }
        li.append(hora, datos, acciones);
        return li;
    }

    function mostrar() {
        const reservas = leer();
        const citas = reglas.citasDelProveedor(reservas, PROVEEDOR);
        lista.replaceChildren(...citas.map(fila));
        if (!citas.length) lista.append(elemento('li', 'No tienes citas activas.', 'mensaje-vacio'));

        const datos = reglas.resumen(reservas, PROVEEDOR);
        document.getElementById('contador-citas').textContent = datos.activas;
        document.getElementById('contador-por-confirmar').textContent = datos.porConfirmar;
        document.getElementById('contador-atendidas').textContent = datos.atendidas;
    }

    function avisar(texto) {
        const aviso = document.getElementById('aviso');
        if (!aviso) return;
        aviso.textContent = texto;
        aviso.classList.add('visible');
        clearTimeout(avisar.t);
        avisar.t = setTimeout(() => aviso.classList.remove('visible'), 3000);
    }

    lista.addEventListener('click', function (evento) {
        const b = evento.target.closest('[data-accion]');
        if (!b) return;
        try {
            const resultado = reglas.aplicarAccion(leer(), b.dataset.id, b.dataset.accion);
            if (resultado.error) { avisar(resultado.error); return; }
            guardar(resultado.reservas);
            mostrar();
            avisar(AVISOS[resultado.estado]);
        } catch (error) {
            avisar('No se pudo guardar el cambio. Revisa el almacenamiento del navegador.');
        }
    });

    try {
        guardar(reglas.completarDemo(leer(), DEMO_AGENDA));
        mostrar();
    } catch (error) {
        lista.replaceChildren(elemento('li', 'No se pudieron cargar las citas. Revisa el almacenamiento del navegador.', 'mensaje-vacio'));
    }
})();
