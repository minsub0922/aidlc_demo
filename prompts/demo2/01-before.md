# Demo 2 Before — 일반 에이전트 프롬프트

- 작업 폴더: `../live/demo2-before` (레거시 `coupon-api` 사본, AI-DLC 설정 없음)
- 에이전트: Claude Code 를 그냥 연다 (`claude`)
- 실행 뒤 포트: `node scripts/demo.mjs up demo2-before --live` (4401)

## 프롬프트 (그대로 붙여 넣기)

```text
이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
기술 조건은 CONTRACT.md 를 따르고, 묻지 말고 바로 수정해줘.
```

## 보여 줄 것

1. 에이전트가 기존 코드를 훑은 뒤 **질문 없이** `discount/engine.js` 와 `order/orderService.js` 를 고친다.
2. 기존 회귀 테스트를 돌린다.

```bash
npm test
```

3. 허브(4000)에서 인수 테스트 실행.

## 준비본의 결과 (`demo-test` 브랜치 `demo2-brownfield/before`, 포트 4201)

`npm test` 12건 중 **5건 실패**, 인수 테스트 **7 / 12**.

| 깨진 것 | 원인 (준비본 코드에서 확인) |
|---|---|
| 할인 순서 (정액 → 정률 → 등급) | "루프 하나로 단순화" 하면서 정렬을 없애고 고객이 고른 순서대로 적용 |
| 10원 단위 절사 | `floorUnit` 대신 `Math.floor` |
| 총 할인 50% 상한 | 상한을 쿠폰 한 장마다 적용 |
| 결제 거절 시 쿠폰 롤백 | 쿠폰 사용 처리를 먼저 커밋하고 결제를 호출 |
| 만료 알림 중복 | 배치를 돌릴 때마다 다시 만든다 |
| 탈퇴 회원 알림 | 회원 상태를 보지 않는다 |

새 기능(등급별 한도)은 동작합니다. 문제는 **요청하지 않은 기존 규칙이 조용히 바뀐 것**입니다.

```bash
node scripts/demo.mjs diff demo2-before     # base 대비 바뀐 파일
```
