#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate the video covers, one per episode and language.

Texts live in tools/covers.json; the result goes to
assets/video/covers/epNN-<lang>.jpg (960x540).

Requires Pillow and Chrome, Edge or Chromium (set CHROME to its path if it is
not found). Run from the project folder:  python tools/make_covers.py
"""
from __future__ import annotations

import html
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

TOOLS = Path(__file__).resolve().parent
OUT = TOOLS.parent / "assets" / "video" / "covers"
LANGS = ["it", "en", "fr", "es"]
W, H = 960, 540

CSS = """
*{box-sizing:border-box;margin:0}
body{width:960px;background:#fbfaf7}
.c{position:relative;width:960px;height:540px;overflow:hidden;background:#fbfaf7;color:#141a20;
  font-family:"Open Sans","Segoe UI",sans-serif}
.c i{position:absolute;border-radius:50%}
.a{width:520px;height:520px;right:-150px;top:-230px;background:#ffe9e1}
.b{width:420px;height:420px;left:-170px;bottom:-210px;background:#e6f4f1}
.logo{position:absolute;left:48px;top:38px;display:flex;align-items:center;gap:16px;
  font:700 40px Gelasio,Georgia,serif}
.logo svg{width:56px;height:56px}
.ep{position:absolute;right:48px;top:42px;padding:7px 24px 9px;border-radius:99px;background:#fff;
  border:2px solid #f3cdbf;color:#c8370f;font-weight:700;font-size:28px}
.t{position:absolute;left:48px;top:128px;width:864px;font:700 76px/1.16 Gelasio,Georgia,serif;letter-spacing:-.02em}
.t span{display:block;width:max-content;white-space:nowrap}
.t span+span{color:#ff4a1c}
.w{position:absolute;left:48px;right:48px;top:344px;height:240px;border-radius:20px;background:#10161d;
  color:#f4f7fa;font:600 29px "Cascadia Mono",Consolas,"DejaVu Sans Mono",monospace;box-shadow:0 14px 40px rgba(20,26,32,.22)}
.bar{display:flex;align-items:center;gap:10px;height:50px;padding:0 24px;border-bottom:1px solid #26313c;
  color:#93a1af;font-size:21px;font-weight:400}
.bar b{width:13px;height:13px;border-radius:50%}.bar span{margin-left:12px}
.r{display:flex;justify-content:space-between;gap:24px;padding:0 28px;line-height:62px;white-space:nowrap}
.r em{font-style:normal;font-weight:400;color:#7ee2a8}.r em.blue{color:#8ab8ff}
"""

LOGO = (
    '<svg viewBox="0 0 30 30"><rect width="30" height="30" rx="8" fill="#ff4a1c"/>'
    '<path d="M8 21h14l-2-5H10zM12 16l3-8 3 8" fill="#fff"/></svg>'
)

# Shrinks a headline until both lines fit, so long translations never overflow.
FIT = """
document.querySelectorAll('.t').forEach(function(t){
  var s=76; while(s>40 && [].some.call(t.children,function(e){return e.offsetWidth>864})) t.style.fontSize=(--s)+'px';
});
document.querySelectorAll('.r').forEach(function(r){
  var s=29; while(s>18 && r.scrollWidth>r.clientWidth) r.style.fontSize=(--s)+'px';
});
"""


def cover(ep: dict, lang: str) -> str:
    esc = html.escape
    rows = ""
    for row in ep["rows"]:
        left, right, *color = row[lang]
        rows += f'<div class="r"><span>{esc(left)}</span><em class="{color[0] if color else ""}">{esc(right)}</em></div>'
    first, second = ep["title"][lang]
    return (
        f'<div class="c"><i class="a"></i><i class="b"></i><div class="logo">{LOGO}Forgia</div>'
        f'<div class="ep">{esc(ep.get("badge") or ("Ep. " + ep["n"]))}</div>'
        f'<div class="t"><span>{esc(first)}</span><span>{esc(second)}</span></div>'
        f'<div class="w"><div class="bar"><b style="background:#ff5f57"></b><b style="background:#febc2e"></b>'
        f'<b style="background:#28c840"></b><span>{esc(ep["bar"])}</span></div>{rows}</div></div>'
    )


def find_browser() -> str:
    names = ["chrome", "google-chrome", "chromium", "msedge"]
    paths = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ]
    found = os.environ.get("CHROME") or next((p for p in map(shutil.which, names) if p), None)
    found = found or next((p for p in paths if Path(p).exists()), None)
    if not found:
        raise SystemExit("Chrome, Edge or Chromium not found: set CHROME to its path")
    return found


def main() -> None:
    data = json.loads((TOOLS / "covers.json").read_text(encoding="utf-8"))
    episodes = data["episodes"]
    items = []
    if data.get("trailer"):
        items.append(dict(data["trailer"], _kind="trailer"))
    items += [dict(e, _kind="ep") for e in episodes]
    browser = find_browser()
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for lang in LANGS:
            page, shot = Path(tmp) / f"{lang}.html", Path(tmp) / f"{lang}.png"
            body = "".join(cover(ep, lang) for ep in items)
            page.write_text(
                f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><body>{body}<script>{FIT}</script>',
                encoding="utf-8",
            )
            subprocess.run(
                [browser, "--headless", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={tmp}/profile",
                 f"--window-size={W},{H * len(items)}", f"--screenshot={shot}", page.as_uri()],
                check=True, stderr=subprocess.DEVNULL,
            )
            sheet = Image.open(shot).convert("RGB")
            for i, ep in enumerate(items):
                target = OUT / (f"trailer-{lang}.jpg" if ep["_kind"] == "trailer" else f"ep{ep['n']}-{lang}.jpg")
                sheet.crop((0, i * H, W, (i + 1) * H)).save(target, quality=84, progressive=True)
            print(lang, len(items), "covers")


if __name__ == "__main__":
    main()
