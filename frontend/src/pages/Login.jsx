
import { useState } from 'react';
import '../components/Login.css';

function Login({ onLogin, onIrRegistro }) {
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function iniciarSesion(evento) {
    evento.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          contrasena
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || 'No fue posible iniciar sesión.'
        );
      }

      onLogin({
    usuario: datos.usuario,
    token: datos.token
    });
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>TechDesk</h1>
        <p>Inicia sesión para acceder al sistema de soporte técnico.</p>

        <form onSubmit={iniciarSesion}>
          <div className="form-group">
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p role="alert" className="login-error">{error}</p>}

          <button
            type="submit"
            className="btn-primary"
            disabled={cargando}
          >
            {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>
            <p className="login-register-text">
            ¿Todavía no tienes una cuenta?{' '}
          <button
            type="button"
            className="login-register-link"
            onClick={onIrRegistro}
            >
            Regístrate aquí
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
