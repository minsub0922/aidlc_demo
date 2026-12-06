# 공통 기술 조건 — 장비 대여/반납 웹앱

Before(일반 프롬프트)와 After(AI-DLC) 두 실행에 **똑같이** 주는 조건입니다.
여기에는 기술 조건과 API 모양만 있고, **업무 정책은 하나도 없습니다.** (누가 승인하는지, 무엇이 충돌인지, 언제부터 연체인지 등)
같은 인수 테스트(`acceptance/cases.mjs`)를 양쪽에 돌리기 위한 최소한의 약속입니다.

## 1. 실행 환경

- Node.js 20 이상, **내장 모듈만** 사용 (npm 패키지 설치 금지).
- `npm start` 한 번으로 기동. 포트는 환경변수 `PORT`.
- 데이터는 메모리에만 둔다. 재시작하면 기준 데이터로 돌아간다.
- 화면은 `GET /` 에서 HTML 한 장으로 제공한다.
- 모든 응답에 `access-control-allow-origin: *`.

## 2. 기준 데이터 (ID 고정)

| 사용자 | 이름 | 부서(dept) | 역할(role) |
|---|---|---|---|
| `u-kim` | 김사원 | `dev1` | `member` |
| `u-lee` | 이팀장 | `dev1` | `manager` |
| `u-park` | 박사원 | `design` | `member` |
| `u-choi` | 최팀장 | `design` | `manager` |
| `u-admin` | 관리자 | `ga` | `admin` |

| 장비 | 이름 | 소유 부서(dept) |
|---|---|---|
| `eq-1` | 맥북 프로 16 | `dev1` |
| `eq-2` | 빔프로젝터 | `common` (공용) |
| `eq-3` | 미러리스 카메라 | `design` |
| `eq-4` | 태블릿 | `dev1` |
| `eq-5` | 회의용 스피커폰 | `common` (공용) |

기준 시각은 `2026-12-07T09:00:00+09:00`. 날짜는 한국 시간 기준 `YYYY-MM-DD`.

## 3. API

오류 응답은 `{ "error": { "code": "...", "message": "..." } }` 와 4xx 상태 코드.

| Method | Path | 요청 | 성공 응답 |
|---|---|---|---|
| GET | `/health` | | `200 { ok, variant, now }` |
| GET | `/api/users` | | `200 { users: [...] }` |
| GET | `/api/equipment` | | `200 { equipment: [...] }` |
| POST | `/api/reservations` | `{ equipmentId, userId, from, to, purpose }` | `201 { id, status, ... }` |
| GET | `/api/reservations` | `?userId=&status=` | `200 { reservations: [...] }` |
| GET | `/api/reservations/:id` | | `200 { id, status, ... }` |
| POST | `/api/reservations/:id/approve` | `{ approverId }` | `200 { id, status }` |
| POST | `/api/reservations/:id/reject` | `{ approverId, reason }` | `200 { id, status }` |
| POST | `/api/reservations/:id/checkout` | `{ userId }` | `200 { id, status }` |
| POST | `/api/reservations/:id/return` | `{ userId }` | `200 { id, status }` |
| GET | `/api/notifications` | `?userId=` | `200 { notifications: [{ id, userId, type, reservationId, message, createdAt }] }` |
| GET | `/api/dashboard` | `?dept=` | `200 { dept, total, inUse, overdue, pendingApprovals }` |

예약 상태(status): `PENDING_APPROVAL` `APPROVED` `REJECTED` `IN_USE` `RETURNED` `EXPIRED`
알림 종류(type): `APPROVAL_REQUEST` `APPROVAL_RESULT` `OVERDUE`

## 4. 테스트 훅 (환경변수 `DEMO_TEST_HOOKS=1` 일 때만)

| Method | Path | 설명 |
|---|---|---|
| POST | `/api/_test/reset` | 기준 데이터와 기준 시각으로 초기화 |
| POST | `/api/_test/clock` | `{ now }` 현재 시각을 바꾼다 |
| POST | `/api/_jobs/tick` | 시간에 따라 도는 처리(연체 감지, 알림 등)를 지금 한 번 실행 |
