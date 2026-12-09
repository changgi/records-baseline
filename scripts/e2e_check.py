#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 고시 초안 → 정리된 표 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--headed] [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")

sys.path.insert(0, str(ROOT / "scripts"))
import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.allow_reuse_address = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--headed", action="store_true")
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p)
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("입력 상태 — 18건", "18건" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("표본 점수 45.2", abs(float(page.inner_text("#score")) - 45.2) < 0.05, page.inner_text("#score"))
        check("등급 F", page.inner_text("#grade") == "F", page.inner_text("#grade"))
        check("발견 묶음 13건", page.locator("#findings li").count() == 13, str(page.locator("#findings li").count()))
        check("높음 6 · 보통 6 · 낮음 1",
              page.inner_text("#c-high") == "6" and page.inner_text("#c-med") == "6" and page.inner_text("#c-low") == "1",
              f"{page.inner_text('#c-high')}/{page.inner_text('#c-med')}/{page.inner_text('#c-low')}")
        check("신호 막대 8개", page.locator("#signal-bars .axis").count() == 8)
        check("관리항목 7행", page.locator("#items-table tbody tr").count() == 7, str(page.locator("#items-table tbody tr").count()))
        check("단위과제 표 18행", page.locator("#tasks-table tbody tr").count() == 18, str(page.locator("#tasks-table tbody tr").count()))
        check("고시 표 4행(신설·변경·작년만)", page.locator("#gazette-table tbody tr").count() == 4, str(page.locator("#gazette-table tbody tr").count()))
        check("달력 막대 14개", page.locator("#chart-body rect").count() == 14, str(page.locator("#chart-body rect").count()))
        check("보고서 문장 6개 이상", page.locator("#report-body li").count() >= 6, str(page.locator("#report-body li").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))
        check("고시 대상 3건", page.inner_text("#k-gazette") == "3", page.inner_text("#k-gazette"))
        check("평균 채움률 94%", page.inner_text("#k-fill") == "94%", page.inner_text("#k-fill"))

        if shots:
            page.screenshot(path=str(shots / "baseline-01-defect-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        page.wait_for_timeout(200)
        check("심각도 필터 6건", page.locator("#findings li").count() == 6, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        page.click('.seg[data-row="fix"]')
        page.wait_for_timeout(200)
        check("판정 필터 — 손볼 곳 11행", page.locator("#tasks-table tbody tr").count() == 11, str(page.locator("#tasks-table tbody tr").count()))
        page.click('.seg[data-row="all"]')

        page.click("#sample-clean")
        page.wait_for_function("parseFloat(document.querySelector('#score').textContent) >= 99.9", timeout=20000)
        check("정리된 표본 A+", page.inner_text("#grade") == "A+", page.inner_text("#score"))
        check("정리된 표본 발견 0", page.locator("#findings .finding").count() == 0, str(page.locator("#findings .finding").count()))
        check("작년 표 없음 — 고시 안내", "작년 표를 넣으면" in page.inner_text("#gazette-table"), page.inner_text("#gazette-table")[:40])
        if shots:
            page.screenshot(path=str(shots / "baseline-02-clean-1920.png"), full_page=True)

        page.click("#sample-defect-2")
        page.wait_for_function("parseFloat(document.querySelector('#score').textContent) < 60", timeout=20000)

        with page.expect_download() as dl:
            page.click("#export-csv")
        csv_path = dl.value.path()
        head = pathlib.Path(csv_path).read_text(encoding="utf-8-sig").splitlines()[0]
        check("CSV 내려받기 — 머리글", "단위과제코드" in head, head[:50])

        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기 — 제목", md.startswith("# "), md.splitlines()[0][:40])

        page.click("#clear-btn")
        page.wait_for_timeout(200)
        check("비우기 — 점수 초기화", page.inner_text("#score") == "—", page.inner_text("#score"))

        page.goto(url + "?lang=en", wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        body = page.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 전환 — 한글 비율 < 0.05", ratio < 0.05, f"{ratio:.4f}")
        check("영문판 점수 동일", abs(float(page.inner_text("#score")) - 45.2) < 0.05, page.inner_text("#score"))
        check("영문판 단위과제 18행", page.locator("#tasks-table tbody tr").count() == 18)
        if shots:
            page.screenshot(path=str(shots / "baseline-03-defect-en-1920.png"), full_page=True)

        mob = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = mob.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        over = mp.evaluate("document.scrollingElement.scrollWidth - window.innerWidth")
        check("390px 가로 넘침 0", over <= 0, f"{over}px")
        if shots:
            mp.screenshot(path=str(shots / "baseline-04-defect-390.png"), full_page=True)
        mob.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:2]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n  {passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
