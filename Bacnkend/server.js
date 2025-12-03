const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 9000;
const API_KEY = process.env.NOWPAYMENTS_API_KEY || process.env.NOWPAYMENT_API_KEY || '';
const IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET || '';
const VERCEL_API_BASE = process.env.VERCEL_API_BASE || process.env.WSVE_API_BASE || '';
const MONGODB_URI = process.env.MONGODB_URI || '';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const PLANS = {
  basic: { price: 20 },
  standard: { price: 25 },
  premium: { price: 35 },
  ultimate: { price: 45 },
  platinum: { price: 60 },
  diamond: { price: 80 },
  elite: { price: 100 },
};

const PUBLIC_ROOT = path.resolve(__dirname, '../public');
const MIME = { '.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.json':'application/json' };

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-cache');
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

let mongo = null; let db = null;
try { mongo = require('mongodb'); } catch {}
async function connectMongo() {
  if (!mongo || !MONGODB_URI) return false;
  if (db) return true;
  const client = new mongo.MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db('wsve');
  return true;
}
function hashPassword(pwd) {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(pwd).digest('hex');
}
async function upsertUserDoc({ name, email, password }) {
  const ok = await connectMongo(); if (!ok) return { error: 'DB not connected' };
  const coll = db.collection('users');
  const doc = { name, email, password: hashPassword(password), createdAt: new Date() };
  await coll.updateOne({ email }, { $setOnInsert: doc }, { upsert: true });
  const u = await coll.findOne({ email }, { projection: { password: 0 } });
  return { user: u };
}
async function activateUserPlan(email, planId) {
  const ok = await connectMongo(); if (!ok) return { error: 'DB not connected' };
  const coll = db.collection('users');
  await coll.updateOne({ email }, { $set: { planId, earnActive: true, dailyViewsUsed: 0, activatedAt: new Date() } });
  const u = await coll.findOne({ email }, { projection: { password: 0 } });
  return { user: u };
}
async function recordPayment(email, planId, payload) {
  const ok = await connectMongo(); if (!ok) return { error: 'DB not connected' };
  const coll = db.collection('payments');
  await coll.insertOne({ email, planId, status: 'created', payload, createdAt: new Date() });
}

function sortObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const keys = Object.keys(obj).sort();
  const out = {};
  for (const k of keys) {
    out[k] = sortObject(obj[k]);
  }
  return out;
}
function verifyIpnSignature(secret, payload, signature) {
  try {
    const crypto = require('crypto');
    const sorted = JSON.stringify(sortObject(payload));
    const h = crypto.createHmac('sha512', String(secret));
    h.update(sorted);
    const sig = h.digest('hex');
    return sig === String(signature || '');
  } catch { return false; }
}

function validateEmail(email) { return typeof email === 'string' && /.+@.+\..+/.test(email); }
function validateTRC20(addr) { return typeof addr === 'string' && /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(addr); }
function validateAmount(n) { return typeof n === 'number' && isFinite(n) && n > 0 && n < 1000000; }

const rate = new Map();
function rateLimit(key, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const e = rate.get(key) || { count: 0, start: now };
  if (now - e.start > windowMs) { e.count = 0; e.start = now; }
  e.count += 1; rate.set(key, e);
  return e.count <= limit;
}

