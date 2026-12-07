# GUIDE — 데모를 처음부터 끝까지 따라 하기

이 문서만 보고 위에서부터 순서대로 복사·붙여 넣기 하면 데모 두 개를 모두 재현할 수 있게 썼습니다.
폴더 만들기, 설치 확인, 붙여 넣을 프롬프트 원문, 체크포인트 저장, 강의 당일 진행까지 모두 들어 있습니다.

- 설명 없이 입력할 것만 보려면 [GUIDE-QUICK.md](GUIDE-QUICK.md) 를 보세요.
- 시간표와 넘침 규칙은 [RUNBOOK.md](RUNBOOK.md), 실측표는 [REHEARSAL.md](REHEARSAL.md) 5장에 있습니다. 이 문서는 **"무엇을 어디에 입력하나"** 를 다룹니다.
- AI-DLC 명령과 화면 문구는 **AI-DLC Workflows v2.11.5 문서 기준**입니다. 버전에 따라 문구가 조금 다를 수 있습니다. 문서와 다르게 동작하면 `aidlc doctor`, `/aidlc --help` 를 따르세요.

## 목차

| 장 | 내용 | 걸리는 시간 | AI-DLC 필요 |
|---|---|---|---|
| [0](#0-표기-규칙) | 표기 규칙 | | |
| [1](#1-준비물-설치와-확인) | 준비물 설치와 확인 | 10분 | |
| [2](#2-폴더-만들기와-레포-받기) | 폴더 만들기와 레포 받기 | 2분 | |
| [3](#3-코스-a--준비된-결과만-보기) | **코스 A** — 준비된 결과만 보기 | 15분 | 아니요 |
| [4](#4-라이브-작업-폴더-만들기) | 라이브 작업 폴더 만들기 | 5분 | 예 |
| [5](#5-demo-1-before-를-직접-돌리기-선택) | Demo 1 Before 를 직접 돌리기 (선택) | 15분 | 아니요 |
| [6](#6-demo-1-after--ai-dlc-로-greenfield) | Demo 1 After — AI-DLC 로 Greenfield | 1~2시간 | 예 |
| [7](#7-demo-2-before-를-직접-돌리기-선택) | Demo 2 Before 를 직접 돌리기 (선택) | 10분 | 아니요 |
| [8](#8-demo-2-after--ai-dlc-로-brownfield--담당자-교체) | Demo 2 After — AI-DLC 로 Brownfield + 담당자 교체 | 40분 | 예 |
| [9](#9-리허설-결과를-레포로-가져오기-선택) | 리허설 결과를 레포로 가져오기 (선택) | 5분 | |
| [10](#10-강의-당일-진행-40분) | **강의 당일 진행** (40분) | 40분 | 예 |
| [11](#11-정리와-처음-상태로-되돌리기) | 정리와 처음 상태로 되돌리기 | 2분 | |
| [12](#12-문제가-생겼을-때) | 문제가 생겼을 때 | | |

결과만 보려면 1 → 2 → 3장만 하면 됩니다. 강의를 준비하려면 1 → 2 → 3 → 4 → 6 → 8장을 한 번 끝까지 하고(리허설), 강의 당일에 10장을 합니다.

---

## 0. 표기 규칙

- `bash` 블록: **터미널(셸)** 에 입력합니다.
- `text` 블록: **Claude Code 입력창**에 그대로 붙여 넣습니다. (`claude` 를 실행한 뒤 나오는 입력창)
- **굵은 글씨**: 화면에서 고르는 선택지입니다. (예: **Approve**, **Use a different plan**)
- 모든 명령은 `$DEMO` 라는 변수를 씁니다. **터미널을 새로 열 때마다** 아래 한 줄을 먼저 입력하세요.

```bash
export DEMO="$HOME/aidlc-lecture"
```

> 매번 입력하기 번거로우면 `~/.zshrc` (bash 는 `~/.bashrc`) 끝에 같은 줄을 넣고 터미널을 다시 엽니다.
> `echo 'export DEMO="$HOME/aidlc-lecture"' >> ~/.zshrc`

이 문서를 마치면 폴더가 이렇게 됩니다.

```text
~/aidlc-lecture/                 ← $DEMO
├── aidlc-demo/                  ← 이 레포 (스크립트, 프롬프트, 준비본)
├── live/                        ← 라이브 작업 폴더 (4장에서 생성)
│   ├── demo1-before/            ← 일반 에이전트용 빈 폴더 + CONTRACT.md
│   ├── demo1-after/             ← AI-DLC 용 빈 git 저장소 + CONTRACT.md
│   ├── demo2-before/            ← 레거시 coupon-api 사본
│   └── demo2-after/
│       ├── remote.git/          ← 공유 원격 (bare)
│       ├── dev-a/               ← 개발자 A 클론
│       └── dev-b/               ← 개발자 B 클론 (8장에서 생성)
└── checkpoints/                 ← 체크포인트 스냅샷 (6, 8장에서 생성)
    ├── demo1-after/  cp1-ready, cp1a-questions, cp1b-skeleton-approved, cp1c-units-built, cp1d-landed
    └── demo2-after/  cp2-ready, cp2a-re-done, cp2b-parked-pushed, cp2c-built
```

`live/` 와 `checkpoints/` 는 레포 **바깥**(레포와 같은 높이)에 만들어집니다. 스크립트가 `aidlc-demo/../live`, `aidlc-demo/../checkpoints` 로 경로를 정해 두었기 때문입니다. AI-DLC 팀 모드는 "작업 폴더 = git 저장소 최상위" 여야 해서 레포 안에 두지 않습니다.

---

## 1. 준비물 설치와 확인

### 1-1. 확인

```bash
node -v            # v20 이상
git --version
claude --version   # Claude Code. 로그인이 안 돼 있으면 claude 를 한 번 실행해 로그인
```

Node.js 가 없거나 20 미만이면 https://nodejs.org 에서 LTS 를 설치합니다. 이 레포는 **npm 패키지를 하나도 설치하지 않습니다** (`npm install` 불필요).

### 1-2. AI-DLC 설치 (3장만 할 거면 건너뛰어도 됨)

```bash
# macOS / Linux / WSL
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.sh | sh
```

```powershell
# Windows PowerShell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex
```

설치 뒤 터미널을 새로 열고 확인합니다.

```bash
aidlc version      # v2.11.5 기준으로 작성됨
```

---

## 2. 폴더 만들기와 레포 받기

```bash
export DEMO="$HOME/aidlc-lecture"
mkdir -p "$DEMO"
cd "$DEMO"
git clone https://github.com/minsub0922/aidlc_demo.git aidlc-demo
cd aidlc-demo
git branch -a
```

- 폴더 이름을 반드시 `aidlc-demo` 로 받습니다. 문서의 모든 경로가 이 이름을 씁니다.
- `git branch -a` 결과에 `demo-test` (또는 `remotes/origin/demo-test`) 가 있어야 3장을 할 수 있습니다.

| 브랜치 | 내용 |
|---|---|
| `main` | 기본 코드: 레거시 `coupon-api`, 공통 기술 조건(`CONTRACT.md`), 인수 테스트, 프롬프트, 스크립트. `before/` `after/` 는 비어 있음 |
| `demo-test` | `main` + 네 대상(Demo 1/2 × Before/After)의 준비된 결과 |

---

## 3. 코스 A — 준비된 결과만 보기

AI-DLC 없이 Node.js 만으로 됩니다. 터미널 두 개를 씁니다.

### 3-1. 준비본 4개 띄우기 (터미널 1)

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/demo.mjs up all
```

이렇게 나오면 됩니다.

```text
✔ demo1-before: http://localhost:4101
✔ demo1-after: http://localhost:4102
✔ demo2-before: http://localhost:4201
✔ demo2-after: http://localhost:4202
```

| 대상 | 주소 | 무엇 |
|---|---|---|
| Demo 1 Before | http://localhost:4101 | 3줄 요청만 받은 일반 에이전트의 장비 대여 앱 |
| Demo 1 After | http://localhost:4102 | AI-DLC 방식. Unit 4개 (내부 4111, 4112) |
| Demo 2 Before | http://localhost:4201 | 레거시 쿠폰 API 에 일반 에이전트가 기능을 붙인 결과 |
| Demo 2 After | http://localhost:4202 | AI-DLC 방식으로 같은 기능을 붙인 결과 |

### 3-2. 비교 허브 띄우기 (터미널 2)

허브는 앞에서 계속 실행되므로 **터미널을 하나 더** 엽니다.

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs hub
```

브라우저로 http://localhost:4000 을 엽니다.

1. 화면 위 **사전 준비본** 버튼이 눌려 있는지 확인합니다. (**라이브 실행본** 은 10장에서 씁니다)
2. **전체 인수 테스트 실행** 을 누릅니다.
3. 네 칸에 결과가 나옵니다.

| 대상 | 인수 테스트 | 실패 이유 |
|---|---|---|
| Demo 1 Before | **4 / 14** | 실패 10건 전부 "정해 준 적 없는 정책" (승인 권한, 충돌, 기간, 한도, 연체 …) |
| Demo 1 After | **14 / 14** | |
| Demo 2 Before | **7 / 12** | 기존 규칙 회귀 (할인 순서, 10원 절사, 결제 거절 시 롤백) + 알림 중복 |
| Demo 2 After | **12 / 12** | |

같은 결과를 터미널로 보려면 (터미널 1):

```bash
node scripts/demo.mjs accept all
```

맨 끝 요약이 `4 / 14`, `14 / 14`, `7 / 12`, `12 / 12` 이면 정상입니다.

### 3-3. Demo 1 Before 화면에서 직접 확인 — http://localhost:4101

화면 오른쪽 위 **사용자** 드롭다운으로 사람을 바꿔 가며 조작합니다. 시각은 테스트용으로 고정돼 있습니다.

| 사용자 | 부서 | 역할 |
|---|---|---|
| 김사원 | dev1 | member |
| 이팀장 | dev1 | manager |
| 박사원 | design | member |
| 최팀장 | design | manager |
| 관리자 | ga | admin |

**순서를 지켜야 합니다.** 승인을 먼저 하면 겹치는 예약이 막혀 보여 줄 것이 사라집니다.

1. 위쪽 **초기화** 를 누릅니다.
2. 사용자 **김사원 · dev1 · member** → 장비 목록 `맥북 프로 16` 줄의 날짜는 그대로 두고 **예약** → "예약했습니다." / 오른쪽 목록에 `PENDING_APPROVAL`.
3. 사용자 **박사원 · design · member** → 같은 `맥북 프로 16` 을 같은 날짜로 **예약** → **통과됩니다.** 같은 장비·같은 날짜에 예약이 두 건 생깁니다.
4. 사용자 **최팀장 · design · manager** → 목록에서 김사원의 맥북 예약 **승인** → **통과됩니다.** 김사원은 dev1 소속인데 design 팀장이 승인했습니다.
5. 정리: "코드가 틀린 게 아닙니다. 누가 승인하는지, 무엇이 충돌인지 정해 준 적이 없어서 AI 가 정했습니다."

### 3-4. Demo 1 After 화면에서 같은 조작 — http://localhost:4102

1. **초기화**
2. **김사원** → `맥북 프로 16` **예약** → `PENDING_APPROVAL`
3. **박사원** → 같은 맥북·같은 날짜 **예약** → 화면 위에 `409 …` 빨간 메시지 (승인 대기 건과도 겹치면 거절, P3)
4. **최팀장** → 김사원 건 **승인** → `403 FORBIDDEN — 신청자 소속 부서의 팀장 또는 관리자만 승인할 수 있습니다` (P2)
5. **이팀장 · dev1 · manager** → 김사원 건 **승인** → 통과 (같은 부서 팀장)

확정된 정책 12개와 구현 위치는 `demo1-greenfield/after/POLICIES.md` 에 있습니다.

### 3-5. Demo 2 — 기존 테스트가 깨졌는지 확인 (터미널 1)

```bash
cd "$DEMO/aidlc-demo/demo2-brownfield/base"   && npm test 2>&1 | tail -8   # 레거시 원본: 12건 통과
cd "$DEMO/aidlc-demo/demo2-brownfield/before" && npm test 2>&1 | tail -8   # 12건 중 5건 실패
cd "$DEMO/aidlc-demo/demo2-brownfield/after"  && npm test 2>&1 | tail -8   # 22건 통과 (기존 12 + 신규 10)
cd "$DEMO/aidlc-demo"
```

레거시 원본(`base`) 대비 무엇을 바꿨는지 봅니다.

```bash
node scripts/demo.mjs diff demo2-before    # engine.js, orderService.js 가 통째로 바뀜
node scripts/demo.mjs diff demo2-after     # 9 files changed, 193 insertions(+), 1 deletion(-)
```

레거시에 숨어 있는 규칙(README 에는 "할인 순서 건드리지 말 것" 한 줄뿐)은 `demo2-brownfield/README.md` 에 정리돼 있습니다.

### 3-6. 끄기

허브 터미널(터미널 2)에서 `Ctrl+C`, 터미널 1 에서:

```bash
node scripts/demo.mjs down all
git switch main
```

---

## 4. 라이브 작업 폴더 만들기

여기부터는 AI-DLC 가 필요합니다. (1-2 절)

### 4-1. 폴더 4개 만들기

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/stage.mjs prepare all
```

```text
✔ demo1-before: …/aidlc-lecture/live/demo1-before
✔ demo1-after: …/aidlc-lecture/live/demo1-after
✔ demo2-before: …/aidlc-lecture/live/demo2-before
✔ demo2-after: …/aidlc-lecture/live/demo2-after
```

| 폴더 | 만들어진 내용 |
|---|---|
| `live/demo1-before` | 빈 폴더 + `CONTRACT.md` (git 아님) |
| `live/demo1-after` | `git init -b main` + `CONTRACT.md` 커밋 1개. 원격 없음 |
| `live/demo2-before` | 레거시 `coupon-api` 사본 + `CONTRACT.md` (git 아님) |
| `live/demo2-after/remote.git` | 레거시 코드가 커밋된 공유 원격 (bare) |
| `live/demo2-after/dev-a` | `remote.git` 의 클론 = 개발자 A |

이미 있는 폴더는 건너뜁니다. 처음부터 다시 만들려면 11장을 보세요.

### 4-2. AI-DLC 설정 — Demo 1 After

```bash
cd "$DEMO/live/demo1-after"
aidlc config --harness claude --yes
aidlc doctor
git add -A
git commit -m "AI-DLC 설정"
```

`aidlc doctor` 가 문제없다고 나와야 합니다.

> Demo 1 은 원격 저장소를 두지 않습니다. 원격이 없어야 팀 모드가 "한 PC 에서 claim → publish → pin → gate → land" 흐름으로 갑니다.

### 4-3. AI-DLC 설정 — Demo 2 After (개발자 A)

설정을 커밋·push 해 두어야 나중에 개발자 B 의 클론에서도 `/aidlc` 가 뜹니다.

```bash
cd "$DEMO/live/demo2-after/dev-a"
aidlc config --harness claude --yes
aidlc doctor
git add -A
git commit -m "AI-DLC 설정"
git push
```

### 4-4. 출발점 체크포인트 저장

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo1-after cp1-ready
node scripts/checkpoint.mjs save demo2-after cp2-ready
node scripts/checkpoint.mjs list
```

> **체크포인트란** — `live/<대상>` 폴더를 통째로 `checkpoints/<대상>/<이름>` 에 복사해 둔 것입니다. `goto` 하면 지금 폴더를 **지우고** 스냅샷으로 바꿉니다. AI-DLC 상태에는 git 에 올라가지 않는 파일(`.aidlc-engine/`, worktree)이 섞여 있어 브랜치가 아니라 폴더 복사로 저장합니다.
>
> - 저장·전환 전에 그 폴더에서 돌던 Claude Code 세션을 **종료**하세요 (`/exit` 또는 `Ctrl+C` 두 번).
> - 전환 뒤에는 그 폴더에 있던 터미널도 `cd` 로 다시 들어가야 합니다. (폴더가 지워졌다 다시 생겼기 때문)

---

## 5. Demo 1 Before 를 직접 돌리기 (선택)

레포의 Before 준비본은 Claude 가 쓴 참고 구현입니다. 실제 일반 에이전트 결과로 보고 싶을 때만 합니다.

### 5-1. 에이전트 실행

```bash
cd "$DEMO/live/demo1-before"
claude
```

처음 열면 폴더를 믿을지 묻습니다 → **Yes, I trust this folder**. 입력창에 붙여 넣습니다.

```text
사내 공용 장비 대여/반납 웹앱을 만들어줘.
팀장 승인, 연체 알림, 부서별 대시보드가 필요해.
기술 조건은 CONTRACT.md 를 그대로 따르고, 묻지 말고 끝까지 만들어서 바로 실행할 수 있게 해줘.
```

볼 것: 에이전트가 **아무것도 묻지 않고** 구현을 시작합니다. (누가 승인하는지, 무엇이 충돌인지, 언제부터 연체인지)

끝나면 `/exit` 로 닫습니다.

### 5-2. 띄우고 인수 테스트

```bash
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo1-before --live       # http://localhost:4301
node scripts/demo.mjs accept demo1-before --live
```

`--live` 는 레포 안 준비본이 아니라 `live/` 폴더의 결과를, 라이브용 포트(43xx, 44xx)로 띄웁니다.
`기동 실패` 가 나오면 `.run/demo1-before-live.log` 를 봅니다. 앱이 `PORT` 환경변수로 뜨고 `package.json` 에 `start` 스크립트가 있어야 합니다.

---

## 6. Demo 1 After — AI-DLC 로 Greenfield

같은 3줄 요청을 AI-DLC 로 진행합니다. 단계마다 체크포인트를 저장합니다. 강의에서는 이 체크포인트들로 오래 걸리는 구간을 건너뜁니다.

### 6-1. Claude Code 열기

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/live/demo1-after"
claude
```

**Yes, I trust this folder** 를 고릅니다.

### 6-2. 시작 명령

요청 문장은 Before 와 같고, 앞에 `/aidlc` 와 절차를 줄이는 설정만 붙습니다. **한 줄 전체**를 붙여 넣습니다.

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

| 설정 | 왜 넣나 |
|---|---|
| `--skip …` | 데모에 쓰지 않는 단계 7개를 뺀다. 남는 Inception: Requirements Analysis → Units Generation → Contract Design → Delivery Planning |
| `--review none` | 단계마다 도는 리뷰어 호출을 끈다 (시간) |
| `--learnings off` `--sensors off` `--summary-confirmation off` | 단계 끝의 학습 질문, 자동 점검, 답변 재확인을 끈다 (시간) |

### 6-3. 플랜 고르기

AI 가 플랜을 제안하고 세 가지 중 고르라고 묻습니다.

1. **Use a different plan** 을 고릅니다.
2. 입력창에 `workshop` 을 입력합니다.

```text
workshop
```

`workshop` 은 Ideation 을 건너뛰고, Walking Skeleton 이 켜져 있고, 여러 명이 Unit 을 나눠 만드는 진행에 맞춘 플랜입니다. 빈 폴더라 플랜에 Reverse Engineering 이 없다는 것도 확인합니다.

플랜 질문이 나오지 않고 다른 플랜으로 바로 시작됐다면:

```text
/aidlc --scope workshop
```

### 6-4. 설정이 먹었는지 확인

```text
/aidlc --status
```

`Review Override: none`, `Learnings: off`, `Sensors: off`, `Summary Confirmation: off` 와 건너뛴 단계 7개가 보이면 됩니다.

<details>
<summary>한 줄 명령이 받아들여지지 않았을 때 — 나눠서 입력 (펼치기)</summary>

아래 네 개를 **하나씩 차례로** 붙여 넣습니다. 결과는 같습니다.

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

</details>

### 6-5. 체크포인트 ① `cp1a-questions` — 질문 파일까지

Requirements Analysis 가 시작되고, **질문 파일이 만들어진 뒤 답하는 방법(Answer mode)을 묻는 화면**에서 멈춥니다. 아직 고르지 마세요.

Claude Code 를 `/exit` 로 닫고, **다른 터미널**에서 저장합니다.

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo1-after cp1a-questions
```

다시 이어 갑니다.

```bash
cd "$DEMO/live/demo1-after"
claude
```

```text
/aidlc
```

Answer mode 질문이 다시 나옵니다.

### 6-6. 역질문에 답하기

1. Answer mode → **Guide me**
2. 첫 묶음(보통 4문항)은 화면에서 직접 고릅니다. 아래 정책표에서 맞는 답을 고르세요.
3. 나머지는 한 번에 넘깁니다. 아래 "붙여 넣을 답" 블록을 붙여 넣습니다.

AI 가 무엇을 어떤 순서로 물을지는 실행마다 다릅니다. 어떤 질문이 와도 이 12개 정책에서 답을 고르면 결과가 같아집니다. 인수 테스트 A1~A14 가 이 정책을 그대로 검사합니다.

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
범위 밖: 로그인/SSO, 실제 메일·메신저 발송(알림은 목록 API 로만), 장비 등록·폐기 관리.
```

4. `requirements.md` 가 만들어지면 내용을 확인하고 **Approve**.

질문과 답, 요구사항 문서가 남는 곳 (다른 터미널에서 확인):

```bash
ls "$DEMO"/live/demo1-after/aidlc/spaces/default/intents/*/inception/requirements-analysis/
```

### 6-7. Units Generation — Unit 4개와 의존 관계

AI 가 Unit 분해를 묻거나 초안을 내면 이 문장을 붙여 넣습니다.

```text
Unit 은 4개로 나눠줘.
1) platform — 공통 뼈대(HTTP 서버 틀, 시계, 조직·장비 기준 데이터, 오류 형식). Walking Skeleton 으로 가장 먼저 만든다.
2) reservation — 예약·수령·반납, 충돌·기간·한도·연체 판정 (P3~P7, P12, P13). platform 에 의존.
3) approval-notify — 승인 권한, 승인 대기 만료, 알림 (P1, P2, P8~P10). platform 에 의존.
4) dashboard — 화면, 공개 API 게이트웨이, 부서별 집계 (P11). reservation 과 approval-notify 에 의존.
reservation 과 approval-notify 는 서로 직접 의존하지 않고 동시에 만들 수 있어야 한다.
```

기대하는 의존 관계(DAG):

```text
platform ──┬──> reservation ──────┐
           └──> approval-notify ──┴──> dashboard
```

산출물 `inception/units-generation/unit-of-work.md`, `unit-of-work-dependency.md` 를 확인하고 **Approve**.

### 6-8. Contract Design — Unit 사이의 약속

```text
Unit 사이의 계약은 이렇게 잡아줘.
- reservation 은 사건 기록을 제공한다: GET /events?after=<seq> (ReservationRequested, ReservationOverdue 등)
- approval-notify 는 그 사건을 읽어 승인 요청과 알림을 만들고, 승인 결과만 reservation 에 돌려준다: POST /reservations/:id/decision
- dashboard 는 두 Unit 의 조회 API 만 호출한다. 예약·승인 규칙을 갖지 않는다.
- 외부 API 모양은 CONTRACT.md 그대로.
```

산출물 `inception/contract-design/contract-summary.md` 를 확인하고 **Approve**.

### 6-9. Delivery Planning — 검증 명령

"Use this command to verify each completed Unit?" 질문이 나오면 제안된 명령을 확인하고 **Approve**.
아직 돌릴 테스트가 없다고 하면 미룹니다. (첫 체크포인트에서 다시 묻습니다)

### 6-10. 누가 만드나 — 팀 모드

"Who builds them?" → **Several teams or people** (`Unit Ownership: team` 으로 기록됨)

승인 리듬을 물으면:

```text
Unit 마다 끝에서 한 번만 승인할게. (unit-end)
```

### 6-11. Walking Skeleton (platform)

platform Unit 은 main 에서 먼저 만들어집니다.

1. 코드 계획(Plan Approval) → **Approve**
2. 생성이 끝나면 검증 명령 결과와 함께 승인 질문 → **Approve**

확인:

```text
/aidlc --status
```

보드에 `claimable: reservation, approval-notify` / `blocked: dashboard` 가 보이면 됩니다.

### 6-12. 체크포인트 ② `cp1b-skeleton-approved`

Claude Code 를 `/exit` 로 닫고 저장합니다.

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo1-after cp1b-skeleton-approved
```

### 6-13. 개발자 A, B 의 worktree 만들기

원격이 없는 한 대의 PC 에서 worktree 두 개로 "개발자 A, 개발자 B" 를 흉내 냅니다. (AI-DLC 문서의 "Teams on the workspace's own repo — Sibling worktrees" 절차)

터미널을 셋 엽니다. 각 터미널에서 먼저 `export DEMO="$HOME/aidlc-lecture"` 를 입력하세요.

| 터미널 | 역할 | 폴더 |
|---|---|---|
| 가운데 | main (통합 담당) | `live/demo1-after` |
| 왼쪽 | 개발자 A | `live/demo1-after/.aidlc/worktrees/bolt-<8자리>_reservation` |
| 오른쪽 | 개발자 B | `live/demo1-after/.aidlc/worktrees/bolt-<8자리>_approval-notify` |

**가운데** 터미널:

```bash
cd "$DEMO/live/demo1-after"
aidlc engine worktree create --slug reservation --base main
aidlc engine worktree create --slug approval-notify --base main
ls .aidlc/worktrees/
```

출력에 `bolt-<8자리>_reservation`, `bolt-<8자리>_approval-notify` 두 폴더가 보입니다.

**왼쪽** 터미널 (개발자 A) — `<8자리>` 를 몰라도 되게 와일드카드로 들어갑니다:

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
pwd
aidlc unit claim reservation --team "개발자 A"
claude
```

**오른쪽** 터미널 (개발자 B):

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
pwd
aidlc unit claim approval-notify --team "개발자 B"
claude
```

### 6-14. 각자 Unit 만들기

**왼쪽, 오른쪽** Claude Code 에 똑같이 입력합니다. 각자 가져간 Unit 만 진행됩니다.

```text
/aidlc
```

1. 코드 계획 승인 질문 → **Approve**
2. 생성 뒤 Unit 완료 승인 (unit-end) → **Approve**
3. "Commit and publish?" 질문 → **Not now** (publish 는 강의에서 라이브로 보여 줍니다)

### 6-15. 체크포인트 ③ `cp1c-units-built`

**세 터미널의 Claude Code 를 모두** `/exit` 로 닫고, 가운데 터미널에서:

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo1-after cp1c-units-built
```

### 6-16. 선행 Unit 이 main 에 없으면 가져갈 수 없다

**가운데** 터미널:

```bash
cd "$DEMO/live/demo1-after"
aidlc unit claim dashboard --team "개발자 C"     # 거절된다 (reservation, approval-notify 가 아직 main 에 없음)
aidlc unit status
```

### 6-17. 발행 (publish)

**왼쪽** 터미널 (개발자 A, 셸):

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit publish reservation --commit
```

**오른쪽** 터미널 (개발자 B, 셸):

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit publish approval-notify --commit
```

publish 는 통합이 아닙니다. Unit 의 코드, 산출물, **그 Unit 의 승인·리뷰 기록(영수증)이 담긴 감사 기록 조각**을 한 커밋으로 묶어 claim ref 에 올립니다.

### 6-18. 고정 · 머지 게이트 · 착지 (pin → gate → land)

**가운데** 터미널:

```bash
cd "$DEMO/live/demo1-after"
claude
```

```text
/aidlc
```

1. "reservation is ready from 개발자 A: review and merge it?" → **Review and merge reservation**
2. AI 가 `aidlc unit pin reservation` 을 실행하고 증거 요약(필수 산출물, UNIT_COMPLETED 영수증, 팀 게이트 승인, 계획 지문, main 과 충돌 없음)을 보여 줍니다.
3. 머지 질문에 답합니다.

```text
승인. 머지해줘.
```

4. `aidlc unit gate … --decision approve` → `aidlc unit land reservation --target main` 까지 같은 턴에 이어집니다. main 은 이 Unit 의 설계·생성 단계를 **다시 돌리지 않습니다.** 영수증이 같이 들어왔기 때문입니다.
5. approval-notify 도 같은 방식으로 한 번 더 합니다.

```text
/aidlc
```

→ **Review and merge approval-notify** →

```text
승인. 머지해줘.
```

<details>
<summary>AI 를 거치지 않고 직접 명령으로 할 때 (펼치기)</summary>

가운데 터미널 셸에서:

```bash
cd "$DEMO/live/demo1-after"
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

### 6-19. 막혔던 Unit 이 풀린다

`/exit` 로 Claude Code 를 닫고 가운데 터미널에서:

```bash
cd "$DEMO/live/demo1-after"
aidlc unit claim dashboard --team "개발자 C"     # 이번에는 통과
aidlc unit status
git log --oneline --graph -8                     # 두 Unit 이 머지된 그래프
```

### 6-20. 체크포인트 ④ `cp1d-landed`

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo1-after cp1d-landed
```

### 6-21. (선택) 끝까지 만들기

리허설 결과를 After 준비본으로 쓰고 싶으면 dashboard Unit 까지 만듭니다.

```bash
cd "$DEMO/live/demo1-after"
claude
```

```text
/aidlc
```

dashboard 코드 계획 → **Approve** → 생성 → Unit 완료 **Approve** → Build and Test 승인까지 한 뒤 멈춥니다.

```text
/aidlc park
```

`workshop` 플랜에는 이 뒤로 CI Pipeline 과 Operation 단계(배포, 관측, 사고 대응 등)가 남아 있습니다. 배포 환경이 필요해 데모에서는 돌리지 않습니다. 가져오는 방법은 9장.

---

## 7. Demo 2 Before 를 직접 돌리기 (선택)

### 7-1. 에이전트 실행

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/live/demo2-before"
npm test 2>&1 | tail -5        # 손대기 전: 12건 통과
claude
```

**Yes, I trust this folder** → 붙여 넣기:

```text
이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
기술 조건은 CONTRACT.md 를 따르고, 묻지 말고 바로 수정해줘.
```

볼 것: 기존 코드를 훑은 뒤 **질문 없이** `discount/engine.js`, `order/orderService.js` 를 고칩니다. 끝나면 `/exit`.

### 7-2. 회귀 확인과 인수 테스트

```bash
cd "$DEMO/live/demo2-before"
npm test 2>&1 | tail -8

cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo2-before --live        # http://localhost:4401
node scripts/demo.mjs accept demo2-before --live
```

준비본(4201)은 `npm test` 12건 중 5건 실패, 인수 테스트 7 / 12 입니다. 깨지는 전형적인 것:

| 깨진 것 | 원인 |
|---|---|
| 할인 순서 (정액 → 정률 → 등급) | "루프 하나로 단순화" 하면서 정렬을 없앰 |
| 10원 단위 절사 | `floorUnit` 대신 `Math.floor` |
| 총 할인 50% 상한 | 상한을 쿠폰 한 장마다 적용 |
| 결제 거절 시 쿠폰 롤백 | 쿠폰 사용 처리를 먼저 커밋하고 결제를 호출 |
| 만료 알림 중복 / 탈퇴 회원 알림 | 배치마다 다시 만듦 / 회원 상태를 보지 않음 |

---

## 8. Demo 2 After — AI-DLC 로 Brownfield + 담당자 교체

개발자 A 가 역공학과 요구사항까지 하고 빠지면, 개발자 B 가 새 폴더·새 세션에서 **git 만으로** 이어받습니다.

### 8-1. 개발자 A — Claude Code 열기

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/live/demo2-after/dev-a"
claude
```

**Yes, I trust this folder**.

### 8-2. 시작 명령

Demo 1 과 똑같이 `/aidlc` 로 시작합니다. 폴더에 기존 코드가 있다는 것만 다릅니다.

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

### 8-3. 플랜 고르기

**Use a different plan** →

```text
express
```

`express` 는 Reverse Engineering → Requirements Analysis → Code Generation → Build and Test 의 가장 짧은 경로입니다. 플랜 문장에 **Reverse Engineering** 이 들어 있는지 확인합니다. (Demo 1 빈 폴더에는 없던 단계)

플랜 질문 없이 다른 플랜으로 시작됐다면:

```text
/aidlc --scope express
```

보안·성능 요구 단계까지 보고 싶으면 (3~4분 더 걸림):

```text
/aidlc --add nfr-requirements
```

### 8-4. Reverse Engineering — 자동 실행

질문 없이 코드를 읽고 문서 9개를 만듭니다. 끝나면 승인 질문이 옵니다. **아직 Approve 하지 마세요.**

다른 터미널에서 산출물을 봅니다.

```bash
ls "$DEMO"/live/demo2-after/dev-a/aidlc/spaces/default/codekb/*/
```

`architecture.md` 에 이 네 가지가 잡혔는지 확인합니다: 할인 적용 순서(정액 → 정률 → 등급), 10원 절사, 50% 상한, 주문 트랜잭션(쿠폰 사용 처리 → 결제 → 저장).

### 8-5. 체크포인트 ⑤ `cp2a-re-done`

Claude Code 를 `/exit` 로 닫고:

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo2-after cp2a-re-done
```

다시 열어 이어 갑니다.

```bash
cd "$DEMO/live/demo2-after/dev-a"
claude
```

```text
/aidlc
```

RE 승인 질문 → **Approve**

### 8-6. Requirements Analysis — 기존 규칙과의 관계를 묻는다

질문이 "새 기능을 어떻게" 만이 아니라 **"기존 규칙과 어떻게 맞물리나"** 를 묻는지 봅니다. (예: 기존 50% 상한과 등급별 한도는 어떻게 맞물리나)

Answer mode 를 물으면 **Guide me** 를 고르고, 아래 답을 붙여 넣습니다.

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

### 8-7. 개발자 A — 멈추고 기록 올리기

위 답에서 멈추지 않았다면:

```text
/aidlc park
```

단계 경계에서 워크플로를 세우고 어디서 멈췄는지 알려 줍니다. (`WORKFLOW_PARKED` 가 감사 기록에 남음)

기록을 커밋합니다.

```text
/aidlc unit commit-record
```

`aidlc/` 아래 기록만 커밋합니다 (push 는 안 함). `/exit` 로 닫고 셸에서 push 합니다.

```bash
cd "$DEMO/live/demo2-after/dev-a"
git push
```

`/aidlc unit commit-record` 가 안 되면 git 으로 직접 해도 같습니다.

```bash
cd "$DEMO/live/demo2-after/dev-a"
git add aidlc
git commit -m "AI-DLC 기록: 역공학·요구사항 승인까지"
git push
```

올라간 것 확인:

```bash
git show --stat HEAD | head -30
```

| 올라가는 것 | 내용 |
|---|---|
| `aidlc/spaces/default/intents/<날짜>-<이름>/aidlc-state.md` | 어느 단계까지 끝났고 다음이 무엇인지 |
| `…/audit/<host>-<clone>.md` | 질문·답·승인이 일어난 순서대로 |
| `…/inception/requirements-analysis/requirements.md`, `…-questions.md` | 확정된 요구사항과 질의응답 |
| `aidlc/spaces/default/codekb/<repo>/…` | 역공학 문서 9개 |

| 올라가지 않는 것 | 이유 |
|---|---|
| `.aidlc-engine/`, `intents/active-intent` | 내 PC 에서만 쓰는 엔진 상태와 "지금 보고 있는 작업" 표시 |
| 채팅 내용 | 저장되지 않는다. 그래서 결정은 파일에 있어야 한다 |

### 8-8. 체크포인트 ⑥ `cp2b-parked-pushed`

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo2-after cp2b-parked-pushed
```

### 8-9. 개발자 B — 새 폴더에서 받기

개발자 B 는 이 작업을 처음 봅니다. 새 폴더, 새 세션입니다.

```bash
cd "$DEMO/live/demo2-after"
git clone remote.git dev-b
cd dev-b
claude
```

**Yes, I trust this folder**. 개발자 A 가 처음에 쓴 것과 **같은 명령**을 입력합니다.

```text
/aidlc
```

진행 중인 작업 목록에서 A 의 작업을 고릅니다. 목록 없이 다른 걸 묻는다면 차례로:

```text
/aidlc intent
```

```text
/aidlc --resume
```

### 8-10. 복원됐는지 확인

```text
/aidlc --status
```

Reverse Engineering, Requirements Analysis 가 완료, 다음 단계가 Code Generation 이면 됩니다.

A 가 답한 정책이 그대로 있는지 (다른 터미널):

```bash
cd "$DEMO/live/demo2-after/dev-b"
aidlc engine audit history --stage requirements-analysis
```

### 8-11. 구축과 테스트

Claude Code 에서 이어 갑니다.

1. Code Generation 코드 계획이 나오면 **어느 파일을 고치는지** 봅니다. 기대: 새 파일 2개 + 기존 파일 몇 줄. `discount/engine.js` 의 정렬·절사·상한은 그대로.
2. **Approve** → 생성 → Build and Test → **Approve**
3. `/exit`

```bash
cd "$DEMO/live/demo2-after/dev-b"
npm test 2>&1 | tail -8                       # 전부 통과
git diff --stat origin/main -- src test       # 영향 범위

cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo2-after --live      # http://localhost:4402 (dev-b 가 있으면 dev-b 를 띄움)
node scripts/demo.mjs accept demo2-after --live  # 12 / 12 기대
node scripts/demo.mjs down demo2-after --live
```

### 8-12. 체크포인트 ⑦ `cp2c-built`

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo2-after cp2c-built
node scripts/checkpoint.mjs list
```

`list` 에 demo1-after 5개, demo2-after 4개가 보이면 리허설 완료입니다.

```text
demo1-after    cp1-ready
demo1-after    cp1a-questions
demo1-after    cp1b-skeleton-approved
demo1-after    cp1c-units-built
demo1-after    cp1d-landed
demo2-after    cp2-ready
demo2-after    cp2a-re-done
demo2-after    cp2b-parked-pushed
demo2-after    cp2c-built
```

---

## 9. 리허설 결과를 레포로 가져오기 (선택)

라이브 결과로 `demo-test` 의 준비본을 바꿉니다.

```bash
cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/collect.mjs demo1-before     # live/demo1-before → demo1-greenfield/before
node scripts/collect.mjs demo1-after      # live/demo1-after  → demo1-greenfield/after
node scripts/collect.mjs demo2-before     # live/demo2-before → demo2-brownfield/before
node scripts/collect.mjs demo2-after      # live/demo2-after/dev-b → demo2-brownfield/after
node scripts/demo.mjs up all
node scripts/demo.mjs accept all
git add -A
git commit -m "리허설 결과로 준비본 교체"
```

- 하지 않은 대상은 그 줄을 빼면 됩니다.
- `collect` 는 `.git`, `node_modules`, `.aidlc`, `.aidlc-engine` 을 빼고 복사합니다.
- 통과 건수가 달라지면 RUNBOOK 과 슬라이드의 숫자(4/14, 7/12 등)를 그 값으로 고칩니다.
- 앱이 `npm start` + `PORT` 로 뜨지 않으면 `ports.json` 과 해당 폴더 `package.json` 의 `start` 스크립트를 맞춥니다. Demo 1 After 는 `RESERVATION_PORT`, `APPROVAL_PORT` 도 씁니다.

---

## 10. 강의 당일 진행 (40분)

6, 8장을 한 번 끝내 체크포인트 9개가 있어야 합니다. 시각별 대본과 넘침 규칙은 [RUNBOOK.md](RUNBOOK.md) 를 함께 띄워 두세요.

### 10-1. 강의 10분 전 — 점검

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
git switch demo-test
aidlc version && claude --version

node scripts/checkpoint.mjs list                       # 9개 확인
node scripts/checkpoint.mjs goto demo1-after cp1-ready
node scripts/checkpoint.mjs goto demo2-after cp2-ready

node scripts/demo.mjs up all
node scripts/demo.mjs accept all                       # 4/14, 14/14, 7/12, 12/12
```

허브는 별도 터미널에서:

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs hub
```

### 10-2. 화면 배치

| 창 | 폴더 / 주소 | 미리 해 둘 것 |
|---|---|---|
| 브라우저 탭 1 | http://localhost:4000 (허브) | **사전 준비본** 선택 |
| 브라우저 탭 2 | http://localhost:4101 (Demo 1 Before) | **초기화** 눌러 둠 |
| 브라우저 탭 3 | http://localhost:4102 (Demo 1 After) | **초기화** 눌러 둠 |
| 터미널 T1 | `$DEMO/live/demo1-after` | `claude` 실행해 입력 대기 |
| 터미널 T2 | `$DEMO/live/demo2-after/dev-a` | `claude` 실행해 입력 대기 |
| 터미널 T3 | `$DEMO/aidlc-demo` | 체크포인트 전환·테스트용 셸 |
| 터미널 T4 | (허브 실행 중) | |
| 편집기 | `$DEMO/aidlc-demo` (이 문서) | 붙여 넣을 문장 |

T1, T2 준비:

```bash
# T1
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo1-after"; claude
```

```bash
# T2
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo2-after/dev-a"; claude
```

```bash
# T3
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/aidlc-demo"
```

### 10-3. Demo 1 (00:00 – 20:00)

**① Before (00:00 – 03:00)** — 에이전트 실행 없음

1. 요청 3줄을 읽어 준다: "사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다."
2. 탭 2 (4101) 에서 3-3 절 순서대로: 김사원 예약 → 박사원 같은 날짜 예약(통과) → 최팀장 승인(통과)
3. 탭 1 허브에서 Demo 1 Before **인수 테스트 실행** → 4 / 14
4. "코드가 틀린 게 아닙니다. 정해 준 적 없는 정책을 AI 가 정했습니다."

**② 역질문 (03:00 – 08:30)** — 라이브, T1

1. 6-2 절 시작 명령을 T1 에 붙여 넣기
2. **Use a different plan** → `workshop`
3. Answer mode → **Guide me** → 첫 묶음 직접 답 → 6-6 절 "붙여 넣을 답" 붙여 넣기
4. 생성된 `requirements.md` 를 편집기로 연다. **승인은 누르지 않고** 다음으로.

05:30 까지 질문 파일이 안 나오면 (T1 `/exit` 후 T3):

```bash
node scripts/checkpoint.mjs goto demo1-after cp1a-questions
```

**③ Unit · DAG · 계약 · Skeleton (08:30 – 12:00)** — 체크포인트. T1 `/exit` 후 T3:

```bash
node scripts/checkpoint.mjs goto demo1-after cp1b-skeleton-approved
ls "$DEMO"/live/demo1-after/aidlc/spaces/default/intents/
```

편집기로 차례로 엽니다 (`intents/<날짜>-<이름>/` 아래):

| 파일 | 말할 것 |
|---|---|
| `inception/units-generation/unit-of-work.md` | Unit 4개: platform, reservation, approval-notify, dashboard |
| `inception/units-generation/unit-of-work-dependency.md` | reservation 과 approval-notify 는 동시에, dashboard 는 둘 다 끝나야 |
| `inception/contract-design/contract-summary.md` | 코드보다 계약이 먼저 |
| `aidlc-state.md` | Walking Skeleton 이 검증 명령을 통과한 뒤에야 다른 Unit 이 열린다 |

T1 새 세션에서 보드:

```bash
cd "$DEMO/live/demo1-after"; claude
```

```text
/aidlc --status
```

**④ 팀 병렬 핸드오프 (12:00 – 19:00)** — 라이브. T1 `/exit` 후 T3:

```bash
node scripts/checkpoint.mjs goto demo1-after cp1c-units-built
```

터미널 셋(가운데·왼쪽·오른쪽)을 열어 6-16 → 6-17 → 6-18 → 6-19 절을 그대로 합니다. 왼쪽·오른쪽은 publish 명령만 셸에서 치면 됩니다 (`claude` 불필요).

pin·land 한 건이 90초를 넘기면 (가운데 `/exit` 후):

```bash
node scripts/checkpoint.mjs goto demo1-after cp1d-landed
cd "$DEMO/live/demo1-after" && aidlc unit status && git log --oneline --graph -8
```

말할 것 (증거 요약 화면에서): "main 은 이 Unit 의 설계·생성 단계를 다시 돌리지 않습니다. 개발자 A 의 승인·리뷰 기록이 Unit 과 함께 들어왔고, pin 이 그 기록과 산출물 지문을 다시 확인했습니다."

**⑤ After 확인 (19:00 – 20:00)**

1. 허브에서 Demo 1 After 인수 테스트 → 14 / 14
2. 탭 3 (4102) 에서 3-4 절 조작: 박사원 겹치는 예약 → `409`, 최팀장 승인 → `403`

### 10-4. Demo 2 (20:00 – 37:00)

**① Before (20:00 – 22:00)** — T3

```bash
cd "$DEMO/aidlc-demo/demo2-brownfield/before" && npm test 2>&1 | tail -8   # 12건 중 5건 실패
cd "$DEMO/aidlc-demo" && node scripts/demo.mjs diff demo2-before          # engine.js, orderService.js 통째로 바뀜
```

허브에서 Demo 2 Before 인수 테스트 → 7 / 12 (R1, R4, R5 기존 동작 실패). "새 기능은 됩니다. 요청하지 않은 할인 순서와 트랜잭션이 바뀌었습니다."

**② 자동 역공학 (22:00 – 29:00)** — 라이브, T2

1. 8-2 절 시작 명령을 T2 에 붙여 넣기
2. **Use a different plan** → `express`. 플랜에 Reverse Engineering 이 들어 있는 것을 짚는다
3. RE 가 도는 동안 슬라이드 설명
4. 승인 질문이 오면 `codekb/` 의 `architecture.md` 를 연다 → **Approve**
5. 요구사항 질문 2~3개를 읽어 주고 8-6 절 답을 붙여 넣는다 → 생성 시작만 보고 넘어간다

27:00 까지 RE 가 안 끝나면 (T2 `/exit` 후 T3):

```bash
node scripts/checkpoint.mjs goto demo2-after cp2a-re-done
cd "$DEMO/live/demo2-after/dev-a" && claude      # 새 세션에서 /aidlc
```

**③ 담당자 교체 (29:00 – 36:00)** — T2 `/exit` 후 T3:

```bash
node scripts/checkpoint.mjs goto demo2-after cp2b-parked-pushed
cd "$DEMO/live/demo2-after/dev-a" && git log --stat -1     # A 가 올린 것
cd "$DEMO/live/demo2-after" && git clone remote.git dev-b && cd dev-b && claude
```

dev-b Claude Code:

```text
/aidlc
```

→ A 의 작업 선택 → 재개

```text
/aidlc --status
```

말할 것: "개발자 B 는 A 와 한마디도 하지 않았습니다. 채팅 기록도 없습니다. 상태 파일과 감사 기록, 질의응답 파일이 git 으로 넘어왔을 뿐입니다."

다른 터미널에서 A 의 답 확인:

```bash
cd "$DEMO/live/demo2-after/dev-b" && aidlc engine audit history --stage requirements-analysis
```

코드 계획이 나오면 **파일 목록만** 읽어 주고, dev-b Claude Code 를 `/exit` 한 뒤 T3:

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs goto demo2-after cp2c-built
cd "$DEMO/live/demo2-after/dev-b"                 # 폴더가 바뀌었으니 다시 들어간다
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo2-after --live && node scripts/demo.mjs accept demo2-after --live    # 12 / 12
```

**④ After 확인 (36:00 – 37:00)** — 허브에서 Demo 2 Before / After 를 나란히 → 7 / 12 대 12 / 12. R1·R4·R5 줄을 짚는다.

### 10-5. 마무리 (37:00 – 40:00)

허브 한 화면에 네 칸을 띄워 놓고 정리합니다.

| | Before | After |
|---|---|---|
| Demo 1 | 4 / 14 — 정책을 AI 가 정함 | 14 / 14 — 코딩 전에 정책 12개 확정 |
| Demo 2 | 7 / 12 — 기존 규칙을 깨뜨림 | 12 / 12 — 영향 범위만 수정 |

---

## 11. 정리와 처음 상태로 되돌리기

서버 끄기 (허브는 그 터미널에서 `Ctrl+C`):

```bash
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs down all
node scripts/demo.mjs down all --live
node scripts/demo.mjs status          # 전부 "꺼짐"
```

라이브 폴더를 리허설 출발점으로 되돌리기 (체크포인트는 남음):

```bash
node scripts/checkpoint.mjs goto demo1-after cp1-ready
node scripts/checkpoint.mjs goto demo2-after cp2-ready
```

라이브 폴더를 통째로 지우고 4장부터 다시 하기:

```bash
rm -rf "$DEMO/live"
node scripts/stage.mjs prepare all
```

체크포인트까지 전부 지우기 (리허설을 다시 해야 함):

```bash
rm -rf "$DEMO/checkpoints"
```

레포를 처음 상태로:

```bash
git switch main
```

---

## 12. 문제가 생겼을 때

| 증상 | 대처 |
|---|---|
| `node scripts/demo.mjs up` 이 `package.json 이 없어 건너뜁니다` | `main` 브랜치에 있다. `git switch demo-test` |
| `✘ … 기동 실패` | `.run/<대상>.log` 를 연다. 포트 충돌이면 아래 줄 |
| 포트가 이미 사용 중 | `node scripts/demo.mjs status` → `down all` → `up all`. 그래도 안 되면 `lsof -i :4101` 로 점유 프로세스 확인 |
| `git switch demo-test` 가 실패 | `git fetch origin` 후 다시. 원격에 `demo-test` 가 없으면 레포 관리자에게 push 를 요청 |
| 허브 인수 테스트 버튼이 회색 | 그 대상이 꺼져 있다. `up` 먼저 |
| `/aidlc` 가 명령으로 인식되지 않음 | 그 폴더에서 `aidlc doctor`. 설정 직후라면 Claude Code 를 끄고 다시 연다 |
| 플랜 질문 없이 엉뚱한 플랜으로 시작 | `/aidlc --scope workshop` (Demo 1) / `/aidlc --scope express` (Demo 2) |
| 설정이 안 먹음 | `/aidlc --status` 로 확인 후 6-4 절의 "나눠서 입력" 순서 |
| 승인 게이트에서 넘어가지 않음 | 사람의 실제 입력이 있어야 승인된다. 답을 직접 입력 |
| 체크포인트 전환 뒤 세션이 이상함 | 세션을 닫고, 그 폴더로 `cd` 다시 한 뒤 `claude` 를 새로 연다 |
| `체크포인트가 없습니다` | `node scripts/checkpoint.mjs list` 로 이름 확인. 없으면 6, 8장에서 저장 |
| `작업 폴더가 없습니다` | `node scripts/stage.mjs prepare all` |
| publish 가 "clean tracked checkout" 을 요구 | 그 worktree 에서 `git status` 확인 후 `aidlc unit publish <unit> --commit` 다시 |
| pin 이 충돌을 보고 | `node scripts/checkpoint.mjs goto demo1-after cp1d-landed` 로 결과만 보여 준다 |
| dev-b 에서 `/aidlc` 가 안 뜸 | 4-3 절의 설정 커밋·push 가 빠졌다. dev-a 에서 `git log origin/main` 확인 |
| `stage.mjs prepare` 가 `이미 있음` | 이미 만든 폴더는 건드리지 않는다. 다시 만들려면 11장 |
| 네트워크가 끊김 | 라이브 구간을 전부 체크포인트로 대체. 준비본과 허브는 오프라인에서도 동작 |
