
import { useEffect, useState } from 'react';
import './App.css';

import Login from './pages/Login';
import Registro from './pages/Registro';
import DashboardPage from './pages/DashboardPage';

import {
  obtenerTickets,
  registrarTicket,
  actualizarEstadoTicket,
  obtenerHistorialTicket
} from './services/ticketService';

import {
  obtenerCategorias,
  obtenerPrioridades,
  obtenerEstados
} from './services/catalogoService';

function adaptarTicket(ticket) {
  return {
    id: ticket.id_ticket,
    id_usuario: ticket.id_usuario,
    id_tecnico: ticket.id_tecnico,
    id_estado: ticket.id_estado,
    titulo: ticket.titulo,
    categoria: ticket.categoria,
    prioridad: ticket.prioridad,
    estado:
      ticket.estado === 'Abierto'
        ? 'Pendiente'
        : ticket.estado === 'Cerrado'
          ? 'Resuelto'
          : ticket.estado,
    solicitante: `${ticket.nombre_usuario} ${ticket.apellido_usuario}`,
    fecha: ticket.fecha_creacion
      ? ticket.fecha_creacion.slice(0, 10)
      : '',
    descripcion: ticket.descripcion,
  };
}

function App() {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [tickets, setTickets] = useState([]);
  // Controla la pantalla de acceso: login o registro.
  const [pantallaAcceso, setPantallaAcceso] = useState('login');

  // Catalogos obtenidos desde la API REST.
  const [categoriasDisponibles, setCategoriasDisponibles] = useState([]);
  const [prioridadesDisponibles, setPrioridadesDisponibles] = useState([]);
  const [estadosDisponibles, setEstadosDisponibles] = useState([]);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [prioridad, setPrioridad] = useState('3');
  const [descripcion, setDescripcion] = useState('');

// Estados para consultar el historial de un ticket.
  const [ticketHistorialId, setTicketHistorialId] = useState(null);
  const [historialTicket, setHistorialTicket] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [errorHistorial, setErrorHistorial] = useState('');

 // Consultar los tickets almacenados en MySQL al abrir la aplicación.
useEffect(() => {
  async function cargarTickets() {
    try {
      const ticketsObtenidos = await obtenerTickets(token);

      setTickets(ticketsObtenidos.map(adaptarTicket));
    } catch (error) {
      console.error('Error al cargar tickets:', error);
      setMensaje('No fue posible cargar los tickets desde MySQL.');
    }
  }

  if (token) {
    cargarTickets();
  }
}, [token]);

  // Consultar las categorías, prioridades y estados desde MySQL.
  useEffect(() => {
    if (!token) {
    return;
  }

    let activo = true;

    async function cargarCatalogos() {
      try {
        // Consultar los tres catálogos desde la API.
        const [categorias, prioridades, estados] = await Promise.all([
          obtenerCategorias(token),
          obtenerPrioridades(token),
          obtenerEstados(token)
        ]);

        if (activo) {
          setCategoriasDisponibles(categorias);
          setPrioridadesDisponibles(prioridades);
          setEstadosDisponibles(estados);
        }

      } catch (error) {
        console.error('Error al cargar catálogos:', error);

        if (activo) {
          setMensaje('No fue posible cargar los catálogos del sistema.');
        }
      }
    }

    cargarCatalogos();

    return () => {
      activo = false;
    };
  }, [token]);

  // Filtra los tickets por texto y por estado.
  const ticketsFiltrados = tickets.filter((ticket) => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      ticket.titulo.toLowerCase().includes(texto) ||
      String(ticket.id).includes(texto) ||
      ticket.solicitante.toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' || ticket.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const pendientes = tickets.filter(
    (ticket) => ticket.estado === 'Pendiente'
  ).length;

  const enProceso = tickets.filter(
    (ticket) => ticket.estado === 'En proceso'
  ).length;

  const resueltos = tickets.filter(
    (ticket) => ticket.estado === 'Resuelto'
  ).length;

 // Registra un nuevo ticket en MySQL mediante la API.
async function crearTicket() {
  if (!titulo.trim() || !categoria || !prioridad || !descripcion.trim()) {
    setMensaje('Completa los campos obligatorios.');
    return;
  }


  try {
    // Crear el ticket utilizando el servicio de la API.
    await registrarTicket(token, {
      id_categoria: Number(categoria),
      id_prioridad: Number(prioridad),
      titulo: titulo.trim(),
      descripcion: descripcion.trim()
    });

    // Consultar nuevamente los tickets almacenados en MySQL.
    const ticketsActualizados = await obtenerTickets(token);

    setTickets(ticketsActualizados.map(adaptarTicket));

    // Limpiar el formulario.
    setTitulo('');
    setCategoria('');
    setPrioridad('3');
    setDescripcion('');
    setMostrarFormulario(false);

    setMensaje('Ticket creado correctamente en MySQL.');

  } catch (error) {
    console.error('Error al crear ticket:', error);
    setMensaje(error.message);
  }
}

  // Actualizar un ticket con el estado seleccionado.
  async function cambiarEstado(id, nuevoEstado) {
    const ticket = tickets.find((item) => item.id === id);

    if (!ticket) {
      setMensaje('No se encontró el ticket.');
      return;
    }

    // Comprobar que el estado seleccionado sea válido.
    if (![1, 2, 3].includes(nuevoEstado)) {
      setMensaje('Selecciona un estado válido.');
      return;
    }

    // Evitar enviar actualizaciones innecesarias.
    if (Number(ticket.id_estado) === nuevoEstado) {
      setMensaje('El ticket ya tiene el estado seleccionado.');
      return;
    }

    try {
      // Actualizar el estado mediante nuestra API.
      await actualizarEstadoTicket(token, id, nuevoEstado);

      // Consultar nuevamente los tickets actualizados desde MySQL.
      const ticketsActualizados = await obtenerTickets(token);

      setTickets(ticketsActualizados.map(adaptarTicket));

      setMensaje('Estado del ticket actualizado correctamente en MySQL.');

    } catch (error) {
      console.error('Error al actualizar el ticket:', error);
      setMensaje(error.message);
    }
  }

  // Consultar y mostrar el historial de un ticket.
  async function abrirHistorial(idTicket) {
    setTicketHistorialId(idTicket);
    setHistorialTicket([]);
    setErrorHistorial('');
    setCargandoHistorial(true);

  // Desplazarse hasta la sección cuando React la haya mostrado.
    requestAnimationFrame(() => {
    document.getElementById('seccion-historial')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

    try {
      const movimientos = await obtenerHistorialTicket(
        token,
        idTicket
      );

      setHistorialTicket(movimientos);
    } catch (error) {
      console.error('Error al consultar historial:', error);

      setErrorHistorial(
        error.message || 'No fue posible consultar el historial.'
      );
    } finally {
      setCargandoHistorial(false);
    }
  }

  // Cerrar el historial y limpiar sus datos.
  function cerrarHistorial() {
    setTicketHistorialId(null);
    setHistorialTicket([]);
    setErrorHistorial('');
    setCargandoHistorial(false);
  }

  // Abre el formulario y lleva al usuario a esa sección.
  function abrirFormulario() {
    setMostrarFormulario(true);
    setMensaje('');
  }

  // Cierra el formulario sin registrar un ticket.
  function cancelarFormulario() {
    setMostrarFormulario(false);
    setTitulo('');
    setCategoria('');
    setPrioridad('3');
    setDescripcion('');
  }


  function iniciarSesion(datos) {
    setUsuario(datos.usuario);
    setToken(datos.token);
  }

// Cierra la sesión y limpia los datos del usuario anterior.
function cerrarSesion() {
  setUsuario(null);
  setToken(null);
  setTickets([]);
  setCategoriasDisponibles([]);
  setPrioridadesDisponibles([]);
  setEstadosDisponibles([]);
  setMensaje('');
  setPantallaAcceso('login');
}

  if (!usuario) {
  if (pantallaAcceso === 'registro') {
    return (
      <Registro
        onVolverLogin={() => setPantallaAcceso('login')}
      />
    );
  }

  return (
    <Login
      onLogin={iniciarSesion}
      onIrRegistro={() => setPantallaAcceso('registro')}
    />
  );
}

  return (
    <DashboardPage
      usuario={usuario}
      onCerrarSesion={cerrarSesion}
      tickets={tickets}
      pendientes={pendientes}
      enProceso={enProceso}
      resueltos={resueltos}
      mostrarFormulario={mostrarFormulario}
      titulo={titulo}
      setTitulo={setTitulo}
      categoria={categoria}
      setCategoria={setCategoria}
      prioridad={prioridad}
      setPrioridad={setPrioridad}
      categoriasDisponibles={categoriasDisponibles}
      prioridadesDisponibles={prioridadesDisponibles}
      estadosDisponibles={estadosDisponibles}
      descripcion={descripcion}
      setDescripcion={setDescripcion}
      crearTicket={crearTicket}
      cancelarFormulario={cancelarFormulario}
      abrirFormulario={abrirFormulario}
      ticketsFiltrados={ticketsFiltrados}
      busqueda={busqueda}
      setBusqueda={setBusqueda}
      filtroEstado={filtroEstado}
      setFiltroEstado={setFiltroEstado}
      cambiarEstado={cambiarEstado}
      mensaje={mensaje}
      setMensaje={setMensaje}
      ticketHistorialId={ticketHistorialId}
      historialTicket={historialTicket}
      cargandoHistorial={cargandoHistorial}
      errorHistorial={errorHistorial}
      abrirHistorial={abrirHistorial}
      cerrarHistorial={cerrarHistorial}
    />
  );
}

export default App;
