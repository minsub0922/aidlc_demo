# Demo 2 — Brownfield: 주문/쿠폰 API 기능 추가

요청은 두 줄입니다.

> 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘.
> 기술 조건은 CONTRACT.md 를 따른다.

| 폴더 | 내용 | 포트 |
|---|---|---|
| `base/` | 레거시 `coupon-api` v3.4.1 — 기본 코드. `npm test` 12건 통과 | |
| `CONTRACT.md` | Before·After 에 똑같이 주는 기술 조건 (정책 없음) | |
| `acceptance/cases.mjs` | 인수 테스트 12건 (기존 회귀 6 + 신규 6) | |
| `before/` | 일반 프롬프트 결과 (`demo-test` 브랜치) | 4201 |
| `after/` | AI-DLC 방식 결과 (`demo-test` 브랜치) | 4202 |

```bash
node scripts/demo.mjs up demo2-before && node scripts/demo.mjs up demo2-after
node scripts/demo.mjs accept demo2-before      # 7 / 12
node scripts/demo.mjs accept demo2-after       # 12 / 12
node scripts/demo.mjs diff demo2-before        # base 대비 바뀐 파일
node scripts/demo.mjs diff demo2-after
```

## 레거시에 숨어 있는 규칙 (README 에는 한 줄뿐)

| 규칙 | 위치 |
|---|---|
| 할인 순서: 정액 → 정률 → 등급 | `src/discount/engine.js` 의 정렬, `rules.js` `TYP_ORDER` |
| 10원 단위 절사 | `rules.js` `floorUnit` |
| 총 할인 50% 상한 | `engine.js` 끝부분 |
| 쿠폰 사용 처리는 주문 트랜잭션 안에서만 | `coupon/couponRepo.js` `markUsed`, `order/orderService.js` |
| 2019년식 이름 (`getUsrGrd`, `cpnCd`, `usedYn`) | 전체 |
