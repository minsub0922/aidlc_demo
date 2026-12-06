# RUNBOOK — 40분 데모 진행표

강의 Module 2 의 데모 두 개를 **40분 00초 안에** 끝내는 진행표입니다. 에이전트가 답을 만드는 시간도 이 안에 들어 있습니다.

- 대상 버전: AI-DLC Workflows **v2.11.5**, Claude Code. 화면 문구는 버전에 따라 조금 다를 수 있습니다.
- **이 진행표의 시간은 문서와 설계에서 뽑은 예산이고 실측이 아닙니다.** [REHEARSAL.md](REHEARSAL.md) 를 한 번 돌려 5장의 실측표를 채운 뒤 조정하세요.
- 원칙: 라이브로 돌리는 것은 **역질문(1-A), 영수증 발행·머지 게이트(1-B), 기존 코드 감지(2-A), 담당자 교체 재개(2-B)** 네 곳뿐입니다. 코드 생성·빌드는 체크포인트로 건너뜁니다.

## 0. 시간 예산

| 구간 | 시각 | 길이 | 그중 에이전트 대기 (예산) | 라이브 / 체크포인트 |
|---|---|---|---|---|
| **Demo 1 — Greenfield** | 00:00 – 20:00 | **20분** | 약 6분 30초 | |
| 1-0 Before | 00:00 – 03:00 | 3분 | 0 | 준비본 (4101) |
| 1-A Inception: 역질문 | 03:00 – 08:30 | 5분 30초 | 약 3분 20초 | **라이브** |
| 1-A Inception: Unit·DAG·계약·Skeleton | 08:30 – 12:00 | 3분 30초 | 0 | 체크포인트 `cp1b` |
| 1-B 팀 병렬 핸드오프 | 12:00 – 19:00 | 7분 | 약 3분 20초 | **라이브** (체크포인트 `cp1c` 에서 시작) |
| 1-B After 확인 + 여유 | 19:00 – 20:00 | 1분 | 0 | 준비본 (4102) |
| **Demo 2 — Brownfield** | 20:00 – 37:00 | **17분** | 약 6분 30초 | |
| 2-0 Before | 20:00 – 22:00 | 2분 | 0 | 준비본 (4201) |
| 2-A 자동 역공학 | 22:00 – 29:00 | 7분 | 약 4분 20초 | **라이브** → 넘치면 `cp2a` |
| 2-B 담당자 교체 | 29:00 – 36:00 | 7분 | 약 2분 10초 | **라이브** (`cp2b` 에서 시작) → `cp2c` |
| 2-B After 확인 | 36:00 – 37:00 | 1분 | 0 | 준비본 (4202) |
| **마무리 + 전체 여유** | 37:00 – 40:00 | **3분** | 0 | 허브 (4000) |

에이전트 대기 합계 예산 **약 13분**, 말하고 보여 주는 시간 **약 24분**, 여유 **3분**.

**넘침 규칙** — 각 라이브 구간에는 "여기까지 기다린다" 는 시각이 있습니다. 그 시각이 되면 설명을 끊지 말고 체크포인트로 넘어갑니다.

| 구간 | 기다리는 한도 | 넘으면 |
|---|---|---|
| 1-A 질문 파일이 만들어질 때까지 | 05:30 | `goto demo1-after cp1a-questions` |
| 1-B pin · land 한 건 | 건당 90초 | `goto demo1-after cp1d-landed` |
| 2-A Reverse Engineering | 27:00 | `goto demo2-after cp2a-re-done` |
| 2-B 재개 응답 | 31:30 | 준비해 둔 `/aidlc --status` 화면(체크포인트 `cp2c`)으로 |

## 1. 시작 전 점검 (강의 10분 전)

```bash
cd aidlc-demo && git switch demo-test

# 1) 준비본 4개와 허브
node scripts/demo.mjs up all
node scripts/demo.mjs hub            # 별도 터미널. http://localhost:4000
node scripts/demo.mjs accept all     # 4/14, 14/14, 7/12, 12/12 가 나와야 함

# 2) 체크포인트가 다 있는지
node scripts/checkpoint.mjs list     # demo1-after 5개, demo2-after 4개 (REHEARSAL.md 4장)

# 3) 라이브 시작 지점으로 되돌리기
node scripts/checkpoint.mjs goto demo1-after cp1-ready
node scripts/checkpoint.mjs goto demo2-after cp2-ready
```

화면 배치

