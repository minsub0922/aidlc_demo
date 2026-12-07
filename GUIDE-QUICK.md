# GUIDE-QUICK — 명령과 프롬프트만

[GUIDE.md](GUIDE.md) 에서 설명을 빼고 **입력할 것만** 순서대로 모았습니다. 설명이 필요하면 각 절 제목 옆의 GUIDE 절 번호를 보세요.

- `bash` = 터미널 · `text` = Claude Code 입력창 · `▶` = 화면에서 고르는 것 · `⏸` = 기다리는 지점
- 새 터미널을 열 때마다 맨 처음 `export DEMO="$HOME/aidlc-lecture"` 를 입력합니다.

---

## 1. 설치 확인 (GUIDE 1)

```bash
node -v && git --version && claude --version
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.sh | sh
aidlc version
```

## 2. 폴더 만들기, 레포 받기 (GUIDE 2)

```bash
export DEMO="$HOME/aidlc-lecture"
mkdir -p "$DEMO" && cd "$DEMO"
git clone https://github.com/minsub0922/aidlc_demo.git aidlc-demo
cd aidlc-demo
```

---

## 3. 준비된 결과 보기 — `demo-test` 브랜치가 있을 때 (GUIDE 3)

**터미널 1**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/demo.mjs up all
```

**터미널 2**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/aidlc-demo"
node scripts/demo.mjs hub
```

브라우저 http://localhost:4000 → ▶ **사전 준비본** → ▶ **전체 인수 테스트 실행**

**터미널 1**

```bash
node scripts/demo.mjs accept all
```

**브라우저 http://localhost:4101 (Before)**

1. ▶ **초기화**
2. 사용자 ▶ **김사원** → `맥북 프로 16` ▶ **예약**
3. 사용자 ▶ **박사원** → `맥북 프로 16` ▶ **예약** (통과)
4. 사용자 ▶ **최팀장** → 김사원 건 ▶ **승인** (통과)

**브라우저 http://localhost:4102 (After)**

1. ▶ **초기화**
2. 사용자 ▶ **김사원** → `맥북 프로 16` ▶ **예약**
3. 사용자 ▶ **박사원** → `맥북 프로 16` ▶ **예약** (409)
4. 사용자 ▶ **최팀장** → 김사원 건 ▶ **승인** (403)
5. 사용자 ▶ **이팀장** → 김사원 건 ▶ **승인** (통과)

**터미널 1**

```bash
cd "$DEMO/aidlc-demo/demo2-brownfield/base"   && npm test 2>&1 | tail -8
cd "$DEMO/aidlc-demo/demo2-brownfield/before" && npm test 2>&1 | tail -8
cd "$DEMO/aidlc-demo/demo2-brownfield/after"  && npm test 2>&1 | tail -8
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs diff demo2-before
node scripts/demo.mjs diff demo2-after
```

**끄기** — 터미널 2 `Ctrl+C`, 터미널 1:

```bash
node scripts/demo.mjs down all
```

---

## 4. 라이브 작업 폴더 만들기 (GUIDE 4)

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/aidlc-demo"
node scripts/stage.mjs prepare all
```

```bash
cd "$DEMO/live/demo1-after"
aidlc config --harness claude --yes && aidlc doctor
git add -A && git commit -m "AI-DLC 설정"
```

```bash
cd "$DEMO/live/demo2-after/dev-a"
aidlc config --harness claude --yes && aidlc doctor
git add -A && git commit -m "AI-DLC 설정" && git push
```

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo1-after cp1-ready
node scripts/checkpoint.mjs save demo2-after cp2-ready
```

---

## 5. Demo 1 Before 직접 돌리기 — 선택 (GUIDE 5)

```bash
cd "$DEMO/live/demo1-before" && claude
```

▶ **Yes, I trust this folder**

```text
사내 공용 장비 대여/반납 웹앱을 만들어줘.
팀장 승인, 연체 알림, 부서별 대시보드가 필요해.
기술 조건은 CONTRACT.md 를 그대로 따르고, 묻지 말고 끝까지 만들어서 바로 실행할 수 있게 해줘.
```

⏸ 구현이 끝나면

```text
/exit
```

```bash
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo1-before --live
node scripts/demo.mjs accept demo1-before --live
```

---

## 6. Demo 1 After — AI-DLC (GUIDE 6)

