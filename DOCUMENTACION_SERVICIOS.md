# TechDesk — Documentación de servicios web

**Evidencia:** GA7-220501096-AA5-EV03 — Diseño y desarrollo de servicios web – proyecto  
**Proyecto:** TechDesk — Sistema de gestión de tickets de soporte técnico  
**Tecnologías:** Node.js, Express, MySQL, JWT y bcrypt  
**URL base (entorno local):** `http://localhost:3000`

## 1. Descripción general

La API REST de TechDesk permite registrar y autenticar usuarios, consultar catálogos, crear y consultar tickets, asignar técnicos, cambiar estados y consultar el historial de movimientos. El backend está organizado en rutas, controladores, servicios, middleware de autenticación y configuración de MySQL.

Las rutas protegidas utilizan el encabezado:

```http
Authorization: Bearer TU_TOKEN_JWT
```

Los tokens se obtienen al iniciar sesión. Los permisos se validan en el backend, no solamente en la interfaz React.

## 2. Catálogo de endpoints

| N.º | Método | Ruta | Propósito | Acceso |
|---:|---|---|---|---|
| 1 | GET | `/` | Verificar que el servidor responde | Público |
| 2 | POST | `/api/auth/registro` | Crear una cuenta de usuario | Público |
| 3 | POST | `/api/auth/login` | Autenticar y generar JWT | Público |
| 4 | GET | `/api/categorias` | Listar categorías | JWT |
| 5 | GET | `/api/prioridades` | Listar prioridades | JWT |
| 6 | GET | `/api/estados` | Listar estados | JWT |
| 7 | GET | `/api/tickets` | Listar tickets según permisos | JWT |
| 8 | GET | `/api/tickets/:id` | Consultar un ticket | JWT y autorización |
| 9 | POST | `/api/tickets` | Crear un ticket | JWT |
| 10 | PUT | `/api/tickets/:id/estado` | Cambiar estado | Administrador o técnico asignado |
| 11 | PUT | `/api/tickets/:id/asignar` | Asignar técnico | Administrador |
| 12 | GET | `/api/tickets/:id/historial` | Consultar historial | JWT y autorización |

**Nota:** `:id` corresponde al identificador numérico del ticket. Los ID de los ejemplos son ilustrativos y deben sustituirse por registros existentes.

## 3. Documentación de cada servicio

### 3.1. GET `/` — Estado del servidor

- **Función:** comprobar que la API Express está activa.
- **Autenticación:** no requiere JWT.
- **Parámetros / cuerpo:** ninguno.
- **Respuesta esperada:** HTTP `200 OK` y mensaje de funcionamiento del servidor.
- **Observación:** esta prueba verifica que el servidor responde, pero no demuestra por sí sola la conectividad con MySQL.

### 3.2. POST `/api/auth/registro` — Registro de usuarios

- **Función:** crear una cuenta nueva con rol **Usuario** de forma predeterminada.
- **Autenticación:** no requiere JWT.
- **Cuerpo:** JSON con `nombre`, `apellido`, `email`, `contrasena`; `telefono` es opcional.

```http
POST /api/auth/registro
Content-Type: application/json
```

```json
{
  "nombre": "Usuario",
  "apellido": "Ejemplo",
  "email": "usuario.ejemplo@example.com",
  "contrasena": "EjemploSeguro123!",
  "telefono": "3001234567"
}
```

- **Respuesta esperada:** HTTP `201 Created` al registrar correctamente.
- **Casos de error relevantes:** HTTP `400` ante datos inválidos y `409 Conflict` al intentar registrar un correo existente (según las pruebas efectuadas).
- **Seguridad:** la contraseña se procesa con bcrypt antes de almacenarse; el ejemplo no debe utilizarse como contraseña real.

### 3.3. POST `/api/auth/login` — Inicio de sesión

