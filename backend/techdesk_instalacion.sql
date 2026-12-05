-- TECHDESK | Instalacion de base de datos | GA8-220501096-AA1-EV01
-- Basado en la estructura real exportada desde MySQL Workbench (MySQL 8.0).
-- EJECUTAR SOLO EN UNA INSTANCIA DE PRUEBA O BASE DE DATOS NUEVA.
-- No contiene DROP TABLE ni usuarios, contrasenas, hashes o tickets de prueba.
-- Si ya existe una base techdesk con tablas, NO usar este script como migracion.
-- Las cuentas se crean mediante POST /api/auth/registro (rol Usuario por defecto).
-- Para asignar rol Tecnico a una cuenta de prueba, consultar README.

CREATE DATABASE IF NOT EXISTS `techdesk`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `techdesk`;

-- Tabla: roles
CREATE TABLE IF NOT EXISTS `roles` (
  `id_rol` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_rol`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tabla: estados
CREATE TABLE IF NOT EXISTS `estados` (
  `id_estado` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_estado`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tabla: categorias
CREATE TABLE IF NOT EXISTS `categorias` (
  `id_categoria` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_categoria`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tabla: prioridades
CREATE TABLE IF NOT EXISTS `prioridades` (
  `id_prioridad` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_prioridad`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tabla: usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `id_rol` int NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `apellido` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `email` (`email`),
  KEY `fk_usuarios_rol` (`id_rol`),
  CONSTRAINT `fk_usuarios_rol` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tabla: tickets
CREATE TABLE IF NOT EXISTS `tickets` (
  `id_ticket` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `id_tecnico` int DEFAULT NULL,
  `id_categoria` int NOT NULL,
  `id_prioridad` int NOT NULL,
  `id_estado` int NOT NULL,
  `titulo` varchar(100) NOT NULL,
  `descripcion` text NOT NULL,
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` datetime DEFAULT NULL,
  `fecha_cierre` datetime DEFAULT NULL,
  PRIMARY KEY (`id_ticket`),
  KEY `fk_ticket_usuario` (`id_usuario`),
  KEY `fk_ticket_tecnico` (`id_tecnico`),
  KEY `fk_ticket_categoria` (`id_categoria`),
  KEY `fk_ticket_prioridad` (`id_prioridad`),
  KEY `fk_ticket_estado` (`id_estado`),
  CONSTRAINT `fk_ticket_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`),
  CONSTRAINT `fk_ticket_estado` FOREIGN KEY (`id_estado`) REFERENCES `estados` (`id_estado`),
  CONSTRAINT `fk_ticket_prioridad` FOREIGN KEY (`id_prioridad`) REFERENCES `prioridades` (`id_prioridad`),
  CONSTRAINT `fk_ticket_tecnico` FOREIGN KEY (`id_tecnico`) REFERENCES `usuarios` (`id_usuario`),
  CONSTRAINT `fk_ticket_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tabla: historial_tickets
CREATE TABLE IF NOT EXISTS `historial_tickets` (
  `id_historial` int NOT NULL AUTO_INCREMENT,
  `id_ticket` int NOT NULL,
  `id_usuario` int NOT NULL,
  `accion` varchar(100) NOT NULL,
  `observacion` text,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_historial`),
  KEY `fk_historial_ticket` (`id_ticket`),
  KEY `fk_historial_usuario` (`id_usuario`),
  CONSTRAINT `fk_historial_ticket` FOREIGN KEY (`id_ticket`) REFERENCES `tickets` (`id_ticket`),
  CONSTRAINT `fk_historial_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Datos maestros verificados en MySQL Workbench.
-- Los IDs son necesarios para los estados y roles de la API.
INSERT IGNORE INTO `roles` (`id_rol`, `nombre`, `descripcion`) VALUES
(1, 'Usuario', 'Usuario solicitante'),
(2, 'Tecnico', 'Tecnico de soporte'),
(3, 'Administrador', 'Administrador del sistema');

INSERT IGNORE INTO `estados` (`id_estado`, `nombre`, `descripcion`) VALUES
(1, 'Abierto', 'Ticket creado por un usuario que aun no ha sido atendido'),
(2, 'En proceso', 'Ticket ya esta siendo gestionado por un tecnico'),
(3, 'Cerrado', 'Ticket gestionado y solucionado por un tecnico');

INSERT IGNORE INTO `categorias` (`id_categoria`, `nombre`, `descripcion`) VALUES
(1, 'Hardware', 'Fallas físicas en equipos, periféricos, componentes o cableado.'),
(2, 'Software y Aplicaciones', 'Errores, congelamientos o reinstalación de programas y sistemas.'),
(3, 'Redes y Conectividad', 'Problemas con WiFi, VPN, acceso a internet o carpetas compartidas.'),
(4, 'Cuentas y Accesos', 'Gestión de usuarios, restablecimiento de contraseñas y permisos.'),
(5, 'Seguridad Informática', 'Alertas de virus, phishing, bloqueos o incidentes de seguridad.'),
(6, 'Solicitudes de Servicio', 'Peticiones de nuevo software, hardware adicional o configuraciones.');

INSERT IGNORE INTO `prioridades` (`id_prioridad`, `nombre`, `descripcion`) VALUES
(1, 'Crítica', 'Impacto total en la operación; requiere atención inmediata.'),
(2, 'Alta', 'Afecta funciones clave sin detener por completo el servicio.'),
(3, 'Media', 'Incidencia moderada con alternativa o impacto parcial.'),
(4, 'Baja', 'Molestia menor, consultas o solicitudes estéticas sin urgencia.');

-- Comprobaciones de solo lectura al finalizar.
SHOW TABLES;
SELECT 'roles' AS catalogo, COUNT(*) AS registros FROM roles
UNION ALL SELECT 'estados', COUNT(*) FROM estados
UNION ALL SELECT 'categorias', COUNT(*) FROM categorias
UNION ALL SELECT 'prioridades', COUNT(*) FROM prioridades;
