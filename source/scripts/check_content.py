"""Checks the site's words and pictures before a build.

Run from the project folder:  python3 scripts/check_content.py
Fails if a banned word or a dash appears in the content, or if a picture the site points to is missing.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = [ROOT / "src" / "content.ts", ROOT / "src" / "App.tsx"]
BANNED = ["Helm", "153"]


def main() -> int:
    problems = []
    for path in SOURCES:
        text = path.read_text(encoding="utf-8")
        for src in sorted(set(re.findall(r"images/[\w\-]+\.(?:jpg|png|mp4)", text))):
            if not (ROOT / "public" / src).exists():
                problems.append(f"{path.name}: missing picture {src}")
    content = SOURCES[0].read_text(encoding="utf-8")
    for word in BANNED:
        if re.search(rf"\b{re.escape(word)}\b", content):
            problems.append(f"content.ts: banned word {word!r}")
    for line_no, line in enumerate(content.splitlines(), 1):
        if "\u2013" in line or "\u2014" in line:
            problems.append(f"content.ts line {line_no}: contains a dash")
    for p in problems:
        print("PROBLEM:", p)
    print("content check passed" if not problems else f"{len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
