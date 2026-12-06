# TechDesk — Sistema de Gestión de Tickets de Soporte Técnico

**Evidencia:** GA8-220501096-AA1-EV01
**Programa:** Análisis y Desarrollo de Software (ADSO) — SENA
**Entorno verificado:** desarrollo local con React, Vite, Node.js, Express y MySQL.

## 1. Descripción del proyecto

TechDesk es una aplicación web para registrar y gestionar solicitudes de soporte técnico. Los usuarios pueden crear tickets y consultar sus propias solicitudes; los técnicos pueden atender los tickets asignados; y los administradores pueden consultar todas las solicitudes y asignar responsables.

El frontend está desarrollado con **React y Vite** y consume una **API REST en Node.js y Express**. La API almacena la información en **MySQL** y devuelve respuestas JSON. La autenticación utiliza **JWT** y las contraseñas se almacenan mediante hashes de **bcrypt**.

Las funcionalidades integradas y probadas incluyen registro, inicio de sesión, consulta y creación de tickets, catálogos, cambios de estado, asignación de técnicos, historial de movimientos y controles de acceso por rol.

## 2. Tecnologías y herramientas

- **Frontend:** React, JavaScript, CSS, Vite.
- **Backend:** Node.js, Express, mysql2, bcrypt, jsonwebtoken y dotenv.
- **Base de datos:** MySQL 8.0, con tablas relacionales y claves foráneas.
- **Pruebas:** Postman, MySQL Workbench y navegador web.
- **Control de versiones:** Git y GitHub.

## 3. Arquitectura y organización del código

El sistema separa responsabilidades para facilitar las pruebas, el mantenimiento y la reutilización de componentes.

### 3.1. Backend (`servicio-autenticacion-node/`)

```text
servicio-autenticacion-node/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── catalogoController.js
│   └── ticketController.js
├── middlewares/
│   └── authMiddleware.js
├── routes/
│   ├── auth.js
│   ├── catalogos.js
│   └── tickets.js
├── services/
│   ├── authService.js
│   ├── catalogoService.js
│   ├── historialService.js
│   └── ticketService.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── server.js
└── techdesk_instalacion.sql
```

- **`routes/`:** declara las rutas HTTP y conecta el middleware con los controladores.
- **`controllers/`:** valida entradas, comprueba permisos y prepara las respuestas HTTP.
- **`services/`:** ejecuta las operaciones de negocio y las consultas a MySQL.
- **`middlewares/authMiddleware.js`:** verifica el token JWT y la cuenta autenticada.
- **`config/db.js`:** configura la conexión a MySQL.
- **`server.js`:** configura Express y registra los módulos de rutas.

### 3.2. Frontend (`frontend/src/`)

El frontend organiza el acceso al sistema en páginas como `Login`, `Registro`, `Dashboard` y `DashboardPage`. Los componentes reutilizables incluyen `Sidebar`, `StatsCards`, `TicketForm`, `TicketList`, `TicketHistorial` y `Notification`. Los archivos `services/ticketService.js` y `services/catalogoService.js` centralizan las peticiones HTTP.

**Flujo general:** usuario → interfaz React → servicios HTTP → rutas Express → middleware/controladores → servicios del backend → MySQL → respuesta JSON → actualización de la interfaz.

## 4. Requisitos previos

- Node.js y npm instalados.
- MySQL 8.0 o una instalación compatible; MySQL Workbench es útil para ejecutar y revisar consultas.
- Código fuente del backend y frontend de TechDesk.
- Postman u otra herramienta para probar endpoints (opcional).

Para ejecutar la aplicación en local es necesario iniciar **ambos proyectos**: el backend en el puerto `3000` y el frontend con Vite, normalmente en `5173`.

## 5. Instalación de MySQL

El backend utiliza la base de datos `techdesk`. El archivo **`techdesk_instalacion.sql`** crea las siete tablas y los datos maestros iniciales.

**Procedimiento en una instalación nueva:**

1. Abrir MySQL Workbench y conectarse a MySQL.
2. Abrir `techdesk_instalacion.sql` y ejecutar el archivo completo.
3. Actualizar la lista de esquemas y comprobar que exista `techdesk`.
4. Confirmar las tablas y sus registros iniciales.

| Tabla | Propósito |
|---|---|
| `roles` | Roles del sistema |
| `usuarios` | Cuentas, contraseñas protegidas y estado de activación |
| `categorias` | Clasificación de las solicitudes |
| `prioridades` | Nivel de prioridad |
| `estados` | Estado de los tickets |
| `tickets` | Solicitudes, solicitantes y técnicos asignados |
| `historial_tickets` | Registro de acciones realizadas sobre tickets |

