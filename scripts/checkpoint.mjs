#!/usr/bin/env node
// 체크포인트: 라이브 작업 폴더를 통째로 복사해 두었다가 그대로 되돌린다.
// AI-DLC 의 진행 상태에는 git 에 올라가지 않는 파일(.aidlc-engine/, 커서, worktree)이 섞여 있어서
// 브랜치 전환이 아니라 "폴더 스냅샷"으로 저장한다. 같은 경로로 되돌리므로 worktree 경로도 유지된다.
//
//   node scripts/checkpoint.mjs save <demo1-after|demo2-after|...> <이름>
//   node scripts/checkpoint.mjs goto <대상> <이름>     현재 폴더를 지우고 스냅샷으로 교체
//   node scripts/checkpoint.mjs list
import fs from 'node:fs';
import path from 'node:path';
import { LIVE, CHECKPOINTS } from './lib.mjs';

const [cmd, target, name] = process.argv.slice(2);
const liveDir = target && path.join(LIVE, target);
const cpDir = target && name && path.join(CHECKPOINTS, target, name);
const copy = (from, to) => fs.cpSync(from, to, { recursive: true, verbatimSymlinks: true });

if (cmd === 'list') {
  if (!fs.existsSync(CHECKPOINTS)) {
    console.log('저장된 체크포인트가 없습니다.');
  } else {
    // 폴더만 본다 (macOS 가 exFAT 드라이브에 만드는 '._*' 파일 제외)
    const dirs = (p) => fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('._')).map((d) => d.name);
    for (const t of dirs(CHECKPOINTS)) {
      for (const n of dirs(path.join(CHECKPOINTS, t))) {
        const st = fs.statSync(path.join(CHECKPOINTS, t, n));
        console.log(`${t.padEnd(14)} ${n.padEnd(28)} ${st.mtime.toLocaleString()}`);
      }
    }
  }
} else if (cmd === 'save' && cpDir) {
  if (!fs.existsSync(liveDir)) throw new Error(`작업 폴더가 없습니다: ${liveDir}`);
  fs.rmSync(cpDir, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(cpDir), { recursive: true });
  copy(liveDir, cpDir);
  console.log(`✔ 저장: ${target} → ${name}`);
} else if (cmd === 'goto' && cpDir) {
  if (!fs.existsSync(cpDir)) throw new Error(`체크포인트가 없습니다: ${target}/${name}  (node scripts/checkpoint.mjs list)`);
  fs.rmSync(liveDir, { recursive: true, force: true });
  copy(cpDir, liveDir);
  console.log(`✔ 전환: ${target} ← ${name}\n  에이전트 세션은 새로 열어야 합니다 (이전 세션은 바뀐 폴더를 모릅니다).`);
} else {
  console.log('사용법\n  node scripts/checkpoint.mjs save <대상> <이름>\n  node scripts/checkpoint.mjs goto <대상> <이름>\n  node scripts/checkpoint.mjs list');
}
