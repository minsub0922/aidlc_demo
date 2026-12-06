# 공통 기술 조건 — 주문/쿠폰 API 기능 추가

Before(일반 프롬프트)와 After(AI-DLC) 두 실행에 **똑같이** 주는 조건입니다.
새 기능의 API 모양만 정하고, **업무 정책은 적지 않았습니다.** (등급별로 몇 장까지인지, 언제·누구에게 알리는지 등)

## 1. 지켜야 할 것

- Node.js 20 이상, **내장 모듈만** 사용 (npm 패키지 설치 금지).
- `npm start` 로 기동, 포트는 환경변수 `PORT`. `npm test` 는 계속 동작해야 한다.
- 기존 엔드포인트의 경로·요청·응답 필드·오류 코드를 바꾸지 않는다.

## 2. 새로 추가할 API

| Method | Path | 요청 | 응답 |
|---|---|---|---|
| POST | `/jobs/coupon-expiry/run` | `{ today? }` | `200 { created, ... }` 만료 알림 배치를 한 번 실행 |
| GET | `/users/:usrId/notifications` | | `200 { ntfs: [{ usrId, typ, cpnCd, dDay, msg, crtDt }] }` |

중복 사용 한도를 넘는 견적·주문은 `422` 와 오류 코드 `STACK_LIMIT_EXCEEDED` 로 거절한다.

## 3. 기준 데이터

`src/seed.js` 를 그대로 쓴다 (회원 `u1`~`u5`, 회원별 쿠폰 9종, 기준일 `2026-12-07`).

## 4. 테스트 훅 (환경변수 `DEMO_TEST_HOOKS=1` 일 때만, 이미 구현돼 있음)

| Method | Path | 설명 |
|---|---|---|
| POST | `/_test/reset` | 기준 데이터로 초기화 |
| POST | `/_test/clock` | `{ today }` 기준일 변경 |
