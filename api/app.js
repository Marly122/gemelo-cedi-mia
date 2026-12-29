const fs = require('fs');
const path = require('path');
const { configured, isLoggedIn } = require('./_auth');

const FILES = new Set(['andenes.json', 'data.json', 'des.json', 'plantas.json', 'posiciones.json', 'productividad.json', 'v7.json']);

function loginPage(message) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Gemelo digital CEDI MIA</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1f2b;font-family:system-ui,Segoe UI,Arial,sans-serif;color:#1d2b36}
form{background:#fff;padding:32px 28px;border-radius:14px;width:min(340px,88vw);box-shadow:0 10px 40px rgba(0,0,0,.3)}
h1{font-size:20px;margin:0 0 4px}p{margin:0 0 20px;color:#5b6b78;font-size:14px}
input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #c9d3db;border-radius:8px;font-size:16px}
button{margin-top:14px;width:100%;padding:12px;border:0;border-radius:8px;background:#0f7b6c;color:#fff;font-size:16px;font-weight:600;cursor:pointer}
.err{color:#b42318;font-size:14px;margin-top:12px}</style></head><body>
<form method="POST" action="/api/login"><h1>Gemelo digital CEDI MIA</h1><p>Acceso restringido. Ingresa la contraseña.</p>
<input type="password" name="password" placeholder="Contraseña" autofocus required autocomplete="current-password">
<button type="submit">Entrar</button>${message ? `<div class="err">${message}</div>` : ''}</form></body></html>`;
}

module.exports = (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'private, no-store');
  const file = String((req.query && req.query.f) || '');

  if (!isLoggedIn(req)) {
    if (file) { res.statusCode = 401; return res.end('No autorizado'); }
    const msg = !configured() ? 'El acceso no está configurado todavía (faltan las variables en Vercel).'
      : (req.query && req.query.error) ? 'Contraseña incorrecta.' : '';
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(loginPage(msg));
  }

  if (file && !FILES.has(file)) { res.statusCode = 404; return res.end('No encontrado'); }
  const name = file || 'index.html';
  res.setHeader('Content-Type', name.endsWith('.json') ? 'application/json; charset=utf-8' : 'text/html; charset=utf-8');
  res.end(fs.readFileSync(path.join(process.cwd(), 'private', name)));
};
