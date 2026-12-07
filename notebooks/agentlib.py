"""데모 노트북 공통 도구.

에이전트는 Codex CLI(`codex exec`)로 돌린다. 노트북의 셀 하나가 "사람이 한 번 입력하는 것" 하나다.

    import agentlib as A
    A.configure(model="gpt-6.2-sol", effort="medium")
    a = A.Agent("demo1-before", A.LIVE / "demo1-before")
    a.start("...")        # 첫 입력 (새 세션)
    a.say("Approve")      # 같은 세션에 이어서 입력

경로는 모두 레포에서 계산한다. REPO = 이 레포 최상위, LIVE = 레포 옆의 live/ (scripts/lib.mjs 와 같은 규칙).
에이전트가 주고받은 원본 기록(JSONL)은 LIVE/_logs/<이름>/ 에 턴마다 남는다.
"""
from __future__ import annotations

import json
import os
import pathlib
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

NB_DIR = pathlib.Path(__file__).resolve().parent
REPO = pathlib.Path(
    subprocess.run(["git", "rev-parse", "--show-toplevel"], cwd=NB_DIR, capture_output=True, text=True, check=True).stdout.strip()
)
LIVE = REPO.parent / "live"
CHECKPOINTS = REPO.parent / "checkpoints"
LOGS = LIVE / "_logs"

MODEL = os.environ.get("AGENT_MODEL", "gpt-6.2-sol")
EFFORT = os.environ.get("AGENT_EFFORT", "medium")
TURN_TIMEOUT = int(os.environ.get("AGENT_TURN_TIMEOUT", str(90 * 60)))  # 한 턴 최대 90분


def configure(model: str | None = None, effort: str | None = None, turn_timeout: int | None = None) -> None:
    """에이전트 모델·추론 강도를 정한다. 환경변수 AGENT_MODEL, AGENT_EFFORT 로도 바꿀 수 있다."""
    global MODEL, EFFORT, TURN_TIMEOUT
    MODEL = model or MODEL
    EFFORT = effort or EFFORT
    TURN_TIMEOUT = turn_timeout or TURN_TIMEOUT
    info()


def info() -> None:
    print(f"REPO   = {REPO}")
    print(f"LIVE   = {LIVE}")
    print(f"모델   = {MODEL} (추론 {EFFORT}), 한 턴 최대 {TURN_TIMEOUT // 60}분")
    for tool in ("codex", "aidlc", "node", "git"):
        print(f"{tool:6} = {shutil.which(tool) or '(없음)'}")


# ---------------------------------------------------------------- 셸

def sh(cmd: str | list, cwd: str | os.PathLike | None = None, check: bool = False, env: dict | None = None) -> tuple[int, str]:
    """명령을 실행하고 출력을 그대로 보여 준다. (종료 코드, 출력) 을 돌려준다."""
    shell = isinstance(cmd, str)
    shown = cmd if shell else " ".join(str(c) for c in cmd)
    if cwd and pathlib.Path(cwd).is_dir():
        clean_appledouble(cwd)   # exFAT 의 '._*' 때문에 git 이 내는 'non-monotonic index' 경고 방지
    print(f"$ {shown}" + (f"    (in {cwd})" if cwd else ""))
    proc = subprocess.Popen(
        cmd, cwd=cwd, shell=shell, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        env={**os.environ, **(env or {})}, executable="/bin/bash" if shell else None,
    )
    out = []
    for line in proc.stdout:
        out.append(line)
        print(line, end="", flush=True)
    code = proc.wait()
    if code != 0:
        print(f"(종료 코드 {code})")
        if check:
            raise RuntimeError(f"명령 실패: {shown}")
    return code, "".join(out)


def node(script: str, *args: str, check: bool = False) -> tuple[int, str]:
    return sh(["node", str(REPO / "scripts" / script), *args], check=check)


def prepare(target: str, fresh: bool = False) -> pathlib.Path:
    """live/<target> 작업 폴더를 만든다. fresh=True 면 지우고 새로 만든다 (그 폴더의 결과가 사라진다)."""
    folder = LIVE / target
    if fresh and folder.exists():
        print(f"지우고 새로 만듭니다: {folder}")
        shutil.rmtree(folder)
    node("stage.mjs", "prepare", target, check=True)
    return folder


def up(target: str, live: bool = True):
    return node("demo.mjs", "up", target, *(["--live"] if live else []))


def down(target: str, live: bool = True):
    return node("demo.mjs", "down", target, *(["--live"] if live else []))


def accept(target: str, live: bool = True):
    return node("demo.mjs", "accept", target, *(["--live"] if live else []))


