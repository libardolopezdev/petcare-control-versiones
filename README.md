## CP-03: Solicitar reserva exige una mascota seleccionada

| Campo | Detalle |
|---|---|
| Rama | `fix/cp-03-solicitar-sin-mascota` (creada desde `v1.0.0`) |
| Archivo modificado | `js/mascotas.js` |
| Responsable | Felipe |
| Pull Request | #(número) |

**Problema:** el botón *Solicitar reserva* permitía enviar la solicitud sin una
mascota seleccionada y el aviso decía "Solicitud enviada para tu mascota".

**Cambio:** el selector de mascota inicia en "Selecciona una mascota". Mientras
no se elija una, el botón no envía la solicitud y se muestra un mensaje de error
debajo del campo.

**Prueba:**

| Caso | Acción | Resultado esperado |
|---|---|---|
| A | Sin mascotas registradas, elegir horario y pulsar *Solicitar reserva* | Error "Aún no tienes mascotas...", no se envía |
| B | Con mascotas, sin elegir una, pulsar *Solicitar reserva* | Error "Selecciona la mascota...", no se envía |
| C | Elegir una mascota y pulsar *Solicitar reserva* | Aviso "Solicitud enviada para ..." |