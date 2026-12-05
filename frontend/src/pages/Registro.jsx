
import { useState } from 'react';
import '../components/Login.css';

function Registro({ onVolverLogin }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');

  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [cargando, setCargando] = useState(false);

  async function registrarUsuario(evento) {
    evento.preventDefault();
    setError('');
    setExito('');

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          contrasena
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || 'No fue posible registrar el usuario.'
        );
      }

      setExito('Cuenta creada correctamente. Ya puedes iniciar sesión.');

      setNombre('');
      setApellido('');
      setEmail('');
      setContrasena('');
      setConfirmarContrasena('');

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
        <p>Crea tu cuenta para acceder al sistema de soporte técnico.</p>

        <form onSubmit={registrarUsuario}>
          <div className="form-group">
            <label htmlFor="registro-nombre">Nombre</label>
            <input
              id="registro-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoComplete="given-name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="registro-apellido">Apellido</label>
            <input
              id="registro-apellido"
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              autoComplete="family-name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="registro-email">Correo electrónico</label>
            <input
              id="registro-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="registro-password">Contraseña</label>
            <input
              id="registro-password"
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="registro-confirmar">
              Confirmar contraseña
            </label>
            <input
              id="registro-confirmar"
              type="password"
              value={confirmarContrasena}
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          {error && (
            <p role="alert" className="login-error">
              {error}
            </p>
          )}

          {exito && (
            <p role="status" className="registro-exito">
              {exito}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={cargando}
          >
            {cargando ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="login-register-text">
          ¿Ya tienes una cuenta?{' '}
          <button
            type="button"
            className="login-register-link"
            onClick={onVolverLogin}
          >
            Iniciar sesión
          </button>
        </p>
      </div>
    </div>
  );
}

export default Registro;