def checkpoint(action: str, target: str, name: str = ""):
    """action: save | goto | list"""
    return node("checkpoint.mjs", action, *([target, name] if action != "list" else []))


# ---------------------------------------------------------------- 파일 보기

def show(path: str | os.PathLike, head: int | None = 80) -> None:
    """파일 내용을 보여 준다 (head 줄까지, None 이면 전부)."""
    p = pathlib.Path(path)
    if not p.exists():
        print(f"(없음) {p}")
        return
    lines = p.read_text(encoding="utf-8", errors="replace").splitlines()
    print(f"── {p}  ({len(lines)}줄)")
    for line in lines[:head] if head else lines:
        print(line)
    if head and len(lines) > head:
        print(f"… ({len(lines) - head}줄 더)")


SKIP_DIRS = {".git", "node_modules", ".codex", ".agents", ".claude", ".aidlc-engine"}


def tree(path: str | os.PathLike, depth: int = 3, skip: set[str] = SKIP_DIRS) -> None:
    """폴더 구조를 보여 준다 (.git, node_modules, 하네스 설정 폴더는 생략)."""
    root = pathlib.Path(path)
    print(f"{root}/")

    def walk(d: pathlib.Path, prefix: str, level: int):
        if level > depth:
            return
        items = sorted([x for x in d.iterdir() if x.name not in skip and not x.name.startswith("._")],
                       key=lambda x: (x.is_file(), x.name))
        for i, x in enumerate(items):
            last = i == len(items) - 1
            print(f"{prefix}{'└── ' if last else '├── '}{x.name}{'/' if x.is_dir() else ''}")
            if x.is_dir():
                walk(x, prefix + ("    " if last else "│   "), level + 1)

    if root.exists():
        walk(root, "", 1)


def find(path: str | os.PathLike, pattern: str) -> list[pathlib.Path]:
    """path 아래에서 pattern(glob, 예: '**/requirements.md')에 맞는 파일 목록."""
    hits = sorted(p for p in pathlib.Path(path).glob(pattern) if "._" not in p.name)
    for h in hits:
        print(h)
    return hits


def worktree(project: str | os.PathLike, slug: str) -> pathlib.Path:
    """AI-DLC 가 만든 worktree 경로 (.aidlc/worktrees/bolt-<8자리>_<slug>)."""
    hits = sorted(p for p in pathlib.Path(project).glob(f".aidlc/worktrees/*_{slug}")
                  if p.is_dir() and not p.name.startswith("._"))
    if not hits:
        raise RuntimeError(f"worktree 가 없습니다: {project}/.aidlc/worktrees/*_{slug}")
    return hits[0]


def intent_dir(project: str | os.PathLike) -> pathlib.Path | None:
    """AI-DLC 작업(intent) 폴더. 가장 최근 것."""
    hits = sorted(pathlib.Path(project).glob("aidlc/spaces/*/intents/*/aidlc-state.md"), key=lambda p: p.stat().st_mtime)
    return hits[-1].parent if hits else None


def aidlc_state(project: str | os.PathLike, head: int = 60) -> None:
    """aidlc-state.md (어느 단계까지 끝났고 다음이 무엇인지)를 보여 준다."""
    d = intent_dir(project)
    if not d:
        print("아직 AI-DLC 작업(intent)이 없습니다.")
        return
    show(d / "aidlc-state.md", head)


def audit(project: str | os.PathLike, stage: str | None = None, width: int = 110) -> None:
    """AI-DLC 감사 기록(누가 언제 무엇을 묻고 답하고 승인했나)을 시간순 표로 보여 준다.

    `aidlc engine audit history [--stage <slug>]` 의 JSON 을 읽기 쉽게 줄인 것이다.
    """
    cmd = ["aidlc", "engine", "audit", "history"] + (["--stage", stage] if stage else [])
    r = subprocess.run(cmd, cwd=project, capture_output=True, text=True)
    try:
        data = json.loads(r.stdout)
    except json.JSONDecodeError:
        print(r.stdout or r.stderr)
        return
    print(f"$ {' '.join(cmd)}    (in {project})")
    for ev in data.get("events", []):
        f = ev.get("fields", {})
        if ev.get("event") == "QUESTION_ANSWERED":
            detail = f.get("Details") or f.get("Person Reply") or ""
        else:
            detail = f.get("Person Reply") or f.get("Decision") or f.get("Details") or f.get("Stage", "")
        who = f.get("Git Name") or f.get("Agent") or ""
        line = " ".join(str(detail).replace("\\n", " ").split())
        if len(line) > width:
            line = line[:width] + " …"
        print(f"{ev.get('timestamp', '')[11:19]}  {ev.get('event', ''):22} {who:22} {line}")


