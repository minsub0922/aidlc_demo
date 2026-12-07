# GUIDE-QUICK — 명령과 프롬프트만

[GUIDE.md](GUIDE.md) 에서 설명을 빼고 **입력할 것만** 순서대로 모았습니다. 절 번호는 GUIDE 와 같습니다.

- `bash` = 터미널 · `text` = Claude Code 입력창 · `▶` = 화면에서 고르는 것 · `⏸` = 기다리는 지점
- **①②③④** = 4분할 칸 (`bash scripts/panes.sh` 로 연다)

```text
┌──────────────────────────┬──────────────────────────┐
│ ① Demo1 Before           │ ③ Demo2 Before           │
│   live/demo1-before      │   live/demo2-before      │
├──────────────────────────┼──────────────────────────┤
│ ② Demo1 After (main)     │ ④ Demo2 After (dev-a)    │
│   live/demo1-after       │   live/demo2-after/dev-a │
└──────────────────────────┴──────────────────────────┘
```

- `$DEMO` = 레포의 부모 폴더. 4칸에는 자동으로 들어가고, 그 밖의 터미널에서는 먼저 `export DEMO="$HOME/aidlc-lecture"` (레포가 `/Volumes/T7/lecture/aidlc/aidlc-demo` 이면 `export DEMO=/Volumes/T7/lecture/aidlc`)
- 체크포인트 `save`·`goto` 전에는 그 폴더의 Claude Code 를 `/exit`

---

## 1. 준비물 (처음 한 번)

```bash
node -v && git --version && claude --version
brew install tmux
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.sh | sh
aidlc version
```

## 2. 폴더 만들기, 레포 받기 (처음 한 번)

```bash
export DEMO="$HOME/aidlc-lecture"
mkdir -p "$DEMO" && cd "$DEMO"
git clone https://github.com/minsub0922/aidlc_demo.git aidlc-demo
cd aidlc-demo
```

## 3. 라이브 폴더와 출발점 체크포인트 (처음 한 번)

```bash
cd "$DEMO/aidlc-demo"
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
node scripts/checkpoint.mjs save demo1-before cp1-before-ready
node scripts/checkpoint.mjs save demo1-after  cp1-ready
node scripts/checkpoint.mjs save demo2-before cp2-before-ready
node scripts/checkpoint.mjs save demo2-after  cp2-ready
```

---

## 4. 시작 루틴 (리허설·강의 때마다)

```bash
export DEMO="$HOME/aidlc-lecture"
cd "$DEMO/aidlc-demo"
git switch main && git pull
git switch -c demo/$(date +%Y%m%d-%H%M)
```

```bash
node scripts/demo.mjs down all --live
node scripts/checkpoint.mjs goto demo1-before cp1-before-ready
node scripts/checkpoint.mjs goto demo1-after  cp1-ready
node scripts/checkpoint.mjs goto demo2-before cp2-before-ready
node scripts/checkpoint.mjs goto demo2-after  cp2-ready
```

```bash
mkdir -p .run && nohup node scripts/demo.mjs hub > .run/hub.log 2>&1 &
```

브라우저 http://localhost:4000 → ▶ **라이브 실행본**

```bash
bash scripts/panes.sh
```

---

## 5. 리허설 — 4칸 동시 진행 + 체크포인트

### 5-1. ① ③ Before 시작

**①**

```bash
claude
```

▶ **Yes, I trust this folder**

```text
사내 공용 장비 대여/반납 웹앱을 만들어줘.
팀장 승인, 연체 알림, 부서별 대시보드가 필요해.
기술 조건은 CONTRACT.md 를 그대로 따르고, 묻지 말고 끝까지 만들어서 바로 실행할 수 있게 해줘.
```

**③**

```bash
npm test 2>&1 | tail -5
claude
```

▶ **Yes, I trust this folder**

```text
이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
기술 조건은 CONTRACT.md 를 따르고, 묻지 말고 바로 수정해줘.
```

### 5-2. ② ④ After 시작

**②**

```bash
claude
```

▶ **Yes, I trust this folder**

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

▶ **Use a different plan**

```text
workshop
```

**④**

```bash
claude
```

▶ **Yes, I trust this folder**

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

▶ **Use a different plan**

```text
express
```

플랜이 잘못 잡혔으면: `/aidlc --scope workshop` (②) · `/aidlc --scope express` (④)

### 5-3. ② `cp1a-questions`

