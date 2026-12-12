
/* ==========================================
   CP-04 - Disponibilidad del proveedor
   ========================================== */

const Disponibilidad = (() => {

    const CLAVE_STORAGE = "petcare_horarios";

    const DIAS = [
        "Domingo",
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado"
    ];

    // Horarios predeterminados del proveedor.
    const HORARIOS_INICIALES = [
        { dia: "Lunes", inicio: "06:00", fin: "12:00", activo: true },
        { dia: "Martes", inicio: "06:00", fin: "12:00", activo: true },
        { dia: "Miércoles", inicio: "06:00", fin: "12:00", activo: true },
        { dia: "Jueves", inicio: "06:00", fin: "12:00", activo: true },
        { dia: "Viernes", inicio: "06:00", fin: "12:00", activo: true },
        { dia: "Sábado", inicio: "07:00", fin: "18:00", activo: true },
        { dia: "Domingo", inicio: "08:00", fin: "12:00", activo: false }
    ];

    // Recuperar los horarios almacenados.
    function cargarHorarios() {
        try {
            const datos = JSON.parse(
                localStorage.getItem(CLAVE_STORAGE)
            );

            if (Array.isArray(datos) && datos.length === 7) {
                return datos;
            }
        } catch (error) {
            console.warn("No se pudieron recuperar los horarios.", error);
        }

        return HORARIOS_INICIALES.map(horario => ({ ...horario }));
    }

    // Obtener el día de la semana a partir de una fecha.
    function obtenerDia(fecha) {
        if (typeof fecha !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            return null;
        }

        const [anio, mes, dia] = fecha.split("-").map(Number);
        const fechaLocal = new Date(anio, mes - 1, dia);

        if (fechaLocal.getFullYear() !== anio ||
            fechaLocal.getMonth() !== mes - 1 ||
            fechaLocal.getDate() !== dia) {
            return null;
        }

        return DIAS[fechaLocal.getDay()];
    }

    // Convertir una hora de formato HH:mm a minutos.
    function convertirAMinutos(hora) {
        if (typeof hora !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
            return null;
        }

        const [horas, minutos] = hora.split(":").map(Number);

        return horas * 60 + minutos;
    }

    // Validar la disponibilidad para una reserva.
    function validarReserva(proveedor, fecha, hora) {

        // La configuración actual pertenece a Andrés Rojas.
        // Los demás proveedores conservan su lógica existente.
        if (proveedor !== "Andrés Rojas") {
            return { disponible: true, mensaje: "" };
        }

        const dia = obtenerDia(fecha);

        const horario = cargarHorarios().find(
            item => item.dia === dia
        );

        if (!horario || !horario.activo) {
            return {
                disponible: false,
                mensaje: "El proveedor no tiene atención este día."
            };
        }

        const minutos = convertirAMinutos(hora);
        const inicio = convertirAMinutos(horario.inicio);
        const fin = convertirAMinutos(horario.fin);

        if (minutos === null || inicio === null || fin === null ||
            minutos < inicio || minutos >= fin) {
            return {
                disponible: false,
                mensaje: "El horario seleccionado está fuera del horario de atención."
            };
        }

        return {
            disponible: true,
            mensaje: ""
        };
    }

    // Funciones disponibles para los demás componentes.
    return {
        cargarHorarios,
        obtenerDia,
        convertirAMinutos,
        validarReserva
    };

})();