### 6-1. 시작

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo1-after" && claude
```

▶ **Yes, I trust this folder**

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

▶ **Use a different plan**

```text
workshop
```

```text
/aidlc --status
```

### 6-2. 체크포인트 `cp1a-questions`

⏸ Answer mode 를 묻는 화면에서 멈춤

```text
/exit
```

```bash
cd "$DEMO/aidlc-demo" && node scripts/checkpoint.mjs save demo1-after cp1a-questions
cd "$DEMO/live/demo1-after" && claude
```

```text
/aidlc
```

### 6-3. 역질문 답하기

▶ **Guide me** → 첫 묶음은 화면에서 직접 고름 → 나머지:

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

⏸ `requirements.md` 생성 → ▶ **Approve**

### 6-4. Units Generation

```text
Unit 은 4개로 나눠줘.
1) platform — 공통 뼈대(HTTP 서버 틀, 시계, 조직·장비 기준 데이터, 오류 형식). Walking Skeleton 으로 가장 먼저 만든다.
2) reservation — 예약·수령·반납, 충돌·기간·한도·연체 판정 (P3~P7, P12, P13). platform 에 의존.
3) approval-notify — 승인 권한, 승인 대기 만료, 알림 (P1, P2, P8~P10). platform 에 의존.
4) dashboard — 화면, 공개 API 게이트웨이, 부서별 집계 (P11). reservation 과 approval-notify 에 의존.
reservation 과 approval-notify 는 서로 직접 의존하지 않고 동시에 만들 수 있어야 한다.
```

▶ **Approve**

### 6-5. Contract Design

```text
Unit 사이의 계약은 이렇게 잡아줘.
- reservation 은 사건 기록을 제공한다: GET /events?after=<seq> (ReservationRequested, ReservationOverdue 등)
- approval-notify 는 그 사건을 읽어 승인 요청과 알림을 만들고, 승인 결과만 reservation 에 돌려준다: POST /reservations/:id/decision
- dashboard 는 두 Unit 의 조회 API 만 호출한다. 예약·승인 규칙을 갖지 않는다.
- 외부 API 모양은 CONTRACT.md 그대로.
```

▶ **Approve**

### 6-6. Delivery Planning · 팀 모드 · Walking Skeleton

"Use this command to verify each completed Unit?" ▶ **Approve**

"Who builds them?" ▶ **Several teams or people**

```text
Unit 마다 끝에서 한 번만 승인할게. (unit-end)
```

platform 코드 계획 ▶ **Approve** → ⏸ 생성·검증 → ▶ **Approve**

```text
/aidlc --status
```

```text
/exit
```

### 6-7. 체크포인트 `cp1b-skeleton-approved`

```bash
cd "$DEMO/aidlc-demo" && node scripts/checkpoint.mjs save demo1-after cp1b-skeleton-approved
```

### 6-8. worktree 와 claim

**가운데 터미널 (main)**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo1-after"
aidlc engine worktree create --slug reservation --base main
aidlc engine worktree create --slug approval-notify --base main
```

**왼쪽 터미널 (개발자 A)**

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit claim reservation --team "개발자 A"
claude
```

**오른쪽 터미널 (개발자 B)**

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit claim approval-notify --team "개발자 B"
claude
```

### 6-9. 각자 Unit 만들기 (왼쪽·오른쪽 둘 다)

```text
/aidlc
```

코드 계획 ▶ **Approve** → ⏸ 생성 → Unit 완료 ▶ **Approve** → "Commit and publish?" ▶ **Not now**

```text
/exit
```

### 6-10. 체크포인트 `cp1c-units-built`

```bash
cd "$DEMO/aidlc-demo" && node scripts/checkpoint.mjs save demo1-after cp1c-units-built
```

### 6-11. 선행 Unit 없이 claim → 거절 (가운데)

```bash
cd "$DEMO/live/demo1-after"
aidlc unit claim dashboard --team "개발자 C"
aidlc unit status
```

### 6-12. publish

**왼쪽**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit publish reservation --commit
```

**오른쪽**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit publish approval-notify --commit
```

### 6-13. pin → gate → land (가운데)

```bash
cd "$DEMO/live/demo1-after" && claude
```

```text
/aidlc
```

▶ **Review and merge reservation** → ⏸ 증거 요약

```text
승인. 머지해줘.
```

```text
/aidlc
```

▶ **Review and merge approval-notify** → ⏸ 증거 요약

```text
승인. 머지해줘.
```

```text
/exit
```

직접 명령으로 할 때 (위 대신):

```bash
cd "$DEMO/live/demo1-after"
aidlc unit pin reservation
aidlc unit gate reservation --decision approve --request-file aidlc/.aidlc-engine/request-text/gate-reservation.txt
aidlc unit land reservation --target main
aidlc unit pin approval-notify
aidlc unit gate approval-notify --decision approve --request-file aidlc/.aidlc-engine/request-text/gate-approval-notify.txt
aidlc unit land approval-notify --target main
```

