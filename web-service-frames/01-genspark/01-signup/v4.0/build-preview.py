#!/usr/bin/env python3
"""index.html + styles.css + script.js + assets/film-window.webp -> preview.html (단일 파일).

preview.html 은 CSS/JS/이미지를 모두 인라인한 빌드 결과물이다.
소스를 고친 뒤에는 `python3 build-preview.py` 를 다시 실행하면 된다.
"""
from __future__ import annotations

import base64
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def main() -> None:
    html = read("index.html")
    css = read("styles.css")
    js = read("script.js")
    image = base64.b64encode((ROOT / "assets" / "film-window.webp").read_bytes()).decode("ascii")

    replacements = [
        ('<link rel="stylesheet" href="styles.css">', f"<style>\n{css}\n  </style>"),
        ('<script src="script.js" defer></script>', f"<script>\n{js}\n  </script>"),
        ('src="assets/film-window.webp"', f'src="data:image/webp;base64,{image}"'),
        (
            "<!doctype html>",
            "<!doctype html>\n<!-- 단일 파일 빌드(preview.html) — 소스: index.html + styles.css + script.ts. 생성: python3 build-preview.py -->",
        ),
    ]
    for old, new in replacements:
        if old not in html:
            raise SystemExit(f"빌드 실패: index.html 에서 '{old[:50]}…' 를 찾지 못했습니다.")
        html = html.replace(old, new, 1)

    out = ROOT / "preview.html"
    out.write_text(html, encoding="utf-8")
    print(f"preview.html 생성 완료 · {out.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
