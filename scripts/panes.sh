#!/usr/bin/env bash
# 데모용 4분할 터미널 (tmux)
#
#   ┌───────────────────────┬───────────────────────┐
#   │ ① Demo1 Before        │ ③ Demo2 Before        │
#   │   live/demo1-before   │   live/demo2-before   │
#   ├───────────────────────┼───────────────────────┤
#   │ ② Demo1 After         │ ④ Demo2 After         │
#   │   live/demo1-after    │   live/demo2-after/dev-a │
#   └───────────────────────┴───────────────────────┘
#
#   bash scripts/panes.sh            세션을 만들고 붙는다 (이미 있으면 붙기만 한다)
#   tmux kill-session -t aidlc       닫기
#
# 각 칸에는 REPO (이 레포 최상위) 와 LIVE (레포 옆의 live 폴더) 환경변수가 들어간다.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
LIVE="$(cd "$REPO/.." && pwd)/live"
S=aidlc

if ! command -v tmux >/dev/null; then
  echo "tmux 가 없습니다. macOS: brew install tmux  /  Ubuntu: sudo apt install tmux"
  exit 1
fi

if ! tmux has-session -t "$S" 2>/dev/null; then
  for d in demo1-before demo1-after demo2-before demo2-after/dev-a; do
    if [ ! -d "$LIVE/$d" ]; then
      echo "작업 폴더가 없습니다: $LIVE/$d"
      echo "먼저 실행: node scripts/stage.mjs prepare all"
      exit 1
    fi
  done
  tmux new-session -d -s "$S" -x 240 -y 60 -e REPO="$REPO" -e LIVE="$LIVE" -c "$LIVE/demo1-before"
  tmux split-window -h -t "$S:0.0" -e REPO="$REPO" -e LIVE="$LIVE" -c "$LIVE/demo2-before"
  tmux split-window -v -t "$S:0.0" -e REPO="$REPO" -e LIVE="$LIVE" -c "$LIVE/demo1-after"
  tmux split-window -v -t "$S:0.2" -e REPO="$REPO" -e LIVE="$LIVE" -c "$LIVE/demo2-after/dev-a"
  # 칸 번호: 0=① 왼쪽 위, 1=② 왼쪽 아래, 2=③ 오른쪽 위, 3=④ 오른쪽 아래
  tmux set -p -t "$S:0.0" @label "① Demo1 Before"
  tmux set -p -t "$S:0.1" @label "② Demo1 After"
  tmux set -p -t "$S:0.2" @label "③ Demo2 Before"
  tmux set -p -t "$S:0.3" @label "④ Demo2 After"
  tmux set -t "$S" pane-border-status top
  tmux set -t "$S" pane-border-format " #{@label}  #{pane_current_path} "
  tmux set -t "$S" mouse on
  tmux select-pane -t "$S:0.0"
fi

if [ -n "${TMUX:-}" ]; then
  tmux switch-client -t "$S"
else
  tmux attach -t "$S"
fi
