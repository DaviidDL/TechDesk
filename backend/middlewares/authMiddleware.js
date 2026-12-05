
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function verificarToken(req, res, next) {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Se requiere iniciar sesion.'
        });
    }

    const token = autorizacion.slice(7).trim();

    if (!token) {
        return res.status(401).json({
            mensaje: 'Token de autenticacion no proporcionado.'
        });
    }

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET no esta configurado.');

        return res.status(500).json({
            mensaje: 'Error de configuracion del servidor.'
        });
    }

    let datos;

    try {
        datos = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token invalido o expirado.'
        });
    }

    if (
        !Number.isInteger(datos.id_usuario) ||
        !Number.isInteger(datos.id_rol)
    ) {
        return res.status(401).json({
            mensaje: 'Token de autenticacion invalido.'
        });
    }

    try {
        const [usuarios] = await pool.execute(
            `SELECT id_usuario, id_rol, activo
             FROM usuarios
             WHERE id_usuario = ?`,
            [datos.id_usuario]
        );

        if (usuarios.length === 0 || !usuarios[0].activo) {
            return res.status(401).json({
                mensaje: 'El usuario no existe o esta desactivado.'
            });
        }

        // Utilizar el rol actual almacenado en MySQL.
        req.usuario = {
            id_usuario: usuarios[0].id_usuario,
            id_rol: usuarios[0].id_rol
        };

        next();
    } catch (error) {
        console.error('Error al verificar usuario:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al verificar la autenticacion.'
        });
    }
}

module.exports = verificarToken;
