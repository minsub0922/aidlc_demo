# REHEARSAL — 강의 전에 한 번 끝까지 돌리기

강의에서 건너뛸 구간(코드 생성, 빌드, Unit 구축)을 미리 돌려 **체크포인트 9개**를 떠 두는 절차입니다.
체크포인트는 AI-DLC 엔진이 실제로 만든 상태여야 하므로 이 과정은 직접 한 번 해야 합니다. 예상 소요 2~3시간 (Demo 1 이 대부분).

- 명령과 화면 문구는 AI-DLC **v2.11.5 문서** 기준입니다. 이 레포를 만들 때 AI-DLC 엔진을 실제로 실행해 확인하지는 못했습니다. 문서와 다르게 동작하는 곳이 있으면 `aidlc doctor`, `/aidlc --help`, 공식 문서의 CLI Commands 를 따르세요.
- 진행하면서 5장의 실측표를 채우면 [RUNBOOK.md](RUNBOOK.md) 의 시간 예산을 실제 값으로 바꿀 수 있습니다.

## 1. 준비물

| 항목 | 확인 |
|---|---|
| Node.js 20 이상 | `node -v` |
| Git | `git --version` |
| Claude Code (로그인된 상태) | `claude --version` |
| AI-DLC | 아래 설치 후 `aidlc version` |

```bash
# macOS / Linux / WSL
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.sh | sh
# Windows PowerShell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex

aidlc version
```

## 2. 작업 폴더 만들기

```bash
cd aidlc-demo
node scripts/stage.mjs prepare all
```

`../live/` 아래에 네 폴더가 생깁니다.

| 폴더 | 용도 |
|---|---|
| `live/demo1-before` | 일반 에이전트용 빈 폴더 + `CONTRACT.md` |
| `live/demo1-after` | AI-DLC 용 빈 git 저장소 + `CONTRACT.md` |
| `live/demo2-before` | 일반 에이전트용 레거시 사본 |
| `live/demo2-after/remote.git`, `dev-a` | 공유 원격과 개발자 A 클론 |

AI-DLC 설정 (두 폴더에서 한 번씩):

```bash
cd ../live/demo1-after
aidlc config --harness claude --yes && aidlc doctor
git add -A && git commit -m "AI-DLC 설정"

cd ../demo2-after/dev-a
aidlc config --harness claude --yes && aidlc doctor
git add -A && git commit -m "AI-DLC 설정" && git push

cd ../../../aidlc-demo
node scripts/checkpoint.mjs save demo1-after cp1-ready
node scripts/checkpoint.mjs save demo2-after cp2-ready
```

> Demo 1 은 원격 저장소를 두지 않습니다. 원격이 없어야 팀 모드가 "한 PC 에서 claim → publish → pin → gate → land" 흐름으로 갑니다.

## 3. (선택) Before 를 실제 실행 결과로 바꾸기

레포의 Before 는 Claude 가 쓴 참고 구현입니다. 실제 실행 결과를 쓰고 싶으면:

```bash
cd ../live/demo1-before && claude      # prompts/demo1/01-before.md 의 프롬프트를 붙여 넣는다
cd ../demo2-before && claude           # prompts/demo2/01-before.md
cd ../../aidlc-demo && git switch demo-test
node scripts/collect.mjs demo1-before && node scripts/collect.mjs demo2-before
node scripts/demo.mjs up all && node scripts/demo.mjs accept all
```

통과 건수가 달라지면 RUNBOOK 과 슬라이드의 숫자(4/14, 7/12)를 그 값으로 고칩니다.

## 4. 체크포인트 녹화

저장 명령은 모두 `aidlc-demo` 폴더에서 실행합니다. 저장하기 전에 그 폴더의 Claude Code 세션을 끝내 두면 깔끔합니다.

### Demo 1 (`live/demo1-after`)

| # | 여기까지 진행 | 참고 | 저장 |
|---|---|---|---|
| | 설정만 끝난 상태 | 2장 | `cp1-ready` |
| 1 | `/aidlc …` → 플랜 `workshop` → Requirements Analysis 의 **질문 파일이 만들어지고 Answer mode 를 묻는 화면** | `prompts/demo1/02-aidlc-start.md` 1~3 | `cp1a-questions` |
| 2 | 질문에 답하고 `requirements.md` 승인 → Units Generation → Contract Design → Delivery Planning 승인 → **Several teams or people**, `unit-end` → platform(Walking Skeleton) 계획 승인·생성·검증 승인 | `02` 4, `03`, `04` | `cp1b-skeleton-approved` |
| 3 | worktree 2개 생성, A·B 가 claim, 각자 `/aidlc` 로 Unit 구축·승인. publish 질문에는 **Not now** | `05` 1~2 | `cp1c-units-built` |
| 4 | publish 2건 → main 에서 pin·gate·land 2건 → `aidlc unit claim dashboard` 통과 | `05` 3~6 | `cp1d-landed` |