### 6-14. claim 통과 확인 · 체크포인트 `cp1d-landed`

```bash
cd "$DEMO/live/demo1-after"
aidlc unit claim dashboard --team "개발자 C"
aidlc unit status
git log --oneline --graph -8
cd "$DEMO/aidlc-demo" && node scripts/checkpoint.mjs save demo1-after cp1d-landed
```

### 6-15. dashboard 까지 끝내기 — 선택

```bash
cd "$DEMO/live/demo1-after" && claude
```

```text
/aidlc
```

코드 계획 ▶ **Approve** → ⏸ 생성 → ▶ **Approve** → Build and Test ▶ **Approve**

```text
/aidlc park
```

---

## 7. Demo 2 Before 직접 돌리기 — 선택 (GUIDE 7)

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo2-before"
npm test 2>&1 | tail -5
claude
```

▶ **Yes, I trust this folder**

```text
이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
기술 조건은 CONTRACT.md 를 따르고, 묻지 말고 바로 수정해줘.
```

⏸ 수정이 끝나면

```text
/exit
```

```bash
npm test 2>&1 | tail -8
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo2-before --live
node scripts/demo.mjs accept demo2-before --live
```

---

## 8. Demo 2 After — AI-DLC + 담당자 교체 (GUIDE 8)

### 8-1. 개발자 A 시작

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo2-after/dev-a" && claude
```

▶ **Yes, I trust this folder**

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

▶ **Use a different plan**

```text
express
```

⏸ Reverse Engineering 완료 → 승인 질문에서 멈춤 (아직 승인하지 않음)

```bash
ls "$DEMO"/live/demo2-after/dev-a/aidlc/spaces/default/codekb/*/
```

```text
/exit
```

### 8-2. 체크포인트 `cp2a-re-done`

```bash
cd "$DEMO/aidlc-demo" && node scripts/checkpoint.mjs save demo2-after cp2a-re-done
cd "$DEMO/live/demo2-after/dev-a" && claude
```

```text
/aidlc
```

▶ **Approve**

### 8-3. 요구사항 답하기

▶ **Guide me**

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

⏸ `requirements.md` 생성

```text
승인. 오늘은 여기까지 하고 멈춰줘.
```

### 8-4. 멈추고 기록 올리기

멈추지 않았다면:

```text
/aidlc park
```

```text
/aidlc unit commit-record
```

```text
/exit
```

```bash
cd "$DEMO/live/demo2-after/dev-a"
git push
git show --stat HEAD | head -30
```

`commit-record` 가 안 될 때 (위 `git push` 대신):

```bash
git add aidlc && git commit -m "AI-DLC 기록: 역공학·요구사항 승인까지" && git push
```

### 8-5. 체크포인트 `cp2b-parked-pushed`

```bash
cd "$DEMO/aidlc-demo" && node scripts/checkpoint.mjs save demo2-after cp2b-parked-pushed
```

### 8-6. 개발자 B 받아서 이어 가기

```bash
cd "$DEMO/live/demo2-after"
git clone remote.git dev-b
cd dev-b && claude
```

▶ **Yes, I trust this folder**

```text
/aidlc
```

▶ A 의 작업 선택. 목록이 안 나오면:

```text
/aidlc intent
```

```text
/aidlc --resume
```

```text
/aidlc --status
```

**다른 터미널**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo2-after/dev-b"
aidlc engine audit history --stage requirements-analysis
```

### 8-7. 구축과 테스트

코드 계획 ▶ **Approve** → ⏸ 생성 → Build and Test ▶ **Approve**

```text
/exit
```

```bash
cd "$DEMO/live/demo2-after/dev-b"
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo2-after --live
node scripts/demo.mjs accept demo2-after --live
node scripts/demo.mjs down demo2-after --live
```

### 8-8. 체크포인트 `cp2c-built`

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs save demo2-after cp2c-built
node scripts/checkpoint.mjs list
```

---

## 9. 리허설 결과를 레포로 가져오기 — 선택 (GUIDE 9)

```bash
cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/collect.mjs demo1-before
node scripts/collect.mjs demo1-after
node scripts/collect.mjs demo2-before
node scripts/collect.mjs demo2-after
node scripts/demo.mjs up all && node scripts/demo.mjs accept all
git add -A && git commit -m "리허설 결과로 준비본 교체"
```

---

## 10. 강의 당일 (GUIDE 10)

### 10-1. 10분 전

**T3 (데모 레포)**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/checkpoint.mjs list
node scripts/checkpoint.mjs goto demo1-after cp1-ready
node scripts/checkpoint.mjs goto demo2-after cp2-ready
node scripts/demo.mjs up all
node scripts/demo.mjs accept all
```

**T4 (허브)**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/aidlc-demo" && node scripts/demo.mjs hub
```

