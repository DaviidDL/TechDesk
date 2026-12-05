import '../App.css';

// Muestra el resumen de los tickets según su estado.
function StatsCards({ total, pendientes, enProceso, resueltos }) {
  return (
    <section className="stats-grid">
      <article className="stat-card">
        <div className="stat-icon blue">▤</div>
        <p>Total de tickets</p>
        <h3>{total}</h3>
        <span className="stat-caption">Solicitudes registradas</span>
      </article>

      <article className="stat-card">
        <div className="stat-icon orange">◷</div>
        <p>Pendientes</p>
        <h3>{pendientes}</h3>
        <span className="stat-caption">Esperando atención</span>
      </article>

      <article className="stat-card">
        <div className="stat-icon purple">⚙</div>
        <p>En proceso</p>
        <h3>{enProceso}</h3>
        <span className="stat-caption">En atención técnica</span>
      </article>

      <article className="stat-card">
        <div className="stat-icon green">✓</div>
        <p>Resueltos</p>
        <h3>{resueltos}</h3>
        <span className="stat-caption">Solicitudes solucionadas</span>
      </article>
    </section>
  );
}

export default StatsCards;