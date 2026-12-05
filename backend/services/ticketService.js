
const pool = require('../config/db');
const { registrarHistorial } = require('./historialService');

 // Consultar los tickets según el usuario autenticado y su rol.
const obtenerTodosLosTickets = async (id_usuario, id_rol) => {
    // Los usuarios comunes solo pueden consultar sus propias solicitudes.
    // Los técnicos y administradores pueden consultar todos los tickets.
    const puedeVerTodos = [2, 3].includes(Number(id_rol));

    const consulta = `
        SELECT
            t.id_ticket,
            t.titulo,
            t.descripcion,
            t.fecha_creacion,
            t.fecha_actualizacion,
            t.fecha_cierre,
            t.id_usuario,
            u.nombre AS nombre_usuario,
            u.apellido AS apellido_usuario,
            t.id_tecnico,
            t.id_categoria,
            c.nombre AS categoria,
            t.id_prioridad,
            p.nombre AS prioridad,
            t.id_estado,
            e.nombre AS estado
        FROM tickets t
        INNER JOIN usuarios u
            ON t.id_usuario = u.id_usuario
        INNER JOIN categorias c
            ON t.id_categoria = c.id_categoria
        INNER JOIN prioridades p
            ON t.id_prioridad = p.id_prioridad
        INNER JOIN estados e
            ON t.id_estado = e.id_estado
        WHERE (? = 1 OR t.id_usuario = ?)
        ORDER BY t.fecha_creacion DESC
    `;

    const [tickets] = await pool.execute(consulta, [
        puedeVerTodos ? 1 : 0,
        id_usuario
    ]);

    return tickets;
};

 // Crear un ticket asociado al usuario autenticado.
const crearNuevoTicket = async ({
    id_usuario,
    id_categoria,
    id_prioridad,
    titulo,
    descripcion
}) => {
    // Comprobar que la categoría exista.
    const [categorias] = await pool.execute(
        'SELECT id_categoria FROM categorias WHERE id_categoria = ?',
        [id_categoria]
    );

    if (categorias.length === 0) {
        return {
            error: 'La categoría seleccionada no existe.',
            status: 400
        };
    }

    // Comprobar que la prioridad exista.
    const [prioridades] = await pool.execute(
        'SELECT id_prioridad FROM prioridades WHERE id_prioridad = ?',
        [id_prioridad]
    );

    if (prioridades.length === 0) {
        return {
            error: 'La prioridad seleccionada no existe.',
            status: 400
        };
    }

    const [resultado] = await pool.execute(
        `INSERT INTO tickets (
            id_usuario,
            id_tecnico,
            id_categoria,
            id_prioridad,
            id_estado,
            titulo,
            descripcion
        )
        VALUES (?, NULL, ?, ?, 1, ?, ?)`,
        [
            id_usuario,
            id_categoria,
            id_prioridad,
            titulo.trim(),
            descripcion.trim()
        ]
    );

    return {
        id_ticket: resultado.insertId
    };
};

const actualizarEstadoTicket = async (
    id_ticket,
    id_estado,
    id_usuario,
    id_rol
) => {

    // Obtener una conexión exclusiva para la transacción.
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        // Comprobar que el ticket exista y consultar su estado actual.
        const [tickets] = await conexion.execute(
        `SELECT id_ticket, id_estado, id_tecnico
        FROM tickets
        WHERE id_ticket = ?
        FOR UPDATE`,
        [id_ticket]
        );

        if (tickets.length === 0) {
            await conexion.rollback();

            return {
                error: 'El ticket no existe.',
                status: 404
            };
        }

        // Verificar que el técnico tenga asignado este ticket.
        // Los administradores pueden gestionar cualquier ticket.
        if (
            Number(id_rol) === 2 &&
            Number(tickets[0].id_tecnico) !== Number(id_usuario)
        ) {
            await conexion.rollback();

            return {
                error: 'No tienes permiso para cambiar el estado de un ticket que no tienes asignado.',
                status: 403
            };
        }

        const estadoAnterior = tickets[0].id_estado;

        const nombresEstados = {
            1: 'Abierto',
            2: 'En proceso',
            3: 'Cerrado'
        };

        // Evitar registrar cambios cuando el estado ya es el solicitado.
        if (estadoAnterior === id_estado) {
            await conexion.rollback();

            return {
                error: 'El ticket ya se encuentra en el estado seleccionado.',
                status: 409
            };
        }

        // Actualizar el estado y las fechas correspondientes.
        await conexion.execute(
            `UPDATE tickets
             SET id_estado = ?,
                 fecha_actualizacion = NOW(),
                 fecha_cierre = IF(? = 3, NOW(), NULL)
             WHERE id_ticket = ?`,
            [id_estado, id_estado, id_ticket]
        );

        // Guardar la acción en el historial del ticket.
        await registrarHistorial(
            id_ticket,
            id_usuario,
            'CAMBIO_ESTADO',
            `Estado actualizado de ${nombresEstados[estadoAnterior]} a ${nombresEstados[id_estado]}.`,
            conexion
        );

        // Confirmar ambas operaciones.
        await conexion.commit();

        return {
            id_ticket,
            nuevo_estado: nombresEstados[id_estado]
        };

    } catch (error) {
        // Si ocurre un error, cancelar la transacción.
        await conexion.rollback();
        throw error;

    } finally {
        // Devolver la conexión al pool de MySQL.
        conexion.release();
    }
};