| 창 | 폴더 | 미리 해 둘 것 |
|---|---|---|
| 브라우저 탭 1 | `localhost:4000` 허브 | |
| 브라우저 탭 2, 3 | `localhost:4101`, `localhost:4102` | |
| 터미널 T1 | `live/demo1-after` | `claude` 실행해 둠 (입력 대기) |
| 터미널 T2 | `live/demo2-after/dev-a` | `claude` 실행해 둠 |
| 터미널 T3 | `aidlc-demo` | 체크포인트 전환·테스트용 셸 |
| 편집기 | `prompts/` | 붙여 넣을 문장 |

---

## 2. Demo 1 — Greenfield: 사내 공용 장비 대여/반납 웹앱 (00:00 – 20:00)

### 1-0 Before (00:00 – 03:00) — 에이전트 실행 없음

| 시각 | 하는 일 | 화면 |
|---|---|---|
| 00:00 | 요청 3줄을 읽어 준다 | `prompts/demo1/01-before.md` |
| 00:30 | "이 3줄만 받은 에이전트가 만든 앱입니다" | 탭 2 (`4101`) |
| 00:45 | **초기화** → `김사원` 으로 맥북 예약 → `박사원` 으로 같은 맥북·같은 날짜 예약 → 통과된다 (승인 대기끼리는 겹침) | 탭 2 |
| 01:30 | 사용자를 `최팀장`(디자인팀)으로 바꿔 김사원 건 **승인** → 통과된다. 승인을 먼저 하면 박사원 예약이 409 로 막히므로 이 순서를 지킨다 | 탭 2 |
| 02:00 | 허브에서 Demo 1 Before **인수 테스트 실행** → 4 / 14 | 탭 1 |
| 02:30 | "코드가 틀린 게 아닙니다. 정해 준 적 없는 정책을 AI 가 정했습니다" | 실패 목록 |

### 1-A Inception — 역질문 (03:00 – 08:30) — 라이브

| 시각 | 입력 / 하는 일 | 기대 화면 | 대기 예산 |
|---|---|---|---|
| 03:00 | T1 에 `prompts/demo1/02-aidlc-start.md` 1번 명령 붙여 넣기 | 플랜 제안 질문 | 40초 |
| 03:50 | **Use a different plan** → `workshop` | 초기화 → Requirements Analysis 시작 | 20초 |
| 04:10 | (대기 중 설명) "빈 폴더라 Reverse Engineering 이 플랜에 없습니다" | | 60~80초 |
| 05:30 | Answer mode → **Guide me** | 첫 질문 묶음 | |
| 05:40 | 4문항을 화면에서 답한다 (`03-policy-answers.md` 표) | 승인 권한, 충돌, 연체, 한도 류 질문 | |
| 07:10 | "붙여 넣을 답" 블록 붙여 넣기 | 나머지 답 채움 → `requirements.md` 작성 | 60초 |
| 08:10 | 생성된 `requirements.md` 를 편집기로 연다 | 정책 12개가 문서로 | |
| 08:30 | 승인은 누르지 않고 다음 구간으로 | | |

T1 에 붙여 넣는 명령 원문:

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

### 1-A Inception — Unit · DAG · 계약 · Walking Skeleton (08:30 – 12:00) — 체크포인트

```bash
# T3
node scripts/checkpoint.mjs goto demo1-after cp1b-skeleton-approved
```

| 시각 | 보여 줄 파일 (`live/demo1-after/aidlc/spaces/default/intents/<…>/`) | 말할 것 |
|---|---|---|
| 08:45 | `inception/units-generation/unit-of-work.md` | Unit 4개: platform, reservation, approval-notify, dashboard |
| 09:30 | `inception/units-generation/unit-of-work-dependency.md` | DAG. reservation 과 approval-notify 는 동시에, dashboard 는 둘 다 끝나야 |
| 10:15 | `inception/contract-design/contract-summary.md` | 코드보다 계약이 먼저. 사건 기록 조회, 승인 결과 전달 |
| 11:00 | `aidlc-state.md` 의 Unit Progress, platform 의 체크포인트 검증 기록 | Walking Skeleton 이 검증 명령을 통과한 뒤에야 다른 Unit 이 열린다 |
| 11:40 | `/aidlc --status` 보드 (T1 새 세션) | claimable 2, blocked 1 |

### 1-B 팀 병렬 핸드오프 (12:00 – 19:00) — 라이브

```bash
# T3
node scripts/checkpoint.mjs goto demo1-after cp1c-units-built
```

터미널을 셋으로 나눕니다. 가운데 main, 왼쪽 개발자 A(`…/bolt-<id>_reservation`), 오른쪽 개발자 B(`…/bolt-<id>_approval-notify`).

