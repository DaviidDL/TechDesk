
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// Registrar un usuario en MySQL.
async function registrarUsuario(datos) {
    const { nombre, apellido, email, contrasena, telefono } = datos;

    const correo = email.trim().toLowerCase();

    // Comprobar si el correo ya está registrado.
    const [usuariosExistentes] = await pool.execute(
        'SELECT id_usuario FROM usuarios WHERE email = ?',
        [correo]
    );

    if (usuariosExistentes.length > 0) {
        return {
            estado: 409,
            mensaje: 'El correo electronico ya se encuentra registrado.'
        };
    }

    // Proteger la contraseña antes de almacenarla.
    const passwordHash = await bcrypt.hash(contrasena, 10);

    // El rol 1 corresponde a Usuario.
    try {
        await pool.execute(
            `INSERT INTO usuarios
            (id_rol, nombre, apellido, email, password_hash, telefono)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                1,
                nombre.trim(),
                apellido.trim(),
                correo,
                passwordHash,
                typeof telefono === 'string' && telefono.trim()
                    ? telefono.trim()
                    : null
            ]
        );
    } catch (error) {
        // Proteger también frente a registros simultáneos.
        if (error.code === 'ER_DUP_ENTRY') {
            return {
                estado: 409,
                mensaje: 'El correo electronico ya se encuentra registrado.'
            };
        }

        throw error;
    }

    return {
        estado: 201,
        mensaje: 'Registro satisfactorio.'
    };
}

// Comprobar las credenciales de un usuario.
async function autenticarUsuario(email, contrasena) {
    const correo = email.trim().toLowerCase();

    const [usuarios] = await pool.execute(
        `SELECT id_usuario, nombre, apellido, email,
                password_hash, id_rol, activo
         FROM usuarios
         WHERE email = ?`,
        [correo]
    );

    if (usuarios.length === 0) {
        return {
            estado: 401,
            mensaje: 'Error en la autenticacion.'
        };
    }

    const usuario = usuarios[0];

    if (usuario.activo !== 1) {
        return {
            estado: 403,
            mensaje: 'La cuenta se encuentra inactiva.'
        };
    }

    const contrasenaValida = await bcrypt.compare(
        contrasena,
        usuario.password_hash
    );

    if (!contrasenaValida) {
        return {
            estado: 401,
            mensaje: 'Error en la autenticacion.'
        };
    }

    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET no está configurado.');
    }

    const token = jwt.sign(
        {
            id_usuario: usuario.id_usuario,
            id_rol: usuario.id_rol
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '2h',
            algorithm: 'HS256'
        }
    );

    return {
        estado: 200,
        mensaje: 'Autenticacion satisfactoria.',
        token,
        usuario: {
            id_usuario: usuario.id_usuario,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            email: usuario.email,
            id_rol: usuario.id_rol
        }
    };
}

module.exports = {
    registrarUsuario,
    autenticarUsuario
};