# ---------------------------------------------------------------- AI-DLC 하네스 준비

def setup_aidlc_codex(project: str | os.PathLike, commit: bool = True, push: bool = False) -> None:
    """AI-DLC 를 Codex 하네스로 설정하고 (선택) 커밋·push 한다."""
    sh(["aidlc", "config", "--harness", "codex", "--yes"], cwd=project)
    sh(["aidlc", "doctor"], cwd=project)
    if commit:
        sh("git add -A && git -c user.name=demo -c user.email=demo@example.com commit -q -m 'AI-DLC 설정 (Codex)' && git log --oneline -1", cwd=project)
    if push:
        sh(["git", "push", "-q"], cwd=project)


def trust_ok(project: str | os.PathLike) -> bool:
    code, out = sh(["aidlc", "config", "trust", "--check"], cwd=project)
    return code == 0 and "Unmet" not in out


def require_trust(project: str | os.PathLike) -> None:
    """Codex 가 이 폴더의 AI-DLC hook 을 신뢰하는지 확인한다. 안 되어 있으면 할 일을 알려 주고 멈춘다.

    신뢰는 사람이 직접 한다: 터미널에서 그 폴더로 가서 `codex` 를 열고,
    폴더 신뢰 질문과 hook 질문에 "Trust all and continue" 를 고른 뒤 /exit.
    """
    if trust_ok(project):
        print(f"✔ hook 신뢰 확인: {project}")
        return
    msg = (
        "\nCodex 가 이 폴더의 AI-DLC hook 을 아직 신뢰하지 않습니다. 터미널에서 직접 한 번 해 주세요:\n"
        f"    cd \"{project}\"\n    codex\n"
        "  → 폴더 신뢰 질문과 hook 질문에서 'Trust all and continue' 를 고른 뒤 /exit\n"
        "그다음 이 셀을 다시 실행합니다."
    )
    raise RuntimeError(msg)


# ---------------------------------------------------------------- 에이전트

def clean_appledouble(project: str | os.PathLike) -> int:
    """macOS 가 exFAT·네트워크 드라이브에 만드는 '._*' 부속 파일을 작업 폴더에서 지운다 (node_modules 제외).

    Codex 는 .codex/rules/ 의 모든 파일을 읽는데, '._default.rules' 같은 이진 파일이 있으면
    'stream did not contain valid UTF-8' 로 멈추고, AI-DLC 는 이 파일들을 '승인 전에 바뀐 파일' 로 잡는다.
    다른 디스크에서는 지울 것이 없어 아무 일도 하지 않는다.
    """
    n = 0
    root = pathlib.Path(project)
    if not root.is_dir():
        return 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d != "node_modules"]
        for f in filenames:
            if f.startswith("._"):
                try:
                    os.unlink(os.path.join(dirpath, f))
                    n += 1
                except OSError:
                    pass
    return n