**T1**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo1-after" && claude
```

**T2**

```bash
export DEMO="$HOME/aidlc-lecture"; cd "$DEMO/live/demo2-after/dev-a" && claude
```

브라우저: http://localhost:4000 · http://localhost:4101 · http://localhost:4102

### 10-2. Demo 1 Before (00:00)

http://localhost:4101 → 3장의 Before 조작 1~4 → 허브에서 Demo 1 Before ▶ **인수 테스트 실행**

### 10-3. Demo 1 역질문 (03:00) — T1

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

▶ **Use a different plan**

```text
workshop
```

▶ **Guide me** → 첫 묶음 직접 → 6-3 의 답 붙여 넣기 → `requirements.md` 열기 (승인하지 않음)

05:30 까지 질문이 안 나오면 — T1 `/exit` 후 T3:

```bash
node scripts/checkpoint.mjs goto demo1-after cp1a-questions
```

### 10-4. Demo 1 Unit · 계약 · Skeleton (08:30) — T1 `/exit` 후 T3

```bash
node scripts/checkpoint.mjs goto demo1-after cp1b-skeleton-approved
ls "$DEMO"/live/demo1-after/aidlc/spaces/default/intents/*/inception/units-generation/
ls "$DEMO"/live/demo1-after/aidlc/spaces/default/intents/*/inception/contract-design/
```

**T1**

```bash
cd "$DEMO/live/demo1-after" && claude
```

```text
/aidlc --status
```

```text
/exit
```

### 10-5. Demo 1 팀 핸드오프 (12:00) — T3

```bash
node scripts/checkpoint.mjs goto demo1-after cp1c-units-built
```

→ 6-11 → 6-12 → 6-13 → 6-14 (체크포인트 저장 줄 제외)

pin·land 한 건이 90초를 넘기면:

```bash
node scripts/checkpoint.mjs goto demo1-after cp1d-landed
cd "$DEMO/live/demo1-after" && aidlc unit status && git log --oneline --graph -8
cd "$DEMO/aidlc-demo"
```

### 10-6. Demo 1 After (19:00)

허브에서 Demo 1 After ▶ **인수 테스트 실행** → http://localhost:4102 → 3장의 After 조작 1~4

### 10-7. Demo 2 Before (20:00) — T3

```bash
cd "$DEMO/aidlc-demo/demo2-brownfield/before" && npm test 2>&1 | tail -8
cd "$DEMO/aidlc-demo" && node scripts/demo.mjs diff demo2-before
```

허브에서 Demo 2 Before ▶ **인수 테스트 실행**

### 10-8. Demo 2 역공학 (22:00) — T2

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

▶ **Use a different plan**

```text
express
```

⏸ RE 완료 → `codekb/*/architecture.md` 열기 → ▶ **Approve** → 8-3 의 답 붙여 넣기

27:00 까지 RE 가 안 끝나면 — T2 `/exit` 후 T3:

```bash
node scripts/checkpoint.mjs goto demo2-after cp2a-re-done
```

### 10-9. Demo 2 담당자 교체 (29:00) — T2 `/exit` 후 T3

```bash
node scripts/checkpoint.mjs goto demo2-after cp2b-parked-pushed
cd "$DEMO/live/demo2-after/dev-a" && git log --stat -1
cd "$DEMO/live/demo2-after" && git clone remote.git dev-b && cd dev-b && claude
```

```text
/aidlc
```

▶ A 의 작업 선택

```text
/aidlc --status
```

**T2**

```bash
cd "$DEMO/live/demo2-after/dev-b" && aidlc engine audit history --stage requirements-analysis
```

⏸ 코드 계획의 파일 목록 확인 → dev-b 에서:

```text
/exit
```

```bash
cd "$DEMO/aidlc-demo"
node scripts/checkpoint.mjs goto demo2-after cp2c-built
cd "$DEMO/live/demo2-after/dev-b"
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs up demo2-after --live && node scripts/demo.mjs accept demo2-after --live
```

### 10-10. Demo 2 After · 마무리 (36:00)

허브에서 Demo 2 Before / After ▶ **인수 테스트 실행** → 네 칸 비교

---

## 11. 정리 (GUIDE 11)

```bash
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs down all
node scripts/demo.mjs down all --live
node scripts/checkpoint.mjs goto demo1-after cp1-ready
node scripts/checkpoint.mjs goto demo2-after cp2-ready
git switch main
```

처음부터 다시:

```bash
rm -rf "$DEMO/live" && node scripts/stage.mjs prepare all
```