async function nowpaymentsCreatePayment(planId, email, type) {
  if (!API_KEY && VERCEL_API_BASE) {
    try {
      const plan = PLANS[planId];
      if (!plan) return { error: 'Invalid planId' };
      const payload = { planId, email, type, amount: plan.price, pay_currency: 'USDTTRC20' };
      const paths = ['/api/create-wallet.js','/api/create-wallet'];
      let resp = null;
      for (const p of paths) {
        try {
          resp = await fetch(String(VERCEL_API_BASE).replace(/\/$/, '') + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
          if (resp && resp.ok) break;
        } catch {}
      }
      if (!resp || !resp.ok) {
        const q = new url.URLSearchParams(payload);
        const u = String(VERCEL_API_BASE).replace(/\/$/, '') + '/api/create-wallet.js?' + q.toString();
        resp = await fetch(u);
      }
      const ct = (resp.headers.get('content-type') || '').toLowerCase();
      const raw = ct.includes('application/json') ? await resp.json() : await resp.text();
      const dd = typeof raw === 'string' ? { address: raw } : raw;
      const address = dd.pay_address || dd.address || (dd.payment && dd.payment.pay_address) || '';
      const id = dd.payment_id || (dd.payment && dd.payment.payment_id) || dd.id || 'vercel_' + Date.now();
      const amt = dd.pay_amount || PLANS[planId].price;
      if (!address) return { error: 'No address from proxy' };
      return { payment: { payment_id: id, pay_address: address, pay_amount: amt } };
    } catch (e) {
      return { error: 'Proxy create failed' };
    }
  }
  if (!API_KEY) return { error: 'Missing NOWPAYMENTS_API_KEY' };
  const plan = PLANS[planId];
  if (!plan) return { error: 'Invalid planId' };
  const order_id = `wsve_${Date.now()}_${email || 'user'}`;
  const r = await fetch('https://api.nowpayments.io/v1/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
    body: JSON.stringify({
      price_amount: plan.price,
      price_currency: 'USD',
      pay_currency: 'USDTTRC20',
      is_fee_paid_by_user: true,
      order_id,
      order_description: (type || 'purchase') + ' ' + planId,
    }),
  });
  const data = await r.json();
  if (!r.ok) return { error: data.message || 'Failed', status: r.status };
  try { await recordPayment(email, planId, data); } catch {}
  return { payment: data };
}

async function nowpaymentsStatus(paymentId) {
  if (!API_KEY) return { error: 'Missing NOWPAYMENTS_API_KEY' };
  if (!paymentId) return { error: 'Missing paymentId' };
  const r = await fetch('https://api.nowpayments.io/v1/payment/' + encodeURIComponent(paymentId), {
    headers: { 'x-api-key': API_KEY },
  });
  const data = await r.json();
  if (!r.ok) return { error: data.message || 'Failed', status: r.status };
  const status = data && (data.payment_status || data.status);
  const parts = (data.order_description || '').split(' ');
  const planId = parts[parts.length - 1];
  const price = PLANS[planId]?.price;
  const exactUsd = typeof data.price_amount === 'number' ? data.price_amount : null;
  if (['finished','confirmed'].includes(status) && price && exactUsd === price && data.price_currency === 'USD') {
    try { await activateUserPlan((data.order_id || '').split('_').slice(-1)[0] || '', planId); } catch {}
  }
  return { status: data };
}

