/**
 * Carta completa de Sushipol — transcrita textualmente de los flyers oficiales.
 * Se inyecta en el system prompt de Sushibot (chat.service.ts) para que pueda
 * responder precios y composiciones de TODO el catálogo, no solo del menú
 * curado que muestra el sitio web.
 *
 * Mantener sincronizada con los flyers cuando cambien precios.
 */

export const GLOSARIO_SUSHIPOL = `
GLOSARIO (usar al interpretar pedidos):
- "Rolls" y "sushi" son sinónimos en nuestra carta.
- Un HAND ROLL va FRITO y SIN CORTAR (pieza única para comer en mano).
- "Furay" = apanado/frito. "En panko" = apanado en panko frito.
- Numeración: cada ítem tiene su número de carta (ej: "el 27" = Hot Sake).
`.trim();

export const CARTA_SUSHIPOL = `
=== PROMOS MIXTAS ===
PROMO 01 — 20 piezas mixtas — $8.000:
  10 en panko (pollo, queso, cebollín) + 10 envueltas en sésamo (pollo, queso, palta)
PROMO 02 — 25 piezas mixtas — $9.000:
  10 en panko (pollo, queso, cebollín) + 10 envueltos en palta (pollo, queso, palta) + 5 onigiris cheese (bolitas de arroz, queso)
PROMO 03 — 30 piezas mixtas — $12.000:
  10 en panko (pollo, queso, cebollín) + 10 envueltos en palta (pollo, queso, palta) + 10 envueltos en queso (camarón, palta)
PROMO 08 — 80 piezas mixtas — $28.000:
  10 en panko (pollo, queso, cebollín) + 10 en panko (kanikama, queso, cebollín) + 10 en panko (camarón, queso, cebollín) + 10 en panko (champiñón, queso, cebollín) + 10 envuelto en palta (salmón, queso, palta) + 10 envuelto en salmón (camarón furay, queso, cebollín) + 10 envuelto en queso (pollo, palta, pimentón) + 10 envuelto en sésamo (camarón, palta, queso)
PROMO 10 — 100 piezas mixtas — $35.000:
  10 en panko (pollo, queso, cebollín) + 10 en panko (kanikama, queso, cebollín) + 10 en panko (camarón, queso, cebollín) + 10 en panko (salmón, queso, cebollín) + 10 en panko (bolitas de arroz, queso) + 10 envueltos en salmón (camarón furay, queso, cebollín) + 10 envueltos en palta (salmón, queso, palta) + 10 envueltos en queso (pollo, palta, pimentón) + 10 envueltos en sésamo (pollo, queso, palta) + 10 california (kanikama furay, palta, queso)

=== PROMOS FRITAS ===
PROMO 11 — 20 piezas fritas — $9.000:
  5 pollo + 5 kanikama + 5 camarón + 5 salmón (todas con queso y cebollín)
PROMO 12 — 30 piezas fritas — $13.500:
  10 pollo + 10 kanikama + 10 camarón (todas con queso y cebollín)
PROMO 13 — 40 piezas fritas — $16.500:
  10 pollo + 10 kanikama + 10 camarón + 10 salmón (todas con queso y cebollín)

=== PROMOS PREMIUM ===
PROMO 14 — 40 piezas premium — $17.000:
  10 envueltos en salmón (camarón, queso, cebollín) + 10 envueltos en palta (salmón, queso, palta) + 10 envueltos en queso (camarón, palta) + 10 panko (pollo teriyaki, queso, cebollín)
PROMO 15 — 60 piezas premium — $22.000:
  10 envueltos en salmón (camarón, queso, palta) + 10 envueltos en palta (pollo, queso, palta) + 10 envueltos en queso (salmón, palta) + 10 en panko (kanikama, queso, cebollín) + 10 en panko (pollo, queso, cebollín) + 10 en panko (camarón, queso, cebollín)

=== PROMOS TODO POLLO ===
PROMO 18 — 40 piezas todo pollo — $16.500:
  20 en panko (pollo, queso, cebollín) + 10 envueltos en palta (pollo, queso, palta) + 10 envueltos en sésamo o ciboulette (pollo, queso, palta)
PROMO 19 — 50 piezas todo pollo fritas — $18.000:
  30 en panko (pollo, queso, cebollín) + 20 en panko (pollo, queso, palta)

=== SUSHI BURGER ===
11. Pollo — $7.990: base arroz, queso, palta, cebollín, pollo, papas fritas
12. Ebi y Saka — $8.990: base arroz, queso, palta, cebollín, camarón, salmón, papas fritas

=== HAND ROLLS (fritos, sin cortar) ===
Base de queso crema y cebollín:
13. Pollo — $3.500
14. Camarón — $4.000
15. Kanikama — $3.000
16. Vegetariano — $3.000
17. Salmón — $4.000
18. Carne — $4.000
Base de queso crema y palta:
19. Pollo — $4.000
20. Camarón — $4.500
21. Kanikama — $3.500
22. Vegetariano — $3.500
23. Salmón — $4.500
24. Carne — $4.500

=== ROLLS HOT FRITOS ===
25. Hot Ebi — $5.000: camarón, queso y cebollín
26. Hot Tory — $5.000: pollo, queso, cebollín
27. Hot Sake — $5.000: salmón fresco, queso, cebollín
28. Hot Veggie — $5.000: champiñón, queso, cebollín
29. Hot Tory Especial — $5.200: camarón, queso, cebollín, envuelto en pollo
30. Beef Tempura — $5.500: carne, queso, cebollín
31. Tori Especial — $5.200: pollo, queso, cebollín, envuelto en pollo apanado
32. Nori Especial — $5.000: camarón, salmón, queso, envuelto en alga nori apanado
33. Sake Tempura — $5.300: salmón, queso, cebollín, envuelto en salmón

=== ROLLS SIN ARROZ (oriental) ===
34. Tory Rolls — $6.500: pollo teriyaki, queso, champiñón, cebollín, envuelto en pollo
35. Sake Ebi Furay — $6.500: camarón, salmón, queso, cebollín, envuelto en salmón apanado
36. Ebi Sake Rolls — $6.500: camarón, salmón, queso, palta, envuelto en palta
37. Supremo Rolls — $6.500: pollo furay, camarón, queso mantecoso, cebollín, envuelto en pollo apanado
38. Rolls Cheese — $6.500: camarón, salmón, palta, envuelto en queso
39. Sake Ebi Furay — $6.500: camarón apanado, salmón, queso, palta, ciboulette, envuelto en salmón

=== CALIFORNIA ROLLS (envueltos en sésamo o ciboulette) ===
40. Ebi Rolls — $5.000: camarón, queso, palta
41. Tory Rolls — $5.000: pollo teriyaki, queso, palta
42. Sake Rolls — $5.000: salmón, queso, palta
43. Veggie Rolls — $5.000: champiñón, queso, palta
44. Tory Furay — $5.000: pollo apanado, queso, cebollín
45. Sake Furay — $5.000: salmón apanado, queso, cebollín
46. Beef Carne — $5.000: carne, queso, palta
47. Sake Ebi — $5.500: camarón, salmón, queso
48. Ebi Tempura — $5.000: camarón furay, queso, cebollín

=== HOSOMAKI (envueltos en nori) ===
49. Maki Sake Cheese — $4.500: salmón, queso, palta
50. Maki Pol — $4.500: salmón, camarón, queso
51. Maki Ebi Cheese — $4.500: camarón, queso, palta
52. Maki Sake Hot — $4.500: salmón, queso, cebollín, apanado
53. Maki Tory Hot — $4.500: pollo, queso, cebollín, apanado

=== AVOCADOS (envueltos en palta) ===
54. Ebi Rolls — $5.000: camarón, queso, palta
55. Tory Rolls — $5.000: pollo teriyaki, queso, palta
56. Sake Rolls — $5.000: salmón, queso, palta
57. Veggie Rolls — $5.000: champiñón, queso, palta
58. Tory Furay — $5.000: pollo apanado, queso, cebollín
59. Sake Furay — $5.000: salmón apanado, queso, cebollín
60. Sake Ebi — $5.200: salmón, camarón, queso
61. Ebi Furay — $5.000: camarón furay, queso, cebollín
62. Beef Avocado — $5.200: carne, queso, palta

=== ESPECIALES DE LA CASA ===
Sushi Ceviche mixto exquisito — $8.500: mix de ceviche envuelto en roll, sabor fresco y cítrico
Sake acevichado — $7.000: camarón, palta, queso, envuelto en salmón en salsa acevichada y merkén
Fuji Rolls exquisitos — $8.500: salmón apanado, queso crema y palta; roll frito con topping de camarones apanados y salsa fuji
`.trim();
