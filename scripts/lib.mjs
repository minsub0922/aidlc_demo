// 데모 스크립트 공통: 포트 표, 프로세스 기동/종료, 경로
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LIVE = path.resolve(ROOT, '..', 'live'); // 라이브 실행용 작업 폴더 (레포 밖)
export const CHECKPOINTS = path.resolve(ROOT, '..', 'checkpoints'); // 리허설 때 떠 두는 스냅샷
export const RUN = path.join(ROOT, '.run'); // pid, 로그
export const PORTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'ports.json'), 'utf8'));

export function target(id) {
  const t = PORTS.targets[id];
  if (!t) {
    console.error(`알 수 없는 대상: ${id}\n사용할 수 있는 대상: ${Object.keys(PORTS.targets).join(', ')}`);
    process.exit(1);
  }
  return { id, ...t };
}

/** liveDir 가 배열이면 앞에서부터 실제로 있는 폴더를 쓴다 (예: 개발자 B 클론이 있으면 그쪽). */
function liveCwd(liveDir) {
  const list = Array.isArray(liveDir) ? liveDir : [liveDir];
  const hit = list.find((d) => fs.existsSync(path.join(LIVE, d, 'package.json')));
  return path.join(LIVE, hit || list[list.length - 1]);
}

/** 사전 준비본(레포 안)과 라이브 실행본(live/)의 폴더·포트를 구분한다. */
export function resolve(id, live) {
  const t = target(id);
  return {
    ...t,
    key: live ? `${id}-live` : id,
    cwd: live ? liveCwd(t.liveDir) : path.join(ROOT, t.dir),
    port: live ? t.livePort : t.port,
    env: live ? t.liveExtraEnv || {} : t.extraEnv || {},
  };
}

export function isUp(port) {
  return new Promise((ok) => {
    const s = net.connect({ port, host: '127.0.0.1' });
    s.once('connect', () => (s.destroy(), ok(true)));
    s.once('error', () => ok(false));
    s.setTimeout(700, () => (s.destroy(), ok(false)));
  });
}

export async function waitUp(port, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await isUp(port)) return true;
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

const pidFile = (key) => path.join(RUN, `${key}.pid`);

export async function start(id, live) {
  const t = resolve(id, live);
  if (!fs.existsSync(path.join(t.cwd, 'package.json'))) {
    console.log(`- ${t.key}: ${t.cwd} 에 package.json 이 없어 건너뜁니다`);
    return false;
  }
  if (await isUp(t.port)) {
    console.log(`- ${t.key}: 이미 :${t.port} 에서 실행 중`);
    return true;
  }
  fs.mkdirSync(RUN, { recursive: true });
  const log = fs.openSync(path.join(RUN, `${t.key}.log`), 'w');
  const env = { ...process.env, PORT: String(t.port), DEMO_TEST_HOOKS: '1' };
  for (const [k, v] of Object.entries(t.env)) env[k] = String(v);
  // npm start 와 같은 명령을 직접 실행한다 (Windows 에서 npm.cmd 를 거치지 않으려고)
  const startCmd = JSON.parse(fs.readFileSync(path.join(t.cwd, 'package.json'), 'utf8')).scripts?.start || 'node server.js';
  const [cmd, ...args] = startCmd.split(' ');
  const child = spawn(cmd === 'node' ? process.execPath : cmd, args, { cwd: t.cwd, env, detached: true, stdio: ['ignore', log, log] });
  child.unref();
  fs.writeFileSync(pidFile(t.key), String(child.pid));
  const up = await waitUp(t.port);
  console.log(up ? `✔ ${t.key}: http://localhost:${t.port}` : `✘ ${t.key}: 기동 실패 — .run/${t.key}.log 확인`);
  return up;
}

export function stop(id, live) {
  const t = resolve(id, live);
  const f = pidFile(t.key);
  if (!fs.existsSync(f)) return false;
  const pid = Number(fs.readFileSync(f, 'utf8'));
  try {
    // detached 로 띄웠으므로 프로세스 그룹째 종료한다 (Unit 3개를 띄우는 start.js 포함)
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(pid), '/T', '/F']);
    else process.kill(-pid, 'SIGTERM');
  } catch {
    /* 이미 종료됨 */
  }
  fs.rmSync(f, { force: true });
  console.log(`■ ${t.key}: 종료`);
  return true;
}

export async function loadSuite(demo) {
  const mod = await import(pathToFileURL(path.join(ROOT, PORTS.suites[demo])).href);
  return mod.default;
}

export const ALL = Object.keys(PORTS.targets);
