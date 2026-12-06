# Demo 2 — 개발자 A: 멈추고 넘기기

역공학과 요구사항 승인까지 마친 개발자 A 가 다른 업무로 빠지는 상황입니다. 구두 인수인계는 하지 않습니다.

## 1. 멈추기

요구사항 승인과 같은 답에서 멈추지 않았다면 Claude Code 에 입력:

```text
/aidlc park
```

단계 경계에서 워크플로를 세우고, 어디서 멈췄는지 알려 줍니다. (`WORKFLOW_PARKED` 가 감사 기록에 남음)

## 2. 기록을 커밋하고 올리기

Claude Code 에서:

```text
/aidlc unit commit-record
```

`aidlc/` 아래의 기록만 커밋합니다 (push 는 하지 않음). 그다음 셸에서:

```bash
git push
```

git 으로 직접 해도 됩니다.

```bash
git add aidlc && git commit -m "AI-DLC 기록: 역공학·요구사항 승인까지" && git push
```

## 3. 올라간 것 확인 (청중에게 보여 줄 화면)

```bash
git show --stat HEAD | head -30
```

| 올라가는 것 | 내용 |
|---|---|
| `aidlc/spaces/default/intents/<날짜>-<이름>/aidlc-state.md` | 어느 단계까지 끝났고 다음이 무엇인지 |
| `…/audit/<host>-<clone>.md` | 질문·답·승인이 일어난 순서대로 |
| `…/inception/requirements-analysis/requirements.md`, `…-questions.md` | 확정된 요구사항과 질의응답 |
| `aidlc/spaces/default/codekb/<repo>/…` | 역공학 문서 9개 |

| 올라가지 않는 것 | 이유 |
|---|---|
| `.aidlc-engine/`, `intents/active-intent` | 내 PC 에서만 쓰는 엔진 상태와 "지금 보고 있는 작업" 표시 |
| 채팅 내용 | 저장되지 않는다. 그래서 결정은 파일에 있어야 한다 |

여기까지를 체크포인트로 떠 둡니다: `node scripts/checkpoint.mjs save demo2-after cp2b-parked-pushed`
