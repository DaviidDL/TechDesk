import { useState } from 'react';
import '../App.css';

// Muestra la tabla de tickets y permite buscar y filtrar solicitudes.
function TicketList({

  tickets,
  busqueda,
  setBusqueda,
  filtroEstado,
  setFiltroEstado,
  cambiarEstado,
  puedeCambiarEstado,
  usuarioActual,
  abrirHistorial,
  estadosDisponibles,
}) {

  // Guarda temporalmente los estados seleccionados.
  const [estadosSeleccionados, setEstadosSeleccionados] = useState({});

  // Actualiza la selección de un ticket sin modificar MySQL.
  function seleccionarEstado(idTicket, idEstado) {
    setEstadosSeleccionados((anteriores) => ({
      ...anteriores,
      [idTicket]: idEstado
    }));
  }

  return (
    <section className="tickets-section" id="tickets">
      <div className="section-heading">
        <div>
          <h2>Tickets de soporte</h2>
          <p>Consulta y administra las solicitudes registradas.</p>
        </div>
        <span className="ticket-count">
          {tickets.length} tickets
        </span>
      </div>

      <div className="ticket-filters">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por título, número o solicitante..."
          aria-label="Buscar tickets"
        />

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          aria-label="Filtrar tickets por estado"
        >
          <option value="Todos">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="En proceso">En proceso</option>
          <option value="Resuelto">Resuelto</option>
        </select>
      </div>

      <div className="table-container">
        <table className="tickets-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ticket</th>
              <th>Categoría</th>
              <th>Prioridad</th>
              <th>Estado</th>
              <th>Solicitante</th>
              <th>Fecha</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {tickets.length > 0 ? (
              tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>#{ticket.id}</td>
                  <td>{ticket.titulo}</td>
                  <td>{ticket.categoria}</td>
                  <td>
                    <span
                      className={`priority priority-${ticket.prioridad.toLowerCase()}`}
                    >
                      {ticket.prioridad}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status status-${ticket.estado
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {ticket.estado}
                    </span>
                  </td>
                  <td>{ticket.solicitante}</td>
                  <td>{ticket.fecha}</td>
                  <td>
                  <div className="ticket-row-actions">
                  <button
                  type="button"
                  className="btn-status"
                  onClick={() => abrirHistorial(ticket.id)}
                  aria-label={`Ver historial del ticket ${ticket.id}`}
                  >
                  Ver historial
                  </button>

                  {puedeCambiarEstado &&
                  (
                  Number(usuarioActual?.id_rol) === 3 ||
                  (
                  Number(usuarioActual?.id_rol) === 2 &&
                  ticket.id_tecnico != null &&
                  Number(ticket.id_tecnico) === Number(usuarioActual.id_usuario)
                  )
                ) && (
                  <div className="ticket-state-controls">
                  <select
                  value={
                  estadosSeleccionados[ticket.id] ??
                  String(ticket.id_estado)
                  }
                  onChange={(e) =>
                  seleccionarEstado(ticket.id, e.target.value)
                  }
                  aria-label={`Seleccionar estado del ticket ${ticket.id}`}
                  >
                  {estadosDisponibles.map((estado) => (
                  <option
                  key={estado.id_estado}
                  value={String(estado.id_estado)}
                  >
                  {estado.nombre === 'Abierto'
                  ? 'Pendiente'
                  : estado.nombre === 'Cerrado'
                  ? 'Resuelto'
                  : estado.nombre}
                </option>
              ))}
      </select>

  <button
    type="button"
    className="btn-status"
    disabled={
      !estadosDisponibles.length ||
      Number(
        estadosSeleccionados[ticket.id] ??
        ticket.id_estado
      ) === Number(ticket.id_estado)
    }
    onClick={() =>
      cambiarEstado(
        ticket.id,
        Number(estadosSeleccionados[ticket.id])
      )
    }
  >
    Guardar estado
  </button>
</div>

              )}
              </div>
              </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-state">
                  No se encontraron tickets.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default TicketList;
