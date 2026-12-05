const {
    obtenerTodosLosTickets,
    crearNuevoTicket,
    actualizarEstadoTicket,
    obtenerTicketPorId,
    asignarTecnicoTicket
} = require('../services/ticketService');

const {
    obtenerHistorialTicket
} = require('../services/historialService');

// GET /api/tickets
// Controlador encargado de consultar los tickets.
const obtenerTickets = async (req, res) => {
    try {
        // Solicitar los datos al servicio.
        // Consultar los tickets según el usuario autenticado y su rol.
        const tickets = await obtenerTodosLosTickets(
            req.usuario.id_usuario,
            req.usuario.id_rol
        );

        return res.status(200).json({
            mensaje: 'Tickets consultados correctamente.',
            total: tickets.length,
            tickets: tickets
        });

    } catch (error) {
        console.error('Error al consultar tickets:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar los tickets.'
        });
    }
};


 // POST /api/tickets
// Crear un ticket desde el frontend o Postman.
const crearTicket = async (req, res) => {
    try {
        // El usuario se obtiene del token JWT.
        const id_usuario = req.usuario.id_usuario;

        const {
            id_categoria,
            id_prioridad,
            titulo,
            descripcion
        } = req.body || {};

        // Validar los datos obligatorios.
        if (
            !Number.isInteger(id_usuario) ||
            id_usuario <= 0 ||
            !Number.isInteger(id_categoria) ||
            id_categoria <= 0 ||
            !Number.isInteger(id_prioridad) ||
            id_prioridad <= 0 ||
            typeof titulo !== 'string' ||
            typeof descripcion !== 'string' ||
            !titulo.trim() ||
            !descripcion.trim()
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar un usuario, categoria, prioridad, titulo y descripcion validos.'
            });
        }

        if (titulo.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El titulo no puede superar los 100 caracteres.'
            });
        }

        // Solicitar la creación al servicio.
        const resultado = await crearNuevoTicket({
            id_usuario,
            id_categoria,
            id_prioridad,
            titulo,
            descripcion
        });

        // El servicio puede devolver un error de validación.
        if (resultado.error) {
            return res.status(resultado.status).json({
                mensaje: resultado.error
            });
        }

        return res.status(201).json({
            mensaje: 'Ticket creado correctamente.',
            id_ticket: resultado.id_ticket
        });

    } catch (error) {
        console.error('Error al crear ticket:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al crear el ticket.'
        });
    }
};

 // PUT /api/tickets/:id/estado
// Actualizar el estado de un ticket.
const cambiarEstadoTicket = async (req, res) => {
    try {
        // Solo los técnicos y administradores pueden actualizar estados.
        if (![2, 3].includes(req.usuario.id_rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para actualizar el estado de los tickets.'
            });
        }

        const id_ticket = Number(req.params.id);
        const { id_estado } = req.body || {};

        // Validar el identificador del ticket.
        if (!Number.isInteger(id_ticket) || id_ticket <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del ticket no es valido.'
            });
        }

        // Validar el estado solicitado.
        if (!Number.isInteger(id_estado) || ![1, 2, 3].includes(id_estado)) {
            return res.status(400).json({
                mensaje: 'El estado debe ser 1 (Abierto), 2 (En proceso) o 3 (Cerrado).'
            });
        }

        // Ejecutar la actualización mediante el servicio.
        const resultado = await actualizarEstadoTicket(
        id_ticket,
        id_estado,
        req.usuario.id_usuario,
        req.usuario.id_rol
        );



        if (resultado.error) {
            return res.status(resultado.status).json({
                mensaje: resultado.error
            });
        }

        return res.status(200).json({
            mensaje: 'Estado del ticket actualizado correctamente.',
            id_ticket: resultado.id_ticket,
            nuevo_estado: resultado.nuevo_estado
        });

    } catch (error) {
        console.error('Error al actualizar ticket:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el ticket.'
        });
    }
};

 // GET /api/tickets/:id
