#!/usr/bin/env node
// 라이브 실행 결과를 레포의 before/after 폴더로 가져온다 (demo-test 브랜치에서 실행).
//   node scripts/collect.mjs <demo1-before|demo1-after|demo2-before|demo2-after>
// 가져온 뒤 직접 커밋한다:  git add -A && git commit -m "demo1 after: 리허설 결과"
import fs from 'node:fs';
import path from 'node:path';
import { resolve } from './lib.mjs';

const id = process.argv[2];
if (!id) {
  console.log('사용법: node scripts/collect.mjs <demo1-before|demo1-after|demo2-before|demo2-after>');
  process.exit(1);
}
const from = resolve(id, true).cwd;
const to = resolve(id, false).cwd;
if (!fs.existsSync(from)) throw new Error(`라이브 작업 폴더가 없습니다: ${from}`);

const SKIP = new Set(['.git', 'node_modules', '.aidlc', '.run']);
fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, {
  recursive: true,
  filter: (src) => !SKIP.has(path.basename(src)) && !src.includes(`${path.sep}.aidlc-engine`),
});
console.log(`✔ ${from}\n  → ${to}\n확인:  node scripts/demo.mjs up ${id} && node scripts/demo.mjs accept ${id}`);
