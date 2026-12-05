
const {
    registrarUsuario,
    autenticarUsuario
} = require('../services/authService');

// Controlador para registrar usuarios.
async function registro(req, res) {
    try {
        const { nombre, apellido, email, contrasena } = req.body || {};

        // Validar los campos obligatorios.
        if (
            typeof nombre !== 'string' ||
            typeof apellido !== 'string' ||
            typeof email !== 'string' ||
            typeof contrasena !== 'string' ||
            !nombre.trim() ||
            !apellido.trim() ||
            !email.trim() ||
            !contrasena
        ) {
            return res.status(400).json({
                mensaje: 'Nombre, apellido, correo y contrasena son obligatorios.'
            });
        }

        if (contrasena.length < 8) {
            return res.status(400).json({
                mensaje: 'La contrasena debe tener al menos 8 caracteres.'
            });
        }

        const resultado = await registrarUsuario(req.body);

        return res.status(resultado.estado).json({
            mensaje: resultado.mensaje
        });

    } catch (error) {
        console.error('Error en registro:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al registrar el usuario.'
        });
    }
}

// Controlador para iniciar sesión.
async function login(req, res) {
    try {
        const { email, contrasena } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof contrasena !== 'string' ||
            !email.trim() ||
            !contrasena
        ) {
            return res.status(400).json({
                mensaje: 'El correo y la contrasena son obligatorios.'
            });
        }

        const resultado = await autenticarUsuario(email, contrasena);

        if (resultado.estado !== 200) {
            return res.status(resultado.estado).json({
                mensaje: resultado.mensaje
            });
        }

        return res.status(200).json({
            mensaje: resultado.mensaje,
            token: resultado.token,
            usuario: resultado.usuario
        });

    } catch (error) {
        console.error('Error en login:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesion.'
        });
    }
}

module.exports = {
    registro,
    login
};
