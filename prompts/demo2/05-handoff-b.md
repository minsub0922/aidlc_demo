# Demo 2 — 개발자 B: 받아서 이어 가기

개발자 B 는 이 작업을 처음 봅니다. 새 폴더, 새 세션입니다.

## 1. 받기

```bash
cd ../live/demo2-after
git clone remote.git dev-b
cd dev-b
claude
```

## 2. 이어 가기 (그대로 입력)

**개발자 A 가 처음에 쓴 것과 같은 명령입니다.**

```text
/aidlc
```

진행 중인 작업 목록에서 A 의 작업을 고릅니다. 목록 없이 물으면:

```text
/aidlc intent
```
```text
/aidlc --resume
```

## 3. 복원됐는지 확인 (청중에게 보여 줄 화면)

```text
/aidlc --status
```

- Reverse Engineering, Requirements Analysis 가 완료로 표시되고 다음 단계가 Code Generation 이다.
- A 가 답한 정책이 그대로 있다:

```bash
aidlc engine audit history --stage requirements-analysis
```

## 4. 구축과 테스트

Code Generation 의 코드 계획이 나오면 **어느 파일을 고치는지** 보여 줍니다.
기대하는 모습: 새 파일 2개 + 기존 파일 몇 줄. `discount/engine.js` 의 정렬·절사·상한은 그대로.

→ **Approve** → 생성 → Build and Test

```bash
npm test
```

```bash
cd -   # 데모 레포로
node scripts/demo.mjs up demo2-after --live     # 포트 4402. dev-b 폴더가 있으면 그쪽을 띄운다
node scripts/demo.mjs accept demo2-after --live
```

코드 생성과 빌드는 시간이 걸리므로 강의에서는 체크포인트로 넘어갑니다:

```bash
node scripts/checkpoint.mjs goto demo2-after cp2c-built
```

## 준비본의 결과 (`demo-test` 브랜치 `demo2-brownfield/after`, 포트 4202)

`npm test` 22건 통과 (기존 12 + 신규 10), 인수 테스트 **12 / 12**.

```bash
node scripts/demo.mjs diff demo2-after      # 9개 파일, +193줄 −1줄
```
