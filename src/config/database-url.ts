/**
 * Compone el DATABASE_URL desde las variables individuales (DB_HOST, DB_PORT,
 * DB_USER, DB_PASSWORD, DB_NAME) que viven en .env.
 *
 * URL-encodea user y password para que caracteres como $, @, :, /, ^ etc.
 * funcionen sin tener que escaparlos a mano en el .env.
 */
export function buildDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const host = env.DB_HOST;
  const port = env.DB_PORT ?? '3306';
  const user = env.DB_USER;
  const pass = env.DB_PASSWORD;
  const name = env.DB_NAME;

  if (!host || !user || !pass || !name) {
    throw new Error(
      'Faltan variables en .env: DB_HOST, DB_USER, DB_PASSWORD y/o DB_NAME.',
    );
  }

  return (
    `mysql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}` +
    `@${host}:${port}/${name}`
  );
}
