#!/usr/bin/env python3
"""노트북을 처음부터 끝까지 실행하고, 셀이 끝날 때마다 결과를 노트북 파일에 저장한다.

    python3 notebooks/run.py notebooks/demo1-before.ipynb [더 많은 노트북 …]
    python3 notebooks/run.py notebooks/demo1-after.ipynb --from 12   # 12번째 셀부터 (앞 셀은 건너뜀)
    python3 notebooks/run.py notebooks/demo1-after.ipynb --to 8      # 8번째 셀까지만

셀 번호는 1부터 센다 (마크다운 셀 포함). 셀 하나가 실패하면 그 노트북은 거기서 멈추고 결과를 저장한다.
--from 으로 이어서 실행할 때, 앞 셀에서 만든 파이썬 변수는 없다. 노트북의 각 단계는 필요한 것을
파일(LIVE/_logs/<이름>/thread_id 등)에서 다시 읽도록 만들어져 있다.
"""
import argparse
import pathlib
import sys
import time

import nbformat
from nbclient import NotebookClient
from nbclient.exceptions import CellExecutionError


def run(path: pathlib.Path, start: int, stop: int | None) -> bool:
    nb = nbformat.read(path, as_version=4)
    client = NotebookClient(nb, timeout=None, kernel_name="python3",
                            resources={"metadata": {"path": str(path.parent)}})
    total = len(nb.cells)
    stop = stop or total
    print(f"=== {path.name}: 셀 {start}~{stop} / {total}", flush=True)
    ok = True
    with client.setup_kernel():
        # --from 으로 시작해도 첫 코드 셀(import·설정)은 항상 실행한다
        first_code = next((i for i, c in enumerate(nb.cells) if c.cell_type == "code"), None)
        for i, cell in enumerate(nb.cells, start=1):
            if cell.cell_type != "code":
                continue
            if i < start and (i - 1) != first_code:
                continue
            if i > stop:
                break
            t = time.time()
            head = (cell.source.strip().splitlines() or [""])[0][:80]
            print(f"--- 셀 {i}: {head}", flush=True)
            try:
                client.execute_cell(cell, i - 1)
            except CellExecutionError as e:
                print(f"✘ 셀 {i} 실패: {str(e).splitlines()[-1] if str(e) else e}", flush=True)
                ok = False
            finally:
                nbformat.write(nb, path)
            print(f"    ({(time.time() - t) / 60:.1f}분)", flush=True)
            if not ok:
                break
    print(f"=== {path.name}: {'완료' if ok else '중단'}", flush=True)
    return ok


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("notebooks", nargs="+", type=pathlib.Path)
    ap.add_argument("--from", dest="start", type=int, default=1)
    ap.add_argument("--to", dest="stop", type=int, default=None)
    a = ap.parse_args()
    results = [run(p.resolve(), a.start, a.stop) for p in a.notebooks]
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main())
