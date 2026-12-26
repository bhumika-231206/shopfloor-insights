import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from shopfloor_insights import cli as shopfloor

ROOT = Path(__file__).resolve().parents[1]
ALTERNATE = ROOT / "examples/alternate-headers.csv"
MAPPING = ROOT / "examples/alternate-mapping.json"
CANONICAL = (
    "attempt_id,timestamp,line,variant,unit_id,outcome,fault\n"
    'TRY-1,2026-01-01T07:05:00Z,DEMO-A,X,UNIT-1,FAIL,"F-1, generic"\n'
    "TRY-2,2026-01-01T08:00:00Z,DEMO-A,X,UNIT-1,PASS,\n"
    "TRY-3,2026-01-01T19:20:00Z,DEMO-B,Y,UNIT-2,PASS,\n"
)


class TestColumnMapping(unittest.TestCase):
    def test_alternate_records_and_cli_summary_match_canonical(self):
        with tempfile.TemporaryDirectory() as tmp:
            canonical = Path(tmp) / "canonical.csv"
            canonical.write_text(CANONICAL, encoding="utf-8")
            mapping = json.loads(MAPPING.read_text(encoding="utf-8"))
            expected = shopfloor.read_records(canonical)
            self.assertEqual(shopfloor.read_records(ALTERNATE, mapping), expected)
            run = self.run_cli(MAPPING)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertEqual(json.loads(run.stdout), shopfloor.analyze(*expected))

    def test_rejects_incomplete_duplicate_and_unknown_assignments(self):
        mapping = json.loads(MAPPING.read_text(encoding="utf-8"))
        incomplete = {field: value for field, value in mapping.items() if field != "fault"}
        cases = [
            (incomplete, "Assign a column for: fault"),
            ({**mapping, "fault": 4}, "Assign a column for: fault"),
            ({**mapping, "fault": ""}, "Assign a column for: fault"),
            ({**mapping, "fault": mapping["line"]}, "different CSV column"),
            ({**mapping, "fault": "Absent"}, "CSV column not found: Absent"),
            ({**mapping, "extra": "Notes"}, "Unknown fields: extra"),
        ]
        for assignment, error in cases:
            with self.subTest(assignment=assignment), self.assertRaisesRegex(ValueError, error):
                shopfloor.read_records(ALTERNATE, assignment)

    def test_rejects_ambiguous_headers(self):
        with tempfile.TemporaryDirectory() as tmp:
            csv_path = Path(tmp) / "duplicate.csv"
            csv_path.write_text(CANONICAL.replace(",fault\n", ", line \n", 1), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Duplicate column names"):
                shopfloor.read_records(csv_path)

    def test_cli_rejects_duplicate_mapping_keys_and_non_object(self):
        with tempfile.TemporaryDirectory() as tmp:
            file = Path(tmp) / "mapping.json"
            for contents, error in [
                ('{"line":"Station","line":"Serial"}', "Duplicate mapping field: line"),
                ("null", "Column mapping must be a JSON object"),
                ("[]", "Column mapping must be a JSON object"),
                ("{", "Expecting property name"),
            ]:
                with self.subTest(contents=contents):
                    file.write_text(contents, encoding="utf-8")
                    run = self.run_cli(file)
                    self.assertEqual(run.returncode, 2)
                    self.assertIn(error, run.stderr)
                    self.assertEqual(run.stdout, "")

    def test_rejects_uneven_and_malformed_csv_without_outputs(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "input.csv"
            output = Path(tmp) / "summary.json"
            report = Path(tmp) / "report.html"
            header, row, *_ = CANONICAL.splitlines()
            for bad in (row + ",extra", row.rsplit(",", 2)[0], row + ',"unterminated'):
                with self.subTest(bad=bad):
                    source.write_text(header + "\n" + bad + "\n", encoding="utf-8")
                    run = subprocess.run(
                        [sys.executable, "-m", "shopfloor_insights", "analyze", str(source),
                         "--report", str(report), "--output", str(output)],
                        cwd=ROOT, capture_output=True, text=True, check=False, timeout=10,
                    )
                    self.assertEqual(run.returncode, 2)
                    self.assertEqual(run.stdout, "")
                    self.assertFalse(output.exists())
                    self.assertFalse(report.exists())

    def test_bom_and_whitespace_header(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "input.csv"
            source.write_text(CANONICAL.replace("attempt_id,", " attempt_id ,", 1), encoding="utf-8-sig")
            self.assertEqual(shopfloor.read_records(source), shopfloor.read_records(
                ALTERNATE, json.loads(MAPPING.read_text(encoding="utf-8"))))

    @staticmethod
    def run_cli(mapping):
        return subprocess.run(
            [sys.executable, "-m", "shopfloor_insights", "analyze", str(ALTERNATE), "--mapping", str(mapping)],
            cwd=ROOT, capture_output=True, text=True, check=False, timeout=10,
        )
