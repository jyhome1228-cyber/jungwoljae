#!/usr/bin/env python3
from __future__ import annotations

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
errors: list[str] = []

CANONICAL_NAV = [
    ("./ohaeng.html", "오행"),
    ("./fortune.html", "오늘의 운세"),
    ("./tomorrow.html", "내일의 운세"),
    ("./relationship.html", "인연"),
    ("./compatibility.html", "궁합"),
    ("./work-money.html", "일·재물"),
    ("./guide.html", "정월도감"),
    ("./talisman.html", "정월부적"),
    ("./lucky-number.html", "행운의 숫자"),
    ("./important-day.html", "중요한 날"),
    ("./moving-day.html", "이사 택일"),
    ("./about.html", "소개"),
]

app = (ROOT / "app.js").read_text(encoding="utf-8")
shell = (ROOT / "service-shell.js").read_text(encoding="utf-8")

# The ordinary app runtime and the lightweight stable-service runtime must expose
# exactly the same user-facing primary navigation set.
for href, label in CANONICAL_NAV:
    for filename, source in (("app.js", app), ("service-shell.js", shell)):
        if href not in source or label not in source:
            errors.append(f"{filename}: missing canonical nav item {label} ({href})")

# Guest-first static header: no retired member navigation or competing runtime.
for page_name in ("index.html","fortune.html","tomorrow.html","fortune-result.html","saju.html","saju-result.html","compatibility.html","compatibility-report.html","annual.html","annual-result.html","work-money.html","work-money-result.html","guide.html","guide-result.html"):
    text = (ROOT / page_name).read_text(encoding="utf-8")
    header = re.search(r'<header\b[^>]*>.*?</header>', text, re.S)
    if not header or 'jw2-header' not in header.group():
        errors.append(f"{page_name}: missing current shared header")
        continue
    for item in ("annual", "fortune", "tomorrow", "saju", "compatibility", "guide", "ohaeng", "work-money", "relationship", "lucky-number", "important-day", "moving-day", "talisman"):
        if f'href="./{item}.html"' not in header.group():
            errors.append(f"{page_name}: missing reading link {item}")
    if "reviews.html" in header.group():
        errors.append(f"{page_name}: retired reviews link in guest navigation")
    if not re.search(r'logo\.svg', header.group()):
        errors.append(f"{page_name}: missing brand logo")
    if re.search(r'href=["\'][^"\']*(?:login|signup|mypage|archive)\.html', header.group()):
        errors.append(f"{page_name}: retired member link in public header")
    if re.search(r'<script[^>]+src=["\']\./(?:app|service-shell)\.js', text):
        errors.append(f"{page_name}: competing legacy runtime")
    if not re.search(r'<link[^>]+rel=["\']icon["\']', text):
        errors.append(f"{page_name}: missing static favicon")

# Every public service linked from the canonical navigation must exist.
for href, label in CANONICAL_NAV:
    target = ROOT / href.removeprefix("./")
    if not target.exists():
        errors.append(f"navigation target missing: {label} -> {href}")

print(f"Header QA checked {len(CANONICAL_NAV)} canonical navigation items and 14 guest-first pages")
for item in errors:
    print(f"ERROR: {item}")
print(f"Header QA summary: {len(errors)} error(s)")
sys.exit(1 if errors else 0)
