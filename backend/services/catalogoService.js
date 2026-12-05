const pool = require('../config/db');

// Obtener las categorías de soporte técnico.
const obtenerCategorias = async () => {
    const [categorias] = await pool.execute(`
        SELECT id_categoria, nombre, descripcion
        FROM categorias
        ORDER BY id_categoria ASC
    `);

    return categorias;
};

// Obtener los niveles de prioridad.
const obtenerPrioridades = async () => {
    const [prioridades] = await pool.execute(`
        SELECT id_prioridad, nombre, descripcion
        FROM prioridades
        ORDER BY id_prioridad ASC
    `);

    return prioridades;
};

// Obtener los estados de los tickets.
const obtenerEstados = async () => {
    const [estados] = await pool.execute(`
        SELECT id_estado, nombre, descripcion
        FROM estados
        ORDER BY id_estado ASC
    `);

    return estados;
};

module.exports = {
    obtenerCategorias,
    obtenerPrioridades,
    obtenerEstados
};
