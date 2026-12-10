#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Vigilbook 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 241)
CARD = (248, 250, 250)
INK = (22, 25, 26)
DEEP = (31, 70, 87)
DEEP2 = (58, 99, 115)
MUT = (72, 79, 80)
FAINT = (89, 96, 95)
RULE = (207, 216, 216)
SIGNAL = (138, 47, 58)
SIGNAL_SOFT = (243, 224, 226)

NAME = "Vigilbook"
SUB = "법정감염병 신고·역학조사 대장"
HEAD_1 = "신고가 하루를 넘기면,"
HEAD_2 = "조사도 하루를 잃는다"
CHIPS = [("12", "표본 사례"), ("8", "판정 신호"), ("27", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Vigilbook">\n'
    '<rect width="64" height="64" rx="13" fill="#1f4657"/>\n'
    '<rect x="12" y="13" width="30" height="38" rx="3" fill="#d9e5ea"/>\n'
    '<path d="M18 22h18M18 28h18M18 34h12" stroke="#1f4657" stroke-width="2" stroke-linecap="round"/>\n'
    '<path d="M18 43l3 3 5-6" fill="none" stroke="#1f4657" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '<circle cx="45" cy="42" r="10" fill="#8a2f3a"/>\n'
    '<path d="M45 36v7l4 3" stroke="#f3e0e2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(232, 236, 236))
    d.ellipse([-260, -260, 520, 300], fill=(230, 235, 236))
    d.ellipse([840, -180, 1480, 320], fill=(240, 230, 231))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((82, 77), "VB", font=sans(24), fill=(217, 229, 234))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "the day the clock starts", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(64), fill=INK)
    d.text((74, 262), HEAD_2, font=serif(60), fill=DEEP)

    body = "1급 즉시 · 2·3급 24시간 · 4급 7일 · 선구두신고 · 역학조사"
    d.text((78, 360), body, font=sans(22), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 185

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(212, 176, 180), width=1)
    d.text((W - 300, 462), "표본 75.7 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 19건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/vigilbook", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        di.rounded_rectangle([size * 0.16, size * 0.16, size * 0.64, size * 0.84], radius=max(1, size // 24),
                             fill=(217, 229, 234, 255))
        for k in range(3):
            yy = size * (0.31 + 0.10 * k)
            di.line([(size * 0.25, yy), (size * 0.55, yy)], fill=DEEP + (255,), width=max(1, size // 40))
        di.line([(size * 0.25, size * 0.64), (size * 0.31, size * 0.70), (size * 0.42, size * 0.57)],
                fill=DEEP + (255,), width=max(2, size // 34))
        di.ellipse([size * 0.55, size * 0.53, size * 0.92, size * 0.90], fill=SIGNAL + (255,))
        di.line([(size * 0.735, size * 0.62), (size * 0.735, size * 0.745)], fill=(243, 224, 226, 255), width=max(2, size // 34))
        di.line([(size * 0.735, size * 0.745), (size * 0.80, size * 0.80)], fill=(243, 224, 226, 255), width=max(2, size // 34))
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
