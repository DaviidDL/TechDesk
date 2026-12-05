
const API_TICKETS = '/api/tickets';

// Consultar todos los tickets.
export async function obtenerTickets(token) {
  const respuesta = await fetch(API_TICKETS, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || 'No se pudieron consultar los tickets.'
    );
  }

  return datos.tickets;
}

// Crear un nuevo ticket.
export async function registrarTicket(token, ticket) {
  const respuesta = await fetch(API_TICKETS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(ticket)
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || 'No fue posible crear el ticket.'
    );
  }

  return datos;
}

// Actualizar el estado de un ticket.
export async function actualizarEstadoTicket(token, idTicket, idEstado) {
  const respuesta = await fetch(
    `${API_TICKETS}/${idTicket}/estado`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        id_estado: idEstado
      })
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || 'No fue posible actualizar el estado.'
    );
  }

  return datos;
}

// Consultar un ticket individual.
export async function obtenerTicketPorId(token, idTicket) {
  const respuesta = await fetch(
    `${API_TICKETS}/${idTicket}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || 'No fue posible consultar el ticket.'
    );
  }

  return datos.ticket;
}

// Consultar el historial de movimientos de un ticket.
export async function obtenerHistorialTicket(token, idTicket) {
  const respuesta = await fetch(
    `/api/tickets/${idTicket}/historial`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || 'No fue posible consultar el historial del ticket.'
    );
  }

  return datos.historial;
}
