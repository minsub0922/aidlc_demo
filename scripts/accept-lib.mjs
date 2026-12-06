// 인수 테스트 실행기. 각 케이스는 실행 중인 서버(baseUrl)에 HTTP 로만 접근한다.
export function client(baseUrl) {
  return async function api(method, path, body) {
    const r = await fetch(baseUrl + path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = {};
    try {
      json = await r.json();
    } catch {
      /* 본문 없음 */
    }
    return { status: r.status, json };
  };
}

export class Expect extends Error {}

export function expect(cond, message) {
  if (!cond) throw new Expect(message);
}

export const is4xx = (res) => res.status >= 400 && res.status < 500;

/** suite = { name, setup(api), cases: [{ id, policy, title, run(api) }] } */
export async function runSuite(suite, baseUrl) {
  const api = client(baseUrl);
  const results = [];
  for (const c of suite.cases) {
    const started = Date.now();
    let ok = true;
    let detail = '';
    try {
      await suite.setup(api);
      await c.run(api);
    } catch (e) {
      ok = false;
      detail = e instanceof Expect ? e.message : `실행 오류: ${e.message}`;
    }
    results.push({ id: c.id, policy: c.policy, title: c.title, ok, detail, ms: Date.now() - started });
  }
  const passed = results.filter((r) => r.ok).length;
  return { suite: suite.name, baseUrl, passed, total: results.length, results };
}

export function printReport(rep) {
  console.log(`\n${rep.suite}  →  ${rep.baseUrl}`);
  for (const r of rep.results) {
    console.log(`  ${r.ok ? '✔' : '✘'} ${r.id.padEnd(4)} ${r.title}${r.ok ? '' : `\n         └ ${r.detail}`}`);
  }
  console.log(`  결과: ${rep.passed} / ${rep.total} 통과\n`);
}
