#!/usr/bin/env node
// 라이브 실행용 작업 폴더(../live/)를 준비한다. AI-DLC 는 "프로젝트 폴더 = git 저장소 최상위" 일 때
// 팀 모드까지 쓸 수 있으므로, 이 레포 안이 아니라 바깥에 독립 저장소로 만든다.
//
//   node scripts/stage.mjs prepare <demo1-before|demo1-after|demo2-before|demo2-after|all>
//   node scripts/stage.mjs path <대상>      작업 폴더 경로 출력
//
// 이미 있는 폴더는 건드리지 않는다. 다시 만들려면 폴더를 지우거나 checkpoint.mjs goto 를 쓴다.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, LIVE } from './lib.mjs';

const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}\n${r.stderr}`);
  return r.stdout.trim();
};
// macOS 가 exFAT·네트워크 드라이브에 만드는 '._*' (AppleDouble) 파일은 복사하지도, 커밋하지도 않는다.
// 커밋되면 클론할 때 macOS 가 새로 만든 같은 이름 파일과 부딪혀 checkout 이 실패한다.
const junk = (p) => path.basename(p).startsWith('._') || path.basename(p) === '.DS_Store';
const copy = (from, to) => fs.cpSync(from, to, { recursive: true, filter: (p) => !junk(p) });
const IGNORE = '._*\n.DS_Store\n';
const ident = ['-c', 'user.name=demo', '-c', 'user.email=demo@example.com'];

const TARGETS = {
  // 일반 에이전트용 빈 폴더. 공통 기술 조건 문서만 넣는다.
  'demo1-before'(dir) {
    fs.mkdirSync(dir, { recursive: true });
    copy(path.join(ROOT, 'demo1-greenfield', 'CONTRACT.md'), path.join(dir, 'CONTRACT.md'));
  },
  // AI-DLC 용 빈 저장소. 소스 파일이 없어야 Greenfield 로 감지된다 (문서 1장은 소스가 아니다).
  'demo1-after'(dir) {
    fs.mkdirSync(dir, { recursive: true });
    copy(path.join(ROOT, 'demo1-greenfield', 'CONTRACT.md'), path.join(dir, 'CONTRACT.md'));
    fs.writeFileSync(path.join(dir, '.gitignore'), IGNORE);
    git(dir, 'init', '-q', '-b', 'main');
    git(dir, 'add', '-A');
    git(dir, ...ident, 'commit', '-q', '-m', '공통 기술 조건');
  },
  // 일반 에이전트용 레거시 사본.
  'demo2-before'(dir) {
    copy(path.join(ROOT, 'demo2-brownfield', 'base'), dir);
    copy(path.join(ROOT, 'demo2-brownfield', 'CONTRACT.md'), path.join(dir, 'CONTRACT.md'));
  },
  // 담당자 교체 시연용: 공유 원격(remote.git) + 개발자 A 클론(dev-a). 개발자 B 는 시연 중에 직접 클론한다.
  'demo2-after'(dir) {
    fs.mkdirSync(dir, { recursive: true });
    const seed = path.join(dir, '_seed');
    copy(path.join(ROOT, 'demo2-brownfield', 'base'), seed);
    copy(path.join(ROOT, 'demo2-brownfield', 'CONTRACT.md'), path.join(seed, 'CONTRACT.md'));
    fs.writeFileSync(path.join(seed, '.gitignore'), IGNORE);
    git(seed, 'init', '-q', '-b', 'main');
    git(seed, 'add', '-A');
    git(seed, ...ident, 'commit', '-q', '-m', 'coupon-api v3.4.1');
    git(dir, 'clone', '-q', '--bare', seed, 'remote.git');
    git(dir, 'clone', '-q', path.join(dir, 'remote.git'), 'dev-a');
    fs.rmSync(seed, { recursive: true, force: true });
  },
};

const [cmd, what] = process.argv.slice(2);
const ids = what === 'all' ? Object.keys(TARGETS) : [what];

if (cmd === 'path' && TARGETS[what]) {
  console.log(path.join(LIVE, what));
} else if (cmd === 'prepare' && ids.every((id) => TARGETS[id])) {
  fs.mkdirSync(LIVE, { recursive: true });
  for (const id of ids) {
    const dir = path.join(LIVE, id);
    if (fs.existsSync(dir)) {
      console.log(`- ${id}: 이미 있음 (${dir})`);
      continue;
    }
    TARGETS[id](dir);
    console.log(`✔ ${id}: ${dir}`);
  }
  console.log('\nAI-DLC 를 쓰는 폴더(demo1-after, demo2-after/dev-a)에서는 한 번씩 실행:\n  aidlc config --harness claude --yes && aidlc doctor');
} else {
  console.log('사용법\n  node scripts/stage.mjs prepare <demo1-before|demo1-after|demo2-before|demo2-after|all>\n  node scripts/stage.mjs path <대상>');
}
