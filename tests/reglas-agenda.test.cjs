// Pruebas unitarias de las reglas de la agenda (Actividad 6).
// Ejecutar con: node tests/reglas-agenda.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const reglas = require('../js/reglas-agenda.js');

const P = 'Andrés Rojas';
const base = () => [
    { id: 'a3', mascota: 'Toby', servicio: 'Paseo', proveedor: P, fecha: '2026-10-31', hora: '10:00', estado: 'Pendiente' },
    { id: 'r1', mascota: 'Max', servicio: 'Paseo', proveedor: P, fecha: '2026-10-31', hora: '08:00', estado: 'Confirmada' },
    { id: 'r2', mascota: 'Max', servicio: 'Paseo', proveedor: P, fecha: '2026-10-24', hora: '08:00', estado: 'Completada' },
    { id: 'x1', mascota: 'Luna', servicio: 'Consulta', proveedor: 'Clínica Veterinaria Huellitas', fecha: '2026-10-31', hora: '09:00', estado: 'Pendiente' }
];

test('PA-01: aceptar una cita pendiente la deja confirmada', () => {
    const r = reglas.aplicarAccion(base(), 'a3', 'aceptar');
    assert.equal(r.estado, 'Confirmada');
    assert.equal(r.reservas.find(x => x.id === 'a3').estado, 'Confirmada');
});

test('PA-02: rechazar una cita pendiente la deja cancelada con motivo', () => {
    const r = reglas.aplicarAccion(base(), 'a3', 'rechazar');
    const cita = r.reservas.find(x => x.id === 'a3');
    assert.equal(cita.estado, 'Cancelada');
    assert.equal(cita.motivo, 'Rechazada por el proveedor');
});

test('PA-03: marcar como atendida una cita confirmada la deja completada', () => {
    const r = reglas.aplicarAccion(base(), 'r1', 'atender');
    assert.equal(r.estado, 'Completada');
});

test('PA-04: no se puede atender una cita que todavía está pendiente', () => {
    const r = reglas.aplicarAccion(base(), 'a3', 'atender');
    assert.ok(r.error);
});

test('PA-05: no se puede aceptar una cita que ya está completada', () => {
    const r = reglas.aplicarAccion(base(), 'r2', 'aceptar');
    assert.ok(r.error);
});

test('PA-06: una acción sobre una cita que no existe devuelve error', () => {
    assert.ok(reglas.aplicarAccion(base(), 'no-existe', 'aceptar').error);
});

test('PA-07: aplicar una acción no modifica el arreglo original', () => {
    const datos = base();
    reglas.aplicarAccion(datos, 'a3', 'aceptar');
    assert.equal(datos.find(x => x.id === 'a3').estado, 'Pendiente');
});

test('PA-08: el resumen se calcula con los datos del proveedor', () => {
    assert.deepEqual(reglas.resumen(base(), P), { activas: 2, porConfirmar: 1, atendidas: 1 });
});

test('PA-09: el contador por confirmar baja al aceptar (CP-05)', () => {
    const r = reglas.aplicarAccion(base(), 'a3', 'aceptar');
    assert.equal(reglas.resumen(r.reservas, P).porConfirmar, 0);
});

test('PA-10: la agenda solo muestra citas activas del proveedor, ordenadas', () => {
    const citas = reglas.citasDelProveedor(base(), P).map(c => c.id);
    assert.deepEqual(citas, ['r1', 'a3']);
});

test('PA-11: completar los datos de demostración no duplica citas', () => {
    const datos = reglas.completarDemo(base(), [{ id: 'a3' }, { id: 'a4', proveedor: P, estado: 'Pendiente' }]);
    assert.equal(datos.filter(x => x.id === 'a3').length, 1);
    assert.equal(datos.length, 5);
});
