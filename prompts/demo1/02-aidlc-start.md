# Demo 1 After — AI-DLC 시작

- 작업 폴더: `../live/demo1-after` (빈 git 저장소 + `CONTRACT.md`)
- 사전 1회: `aidlc config --harness claude --yes && aidlc doctor`
- 에이전트: `claude` (첫 실행 때 "Yes, I trust this folder")

AI-DLC v2.11.5 문서 기준입니다. 화면 문구는 버전에 따라 조금 다를 수 있습니다.

## 1. 시작 명령 (그대로 붙여 넣기)

요청 문장은 Before 와 같고, 앞에 `/aidlc` 와 절차를 줄이는 설정만 붙습니다.

```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design --review none --learnings off --sensors off --summary-confirmation off 사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```

| 설정 | 왜 넣나 |
|---|---|
| `--skip …` | 데모에 쓰지 않는 단계 7개를 뺀다. 남는 Inception: Requirements Analysis → Units Generation → Contract Design → Delivery Planning |
| `--review none` | 단계마다 도는 리뷰어 호출을 끈다 (시간) |
| `--learnings off` `--sensors off` `--summary-confirmation off` | 단계 끝의 학습 질문, 자동 점검, 답변 재확인을 끈다 (시간) |

> 강의에서는 "실무에서는 이 설정들을 켠 채로 씁니다. 지금은 40분에 맞추려고 껐습니다" 라고 한마디 합니다.

## 2. 플랜 질문에 답하기

AI 가 플랜을 제안하고 세 가지 중 고르라고 묻습니다.

- **Use a different plan** 을 고르고 `workshop` 을 입력합니다.
  - `workshop` 은 Ideation 을 건너뛰고, Walking Skeleton 이 켜져 있고, 여러 명이 Unit 을 나눠 만드는 진행에 맞춘 플랜입니다.

플랜 질문이 나오지 않고 다른 플랜으로 바로 시작됐다면:

```text
/aidlc --scope workshop
```

## 3. 설정이 먹었는지 확인

```text
/aidlc --status
```

`Review Override: none`, `Learnings: off`, `Sensors: off`, `Summary Confirmation: off` 와 건너뛴 단계가 보이면 됩니다.

한 줄 명령이 받아들여지지 않았을 때의 순서 (같은 결과):

```text
/aidlc workshop
```
```text
사내 공용 장비 대여/반납 웹앱을 만들어줘. 팀장 승인, 연체 알림, 부서별 대시보드가 필요해. 기술 조건은 CONTRACT.md 를 그대로 따른다.
```
```text
/aidlc --skip practices-discovery,user-stories,refined-mockups,domain-design,nfr-requirements,nfr-design,infrastructure-design
```
```text
/aidlc --review none --learnings off --sensors off --summary-confirmation off
```

## 4. Requirements Analysis — 역질문 받기

1. 질문 파일이 만들어지고 답하는 방법을 묻습니다 → **Guide me**.
2. 첫 묶음(보통 4문항)은 화면에서 직접 고릅니다. 답은 `03-policy-answers.md` 를 봅니다.
3. 나머지는 한 번에 넘깁니다. `03-policy-answers.md` 의 "붙여 넣을 답" 블록을 붙여 넣습니다.
4. `requirements.md` 가 만들어지면 **Approve**.

## 여기서 보여 줄 것

- Before 에서는 한 번도 나오지 않았던 질문이 나온다: 승인 권한, 충돌 기준, 연체 기준, 한도.
- 질문과 답이 `aidlc/spaces/default/intents/<날짜>-<이름>/inception/requirements-analysis/` 에 파일로 남는다.
