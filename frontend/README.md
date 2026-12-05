# TechDesk — Frontend React

## 1. Descripción

TechDesk es un sistema de gestión de tickets de soporte técnico desarrollado como parte del programa Análisis y Desarrollo de Software (ADSO) del SENA.

Este repositorio contiene el **frontend**, desarrollado con React y Vite. Permite registrar usuarios, iniciar sesión, consultar y crear tickets, buscar y filtrar solicitudes, visualizar estadísticas y consultar el historial de movimientos. Los usuarios autorizados pueden cambiar el estado de los tickets mediante un selector.

El frontend se comunica mediante HTTP con una API REST desarrollada con Node.js y Express. La API gestiona la autenticación, los permisos y la persistencia de información en MySQL.

## 2. Tecnologías utilizadas

- React y JavaScript.
- Vite para desarrollo y compilación.
- HTML y CSS para la interfaz.
- API REST y JSON para intercambiar información.
- JSON Web Tokens (JWT) para las solicitudes autenticadas.

## 3. Requisitos

- Node.js y npm instalados.
- Un navegador web actualizado.
- Código fuente del frontend.
- Backend de TechDesk configurado y ejecutándose.
- MySQL con las tablas y catálogos iniciales preparados mediante `techdesk_instalacion.sql`, incluido en el backend.

Para instalar y configurar el backend, consultar su propio `README.md`.

## 4. Instalación

Abrir una terminal en la carpeta `frontend` y ejecutar:

```bash
npm install
```

Las dependencias se instalan a partir de `package.json` y `package-lock.json`.

## 5. Ejecución en desarrollo

1. Verificar que MySQL esté en ejecución y que el backend de TechDesk funcione en `http://localhost:3000`.
2. Abrir una terminal en la carpeta `frontend`.
3. Ejecutar:

   ```bash
   npm run dev
   ```

4. Abrir en el navegador `http://localhost:5173` (o la dirección que indique Vite).

Durante el desarrollo, `vite.config.js` utiliza un proxy para dirigir las peticiones `/api` al backend local. Por esta razón, **el backend debe estar encendido** para iniciar sesión y consultar tickets.

## 6. Registro, inicio de sesión y cierre de sesión

La interfaz incluye páginas independientes de **registro** y **inicio de sesión**.

- **Registro:** envía los datos del formulario al endpoint `POST /api/auth/registro`. Las cuentas creadas mediante este flujo reciben el rol **Usuario** por defecto.
- **Inicio de sesión:** envía las credenciales a `POST /api/auth/login`. Cuando son correctas, la API devuelve información del usuario y un token JWT.
- **Sesión:** React mantiene el token en memoria y lo envía en las solicitudes protegidas mediante `Authorization: Bearer TU_TOKEN_JWT`.
- **Cierre de sesión:** permite salir del sistema y regresar a la pantalla de acceso.

El token tiene una duración definida por el backend (en las pruebas locales, dos horas). Como la sesión se mantiene en memoria, al recargar completamente la página puede ser necesario iniciar sesión otra vez. El frontend no incorpora renovación automática del token.

## 7. Funcionalidades principales

### 7.1. Dashboard

Después de iniciar sesión se muestra el panel principal, que identifica al usuario autenticado y su rol. El dashboard ofrece un resumen de los tickets disponibles para esa cuenta.

### 7.2. Consulta y creación de tickets

La interfaz permite:

- Consultar los tickets devueltos por la API.
- Crear solicitudes de soporte, indicando título, descripción, categoría y prioridad.
- Obtener las categorías y prioridades desde los catálogos de MySQL, a través de la API.
- Buscar tickets y filtrarlos según su estado.
- Actualizar la tabla después de crear o modificar una solicitud.

Los usuarios con rol **Usuario** solo consultan sus propios tickets. Los roles **Técnico** y **Administrador** pueden consultar los tickets de acuerdo con las reglas implementadas en el backend.

### 7.3. Selector de estados

Los usuarios autorizados cuentan con un selector para elegir un nuevo estado: **Pendiente** (en la base de datos, `Abierto`), **En proceso** o **Resuelto** (en la base de datos, `Cerrado`).

El botón **Guardar estado** solo se habilita cuando se elige un valor diferente del estado actual. Al guardar, React llama a `PUT /api/tickets/:id/estado` y vuelve a consultar los tickets para actualizar su presentación y las estadísticas.

El Administrador puede cambiar el estado de los tickets. Un Técnico solo puede cambiar el estado de los tickets que tiene asignados. El rol Usuario no dispone de esta acción. Estas reglas se validan en el backend; ocultar controles en React no sustituye la autorización del servidor.

### 7.4. Historial de movimientos

Cada ticket ofrece la opción **Ver historial**. La interfaz consulta `GET /api/tickets/:id/historial` y presenta los movimientos almacenados, como cambios de estado y asignaciones de técnico, junto con sus datos asociados.

El historial se registra en el backend. El frontend se encarga de mostrarlo, no de escribir directamente en MySQL.

### 7.5. Estadísticas y búsqueda

Las tarjetas del dashboard muestran el total de tickets disponibles y los conteos por estado. Los valores se calculan a partir de los tickets que recibe la sesión autenticada.

La tabla permite búsqueda y filtros para facilitar la localización de solicitudes.

### 7.6. Permisos según el rol

| Función | Usuario | Técnico | Administrador |
|---|---|---|---|
| Registrarse e iniciar sesión | Sí | Sí | Sí |
| Consultar tickets | Solo los propios | Según permisos del backend | Según permisos del backend |
| Crear tickets | Sí | Sí | Sí |
| Consultar historial | De los tickets que puede consultar | Según permisos del backend | Según permisos del backend |
| Cambiar estados | No | Solo tickets asignados | Sí |

