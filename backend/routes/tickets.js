
const express = require('express');
const pool = require('../config/db');
const verificarToken = require('../middlewares/authMiddleware');

const {
    obtenerTickets,
    crearTicket,
    cambiarEstadoTicket,
    consultarTicketPorId,
    asignarTecnico,
    consultarHistorialTicket
} = require('../controllers/ticketController');


const router = express.Router();


 // GET /api/tickets
 // Consultar todos los tickets mediante el controlador.
 router.get('/', verificarToken, obtenerTickets);

 // GET /api/tickets/:id
// Consultar los detalles de un ticket específico.
router.get('/:id', verificarToken, consultarTicketPorId);

// Consultar el historial de un ticket.
router.get('/:id/historial', verificarToken, consultarHistorialTicket);

 // POST /api/tickets
// Crear un ticket mediante el controlador.
router.post('/', verificarToken, crearTicket);

// PUT /api/tickets/:id/estado
// Actualizar el estado mediante el controlador.
router.put('/:id/estado', verificarToken, cambiarEstadoTicket);

router.put('/:id/asignar', verificarToken, asignarTecnico);

module.exports = router;
