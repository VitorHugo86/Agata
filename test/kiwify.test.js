const assert = require('assert');
const { sign, verify, eventKey } = require('../api/_kiwify');
const TOKEN = 'kiwify-token-de-teste';
const BODY = '{"order_id":"9b1c2d3e-0000-4000-8000-000000000001","order_status":"paid","webhook_event_type":"order_approved"}';
const SIG = 'bf18f352a4f981b91dfa3f6d8742a81080ab8c86'; // vetor oficial da Kiwify

assert.strictEqual(sign(BODY, TOKEN), SIG);
assert.ok(verify(BODY, TOKEN, SIG));
assert.ok(!verify(BODY + ' ', TOKEN, SIG), 'corpo alterado');
assert.ok(!verify(BODY, 'outro', SIG), 'token errado');
assert.ok(!verify(BODY, TOKEN, undefined) && !verify(BODY, TOKEN, 'xyz') && !verify(BODY, '', SIG));
assert.strictEqual(eventKey(JSON.parse(BODY)), '9b1c2d3e-0000-4000-8000-000000000001:order_approved');
assert.strictEqual(eventKey({ webhook_event_type: 'x' }), null);
console.log('ok: assinatura, idempotência');