Datos iniciales: **3 roles, 3 estados, 6 categorías y 4 prioridades** (16 registros en total). Los identificadores de roles (`1` Usuario, `2` Técnico, `3` Administrador) y estados (`1` Abierto, `2` En proceso, `3` Cerrado) son utilizados por la API.

**Importante:** el script está diseñado para una instalación nueva. No es una migración para modificar una base existente; `CREATE TABLE IF NOT EXISTS` no actualiza tablas ya creadas. No contiene cuentas, contraseñas ni tickets de prueba. No es necesario ejecutar el script sobre la base de datos local que ya está funcionando.

La instalación independiente `techdesk_prueba_instalacion` se verificó anteriormente: se crearon las siete tablas y los 16 registros maestros, sin usuarios ni tickets de prueba.

## 6. Configuración y ejecución del backend

Abrir una terminal en `servicio-autenticacion-node` e instalar las dependencias:

```bash
npm install
```

Crear el archivo **`.env`** usando `.env.example` como guía, y configurar los valores del entorno:

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=techdesk
DB_USER=tu_usuario_mysql
DB_PASSWORD=tu_contrasena_mysql
JWT_SECRET=coloca_aqui_una_clave_aleatoria_segura
```

Sustituir los marcadores por los valores reales. `JWT_SECRET` debe ser una clave larga y aleatoria que se mantenga privada.

**Nunca incluir `.env`, credenciales, tokens JWT, ni `node_modules/` en el ZIP o repositorio.** El archivo `.env.example` sí se incluye.

Para iniciar la API:

```bash
npm start
```

Durante el desarrollo también puede utilizarse:

```bash
npm run dev
```

La API queda disponible normalmente en `http://localhost:3000`. `GET /` permite comprobar que el servidor responde.

## 7. Ejecución del frontend

Abrir otra terminal en la carpeta `frontend`:

```bash
npm install
npm run dev
```

Ingresar a `http://localhost:5173`. Es necesario que el backend esté funcionando. La configuración de Vite utiliza un proxy local para dirigir las solicitudes `/api` al servidor Express.

Para generar el frontend de producción:

```bash
npm run build
```

Los archivos compilados se generan en `frontend/dist`. Para probar la vista previa local:

```bash
npm run preview
```

La vista previa utiliza normalmente `http://localhost:4173`. La compilación no equivale a un despliegue completo en Internet; en producción sería necesario configurar una API y una base de datos accesibles desde el entorno de despliegue.

## 8. Autenticación y usuarios de prueba

El endpoint `POST /api/auth/registro` crea usuarios con **rol Usuario (1)**. Las contraseñas se protegen con bcrypt. `POST /api/auth/login` valida correo, contraseña y estado activo; al iniciar sesión emite un **token JWT con duración de dos horas**.

Ejemplo de registro:

```http
POST /api/auth/registro
Content-Type: application/json
```

```json
{
  "nombre": "Usuario",
  "apellido": "Prueba",
  "email": "usuario.prueba@example.com",
  "contrasena": "EjemploSeguro123!",
  "telefono": "3001234567"
}
```

Ejemplo de inicio de sesión:

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "usuario.prueba@example.com",
  "contrasena": "EjemploSeguro123!"
}
```

Los ejemplos anteriores son ilustrativos: el correo y la contraseña deben corresponder a una cuenta creada en la instalación de prueba. **No se incluyen usuarios administrativos ni técnicos precargados.** Para probar funcionalidades restringidas, el responsable de la instalación debe preparar cuentas de prueba con esos roles de forma controlada en MySQL. La aplicación pública de registro no permite elegir un rol privilegiado.

Las solicitudes protegidas deben incluir:

```http
Authorization: Bearer TU_TOKEN_JWT
```

El frontend mantiene el token en memoria; al recargar la página puede ser necesario volver a iniciar sesión.

## 9. Endpoints de la API REST

**URL base local:** `http://localhost:3000`. En la tabla, «JWT» indica que el endpoint exige un token válido.

| Método | Endpoint | Propósito | Acceso |
|---|---|---|---|
| GET | `/` | Comprobar el servidor | Público |
| POST | `/api/auth/registro` | Registrar cuenta común | Público |
| POST | `/api/auth/login` | Autenticar y obtener JWT | Público |
| GET | `/api/categorias` | Consultar categorías | JWT |
| GET | `/api/prioridades` | Consultar prioridades | JWT |
| GET | `/api/estados` | Consultar estados | JWT |
| GET | `/api/tickets` | Listar tickets según permisos | JWT |
| GET | `/api/tickets/:id` | Consultar detalle individual | JWT y autorización |
| POST | `/api/tickets` | Crear solicitud | JWT |
| PUT | `/api/tickets/:id/estado` | Actualizar estado | Técnico asignado o Administrador |
| PUT | `/api/tickets/:id/asignar` | Asignar técnico | Administrador |
| GET | `/api/tickets/:id/historial` | Consultar movimientos del ticket | JWT y autorización |

