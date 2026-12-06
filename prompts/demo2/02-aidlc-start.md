# Demo 2 After — AI-DLC 시작 (개발자 A)

- 작업 폴더: `../live/demo2-after/dev-a` (공유 원격 `../remote.git` 의 클론)
- 사전 1회 (설정을 커밋해 두어야 개발자 B 의 클론에서도 `/aidlc` 가 뜬다):

```bash
cd ../live/demo2-after/dev-a
aidlc config --harness claude --yes && aidlc doctor
git add -A && git commit -m "AI-DLC 설정" && git push
claude
```

AI-DLC v2.11.5 문서 기준입니다.

## 1. 시작 명령 (그대로 붙여 넣기)

**Demo 1 과 똑같이 `/aidlc` 로 시작합니다.** 폴더에 기존 코드가 있다는 것만 다릅니다.

```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off 이 주문/쿠폰 API 에 VIP 등급별 중복 할인 제한과 쿠폰 만료 알림을 추가해줘. 기술 조건은 CONTRACT.md 를 따른다.
```

## 2. 플랜 질문에 답하기

- **Use a different plan** → `express`
  - Reverse Engineering → Requirements Analysis → Code Generation → Build and Test 로 가는 가장 짧은 경로입니다.
  - 플랜 문장에 Reverse Engineering 이 들어 있는지 짚어 줍니다. Demo 1 (빈 폴더)에는 없던 단계입니다.

보안·성능 요구 단계까지 보여 주고 싶으면 (시간이 3~4분 더 듭니다):

```text
/aidlc --add nfr-requirements
```

## 3. Reverse Engineering — 자동 실행

질문 없이 백그라운드로 코드를 읽고 문서 9개를 만듭니다. 기다리는 동안 슬라이드로 설명합니다.

끝나면 승인 질문이 옵니다. 산출물 위치:

```text
aidlc/spaces/default/codekb/<폴더 이름>/architecture.md, code-structure.md, technology-stack.md …
```

보여 줄 문장: 할인 적용 순서, 10원 절사, 50% 상한, 주문 트랜잭션(쿠폰 사용 처리 → 결제 → 저장)이 문서에 잡혔는지.

→ **Approve**

## 4. Requirements Analysis — 코드를 읽고 묻는 질문

질문이 "새 기능을 어떻게" 만이 아니라 **"기존 규칙과 어떻게 맞물리나"** 를 묻는지 보여 줍니다.
답은 `03-policy-answers.md` 의 "붙여 넣을 답" 블록을 씁니다.

→ `requirements.md` 확인 후 **Approve**. 승인하면서 멈춥니다:

```text
승인. 오늘은 여기까지 하고 멈춰줘.
```

다음은 `04-handoff-a.md`.