⏸ Answer mode 질문에서 멈춤

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo1-after cp1a-questions
claude
```

```text
/aidlc
```

### 5-4. ② 역질문 답하기

▶ **Guide me** → 첫 묶음은 화면에서 직접 → 나머지:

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

⏸ `requirements.md` → ▶ **Approve**

### 5-5. ① ③ Before 끝나면

**①**

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo1-before cp1-before-built
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo1-before --live
node "$DEMO/aidlc-demo/scripts/demo.mjs" accept demo1-before --live
```

**③**

```text
/exit
```

```bash
npm test 2>&1 | tail -8
git diff --no-index --stat "$DEMO/aidlc-demo/demo2-brownfield/base/src" "$DEMO/live/demo2-before/src"
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo2-before cp2-before-built
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo2-before --live
node "$DEMO/aidlc-demo/scripts/demo.mjs" accept demo2-before --live
```

기동 실패면 그 칸에서 `claude` →

```text
CONTRACT.md 대로 npm start 한 번으로 뜨고 포트는 PORT 환경변수를 쓰게 고쳐줘.
```

### 5-6. ② Units · Contract · Delivery

```text
Unit 은 4개로 나눠줘.
1) platform — 공통 뼈대(HTTP 서버 틀, 시계, 조직·장비 기준 데이터, 오류 형식). Walking Skeleton 으로 가장 먼저 만든다.
2) reservation — 예약·수령·반납, 충돌·기간·한도·연체 판정 (P3~P7, P12, P13). platform 에 의존.
3) approval-notify — 승인 권한, 승인 대기 만료, 알림 (P1, P2, P8~P10). platform 에 의존.
4) dashboard — 화면, 공개 API 게이트웨이, 부서별 집계 (P11). reservation 과 approval-notify 에 의존.
reservation 과 approval-notify 는 서로 직접 의존하지 않고 동시에 만들 수 있어야 한다.
```

▶ **Approve**

```text
Unit 사이의 계약은 이렇게 잡아줘.
- reservation 은 사건 기록을 제공한다: GET /events?after=<seq> (ReservationRequested, ReservationOverdue 등)
- approval-notify 는 그 사건을 읽어 승인 요청과 알림을 만들고, 승인 결과만 reservation 에 돌려준다: POST /reservations/:id/decision
- dashboard 는 두 Unit 의 조회 API 만 호출한다. 예약·승인 규칙을 갖지 않는다.
- 외부 API 모양은 CONTRACT.md 그대로.
- 실행: 루트 package.json 의 npm start 하나로 Unit 들을 함께 띄운다. 공개 포트는 PORT, reservation 은 RESERVATION_PORT, approval-notify 는 APPROVAL_PORT 환경변수.
```

▶ **Approve** → "Use this command to verify each completed Unit?" ▶ **Approve**

### 5-7. ② 팀 모드 · Walking Skeleton · `cp1b-skeleton-approved`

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

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo1-after cp1b-skeleton-approved
```

### 5-8. ① ② 개발자 A, B · `cp1c-units-built`

**②**

```bash
cd "$DEMO/live/demo1-after"
aidlc engine worktree create --slug reservation --base main
aidlc engine worktree create --slug approval-notify --base main
```

**①**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit claim reservation --team "개발자 A"
claude
```

**②**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit claim approval-notify --team "개발자 B"
claude
```

**① ②** 둘 다

```text
/aidlc
```

코드 계획 ▶ **Approve** → ⏸ 생성 → Unit 완료 ▶ **Approve** → "Commit and publish?" ▶ **Not now**

```text
/exit
```

**②** (①② 둘 다 닫은 뒤)

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo1-after cp1c-units-built
```

### 5-9. ④ `cp2a-re-done`

⏸ RE 승인 질문 (승인하지 않음)

```text
/exit
```

```bash
ls "$DEMO"/live/demo2-after/dev-a/aidlc/spaces/default/codekb/*/
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo2-after cp2a-re-done
claude
```

```text
/aidlc
```

▶ **Approve**

### 5-10. ④ 요구사항 · 멈춤 · push · `cp2b-parked-pushed`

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

⏸ `requirements.md`

```text
승인. 오늘은 여기까지 하고 멈춰줘.
```

멈추지 않았으면:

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
git push
git show --stat HEAD | head -30
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo2-after cp2b-parked-pushed
```

`commit-record` 가 안 될 때 (위 `git push` 대신):

```bash
git add aidlc && git commit -m "AI-DLC 기록: 역공학·요구사항 승인까지" && git push
```

### 5-11. ① ② publish → pin·gate·land · `cp1d-landed`

**②**

```bash
cd "$DEMO/live/demo1-after"
aidlc unit claim dashboard --team "개발자 C"
aidlc unit status
```

**①**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit publish reservation --commit
```