const obtenerTicketPorId = async (id_ticket) => {
    const [tickets] = await pool.execute(`
        SELECT
            t.id_ticket,
            t.titulo,
            t.descripcion,
            t.fecha_creacion,
            t.fecha_actualizacion,
            t.fecha_cierre,
            t.id_usuario,
            u.nombre AS nombre_usuario,
            u.apellido AS apellido_usuario,
            t.id_tecnico,
            t.id_categoria,
            c.nombre AS categoria,
            t.id_prioridad,
            p.nombre AS prioridad,
            t.id_estado,
            e.nombre AS estado
        FROM tickets t
        INNER JOIN usuarios u
            ON t.id_usuario = u.id_usuario
        INNER JOIN categorias c
            ON t.id_categoria = c.id_categoria
        INNER JOIN prioridades p
            ON t.id_prioridad = p.id_prioridad
        INNER JOIN estados e
            ON t.id_estado = e.id_estado
        WHERE t.id_ticket = ?
        LIMIT 1
    `, [id_ticket]);

    return tickets[0] || null;
};

 // Asignar un ticket a un técnico de soporte.

const asignarTecnicoTicket = async (
    id_ticket,
    id_tecnico,
    id_usuario
) => {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        // Comprobar que el ticket exista y bloquearlo.
        const [tickets] = await conexion.execute(
            `SELECT id_ticket, id_tecnico
             FROM tickets
             WHERE id_ticket = ?
             FOR UPDATE`,
            [id_ticket]
        );

        if (tickets.length === 0) {
            await conexion.rollback();

            return {
                error: 'El ticket no existe.',
                status: 404
            };
        }

        // Comprobar que el usuario sea un técnico activo.
        const [tecnicos] = await conexion.execute(
            `SELECT id_usuario, nombre, apellido
             FROM usuarios
             WHERE id_usuario = ?
               AND id_rol = 2
               AND activo = 1`,
            [id_tecnico]
        );

        if (tecnicos.length === 0) {
            await conexion.rollback();

            return {
                error: 'El técnico no existe o no está activo.',
                status: 400
            };
        }

        const tecnico = tecnicos[0];
        const tecnicoAnterior = tickets[0].id_tecnico;

        // Evitar asignaciones repetidas al mismo técnico.
        if (tecnicoAnterior === id_tecnico) {
            await conexion.rollback();

            return {
                error: 'El ticket ya está asignado a este técnico.',
                status: 409
            };
        }

        // Actualizar el técnico y la fecha correspondiente.
        await conexion.execute(
            `UPDATE tickets
             SET id_tecnico = ?,
                 fecha_actualizacion = NOW()
             WHERE id_ticket = ?`,
            [id_tecnico, id_ticket]
        );

        // Registrar la asignación en el historial.
        await registrarHistorial(
            id_ticket,
            id_usuario,
            'ASIGNACION_TECNICO',
            tecnicoAnterior === null
                ? `Ticket asignado al técnico ${tecnico.nombre} ${tecnico.apellido} (ID ${id_tecnico}).`
                : `Técnico anterior ID ${tecnicoAnterior}; nuevo técnico ${tecnico.nombre} ${tecnico.apellido} (ID ${id_tecnico}).`,
            conexion
        );

        await conexion.commit();

        return {
            id_ticket,
            id_tecnico,
            nombre_tecnico: `${tecnico.nombre} ${tecnico.apellido}`
        };

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
};


module.exports = {
    obtenerTodosLosTickets,
    crearNuevoTicket,
    actualizarEstadoTicket,
    obtenerTicketPorId,
    asignarTecnicoTicket
};
