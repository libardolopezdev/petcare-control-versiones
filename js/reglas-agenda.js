/*
 * PetCare - Reglas de negocio de la agenda del proveedor.
 * Actividad 6 - Reingeniería de software.
 *
 * Separa de la interfaz las reglas que deciden cómo cambia
 * el estado de una cita y cómo se calculan los contadores.
 */
(function () {
    'use strict';

    // Acción del proveedor -> estado que debe tener la cita y estado nuevo.
    const TRANSICIONES = {
        aceptar: { desde: 'Pendiente', hacia: 'Confirmada' },
        rechazar: { desde: 'Pendiente', hacia: 'Cancelada' },
        atender: { desde: 'Confirmada', hacia: 'Completada' }
    };

    function esActiva(reserva) {
        return reserva.estado === 'Pendiente' || reserva.estado === 'Confirmada';
    }

    // Citas activas de un proveedor, ordenadas por fecha y hora.
    function citasDelProveedor(reservas, proveedor) {
        return reservas
            .filter(r => r.proveedor === proveedor && esActiva(r))
            .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    }

    // Devuelve el estado nuevo o un mensaje de error si la acción no aplica.
    function siguienteEstado(estadoActual, accion) {
        const regla = TRANSICIONES[accion];
        if (!regla) return { error: 'Acción no reconocida.' };
        if (estadoActual !== regla.desde) {
            return { error: 'La cita está ' + estadoActual.toLowerCase() + ' y no se puede ' + accion + '.' };
        }
        return { estado: regla.hacia };
    }

    // Aplica la acción sin modificar el arreglo original.
    function aplicarAccion(reservas, id, accion) {
        const actual = reservas.find(r => r.id === id);
        if (!actual) return { error: 'No se encontró la cita.' };
        const resultado = siguienteEstado(actual.estado, accion);
        if (resultado.error) return resultado;
        const reservasNuevas = reservas.map(r => {
            if (r.id !== id) return r;
            const cambio = { ...r, estado: resultado.estado };
            if (accion === 'rechazar') cambio.motivo = 'Rechazada por el proveedor';
            return cambio;
        });
        return { reservas: reservasNuevas, estado: resultado.estado };
    }

    // Contadores calculados con los datos guardados, no escritos a mano.
    function resumen(reservas, proveedor) {
        const propias = reservas.filter(r => r.proveedor === proveedor);
        return {
            activas: propias.filter(esActiva).length,
            porConfirmar: propias.filter(r => r.estado === 'Pendiente').length,
            atendidas: propias.filter(r => r.estado === 'Completada').length
        };
    }

    // Agrega las citas de demostración que falten, sin duplicarlas.
    function completarDemo(reservas, demo) {
        const ids = new Set(reservas.map(r => r.id));
        return reservas.concat(demo.filter(r => !ids.has(r.id)).map(r => ({ ...r })));
    }

    const api = Object.freeze({ esActiva, citasDelProveedor, siguienteEstado, aplicarAccion, resumen, completarDemo });

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    globalThis.PetCareReglasAgenda = api;
})();