```bash
node scripts/checkpoint.mjs save demo1-after cp1a-questions
# … 각 단계 뒤에 이름만 바꿔 실행
```

4번까지 한 뒤 dashboard Unit 도 끝까지 만들어 두면 리허설 결과를 After 로 쓸 수 있습니다 (6장).

`workshop` 플랜에는 Build and Test 뒤로 CI Pipeline 과 Operation 단계(배포, 관측, 사고 대응 등)가 남아 있습니다. 배포 환경이 필요한 단계이므로 이 데모에서는 돌리지 않습니다. Build and Test 승인까지 한 뒤 `/aidlc park` 로 멈춥니다.

### Demo 2 (`live/demo2-after`)

| # | 여기까지 진행 | 참고 | 저장 |
|---|---|---|---|
| | 설정 커밋·push 까지 끝난 상태 | 2장 | `cp2-ready` |
| 1 | dev-a: `/aidlc …` → 플랜 `express` → Reverse Engineering 완료, **승인 질문이 떠 있는 상태** | `prompts/demo2/02-aidlc-start.md` 1~3 | `cp2a-re-done` |
| 2 | RE 승인 → Requirements Analysis 답·승인 → park → 기록 커밋 → push | `02` 4, `03`, `04` | `cp2b-parked-pushed` |
| 3 | `git clone remote.git dev-b` → dev-b: `/aidlc` 재개 → Code Generation 계획 승인·생성 → Build and Test → `npm test` 통과 | `05` | `cp2c-built` |

## 5. 실측표 (돌리면서 채운다)

스톱워치로 "입력을 보낸 순간부터 다음 입력을 요구하는 화면까지"를 잽니다.

| 구간 | RUNBOOK 예산 | 실측 1회 | 실측 2회 |
|---|---|---|---|
| D1 `/aidlc …` → 플랜 질문 | 40초 | | |
| D1 플랜 선택 → Answer mode 질문 | 100초 | | |
| D1 답 붙여 넣기 → `requirements.md` 완성 | 60초 | | |
| D1 `aidlc unit publish` 1건 | 10초 | | |
| D1 `/aidlc` → pin 증거 요약 | 50초 | | |
| D1 머지 승인 → land 완료 | 40초 | | |
| D2 `/aidlc …` → 플랜 질문 | 40초 | | |
| D2 Reverse Engineering 전체 | 180초 | | |
| D2 RE 승인 → 요구사항 질문 | 40초 | | |
| D2 dev-b `/aidlc` → 재개 화면 | 50초 | | |
| D2 재개 → 코드 계획 표시 | 40초 | | |

예산보다 실측이 길게 나온 구간은 둘 중 하나로 처리합니다.

1. RUNBOOK 의 "넘침 규칙" 한도 시각을 실측에 맞춰 당기고 체크포인트로 넘어간다.
2. 그 구간을 처음부터 체크포인트로 시작한다 (예: 2-A 를 `cp2a-re-done` 에서 시작하고 RE 실행은 말로 설명).

## 6. (선택) After 를 리허설 결과로 바꾸기

```bash
git switch demo-test
node scripts/collect.mjs demo1-after       # live/demo1-after → demo1-greenfield/after
node scripts/collect.mjs demo2-after       # live/demo2-after/dev-b → demo2-brownfield/after
node scripts/demo.mjs up all && node scripts/demo.mjs accept all
git add -A && git commit -m "리허설 결과로 After 교체"
```

AI-DLC 가 만든 앱이 `npm start` + `PORT`(+ Demo 1 은 `RESERVATION_PORT`, `APPROVAL_PORT`)로 뜨지 않으면 `ports.json` 과 해당 폴더의 `package.json` 의 `start` 스크립트를 맞춥니다.

## 7. 당일 아침 5분 점검

```bash
node scripts/checkpoint.mjs list
node scripts/checkpoint.mjs goto demo1-after cp1-ready
node scripts/checkpoint.mjs goto demo2-after cp2-ready
node scripts/demo.mjs up all && node scripts/demo.mjs accept all
aidlc version && claude --version
```
