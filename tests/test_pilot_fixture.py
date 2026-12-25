"""Cross-check the independent pilot sample against published expected counts."""
import json
from pathlib import Path
import unittest
from shopfloor_insights.cli import read_records, analyze

ROOT = Path(__file__).resolve().parents[1]

class TestPilotFixture(unittest.TestCase):
    def test_expected_metrics(self):
        records, issues = read_records(ROOT / "examples" / "pilot-shift.csv")
        self.assertEqual(issues, {})
        actual = analyze(records, issues, 7)
        expected = json.loads((ROOT / "examples" / "pilot-expected.json").read_text(encoding="utf-8"))
        for field, value in expected.items():
            self.assertEqual(actual[field], value, field)
        self.assertEqual({v["fault"]:v["count"] for v in actual["pareto"]}, {"F-A":1, "F-B":1})
