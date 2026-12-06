// 비교 허브: Before/After 4개 대상의 상태와 인수 테스트 결과를 한 화면에서 본다.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTS, ALL, resolve, isUp, loadSuite } from '../lib.mjs';
import { runSuite } from '../accept-lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.HUB_PORT || PORTS.hub);

async function status() {
  const out = [];
  for (const id of ALL) {
    const a = resolve(id, false);
    const b = resolve(id, true);
    out.push({ id, demo: a.demo, kind: a.kind, port: a.port, up: await isUp(a.port), livePort: b.port, liveUp: await isUp(b.port) });
  }
  return out;
}

async function accept(id, live) {
  const t = resolve(id, live);
  if (!(await isUp(t.port))) return { error: `:${t.port} 가 꺼져 있습니다` };
  return runSuite(await loadSuite(t.demo), `http://127.0.0.1:${t.port}`);
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const json = (code, body) => {
      res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    };
    try {
      if (url.pathname === '/') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(path.join(here, 'index.html')));
      }
      if (url.pathname === '/api/status') return json(200, { targets: await status() });
      if (url.pathname === '/api/accept' && req.method === 'POST') {
        const id = url.searchParams.get('target');
        if (!ALL.includes(id)) return json(404, { error: '알 수 없는 대상' });
        return json(200, await accept(id, url.searchParams.get('live') === '1'));
      }
      json(404, { error: 'not found' });
    } catch (e) {
      json(500, { error: String(e.message || e) });
    }
  })
  .listen(PORT, () => console.log(`비교 허브: http://localhost:${PORT}`));
