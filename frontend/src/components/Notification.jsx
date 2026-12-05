import '../App.css';

// Muestra una notificación cuando se realiza una operación.
function Notification({ mensaje, onCerrar }) {
  // Si no hay mensaje, no se muestra la notificación.
  if (!mensaje) {
    return null;
  }

  return (
    <div className="notification" role="status">
      <span>✓</span>
      {mensaje}

      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar mensaje"
      >
        ×
      </button>
    </div>
  );
}

export default Notification;