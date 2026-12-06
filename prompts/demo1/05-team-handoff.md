# Demo 1 — 팀 병렬 핸드오프 (claim → build → publish → pin → gate → land)

원격 저장소가 없는 한 대의 PC 에서 worktree 두 개로 "개발자 A, 개발자 B" 를 흉내 냅니다.
AI-DLC 문서의 "Teams on the workspace's own repo — Sibling worktrees" 절차입니다.

터미널 3개를 씁니다. **가운데 = main(통합 담당)**, **왼쪽 = 개발자 A**, **오른쪽 = 개발자 B**.

## 1. worktree 만들고 Unit 가져가기

가운데 터미널 (`live/demo1-after`):

```bash
aidlc engine worktree create --slug reservation --base main
aidlc engine worktree create --slug approval-notify --base main
```

출력에 worktree 경로가 나옵니다 (`.aidlc/worktrees/bolt-<8자리>_reservation`).

왼쪽 터미널 (개발자 A):

```bash
cd .aidlc/worktrees/bolt-<8자리>_reservation
aidlc unit claim reservation --team "개발자 A"
claude
```

오른쪽 터미널 (개발자 B):

```bash
cd .aidlc/worktrees/bolt-<8자리>_approval-notify
aidlc unit claim approval-notify --team "개발자 B"
claude
```

## 2. 각자 만들기 (리허설에서 끝내 두는 구간)

양쪽 Claude Code 에 똑같이 입력합니다. 가져간 Unit 만 진행됩니다.

```text
/aidlc
```

- 코드 계획 승인 질문 → **Approve**
- 생성 뒤 Unit 완료 승인(unit-end) → **Approve**
- "Commit and publish?" 질문 → **Not now** (publish 는 강의에서 라이브로 보여 준다)

여기까지 끝난 상태를 체크포인트로 떠 둡니다: `node scripts/checkpoint.mjs save demo1-after cp1c-units-built`

## 3. 선행 Unit 이 끝나지 않으면 가져갈 수 없다 — 라이브

가운데 터미널:

```bash
aidlc unit claim dashboard --team "개발자 C"
```

reservation 과 approval-notify 가 아직 main 에 들어오지 않았으므로 거절됩니다.

```bash
aidlc unit status
```

## 4. 발행 (publish) — 라이브

왼쪽 터미널 (개발자 A, 셸에서):

```bash
aidlc unit publish reservation --commit
```

오른쪽 터미널 (개발자 B):

```bash
aidlc unit publish approval-notify --commit
```

publish 는 통합이 아닙니다. Unit 의 코드, 산출물, **그 Unit 의 승인·리뷰 기록(영수증)이 담긴 감사 기록 조각**을 한 커밋으로 묶어 claim ref 에 올립니다.

## 5. 고정 · 머지 게이트 · 착지 (pin → gate → land) — 라이브

가운데 터미널의 Claude Code (main):

```text
/aidlc
```

"reservation is ready from 개발자 A: review and merge it?" → **Review and merge reservation**

- AI 가 `aidlc unit pin reservation` 을 실행하고 증거 요약(필수 산출물, UNIT_COMPLETED 영수증, 팀 게이트 승인, 계획 지문, main 과 충돌 없음)을 보여 줍니다.
- 머지 질문에 답합니다:

```text
승인. 머지해줘.
```

- `aidlc unit gate … --decision approve` → `aidlc unit land reservation --target main` 까지 같은 턴에 이어집니다.
- main 은 이 Unit 의 3.1~3.5 단계를 **다시 돌리지 않습니다.** 영수증이 같이 들어왔기 때문입니다.

approval-notify 도 같은 방식으로 한 번 더 합니다.

직접 명령으로 할 때:

```bash
aidlc unit pin reservation
aidlc unit gate reservation --decision approve --request-file aidlc/.aidlc-engine/request-text/gate-reservation.txt
aidlc unit land reservation --target main
aidlc unit merge-status reservation
```

## 6. 막혔던 Unit 이 풀린다 — 라이브

```bash
aidlc unit claim dashboard --team "개발자 C"
aidlc unit status
```

## 7. 데모는 여기까지

`workshop` 플랜에는 이 뒤로 dashboard Unit 구축, Build and Test, CI Pipeline, Operation 단계(배포, 관측, 사고 대응 등)가 남아 있습니다. 데모에서는 진행하지 않고, 결과는 준비본(포트 4102)으로 보여 줍니다. 세션은 그대로 닫습니다. 상태는 파일에 남아 있어 나중에 `/aidlc` 로 이어 갈 수 있습니다.

## 막혔을 때

| 증상 | 대처 |
|---|---|
| publish 가 "clean tracked checkout" 을 요구 | 해당 worktree 에서 `git status` 확인 후 `aidlc unit publish <unit> --commit` 다시 |
| pin 이 충돌을 보고 | 체크포인트 `cp1d-landed` 로 전환해 결과만 보여 준다 |
| 30초 넘게 응답이 없다 | `node scripts/checkpoint.mjs goto demo1-after cp1d-landed` 후 새 세션 |
