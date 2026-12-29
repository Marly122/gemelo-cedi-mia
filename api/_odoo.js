// Conexión de solo lectura a Odoo por JSON-RPC. Las credenciales vienen de variables de Vercel.
const MODEL = 'product.subwarehouse.location';

function odooConfigured() {
  return ['ODOO_URL', 'ODOO_DB', 'ODOO_UID', 'ODOO_API_KEY'].every(k => process.env[k]);
}
async function call(model, method, args, kwargs = {}) {
  const url = process.env.ODOO_URL.replace(/\/+$/, '') + '/jsonrpc';
  const r = await fetch(url, {
    method: 'POST', signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', method: 'call', id: Date.now(),
      params: { service: 'object', method: 'execute_kw',
        args: [process.env.ODOO_DB, Number(process.env.ODOO_UID), process.env.ODOO_API_KEY, model, method, args, kwargs] }
    })
  });
  const j = await r.json();
  if (j.error) throw new Error((j.error.data && j.error.data.message) || j.error.message || 'Error de Odoo');
  return j.result;
}
module.exports = { MODEL, odooConfigured, call };
