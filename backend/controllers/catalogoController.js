const {
    obtenerCategorias,
    obtenerPrioridades,
    obtenerEstados
} = require('../services/catalogoService');

// GET /api/categorias
const consultarCategorias = async (req, res) => {
    try {
        const categorias = await obtenerCategorias();

        return res.status(200).json({
            mensaje: 'Categorias consultadas correctamente.',
            total: categorias.length,
            categorias
        });
    } catch (error) {
        console.error('Error al consultar categorias:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar las categorias.'
        });
    }
};

// GET /api/prioridades
const consultarPrioridades = async (req, res) => {
    try {
        const prioridades = await obtenerPrioridades();

        return res.status(200).json({
            mensaje: 'Prioridades consultadas correctamente.',
            total: prioridades.length,
            prioridades
        });
    } catch (error) {
        console.error('Error al consultar prioridades:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar las prioridades.'
        });
    }
};

// GET /api/estados
const consultarEstados = async (req, res) => {
    try {
        const estados = await obtenerEstados();

        return res.status(200).json({
            mensaje: 'Estados consultados correctamente.',
            total: estados.length,
            estados
        });
    } catch (error) {
        console.error('Error al consultar estados:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al consultar los estados.'
        });
    }
};

module.exports = {
    consultarCategorias,
    consultarPrioridades,
    consultarEstados
};
