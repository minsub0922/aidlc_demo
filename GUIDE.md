# GUIDE — 4분할 터미널로 데모 따라 하기

이 문서를 위에서부터 순서대로 복사·붙여 넣기 하면 데모 두 개를 재현할 수 있습니다. 진행 방식은 이렇습니다.

1. `main` 에서 **새 브랜치**를 만들어 시작합니다.
2. 터미널을 **4칸**으로 나눠 Demo 1·2 의 Before·After 를 **동시에** 돌립니다.
3. 비교 허브(http://localhost:4000)에서 네 결과를 나란히 봅니다.
4. 끝나면 결과를 그 브랜치에 커밋합니다. **push 하지 않습니다.**

- 설명 없이 입력할 것만 보려면 [GUIDE-QUICK.md](GUIDE-QUICK.md) 를 보세요.
- [RUNBOOK.md](RUNBOOK.md) 의 시간표는 터미널 3개로 하나씩 진행하는 방식입니다. 4칸 동시 진행 시간표는 이 문서 8장에 있습니다.
- AI-DLC 명령과 화면 문구는 **AI-DLC Workflows v2.11.5 문서 기준**입니다. 버전에 따라 문구가 조금 다를 수 있습니다. 문서와 다르게 동작하면 `aidlc doctor`, `/aidlc --help` 를 따르세요.

## 목차

| 장 | 내용 | 언제 |
|---|---|---|
| [0](#0-표기-규칙과-화면-배치) | 표기 규칙과 화면 배치 | 먼저 읽기 |
| [1](#1-준비물) | 준비물 | 처음 한 번 |
| [2](#2-폴더-만들기와-레포-받기) | 폴더 만들기와 레포 받기 | 처음 한 번 |
| [3](#3-라이브-작업-폴더와-출발점-체크포인트) | 라이브 작업 폴더와 출발점 체크포인트 | 처음 한 번 |
| [4](#4-시작-루틴--브랜치-초기화-허브-4분할) | **시작 루틴** — 브랜치, 초기화, 허브, 4분할 | 리허설·강의 때마다 |
| [5](#5-리허설--4칸을-동시에-돌리며-체크포인트-만들기) | 리허설 — 4칸을 동시에 돌리며 체크포인트 만들기 | 강의 전 한 번 (2~3시간) |
| [6](#6-결과-비교) | 결과 비교 | 리허설·강의 끝 |
| [7](#7-결과를-브랜치에-커밋하기-push-하지-않음) | 결과를 브랜치에 커밋하기 (push 하지 않음) | 리허설·강의 끝 |
| [8](#8-강의-당일--4칸-동시-진행-40분) | **강의 당일** — 4칸 동시 진행 40분 | 강의 |
| [9](#9-정리) | 정리 | 끝나고 |
| [10](#10-문제가-생겼을-때) | 문제가 생겼을 때 | |
| [부록 A](#부록-a-demo-test-준비본-보기-로컬에-있을-때) | `demo-test` 준비본 보기 | 로컬에 있을 때만 |

---

## 0. 표기 규칙과 화면 배치

### 0-1. 표기

- `bash` 블록: **터미널(셸)** 에 입력합니다.
- `text` 블록: **Claude Code 입력창**에 그대로 붙여 넣습니다. (`claude` 를 실행한 뒤 나오는 입력창)
- **굵은 글씨**: 화면에서 고르는 선택지입니다. (예: **Approve**, **Use a different plan**)
- **①②③④**: 4분할 터미널의 칸 번호입니다.

### 0-2. 경로 변수 `$REPO`, `$LIVE` 와 `live/` 폴더

문서의 명령에는 절대 경로가 없습니다. 레포 위치에서 계산한 변수 두 개만 씁니다. 그래서 어느 PC, 어느 폴더에 레포를 받아도 그대로 동작하고, 레포 폴더 이름이 달라도 됩니다.

| 변수 | 뜻 | 정하는 법 |
|---|---|---|
| `$REPO` | 이 레포의 최상위 폴더 | `git rev-parse --show-toplevel` |
| `$LIVE` | 라이브 작업 폴더 = `$REPO/../live` (레포 **옆**) | `$REPO` 의 부모 + `/live` |

```text
(레포를 받은 폴더)/
├── <레포>/            ← $REPO   (예: aidlc-demo)
├── live/              ← $LIVE   3-1 절의 stage.mjs 가 만든다
└── checkpoints/       ←         3-4 절부터 checkpoint.mjs 가 만든다
```

- **`live/` 와 `checkpoints/` 는 직접 만들지 않습니다.** 3장 전에는 없는 게 정상입니다.
- 두 변수는 2-2 절의 세 줄로 정합니다. 4분할(`scripts/panes.sh`)의 네 칸에는 자동으로 들어갑니다. 그 밖에 새 터미널을 열면 **레포 폴더로 `cd` 한 뒤** 2-2 절의 세 줄을 다시 입력합니다.

**`live/` 가 레포 밖에 있는 이유** — 레포 안에 두지 않는 것은 의도한 설계입니다.

1. **AI-DLC 는 작업 폴더가 git 저장소의 최상위여야 합니다.** `live/demo1-after` 는 자기 worktree(개발자 A·B)를, `live/demo2-after` 는 자기 원격(`remote.git`)과 클론 두 개(`dev-a`, `dev-b`)를 가진 독립 저장소입니다. 레포 안에 두면 저장소 안에 저장소가 들어갑니다.
2. **Before 에이전트가 정답을 보면 안 됩니다.** `live/demo1-before`, `live/demo2-before` 는 git 저장소가 아닙니다. 레포 안에 있으면 에이전트가 레포 전체를 프로젝트로 보고 `prompts/*/03-policy-answers.md`(정책 답안지), `acceptance/`(인수 테스트)를 읽을 수 있습니다.
3. **브랜치를 바꾸거나 결과를 커밋해도 작업 폴더가 흔들리지 않습니다.** 데모 브랜치에서 `git switch`·`git add -A` 를 해도 `live/`, `checkpoints/` 는 건드려지지 않습니다.

### 0-3. 4분할 배치

```text
┌──────────────────────────────┬──────────────────────────────┐
│ ① Demo 1 Before              │ ③ Demo 2 Before              │
│   live/demo1-before          │   live/demo2-before          │
│   일반 에이전트              │   일반 에이전트              │
├──────────────────────────────┼──────────────────────────────┤
│ ② Demo 1 After               │ ④ Demo 2 After               │
│   live/demo1-after           │   live/demo2-after/dev-a     │
│   AI-DLC (main, 통합 담당)   │   AI-DLC (개발자 A)          │
└──────────────────────────────┴──────────────────────────────┘
           브라우저: http://localhost:4000 (허브, 라이브 실행본)
```

Before 칸(①③)은 일반 에이전트가 끝나면 비게 됩니다. 그 뒤에는 같은 데모의 After 를 돕는 역할로 다시 씁니다.

| 칸 | 처음 | 나중에 바뀌는 역할 |
|---|---|---|
| ① | Demo 1 Before | Demo 1 팀 단계에서 **개발자 A** (`reservation` worktree) |
| ② | Demo 1 After — main | 팀 단계에서 잠깐 **개발자 B** (`approval-notify` worktree) 로 갔다가 main 으로 돌아옴 |
| ③ | Demo 2 Before | 담당자 교체 단계에서 **개발자 B** (`dev-b` 클론) |
| ④ | Demo 2 After — 개발자 A (`dev-a`) | |

| 대상 | 라이브 포트 | 띄우는 명령 |
|---|---|---|
| 허브 | 4000 | 4-3 절 |
| ① Demo 1 Before | 4301 | `node "$REPO/scripts/demo.mjs" up demo1-before --live` |
| ② Demo 1 After | 4302 (내부 4311, 4312) | `node "$REPO/scripts/demo.mjs" up demo1-after --live` |
| ③ Demo 2 Before | 4401 | `node "$REPO/scripts/demo.mjs" up demo2-before --live` |
| ④ Demo 2 After | 4402 | `node "$REPO/scripts/demo.mjs" up demo2-after --live` (`dev-b` 가 있으면 `dev-b` 를 띄움) |

레포 스크립트는 `node "$REPO/scripts/…"` 처럼 변수로 부릅니다. 그래서 어느 칸에서든 `cd` 없이 실행할 수 있습니다.

### 0-4. 체크포인트 규칙

체크포인트는 `live/<대상>` 폴더를 통째로 `checkpoints/<대상>/<이름>` 에 복사해 둔 것입니다. `goto` 를 하면 지금 폴더를 **지우고** 스냅샷으로 바꿉니다.

- `save`·`goto` 전에는 **그 폴더 안에서 돌던 Claude Code 를 모두 종료**합니다 (`/exit`). Demo 1 은 worktree 가 `live/demo1-after` 안에 있어서 ①·② 둘 다 해당합니다.
- `goto` 뒤에는 그 폴더에 있던 칸에서 **`cd` 로 다시 들어가야** 합니다. 폴더가 지워졌다가 다시 생겼기 때문입니다. 이 문서의 `goto` 명령에는 `&& cd …` 가 붙어 있습니다.

### 0-5. 다 끝나면 이렇게 됩니다

```text
(레포를 받은 폴더)/
├── <레포>/                      ← $REPO. 데모 브랜치에서 작업
├── live/                        ← $LIVE. 라이브 작업 폴더 (레포 밖)
│   ├── demo1-before/            ← ①
│   ├── demo1-after/             ← ② (+ .aidlc/worktrees/ 아래 개발자 A·B)
│   ├── demo2-before/            ← ③
│   └── demo2-after/
│       ├── remote.git/          ← 공유 원격
│       ├── dev-a/               ← ④
│       └── dev-b/               ← ③ (담당자 교체 때 생성)
└── checkpoints/
    ├── demo1-before/  cp1-before-ready, cp1-before-built
    ├── demo1-after/   cp1-ready, cp1a-questions, cp1b-skeleton-approved, cp1c-units-built, cp1d-landed, cp1e-built
    ├── demo2-before/  cp2-before-ready, cp2-before-built
    └── demo2-after/   cp2-ready, cp2a-re-done, cp2b-parked-pushed, cp2c-built
```

`live/` 와 `checkpoints/` 가 레포 바깥에 있는 이유는 0-2 절에 있습니다.

---

## 1. 준비물

```bash
node -v            # v20 이상
git --version
claude --version   # Claude Code. 로그인이 안 돼 있으면 claude 를 한 번 실행해 로그인
tmux -V            # 4분할용. 없으면 아래 설치
```

```bash
brew install tmux          # macOS
# sudo apt install tmux    # Ubuntu / WSL
```

AI-DLC 설치:

```bash
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.sh | sh
```

```powershell
# Windows PowerShell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex
```

터미널을 새로 열고 확인합니다.

```bash
aidlc version      # v2.11.5 기준으로 작성됨
```

이 레포는 npm 패키지를 하나도 설치하지 않습니다 (`npm install` 불필요).

---

## 2. 폴더 만들기와 레포 받기

### 2-1. 레포 받기

이미 레포를 받아 두었다면 이 절은 건너뛰고, 그 레포 폴더로 `cd` 한 뒤 2-2 절로 갑니다.

`live/`, `checkpoints/` 가 레포 **옆**에 생기므로, 데모 전용 폴더를 하나 만들고 그 안에 받는 것을 권합니다. 터미널을 연 위치(어디든)에서:

```bash
mkdir aidlc-lecture
cd aidlc-lecture
git clone https://github.com/minsub0922/aidlc_demo.git aidlc-demo
cd aidlc-demo
```

### 2-2. 경로 변수 정하기

**레포 폴더 안에서** 실행합니다.

```bash
export REPO="$(git rev-parse --show-toplevel)"
export LIVE="$(cd "$REPO/.." && pwd)/live"
echo "REPO=$REPO"; echo "LIVE=$LIVE"
```

`REPO` 는 레포 폴더, `LIVE` 는 그 옆의 `live` 로 나오면 됩니다. (`live` 는 아직 없어도 됩니다)

- 변수는 그 터미널에서만 살아 있습니다. 4분할(4-4 절)의 네 칸에는 자동으로 들어갑니다.
- 그 밖에 새 터미널을 열었으면 레포 폴더로 `cd` 한 뒤 위 세 줄을 다시 입력합니다.

---

## 3. 라이브 작업 폴더와 출발점 체크포인트

처음 한 번만 합니다. 이미 했다면 4장으로 갑니다.

### 3-1. 폴더 4개 만들기

`live/` 폴더는 이 명령이 레포 옆(`$LIVE`)에 만듭니다. 미리 만들어 둘 필요가 없습니다.

```bash
cd "$REPO"
node scripts/stage.mjs prepare all
ls "$LIVE"
```

```text
✔ demo1-before: …/live/demo1-before
✔ demo1-after: …/live/demo1-after
✔ demo2-before: …/live/demo2-before
✔ demo2-after: …/live/demo2-after
```

| 폴더 | 만들어진 내용 |
|---|---|
| `live/demo1-before` | 빈 폴더 + `CONTRACT.md` (git 아님) |
| `live/demo1-after` | `git init -b main` + `CONTRACT.md`, `.gitignore` 커밋 1개. 원격 없음 |
| `live/demo2-before` | 레거시 `coupon-api` 사본 + `CONTRACT.md` (git 아님) |
| `live/demo2-after/remote.git` | 레거시 코드가 커밋된 공유 원격 (bare) |
| `live/demo2-after/dev-a` | `remote.git` 의 클론 = 개발자 A |

### 3-2. AI-DLC 설정 — Demo 1 After

```bash
cd "$LIVE/demo1-after"
aidlc config --harness claude --yes
aidlc doctor
git add -A
git commit -m "AI-DLC 설정"
```

Demo 1 에는 원격 저장소를 두지 않습니다. 원격이 없어야 팀 모드가 "한 PC 에서 claim → publish → pin → gate → land" 흐름으로 갑니다.

### 3-3. AI-DLC 설정 — Demo 2 After (개발자 A)

설정을 커밋·push 해 두어야 나중에 개발자 B 의 클론에서도 `/aidlc` 가 뜹니다.

```bash
cd "$LIVE/demo2-after/dev-a"
aidlc config --harness claude --yes
aidlc doctor
git add -A
git commit -m "AI-DLC 설정"
git push
```

### 3-4. 출발점 체크포인트 저장

리허설과 강의는 매번 이 네 지점에서 시작합니다.

```bash
cd "$REPO"
node scripts/checkpoint.mjs save demo1-before cp1-before-ready
node scripts/checkpoint.mjs save demo1-after  cp1-ready
node scripts/checkpoint.mjs save demo2-before cp2-before-ready
node scripts/checkpoint.mjs save demo2-after  cp2-ready
node scripts/checkpoint.mjs list
```

---

## 4. 시작 루틴 — 브랜치, 초기화, 허브, 4분할

리허설이든 강의든 **매번 이 순서로** 시작합니다. 아직 4분할을 열기 전이니 일반 터미널 하나에서 합니다.

### 4-1. `main` 에서 새 브랜치 만들기

레포 폴더로 `cd` 한 뒤:

```bash
export REPO="$(git rev-parse --show-toplevel)"
export LIVE="$(cd "$REPO/.." && pwd)/live"
ls "$LIVE"            # demo1-after demo1-before demo2-after demo2-before. 없으면 3장
cd "$REPO"
git switch main
git pull
git switch -c demo/$(date +%Y%m%d-%H%M)
git branch --show-current
```

브랜치 이름은 `demo/20261207-1400` 같은 모양이 됩니다. 리허설이면 `rehearsal/…` 처럼 바꿔도 됩니다. 이 브랜치는 7장에서 결과를 커밋하는 곳이고, **push 하지 않습니다.**

### 4-2. 라이브 폴더를 출발점으로 되돌리기

이전에 띄운 서버를 끄고, 네 폴더를 3-4 절의 출발점으로 바꿉니다.

```bash
cd "$REPO"
node scripts/demo.mjs down all --live
node scripts/checkpoint.mjs goto demo1-before cp1-before-ready
node scripts/checkpoint.mjs goto demo1-after  cp1-ready
node scripts/checkpoint.mjs goto demo2-before cp2-before-ready
node scripts/checkpoint.mjs goto demo2-after  cp2-ready
```

### 4-3. 허브를 백그라운드로 띄우기

```bash
cd "$REPO"
mkdir -p .run
nohup node scripts/demo.mjs hub > .run/hub.log 2>&1 &
```

브라우저로 http://localhost:4000 을 열고 화면 위 **라이브 실행본** 버튼을 누릅니다. 아직 아무것도 안 떠 있으므로 네 칸이 모두 "꺼짐" 이면 정상입니다.

### 4-4. 4분할 열기

```bash
cd "$REPO"
bash scripts/panes.sh
```

tmux 세션 `aidlc` 가 열리고 0-3 절 배치대로 네 칸이 각자 폴더에서 시작합니다. 칸 위 테두리에 `① Demo1 Before` 처럼 이름이 보입니다.

| tmux 조작 | 키 |
|---|---|
| 칸 이동 | 마우스로 클릭 (마우스 켜 둠) 또는 `Ctrl+b` 다음 방향키 |
| 한 칸 크게 / 되돌리기 | `Ctrl+b` 다음 `z` |
| 세션에서 잠깐 나오기 (계속 돌아감) | `Ctrl+b` 다음 `d` → 다시 붙기: `tmux attach -t aidlc` |
| 세션 닫기 | `tmux kill-session -t aidlc` |

<details>
<summary>tmux 없이 직접 4칸을 만들 때 (iTerm2 등) — 펼치기</summary>

iTerm2: `Cmd+D` (좌우 분할), `Cmd+Shift+D` (위아래 분할) 로 4칸을 만들고 각 칸에 입력합니다.

새 칸에는 경로 변수가 없습니다. 4-1 절을 실행한 터미널에서 아래를 실행하면 붙여 넣을 한 줄이 나옵니다.

```bash
echo "export REPO=\"$REPO\" LIVE=\"$LIVE\""
```

그 한 줄을 네 칸에 각각 붙여 넣은 뒤, 칸마다 이동합니다.

```bash
# ① 왼쪽 위
cd "$LIVE/demo1-before"
```

```bash
# ② 왼쪽 아래
cd "$LIVE/demo1-after"
```

```bash
# ③ 오른쪽 위
cd "$LIVE/demo2-before"
```

```bash
# ④ 오른쪽 아래
cd "$LIVE/demo2-after/dev-a"
```

</details>

---

## 5. 리허설 — 4칸을 동시에 돌리며 체크포인트 만들기

강의에서 건너뛸 구간을 미리 끝까지 돌리고 **체크포인트 12개**를 더 떠 둡니다. 4장 시작 루틴을 마친 상태에서 시작합니다.

진행 흐름:

```text
① Before 프롬프트 ──(구현, 자동)────────────► 끝 → 띄우기·저장 ─► 팀 단계에서 개발자 A ─────►
② /aidlc ─ 플랜 ─ 역질문 ─ Unit ─ 계약 ─ Skeleton ─► 팀 단계 (개발자 B → main) ─► dashboard ─►
③ Before 프롬프트 ──(구현, 자동)──► 끝 → 띄우기·저장 ─────────────────► 교체 단계에서 개발자 B ─►
④ /aidlc ─ 플랜 ─ 역공학(자동) ─ 요구사항 ─ 멈추고 push ─────────────────────────────────────►
```

①③ 은 붙여 넣기만 하면 혼자 돕니다. 손이 가는 곳은 ② 와 ④ 입니다. 아래 절 번호 순서대로 하면 됩니다.

### 5-1. ① ③ — Before 시작 (붙여 넣고 돌게 둔다)

**①**

```bash
claude
```

처음 열면 폴더를 믿을지 묻습니다 → **Yes, I trust this folder**. 붙여 넣기:

```text
사내 공용 장비 대여/반납 웹앱을 만들어줘.
팀장 승인, 연체 알림, 부서별 대시보드가 필요해.
기술 조건은 CONTRACT.md 를 그대로 따르고, 묻지 말고 끝까지 만들어서 바로 실행할 수 있게 해줘.
```

**③**

```bash
npm test 2>&1 | tail -5        # 손대기 전: 12건 통과
claude
```

**Yes, I trust this folder** → 붙여 넣기:

```text
이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
기술 조건은 CONTRACT.md 를 따르고, 묻지 말고 바로 수정해줘.
```

에이전트가 파일 쓰기·명령 실행 허락을 물으면 허용합니다. 볼 것: 둘 다 **아무것도 묻지 않고** 구현을 시작합니다.

### 5-2. ② ④ — After 시작

**②**

```bash
claude
```

**Yes, I trust this folder** → 한 줄 전체를 붙여 넣습니다.

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

플랜 질문 → **Use a different plan** →

```text
workshop
```

**④**

```bash
claude
```

**Yes, I trust this folder** →

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

플랜 질문 → **Use a different plan** →

```text
express
```

| 설정 | 왜 넣나 |
|---|---|
| `--skip …` (② 만) | 데모에 쓰지 않는 단계 7개를 뺀다. 남는 Inception: Requirements Analysis → Units Generation → Contract Design → Delivery Planning |
| `--review none` | 단계마다 도는 리뷰어 호출을 끈다 (시간) |
| `--learnings off` `--sensors off` `--summary-confirmation off` | 단계 끝의 학습 질문, 자동 점검, 답변 재확인을 끈다 (시간) |
| `workshop` (②) | Walking Skeleton 이 켜져 있고 여러 명이 Unit 을 나눠 만드는 플랜. 빈 폴더라 Reverse Engineering 이 없다 |
| `express` (④) | Reverse Engineering → Requirements Analysis → Code Generation → Build and Test. 기존 코드가 있어서 **Reverse Engineering 이 플랜에 들어간다** |

④ 는 이제 역공학을 혼자 돌립니다. 끝나면 승인 질문에서 기다립니다 (5-9 절에서 이어 감).

<details>
<summary>플랜 질문 없이 다른 플랜으로 시작됐거나, 한 줄 명령이 안 먹을 때 (펼치기)</summary>

플랜만 바꾸기:

```text
/aidlc --scope workshop
```

```text
/aidlc --scope express
```

②에서 한 줄 명령이 받아들여지지 않으면 아래 네 개를 **하나씩 차례로** 붙여 넣습니다.

```text
/aidlc workshop
```

```text
사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design
```

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off
```

설정 확인:

```text
/aidlc --status
```

`Review Override: none`, `Learnings: off`, `Sensors: off`, `Summary Confirmation: off` 가 보이면 됩니다.

</details>

### 5-3. ② — 체크포인트 `cp1a-questions`

Requirements Analysis 가 질문 파일을 만들고 **답하는 방법(Answer mode)을 묻는 화면**에서 멈춥니다. 아직 고르지 않습니다.

**②**

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" save demo1-after cp1a-questions
claude
```

```text
/aidlc
```

Answer mode 질문이 다시 나옵니다.

### 5-4. ② — 역질문에 답하기

1. Answer mode → **Guide me**
2. 첫 묶음(보통 4문항)은 화면에서 직접 고릅니다. 아래 정책표에서 맞는 답을 고르세요.
3. 나머지는 "붙여 넣을 답" 블록으로 한 번에 넘깁니다.

AI 가 무엇을 어떤 순서로 물을지는 실행마다 다릅니다. 어떤 질문이 와도 이 정책에서 답을 고르면 결과가 같아집니다. 인수 테스트 A1~A14 가 이 정책을 그대로 검사합니다.

| 번호 | 주제 | 결정 | 인수 테스트 |
|---|---|---|---|
| P1 | 흐름 | 예약 → 팀장 승인 → 수령 → 반납. 승인 전에는 수령할 수 없다 | A1, A2 |
| P2 | 승인 권한 | 신청자 소속 부서의 팀장만 승인한다. 본인 건은 스스로 승인할 수 없고, 팀장이 신청한 건은 관리자가 승인한다 | A3, A4 |
| P3 | 충돌 | 같은 장비에 승인 대기·승인·대여 중인 예약과 날짜가 하루라도 겹치면 거절. 기간은 양 끝 날짜 포함. 종료일 다음 날 시작은 허용 | A5 |
| P4 | 최대 기간 | 양 끝 포함 14일 | A6 |
| P5 | 날짜 검증 | 시작일은 오늘 이후, 시작일 ≤ 종료일 | A7 |
| P6 | 1인 한도 | 승인 대기·승인·대여 중을 합쳐 동시에 3건 | A8 |
| P7 | 연체 기준 | 종료일 다음 날 0시부터 미반납이면 연체. 연체 중인 사용자는 새로 예약할 수 없다 | A9 |
| P8 | 연체 알림 | 연체 1일차에 대여자에게 1회, 3일차에 소속 팀장에게도 1회. 같은 알림을 다시 보내지 않는다 | A10, A11 |
| P9 | 승인 요청 알림 | 예약이 들어오면 승인할 수 있는 사람에게 알린다 | |
| P10 | 승인 대기 만료 | 48시간 안에 승인되지 않으면 예약을 만료시키고 장비를 푼다 | A12 |
| P11 | 대시보드 | 장비 소유 부서 기준으로 보유·대여 중·연체·승인 대기를 센다. 공용 장비는 `common` 으로 따로. 개인 이름은 보여 주지 않는다 | A14 |
| P12 | 반납 처리 | 대여자 본인 또는 관리자만 | A13 |
| P13 | 수령 | 신청자 본인만, 대여 시작일부터 | |
| P14 | 예약 대상 | 부서와 관계없이 모든 장비(공용 포함)를 예약할 수 있다 | A5, A14 |

붙여 넣을 답:

```text
남은 질문은 아래 결정대로 채워줘. 여기에 없는 항목만 나에게 다시 물어봐.

P1 흐름: 예약 → 팀장 승인 → 수령 → 반납. 승인 전 수령 불가.
P2 승인 권한: 신청자 소속 부서의 팀장만. 본인 건 셀프 승인 불가, 팀장이 신청한 건은 관리자(admin)가 승인.
P3 충돌: 같은 장비에 승인 대기·승인·대여 중 예약과 날짜가 하루라도 겹치면 거절. 양 끝 날짜 포함. 종료일 다음 날 시작은 허용.
P4 최대 기간: 양 끝 포함 14일.
P5 날짜: 시작일은 오늘 이후, 시작일 ≤ 종료일.
P6 1인 한도: 승인 대기·승인·대여 중 합쳐 동시에 3건.
P7 연체: 종료일 다음 날 0시부터 미반납이면 연체. 연체 중인 사용자는 신규 예약 불가.
P8 연체 알림: 1일차 대여자 1회, 3일차 소속 팀장 1회. 중복 발송 없음.
P9 승인 요청 알림: 예약 생성 시 승인 가능한 사람에게.
P10 승인 대기 48시간 초과 시 예약 만료, 장비 반환.
P11 대시보드: 장비 소유 부서 기준 집계(보유/대여 중/연체/승인 대기). 공용 장비는 common 으로 분리. 개인 이름 비노출.
P12 반납 처리: 대여자 본인 또는 관리자.
P13 수령: 신청자 본인만, 대여 시작일부터.
P14 예약 대상: 부서와 관계없이 모든 장비(공용 포함)를 예약할 수 있다.
범위 밖: 로그인/SSO, 실제 메일·메신저 발송(알림은 목록 API 로만), 장비 등록·폐기 관리.
```

4. `requirements.md` 가 만들어지면 내용을 확인하고 **Approve**.

### 5-5. ① ③ — Before 가 끝나면 띄우고 저장

①·③ 이 "완료" 를 알리면 각 칸에서 합니다. 언제 끝나든 다른 칸 작업과 상관없습니다.

**①**

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" save demo1-before cp1-before-built
node "$REPO/scripts/demo.mjs" up demo1-before --live
node "$REPO/scripts/demo.mjs" accept demo1-before --live
```

**③**

```text
/exit
```

```bash
npm test 2>&1 | tail -8
git diff --no-index --stat "$REPO/demo2-brownfield/base/src" "$LIVE/demo2-before/src"
node "$REPO/scripts/checkpoint.mjs" save demo2-before cp2-before-built
node "$REPO/scripts/demo.mjs" up demo2-before --live
node "$REPO/scripts/demo.mjs" accept demo2-before --live
```

- 브라우저 허브에서도 Demo 1 Before, Demo 2 Before 칸이 "실행 중" 으로 바뀝니다.
- 통과 건수는 실행마다 다릅니다. 참고로 레포 준비본은 Demo 1 Before 4 / 14, Demo 2 Before 7 / 12 였습니다.
- `기동 실패` 가 나오면 `$REPO/.run/demo1-before-live.log` (또는 `demo2-before-live.log`) 를 봅니다. 앱이 `PORT` 환경변수로 뜨고 `package.json` 에 `start` 스크립트가 있어야 합니다. 아니면 그 칸에서 `claude` 를 다시 열고 이렇게 요청합니다.

```text
CONTRACT.md 대로 npm start 한 번으로 뜨고 포트는 PORT 환경변수를 쓰게 고쳐줘.
```

### 5-6. ② — Units Generation · Contract Design · Delivery Planning

**Units Generation** — AI 가 Unit 분해를 묻거나 초안을 내면:

```text
Unit 은 4개로 나눠줘.
1) platform — 공통 뼈대(HTTP 서버 틀, 시계, 조직·장비 기준 데이터, 오류 형식). Walking Skeleton 으로 가장 먼저 만든다.
2) reservation — 예약·수령·반납, 충돌·기간·한도·연체 판정 (P3~P7, P12, P13). platform 에 의존.
3) approval-notify — 승인 권한, 승인 대기 만료, 알림 (P1, P2, P8~P10). platform 에 의존.
4) dashboard — 화면, 공개 API 게이트웨이, 부서별 집계 (P11). reservation 과 approval-notify 에 의존.
reservation 과 approval-notify 는 서로 직접 의존하지 않고 동시에 만들 수 있어야 한다.
```

```text
platform ──┬──> reservation ──────┐
           └──> approval-notify ──┴──> dashboard
```

`unit-of-work.md`, `unit-of-work-dependency.md` 확인 → **Approve**

**Contract Design**:

```text
Unit 사이의 계약은 이렇게 잡아줘.
- reservation 은 사건 기록을 제공한다: GET /events?after=<seq> (ReservationRequested, ReservationOverdue 등)
- approval-notify 는 그 사건을 읽어 승인 요청과 알림을 만들고, 승인 결과만 reservation 에 돌려준다: POST /reservations/:id/decision
- dashboard 는 두 Unit 의 조회 API 만 호출한다. 예약·승인 규칙을 갖지 않는다.
- 외부 API 모양은 CONTRACT.md 그대로.
- 실행: 루트 package.json 의 npm start 하나로 Unit 들을 함께 띄운다. 공개 포트는 PORT, reservation 은 RESERVATION_PORT, approval-notify 는 APPROVAL_PORT 환경변수.
```

마지막 줄은 6장에서 허브가 Demo 1 After 를 `npm start` 로 띄울 수 있게 하려고 넣습니다. `contract-summary.md` 확인 → **Approve**

**Delivery Planning** — "Use this command to verify each completed Unit?" → 제안된 명령 확인 → **Approve** (아직 돌릴 테스트가 없다고 하면 미룸)

### 5-7. ② — 팀 모드와 Walking Skeleton

"Who builds them?" → **Several teams or people**

승인 리듬을 물으면:

```text
Unit 마다 끝에서 한 번만 승인할게. (unit-end)
```

platform 코드 계획 → **Approve** → 생성·검증 결과와 함께 승인 질문 → **Approve**

```text
/aidlc --status
```

`claimable: reservation, approval-notify` / `blocked: dashboard` 가 보이면 됩니다.

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" save demo1-after cp1b-skeleton-approved
```

### 5-8. ① ② — 팀 병렬: 개발자 A, B

①은 Before 가 끝났으니(5-5) 이제 **개발자 A** 가 됩니다. ②는 worktree 를 만든 뒤 **개발자 B** 로 갑니다.

**②** (main 에서 worktree 2개 만들기)

```bash
cd "$LIVE/demo1-after"
aidlc engine worktree create --slug reservation --base main
aidlc engine worktree create --slug approval-notify --base main
ls .aidlc/worktrees/
```

**①** (개발자 A) — `<8자리>` 를 몰라도 되게 와일드카드로 들어갑니다.

```bash
cd "$(ls -d "$LIVE"/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit claim reservation --team "개발자 A"
claude
```

**②** (개발자 B)

```bash
cd "$(ls -d "$LIVE"/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit claim approval-notify --team "개발자 B"
claude
```

**① ②** 둘 다:

```text
/aidlc
```

1. 코드 계획 → **Approve**
2. 생성 뒤 Unit 완료 승인 (unit-end) → **Approve**
3. "Commit and publish?" → **Not now** (publish 는 강의에서 라이브로 보여 준다)

```text
/exit
```

**①·② 모두 닫은 뒤** ② 에서:

```bash
node "$REPO/scripts/checkpoint.mjs" save demo1-after cp1c-units-built
```

### 5-9. ④ — 역공학 승인 전 체크포인트 `cp2a-re-done`

④ 에 Reverse Engineering 승인 질문이 떠 있을 것입니다. **아직 Approve 하지 않습니다.**

**④**

```text
/exit
```

```bash
ls "$LIVE"/demo2-after/dev-a/aidlc/spaces/default/codekb/*/
node "$REPO/scripts/checkpoint.mjs" save demo2-after cp2a-re-done
claude
```

`architecture.md` 에 할인 적용 순서(정액 → 정률 → 등급), 10원 절사, 50% 상한, 주문 트랜잭션(쿠폰 사용 처리 → 결제 → 저장)이 잡혔는지 편집기로 확인합니다.

```text
/aidlc
```

RE 승인 질문 → **Approve**

### 5-10. ④ — 요구사항 답하고 멈추기

질문이 "새 기능을 어떻게" 만이 아니라 **"기존 규칙과 어떻게 맞물리나"** 를 묻는지 봅니다. Answer mode 를 물으면 **Guide me** 를 고르고 아래를 붙여 넣습니다.

| 번호 | 주제 | 결정 | 인수 테스트 |
|---|---|---|---|
| N1 | 등급별 중복 한도 | 한 주문에 함께 쓸 수 있는 쿠폰 수: BASIC 1 · SILVER 2 · GOLD 2 · VIP 3. 넘으면 `422 STACK_LIMIT_EXCEEDED`. 등급 기본 할인은 장수에 넣지 않는다 | N1, N2, N3 |
| N2 | 기존 규칙과의 관계 | 한도 안에서 여러 장을 써도 적용 순서·절사·50% 상한은 그대로. 오류가 겹치면 기존 오류가 먼저 | R1, R2, R4 |
| N3 | 만료 알림 | 미사용 쿠폰의 만료 D-3, D-1 에 알림. 같은 알림은 한 번만. 탈퇴 회원·사용한 쿠폰 제외 | N4, N5, N6 |
| N4 | 알림과 주문의 분리 | 알림 배치는 쿠폰 상태를 읽기만 한다. 주문 트랜잭션과 섞지 않는다 | R5 |

```text
아래 결정대로 채워줘. 여기에 없는 항목만 다시 물어봐.

[새 기능]
N1 등급별 한도: 한 주문에 함께 쓰는 쿠폰 수 BASIC 1, SILVER 2, GOLD 2, VIP 3. 초과 시 422 STACK_LIMIT_EXCEEDED. 등급 기본 할인은 장수에 넣지 않는다.
N2 한도 안에서 여러 장을 써도 기존 적용 순서(정액 → 정률 → 등급), 10원 절사, 50% 상한은 그대로 둔다. 오류가 겹치면 기존 오류 코드가 먼저다.
N3 만료 알림: 미사용 쿠폰의 만료 D-3, D-1 에 알림. 같은 알림은 한 번만. 탈퇴 회원과 사용한 쿠폰은 제외.
N4 알림 배치는 쿠폰 상태를 읽기만 하고 주문 트랜잭션과 분리한다.

[바꾸면 안 되는 것]
기존 엔드포인트의 경로·응답 필드·오류 코드, 할인 적용 순서, 10원 절사, 50% 상한, 주문 트랜잭션(쿠폰 사용 처리 → 결제 → 저장, 결제 거절 시 전체 롤백).
기존 테스트 12건은 수정 없이 통과해야 한다.

[범위 밖]
실제 푸시·메일 발송(알림은 조회 API 까지만), 등급 산정 로직, 쿠폰 발급.
```

`requirements.md` 가 나오면 확인하고, 승인하면서 멈춥니다.

```text
승인. 오늘은 여기까지 하고 멈춰줘.
```

멈추지 않았다면:

```text
/aidlc park
```

기록을 커밋합니다 (`aidlc/` 아래만, push 는 안 함).

```text
/aidlc unit commit-record
```

```text
/exit
```

```bash
git push
git show --stat HEAD | head -30
node "$REPO/scripts/checkpoint.mjs" save demo2-after cp2b-parked-pushed
```

`/aidlc unit commit-record` 가 안 되면 `git push` 대신 이렇게 합니다.

```bash
git add aidlc && git commit -m "AI-DLC 기록: 역공학·요구사항 승인까지" && git push
```

| 올라가는 것 | 내용 |
|---|---|
| `aidlc/spaces/default/intents/<날짜>-<이름>/aidlc-state.md` | 어느 단계까지 끝났고 다음이 무엇인지 |
| `…/audit/<host>-<clone>.md` | 질문·답·승인이 일어난 순서대로 |
| `…/inception/requirements-analysis/requirements.md`, `…-questions.md` | 확정된 요구사항과 질의응답 |
| `aidlc/spaces/default/codekb/<repo>/…` | 역공학 문서 9개 |

`.aidlc-engine/`, `intents/active-intent`(내 PC 전용 상태)와 채팅 내용은 올라가지 않습니다.

### 5-11. ① ② — publish → pin → gate → land

**②** (main 으로 돌아와 선행 Unit 없이 claim → 거절 확인)

```bash
cd "$LIVE/demo1-after"
aidlc unit claim dashboard --team "개발자 C"     # 거절된다
aidlc unit status
```

**①** (개발자 A, 셸)

```bash
cd "$(ls -d "$LIVE"/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit publish reservation --commit
```

**②** (개발자 B 로 잠깐 가서 publish 하고 main 으로)

```bash
cd "$(ls -d "$LIVE"/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit publish approval-notify --commit
cd "$LIVE/demo1-after"
claude
```

publish 는 통합이 아닙니다. Unit 의 코드, 산출물, **그 Unit 의 승인·리뷰 기록(영수증)이 담긴 감사 기록 조각**을 한 커밋으로 묶어 claim ref 에 올립니다.

**②** (main 의 Claude Code)

```text
/aidlc
```

"reservation is ready from 개발자 A: review and merge it?" → **Review and merge reservation** → 증거 요약 확인 →

```text
승인. 머지해줘.
```

```text
/aidlc
```

→ **Review and merge approval-notify** →

```text
승인. 머지해줘.
```

```text
/exit
```

```bash
aidlc unit claim dashboard --team "개발자 C"     # 이번에는 통과
aidlc unit status
git log --oneline --graph -8
node "$REPO/scripts/checkpoint.mjs" save demo1-after cp1d-landed
```

<details>
<summary>AI 를 거치지 않고 직접 pin·gate·land 할 때 (펼치기)</summary>

```bash
cd "$LIVE/demo1-after"
aidlc unit pin reservation
aidlc unit gate reservation --decision approve --request-file aidlc/.aidlc-engine/request-text/gate-reservation.txt
aidlc unit land reservation --target main
aidlc unit merge-status reservation
aidlc unit pin approval-notify
aidlc unit gate approval-notify --decision approve --request-file aidlc/.aidlc-engine/request-text/gate-approval-notify.txt
aidlc unit land approval-notify --target main
aidlc unit merge-status approval-notify
```

</details>

### 5-12. ③ ④ — 담당자 교체: 개발자 B 가 이어 가기

③은 Before 가 끝났으니(5-5) 이제 **개발자 B** 가 됩니다. 개발자 B 는 이 작업을 처음 봅니다. 새 폴더, 새 세션입니다.

**③**

```bash
cd "$LIVE/demo2-after"
git clone remote.git dev-b
cd dev-b
claude
```

**Yes, I trust this folder** → 개발자 A 가 처음 쓴 것과 **같은 명령**:

```text
/aidlc
```

진행 중인 작업 목록에서 A 의 작업을 고릅니다. 목록 대신 다른 걸 묻는다면 차례로:

```text
/aidlc intent
```

```text
/aidlc --resume
```

복원 확인:

```text
/aidlc --status
```

Reverse Engineering, Requirements Analysis 가 완료, 다음 단계가 Code Generation 이면 됩니다.

**④** (A 가 답한 정책이 B 쪽에 그대로 있는지)

```bash
cd "$LIVE/demo2-after/dev-b"
aidlc engine audit history --stage requirements-analysis
cd "$LIVE/demo2-after/dev-a"
```

**③** (구축과 테스트)

1. 코드 계획에서 **어느 파일을 고치는지** 봅니다. 기대: 새 파일 2개 + 기존 파일 몇 줄. `discount/engine.js` 의 정렬·절사·상한은 그대로.
2. **Approve** → 생성 → Build and Test → **Approve**

```text
/exit
```

```bash
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
node "$REPO/scripts/checkpoint.mjs" save demo2-after cp2c-built
node "$REPO/scripts/demo.mjs" up demo2-after --live
node "$REPO/scripts/demo.mjs" accept demo2-after --live
```

### 5-13. ② — dashboard 까지 끝내고 `cp1e-built`

Demo 1 After 를 Before 와 나란히 띄워 비교하려면 dashboard Unit 과 Build and Test 까지 끝나야 합니다.

**②**

```bash
cd "$LIVE/demo1-after"
claude
```

```text
/aidlc
```

dashboard 코드 계획 → **Approve** → 생성 → Unit 완료 **Approve** → Build and Test → **Approve**

`workshop` 플랜에는 이 뒤로 CI Pipeline 과 Operation(배포, 관측, 사고 대응 등)이 남아 있습니다. 배포 환경이 필요해서 여기서 멈춥니다.

```text
/aidlc park
```

```text
/exit
```

```bash
node "$REPO/scripts/demo.mjs" up demo1-after --live
node "$REPO/scripts/demo.mjs" accept demo1-after --live
```

`기동 실패` 면 `$REPO/.run/demo1-after-live.log` 를 보고, `claude` 를 다시 열어 요청합니다.

```text
루트에서 npm start 한 번으로 Unit 들이 함께 뜨게 해줘. 공개 포트는 PORT, reservation 은 RESERVATION_PORT, approval-notify 는 APPROVAL_PORT 환경변수를 쓴다. 테스트 훅은 DEMO_TEST_HOOKS=1 일 때만 켠다.
```

뜨면 저장합니다.

```bash
node "$REPO/scripts/checkpoint.mjs" save demo1-after cp1e-built
```

### 5-14. 체크포인트 확인

```bash
node "$REPO/scripts/checkpoint.mjs" list
```

16개가 보이면 리허설 완료입니다.

```text
demo1-after    cp1-ready, cp1a-questions, cp1b-skeleton-approved, cp1c-units-built, cp1d-landed, cp1e-built
demo1-before   cp1-before-ready, cp1-before-built
demo2-after    cp2-ready, cp2a-re-done, cp2b-parked-pushed, cp2c-built
demo2-before   cp2-before-ready, cp2-before-built
```

---

## 6. 결과 비교

### 6-1. 허브

http://localhost:4000 → **라이브 실행본** → **전체 인수 테스트 실행**. 네 칸에 통과 건수가 나옵니다.

같은 결과를 터미널로 (아무 칸이나):

```bash
node "$REPO/scripts/demo.mjs" accept all --live
```

| 대상 | 주소 | 레포 준비본 참고값 |
|---|---|---|
| Demo 1 Before | http://localhost:4301 | 4 / 14 |
| Demo 1 After | http://localhost:4302 | 14 / 14 |
| Demo 2 Before | http://localhost:4401 | 7 / 12 |
| Demo 2 After | http://localhost:4402 | 12 / 12 |

### 6-2. Demo 1 화면에서 같은 조작을 Before / After 에 해 보기

화면 오른쪽 위 **사용자** 드롭다운으로 사람을 바꿉니다. (사용자·장비 ID 는 `CONTRACT.md` 로 고정돼 있어 양쪽이 같습니다)

| 사용자 | 부서 | 역할 |
|---|---|---|
| 김사원 | dev1 | member |
| 이팀장 | dev1 | manager |
| 박사원 | design | member |
| 최팀장 | design | manager |
| 관리자 | ga | admin |

**순서를 지킵니다.** 승인을 먼저 하면 겹치는 예약이 막혀 Before 에서 보여 줄 것이 사라집니다.

| 순서 | 조작 | 정책을 정하지 않은 Before 에서 흔한 결과 | After (P2·P3) |
|---|---|---|---|
| 1 | **초기화** | | |
| 2 | **김사원** → `맥북 프로 16` **예약** | `PENDING_APPROVAL` | `PENDING_APPROVAL` |
| 3 | **박사원** → 같은 맥북·같은 날짜 **예약** | 통과 (승인 대기끼리 겹침) | `409` |
| 4 | **최팀장** (design) → 김사원 건 **승인** | 통과 (다른 부서 팀장) | `403` |
| 5 | **이팀장** (dev1) → 김사원 건 **승인** | | 통과 |

라이브 Before 화면은 에이전트가 만든 것이라 버튼 이름이나 배치가 다를 수 있습니다. 그래도 같은 조작을 하면 됩니다.

### 6-3. Demo 2 무엇을 바꿨나

```bash
git diff --no-index --stat "$REPO/demo2-brownfield/base/src" "$LIVE/demo2-before/src"
git -C "$LIVE/demo2-after/dev-b" diff --stat origin/main -- src test
```

Before 는 `discount/engine.js`, `order/orderService.js` 를 크게 고치는 일이 많습니다. After 는 새 파일 몇 개 + 기존 파일 몇 줄입니다.

---

## 7. 결과를 브랜치에 커밋하기 (push 하지 않음)

4-1 절에서 만든 데모 브랜치에 라이브 결과를 담습니다.

```bash
cd "$REPO"
git branch --show-current                  # demo/… 인지 확인
node scripts/collect.mjs demo1-before      # live/demo1-before       → demo1-greenfield/before
node scripts/collect.mjs demo1-after       # live/demo1-after        → demo1-greenfield/after
node scripts/collect.mjs demo2-before      # live/demo2-before       → demo2-brownfield/before
node scripts/collect.mjs demo2-after       # live/demo2-after/dev-b  → demo2-brownfield/after
git add -A
git commit -m "데모 결과: $(date +%Y-%m-%d)"
```

- `collect` 는 `.git`, `node_modules`, `.aidlc`, `.aidlc-engine` 을 빼고 복사합니다.
- **`git push` 하지 않습니다.** 원격에는 `main` 만 있습니다.
- 담은 결과를 나중에 다시 띄우려면 그 브랜치에서 `node scripts/demo.mjs up all` (포트 4101, 4102, 4201, 4202) 을 실행합니다.

---

## 8. 강의 당일 — 4칸 동시 진행 (40분)

5장 리허설로 체크포인트 16개가 있어야 합니다. 라이브로 보여 주는 곳은 **Before 2칸 동시 실행(①③), 역질문(②), 팀 핸드오프(①②), 역공학(④), 담당자 교체(③④)** 입니다. 코드 생성·빌드는 체크포인트로 건너뜁니다.

- **이 시간표는 설계에서 뽑은 예산이고 실측이 아닙니다.** 리허설 때 [REHEARSAL.md](REHEARSAL.md) 5장 실측표를 채워 조정하세요.
- 각 구간에는 "기다리는 한도" 가 있습니다. 한도가 되면 설명을 끊지 말고 체크포인트로 넘어갑니다.

### 8-1. 강의 10분 전

4장 시작 루틴(4-1 → 4-4)을 그대로 합니다. 이어서:

- 브라우저 탭 1: http://localhost:4000 → **라이브 실행본**
- 편집기: 이 문서 (붙여 넣을 문장)
- 4칸 모두 셸 프롬프트 상태로 대기 (아직 `claude` 를 열지 않음)

### 8-2. 시간표

| 시각 | ① D1 Before | ② D1 After | ③ D2 Before | ④ D2 After | 말할 것 |
|---|---|---|---|---|---|
| 00:00 | `claude` → 프롬프트 | | `claude` → 프롬프트 | | 같은 요청 문장을 일반 에이전트에 그대로 |
| 01:00 | (구현 중) | `claude` → `/aidlc …` → `workshop` | (구현 중) | `claude` → `/aidlc …` → `express` | 명령은 같은데 ④ 플랜에만 Reverse Engineering 이 있다 |
| 03:00 – 08:30 | 질문 없이 진행 | 역질문 → **Guide me** → 답 → `requirements.md` | | 역공학 실행 중 | ①은 아무것도 묻지 않았다. ②는 승인 권한·충돌·연체·한도를 묻는다 |
| 08:30 – 10:00 | 끝났으면 띄우기, 아니면 `cp1-before-built` | `goto cp1b` → Unit·DAG·계약 파일 | | | 코드보다 계약이 먼저 |
| 10:00 – 12:00 | 허브에서 인수 테스트 | `/aidlc --status` 보드 | 끝났으면 띄우기 | | 정해 준 적 없는 정책을 AI 가 정했다 |
| 12:00 – 19:00 | 개발자 A: publish | `goto cp1c` → claim 거절 → 개발자 B publish → main pin·land → claim 통과 | | | main 은 설계·생성을 다시 돌리지 않는다. 영수증이 같이 왔다 |
| 19:00 – 20:00 | | `goto cp1e` → 띄우기 | | | 허브: Demo 1 Before vs After + 6-2 화면 조작 |
| 20:00 – 22:00 | | | `npm test`, diff, 허브 | | 새 기능은 되는데 기존 규칙이 바뀌었다 |
| 22:00 – 29:00 | | | | RE 승인 질문 → `codekb` → **Approve** → 답 | 코드를 읽고 "기존 규칙과 어떻게 맞물리나" 를 묻는다 |
| 29:00 – 33:30 | | | 개발자 B: clone → `/aidlc` → `--status` | `goto cp2b` → A 가 올린 것 | B 는 A 와 한마디도 하지 않았다 |
| 33:30 – 36:00 | | | `npm test`, diff | `goto cp2c` → 띄우기 | 영향 범위만 고쳤다 |
| 36:00 – 40:00 | 허브 네 칸 | | | | 마무리 |

| 구간 | 기다리는 한도 | 넘으면 |
|---|---|---|
| ② 질문 파일이 만들어질 때까지 | 05:30 | ② `goto demo1-after cp1a-questions` |
| ① Before 구현 | 10:00 | ① `goto demo1-before cp1-before-built` |
| ③ Before 구현 | 20:00 | ③ `goto demo2-before cp2-before-built` |
| ② pin · land 한 건 | 건당 90초 | ② `goto demo1-after cp1d-landed` |
| ④ Reverse Engineering | 25:00 | ④ `goto demo2-after cp2a-re-done` |
| ③ 재개 응답 | 31:30 | `/aidlc --status` 만 보여 주고 33:30 으로 |

### 8-3. 00:00 — Before 두 칸 동시에

**①**

```bash
claude
```

```text
사내 공용 장비 대여/반납 웹앱을 만들어줘.
팀장 승인, 연체 알림, 부서별 대시보드가 필요해.
기술 조건은 CONTRACT.md 를 그대로 따르고, 묻지 말고 끝까지 만들어서 바로 실행할 수 있게 해줘.
```

**③**

```bash
claude
```

```text
이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
기술 조건은 CONTRACT.md 를 따르고, 묻지 말고 바로 수정해줘.
```

### 8-4. 01:00 — After 두 칸 동시에

**②**

```bash
claude
```

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

**Use a different plan** → `workshop`

**④**

```bash
claude
```

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

**Use a different plan** → `express` → 역공학이 혼자 돕니다. 22:00 까지 손대지 않습니다.

### 8-5. 03:00 – 08:30 — ② 역질문

Answer mode → **Guide me** → 첫 묶음 직접 답 → 5-4 절 "붙여 넣을 답" 붙여 넣기 → `requirements.md` 를 편집기로 연다. **승인은 누르지 않고** 다음으로.

05:30 까지 질문 파일이 안 나오면 **②**:

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo1-after cp1a-questions && cd "$LIVE/demo1-after" && claude
```

```text
/aidlc
```

### 8-6. 08:30 – 12:00 — ② Unit·계약 / ① Before 결과

**②**

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo1-after cp1b-skeleton-approved && cd "$LIVE/demo1-after"
ls aidlc/spaces/default/intents/*/inception/units-generation/ aidlc/spaces/default/intents/*/inception/contract-design/
```

편집기로 `unit-of-work.md`, `unit-of-work-dependency.md`, `contract-summary.md`, `aidlc-state.md` 를 차례로 엽니다. 그다음 보드:

```bash
claude
```

```text
/aidlc --status
```

```text
/exit
```

**①** — Before 가 끝났으면:

```text
/exit
```

```bash
node "$REPO/scripts/demo.mjs" up demo1-before --live
```

10:00 까지 안 끝났으면 (`/exit` 뒤):

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo1-before cp1-before-built && cd "$LIVE/demo1-before"
node "$REPO/scripts/demo.mjs" up demo1-before --live
```

허브 → Demo 1 Before **인수 테스트 실행** → 실패 목록에서 "정해 준 적 없는 정책" 을 짚는다.

**③** — 이때 끝나 있으면 `/exit` 후 띄워 둡니다 (아니면 20:00 에).

```bash
node "$REPO/scripts/demo.mjs" up demo2-before --live
```

### 8-7. 12:00 – 19:00 — ① ② 팀 핸드오프

**②**

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo1-after cp1c-units-built && cd "$LIVE/demo1-after"
aidlc unit status
aidlc unit claim dashboard --team "개발자 C"     # 거절
```

**①** (개발자 A)

```bash
cd "$(ls -d "$LIVE"/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit publish reservation --commit
```

**②** (개발자 B 로 publish 하고 main 으로)

```bash
cd "$(ls -d "$LIVE"/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit publish approval-notify --commit
cd "$LIVE/demo1-after" && claude
```

```text
/aidlc
```

**Review and merge reservation** → 증거 요약 →

```text
승인. 머지해줘.
```

```text
/aidlc
```

**Review and merge approval-notify** →

```text
승인. 머지해줘.
```

```text
/exit
```

```bash
aidlc unit claim dashboard --team "개발자 C"     # 통과
git log --oneline --graph -8
```

한 건이 90초를 넘기면 (`/exit` 뒤):

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo1-after cp1d-landed && cd "$LIVE/demo1-after"
aidlc unit status && git log --oneline --graph -8
```

### 8-8. 19:00 – 20:00 — Demo 1 After 띄워서 비교

**②**

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo1-after cp1e-built && cd "$LIVE/demo1-after"
node "$REPO/scripts/demo.mjs" up demo1-after --live
```

①이 worktree 안에 있었으므로 **①** 도 다시 들어갑니다.

```bash
cd "$LIVE/demo1-before"
```

허브 → Demo 1 After **인수 테스트 실행** → Before 와 비교. 브라우저 http://localhost:4301 과 http://localhost:4302 에서 6-2 절 조작.

### 8-9. 20:00 – 22:00 — ③ Demo 2 Before

**③** — 아직 돌고 있으면 `/exit` 후 이것을 먼저 합니다.

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo2-before cp2-before-built && cd "$LIVE/demo2-before"
```

```bash
npm test 2>&1 | tail -8
git diff --no-index --stat "$REPO/demo2-brownfield/base/src" "$LIVE/demo2-before/src"
node "$REPO/scripts/demo.mjs" up demo2-before --live
```

허브 → Demo 2 Before **인수 테스트 실행** → R1·R4·R5 (기존 동작) 줄을 짚는다.

### 8-10. 22:00 – 29:00 — ④ 역공학 결과

④에 RE 승인 질문이 떠 있습니다. 편집기로 `$LIVE/demo2-after/dev-a/aidlc/spaces/default/codekb/*/architecture.md` 를 열어 할인 순서·절사·상한·트랜잭션을 짚습니다.

**④** → **Approve** → 요구사항 질문 2~3개를 읽어 준다 → 5-10 절 답 붙여 넣기 → 생성 시작만 보고 넘어간다.

25:00 까지 RE 가 안 끝났으면:

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo2-after cp2a-re-done && cd "$LIVE/demo2-after/dev-a" && claude
```

```text
/aidlc
```

### 8-11. 29:00 – 36:00 — ③ ④ 담당자 교체

**④**

```text
/exit
```

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo2-after cp2b-parked-pushed && cd "$LIVE/demo2-after/dev-a"
git log --stat -1
```

**③** (개발자 B)

```bash
cd "$LIVE/demo2-after" && git clone remote.git dev-b && cd dev-b && claude
```

```text
/aidlc
```

A 의 작업 선택 →

```text
/aidlc --status
```

**④**

```bash
cd "$LIVE/demo2-after/dev-b" && aidlc engine audit history --stage requirements-analysis
```

코드 계획이 나오면 파일 목록만 읽어 줍니다. 33:30 에 **③**:

```text
/exit
```

**④**

```bash
node "$REPO/scripts/checkpoint.mjs" goto demo2-after cp2c-built && cd "$LIVE/demo2-after/dev-a"
node "$REPO/scripts/demo.mjs" up demo2-after --live
```

**③** (폴더가 바뀌었으니 다시 들어간다)

```bash
cd "$LIVE/demo2-after/dev-b"
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
```

허브 → Demo 2 After **인수 테스트 실행**.

### 8-12. 36:00 – 40:00 — 마무리

허브 → **전체 인수 테스트 실행** → 네 칸을 나란히 두고 정리합니다.

| | Before | After |
|---|---|---|
| Demo 1 | 정책을 AI 가 정함 | 코딩 전에 정책 12개 확정 |
| Demo 2 | 기존 규칙을 깨뜨림 | 영향 범위만 수정 |

강의가 끝나면 7장(브랜치에 커밋, push 하지 않음) → 9장(정리).

---

## 9. 정리

```bash
cd "$REPO"
node scripts/demo.mjs down all --live
node scripts/demo.mjs down all
pkill -f scripts/hub/server.mjs         # 허브
tmux kill-session -t aidlc              # 4분할
node scripts/demo.mjs status            # 전부 "꺼짐"
git switch main
```

다음 리허설·강의는 4장 시작 루틴부터 다시 합니다. (브랜치를 새로 만들고, 라이브 폴더를 출발점으로 되돌림)

라이브 폴더를 통째로 새로 만들려면 (출발점 체크포인트도 다시 떠야 함 → 3장):

```bash
rm -rf "$LIVE"
node scripts/stage.mjs prepare all
```

체크포인트까지 전부 지우기 (리허설을 다시 해야 함):

```bash
rm -rf "$REPO/../checkpoints"
```

데모 브랜치를 지우기 (커밋한 결과도 사라짐):

```bash
git branch -D demo/20261207-1400     # 지울 브랜치 이름
```

---

## 10. 문제가 생겼을 때

| 증상 | 대처 |
|---|---|
| `live` 폴더가 없다 / `cd "$LIVE/…"` 가 `No such file or directory` | ① `echo "$LIVE"` 가 비어 있으면 그 터미널에 변수가 없는 것. 레포 폴더로 `cd` 한 뒤 2-2 절 세 줄. ② `live` 는 레포 안이 아니라 레포 옆에 있다 (0-2 절). ③ 그래도 없으면 3-1 절 `stage.mjs prepare all` 을 안 한 것. 직접 만들지 않는다 |
| `panes.sh` 가 `작업 폴더가 없습니다` | `node scripts/stage.mjs prepare all` (3장) |
| `panes.sh` 가 `tmux 가 없습니다` | `brew install tmux` 또는 4-4 절 "tmux 없이" |
| 4분할이 예전 폴더로 열림 | 세션이 남아 있다. `tmux kill-session -t aidlc` 후 다시 `bash scripts/panes.sh` |
| `goto` 뒤 칸에서 `No such file or directory` | 폴더가 바뀌었다. `cd "$LIVE/<그 칸 폴더>"` |
| 허브가 안 열림 | `cat "$REPO/.run/hub.log"`. 4000 포트 점유면 `lsof -i :4000` |
| 허브에 라이브 칸이 "꺼짐" | 그 칸에서 `up … --live` 를 안 했다. 또는 허브가 **사전 준비본** 모드 |
| `✘ … 기동 실패` | `.run/<대상>-live.log` 확인. 5-5, 5-13 절의 `npm start` 고치기 요청 |
| 포트가 이미 사용 중 | `node scripts/demo.mjs status` → `down all --live` → 다시 `up` |
| `/aidlc` 가 명령으로 인식되지 않음 | 그 폴더에서 `aidlc doctor`. 설정 직후라면 Claude Code 를 끄고 다시 연다 |
| 플랜 질문 없이 엉뚱한 플랜으로 시작 | `/aidlc --scope workshop` (②) / `/aidlc --scope express` (④) |
| 승인 게이트에서 넘어가지 않음 | 사람의 실제 입력이 있어야 승인된다. 답을 직접 입력 |
| `체크포인트가 없습니다` | `node scripts/checkpoint.mjs list` 로 이름 확인. 없으면 5장에서 저장 |
| publish 가 "clean tracked checkout" 을 요구 | 그 worktree 에서 `git status` 확인 후 `aidlc unit publish <unit> --commit` 다시 |
| pin 이 충돌을 보고 | ② `goto demo1-after cp1d-landed` 로 결과만 보여 준다 |
| dev-b 에서 `/aidlc` 가 안 뜸 | 3-3 절 설정 커밋·push 가 빠졌다. dev-a 에서 `git log origin/main` 확인 |
| 외장 드라이브(exFAT)에서 `._` 로 시작하는 파일이 보임 | macOS 가 만드는 부속 파일. 스크립트가 만드는 저장소는 `.gitignore` 로 무시하므로 그대로 둔다 |
| 네트워크가 끊김 | Before·After 를 모두 `*-built` 체크포인트로 바꿔 띄운다. 허브는 오프라인에서도 동작 |

---

## 부록 A. `demo-test` 준비본 보기 (로컬에 있을 때)

`demo-test` 는 Claude 가 쓴 참고 구현을 담은 **로컬 브랜치**입니다. 원격에는 없습니다. 이 브랜치가 있는 PC 에서만 됩니다.

```bash
cd "$REPO"
git switch demo-test
node scripts/demo.mjs up all               # 4101, 4102, 4201, 4202
node scripts/demo.mjs accept all           # 4/14, 14/14, 7/12, 12/12
```

허브 http://localhost:4000 은 **사전 준비본** 모드로 봅니다. 끄기:

```bash
node scripts/demo.mjs down all
git switch main
```