**②**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit publish approval-notify --commit
cd "$DEMO/live/demo1-after"
claude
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

```bash
aidlc unit claim dashboard --team "개발자 C"
aidlc unit status
git log --oneline --graph -8
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo1-after cp1d-landed
```

### 5-12. ③ ④ 담당자 교체 · `cp2c-built`

**③**

```bash
cd "$DEMO/live/demo2-after"
git clone remote.git dev-b
cd dev-b
claude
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

**④**

```bash
cd "$DEMO/live/demo2-after/dev-b"
aidlc engine audit history --stage requirements-analysis
cd "$DEMO/live/demo2-after/dev-a"
```

**③** 코드 계획 ▶ **Approve** → ⏸ 생성 → Build and Test ▶ **Approve**

```text
/exit
```

```bash
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo2-after cp2c-built
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo2-after --live
node "$DEMO/aidlc-demo/scripts/demo.mjs" accept demo2-after --live
```

### 5-13. ② dashboard · `cp1e-built`

**②**

```bash
cd "$DEMO/live/demo1-after"
claude
```

```text
/aidlc
```

코드 계획 ▶ **Approve** → ⏸ 생성 → ▶ **Approve** → Build and Test ▶ **Approve**

```text
/aidlc park
```

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo1-after --live
node "$DEMO/aidlc-demo/scripts/demo.mjs" accept demo1-after --live
```

기동 실패면 `claude` →

```text
루트에서 npm start 한 번으로 Unit 들이 함께 뜨게 해줘. 공개 포트는 PORT, reservation 은 RESERVATION_PORT, approval-notify 는 APPROVAL_PORT 환경변수를 쓴다. 테스트 훅은 DEMO_TEST_HOOKS=1 일 때만 켠다.
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" save demo1-after cp1e-built
```

### 5-14. 확인 (16개)

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" list
```

---

## 6. 결과 비교

http://localhost:4000 → ▶ **라이브 실행본** → ▶ **전체 인수 테스트 실행**

```bash
node "$DEMO/aidlc-demo/scripts/demo.mjs" accept all --live
```

http://localhost:4301 (Before) · http://localhost:4302 (After) 에서 같은 순서로:

1. ▶ **초기화**
2. ▶ **김사원** → `맥북 프로 16` ▶ **예약**
3. ▶ **박사원** → 같은 맥북·같은 날짜 ▶ **예약**
4. ▶ **최팀장** → 김사원 건 ▶ **승인**
5. ▶ **이팀장** → 김사원 건 ▶ **승인**

```bash
git diff --no-index --stat "$DEMO/aidlc-demo/demo2-brownfield/base/src" "$DEMO/live/demo2-before/src"
git -C "$DEMO/live/demo2-after/dev-b" diff --stat origin/main -- src test
```

## 7. 브랜치에 커밋 (push 하지 않음)

```bash
cd "$DEMO/aidlc-demo"
git branch --show-current
node scripts/collect.mjs demo1-before
node scripts/collect.mjs demo1-after
node scripts/collect.mjs demo2-before
node scripts/collect.mjs demo2-after
git add -A
git commit -m "데모 결과: $(date +%Y-%m-%d)"
```

---

## 8. 강의 당일 — 4칸 동시 (40분)

먼저 **4장 시작 루틴**. 4칸은 셸 상태로 대기.

### 8-3. 00:00 ① ③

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

### 8-4. 01:00 ② ④

**②**

```bash
claude
```

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

▶ **Use a different plan**

```text
workshop
```

**④**

```bash
claude
```

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

▶ **Use a different plan**

```text
express
```

### 8-5. 03:00 ② 역질문

▶ **Guide me** → 첫 묶음 직접 → 5-4 의 답 붙여 넣기 → `requirements.md` 열기 (승인하지 않음)

05:30 까지 안 나오면 **②**:

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo1-after cp1a-questions && cd "$DEMO/live/demo1-after" && claude
```

```text
/aidlc
```

### 8-6. 08:30 ② Unit·계약 / ① Before 결과

**②**

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo1-after cp1b-skeleton-approved && cd "$DEMO/live/demo1-after"
ls aidlc/spaces/default/intents/*/inception/units-generation/ aidlc/spaces/default/intents/*/inception/contract-design/
claude
```

```text
/aidlc --status
```

```text
/exit
```

**①** (끝났으면)

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo1-before --live
```