La **asignación de técnicos** existe como endpoint del backend (`PUT /api/tickets/:id/asignar`, restringido al Administrador) y fue probada con Postman. **No se presenta como una pantalla administrativa implementada en este frontend.**

## 8. Organización del código

La organización principal del frontend es la siguiente:

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Login.css
│   │   ├── Notification.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatsCards.jsx
│   │   ├── TicketForm.jsx
│   │   ├── TicketHistorial.jsx
│   │   └── TicketList.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── Login.jsx
│   │   └── Registro.jsx
│   ├── services/
│   │   ├── catalogoService.js
│   │   └── ticketService.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

La carpeta `pages` reúne las vistas principales. La carpeta `components` contiene elementos reutilizables de la interfaz. La carpeta `services` centraliza las solicitudes HTTP. `App.jsx` coordina el estado de la aplicación, la autenticación y las operaciones que se comparten entre componentes.

La estructura mostrada corresponde a los archivos principales revisados durante el desarrollo; pueden existir otros archivos propios de la configuración de Vite.

## 9. Comunicación con el backend

Los servicios del frontend hacen solicitudes a la API REST. Entre los endpoints utilizados se encuentran:

| Método | Endpoint | Uso desde React |
|---|---|---|
| `POST` | `/api/auth/registro` | Crear cuenta |
| `POST` | `/api/auth/login` | Iniciar sesión |
| `GET` | `/api/tickets` | Consultar tickets |
| `POST` | `/api/tickets` | Crear ticket |
| `PUT` | `/api/tickets/:id/estado` | Actualizar estado |
| `GET` | `/api/tickets/:id/historial` | Consultar movimientos |
| `GET` | `/api/categorias` | Cargar categorías |
| `GET` | `/api/prioridades` | Cargar prioridades |
| `GET` | `/api/estados` | Cargar estados del selector |

Las restricciones de acceso y las validaciones de negocio son responsabilidad del backend. Para obtener la lista completa de endpoints, incluidos los utilizados desde Postman, consultar el README del backend.

## 10. Compilación y vista previa

En la carpeta `frontend`, ejecutar:

```bash
npm run build
```

Vite genera los recursos compilados en `dist/`. La compilación local más reciente terminó correctamente con **Vite 8.3.4**, procesando **30 módulos**.

Para probar la versión compilada localmente:

```bash
npm run preview
```

Abrir la URL que indique Vite, normalmente `http://localhost:4173`. La vista previa necesita acceso a una API operativa. El éxito de `npm run build` por sí solo no demuestra que exista un despliegue público funcional.

## 11. Pruebas realizadas

Durante el desarrollo se verificaron en el entorno local las siguientes funciones:

- Registro e inicio de sesión mediante la API.
- Consulta y creación de tickets desde React, con persistencia en MySQL.
- Consulta de catálogos para categorías, prioridades y estados.
- Visualización de datos de acuerdo con el rol del usuario.
- Restricción de la acción de cambiar estado para usuarios sin autorización.
- Cambio de estado mediante el selector, incluida la deshabilitación del botón cuando no hay cambios.
- Actualización de la tabla y estadísticas después de guardar un estado.
- Consulta del historial desde React, con registros de asignación de técnico y cambios de estado.
- Compilación de producción mediante `npm run build` sin errores.

**Prueba de integración reciente:** un Administrador cambió el ticket **#20** de `Cerrado` a `En proceso` desde React. La interfaz mostró la confirmación de actualización en MySQL, actualizó el dashboard y volvió a deshabilitar el botón. Después se consultó el historial del ticket y se comprobó que el movimiento aparecía junto con los registros anteriores.

Las comprobaciones de asignación de técnicos y autorizaciones específicas también se realizaron desde Postman sobre el backend, y se detallan en su documentación.

## 12. Alcance y limitaciones

- La integración entre React, Node.js, Express y MySQL se ha probado **localmente**.
- No se ha verificado como sistema completo un despliegue público del frontend y una base de datos MySQL remota.
- El token JWT se mantiene en memoria y no se renueva automáticamente.
- La asignación de técnicos y la administración de roles no cuentan todavía con una pantalla propia en este frontend, aunque existen funciones protegidas en la API para asignar técnicos.
- La información del dashboard corresponde a los tickets que puede consultar la cuenta autenticada; no debe interpretarse necesariamente como una estadística global para todos los roles.

## 13. Seguridad

- El frontend envía credenciales y tokens a la API, pero **no debe incluir** contraseñas de MySQL ni el secreto `JWT_SECRET`.
- El backend verifica los JWT, el estado de las cuentas y los permisos de cada operación.
- Las opciones visibles según el rol son una ayuda de interfaz, no una barrera de seguridad por sí solas.
- Para despliegues públicos se requieren HTTPS, configuración segura del servidor y controles apropiados de sesión y acceso.

## 14. Conclusión

El frontend de TechDesk permite gestionar solicitudes de soporte técnico con una interfaz React conectada a datos reales de MySQL por medio de una API REST. Durante el desarrollo se separaron las páginas, los componentes reutilizables y los servicios HTTP para organizar mejor el código.

Las pruebas locales demostraron el registro y acceso de usuarios, la creación y consulta de tickets, el control de acciones por rol, el cambio de estados y la consulta de movimientos del historial. Este trabajo permitió aplicar conocimientos adquiridos en el programa Análisis y Desarrollo de Software (ADSO) del SENA.
