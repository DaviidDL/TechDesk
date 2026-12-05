
const pool = require('../config/db');

// Registrar una acción realizada sobre un ticket.
// Permite utilizar una conexión de transacción cuando sea necesario.
const registrarHistorial = async (
    id_ticket,
    id_usuario,
    accion,
    observacion = null,
    conexion = pool
) => {
    const [resultado] = await conexion.execute(
        `INSERT INTO historial_tickets
         (id_ticket, id_usuario, accion, observacion)
         VALUES (?, ?, ?, ?)`,
        [
            id_ticket,
            id_usuario,
            accion,
            observacion
        ]
    );

    return {
        id_historial: resultado.insertId
    };
};

// Consultar las acciones registradas para un ticket.
const obtenerHistorialTicket = async (id_ticket) => {
    const [historial] = await pool.execute(
        `SELECT
            h.id_historial,
            h.id_ticket,
            h.id_usuario,
            u.nombre AS nombre_usuario,
            u.apellido AS apellido_usuario,
            h.accion,
            h.observacion,
            h.fecha_registro
         FROM historial_tickets h
         INNER JOIN usuarios u
             ON h.id_usuario = u.id_usuario
         WHERE h.id_ticket = ?
         ORDER BY h.fecha_registro DESC, h.id_historial DESC`,
        [id_ticket]
    );

    return historial;
};

module.exports = {
    registrarHistorial,
    obtenerHistorialTicket
};
