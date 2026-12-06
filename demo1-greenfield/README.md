# Demo 1 — Greenfield: 사내 공용 장비 대여/반납 웹앱

요청은 세 줄입니다.

> 사내 공용 장비 대여/반납 웹앱을 만들어줘.
> 팀장 승인, 연체 알림, 부서별 대시보드가 필요해.
> 기술 조건은 CONTRACT.md 를 그대로 따른다.

| 폴더 | 내용 | 포트 |
|---|---|---|
| `CONTRACT.md` | Before·After 에 똑같이 주는 기술 조건 (정책 없음) | |
| `acceptance/cases.mjs` | 인수 테스트 14건 (정책 P1~P13) | |
| `before/` | 일반 프롬프트 결과 (`demo-test` 브랜치) | 4101 |
| `after/` | AI-DLC 방식 결과 (`demo-test` 브랜치) | 4102 · 내부 4111, 4112 |

```bash
node scripts/demo.mjs up demo1-before && node scripts/demo.mjs up demo1-after
node scripts/demo.mjs accept demo1-before      # 4 / 14
node scripts/demo.mjs accept demo1-after       # 14 / 14
```

`after/` 의 구조 (Unit 4개)

```text
after/
  platform/                 Walking Skeleton — HTTP 틀, 시계, 조직·장비 기준 데이터
  units/reservation/        예약·수령·반납, 충돌·기간·한도·연체 판정      :4111
  units/approval-notify/    승인 권한, 승인 대기 만료, 알림                  :4112
  units/dashboard/          화면, 공개 API 게이트웨이, 부서별 집계           :4102
  contracts/contract-summary.md   Unit 사이의 약속
  POLICIES.md               확정된 정책 12개와 구현 위치
```
