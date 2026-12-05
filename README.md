
# TechDesk — Sistema de Gestión de Tickets

Proyecto desarrollado durante la formación en Análisis y Desarrollo de Software (ADSO) del SENA.

TechDesk es una aplicación web para registrar, consultar y gestionar solicitudes de soporte técnico. Integra un frontend en React, una API REST en Node.js y Express, y una base de datos MySQL.

## Tecnologías utilizadas

- React y Vite
- JavaScript
- Node.js y Express
- MySQL
- JWT y bcrypt
- Git y GitHub
- Postman

## Funcionalidades

- Registro de nuevos usuarios.
- Inicio y cierre de sesión.
- Autenticación mediante JWT.
- Control de acceso según los roles Usuario, Técnico y Administrador.
- Creación y consulta de tickets de soporte.
- Consulta individual de tickets mediante la API.
- Actualización del estado de las solicitudes.
- Asignación de técnicos mediante la API REST.
- Registro y consulta del historial de movimientos.
- Búsqueda y filtros de tickets.
- Dashboard con estadísticas actualizadas.
- Consulta de categorías, prioridades y estados desde MySQL.

## Arquitectura del proyecto

El proyecto está organizado en dos módulos principales:

### Backend

La carpeta `backend/` contiene la API REST desarrollada con Node.js y Express.

Su código está dividido en:

- `config/`: conexión a MySQL.
- `routes/`: definición de endpoints.
- `controllers/`: procesamiento de solicitudes HTTP.
- `services/`: lógica de negocio y consultas SQL.
- `middlewares/`: autenticación y protección de rutas.

### Frontend

La carpeta `frontend/` contiene la interfaz desarrollada con React y Vite.

Incluye páginas independientes de registro, inicio de sesión y dashboard, componentes reutilizables y servicios para comunicarse con la API.

## Instalación

### 1. Base de datos

Desde MySQL Workbench, ejecutar el archivo:

`backend/techdesk_instalacion.sql`

El script prepara la base de datos `techdesk`, sus siete tablas y los catálogos iniciales.

Se recomienda ejecutarlo únicamente sobre una instalación nueva.

### 2. Backend

Abrir una terminal en `backend/` y ejecutar:

```bash
npm ci
```

Crear un archivo `.env` utilizando `.env.example` como referencia y configurar la conexión a MySQL y la clave JWT.

Iniciar el servidor:

```bash
npm start
```

La API estará disponible en `http://localhost:3000`.

### 3. Frontend

Abrir otra terminal en `frontend/` y ejecutar:

```bash
npm ci
npm run dev
```

Abrir `http://localhost:5173` en el navegador.

## Servicios web

La API implementa endpoints para autenticación, gestión de tickets, asignación de técnicos, historial y consulta de catálogos.

La documentación técnica se encuentra en:

`backend/README.md`

## Roles y permisos

- **Usuario:** puede registrar solicitudes y consultar sus propios tickets.
- **Técnico:** puede consultar tickets y actualizar los estados de aquellos que tenga asignados.
- **Administrador:** puede consultar todos los tickets, asignar técnicos y gestionar estados.

La autorización se valida en el backend mediante JWT y consultas a MySQL.

## Pruebas realizadas

El proyecto fue probado localmente mediante Postman, React y MySQL Workbench.

Se verificaron el registro e inicio de sesión, las restricciones por roles, la creación y consulta de tickets, la actualización de estados, la asignación de técnicos y el historial de movimientos.

También se comprobaron la instalación de dependencias, la compilación del frontend y su análisis estático.

## Evolución del proyecto

TechDesk comenzó con un servicio de autenticación desarrollado en Java y Spring Boot.

Posteriormente se migró a Node.js y Express, se integró MySQL y se amplió el sistema con autenticación JWT, permisos por roles, gestión de tickets e historial.

Esta versión reúne el frontend y backend actualizados en un único repositorio.

## Documentación adicional

- `backend/README.md`: instalación, seguridad y endpoints.
- `frontend/README.md`: estructura, componentes y funcionamiento de React.
- `backend/techdesk_instalacion.sql`: estructura de la base de datos.

## Estado del proyecto

TechDesk es un prototipo académico funcional, cuya integración completa se ha comprobado en un entorno local.

El despliegue público integral con una base de datos MySQL remota no ha sido verificado.
