# 노트북 — 데모를 셀 하나씩 실행하며 보기

각 데모의 Before / After 를 Jupyter 노트북으로 진행합니다. **셀 하나 = 사람이 한 번 입력하는 것**입니다.
셀을 실행하면 에이전트(Codex CLI)가 그 단계를 진행하고, 에이전트가 한 말·실행한 명령·바꾼 파일이 셀 아래에 남습니다.

| 노트북 | 내용 | 에이전트 | 작업 폴더 | 포트 |
|---|---|---|---|---|
| `demo1-before.ipynb` | 장비 대여 앱을 요청 3줄로, 묻지 말고 만들기 | Codex (일반) | `live/demo1-before` | 4301 |
| `demo1-after.ipynb` | 같은 요청을 AI-DLC 로: 역질문 → Unit·계약 → 팀 병렬 → publish·land → dashboard | Codex + AI-DLC | `live/demo1-after` (+ worktree 2개) | 4302 |
| `demo2-before.ipynb` | 레거시 쿠폰 API 에 기능 추가, 묻지 말고 바로 | Codex (일반) | `live/demo2-before` | 4401 |
| `demo2-after.ipynb` | 같은 요청을 AI-DLC 로: 역공학 → 요구사항 → 멈추고 push → 개발자 B 가 이어서 구축 | Codex + AI-DLC | `live/demo2-after/dev-a`, `dev-b` | 4402 |

`live/` 는 레포 **옆**에 생깁니다 (`<레포>/../live`, GUIDE 0-2 절). 노트북이 `scripts/stage.mjs` 로 만들고, 에이전트가 주고받은 원본 기록(JSONL)은 `live/_logs/<이름>/turn-NN.jsonl` 에 턴마다 남습니다.

## 준비물

- Node.js 20+, Git, Python 3 + `nbformat`, `nbclient`, `ipykernel`
- [Codex CLI](https://developers.openai.com/codex/) 로그인된 상태 (`codex --version`)
- AI-DLC (`aidlc version`) — After 노트북만
- 노트북을 화면에서 보려면 VS Code(Jupyter 확장) 또는 `pip install jupyterlab` 후 `jupyter lab`

```bash
python3 -m pip install nbformat nbclient ipykernel   # 없을 때만
```

## 모델

첫 코드 셀의 `A.configure(model="gpt-6.2-sol", effort="medium")` 에서 바꿉니다. 환경변수 `AGENT_MODEL`, `AGENT_EFFORT` 로도 됩니다.

## 실행

**셀 하나씩** — 노트북을 열고 위에서부터 Shift+Enter. 에이전트 셀은 몇 분에서 수십 분 걸립니다.

**한 번에** — 셀이 끝날 때마다 결과가 노트북 파일에 저장됩니다.

```bash
python3 notebooks/run.py notebooks/demo1-before.ipynb
python3 notebooks/run.py notebooks/demo1-after.ipynb --from 12   # 12번째 셀부터 이어서
```

`--from` 으로 이어서 실행해도 첫 코드 셀(설정·에이전트 정의)은 항상 실행됩니다. 에이전트 세션 번호는 `live/_logs/<이름>/thread_id` 에서 다시 읽습니다.

## After 노트북에서 알아 둘 것

**hook 신뢰는 사람이 직접 합니다.** Codex 는 처음 보는 폴더의 hook 을 실행하기 전에 사람에게 묻습니다. AI-DLC 는 이 hook 으로 상태와 감사 기록을 남기므로 꼭 필요합니다.
`A.require_trust(...)` 셀이 멈추면 안내대로 터미널에서 그 폴더의 `codex` 를 한 번 열고, 질문마다 **Trust all and continue** 를 고른 뒤 `/exit` 하고 그 셀을 다시 실행합니다.

| 노트북 | 신뢰가 필요한 폴더 |
|---|---|
| `demo1-after` | `live/demo1-after`, worktree 2개 (`live/demo1-after/.aidlc/worktrees/*_reservation`, `*_approval-notify`) |
| `demo2-after` | `live/demo2-after/dev-a`, `live/demo2-after/dev-b` |

**AI-DLC 의 질문 순서는 실행마다 조금씩 다릅니다.** `say(...)` 셀은 대표적인 흐름입니다. 에이전트가 다른 것을 묻거나 다른 단계에서 멈추면 응답을 읽고 셀을 추가해 답합니다. 지금 단계는 `A.aidlc_state(폴더)` 로 봅니다.

## 공통 도구 `agentlib.py`

| 함수 | 하는 일 |
|---|---|
| `A.Agent(이름, 폴더)` → `.start(입력)`, `.say(입력)` | codex 세션 시작 / 이어서 입력 |
| `A.prepare(대상)` | `live/<대상>` 작업 폴더 만들기 (`fresh=True` 면 지우고 새로) |
| `A.setup_aidlc_codex(폴더)` · `A.require_trust(폴더)` | AI-DLC 를 Codex 하네스로 설정 · hook 신뢰 확인 |
| `A.up` · `A.accept` · `A.checkpoint` | 띄우기 · 인수 테스트 · 체크포인트 (레포 스크립트 호출) |
| `A.tree` · `A.show` · `A.find` · `A.aidlc_state` | 폴더 구조 · 파일 내용 · 파일 찾기 · AI-DLC 진행 상태 |
| `A.demo1_scenario(포트)` | Demo 1 화면 시나리오(겹치는 예약, 다른 부서 팀장 승인)를 API 로 |