| 시각 | 터미널 | 입력 | 기대 화면 | 대기 예산 |
|---|---|---|---|---|
| 12:20 | 가운데 | `aidlc unit status` | A, B 가 각자 Unit 을 가져가 완료한 상태 | 즉시 |
| 12:50 | 가운데 | `aidlc unit claim dashboard --team "개발자 C"` | **거절** — 선행 Unit 이 아직 main 에 없음 | 즉시 |
| 13:30 | 왼쪽 | `aidlc unit publish reservation --commit` | 후보 커밋 발행 | 10초 |
| 14:00 | 오른쪽 | `aidlc unit publish approval-notify --commit` | 후보 커밋 발행 | 10초 |
| 14:30 | 가운데 (claude) | `/aidlc` | "reservation is ready from 개발자 A: review and merge it?" | 20초 |
| 14:50 | 가운데 | **Review and merge reservation** | pin 증거 요약 + 머지 질문 | 30초 |
| 15:30 | 가운데 | `승인. 머지해줘.` | gate → land 완료 | 40초 |
| 16:20 | 가운데 | `/aidlc` → approval-notify 도 같은 순서 | land 완료 | 90초 |
| 18:00 | 가운데 | `aidlc unit claim dashboard --team "개발자 C"` | **통과** | 즉시 |
| 18:30 | 가운데 | `git log --oneline --graph -8` | 두 Unit 이 머지된 그래프 | 즉시 |

말할 것 (14:50 증거 요약 화면에서): "main 은 이 Unit 의 설계·생성 단계를 다시 돌리지 않습니다. 개발자 A 의 승인·리뷰 기록이 Unit 과 함께 들어왔고, pin 이 그 기록과 산출물 지문을 다시 확인했습니다."

라이브 구간은 여기서 끝납니다. `workshop` 플랜에는 이 뒤로 dashboard Unit 구축, Build and Test, CI Pipeline, Operation 단계가 남아 있지만 데모에서는 진행하지 않습니다. 세션은 그대로 닫습니다. 상태는 파일에 남습니다.

### 1-B After 확인 (19:00 – 20:00)

| 시각 | 하는 일 | 화면 |
|---|---|---|
| 19:00 | 허브에서 Demo 1 After 인수 테스트 → 14 / 14 | 탭 1 |
| 19:30 | 같은 조작을 After 화면에서: 다른 부서 팀장 승인 → `403`, 겹치는 예약 → `409` | 탭 3 (`4102`) |

---

## 3. Demo 2 — Brownfield: 주문/쿠폰 API 기능 추가 (20:00 – 37:00)

### 2-0 Before (20:00 – 22:00) — 에이전트 실행 없음

| 시각 | 하는 일 | 화면 |
|---|---|---|
| 20:00 | 요청 2줄을 읽어 준다 | `prompts/demo2/01-before.md` |
| 20:20 | T3: `cd demo2-brownfield/before && npm test` | 12건 중 5건 실패 |
| 21:00 | T3: `node scripts/demo.mjs diff demo2-before` | `engine.js`, `orderService.js` 가 통째로 바뀜 |
| 21:20 | 허브 Demo 2 Before 인수 테스트 → 7 / 12 | R1, R4, R5 (기존 동작) 실패 |
| 21:40 | "새 기능은 됩니다. 요청하지 않은 할인 순서와 트랜잭션이 바뀌었습니다" | |

### 2-A 자동 역공학 (22:00 – 29:00) — 라이브

| 시각 | 입력 / 하는 일 | 기대 화면 | 대기 예산 |
|---|---|---|---|
| 22:00 | T2 에 `prompts/demo2/02-aidlc-start.md` 1번 명령 | 플랜 제안 | 40초 |
| 22:50 | **Use a different plan** → `express` | 플랜 문장에 Reverse Engineering 포함 | 20초 |
| 23:10 | "명령은 Demo 1 과 같습니다. 폴더에 코드가 있어서 플랜이 달라졌습니다" | Reverse Engineering 실행 중 | 2~3분 |
| 23:10 – 26:00 | (대기 중) 슬라이드: 역공학 산출물 9종 | | |
| 26:00 | 승인 질문이 오면 `codekb/` 의 `architecture.md` 를 연다 | 할인 순서, 절사, 상한, 주문 트랜잭션 | |
| 27:00 | **Approve** | Requirements Analysis 질문 생성 | 40초 |
| 27:40 | 질문 2~3개를 읽어 준다 | "기존 50% 상한과 등급별 한도는 어떻게 맞물리나" 류 | |
| 28:20 | "붙여 넣을 답" 블록 붙여 넣기 → 생성 시작만 보고 넘어감 | | |

