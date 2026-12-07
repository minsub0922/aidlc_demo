# Demo 1 — Unit 분해 · 계약 · 팀 모드

Requirements Analysis 를 승인하면 Units Generation → Contract Design → Delivery Planning 순서로 갑니다.
각 단계에서 AI 가 묻거나 초안을 내면 아래 문장으로 방향을 잡습니다.

## 1. Units Generation — Unit 4개와 의존 관계

```text
Unit 은 4개로 나눠줘.
1) platform — 공통 뼈대(HTTP 서버 틀, 시계, 조직·장비 기준 데이터, 오류 형식). Walking Skeleton 으로 가장 먼저 만든다.
2) reservation — 예약·수령·반납, 충돌·기간·한도·연체 판정 (P3~P7, P12, P13). platform 에 의존.
3) approval-notify — 승인 권한, 승인 대기 만료, 알림 (P1, P2, P8~P10). platform 에 의존.
4) dashboard — 화면, 공개 API 게이트웨이, 부서별 집계 (P11). reservation 과 approval-notify 에 의존.
reservation 과 approval-notify 는 서로 직접 의존하지 않고 동시에 만들 수 있어야 한다.
```

확인할 산출물: `inception/units-generation/unit-of-work.md`, `unit-of-work-dependency.md` (의존성 DAG)

```text
platform ──┬──> reservation ──────┐
           └──> approval-notify ──┴──> dashboard
```

## 2. Contract Design — Unit 사이의 약속을 코드보다 먼저

```text
Unit 사이의 계약은 이렇게 잡아줘.
- reservation 은 사건 기록을 제공한다: GET /events?after=<seq> (ReservationRequested, ReservationOverdue 등)
- approval-notify 는 그 사건을 읽어 승인 요청과 알림을 만들고, 승인 결과만 reservation 에 돌려준다: POST /reservations/:id/decision
- dashboard 는 두 Unit 의 조회 API 만 호출한다. 예약·승인 규칙을 갖지 않는다.
- 외부 API 모양은 CONTRACT.md 그대로.
- 실행: 루트 package.json 의 npm start 하나로 Unit 들을 함께 띄운다. 공개 포트는 PORT, reservation 은 RESERVATION_PORT, approval-notify 는 APPROVAL_PORT 환경변수.
```

확인할 산출물: `inception/contract-design/contract-summary.md`

## 3. Delivery Planning — 검증 명령

"Use this command to verify each completed Unit?" 질문이 나오면 제안된 명령을 확인하고 **Approve**.
아직 돌릴 테스트가 없다고 하면 미룹니다 (첫 체크포인트에서 다시 묻습니다).

## 4. Construction 에 들어갈 때 — 누가 만드나

"Who builds them?" 에 **Several teams or people** 을 고릅니다. (`Unit Ownership: team` 으로 기록됨)

승인 리듬을 물으면:

```text
Unit 마다 끝에서 한 번만 승인할게. (unit-end)
```

## 5. Walking Skeleton (platform) 승인

platform Unit 은 main 에서 먼저 만들어집니다.

1. 코드 계획(Plan Approval) → **Approve**
2. 생성이 끝나면 검증 명령 결과와 함께 승인 질문이 옵니다 → **Approve**
3. 이 시점부터 reservation, approval-notify 를 가져갈 수 있습니다. dashboard 는 아직 막혀 있습니다.

```text
/aidlc --status
```

보드에 `claimable: reservation, approval-notify` / `blocked: dashboard` 가 보이면 다음 단계(`05-team-handoff.md`)로 갑니다.