// Consultar la información de un ticket específico.
const consultarTicketPorId = async (req, res) => {
    try {
        const id_ticket = Number(req.params.id);

        // Validar el identificador recibido.
        if (!Number.isSafeInteger(id_ticket) || id_ticket <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del ticket no es válido.'
            });
        }

        // Consultar el ticket mediante el servicio.
        const ticket = await obtenerTicketPorId(id_ticket);

        // Comprobar si existe.
        if (!ticket) {
            return res.status(404).json({
                mensaje: 'El ticket solicitado no existe.'
            });
        }

        // Obtener la identidad y el rol del usuario autenticado.
        const idUsuario = Number(req.usuario.id_usuario);
        const idRol = Number(req.usuario.id_rol);

        // Los usuarios comunes solo pueden consultar sus propios tickets.
        const puedeVerTodos = [2, 3].includes(idRol);
        const esPropietario = Number(ticket.id_usuario) === idUsuario;

        if (!puedeVerTodos && !esPropietario) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para consultar este ticket.'
            });
        }

        return res.status(200).json({
            mensaje: 'Ticket consultado correctamente.',
            ticket
        });

    } catch (error) {
        console.error('Error al consultar ticket por ID:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar el ticket.'
        });
    }
};

// Asignar un técnico a un ticket (solo administradores).
const asignarTecnico = async (req, res) => {
    try {
        // Verificar que el usuario tenga rol Administrador.
        if (Number(req.usuario?.id_rol) !== 3) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para asignar técnicos.'
            });
        }

        const id_ticket = Number(req.params.id);
        const id_tecnico = Number(req.body?.id_tecnico);

        // Validar los identificadores recibidos.
        if (
            !Number.isSafeInteger(id_ticket) ||
            id_ticket <= 0 ||
            !Number.isSafeInteger(id_tecnico) ||
            id_tecnico <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar identificadores válidos.'
            });
        }

        const resultado = await asignarTecnicoTicket(
        id_ticket,
        id_tecnico,
        req.usuario.id_usuario
);


        if (resultado.error) {
            return res.status(resultado.status).json({
                mensaje: resultado.error
            });
        }

        return res.status(200).json({
            mensaje: 'Técnico asignado correctamente.',
            ticket: resultado
        });

    } catch (error) {
        console.error('Error al asignar técnico:', error);

        return res.status(500).json({
            mensaje: 'Error interno al asignar el técnico.'
        });
    }
};


// GET /api/tickets/:id/historial
// Consultar los movimientos registrados para un ticket.
const consultarHistorialTicket = async (req, res) => {
    try {
        const id_ticket = Number(req.params.id);

        // Validar el identificador recibido.
        if (!Number.isSafeInteger(id_ticket) || id_ticket <= 0) {
            return res.status(400).json({
                mensaje: 'El identificador del ticket no es válido.'
            });
        }

        // Comprobar que el ticket exista.
        const ticket = await obtenerTicketPorId(id_ticket);

        if (!ticket) {
            return res.status(404).json({
                mensaje: 'El ticket no existe.'
            });
        }

        // Verificar los permisos para consultar el historial.
        const rolUsuario = Number(req.usuario.id_rol);
        const usuarioAutenticado = Number(req.usuario.id_usuario);

        // Los administradores y técnicos pueden consultar todos los historiales.
        // Los usuarios comunes solo pueden consultar sus propios tickets.
        if (
        rolUsuario !== 2 &&
        rolUsuario !== 3 &&
        Number(ticket.id_usuario) !== usuarioAutenticado
        ) {
        return res.status(403).json({
        mensaje: 'No tienes permisos para consultar el historial de este ticket.'
    });
}

        // Consultar el historial almacenado en MySQL.
        const historial = await obtenerHistorialTicket(id_ticket);

        return res.status(200).json({
            mensaje: 'Historial consultado correctamente.',
            id_ticket,
            total: historial.length,
            historial
        });

    } catch (error) {
        console.error('Error al consultar historial:', error);

        return res.status(500).json({
            mensaje: 'Error interno al consultar el historial.'
        });
    }
};

module.exports = {
    obtenerTickets,
    crearTicket,
    cambiarEstadoTicket,
    consultarTicketPorId,
    asignarTecnico,
    consultarHistorialTicket
};
