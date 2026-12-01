/* Funções puras do receptor Kiwify (sem dependências) */
const crypto = require('crypto');

/* HMAC-SHA1 do corpo BRUTO, chave = token do webhook, hex minúsculo (40 chars) */
function sign(rawBody, token) {
  return crypto.createHmac('sha1', token).update(rawBody).digest('hex');
}

function verify(rawBody, token, signature) {
  if (!token || typeof signature !== 'string' || !/^[0-9a-f]{40}$/.test(signature)) return false;
  const a = Buffer.from(sign(rawBody, token), 'hex');
  const b = Buffer.from(signature, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* idempotência: order_id + webhook_event_type (trial: subscription_id) */
function eventKey(p) {
  const id = p.order_id || p.subscription_id;
  if (!id || !p.webhook_event_type) return null;
  return id + ':' + p.webhook_event_type;
}

/* o que o funil precisa saber de cada evento */
const ACTIONS = {
  order_approved: 'grant',
  order_refunded: 'revoke',
  chargeback: 'revoke',
  pix_created: 'pending',
  billet_created: 'pending',
  order_rejected: 'none'
};

module.exports = { sign, verify, eventKey, ACTIONS };
