
const express = require('express');

const {
    registro,
    login
} = require('../controllers/authController');

const router = express.Router();

// Registrar un nuevo usuario.
router.post('/registro', registro);

// Iniciar sesión y obtener el token JWT.
router.post('/login', login);

module.exports = router;
