import '../App.css';

// Encabezado y bienvenida del panel principal.
function Dashboard({ usuario }) {
  const nombre = usuario?.nombre || 'Usuario';
  const apellido = usuario?.apellido || '';

  const nombreCompleto = `${nombre} ${apellido}`.trim();

  const iniciales = `${nombre.charAt(0)}${apellido.charAt(0) || ''}`
    .toUpperCase();

  const nombresRoles = {
    1: 'Usuario',
    2: 'Técnico',
    3: 'Administrador'
  };

  const rol = nombresRoles[usuario?.id_rol] || 'Usuario';

  return (
    <>
      <header className="topbar" id="dashboard">
        <div>
          <span className="breadcrumb">Inicio / Dashboard</span>
          <h1>Panel principal</h1>
        </div>

        <div className="topbar-user">
          <div className="user-avatar">{iniciales}</div>

          <div className="user-info">
            <strong>{nombreCompleto}</strong>
            <span>{rol}</span>
          </div>
        </div>
      </header>

      <section className="welcome-section">
        <div>
          <h2>¡Bienvenido a TechDesk!</h2>
          <p>
            Administra las solicitudes de soporte técnico desde un solo lugar.
          </p>
        </div>
      </section>
    </>
  );
}

export default Dashboard;
