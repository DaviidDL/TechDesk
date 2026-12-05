
import '../App.css';

// Muestra los movimientos registrados de un ticket.
function TicketHistorial({
  idTicket,
  historial,
  cargando,
  error,
  onCerrar
}) {
  return (
    <section className="tickets-section" id="historial-ticket">
      <div className="section-heading">
        <div>
          <h2>Historial del ticket #{idTicket}</h2>
          <p>
            Consulta los cambios y movimientos realizados
            sobre esta solicitud.
          </p>
        </div>

        <button
          type="button"
          className="btn-status"
          onClick={onCerrar}
        >
          Cerrar historial
        </button>
      </div>

      {cargando ? (
        <p>Cargando historial...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : historial.length === 0 ? (
        <p>Este ticket todavía no tiene movimientos registrados.</p>
      ) : (
        <div className="table-container">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Acción</th>
                <th>Responsable</th>
                <th>Observación</th>
              </tr>
            </thead>

            <tbody>
              {historial.map((movimiento) => (
                <tr key={movimiento.id_historial}>
                  <td>
                    {new Date(
                      movimiento.fecha_registro
                    ).toLocaleString('es-CO')}
                  </td>

                  <td>
                    {movimiento.accion.replaceAll('_', ' ')}
                  </td>

                  <td>
                    {movimiento.nombre_usuario}{' '}
                    {movimiento.apellido_usuario}
                  </td>

                  <td>
                    {movimiento.observacion || 'Sin observaciones'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default TicketHistorial;
