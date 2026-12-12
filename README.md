## CP-03: Solicitar reserva sin mascota seleccionada

Rama: reingenieria/mascotas (creada desde v1.0.0)
Archivo modificado: js/mascotas.js
Responsable: Felipe
Pull request: #11

Problema: el botón Solicitar reserva enviaba la solicitud aunque no hubiera una mascota seleccionada, y el aviso decía "Solicitud enviada para tu mascota".

Cambio: el selector de mascota ahora empieza en "Selecciona una mascota". Mientras no se elija una, el botón no envía la solicitud y aparece un mensaje de error debajo del campo.

Pruebas:
- Sin mascotas registradas: se bloquea y muestra el error.
- Con mascotas pero sin elegir una: se bloquea y muestra el error.
- Eligiendo una mascota: la solicitud se envía normalmente.