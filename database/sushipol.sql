-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3306
-- Tiempo de generación: 03-07-2026 a las 23:37:19
-- Versión del servidor: 11.8.8-MariaDB-log
-- Versión de PHP: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `u149280080_sushipol`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `Business`
--

CREATE TABLE `Business` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `phone` varchar(191) NOT NULL,
  `location` varchar(191) NOT NULL,
  `address` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `lat` double NOT NULL,
  `lng` double NOT NULL,
  `paymentMethods` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`paymentMethods`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `Business`
--

INSERT INTO `Business` (`id`, `name`, `phone`, `location`, `address`, `email`, `lat`, `lng`, `paymentMethods`) VALUES
(7, 'Sushipol', '56937545569', 'El Bosque, Santiago', 'Av. Padre Hurtado 11515, El Bosque', 'hola@sushipol.cl', -33.5817, -70.6783, '[\"efectivo\",\"transferencia\",\"tarjeta\"]');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `CookieConsent`
--

CREATE TABLE `CookieConsent` (
  `id` int(11) NOT NULL,
  `consentId` varchar(36) NOT NULL,
  `action` varchar(12) NOT NULL,
  `preferences` tinyint(1) NOT NULL DEFAULT 0,
  `analytics` tinyint(1) NOT NULL DEFAULT 0,
  `marketing` tinyint(1) NOT NULL DEFAULT 0,
  `policyVersion` varchar(20) NOT NULL,
  `userAgent` varchar(255) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `CookieConsent`
--

INSERT INTO `CookieConsent` (`id`, `consentId`, `action`, `preferences`, `analytics`, `marketing`, `policyVersion`, `userAgent`, `createdAt`) VALUES
(1, '68c45f81-6a33-494f-8a21-0d89cb681445', 'accept_all', 1, 1, 1, '1.0', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; es-CL) WindowsPowerShell/5.1.26100.8737', '2026-07-03 22:43:12.943'),
(2, '68c45f81-6a33-494f-8a21-0d89cb681445', 'custom', 0, 1, 0, '1.0', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; es-CL) WindowsPowerShell/5.1.26100.8737', '2026-07-03 22:43:14.755'),
(3, '68c45f81-6a33-494f-8a21-0d89cb681445', 'reject_all', 0, 0, 0, '1.0', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; es-CL) WindowsPowerShell/5.1.26100.8737', '2026-07-03 22:43:16.177'),
(4, '187286b6-ad8b-47eb-a6fa-f6d8e15c95ff', 'custom', 0, 0, 0, '1.0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36 Edg/149.0.0.0', '2026-07-03 23:36:24.876');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `DeliveryMeta`
--

CREATE TABLE `DeliveryMeta` (
  `id` int(11) NOT NULL,
  `radiusKm` double NOT NULL,
  `contactCopy` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `DeliveryMeta`
--

INSERT INTO `DeliveryMeta` (`id`, `radiusKm`, `contactCopy`) VALUES
(7, 5.4, '¿Tu dirección está fuera de la zona? Escríbenos por WhatsApp — coordinamos un valor especial.');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `DeliveryZone`
--

CREATE TABLE `DeliveryZone` (
  `id` int(11) NOT NULL,
  `place` varchar(191) NOT NULL,
  `eta` varchar(191) NOT NULL,
  `fee` varchar(191) NOT NULL,
  `lat` double NOT NULL,
  `lng` double NOT NULL,
  `isHome` tinyint(1) NOT NULL DEFAULT 0,
  `sortOrder` int(11) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `DeliveryZone`
--

INSERT INTO `DeliveryZone` (`id`, `place`, `eta`, `fee`, `lat`, `lng`, `isHome`, `sortOrder`, `active`) VALUES
(25, 'El Bosque (centro)', '25–35 min', '$1.500', -33.5817, -70.6783, 1, 1, 1),
(26, 'San Bernardo (norte)', '35–45 min', '$2.500', -33.5926, -70.7028, 0, 2, 1),
(27, 'La Cisterna (sur)', '35–45 min', '$2.500', -33.535, -70.662, 0, 3, 1),
(28, 'La Pintana (oriente)', '40–50 min', '$2.900', -33.5871, -70.6326, 0, 4, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `MenuCategory`
--

CREATE TABLE `MenuCategory` (
  `id` varchar(191) NOT NULL,
  `label` varchar(191) NOT NULL,
  `sortOrder` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `MenuCategory`
--

INSERT INTO `MenuCategory` (`id`, `label`, `sortOrder`) VALUES
('rolls', 'Rolls', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `MenuItem`
--

CREATE TABLE `MenuItem` (
  `id` int(11) NOT NULL,
  `categoryId` varchar(191) NOT NULL,
  `name` varchar(191) NOT NULL,
  `sub` varchar(191) NOT NULL,
  `price` varchar(191) NOT NULL,
  `tag` varchar(191) DEFAULT NULL,
  `tone` varchar(191) NOT NULL,
  `code` varchar(191) NOT NULL,
  `pieces` varchar(191) NOT NULL,
  `image` varchar(500) DEFAULT NULL,
  `sortOrder` int(11) NOT NULL,
  `available` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `MenuItem`
--

INSERT INTO `MenuItem` (`id`, `categoryId`, `name`, `sub`, `price`, `tag`, `tone`, `code`, `pieces`, `image`, `sortOrder`, `available`) VALUES
(16, 'rolls', 'Ceviche Rolls mixto exquisito', 'Mix de ceviche envuelto en roll — sabor fresco y cítrico', '$8.500', '★', 'crimson', 'R·07', '10 piezas', 'https://res.cloudinary.com/dpvyteifu/image/upload/v1779559003/f539bcc5-ccd9-4162-8085-ff80bef5f752_j8leim.jpg', 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `Promo`
--

CREATE TABLE `Promo` (
  `id` int(11) NOT NULL,
  `code` varchar(191) NOT NULL,
  `tone` varchar(191) NOT NULL,
  `name` varchar(191) NOT NULL,
  `label` varchar(191) NOT NULL,
  `sub` varchar(191) NOT NULL,
  `oldPrice` varchar(191) NOT NULL,
  `price` varchar(191) NOT NULL,
  `tag` varchar(191) NOT NULL,
  `tagColor` varchar(191) NOT NULL,
  `servings` varchar(191) NOT NULL,
  `sortOrder` int(11) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `Promo`
--

INSERT INTO `Promo` (`id`, `code`, `tone`, `name`, `label`, `sub`, `oldPrice`, `price`, `tag`, `tagColor`, `servings`, `sortOrder`, `active`) VALUES
(19, 'P·01', 'crimson', 'Combo Hanami', '30 piezas mix', 'Salmón, kanikama, palta · panko + ciboulette', '$18.900', '$13.990', 'Más pedido', 'red', '2 personas', 1, 1),
(20, 'P·02', 'ember', 'Combo Sakura', '50 piezas premium', 'Doble variedad · acevichado + furay + tempura', '$28.900', '$21.990', '−24%', 'red', '3–4 personas', 2, 1),
(21, 'P·03', 'gold', 'Combo Familia', 'Familiar 90 piezas', 'Mix completo · incluye salsas + palitos × 4', '$46.900', '$36.990', 'Ahorra $9.910', 'gold', '5–6 personas', 3, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `PromoBonus`
--

CREATE TABLE `PromoBonus` (
  `id` int(11) NOT NULL,
  `threshold` int(11) NOT NULL,
  `text` varchar(191) NOT NULL,
  `sub` varchar(191) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `PromoBonus`
--

INSERT INTO `PromoBonus` (`id`, `threshold`, `text`, `sub`, `active`) VALUES
(7, 25000, 'Pedidos sobre $25.000 — palitos hashi de regalo', 'Solo hoy · mientras dure el stock', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `Review`
--

CREATE TABLE `Review` (
  `id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `dist` varchar(191) NOT NULL,
  `stars` double NOT NULL,
  `timeLabel` varchar(191) NOT NULL,
  `text` text NOT NULL,
  `sortOrder` int(11) NOT NULL,
  `published` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `avatar` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `Review`
--

INSERT INTO `Review` (`id`, `name`, `dist`, `stars`, `timeLabel`, `text`, `sortOrder`, `published`, `createdAt`, `avatar`) VALUES
(23, 'Erika R.', 'El Bosque · vía WhatsApp', 5, 'hace 1 mes', 'Compramos sushi muy seguido y son muy ricos, vienen bien armados y tienen un sabor diez de diez.', 1, 1, '2026-07-03 23:36:26.052', NULL),
(24, 'Jonathan A.', 'El Bosque · vía WhatsApp', 5, 'hace 1 semana', 'Pedí el combo de 50 para un cumpleaños. Llegó perfecto, bien montado, presentación 10/10. Repetimos.', 2, 1, '2026-07-03 23:36:26.052', NULL),
(25, 'Daniel Q.', 'El Bosque · vía WhatsApp', 5, 'hace 11 meses', 'Muy rico', 3, 1, '2026-07-03 23:36:26.052', NULL),
(26, 'Fran Rossi', 'Entrega a domicilio · vía Google', 5, 'hace 1 mes', 'Llevo comprando varios meses aquí y siempre vuelvo ya que son uno de los pocos locales con opciones vegetarianas y que son ricas, siempre han respondido bien y el pedido me suele llegar con delivery bastante rápido. He probado promos frías y calientes y todo muy rico siempre, full recomiendo', 4, 1, '2026-07-03 23:36:26.052', 'assets/reviews/fran-rossi.png'),
(27, 'Minimarket y botilleria Ramirez y Jara Limitada', 'Entrega a domicilio · vía Google', 5, 'hace 1 año', 'Muy sabrosos y frescos, totalmente recomendados', 5, 1, '2026-07-03 23:36:26.052', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `Schedule`
--

CREATE TABLE `Schedule` (
  `dayOfWeek` int(11) NOT NULL,
  `openHour` double DEFAULT NULL,
  `closeHour` double DEFAULT NULL,
  `isClosed` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `Schedule`
--

INSERT INTO `Schedule` (`dayOfWeek`, `openHour`, `closeHour`, `isClosed`) VALUES
(0, 17, 23, 0),
(1, 17, 24, 0),
(2, NULL, NULL, 1),
(3, 17, 24, 0),
(4, 17, 24, 0),
(5, 17, 25, 0),
(6, 17, 25, 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `Stats`
--

CREATE TABLE `Stats` (
  `id` int(11) NOT NULL,
  `rating` double NOT NULL,
  `ordersThisMonth` int(11) NOT NULL,
  `repeatRate` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `Stats`
--

INSERT INTO `Stats` (`id`, `rating`, `ordersThisMonth`, `repeatRate`) VALUES
(7, 4.4, 312, 98);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `Business`
--
ALTER TABLE `Business`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `CookieConsent`
--
ALTER TABLE `CookieConsent`
  ADD PRIMARY KEY (`id`),
  ADD KEY `CookieConsent_consentId_createdAt_idx` (`consentId`,`createdAt`);

--
-- Indices de la tabla `DeliveryMeta`
--
ALTER TABLE `DeliveryMeta`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `DeliveryZone`
--
ALTER TABLE `DeliveryZone`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `MenuCategory`
--
ALTER TABLE `MenuCategory`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `MenuItem`
--
ALTER TABLE `MenuItem`
  ADD PRIMARY KEY (`id`),
  ADD KEY `MenuItem_categoryId_idx` (`categoryId`);

--
-- Indices de la tabla `Promo`
--
ALTER TABLE `Promo`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `PromoBonus`
--
ALTER TABLE `PromoBonus`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `Review`
--
ALTER TABLE `Review`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `Schedule`
--
ALTER TABLE `Schedule`
  ADD PRIMARY KEY (`dayOfWeek`);

--
-- Indices de la tabla `Stats`
--
ALTER TABLE `Stats`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `Business`
--
ALTER TABLE `Business`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `CookieConsent`
--
ALTER TABLE `CookieConsent`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `DeliveryMeta`
--
ALTER TABLE `DeliveryMeta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `DeliveryZone`
--
ALTER TABLE `DeliveryZone`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT de la tabla `MenuItem`
--
ALTER TABLE `MenuItem`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `Promo`
--
ALTER TABLE `Promo`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `PromoBonus`
--
ALTER TABLE `PromoBonus`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `Review`
--
ALTER TABLE `Review`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT de la tabla `Stats`
--
ALTER TABLE `Stats`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `MenuItem`
--
ALTER TABLE `MenuItem`
  ADD CONSTRAINT `MenuItem_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `MenuCategory` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
