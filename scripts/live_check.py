#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""라이브 실조작 검증 — https://changgi.github.io/records-baseline/ 에서 직접 눌러 확인한다.

사용법: python3 scripts/live_check.py [URL]
"""
from __future__ import annotations

import os
import pathlib
import re
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


def main() -> int:
    url = (sys.argv[1] if len(sys.argv) > 1 else "https://changgi.github.io/records-baseline/").rstrip("/") + "/"
    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name, ok, detail=""):
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        b = sb.launch(p)
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        check("HTTP 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 45.2", abs(float(page.inner_text("#score")) - 45.2) < 0.05, page.inner_text("#score"))
        check("등급 F", page.inner_text("#grade") == "F", page.inner_text("#grade"))
        check("신호 8개", page.locator("#signal-bars .axis").count() == 8)
        check("발견 13건", page.locator("#findings li").count() == 13, str(page.locator("#findings li").count()))
        check("관리항목 7행", page.locator("#items-table tbody tr").count() == 7, str(page.locator("#items-table tbody tr").count()))
        check("단위과제 18행", page.locator("#tasks-table tbody tr").count() == 18, str(page.locator("#tasks-table tbody tr").count()))
        check("고시 4행", page.locator("#gazette-table tbody tr").count() == 4, str(page.locator("#gazette-table tbody tr").count()))
        check("채움률 막대 14개", page.locator("#chart-body rect").count() == 14, str(page.locator("#chart-body rect").count()))
        check("고치기 카드 3장", page.locator(".fixcard").count() == 3)
        page.click('.seg[data-sev="high"]')
        page.wait_for_timeout(200)
        check("심각도 필터 6건", page.locator("#findings li").count() == 6, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')
        page.click("#sample-clean")
        page.wait_for_function("parseFloat(document.querySelector('#score').textContent) >= 99.9", timeout=20000)
        check("정리된 표본 A+", page.inner_text("#grade") == "A+", page.inner_text("#score"))
        page.click("#sample-defect-2")
        page.wait_for_function("parseFloat(document.querySelector('#score').textContent) < 60", timeout=20000)
        check("표본 복귀 F", page.inner_text("#grade") == "F", page.inner_text("#score"))

        page.goto(url + "?lang=en", wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        body = page.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 — 한글 비율 < 0.05", ratio < 0.05, f"{ratio:.4f}")
        check("영문판 점수 동일", abs(float(page.inner_text("#score")) - 45.2) < 0.05, page.inner_text("#score"))
        check("영문판 콘솔 0", len(errors) == 0, "; ".join(errors[:2]))

        mob = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = mob.new_page()
        mp.goto(url + "?lang=ko", wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        over = mp.evaluate("document.scrollingElement.scrollWidth - window.innerWidth")
        check("390px 넘침 0", over <= 0, f"{over}px")
        mob.close()
        ctx.close()
        b.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n  {passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