### 9.1. Crear un ticket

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

El backend obtiene `id_usuario` del usuario autenticado; no debe suministrarse desde el formulario. El estado inicial es **Abierto (ID 1)**. Respuesta esperada: `201 Created`.

### 9.2. Cambiar estado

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

Estados válidos: `1` Abierto (en la interfaz: Pendiente), `2` En proceso y `3` Cerrado (en la interfaz: Resuelto).

Solo un **Administrador** o el **Técnico asignado al ticket** puede realizar esta operación. La API rechaza cambios al mismo estado con `409 Conflict`. Cuando se actualiza, registra `fecha_actualizacion`, ajusta `fecha_cierre` según corresponda y guarda `CAMBIO_ESTADO` en `historial_tickets` dentro de una transacción.

### 9.3. Asignar técnico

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

La asignación es exclusiva del **Administrador**. El servicio comprueba que el usuario seleccionado sea un técnico válido y registra `ASIGNACION_TECNICO` en el historial cuando se realiza la asignación.

### 9.4. Consultar historial

```http
GET /api/tickets/20/historial
Authorization: Bearer TU_TOKEN_JWT
```

La respuesta contiene la lista de movimientos del ticket, con acción, observación, fecha y responsable. Los administradores y técnicos pueden consultar historiales; los usuarios comunes solamente el historial de sus propios tickets.

## 10. Reglas de autorización

| Acción | Usuario (1) | Técnico (2) | Administrador (3) |
|---|---|---|---|
| Crear ticket | Sí | Sí | Sí |
| Listar tickets | Solo los propios | Todos | Todos |
| Consultar ticket por ID | Solo los propios | Todos | Todos |
| Consultar historial | Solo los propios | Todos | Todos |
| Cambiar estado | No | Solo si está asignado | Sí |
| Asignar técnico | No | No | Sí |

El middleware comprueba el JWT y que la cuenta continúe activa. Los controladores y servicios aplican las restricciones adicionales. Ocultar botones en React mejora la experiencia, pero **la autorización se valida en el servidor**.

Respuestas HTTP utilizadas en las pruebas:

- `200 OK`: consulta o actualización correcta.
- `201 Created`: registro de usuario o ticket correcto.
- `400 Bad Request`: datos inválidos.
- `401 Unauthorized`: credenciales incorrectas o token ausente/no válido.
- `403 Forbidden`: usuario autenticado sin permisos.
- `404 Not Found`: recurso inexistente.
- `409 Conflict`: recurso duplicado o cambio de estado repetido.
- `500 Internal Server Error`: fallo inesperado del servidor.

## 11. Funcionalidades del frontend

- **Registro e inicio de sesión:** páginas independientes para crear cuenta y autenticarse.
- **Dashboard:** muestra el usuario autenticado, estadísticas y lista de tickets.
- **Creación de tickets:** formulario con categorías y prioridades consultadas desde la API.
- **Búsqueda y filtros:** búsqueda por información visible del ticket y filtrado por estado.
- **Gestión de estados:** selector que permite elegir explícitamente el nuevo estado; el botón Guardar se deshabilita cuando no existe cambio.
- **Permisos visuales:** los usuarios comunes no pueden modificar estados; los técnicos ven esa acción en los tickets asignados; los administradores pueden gestionarlos.
- **Historial:** botón **Ver historial** y sección que muestra las acciones, responsables, observaciones y fechas; la página se desplaza hasta la sección seleccionada.
- **Notificaciones:** mensajes de confirmación y errores mostrados en la interfaz.

Después de operaciones de creación o actualización, React vuelve a consultar la API para reflejar los datos persistidos en MySQL. Las estadísticas corresponden a los tickets visibles para el usuario autenticado.

## 12. Pruebas realizadas

Las siguientes verificaciones fueron efectuadas durante el desarrollo **en entorno local** con Postman, MySQL Workbench y la interfaz React.

