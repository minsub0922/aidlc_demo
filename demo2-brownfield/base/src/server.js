'use strict';
const http = require('node:http');
const { reset, setToday, getToday } = require('./store');
const { BizError } = require('./errors');
const { listUsrCpn } = require('./coupon/couponRepo');
const { findUsr } = require('./user/userRepo');
const orderService = require('./order/orderService');

const PORT = Number(process.env.PORT || 4200);
const TEST_HOOKS = process.env.DEMO_TEST_HOOKS === '1';

function send(res, code, body) {
  res.writeHead(code, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', (c) => (buf += c));
    req.on('end', () => {
      if (!buf) return resolve({});
      try {
        resolve(JSON.parse(buf));
      } catch (e) {
        reject(new BizError('BAD_JSON', 'JSON 형식 오류', 400));
      }
    });
  });
}

/** 라우트 표. 기능을 추가할 때는 여기에 한 줄을 더한다. */
const routes = [
  ['GET', /^\/health$/, () => ({ ok: true, svc: 'coupon-api', today: getToday() })],
  ['GET', /^\/users\/([^/]+)\/coupons$/, (m) => (findUsr(m[1]), { cpns: listUsrCpn(m[1]) })],
  ['POST', /^\/orders\/quote$/, (m, body) => orderService.quote(body)],
  ['POST', /^\/orders$/, (m, body) => orderService.placeOrder(body)],
];

if (TEST_HOOKS) {
  routes.push(['POST', /^\/_test\/reset$/, () => (reset(), { ok: true })]);
  routes.push(['POST', /^\/_test\/clock$/, (m, body) => (setToday(body.today), { today: getToday() })]);
}

async function handle(req, res) {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const path = req.url.split('?')[0];
  try {
    for (const [method, re, fn] of routes) {
      const m = req.method === method && path.match(re);
      if (!m) continue;
      const body = method === 'POST' ? await readJson(req) : {};
      const out = await fn(m, body);
      return send(res, method === 'POST' && path === '/orders' ? 201 : 200, out);
    }
    send(res, 404, { error: { code: 'NOT_FOUND', message: path } });
  } catch (e) {
    if (e instanceof BizError) return send(res, e.http, { error: { code: e.code, message: e.message, ...e.extra } });
    console.error(e);
    send(res, 500, { error: { code: 'INTERNAL', message: String(e.message || e) } });
  }
}

if (require.main === module) {
  http.createServer(handle).listen(PORT, () => console.log(`coupon-api listening on :${PORT}`));
}

module.exports = { handle, routes };
