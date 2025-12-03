export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const apiKey = process.env.NOWPAYMENTS_API_KEY || '';
  const body = req.method === 'GET' ? req.query : (req.body || {});
  const amount = Number(body.amount || 0);
  const currency = String(body.pay_currency || 'USDTTRC20');
  const planId = String(body.planId || 'unknown');
  const email = String(body.email || 'user');
  const type = String(body.type || 'purchase');
  if (!apiKey) return res.status(500).json({ error: 'Missing NOWPAYMENTS_API_KEY' });
  if (!(amount > 0)) return res.status(400).json({ error: 'Invalid amount' });
  try {
    const order_id = `wsve_${Date.now()}_${email}`;
    const r = await fetch('https://api.nowpayments.io/v1/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
      body: JSON.stringify({
        price_amount: amount,
        price_currency: 'USD',
        pay_currency: currency,
        is_fee_paid_by_user: true,
        order_id,
        order_description: `${type} ${planId}`
      })
    });
    const d = await r.json();
    if (!r.ok) return res.status(r.status || 500).json({ error: d.message || 'Failed' });
    return res.status(200).json({
      payment_id: d.payment_id,
      pay_address: d.pay_address,
      pay_amount: d.pay_amount || amount,
      invoice_url: d.invoice_url || null
    });
  } catch (e) {
    return res.status(500).json({ error: 'Create payment failed' });
  }
}
