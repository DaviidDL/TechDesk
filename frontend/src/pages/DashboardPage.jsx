import Sidebar from '../components/Sidebar';
import Dashboard from './Dashboard';
import StatsCards from '../components/StatsCards';
import TicketForm from '../components/TicketForm';
import TicketList from '../components/TicketList';
import Notification from '../components/Notification';
import TicketHistorial from '../components/TicketHistorial';

function DashboardPage({
  usuario,
  onCerrarSesion,
  tickets,
  pendientes,
  enProceso,
  resueltos,
  mostrarFormulario,
  titulo,
  setTitulo,
  categoria,
  setCategoria,
  prioridad,
  setPrioridad,
  categoriasDisponibles,
  prioridadesDisponibles,
  estadosDisponibles,
  descripcion,
  setDescripcion,
  crearTicket,
  cancelarFormulario,
  abrirFormulario,
  ticketsFiltrados,
  busqueda,
  setBusqueda,
  filtroEstado,
  setFiltroEstado,
  cambiarEstado,
  mensaje,
  setMensaje,
  ticketHistorialId,
  historialTicket,
  cargandoHistorial,
  errorHistorial,
  abrirHistorial,
  cerrarHistorial
}) {

  return (
    <div className="app-layout">
      <Sidebar
      onCrearTicket={abrirFormulario}
      usuarioActual={usuario}
      onCerrarSesion={onCerrarSesion}
      />

      <main className="main-content">
        <Dashboard usuario={usuario} />

        <StatsCards
          total={tickets.length}
          pendientes={pendientes}
          enProceso={enProceso}
          resueltos={resueltos}
        />

        {mostrarFormulario && (
          <TicketForm
            titulo={titulo}
            setTitulo={setTitulo}
            categoria={categoria}
            setCategoria={setCategoria}
            prioridad={prioridad}
            setPrioridad={setPrioridad}
            categoriasDisponibles={categoriasDisponibles}
            prioridadesDisponibles={prioridadesDisponibles}
            descripcion={descripcion}
            setDescripcion={setDescripcion}
            onCrearTicket={crearTicket}
            onCancelar={cancelarFormulario}
          />
        )}

        <div className="ticket-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={abrirFormulario}
          >
            + Crear ticket
          </button>
        </div>

        <TicketList
          tickets={ticketsFiltrados}
          busqueda={busqueda}
          setBusqueda={setBusqueda}
          filtroEstado={filtroEstado}
          setFiltroEstado={setFiltroEstado}
          cambiarEstado={cambiarEstado}
          puedeCambiarEstado={[2, 3].includes(usuario?.id_rol)}
          usuarioActual={usuario}
          abrirHistorial={abrirHistorial}
          estadosDisponibles={estadosDisponibles}
        />

          {ticketHistorialId !== null && (
          <div id="seccion-historial">
          <TicketHistorial
          idTicket={ticketHistorialId}
          historial={historialTicket}
          cargando={cargandoHistorial}
          error={errorHistorial}
          onCerrar={cerrarHistorial}
          />
          </div>
)}

        <footer className="app-footer">
          TechDesk - Sistema de Gestión de Tickets de Soporte Técnico
        </footer>
      </main>

      <Notification
        mensaje={mensaje}
        onCerrar={() => setMensaje('')}
      />
    </div>
  );
}

export default DashboardPage;
