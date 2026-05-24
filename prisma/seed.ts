/**
 * Seed de la base Sushipol.
 * Carga los datos que consume el frontend (sushipol-website/code/api.js).
 *
 * Ejecutar:  pnpm db:seed   (o  pnpx prisma migrate dev  que lo dispara)
 */
import { PrismaClient } from '@prisma/client';
import { buildDatabaseUrl } from '../src/config/database-url';

const prisma = new PrismaClient({ datasourceUrl: buildDatabaseUrl() });

async function main() {
  // Limpieza (orden respetando llaves foráneas)
  await prisma.menuItem.deleteMany();
  await prisma.menuCategory.deleteMany();
  await prisma.promo.deleteMany();
  await prisma.promoBonus.deleteMany();
  await prisma.review.deleteMany();
  await prisma.deliveryZone.deleteMany();
  await prisma.deliveryMeta.deleteMany();
  await prisma.business.deleteMany();
  await prisma.stats.deleteMany();
  await prisma.schedule.deleteMany();

  // ---- Business ----
  await prisma.business.create({
    data: {
      name: 'Sushipol',
      phone: '56937545569',
      location: 'El Bosque, Santiago',
      address: 'Av. Padre Hurtado 11515, El Bosque',
      email: 'hola@sushipol.cl',
      lat: -33.5817,
      lng: -70.6783,
      paymentMethods: ['efectivo', 'transferencia', 'tarjeta'],
    },
  });

  // ---- Stats ----
  await prisma.stats.create({
    data: { rating: 4.3, ordersThisMonth: 312, repeatRate: 98 },
  });

  // ---- Menú: categorías + ítems ----
  const menu: Array<{
    id: string;
    label: string;
    items: Array<{ name: string; sub: string; price: string; tag?: string; tone: string; code: string; pieces: string; image?: string }>;
  }> = [
    {
      id: 'rolls', label: 'Rolls',
      items: [
        { name: 'Acevichado', sub: 'Salmón, palta, ciboulette, salsa de la casa', price: '$6.490', tag: '★', tone: 'crimson', code: 'R·01', pieces: '10 piezas' },
        { name: 'Furay Sake', sub: 'Salmón apanado, queso crema, palta', price: '$5.990', tone: 'ember', code: 'R·02', pieces: '10 piezas' },
        { name: 'Panko Mix', sub: 'Kanikama, palta, panko crocante', price: '$5.490', tone: 'gold', code: 'R·03', pieces: '10 piezas' },
        { name: 'California Premium', sub: 'Salmón, palta, queso, ciboulette', price: '$5.890', tone: 'crimson', code: 'R·04', pieces: '10 piezas' },
        { name: 'Tori Crunch', sub: 'Pollo crispy, palta, cebollín', price: '$4.990', tone: 'gold', code: 'R·05', pieces: '10 piezas' },
        { name: 'Veggie Garden', sub: 'Palta, pepino, zanahoria, sésamo', price: '$4.490', tag: 'veg', tone: 'nori', code: 'R·06', pieces: '10 piezas' },
        {
          name: 'Ceviche Rolls mixto exquisito',
          sub: 'Mix de ceviche envuelto en roll — sabor fresco y cítrico',
          price: '$8.500',
          tag: '★',
          tone: 'crimson',
          code: 'R·07',
          pieces: '10 piezas',
          image: 'https://res.cloudinary.com/dpvyteifu/image/upload/v1779559003/f539bcc5-ccd9-4162-8085-ff80bef5f752_j8leim.jpg',
        },
      ],
    },
    {
      id: 'tempura', label: 'Tempura',
      items: [
        { name: 'Ebi Tempura', sub: 'Camarón apanado, salsa tarê', price: '$5.990', tone: 'ember', code: 'T·01', pieces: '8 piezas' },
        { name: 'Tempura Mix', sub: 'Verduras y mariscos del día', price: '$6.490', tone: 'gold', code: 'T·02', pieces: '10 piezas' },
        { name: 'Sake Tempura', sub: 'Salmón en tempura, palta interior', price: '$6.890', tag: '★', tone: 'crimson', code: 'T·03', pieces: '10 piezas' },
      ],
    },
    {
      id: 'envueltos', label: 'Envueltos',
      items: [
        { name: 'Envuelto Sake', sub: 'Salmón rosado por fuera', price: '$6.990', tone: 'crimson', code: 'E·01', pieces: '10 piezas' },
        { name: 'Envuelto Palta', sub: 'Lámina de palta cremosa', price: '$6.490', tag: 'veg', tone: 'nori', code: 'E·02', pieces: '10 piezas' },
        { name: 'Envuelto Mix', sub: 'Mitad salmón mitad palta', price: '$6.690', tone: 'ember', code: 'E·03', pieces: '10 piezas' },
      ],
    },
    {
      id: 'bebidas', label: 'Bebidas',
      items: [
        { name: 'Coca-Cola 1.5L', sub: 'Botella retornable', price: '$2.490', tone: 'crimson', code: 'B·01', pieces: '1.5L' },
        { name: 'Té verde frío', sub: 'Sin azúcar · 500ml', price: '$1.990', tone: 'nori', code: 'B·02', pieces: '500ml' },
        { name: 'Limonada de jengibre', sub: 'Receta de la casa', price: '$2.290', tone: 'gold', code: 'B·03', pieces: '500ml' },
      ],
    },
  ];

  for (let c = 0; c < menu.length; c++) {
    const cat = menu[c];
    await prisma.menuCategory.create({
      data: {
        id: cat.id,
        label: cat.label,
        sortOrder: c + 1,
        items: {
          create: cat.items.map((it, i) => ({
            name: it.name,
            sub: it.sub,
            price: it.price,
            tag: it.tag ?? null,
            tone: it.tone,
            code: it.code,
            pieces: it.pieces,
            image: it.image ?? null,
            sortOrder: i + 1,
          })),
        },
      },
    });
  }

  // ---- Promos ----
  await prisma.promo.createMany({
    data: [
      { code: 'P·01', tone: 'crimson', name: 'Combo Hanami', label: '30 piezas mix', sub: 'Salmón, kanikama, palta · panko + ciboulette', oldPrice: '$18.900', price: '$13.990', tag: 'Más pedido', tagColor: 'red', servings: '2 personas', sortOrder: 1 },
      { code: 'P·02', tone: 'ember', name: 'Combo Sakura', label: '50 piezas premium', sub: 'Doble variedad · acevichado + furay + tempura', oldPrice: '$28.900', price: '$21.990', tag: '−24%', tagColor: 'red', servings: '3–4 personas', sortOrder: 2 },
      { code: 'P·03', tone: 'gold', name: 'Combo Familia', label: 'Familiar 90 piezas', sub: 'Mix completo · incluye salsas + palitos × 4', oldPrice: '$46.900', price: '$36.990', tag: 'Ahorra $9.910', tagColor: 'gold', servings: '5–6 personas', sortOrder: 3 },
    ],
  });

  // ---- Promo bonus ----
  await prisma.promoBonus.create({
    data: {
      threshold: 25000,
      text: 'Pedidos sobre $25.000 — palitos hashi de regalo',
      sub: 'Solo hoy · mientras dure el stock',
    },
  });

  // ---- Reviews ----
  await prisma.review.createMany({
    data: [
      { name: 'Erika R.', dist: 'El Bosque · vía WhatsApp', stars: 5, timeLabel: 'hace 1 mes', text: 'Compramos sushi muy seguido y son muy ricos, vienen bien armados y tienen un sabor diez de diez.', sortOrder: 1 },
      { name: 'Jonathan A.', dist: 'El Bosque · vía WhatsApp', stars: 5, timeLabel: 'hace 1 semana', text: 'Pedí el combo de 50 para un cumpleaños. Llegó perfecto, bien montado, presentación 10/10. Repetimos.', sortOrder: 2 },
      { name: 'Daniel Q.', dist: 'El Bosque · vía WhatsApp', stars: 5, timeLabel: 'hace 11 meses', text: 'Muy rico', sortOrder: 3 },
    ],
  });

  // ---- Delivery zones ----
  await prisma.deliveryZone.createMany({
    data: [
      { place: 'El Bosque (centro)', eta: '25–35 min', fee: '$1.500', lat: -33.5817, lng: -70.6783, isHome: true, sortOrder: 1 },
      { place: 'San Bernardo (norte)', eta: '35–45 min', fee: '$2.500', lat: -33.5926, lng: -70.7028, isHome: false, sortOrder: 2 },
      { place: 'La Cisterna (sur)', eta: '35–45 min', fee: '$2.500', lat: -33.5350, lng: -70.6620, isHome: false, sortOrder: 3 },
      { place: 'La Pintana (oriente)', eta: '40–50 min', fee: '$2.900', lat: -33.5871, lng: -70.6326, isHome: false, sortOrder: 4 },
    ],
  });

  // ---- Delivery meta ----
  await prisma.deliveryMeta.create({
    data: {
      radiusKm: 5.4,
      contactCopy:
        '¿Tu dirección está fuera de la zona? Escríbenos por WhatsApp — coordinamos un valor especial.',
    },
  });

  // ---- Horario semanal ----
  // Lun 00:30–23:45 · Mar CERRADO · Mié–Jue 00:30–23:45 · Vie–Sáb 00:30–12:55 · Dom 05:00–23:45
  await prisma.schedule.createMany({
    data: [
      { dayOfWeek: 0, openHour: 5.0, closeHour: 23.75, isClosed: false }, // Domingo
      { dayOfWeek: 1, openHour: 0.5, closeHour: 23.75, isClosed: false }, // Lunes
      { dayOfWeek: 2, openHour: null, closeHour: null, isClosed: true },  // Martes (cerrado)
      { dayOfWeek: 3, openHour: 0.5, closeHour: 23.75, isClosed: false }, // Miércoles
      { dayOfWeek: 4, openHour: 0.5, closeHour: 23.75, isClosed: false }, // Jueves
      { dayOfWeek: 5, openHour: 0.5, closeHour: 12.9166667, isClosed: false }, // Viernes (12:55)
      { dayOfWeek: 6, openHour: 0.5, closeHour: 12.9166667, isClosed: false }, // Sábado (12:55)
    ],
  });

  console.log('Seed completado.');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