class Agent:
    """codex exec 세션 하나. start() 로 시작하고 say() 로 이어서 입력한다."""

    def __init__(self, name: str, cwd, model: str | None = None, effort: str | None = None,
                 writable: list | None = None, sandbox: str | None = None):
        """cwd 는 경로 또는 경로를 돌려주는 함수 (아직 없는 worktree 처럼 나중에 정해지는 폴더용).

        writable: 샌드박스(workspace-write)에서 추가로 쓸 수 있게 할 폴더. git worktree 에서 일하는 에이전트는
        main 저장소의 .git 이 필요하다 (AI-DLC 문서: 비대화형에서는 writable_roots 에 <main repo>/.git).
        sandbox: codex 샌드박스 모드를 이 에이전트만 바꾼다 (read-only | workspace-write | danger-full-access).
        AI-DLC 프로젝트 설정(.codex/config.toml)은 workspace-write 이고, 그 안에서 .git 은 읽기 전용이다.
        """
        self.name = name
        self._cwd = cwd
        self.writable = [str(w) for w in (writable or [])]
        self.sandbox = sandbox
        self.model = model
        self.effort = effort
        self.logdir = LOGS / name
        self.logdir.mkdir(parents=True, exist_ok=True)
        self.thread_file = self.logdir / "thread_id"
        self._buffer: list[str] | None = None   # parallel() 에서 출력을 모아 두는 곳

    def _print(self, *parts, end="\n", flush=False) -> None:
        text = " ".join(str(p) for p in parts) + end
        if self._buffer is not None:
            self._buffer.append(text)
        else:
            print(text, end="", flush=flush)

    @property
    def cwd(self) -> pathlib.Path:
        return pathlib.Path(self._cwd() if callable(self._cwd) else self._cwd)

    @property
    def thread_id(self) -> str | None:
        return self.thread_file.read_text().strip() if self.thread_file.exists() else None

    def _common(self) -> list[str]:
        args = ["--json", "--skip-git-repo-check",
                "-m", self.model or MODEL, "-c", f'model_reasoning_effort="{self.effort or EFFORT}"']
        if self.sandbox:
            args += ["-c", f'sandbox_mode="{self.sandbox}"']
        if self.writable:
            roots = ", ".join(json.dumps(w) for w in self.writable)
            args += ["-c", f"sandbox_workspace_write.writable_roots=[{roots}]"]
        return args

    def start(self, prompt: str) -> str:
        """새 세션으로 첫 입력을 보낸다. 같은 이름의 이전 세션 기록은 새 세션으로 바뀐다."""
        if self.thread_file.exists():
            self.thread_file.unlink()
        return self._turn(["codex", "exec", *self._common(), prompt], prompt)

    def say(self, message: str) -> str:
        """같은 세션에 이어서 입력한다."""
        if not self.thread_id:
            raise RuntimeError(f"{self.name}: 시작한 세션이 없습니다. 먼저 start() 를 실행하세요.")
        return self._turn(["codex", "exec", "resume", self.thread_id, *self._common(), message], message)

    def _turn(self, args: list[str], prompt: str) -> str:
        n = len(list(self.logdir.glob("turn-*.jsonl"))) + 1
        base = self.logdir / f"turn-{n:02d}"
        base.with_suffix(".prompt.txt").write_text(prompt, encoding="utf-8")
        clean_appledouble(self.cwd)
        self._print(f"▶ [{self.name}] 턴 {n}  ({self.model or MODEL}, {self.effort or EFFORT})  in {self.cwd}")
        self._print("  입력: " + prompt.strip().splitlines()[0][:200] + (" …" if len(prompt.strip().splitlines()) > 1 else ""))
        started = time.time()
        last = ""
        with open(base.with_suffix(".jsonl"), "w", encoding="utf-8") as log, open(base.with_suffix(".stderr.txt"), "w", encoding="utf-8") as err:
            proc = subprocess.Popen(args, cwd=self.cwd, stdout=subprocess.PIPE, stderr=err, text=True)
            try:
                for line in proc.stdout:
                    log.write(line)
                    log.flush()
                    try:
                        ev = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    last = self._render(ev) or last
                    if time.time() - started > TURN_TIMEOUT:
                        proc.kill()
                        self._print(f"\n✘ 한 턴 최대 시간({TURN_TIMEOUT // 60}분)을 넘겨 중단했습니다.")
                        break
                proc.wait()
            except KeyboardInterrupt:
                proc.kill()
                raise
        mins = (time.time() - started) / 60
        self._print(f"■ [{self.name}] 턴 {n} 끝 ({mins:.1f}분, 종료 코드 {proc.returncode}). 기록: {base.with_suffix('.jsonl')}")
        if proc.returncode not in (0, None):
            self._print("  stderr 마지막 줄:")
            for l in base.with_suffix(".stderr.txt").read_text(encoding="utf-8", errors="replace").splitlines()[-5:]:
                self._print("   ", l)
        return last

    def _render(self, ev: dict) -> str | None:
        t = ev.get("type")
        if t == "thread.started":
            self.thread_file.write_text(ev.get("thread_id", ""))
            return None
        if t in ("error", "turn.failed"):
            self._print(f"✘ {json.dumps(ev, ensure_ascii=False)[:500]}")
            return None
        if t == "turn.completed":
            u = ev.get("usage", {})
            self._print(f"  (토큰: 입력 {u.get('input_tokens', 0):,} / 출력 {u.get('output_tokens', 0):,})")
            return None
        item = ev.get("item") or {}
        kind = item.get("type")
        if t == "item.started" and kind == "command_execution":
            self._print(f"  $ {item.get('command', '')[:300]}")
        elif t == "item.completed" and kind == "command_execution":
            out = (item.get("aggregated_output") or "").rstrip().splitlines()
            code = item.get("exit_code")
            tail = out[-6:] if len(out) > 6 else out
            for l in tail:
                self._print(f"    │ {l[:200]}")
            if code not in (0, None):
                self._print(f"    └ 종료 코드 {code}")
        elif t == "item.completed" and kind == "file_change":
            for c in item.get("changes", []):
                self._print(f"  ✎ {c.get('kind', '')} {c.get('path', '')}")
        elif t == "item.completed" and kind == "agent_message":
            text = item.get("text", "")
            self._print("\n🤖 " + text.replace("\n", "\n   ") + "\n")
            return text
        elif t == "item.completed" and kind in ("reasoning",):
            pass
        return None


