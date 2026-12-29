const crypto = require('crypto');
const COOKIE = 'gemelo_sesion';
const DAYS = 7;

function secret() { return process.env.GEMELO_SESSION_SECRET || ''; }
function sign(value) { return crypto.createHmac('sha256', secret()).update(value).digest('hex'); }
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function configured() { return Boolean(process.env.GEMELO_PASSWORD && secret().length >= 16); }
function makeToken() {
  const exp = Date.now() + DAYS * 864e5;
  return `${exp}.${sign(String(exp))}`;
}
function readCookie(req) {
  const raw = req.headers.cookie || '';
  const part = raw.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  return part ? decodeURIComponent(part.slice(COOKIE.length + 1)) : '';
}
function isLoggedIn(req) {
  if (!configured()) return false;
  const [exp, sig] = readCookie(req).split('.');
  return Boolean(exp && sig && Number(exp) > Date.now() && safeEqual(sig, sign(exp)));
}
function sessionCookie(token, maxAge) {
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
module.exports = { configured, makeToken, isLoggedIn, sessionCookie, safeEqual, DAYS };
