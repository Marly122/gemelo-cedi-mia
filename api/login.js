const { configured, makeToken, sessionCookie, safeEqual, DAYS } = require('./_auth');

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(Object.fromEntries(new URLSearchParams(req.body)));
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e4) req.destroy(); });
    req.on('end', () => resolve(Object.fromEntries(new URLSearchParams(data))));
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  const body = await readBody(req);
  const ok = configured() && safeEqual(body.password || '', process.env.GEMELO_PASSWORD);
  if (!ok) {
    await new Promise(r => setTimeout(r, 800));
    res.statusCode = 302; res.setHeader('Location', '/?error=1'); return res.end();
  }
  res.setHeader('Set-Cookie', sessionCookie(makeToken(), DAYS * 86400));
  res.statusCode = 302; res.setHeader('Location', '/'); res.end();
};
