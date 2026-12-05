
/*
 * PetCare - Reglas de negocio del módulo de reservas.
 * Actividad 6 - Reingeniería de software.
 *
 * Responsabilidad:
 * Centralizar las validaciones de fechas,
 * duplicados y simultaneidad de reservas.
 */

(function () {
    'use strict';

    // Obtener la fecha local en formato AAAA-MM-DD.
    function fechaLocal(fecha = new Date()) {
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');

        return `${anio}-${mes}-${dia}`;
    }

    // Validar si la reserva corresponde a una fecha y hora válidas.
    function validarFechaHora(fecha, hora, ahora = new Date()) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
            return 'Selecciona una fecha y una hora válidas.';
        }

        const momento = new Date(`${fecha}T${hora}:00`);

        if (Number.isNaN(momento.getTime()) ||
            fechaLocal(momento) !== fecha) {
            return 'La fecha seleccionada no es válida.';
        }

        if (fecha < fechaLocal(ahora)) {
            return 'No se permiten reservas en fechas pasadas.';
        }

        if (momento < ahora) {
            return 'No se permiten reservas en horarios pasados.';
        }

        return null;
    }

    // Determinar si una reserva continúa activa.
    function esActiva(reserva) {
        return ['Pendiente', 'Confirmada'].includes(reserva.estado);
    }

    // Normalizar textos para facilitar su comparación.
    function normalizar(valor) {
        return String(valor ?? '')
            .trim()
            .replace(/\s+/g, ' ')
            .toLowerCase();
    }

    // Validar duplicados y conflictos de simultaneidad.
    function validarConflictos(reservas, nuevaReserva) {

        const coincidentes = reservas.filter(reserva =>
            esActiva(reserva) &&
            reserva.fecha === nuevaReserva.fecha &&
            reserva.hora === nuevaReserva.hora
        );

        // Conservar la validación original de proveedores.
        const proveedorOcupado = coincidentes.some(reserva =>
            normalizar(reserva.proveedor) ===
            normalizar(nuevaReserva.proveedor)
        );

        if (proveedorOcupado) {
            return 'Ya existe una reserva activa con ese proveedor y horario.';
        }

        // Nueva validación: impedir citas simultáneas.
        const mascotaOcupada = coincidentes.some(reserva =>
            normalizar(reserva.mascota) ===
            normalizar(nuevaReserva.mascota)
        );

        if (mascotaOcupada) {
            return 'La mascota ya tiene una reserva activa en esa fecha y horario.';
        }

        return null;
    }

    // Exponer las reglas para su reutilización.
    globalThis.PetCareReglasReservas = Object.freeze({
        fechaLocal,
        validarFechaHora,
        esActiva,
        validarConflictos
    });

})();
