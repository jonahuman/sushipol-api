#!/usr/bin/env node
/**
 * Wrapper para los comandos CLI de Prisma.
 *
 * Tomamos las variables individuales (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD,
 * DB_NAME) desde .env (cargadas por `node --env-file=.env ...`), componemos
 * un DATABASE_URL completo (URL-encodeando user/password) y luego invocamos
 * `prisma` con los argumentos recibidos.
 *
 * Esto permite mantener credenciales legibles en .env sin preocuparse por
 * caracteres especiales ($, @, :, /, etc.) que romperían la URL.
 *
 * Uso:
 *   node --env-file=.env scripts/prisma.cjs migrate dev
 *   node --env-file=.env scripts/prisma.cjs generate
 *   node --env-file=.env scripts/prisma.cjs db seed
 */
'use strict';
const { spawnSync } = require('child_process');

const host = process.env.DB_HOST;
const port = process.env.DB_PORT || '3306';
const user = process.env.DB_USER;
const pass = process.env.DB_PASSWORD;
const name = process.env.DB_NAME;

const missing = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'].filter(
  (k) => !process.env[k],
);
if (missing.length) {
  console.error(
    `Faltan variables en .env: ${missing.join(', ')}.\n` +
      `Asegurate de invocar este script con  node --env-file=.env  o de que ` +
      `las variables ya estén exportadas en el entorno.`,
  );
  process.exit(1);
}

process.env.DATABASE_URL =
  `mysql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}` +
  `@${host}:${port}/${name}`;

const prismaBin = require.resolve('prisma/build/index.js');
const res = spawnSync(process.execPath, [prismaBin, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: process.env,
});
process.exit(res.status ?? 1);
