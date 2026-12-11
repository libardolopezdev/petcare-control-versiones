
/*
 * PetCare - Pruebas unitarias de reservas.
 * Actividad 6 - Reingeniería de software.
 *
 * Objetivo:
 * Verificar las reglas de fechas, duplicados
 * y simultaneidad antes de su integración.
 */

const test = require('node:test');
const assert = require('node:assert/strict');

require('../js/reglas-reservas.js');

const reglas = globalThis.PetCareReglasReservas;

// Fecha de referencia controlada para las pruebas.
const ahora = new Date(2026, 11, 4, 10, 0, 0);

// Reserva de referencia.
const reservaBase = {
    id: 'prueba-01',
    mascota: 'Luna',
    proveedor: 'Andrés Rojas',
    fecha: '2026-12-05',
    hora: '16:00',
    estado: 'Pendiente'
};

// PU-01: Formato de fecha local.
test('PU-01: Obtener fecha local correctamente', () => {
    assert.equal(
        reglas.fechaLocal(ahora),
        '2026-12-04'
    );
});

// PU-02: Rechazar fechas inexistentes.
test('PU-02: Rechazar una fecha inexistente', () => {
    assert.ok(
        reglas.validarFechaHora(
            '2026-12-32', '16:00', ahora
        )
    );
});

// PU-03: Rechazar fechas pasadas.
test('PU-03: Impedir reservas en fechas pasadas', () => {
    assert.equal(
        reglas.validarFechaHora(
            '2026-12-03', '16:00', ahora
        ),
        'No se permiten reservas en fechas pasadas.'
    );
});

// PU-04: Rechazar horarios vencidos.
test('PU-04: Impedir reservas en horarios pasados', () => {
    assert.equal(
        reglas.validarFechaHora(
            '2026-12-04', '08:00', ahora
        ),
        'No se permiten reservas en horarios pasados.'
    );
});

// PU-05: Aceptar fechas futuras.
test('PU-05: Permitir una fecha y hora futura', () => {
    assert.equal(
        reglas.validarFechaHora(
            '2026-12-05', '16:00', ahora
        ),
        null
    );
});

// PU-06: Impedir duplicados del proveedor.
test('PU-06: Rechazar reservas duplicadas', () => {
    const nuevaReserva = {
        ...reservaBase,
        mascota: 'Max'
    };

    assert.equal(
        reglas.validarConflictos(
            [reservaBase], nuevaReserva
        ),
        'Ya existe una reserva activa con ese proveedor y horario.'
    );
});

// PU-07: Impedir simultaneidad de mascotas.
test('PU-07: Rechazar reservas simultáneas de una mascota', () => {
    const nuevaReserva = {
        ...reservaBase,
        proveedor: 'Clínica Veterinaria Huellitas'
    };

    assert.equal(
        reglas.validarConflictos(
            [reservaBase], nuevaReserva
        ),
        'La mascota ya tiene una reserva activa en esa fecha y horario.'
    );
});

// PU-08: Permitir horarios diferentes.
test('PU-08: Permitir una reserva en otro horario', () => {
    const nuevaReserva = {
        ...reservaBase,
        hora: '09:00'
    };

    assert.equal(
        reglas.validarConflictos(
            [reservaBase], nuevaReserva
        ),
        null
    );
});

// PU-09: Excluir reservas canceladas y completadas.
test('PU-09: No bloquear reservas por estados inactivos', () => {
    for (const estado of ['Cancelada', 'Completada']) {
        const anterior = {
            ...reservaBase,
            estado
        };

        assert.equal(
            reglas.validarConflictos(
                [anterior], reservaBase
            ),
            null
        );
    }
});

// PU-10: Permitir reservas en fechas diferentes.
test('PU-10: Permitir reservas en días diferentes', () => {
    const nuevaReserva = {
        ...reservaBase,
        fecha: '2026-12-06'
    };

    assert.equal(
        reglas.validarConflictos(
            [reservaBase], nuevaReserva
        ),
        null
    );
});

// PU-11: Permitir mascotas y proveedores diferentes.
test('PU-11: Permitir reservas sin conflicto', () => {
    const nuevaReserva = {
        ...reservaBase,
        mascota: 'Max',
        proveedor: 'Clínica Veterinaria Huellitas'
    };

    assert.equal(
        reglas.validarConflictos(
            [reservaBase], nuevaReserva
        ),
        null
    );
});
