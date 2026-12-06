#!/usr/bin/env node
// 데모 실행 도구
//   node scripts/demo.mjs up <대상|all> [--live]     서버 기동 (사전 준비본, --live 는 live/ 폴더의 결과물)
//   node scripts/demo.mjs down <대상|all> [--live]   서버 종료
//   node scripts/demo.mjs status                      포트 상태
//   node scripts/demo.mjs accept <대상|all> [--live]  인수 테스트 실행
//   node scripts/demo.mjs hub                         비교 허브 (http://localhost:4000)
//   node scripts/demo.mjs diff <demo2-before|demo2-after>   base 대비 변경 파일
import path from 'node:path';
import { spawnSync, spawn } from 'node:child_process';
import { ROOT, PORTS, ALL, resolve, isUp, start, stop, loadSuite } from './lib.mjs';
import { runSuite, printReport } from './accept-lib.mjs';

const [cmd, what, ...rest] = process.argv.slice(2);
const live = rest.includes('--live') || what === '--live';
const ids = !what || what === 'all' || what === '--live' ? ALL : [what];

async function accept(id) {
  const t = resolve(id, live);
  if (!(await isUp(t.port))) {
    console.log(`\n${t.key}: :${t.port} 가 꺼져 있습니다 → node scripts/demo.mjs up ${id}${live ? ' --live' : ''}`);
    return null;
  }
  const rep = await runSuite(await loadSuite(t.demo), `http://127.0.0.1:${t.port}`);
  printReport(rep);
  return rep;
}

switch (cmd) {
  case 'up':
    for (const id of ids) await start(id, live);
    break;
  case 'down':
    for (const id of ids) stop(id, live);
    break;
  case 'status': {
    console.log(`hub            :${PORTS.hub}  ${(await isUp(PORTS.hub)) ? '실행 중' : '꺼짐'}`);
    for (const id of ALL) {
      const a = resolve(id, false);
      const b = resolve(id, true);
      console.log(`${id.padEnd(14)} :${a.port}  ${(await isUp(a.port)) ? '실행 중' : '꺼짐'}    live :${b.port}  ${(await isUp(b.port)) ? '실행 중' : '꺼짐'}`);
    }
    break;
  }
  case 'accept': {
    const reps = [];
    for (const id of ids) reps.push([id, await accept(id)]);
    if (reps.length > 1) {
      console.log('요약');
      for (const [id, r] of reps) console.log(`  ${id.padEnd(14)} ${r ? `${r.passed} / ${r.total}` : '꺼짐'}`);
    }
    break;
  }
  case 'hub': {
    const child = spawn(process.execPath, [path.join(ROOT, 'scripts', 'hub', 'server.mjs')], { stdio: 'inherit' });
    child.on('exit', (c) => process.exit(c ?? 0));
    break;
  }
  case 'diff': {
    const t = resolve(what, false);
    const r = spawnSync('git', ['diff', '--no-index', '--stat', path.join(ROOT, 'demo2-brownfield', 'base'), t.cwd], { stdio: 'inherit' });
    process.exit(r.status === 1 ? 0 : r.status ?? 0);
    break;
  }
  default:
    console.log(`사용법
  node scripts/demo.mjs up <대상|all> [--live]
  node scripts/demo.mjs down <대상|all> [--live]
  node scripts/demo.mjs status
  node scripts/demo.mjs accept <대상|all> [--live]
  node scripts/demo.mjs hub
  node scripts/demo.mjs diff <demo2-before|demo2-after>

대상: ${ALL.join(', ')}`);
}
