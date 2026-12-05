
const API_BASE = '/api';

// Función reutilizable para consultar los catálogos.
async function consultarCatalogo(token, endpoint, propiedad) {
  const respuesta = await fetch(`${API_BASE}/${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || `No se pudo consultar el catálogo de ${endpoint}.`
    );
  }

  return datos[propiedad];
}

// Obtener las categorías disponibles.
export async function obtenerCategorias(token) {
  return consultarCatalogo(token, 'categorias', 'categorias');
}

// Obtener las prioridades disponibles.
export async function obtenerPrioridades(token) {
  return consultarCatalogo(token, 'prioridades', 'prioridades');
}

// Obtener los estados disponibles.
export async function obtenerEstados(token) {
  return consultarCatalogo(token, 'estados', 'estados');
}
