-- =====================================================================
-- Sushipol — Base de datos MySQL (compatible con phpMyAdmin / XAMPP / MariaDB)
-- Cubre el frontend (sushipol-website/code/api.js) y el backend NestJS + Prisma.
--
-- Importar desde phpMyAdmin:  pestaña "Importar" → seleccionar este archivo.
-- O por consola:              mysql -u root -p < database/sushipol.sql
--
-- Los nombres de tabla coinciden con los modelos de prisma/schema.prisma,
-- de modo que `prisma db pull` / la app de NestJS funcionan sin cambios.
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- NOTA: No se ejecuta CREATE DATABASE / USE porque en hostings compartidos
-- (Hostinger, cPanel, etc.) el usuario no tiene privilegios para crear bases
-- ni cambiar de esquema. Selecciona tu base (ej. u149280080_sushipol) en
-- phpMyAdmin antes de importar este archivo.
--
-- Para entornos locales (XAMPP / MariaDB con root), descomenta estas líneas:
-- CREATE DATABASE IF NOT EXISTS `sushipol`
--   DEFAULT CHARACTER SET utf8mb4
--   COLLATE utf8mb4_unicode_ci;
-- USE `sushipol`;

-- ---------------------------------------------------------------------
-- Limpieza (orden inverso a las llaves foráneas)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `MenuItem`;
DROP TABLE IF EXISTS `MenuCategory`;
DROP TABLE IF EXISTS `Promo`;
DROP TABLE IF EXISTS `PromoBonus`;
DROP TABLE IF EXISTS `Review`;
DROP TABLE IF EXISTS `DeliveryZone`;
DROP TABLE IF EXISTS `DeliveryMeta`;
DROP TABLE IF EXISTS `Business`;
DROP TABLE IF EXISTS `Stats`;
DROP TABLE IF EXISTS `Schedule`;

-- =====================================================================
-- ESTRUCTURA
-- =====================================================================

-- Datos del negocio (1 registro). GET /business
CREATE TABLE `Business` (
  `id`             INT          NOT NULL AUTO_INCREMENT,
  `name`           VARCHAR(191) NOT NULL,
  `phone`          VARCHAR(191) NOT NULL,
  `location`       VARCHAR(191) NOT NULL,
  `address`        VARCHAR(191) NOT NULL,
  `email`          VARCHAR(191) NOT NULL,
  `lat`            DOUBLE       NOT NULL,
  `lng`            DOUBLE       NOT NULL,
  `paymentMethods` JSON         NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Métricas públicas de confianza (1 registro). GET /stats
CREATE TABLE `Stats` (
  `id`              INT    NOT NULL AUTO_INCREMENT,
  `rating`          DOUBLE NOT NULL,
  `ordersThisMonth` INT    NOT NULL,
  `repeatRate`      INT    NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categorías del menú. id = slug ("rolls", "tempura"...). Parte de GET /menu
CREATE TABLE `MenuCategory` (
  `id`        VARCHAR(191) NOT NULL,
  `label`     VARCHAR(191) NOT NULL,
  `sortOrder` INT          NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ítems del menú. Parte de GET /menu
CREATE TABLE `MenuItem` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `categoryId` VARCHAR(191) NOT NULL,
  `name`       VARCHAR(191) NOT NULL,
  `sub`        VARCHAR(191) NOT NULL,
  `price`      VARCHAR(191) NOT NULL,
  `tag`        VARCHAR(191) NULL,
  `tone`       VARCHAR(191) NOT NULL,
  `code`       VARCHAR(191) NOT NULL,
  `pieces`     VARCHAR(191) NOT NULL,
  `image`      VARCHAR(500) NULL,
  `sortOrder`  INT          NOT NULL,
  `available`  TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `MenuItem_categoryId_idx` (`categoryId`),
  CONSTRAINT `MenuItem_categoryId_fkey`
    FOREIGN KEY (`categoryId`) REFERENCES `MenuCategory` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Combos / promociones. GET /promos
CREATE TABLE `Promo` (
  `id`        INT          NOT NULL AUTO_INCREMENT,
  `code`      VARCHAR(191) NOT NULL,
  `tone`      VARCHAR(191) NOT NULL,
  `name`      VARCHAR(191) NOT NULL,
  `label`     VARCHAR(191) NOT NULL,
  `sub`       VARCHAR(191) NOT NULL,
  `oldPrice`  VARCHAR(191) NOT NULL,
  `price`     VARCHAR(191) NOT NULL,
  `tag`       VARCHAR(191) NOT NULL,
  `tagColor`  VARCHAR(191) NOT NULL,
  `servings`  VARCHAR(191) NOT NULL,
  `sortOrder` INT          NOT NULL,
  `active`    TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bonificación por monto (1 registro activo). GET /promos/bonus
CREATE TABLE `PromoBonus` (
  `id`        INT          NOT NULL AUTO_INCREMENT,
  `threshold` INT          NOT NULL,
  `text`      VARCHAR(191) NOT NULL,
  `sub`       VARCHAR(191) NOT NULL,
  `active`    TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reseñas de clientes. GET /reviews
CREATE TABLE `Review` (
  `id`        INT          NOT NULL AUTO_INCREMENT,
  `name`      VARCHAR(191) NOT NULL,
  `dist`      VARCHAR(191) NOT NULL,
  `stars`     DOUBLE       NOT NULL,
  `timeLabel` VARCHAR(191) NOT NULL,
  `text`      TEXT         NOT NULL,
  `sortOrder` INT          NOT NULL,
  `published` TINYINT(1)   NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Zonas de reparto. GET /delivery/zones
CREATE TABLE `DeliveryZone` (
  `id`        INT          NOT NULL AUTO_INCREMENT,
  `place`     VARCHAR(191) NOT NULL,
  `eta`       VARCHAR(191) NOT NULL,
  `fee`       VARCHAR(191) NOT NULL,
  `lat`       DOUBLE       NOT NULL,
  `lng`       DOUBLE       NOT NULL,
  `isHome`    TINYINT(1)   NOT NULL DEFAULT 0,
  `sortOrder` INT          NOT NULL,
  `active`    TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Metadatos de reparto (1 registro). GET /delivery/meta
CREATE TABLE `DeliveryMeta` (
  `id`          INT    NOT NULL AUTO_INCREMENT,
  `radiusKm`    DOUBLE NOT NULL,
  `contactCopy` TEXT   NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Horario semanal. 0=Dom ... 6=Sáb. Hora decimal: 00:30=0.5, 23:45=23.75
CREATE TABLE `Schedule` (
  `dayOfWeek` INT        NOT NULL,
  `openHour`  DOUBLE     NULL,
  `closeHour` DOUBLE     NULL,
  `isClosed`  TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`dayOfWeek`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- DATOS: este archivo sólo crea la estructura. Las tablas quedan vacías.
-- Para poblarlas, ejecutar `npm run prisma:seed` (usa prisma/seed.ts)
-- o agregar manualmente los INSERT que necesites.
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 1;
