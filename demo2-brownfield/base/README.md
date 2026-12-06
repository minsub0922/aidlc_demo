# coupon-api (주문/쿠폰)

2019년부터 운영 중인 주문·쿠폰 할인 API입니다. 담당자가 여러 번 바뀌었고 문서는 이 파일이 전부입니다.

## 실행

```bash
npm start          # PORT 환경변수 (기본 4200)
npm test           # 회귀 테스트 12건
```

## 엔드포인트

| Method | Path | 설명 |
|---|---|---|
| GET | `/health` | 상태 확인 |
| GET | `/users/:usrId/coupons` | 보유 쿠폰 |
| POST | `/orders/quote` | 할인 견적 `{usrId, items:[{sku, price, qty}], cpns:[cpnCd]}` |
| POST | `/orders` | 주문 생성 (견적 + 쿠폰 사용 처리) `payMthd` 추가 |

## 주의

- 할인 순서 건드리지 말 것 (정산팀 합의 사항).
- 금액은 원 단위 정수.