**①** (10:00 까지 안 끝났으면, `/exit` 뒤)

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo1-before cp1-before-built && cd "$DEMO/live/demo1-before"
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo1-before --live
```

허브 → Demo 1 Before ▶ **인수 테스트 실행**

**③** (끝났으면)

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo2-before --live
```

### 8-7. 12:00 ① ② 팀 핸드오프

**②**

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo1-after cp1c-units-built && cd "$DEMO/live/demo1-after"
aidlc unit status
aidlc unit claim dashboard --team "개발자 C"
```

**①**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_reservation | head -1)"
aidlc unit publish reservation --commit
```

**②**

```bash
cd "$(ls -d "$DEMO"/live/demo1-after/.aidlc/worktrees/*_approval-notify | head -1)"
aidlc unit publish approval-notify --commit
cd "$DEMO/live/demo1-after" && claude
```

```text
/aidlc
```

▶ **Review and merge reservation**

```text
승인. 머지해줘.
```

```text
/aidlc
```

▶ **Review and merge approval-notify**

```text
승인. 머지해줘.
```

```text
/exit
```

```bash
aidlc unit claim dashboard --team "개발자 C"
git log --oneline --graph -8
```

90초를 넘기면 (`/exit` 뒤):

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo1-after cp1d-landed && cd "$DEMO/live/demo1-after"
aidlc unit status && git log --oneline --graph -8
```

### 8-8. 19:00 Demo 1 After 띄우기

**②**

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo1-after cp1e-built && cd "$DEMO/live/demo1-after"
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo1-after --live
```

**①**

```bash
cd "$DEMO/live/demo1-before"
```

허브 → Demo 1 After ▶ **인수 테스트 실행** → 6장 화면 조작 (4301 · 4302)

### 8-9. 20:00 ③ Demo 2 Before

아직 돌고 있으면 `/exit` 후:

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo2-before cp2-before-built && cd "$DEMO/live/demo2-before"
```

```bash
npm test 2>&1 | tail -8
git diff --no-index --stat "$DEMO/aidlc-demo/demo2-brownfield/base/src" "$DEMO/live/demo2-before/src"
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo2-before --live
```

허브 → Demo 2 Before ▶ **인수 테스트 실행**

### 8-10. 22:00 ④ 역공학

편집기: `$DEMO/live/demo2-after/dev-a/aidlc/spaces/default/codekb/*/architecture.md`

▶ **Approve** → 5-10 의 답 붙여 넣기

25:00 까지 안 끝나면:

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo2-after cp2a-re-done && cd "$DEMO/live/demo2-after/dev-a" && claude
```

```text
/aidlc
```

### 8-11. 29:00 ③ ④ 담당자 교체

**④**

```text
/exit
```

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo2-after cp2b-parked-pushed && cd "$DEMO/live/demo2-after/dev-a"
git log --stat -1
```

**③**

```bash
cd "$DEMO/live/demo2-after" && git clone remote.git dev-b && cd dev-b && claude
```

```text
/aidlc
```

▶ A 의 작업 선택

```text
/aidlc --status
```

**④**

```bash
cd "$DEMO/live/demo2-after/dev-b" && aidlc engine audit history --stage requirements-analysis
```

⏸ 코드 계획 파일 목록 → 33:30 **③**

```text
/exit
```

**④**

```bash
node "$DEMO/aidlc-demo/scripts/checkpoint.mjs" goto demo2-after cp2c-built && cd "$DEMO/live/demo2-after/dev-a"
node "$DEMO/aidlc-demo/scripts/demo.mjs" up demo2-after --live
```

**③**

```bash
cd "$DEMO/live/demo2-after/dev-b"
npm test 2>&1 | tail -8
git diff --stat origin/main -- src test
```

허브 → Demo 2 After ▶ **인수 테스트 실행**

### 8-12. 36:00 마무리

허브 → ▶ **전체 인수 테스트 실행** → 끝나면 7장 (커밋, push 하지 않음)

---

## 9. 정리

```bash
cd "$DEMO/aidlc-demo"
node scripts/demo.mjs down all --live
pkill -f scripts/hub/server.mjs
tmux kill-session -t aidlc
git switch main
```

---

## 부록 A. `demo-test` 준비본 (로컬에 있을 때만)

```bash
cd "$DEMO/aidlc-demo"
git switch demo-test
node scripts/demo.mjs up all
node scripts/demo.mjs accept all
node scripts/demo.mjs down all
git switch main
```