| Prueba | Resultado observado |
|---|---|
| Registrar usuario nuevo | `201 Created` |
| Registrar de nuevo un correo existente | `409 Conflict` |
| Iniciar sesión con credenciales correctas | `200 OK` y token JWT |
| Crear ticket desde React | Registro persistido en MySQL |
| Listado de usuario común | Solo sus propios tickets (ejemplo: cuenta Prueba Autenticacion, ticket #20) |
| Listado de administrador | Todos los tickets presentes en esa instalación (11 al realizar la prueba) |
| Consultar ticket #20 como propietario | `200 OK` |
| Consultar ticket #20 como usuario ajeno | `403 Forbidden` |
| Consultar ticket #20 como administrador | `200 OK` |
| Consultar historial #20 como propietario o administrador | `200 OK` |
| Consultar historial ajeno como usuario común | `403 Forbidden` |
| Asignar técnico como administrador | `200 OK`, actualización en MySQL y movimiento de historial |
| Intentar asignar técnico sin permisos | `403 Forbidden` |
| Cambiar estado como técnico no asignado | `403 Forbidden` |
| Cambiar estado como técnico asignado | `200 OK`, cambio y movimiento en historial |
| Solicitar el mismo estado que ya tiene el ticket | `409 Conflict`, sin nuevo movimiento |
| Cambiar estado mediante selector de React | Interfaz actualizada y nuevo movimiento visible en el historial |
| Compilar el frontend con `npm run build` | Compilación exitosa con Vite 8.3.4; 30 módulos transformados |
| Instalar el esquema SQL en base independiente | Siete tablas y 16 registros maestros; sin usuarios/tickets de prueba |

El ticket **#20** se usó para verificar asignaciones, cambios de estado, controles de acceso e historial. Los datos, números de tickets y conteos pueden variar después de crear nuevas solicitudes o instalar una base limpia.

La compilación local más reciente produjo `dist/index.html` y los archivos CSS/JS correspondientes. El comando `npm run build` finalizó correctamente.

## 13. Consideraciones de seguridad

- Las contraseñas se almacenan como hashes bcrypt, nunca en texto plano.
- Los tokens JWT duran dos horas y se verifican en las rutas protegidas.
- Se comprueba que la cuenta esté activa.
- Los datos sensibles se configuran por variables de entorno.
- Los permisos de consulta, cambio de estado y asignación se aplican en el backend.
- Las actualizaciones de estados y los registros de historial se realizan de forma transaccional para evitar cambios parciales.
- La validación del técnico asignado se hace sobre el ticket consultado dentro de la transacción.

Esta es una implementación académica. Para un uso real en producción convendría añadir HTTPS, controles contra abuso, gestión y renovación de sesiones, políticas de contraseñas más completas, pruebas automatizadas y revisión de la configuración de despliegue.

## 14. Estado del despliegue y limitaciones

El código actualizado de TechDesk se encuentra en el repositorio principal:

- Repositorio actual: https://github.com/DaviidDL/TechDesk

Durante una etapa anterior del desarrollo se publicó una API en Render:

- API anterior: https://servicio-autenticacion-sena.onrender.com/
- Repositorio anterior: https://github.com/DaviidDL/servicio-autenticacion-sena

Estos enlaces anteriores se conservan como referencia de la evolución del proyecto. No constituyen evidencia de que la versión actual completa de TechDesk esté desplegada públicamente.

**Estos enlaces corresponden a una publicación anterior y no constituyen evidencia de que la versión actual completa de TechDesk esté desplegada públicamente.** La integración reciente de React, Node.js y MySQL se ha probado localmente. No se ha verificado un despliegue público completo con frontend y base de datos remota.

Otras limitaciones actuales:

- El token se mantiene en memoria; un recargo completo puede requerir iniciar sesión de nuevo.
- No existe una interfaz administrativa completa para crear roles privilegiados, gestionar usuarios o administrar cuentas.
- No se ha implementado una batería completa de pruebas automatizadas.
- La asignación de técnicos está disponible y probada mediante la API; no debe presentarse como un formulario administrativo completo en React.

Como mejoras futuras se contemplan un despliegue integral, pruebas automatizadas, administración de cuentas, notificaciones y mejoras de accesibilidad y seguridad.

## 15. Recomendaciones para la entrega académica

- Adjuntar código fuente del frontend y backend, `package.json` y archivos de bloqueo de dependencias.
- Incluir `techdesk_instalacion.sql` y `.env.example`.
- Incorporar capturas de las pruebas relevantes en Postman, React y MySQL Workbench.
- Documentar la arquitectura, el mapa de navegación y los diagramas requeridos por la evidencia.
- No entregar `.env`, `node_modules/`, contraseñas ni tokens JWT reales.
- Si se adjunta `dist/`, conservar también el código fuente para permitir la revisión de componentes y servicios.

## 16. Conclusión

El proyecto TechDesk permitió integrar interfaces React con servicios REST desarrollados en Node.js y una base de datos MySQL. Las pruebas locales verificaron la creación y consulta de tickets, los catálogos, el control de acceso según roles, la asignación de técnicos, la actualización de estados y el historial de movimientos. La separación entre rutas, controladores y servicios facilita la comprensión y el mantenimiento del código. El sistema constituye un prototipo académico funcional cuyo despliegue público completo y algunas herramientas administrativas quedan como posibles ampliaciones.
