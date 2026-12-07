# AI-DLC 실전 강의 — 데모 키트

강의 Module 2 의 두 데모(Greenfield, Brownfield)를 **Before / After 로 나눠** 돌려 볼 수 있게 만든 레포입니다.

| 문서 | 언제 보나 |
|---|---|
| [GUIDE.md](GUIDE.md) | 처음 볼 때. `main` 에서 브랜치를 만들고 4분할 터미널로 Demo 1·2 Before/After 를 동시에 돌리는 단계별 안내 |
| [GUIDE-QUICK.md](GUIDE-QUICK.md) | GUIDE 에서 설명을 뺀 버전. 입력할 명령·프롬프트만 순서대로 |
| [notebooks/](notebooks/README.md) | Demo 1·2 의 Before / After 를 Jupyter 노트북으로 셀 하나씩 실행하며 보기 (Codex CLI) |
| [RUNBOOK.md](RUNBOOK.md) | 강의 당일. 40분 타임라인과 입력할 프롬프트·명령 전문 |
| [REHEARSAL.md](REHEARSAL.md) | 강의 전. 한 번 끝까지 돌려 체크포인트를 떠 두는 절차 |
| [prompts/](prompts/) | 붙여 넣을 프롬프트와 정책 답안 원문 |

## 브랜치

| 브랜치 | 내용 |
|---|---|
| `main` | 기본 코드. 레거시 `coupon-api`(`demo2-brownfield/base`), 공통 기술 조건, 인수 테스트, 프롬프트, 스크립트. `before/` `after/` 는 비어 있음 |
| `demo-test` | `main` + 각 데모의 `before/` `after/` 실행 결과. 포트를 나눠 동시에 띄워 비교 |

```bash
git switch demo-test        # 결과 비교
git switch main             # 처음 상태
```

## 폴더와 포트

| 대상 | 폴더 (`demo-test`) | 포트 | 라이브 실행본 포트 |
|---|---|---|---|
| 비교 허브 | `scripts/hub` | **4000** | |
| Demo 1 Before | `demo1-greenfield/before` | **4101** | 4301 |
| Demo 1 After | `demo1-greenfield/after` | **4102** (내부 4111, 4112) | 4302 (내부 4311, 4312) |
| Demo 2 Before | `demo2-brownfield/before` | **4201** | 4401 |
| Demo 2 After | `demo2-brownfield/after` | **4202** | 4402 |

포트 표의 원본은 `ports.json` 입니다.

## 빠른 시작 (Node.js 20 이상, 설치할 패키지 없음)

```bash
git switch demo-test
node scripts/demo.mjs up all        # 4개 대상 기동
node scripts/demo.mjs hub           # http://localhost:4000 — 비교 화면
node scripts/demo.mjs accept all    # 같은 인수 테스트를 4곳에 실행
node scripts/demo.mjs down all
```

`demo-test` 에 들어 있는 결과로 돌리면 이렇게 나옵니다.

| 대상 | 인수 테스트 | 덧붙임 |
|---|---|---|
| Demo 1 Before | 4 / 14 | 통과 못 한 10건은 전부 "정해 준 적 없는 정책" |
| Demo 1 After | 14 / 14 | |
| Demo 2 Before | 7 / 12 | 기존 회귀 3건 실패, `npm test` 12건 중 5건 실패 |
| Demo 2 After | 12 / 12 | `npm test` 22건 통과 (기존 12 + 신규 10) |

## `demo-test` 에 들어 있는 결과의 출처

- `before/` `after/` 의 코드는 **Claude 가 직접 작성한 참고 구현**입니다. 일반 에이전트·AI-DLC 엔진을 실제로 돌려 얻은 산출물이 아닙니다.
- Before 는 `prompts/*/01-before.md` 프롬프트만 받았을 때 흔히 나오는 결과(정책을 임의로 정함, 기존 규칙을 리팩터링하다 깨뜨림)를 재현했습니다.
- After 는 `prompts/*/03-policy-answers.md` 의 정책을 그대로 구현했습니다.
- 리허설에서 실제로 돌린 결과로 바꾸려면 `node scripts/collect.mjs <대상>` 을 쓰면 됩니다. ([REHEARSAL.md](REHEARSAL.md) 5장)

## 스크립트

| 명령 | 하는 일 |
|---|---|
| `node scripts/demo.mjs up\|down\|status\|accept\|hub\|diff` | 기동·종료·상태·인수 테스트·허브·base 대비 변경 |
| `node scripts/stage.mjs prepare all` | 라이브 실행용 작업 폴더를 `../live/` 에 만든다 |
| `node scripts/checkpoint.mjs save\|goto\|list` | 작업 폴더 스냅샷 저장·복원 (`../checkpoints/`) |
| `node scripts/collect.mjs <대상>` | 라이브 결과를 `before/` `after/` 로 가져온다 |
| `bash scripts/panes.sh` | 4분할 tmux 세션: ① Demo1 Before ② Demo1 After ③ Demo2 Before ④ Demo2 After |

`--live` 를 붙이면 레포 안의 준비본 대신 `../live/` 의 실행 결과를 대상으로 합니다. (`up demo1-after --live`)