- **Función:** verificar las credenciales y devolver la información necesaria para autenticar las solicitudes posteriores.
- **Autenticación:** no requiere JWT previo.
- **Cuerpo:** correo y contraseña.

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "usuario.ejemplo@example.com",
  "contrasena": "EjemploSeguro123!"
}
```

- **Respuesta esperada:** HTTP `200 OK` y un token JWT cuando las credenciales son correctas.
- **Error habitual:** HTTP `401 Unauthorized` si las credenciales no son aceptadas.
- **Seguridad:** el token es privado, tiene duración limitada y no debe aparecer completo en capturas de evidencia.

### 3.4. GET `/api/categorias` — Catálogo de categorías

- **Función:** consultar las categorías disponibles para clasificar las solicitudes.
- **Autenticación:** JWT válido.
- **Parámetros / cuerpo:** ninguno.
- **Respuesta esperada:** HTTP `200 OK`; catálogo de categorías almacenado en MySQL.
- **Datos iniciales del script SQL:** Hardware, Software y Aplicaciones, Redes y Conectividad, Cuentas y Accesos, Seguridad Informática y Solicitudes de Servicio.
- **Error habitual:** HTTP `401` sin token válido.

### 3.5. GET `/api/prioridades` — Catálogo de prioridades

- **Función:** consultar los niveles de prioridad disponibles al crear un ticket.
- **Autenticación:** JWT válido.
- **Parámetros / cuerpo:** ninguno.
- **Respuesta esperada:** HTTP `200 OK`; catálogo de prioridades almacenado en MySQL.
- **Datos iniciales:** Crítica (`1`), Alta (`2`), Media (`3`) y Baja (`4`).
- **Error habitual:** HTTP `401` sin token válido.

### 3.6. GET `/api/estados` — Catálogo de estados

- **Función:** consultar los estados admitidos por la gestión de tickets.
- **Autenticación:** JWT válido.
- **Parámetros / cuerpo:** ninguno.
- **Respuesta esperada:** HTTP `200 OK` con los estados `1` Abierto, `2` En proceso y `3` Cerrado.
- **Presentación en React:** Abierto puede mostrarse como *Pendiente* y Cerrado como *Resuelto*.
- **Error habitual:** HTTP `401` sin token válido.

### 3.7. GET `/api/tickets` — Listado de tickets

- **Función:** obtener tickets registrados en MySQL, junto con información asociada necesaria para su presentación.
- **Autenticación:** JWT válido.
- **Parámetros / cuerpo:** ninguno.
- **Autorización:** Usuario consulta **solo sus propios tickets**; Técnico y Administrador pueden consultar todos.
- **Respuesta esperada:** HTTP `200 OK` con el listado autorizado.
- **Error habitual:** HTTP `401` si falta autenticación válida.

### 3.8. GET `/api/tickets/:id` — Consulta de ticket individual

- **Función:** consultar la información de una solicitud específica.
- **Autenticación:** JWT válido.
- **Parámetro de ruta:** `id` del ticket.
- **Ejemplo:** `GET /api/tickets/20`.
- **Autorización:** Usuario solo puede consultar un ticket propio; Técnico y Administrador pueden consultar todos.
- **Respuesta esperada:** HTTP `200 OK` para un ticket existente y autorizado.
- **Errores relevantes:** `403 Forbidden` si un usuario común intenta consultar un ticket ajeno y `404 Not Found` cuando el recurso no existe.

### 3.9. POST `/api/tickets` — Creación de ticket

- **Función:** registrar una nueva solicitud de soporte asociada a quien inició sesión.
- **Autenticación:** JWT válido.
- **Cuerpo:** categoría, prioridad, título y descripción.

```http
POST /api/tickets
Authorization: Bearer TU_TOKEN_JWT
Content-Type: application/json
```

```json
{
  "id_categoria": 2,
  "id_prioridad": 3,
  "titulo": "Error al abrir una aplicación",
  "descripcion": "La aplicación se cierra al intentar abrirla."
}
```

- **Respuesta esperada:** HTTP `201 Created`.
- **Reglas:** `id_usuario` se obtiene del JWT; el estado inicial es Abierto (`id_estado = 1`). No es necesario enviar el identificador del usuario en el cuerpo.
- **Errores relevantes:** HTTP `400` ante datos inválidos y `401` sin autenticación.

### 3.10. PUT `/api/tickets/:id/estado` — Actualización de estado

- **Función:** cambiar el estado de un ticket existente y registrar el movimiento correspondiente.
- **Autenticación:** JWT válido.
- **Autorización:** Administrador o Técnico **asignado a ese ticket**.
- **Parámetro de ruta:** `id` del ticket.
- **Cuerpo:** `id_estado` con valor `1`, `2` o `3`.

```http
PUT /api/tickets/20/estado
Authorization: Bearer TU_TOKEN_JWT
Content-Type: application/json
```

```json
{
  "id_estado": 2
}
```

- **Respuesta esperada:** HTTP `200 OK`.
- **Reglas:** actualiza el estado y las fechas correspondientes; añade un movimiento `CAMBIO_ESTADO` en `historial_tickets` mediante una transacción.
- **Errores relevantes:** `403 Forbidden` si carece de autorización y `409 Conflict` si intenta establecer el mismo estado.

### 3.11. PUT `/api/tickets/:id/asignar` — Asignación de técnico

- **Función:** asignar un técnico válido a un ticket y registrar el cambio.
- **Autenticación:** JWT válido.
- **Autorización:** exclusivamente Administrador.
- **Parámetro de ruta:** `id` del ticket.
- **Cuerpo:** identificador del técnico.

```http
PUT /api/tickets/20/asignar
Authorization: Bearer TU_TOKEN_JWT
Content-Type: application/json
```

```json
{
  "id_tecnico": 1
}
```

- **Respuesta esperada:** HTTP `200 OK`.
- **Reglas:** comprueba que la cuenta asignada corresponda a un técnico activo; actualiza la asignación y registra `ASIGNACION_TECNICO` en el historial mediante una transacción.
- **Errores relevantes:** `403 Forbidden` para usuarios sin privilegios y `409 Conflict` para una asignación repetida.

### 3.12. GET `/api/tickets/:id/historial` — Historial de movimientos

- **Función:** consultar los cambios registrados para un ticket.
- **Autenticación:** JWT válido.
- **Parámetro de ruta:** `id` del ticket.
- **Ejemplo:** `GET /api/tickets/20/historial`.
- **Autorización:** Usuario solo puede consultar el historial de tickets propios; Técnico y Administrador pueden consultar todos.
- **Respuesta esperada:** HTTP `200 OK`; lista de movimientos con acción, observación, fecha y responsable.
- **Errores relevantes:** `403 Forbidden` al consultar un historial ajeno sin permiso y `404 Not Found` si no existe el ticket.

## 4. Reglas de acceso por rol

| Operación | Usuario | Técnico | Administrador |
|---|---|---|---|
| Crear tickets | Sí | Sí | Sí |
| Listar / consultar tickets | Solo propios | Todos | Todos |
| Consultar historial | Solo propios | Todos | Todos |
| Actualizar estado | No | Solo asignados | Sí |
| Asignar técnicos | No | No | Sí |

## 5. Códigos de respuesta relevantes

| Código | Significado en el proyecto |
|---|---|
| `200 OK` | Consulta o modificación realizada correctamente |
| `201 Created` | Cuenta o ticket registrado correctamente |
| `400 Bad Request` | Solicitud con datos inválidos |
| `401 Unauthorized` | Credenciales no aceptadas o token ausente/no válido |
| `403 Forbidden` | Usuario autenticado sin permisos suficientes |
| `404 Not Found` | Recurso solicitado inexistente |
| `409 Conflict` | Duplicidad o cambio repetido que el servicio rechaza |
| `500 Internal Server Error` | Error inesperado del servidor |

## 6. Pruebas y alcance

Durante el desarrollo se realizaron pruebas locales en Postman, React y MySQL Workbench. Entre ellas: registro y autenticación, consultas con y sin JWT, visibilidad de tickets según rol, creación de solicitudes, actualización de estados por técnicos asignados, asignación por administradores y registro del historial. El frontend también se compiló satisfactoriamente con Vite.

Los ejemplos con ID `20` corresponden a pruebas de desarrollo y pueden variar según la base de datos instalada. Los ejemplos de respuestas indican códigos esperados o comprobados durante las pruebas, **no sustituyen los resultados reales que devuelve cada instalación**.

**Limitación:** la integración reciente se verificó en el entorno local. No se afirma que esta versión completa esté desplegada públicamente con una base de datos remota.

## 7. Instalación y documentación complementaria

- `README.md` (raíz): descripción general e instalación del proyecto completo.
- `backend/README.md`: configuración técnica, estructura del backend y seguridad.
- `frontend/README.md`: estructura y ejecución del frontend.
- `backend/techdesk_instalacion.sql`: creación de la base de datos y catálogos iniciales.

**Seguridad para la entrega:** no publicar `.env`, tokens JWT, contraseñas reales ni credenciales del servidor MySQL. Utilizar `backend/.env.example` como referencia.
