"""Build step for the portfolio's data and a content check.

1. Turns a heat cube recording (CSV from the MCU) into a small JSON file the site replays.
2. Resizes report figures so the page stays light.
3. Checks the site text against the rules for what may be said in public.

Usage:
    python scripts/build_data.py --csv path/to/2026-01-16.csv
    python scripts/build_data.py --images path/to/figures
    python scripts/build_data.py --check
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RECORDING_OUT = ROOT / "src" / "data" / "recording.json"
IMAGES_OUT = ROOT / "public" / "images"

# A reading at or above this is an open or unplugged channel on the MAX31855 (it reports 2047.75).
OPEN_CHANNEL = 1000.0
# Readings that jump more than this in one sample are treated as noise and held at the last value.
SPIKE_LIMIT = 15.0
MAX_FRAMES = 240


def parse_value(text: str) -> float | None:
    try:
        value = float(text)
    except ValueError:
        return None
    return None if value >= OPEN_CHANNEL else value


def build_recording(csv_path: Path) -> dict:
    with csv_path.open(newline="") as handle:
        rows = [row for row in csv.reader(handle) if len(row) > 1]
    if not rows:
        raise SystemExit(f"{csv_path} has no readings")

    width = max(len(row) for row in rows) - 1
    columns = [[parse_value(row[i + 1]) if len(row) > i + 1 else None for row in rows] for i in range(width)]
    # Keep channels that were plugged in for most of the recording.
    active = [i for i, col in enumerate(columns) if sum(v is not None for v in col) > len(rows) * 0.5]

    cleaned: list[list[float]] = []
    last = [next((v for v in columns[i] if v is not None), 20.0) for i in active]
    for r in range(len(rows)):
        frame = []
        for k, i in enumerate(active):
            value = columns[i][r]
            if value is None or abs(value - last[k]) > SPIKE_LIMIT:
                value = last[k]
            last[k] = value
            frame.append(round(value, 2))
        cleaned.append(frame)

    step = max(1, len(cleaned) // MAX_FRAMES)
    times = [rows[r][0] for r in range(0, len(rows), step)]
    frames = cleaned[::step]
    flat = [v for frame in frames for v in frame]
    return {
        "source": csv_path.name,
        "channels": [i + 1 for i in active],
        "times": times,
        "frames": frames,
        "min": min(flat),
        "max": max(flat),
    }


def resize_images(folder: Path, longest: int = 1200) -> None:
    from PIL import Image  # only needed for this step

    IMAGES_OUT.mkdir(parents=True, exist_ok=True)
    for path in sorted(folder.iterdir()):
        if path.suffix.lower() not in {".png", ".jpg", ".jpeg"}:
            continue
        image = Image.open(path)
        image.thumbnail((longest, longest))
        out = IMAGES_OUT / path.name
        if out.suffix.lower() in {".jpg", ".jpeg"}:
            image = image.convert("RGB")
        image.save(out, quality=85)
        print(f"resized {path.name} -> {image.size}")


# Things that must never appear on the public site.
BANNED = [
    (re.compile(r"\bHelm\b"), "the Argus assistant is never named"),
    (re.compile(r"\b153\b"), "the 153 tests were AI written; leave them out"),
    (re.compile(r"[\u2013\u2014]"), "no en or em dashes in the text"),
]


def check_content() -> int:
    problems = 0
    for path in [ROOT / "src" / "content.ts", ROOT / "index.html"]:
        for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
            for pattern, reason in BANNED:
                if pattern.search(line):
                    problems += 1
                    print(f"{path.name}:{number}: {reason}: {line.strip()[:90]}")
    print("content check passed" if problems == 0 else f"{problems} problem(s)")
    return problems


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--csv", type=Path, help="heat cube recording to convert")
    parser.add_argument("--images", type=Path, help="folder of figures to resize into public/images")
    parser.add_argument("--check", action="store_true", help="check the site text")
    args = parser.parse_args()

    if args.csv:
        recording = build_recording(args.csv)
        RECORDING_OUT.parent.mkdir(parents=True, exist_ok=True)
        RECORDING_OUT.write_text(json.dumps(recording, separators=(",", ":")))
        print(f"{len(recording['frames'])} frames, {len(recording['channels'])} channels -> {RECORDING_OUT}")
    if args.images:
        resize_images(args.images)
    if args.check:
        sys.exit(1 if check_content() else 0)
    if not (args.csv or args.images or args.check):
        parser.print_help()


if __name__ == "__main__":
    main()
