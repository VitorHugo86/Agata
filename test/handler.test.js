process.env.KIWIFY_WEBHOOK_TOKEN = 'kiwify-token-de-teste';
const { Readable } = require('stream');
const h = require('../api/kiwify');
const BODY = '{"order_id":"9b1c2d3e-0000-4000-8000-000000000001","order_status":"paid","webhook_event_type":"order_approved"}';
function call(method, url, body) {
  const req = Readable.from(body ? [Buffer.from(body)] : []); req.method = method; req.url = url; req.query = Object.fromEntries(new URL(url, 'http://x').searchParams);
  return new Promise(r => { const res = { setHeader() { return this }, status(c) { this.c = c; return this }, json(o) { r([this.c, o]) }, end() { r([this.c]) } }; h(req, res); });
}
(async () => {
  const log = console.log; console.log = () => {};
  const ok = await call('POST', '/api/kiwify?signature=bf18f352a4f981b91dfa3f6d8742a81080ab8c86', BODY);
  const bad = await call('POST', '/api/kiwify?signature=' + '0'.repeat(40), BODY);
  const none = await call('POST', '/api/kiwify', BODY);
  const get = await call('GET', '/api/kiwify');
  console.log = log;
  console.log('válida', JSON.stringify(ok), '| inválida', bad[0], '| sem assinatura', none[0], '| GET', get[0]);
  if (ok[0] !== 200 || bad[0] !== 401 || none[0] !== 401 || get[0] !== 405) process.exit(1);
})();
