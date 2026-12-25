import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from shopfloor_insights import __version__
from shopfloor_insights.cli import read_records, analyze

ROOT = Path(__file__).resolve().parents[1]

class PackageAndBenchmarkTests(unittest.TestCase):
    def test_same_oracle_as_javascript(self):
        rows, issues = read_records(ROOT / "benchmarks/ground-truth.csv")
        actual = analyze(rows, issues)
        oracle = json.loads((ROOT / "benchmarks/ground-truth-expected.json").read_text(encoding="utf-8"))
        for key, value in oracle.items():
            self.assertEqual(actual[key], value, key)

    def test_invocation_and_version(self):
        result = subprocess.run([sys.executable, "-m", "shopfloor_insights", "--version"], cwd=ROOT, capture_output=True, text=True, check=True)
        self.assertIn(__version__, result.stdout)
        with tempfile.TemporaryDirectory() as tmp:
            data = Path(tmp) / "test.csv"
            report = Path(tmp) / "report.html"
            subprocess.run([sys.executable, "-m", "shopfloor_insights", "generate", str(data), "--count", "5"], cwd=ROOT, check=True)
            result = subprocess.run([sys.executable, "-m", "shopfloor_insights", "analyze", str(data), "--report", str(report)], cwd=ROOT, capture_output=True, text=True, check=True)
            self.assertEqual(json.loads(result.stdout)["attempts"], 5)
            self.assertTrue(report.is_file())

    def test_generator_and_closed_form_counts(self):
        output = subprocess.check_output([sys.executable, str(ROOT / "benchmarks/run_benchmark.py"), "--count", "21"], cwd=ROOT, text=True)
        result = json.loads(output)
        self.assertEqual((result["attempts"], result["unique_units"], result["failed"], result["passed"]), (21, 11, 3, 18))

if __name__ == "__main__":
    unittest.main()
