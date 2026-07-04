import { Controller, Get, Header, HttpCode } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';

const HOME_HTML = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex,nofollow" />
  <title>API oficial de Sushipol</title>
  <style>
    :root {
      --bg: #0d0a08; --bg2: #14100c; --bone: #f4ebe4; --bone-dim: #a39790;
      --crimson: #c43d3d; --nori: #1eaa6b; --line: rgba(244,235,228,0.12);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; background: var(--bg); color: var(--bone);
      font-family: 'Manrope', ui-sans-serif, system-ui, -apple-system, sans-serif;
      display: grid; place-items: center; padding: 48px 24px;
      background-image:
        radial-gradient(ellipse at top left, #c43d3d22, transparent 50%),
        radial-gradient(ellipse at bottom right, #1eaa6b18, transparent 50%);
    }
    main { max-width: 720px; width: 100%; }
    .eyebrow {
      letter-spacing: 0.3em; text-transform: uppercase; font-size: 11px;
      color: var(--bone-dim); margin: 0 0 8px;
    }
    h1 {
      font-family: 'Cormorant Garamond', Georgia, ui-serif, serif;
      font-weight: 500; font-size: clamp(2.2rem, 7vw, 3.6rem); line-height: 1.05;
      margin: 0 0 16px; letter-spacing: -0.01em;
    }
    h1 em { color: var(--crimson); font-style: italic; }
    .intro {
      color: var(--bone-dim); max-width: 52ch; line-height: 1.65; margin: 0 0 32px;
    }
    .status {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 6px 14px; border: 1px solid #1eaa6b55; background: #1eaa6b1a;
      color: var(--nori); border-radius: 999px; font-size: 12px;
      letter-spacing: 0.08em; margin-bottom: 20px;
    }
    .status .dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--nori); box-shadow: 0 0 10px var(--nori);
    }
    section { margin-top: 36px; border-top: 1px solid var(--line); padding-top: 24px; }
    h2 {
      font-size: 12px; letter-spacing: 0.25em; text-transform: uppercase;
      color: var(--bone-dim); font-weight: 600; margin: 0 0 18px;
    }
    ul.endpoints { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
    ul.endpoints li {
      display: grid; grid-template-columns: 56px 1fr;
      gap: 12px; align-items: center; padding: 10px 12px;
      background: var(--bg2); border: 1px solid var(--line); border-radius: 8px;
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13.5px; transition: border-color 0.15s;
    }
    ul.endpoints li:hover { border-color: #c43d3d55; }
    ul.endpoints .m { color: var(--crimson); font-weight: 600; font-size: 11px; }
    ul.endpoints .m.post { color: #d4a740; }
    ul.endpoints a { color: var(--bone); text-decoration: none; }
    ul.endpoints a:hover { color: var(--crimson); }
    footer {
      margin-top: 48px; color: var(--bone-dim); font-size: 11px;
      letter-spacing: 0.08em; text-align: right;
    }
    footer .sep { margin: 0 8px; opacity: 0.4; }
  </style>
</head>
<body>
  <main>
    <div class="status"><span class="dot"></span> Servicio operativo</div>
    <p class="eyebrow">Sushipol · Backend</p>
    <h1>API oficial de <em>Sushipol</em></h1>
    <p class="intro">
      Servicio REST que alimenta el sitio público con el menú, promociones,
      reseñas, zonas de reparto y el asistente Sushibot. Todos los endpoints
      devuelven JSON y son consumidos por el frontend de
      <a href="http://localhost:5500" style="color:var(--crimson); text-decoration:none;">sushipol-website</a>.
    </p>

    <section>
      <h2>Endpoints disponibles</h2>
      <ul class="endpoints">
        <li><span class="m">GET</span> <a href="/business">/business</a></li>
        <li><span class="m">GET</span> <a href="/stats">/stats</a></li>
        <li><span class="m">GET</span> <a href="/menu">/menu</a></li>
        <li><span class="m">GET</span> <a href="/promos">/promos</a></li>
        <li><span class="m">GET</span> <a href="/promos/bonus">/promos/bonus</a></li>
        <li><span class="m">GET</span> <a href="/reviews">/reviews</a></li>
        <li><span class="m">GET</span> <a href="/delivery/zones">/delivery/zones</a></li>
        <li><span class="m">GET</span> <a href="/delivery/meta">/delivery/meta</a></li>
        <li><span class="m post">POST</span> <span>/chat &nbsp;<span style="color:var(--bone-dim); font-size:11px;">— body: { messages, status }</span></span></li>
      </ul>
    </section>

    <footer>
      NestJS <span class="sep">·</span> Prisma <span class="sep">·</span> MySQL
    </footer>
  </main>
</body>
</html>`;

@Controller()
export class AppController {
  /**
   * Landing pública en /. Devuelve HTML estático con el listado de endpoints.
   *
   * - @SkipThrottle: la landing no debe consumir el cupo del rate-limit global
   *   (un usuario abriendo y refrescando no es abuso).
   * - noindex en el meta: la API no debe aparecer en buscadores.
   */
  @Get()
  @SkipThrottle()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=300')
  home(): string {
    return HOME_HTML;
  }

  /**
   * Los navegadores piden /favicon.ico automáticamente al abrir la landing.
   * Respondemos 204 (sin contenido) para no ensuciar los logs con 404.
   */
  @Get('favicon.ico')
  @SkipThrottle()
  @HttpCode(204)
  @Header('Cache-Control', 'public, max-age=86400')
  favicon(): void {}
}