const server = http.createServer(async (req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname === '/api/health') return send(res, 200, { ok: true });
  if (u.pathname === '/api/config') return send(res, 200, { nowpayments: !!API_KEY, mongodb: !!MONGODB_URI });

  if (u.pathname === '/api/auth/register' && req.method === 'POST') {
    const body = await readJson(req);
    if (!validateEmail(body.email)) return send(res, 400, { error: 'Invalid email' });
    const r = await upsertUserDoc(body);
    return send(res, r.error ? 500 : 200, r);
  }
  if (u.pathname === '/api/auth/login' && req.method === 'POST') {
    const body = await readJson(req);
    return send(res, 200, { ok: true, token: 'dev-token', email: body.email });
  }
  if (u.pathname === '/api/user/upsert' && req.method === 'POST') {
    const body = await readJson(req);
    if (!validateEmail(body.email)) return send(res, 400, { error: 'Invalid email' });
    const r = await upsertUserDoc(body);
    return send(res, r.error ? 500 : 200, r);
  }
  if (u.pathname === '/api/withdrawal/request' && req.method === 'POST') {
    if (!rateLimit(req.socket.remoteAddress + ':wd')) return send(res, 429, { error: 'Too many requests' });
    const body = await readJson(req);
    if (!validateEmail(body.email)) return send(res, 400, { error: 'Invalid email' });
    if (!validateTRC20(body.address)) return send(res, 400, { error: 'Invalid TRC20 address' });
    if (!validateAmount(body.amountUsd)) return send(res, 400, { error: 'Invalid amount' });
    const ok = await connectMongo(); if (!ok) return send(res, 500, { error: 'DB not connected' });
    const coll = db.collection('withdrawals');
    const id = 'w' + Date.now();
    await coll.insertOne({ id, email: body.email, address: body.address, amountUsd: body.amountUsd, status: 'pending', createdAt: new Date() });
    return send(res, 200, { ok: true, id, status: 'pending' });
  }
  if (u.pathname === '/api/admin/withdrawal/approve' && req.method === 'POST') {
    const body = await readJson(req);
    if (!ADMIN_TOKEN || body.token !== ADMIN_TOKEN) return send(res, 403, { error: 'Forbidden' });
    const ok = await connectMongo(); if (!ok) return send(res, 500, { error: 'DB not connected' });
    const coll = db.collection('withdrawals');
    const id = body.id; if (!id) return send(res, 400, { error: 'Missing id' });
    await coll.updateOne({ id }, { $set: { status: 'approved', approvedAt: new Date() } });
    return send(res, 200, { ok: true });
  }
  if (u.pathname === '/api/payment/create' && req.method === 'POST') {
                                                                                                                                                              if (!rateLimit(req.socket.remoteAddress + ':pc')) return send(res, 429, { error: 'Too many requests' });
    const body = await readJson(req);
    const r = await nowpaymentsCreatePayment(body.planId, body.email, body.type);
    return send(res, r.error ? 400 : 200, r);
  }
  if (u.pathname === '/api/payment/status' && req.method === 'POST') {
    if (!rateLimit(req.socket.remoteAddress + ':ps')) return send(res, 429, { error: 'Too many requests' });
    const body = await readJson(req);
    const r = await nowpaymentsStatus(body.paymentId);
    return send(res, r.error ? 400 : 200, r);
  }
  if (u.pathname === '/api/payment/ipn' && req.method === 'POST') {
    const body = await readJson(req);
    const sig = req.headers['x-nowpayments-sig'] || req.headers['x-nowpayments_signature'] || req.headers['x-nowpayments-ipn-signature'];
    if (!IPN_SECRET || !verifyIpnSignature(IPN_SECRET, body, sig)) return send(res, 403, { error: 'Invalid signature' });
    const status = body && (body.payment_status || body.status);
    const parts = (body.order_description || '').split(' ');
    const planId = parts[parts.length - 1];
    const price = PLANS[planId]?.price;
    const exactUsd = typeof body.price_amount === 'number' ? body.price_amount : null;
    if (['finished','confirmed'].includes(status) && price && exactUsd === price && body.price_currency === 'USD') {
      try { await activateUserPlan((body.order_id || '').split('_').slice(-1)[0] || '', planId); } catch {}
    }
    try { await recordPayment((body.order_id || '').split('_').slice(-1)[0] || '', planId, body); } catch {}
    return send(res, 200, { ok: true });
  }
  const pathname = decodeURIComponent(u.pathname || '/');
  let filePath = path.join(PUBLIC_ROOT, pathname);
  try {
    const st = fs.statSync(filePath);
    if (st.isDirectory()) filePath = path.join(PUBLIC_ROOT, 'index.html');
  } catch {
    if (pathname.endsWith('/')) filePath = path.join(PUBLIC_ROOT, 'index.html');
  }
  if (!path.normalize(filePath).startsWith(PUBLIC_ROOT)) { res.statusCode = 403; return res.end('Forbidden'); }
  try {
    const buf = fs.readFileSync(filePath);
    res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.end(buf);
  } catch {
    res.statusCode = 404; res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log('Preview available at http://localhost:' + PORT + '/');
});
