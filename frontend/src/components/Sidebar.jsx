
import '../App.css';

// Componente que muestra el menú lateral de TechDesk.
function Sidebar({ onCrearTicket, onCerrarSesion }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">T</div>
        <div>
          <h2>TechDesk</h2>
          <span>Soporte técnico</span>
        </div>
      </div>

      <p className="menu-label">MENÚ PRINCIPAL</p>

      <nav className="navigation">
        <a href="#dashboard" className="nav-item active">
          <span>▦</span> Dashboard
        </a>

        <a href="#tickets" className="nav-item">
          <span>▤</span> Todos los tickets
        </a>

        <button
          type="button"
          className="nav-item nav-button"
          onClick={onCrearTicket}
        >
          <span>＋</span> Crear ticket
        </button>

        <button
          type="button"
          className="nav-item nav-button"
          onClick={onCerrarSesion}
        >
          <span>↪</span> Cerrar sesión
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;