def parallel(*turns) -> list:
    """여러 에이전트의 턴을 동시에 실행한다. 각 인자는 (에이전트, "start"|"say", 입력).

        A.parallel((devB, "start", "$aidlc --claim u3-approval-notify"),
                   (main, "say", "Approve"))

    실행하는 동안은 1분마다 경과만 보여 주고, 끝나면 에이전트별 출력을 차례로 보여 준다.
    """
    import threading

    results = [None] * len(turns)
    errors = [None] * len(turns)

    def run(i, agent, method, text):
        try:
            results[i] = getattr(agent, method)(text)
        except Exception as e:  # noqa: BLE001
            errors[i] = e

    for agent, _, _ in turns:
        agent._buffer = []
    threads = [threading.Thread(target=run, args=(i, *t)) for i, t in enumerate(turns)]
    names = ", ".join(a.name for a, _, _ in turns)
    print(f"⏩ 동시에 실행: {names}", flush=True)
    started = time.time()
    for t in threads:
        t.start()
    while any(t.is_alive() for t in threads):
        for t in threads:
            t.join(timeout=60)
            break
        if any(t.is_alive() for t in threads):
            done = [a.name for (a, _, _), t in zip(turns, threads) if not t.is_alive()]
            print(f"   … {(time.time() - started) / 60:.0f}분 경과" + (f" (끝남: {', '.join(done)})" if done else ""), flush=True)
    for agent, _, _ in turns:
        out, agent._buffer = agent._buffer, None
        print("\n" + "".join(out), end="")
    for e in errors:
        if e:
            raise e
    return results


# ---------------------------------------------------------------- HTTP

def api(port: int, method: str, path: str, body: dict | None = None, quiet: bool = False):
    """앱 API 를 호출한다. (상태 코드, JSON) 을 돌려준다."""
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data=data, method=method,
                                 headers={"content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            status, raw = r.status, r.read()
    except urllib.error.HTTPError as e:
        status, raw = e.code, e.read()
    try:
        payload = json.loads(raw or b"{}")
    except json.JSONDecodeError:
        payload = raw.decode(errors="replace")
    if not quiet:
        brief = payload.get("error", payload) if isinstance(payload, dict) else payload
        print(f"{method:5} {path:45} → {status}  {json.dumps(brief, ensure_ascii=False)[:160]}")
    return status, payload


def demo1_scenario(port: int) -> None:
    """Demo 1 화면 시나리오를 API 로: 김사원 예약 → 박사원 겹치는 예약 → 최팀장(다른 부서) 승인 → 이팀장(같은 부서) 승인."""
    from datetime import datetime, timedelta, timezone

    api(port, "POST", "/api/_test/reset")
    _, h = api(port, "GET", "/health", quiet=True)
    now = datetime.fromisoformat(h["now"]) if isinstance(h, dict) and h.get("now") else datetime.now(timezone(timedelta(hours=9)))
    d0 = now.astimezone(timezone(timedelta(hours=9))).date()
    frm, to = d0.isoformat(), (d0 + timedelta(days=1)).isoformat()
    print(f"기준 시각 {h.get('now') if isinstance(h, dict) else '?'} → 예약 기간 {frm} ~ {to}\n")
    print("1) 김사원(dev1)이 맥북(eq-1) 예약")
    s, r = api(port, "POST", "/api/reservations", {"equipmentId": "eq-1", "userId": "u-kim", "from": frm, "to": to, "purpose": "데모"})
    rid = r.get("id") if isinstance(r, dict) else None
    print("2) 박사원(design)이 같은 맥북·같은 기간 예약  ← 겹치는 예약을 받아 주는가?")
    api(port, "POST", "/api/reservations", {"equipmentId": "eq-1", "userId": "u-park", "from": frm, "to": to, "purpose": "데모"})
    if not rid:
        print("(첫 예약이 실패해 승인 단계를 건너뜁니다)")
        return
    print("3) 최팀장(design 팀장)이 김사원(dev1) 건 승인  ← 다른 부서 팀장이 승인할 수 있는가?")
    api(port, "POST", f"/api/reservations/{rid}/approve", {"approverId": "u-choi", "reason": "데모"})
    print("4) 이팀장(dev1 팀장)이 김사원 건 승인")
    api(port, "POST", f"/api/reservations/{rid}/approve", {"approverId": "u-lee", "reason": "데모"})
