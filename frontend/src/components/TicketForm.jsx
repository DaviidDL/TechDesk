
import '../App.css';

// Formulario para registrar nuevos tickets de soporte técnico.
function TicketForm({
  titulo,
  setTitulo,
  categoria,
  setCategoria,
  prioridad,
  setPrioridad,
  categoriasDisponibles,
  prioridadesDisponibles,
  descripcion,
  setDescripcion,
  onCrearTicket,
  onCancelar,
}) {
  return (
    <section className="form-section">
      <div className="section-heading">
        <div>
          <h2>Crear nuevo ticket</h2>
          <p>Describe el problema para recibir soporte técnico.</p>
        </div>
      </div>

      <form
        className="ticket-form"
        onSubmit={(e) => {
          e.preventDefault();
          onCrearTicket();
        }}
      >
        <div className="form-group">
          <label htmlFor="titulo">Título del problema</label>
          <input
            id="titulo"
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej. No puedo ingresar al sistema"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="categoria">Categoría</label>
            <select
            id="categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            required
            >
            <option value="">Selecciona una categoría</option>

            {categoriasDisponibles.map((item) => (
            <option
            key={item.id_categoria}
            value={item.id_categoria}
            >
            {item.nombre}
            </option>
          ))}
          </select>
        </div>

          <div className="form-group">
            <label htmlFor="prioridad">Prioridad</label>


            <select
            id="prioridad"
            value={prioridad}
            onChange={(e) => setPrioridad(e.target.value)}
            required
          >
            <option value="">Selecciona una prioridad</option>

            {prioridadesDisponibles.map((item) => (
            <option
            key={item.id_prioridad}
            value={item.id_prioridad}
            >
            {item.nombre}
            </option>
          ))}
    </select>


          </div>
        </div>

        <div className="form-group">
          <label htmlFor="descripcion">Descripción del problema</label>
          <textarea
            id="descripcion"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Explica qué sucede y qué estabas haciendo..."
            rows="4"
            required
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Crear ticket
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={onCancelar}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}

export default TicketForm;