27:00 에 Reverse Engineering 이 끝나지 않았으면:

```bash
node scripts/checkpoint.mjs goto demo2-after cp2a-re-done     # T2 는 새 세션으로 /aidlc
```

T2 에 붙여 넣는 명령 원문:

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

### 2-B 담당자 교체 핸드오프 (29:00 – 36:00)

```bash
# T3
node scripts/checkpoint.mjs goto demo2-after cp2b-parked-pushed
```

| 시각 | 터미널 | 입력 | 기대 화면 | 대기 예산 |
|---|---|---|---|---|
| 29:15 | T3 | `cd ../live/demo2-after/dev-a && git log --stat -1` | A 가 올린 것: `aidlc-state.md`, `audit/`, `requirements.md`, `codekb/` | 즉시 |
| 30:00 | T3 | `cd .. && git clone remote.git dev-b && cd dev-b && claude` | 새 폴더, 새 세션 | 10초 |
| 30:30 | dev-b | `/aidlc` | 진행 중 작업 선택 → 멈춘 지점부터 재개 | 40~60초 |
| 31:30 | dev-b | `/aidlc --status` | RE·Requirements 완료, 다음 Code Generation | 15초 |
| 32:00 | T3 (dev-b) | `aidlc engine audit history --stage requirements-analysis` | A 가 한 답이 그대로 | 즉시 |
| 32:40 | dev-b | 코드 계획이 나오면 **파일 목록만** 읽어 준다 | 새 파일 2개 + 기존 파일 몇 줄 | 40초 |
| 33:30 | T3 | `node scripts/checkpoint.mjs goto demo2-after cp2c-built` | 구축·테스트가 끝난 상태 | 5초 |
| 33:45 | T3 (dev-b) | `npm test` | 전부 통과 | 5초 |
| 34:15 | T3 (dev-b) | `git diff --stat origin/main -- src test` | 영향 범위 | 즉시 |
| 35:00 | T3 | `node scripts/demo.mjs up demo2-after --live && node scripts/demo.mjs accept demo2-after --live` | 12 / 12 | 5초 |

말할 것 (31:30): "개발자 B 는 A 와 한마디도 하지 않았습니다. 채팅 기록도 없습니다. 상태 파일과 감사 기록, 질의응답 파일이 git 으로 넘어왔을 뿐입니다."

### 2-B After 확인 (36:00 – 37:00)

허브에서 Demo 2 Before / After 를 나란히 → 7 / 12 대 12 / 12. R1·R4·R5 줄을 짚는다.

---

## 4. 마무리 (37:00 – 40:00)

허브 한 화면에 네 칸을 띄워 놓고 정리합니다.

| | Before | After |
|---|---|---|
| Demo 1 | 4 / 14 — 정책을 AI 가 정함 | 14 / 14 — 코딩 전에 정책 12개 확정 |
| Demo 2 | 7 / 12 — 기존 규칙을 깨뜨림 | 12 / 12 — 영향 범위만 수정 |

남은 시간은 질문 또는 넘친 구간 흡수에 씁니다.

```bash
node scripts/demo.mjs down all && node scripts/demo.mjs down all --live
```

## 5. 문제가 생겼을 때

| 증상 | 대처 |
|---|---|
| `/aidlc` 가 명령으로 인식되지 않음 | 그 폴더에서 `aidlc doctor`. 설정 직후라면 Claude Code 를 끄고 다시 연다 |
| 플랜 질문 없이 엉뚱한 플랜으로 시작 | `/aidlc --scope workshop` (Demo 1) / `/aidlc --scope express` (Demo 2) |
| 설정이 안 먹음 | `/aidlc --status` 로 확인 후 `prompts/demo1/02-aidlc-start.md` 3번의 나눠 입력 순서 |
| 승인 게이트에서 넘어가지 않음 | 사람의 실제 입력이 있어야 승인된다. 답을 직접 입력 |
| 체크포인트 전환 뒤 세션이 이상함 | 세션을 닫고 그 폴더에서 `claude` 를 새로 연다 |
| 포트가 이미 사용 중 | `node scripts/demo.mjs status` → `down all` → `up all` |
| 네트워크가 끊김 | 라이브 구간을 전부 체크포인트로 대체. 준비본과 허브는 오프라인에서도 동작 |
