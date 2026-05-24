import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const dbName = (process.env.DATABASE_URL || '').split('/').pop().split('?')[0];
  const tables = await prisma.$queryRawUnsafe(
    `SELECT TABLE_NAME, TABLE_ROWS
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = ?
      ORDER BY TABLE_NAME`,
    dbName,
  );
  console.log(`Base: ${dbName}`);
  console.log(`Tablas (${tables.length}):`);
  for (const t of tables) {
    console.log(`  - ${t.TABLE_NAME} (filas aprox: ${t.TABLE_ROWS ?? 0})`);
  }
} catch (err) {
  console.error('ERROR:', err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
