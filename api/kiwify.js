/* POST /api/kiwify — receptor de webhooks da Kiwify
   Env: KIWIFY_WEBHOOK_TOKEN (obrigatório)
        SUPABASE_URL, SUPABASE_SERVICE_KEY (opcional: sem eles, só registra no log da Vercel) */
const { verify, eventKey, ACTIONS } = require('./_kiwify');

module.exports.config = { api: { bodyParser: false } }; /* precisamos do corpo bruto */

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > 1e6) { reject(new Error('too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/* grava o evento; devolve 'stored' | 'duplicate' | 'logged' */
async function store(row) {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) { console.log('kiwify_event', JSON.stringify(row)); return 'logged'; }
  const r = await fetch(SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/webhook_events', {
    method: 'POST',
    headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: 'Bearer ' + SUPABASE_SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row)
  });
  if (r.status === 409) return 'duplicate'; /* event_key já existe */
  if (!r.ok) throw new Error('supabase_' + r.status);
  return 'stored';
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  const token = process.env.KIWIFY_WEBHOOK_TOKEN;
  if (!token) return res.status(500).json({ error: 'not_configured' });

  let raw;
  try { raw = await readRaw(req); } catch (e) { return res.status(413).end(); }

  const signature = (req.query && req.query.signature) || new URL(req.url, 'http://x').searchParams.get('signature');
  if (!verify(raw, token, signature)) return res.status(401).json({ error: 'invalid_signature' });

  let p;
  try { p = JSON.parse(raw.toString('utf8')); } catch (e) { return res.status(400).json({ error: 'invalid_json' }); }

  const key = eventKey(p);
  if (!key) return res.status(400).json({ error: 'missing_ids' });

  try {
    const result = await store({
      event_key: key,
      order_id: p.order_id || null,
      event_type: p.webhook_event_type,
      order_status: p.order_status || null,
      action: ACTIONS[p.webhook_event_type] || 'none',
      payload: p
    });
    /* 2xx também para duplicado: a Kiwify não deve reenviar */
    return res.status(200).json({ ok: true, result });
  } catch (e) {
    console.error('kiwify_store_failed', e.message);
    return res.status(500).json({ error: 'store_failed' }); /* a Kiwify tenta de novo */
  }
};
