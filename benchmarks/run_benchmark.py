"""Generate and verify deterministic, fictional performance data without dependencies."""
import argparse
import csv
import json
import platform
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from time import perf_counter

# Also support direct execution from a source checkout without an installation.
ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
from shopfloor_insights.cli import FIELDS, read_records, analyze
from shopfloor_insights import __version__


def generate_fixture(path, count):
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(FIELDS)
        for i in range(count):
            fail = i % 10 == 0
            stamp = (start + timedelta(seconds=i)).isoformat(timespec="milliseconds").replace("+00:00", "Z")
            writer.writerow([f"A{i}", stamp, f"L{i % 6}", f"V{i % 3}", f"U{i // 2}", "FAIL" if fail else "PASS", "GENERIC" if fail else ""])


def run(path, count):
    generate_fixture(path, count)
    start = perf_counter()
    rows, issues = read_records(path)
    parsed = perf_counter()
    result = analyze(rows, issues)
    summarized = perf_counter()
    expected = {"attempts": count, "unique_units": (count + 1) // 2, "failed": (count + 9) // 10}
    expected["passed"] = count - expected["failed"]
    for key, value in expected.items():
        if result[key] != value:
            raise RuntimeError(f"Unexpected benchmark {key}: {result[key]} != {value}")
    if any(issues.values()):
        raise RuntimeError(f"Unexpected invalid data: {issues}")
    return {"version": __version__, "python": platform.python_version(), "platform": platform.system(), **expected, "bytes": path.stat().st_size, "parse_ms": round((parsed - start) * 1000, 3), "summarize_ms": round((summarized - parsed) * 1000, 3)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--count", type=int, default=100000)
    parser.add_argument("--csv", type=Path, help="Optional new CSV output; refuse overwriting an existing file.")
    parser.add_argument("--json", type=Path, help="Optional new JSON measurement output.")
    args = parser.parse_args()
    if not 1 <= args.count <= 300000:
        parser.error("Choose 1..300000 attempts")
    for path in (args.csv, args.json):
        if path is not None and path.exists():
            parser.error(f"Output already exists: {path}")
    if args.csv and args.json and args.csv.resolve() == args.json.resolve():
        parser.error("CSV and JSON output paths must differ")
    with tempfile.TemporaryDirectory() as tmp:
        result = run(args.csv or Path(tmp) / "benchmark.csv", args.count)
    output = json.dumps(result, indent=2) + "\n"
    if args.json:
        args.json.write_text(output, encoding="utf-8")
    print(output, end="")


if __name__ == "__main__":
    main()
