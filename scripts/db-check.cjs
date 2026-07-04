#!/usr/bin/env node
/**
 * Diagnóstico de conexión a la base MySQL.
 *
 * Hace tres pruebas en orden:
 *   1. Obtiene tu IP pública (la que Hostinger ve y debe estar en la whitelist).
 *   2. Prueba reachability TCP al host:port (firewall / Remote MySQL on/off).
 *   3. Prueba autenticación real con las credenciales de .env.
 *
 * Uso:   pnpm db:check     (o)     node --env-file=.env scripts/db-check.cjs
 */
'use strict';
const net = require('net');
const { spawnSync } = require('child_process');

const host = process.env.DB_HOST;
const port = parseInt(process.env.DB_PORT || '3306', 10);
const user = process.env.DB_USER;
const pass = process.env.DB_PASSWORD;
const name = process.env.DB_NAME;

const c = (color, txt) => `\x1b[${color}m${txt}\x1b[0m`;
const ok   = (s) => console.log(c(32, '[OK] ') + s);
const fail = (s) => console.log(c(31, '[X] ') + s);
const info = (s) => console.log(c(36, '[i] ') + s);

(async () => {
  if (!host || !user || !pass || !name) {
    fail('Faltan DB_HOST/DB_USER/DB_PASSWORD/DB_NAME en .env');
    process.exit(1);
  }

  // ---------- 1) IP pública ----------
  info('Consultando tu IP pública...');
  let myIp = null;
  try {
    const res = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(5000) });
    myIp = (await res.json()).ip;
    ok(`Tu IP pública es: ${c(33, myIp)}`);
    info('Esta IP debe estar autorizada en hPanel → Bases de datos → Remote MySQL.');
  } catch {
    fail('No pude obtener tu IP pública (sin internet?). Sigue con la prueba TCP.');
  }

  // ---------- 2) TCP ----------
  info(`Probando TCP ${host}:${port}...`);
  const tcpResult = await new Promise((resolve) => {
    const sock = new net.Socket();
    const timer = setTimeout(() => { sock.destroy(); resolve('timeout'); }, 8000);
    sock.connect(port, host, () => { clearTimeout(timer); sock.end(); resolve('ok'); });
    sock.on('error', (e) => { clearTimeout(timer); resolve(e.code || 'error'); });
  });

  if (tcpResult === 'ok') {
    ok(`TCP responde: el host ${host}:${port} es alcanzable desde esta red.`);
  } else if (tcpResult === 'timeout' || tcpResult === 'ETIMEDOUT') {
    fail(`TCP timeout. Causa probable: tu IP (${myIp ?? '?'}) no está en la whitelist de Remote MySQL.`);
    console.log('\n→ Acción: hPanel → Bases de datos → Acceso remoto MySQL');
    console.log(`  añade el host: ${myIp ?? 'tu IP pública'}  (o "%" temporal sólo para probar)`);
    process.exit(2);
  } else if (tcpResult === 'ECONNREFUSED') {
    fail('Conexión rechazada. El servicio MySQL no escucha en ese host:port.');
    process.exit(2);
  } else if (tcpResult === 'ENOTFOUND') {
    fail(`Hostname no resuelve: ${host}. Revisa DB_HOST en .env.`);
    process.exit(2);
  } else {
    fail(`TCP error: ${tcpResult}`);
    process.exit(2);
  }

  // ---------- 3) Autenticación con mysql2 ----------
  info('Probando autenticación con las credenciales del .env...');
  let mysql;
  try {
    mysql = require('mysql2/promise');
  } catch {
    fail('mysql2 no está instalado. Corre:  pnpm add -D mysql2');
    process.exit(3);
  }

  try {
    const conn = await mysql.createConnection({
      host, port, user, password: pass, database: name,
      connectTimeout: 8000,
    });
    const [rows] = await conn.query('SELECT VERSION() AS v, NOW() AS t, DATABASE() AS db;');
    await conn.end();
    ok('AUTH OK — conexión exitosa.');
    console.log('   Servidor MySQL:', rows[0].v);
    console.log('   Hora del servidor:', rows[0].t.toISOString());
    console.log('   Base seleccionada:', rows[0].db);
    info('La base está accesible. Prisma debería arrancar sin P1000.');
  } catch (e) {
    const code = e.code || e.errno || 'UNKNOWN';
    const msg = (e.message || '').toLowerCase();
    if (code === 'ER_ACCESS_DENIED_ERROR' || msg.includes('access denied')) {
      fail('ACCESS DENIED — usuario o password incorrectos (case-sensitive).');
      console.log('\n→ Regenera la password en hPanel → Bases de datos → Administrar acceso.');
      console.log('  Copia el valor literal y pégalo en DB_PASSWORD del .env.');
    } else if (code === 'ER_HOST_NOT_PRIVILEGED' || msg.includes('not allowed to connect') || msg.includes('not privileged')) {
      fail(`HOST NO AUTORIZADO — tu IP (${myIp ?? '?'}) no está en la whitelist.`);
      console.log('\n→ hPanel → Bases de datos → MySQL remoto.');
      console.log(`  Añade el host:  ${myIp ?? 'tu IP pública'}`);
    } else if (code === 'ER_BAD_DB_ERROR' || msg.includes('unknown database')) {
      fail(`Base de datos "${name}" no existe en el servidor.`);
    } else {
      fail(`Error MySQL (${code}): ${e.message}`);
    }
    process.exit(3);
  }
})();
