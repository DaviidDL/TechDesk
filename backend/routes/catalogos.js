const express = require('express');
const verificarToken = require('../middlewares/authMiddleware');

const {
    consultarCategorias,
    consultarPrioridades,
    consultarEstados
} = require('../controllers/catalogoController');

const router = express.Router();

// GET /api/categorias
// Consultar las categorías disponibles.
router.get('/categorias', verificarToken, consultarCategorias);

// GET /api/prioridades
// Consultar los niveles de prioridad.
router.get('/prioridades', verificarToken, consultarPrioridades);

// GET /api/estados
// Consultar los estados de los tickets.
router.get('/estados', verificarToken, consultarEstados);

module.exports = router;
