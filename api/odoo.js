const { isLoggedIn } = require('./_auth');
const { MODEL, odooConfigured, call } = require('./_odoo');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!isLoggedIn(req)) { res.statusCode = 401; return res.end(JSON.stringify({ error: 'No autorizado: entra primero con la contraseña.' })); }
  if (!odooConfigured()) { res.statusCode = 500; return res.end(JSON.stringify({ error: 'Faltan variables de Odoo en Vercel (ODOO_URL, ODOO_DB, ODOO_UID, ODOO_API_KEY).' })); }
  try {
    // Diagnóstico: campos del modelo, total de registros y 5 ejemplos.
    const fields = await call(MODEL, 'fields_get', [], { attributes: ['string', 'type', 'relation'] });
    const total = await call(MODEL, 'search_count', [[]]);
    const muestra = await call(MODEL, 'search_read', [[]], { limit: 5 });
    const campos = Object.fromEntries(Object.entries(fields)
      .filter(([k]) => !['__last_update', 'display_name', 'create_uid', 'write_uid', 'create_date', 'write_date'].includes(k))
      .map(([k, v]) => [k, `${v.string} · ${v.type}${v.relation ? ' → ' + v.relation : ''}`]));
    const limpia = muestra.map(r => Object.fromEntries(Object.entries(r).filter(([k]) => k in campos)));
    res.end(JSON.stringify({ modelo: MODEL, total, campos, muestra: limpia }, null, 2));
  } catch (e) {
    const c = e.cause || {};
    let host = '';
    try { host = new URL(process.env.ODOO_URL).host; } catch (_) { host = 'ODOO_URL no es una dirección válida: ' + process.env.ODOO_URL; }
    res.statusCode = 502;
    res.end(JSON.stringify({ error: String(e.message || e), causa: c.code || c.message || null, servidor: host,
      ayuda: 'ENOTFOUND = el nombre no existe o está mal escrito; ECONNREFUSED/ETIMEDOUT/UND_ERR_CONNECT_TIMEOUT = el servidor no acepta conexiones desde internet (firewall o lista de IP permitidas); CERT_* = problema de certificado.' }, null, 2));
  }
};
