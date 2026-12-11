
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Cargar el módulo original de disponibilidad.
const codigo = fs.readFileSync(
    path.join(__dirname, '../js/disponibilidad.js'),
    'utf8'
);

// Simular localStorage sin depender del navegador.
function crearEntorno(horarios = null) {
    const contexto = vm.createContext({
        console,
        localStorage: {
            getItem: (clave) => {
                return clave === 'petcare_horarios' && horarios
                    ? JSON.stringify(horarios)
                    : null;
            }
        }
    });

    return vm.runInContext(
        codigo + '\nDisponibilidad;',
        contexto
    );
}

const proveedor = 'Andrés Rojas';
const sabado = '2026-10-31';
const domingo = '2026-11-01';

// Prueba 1
test('Identificar correctamente el día de la semana', () => {
    const modulo = crearEntorno();

    assert.equal(modulo.obtenerDia(sabado), 'Sábado');
});

// Prueba 2
test('Convertir una hora a minutos', () => {
    const modulo = crearEntorno();

    assert.equal(modulo.convertirAMinutos('15:30'), 930);
});

// Prueba 3
test('Rechazar reservas en días sin atención', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, domingo, '09:00').disponible,
        false
    );
});

// Prueba 4
test('Permitir reservas dentro del horario de atención', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, sabado, '15:00').disponible,
        true
    );
});

// Prueba 5
test('Rechazar reservas antes de la apertura', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, sabado, '06:00').disponible,
        false
    );
});

// Prueba 6
test('Rechazar reservas después del cierre', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, sabado, '19:00').disponible,
        false
    );
});

// Prueba 7
test('Rechazar reservas exactamente a la hora de cierre', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, sabado, '18:00').disponible,
        false
    );
});

// Prueba 8
test('No aplicar los horarios de Andrés a otros proveedores', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva('Paola Méndez', domingo, '09:00').disponible,
        true
    );
});

// Prueba 9
test('Rechazar reservas con fechas inválidas', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, '2026-02-30', '09:00').disponible,
        false
    );
});

// Prueba 10
test('Rechazar reservas con horas inválidas', () => {
    const modulo = crearEntorno();

    assert.equal(
        modulo.validarReserva(proveedor, sabado, '25:00').disponible,
        false
    );
});

// Prueba 11
test('Respetar los horarios personalizados almacenados', () => {
    const moduloInicial = crearEntorno();

    const horarios = moduloInicial.cargarHorarios();

    const horarioSabado = horarios.find(
        horario => horario.dia === 'Sábado'
    );

    horarioSabado.activo = false;

    const modulo = crearEntorno(horarios);

    assert.equal(
        modulo.validarReserva(proveedor, sabado, '15:00').disponible,
        false
    );
});
