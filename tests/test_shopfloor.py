import csv
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
import shopfloor as s

class TestAnalysis(unittest.TestCase):
    def test_shift_boundary(self):
        self.assertEqual(s.shift_key(datetime(2026,1,2,2,tzinfo=timezone.utc)), "2026-01-01 / night")
        self.assertEqual(s.shift_key(datetime(2026,1,2,7,tzinfo=timezone.utc)), "2026-01-02 / day")
        self.assertEqual(s.shift_key(datetime(2026,1,2,19,tzinfo=timezone.utc)), "2026-01-02 / night")
    def test_demo_and_report(self):
        with tempfile.TemporaryDirectory() as d:
            data=Path(d)/"test.csv"; report=Path(d)/"report.html"
            s.generate(data,120)
            rows,errors=s.read_records(data)
            summary=s.analyze(rows,errors)
            self.assertEqual(summary["attempts"],120)
            self.assertEqual(summary["passed"]+summary["failed"],120)
            self.assertEqual(summary["pareto"][-1]["cumulative_pct"],100)
            s.render(summary,report)
            self.assertIn("synthetic",report.read_text(encoding="utf-8"))
    def test_duplicate_and_invalid(self):
        with tempfile.TemporaryDirectory() as d:
            data=Path(d)/"test.csv"
            with data.open("w",newline="",encoding="utf-8") as f:
                w=csv.writer(f);w.writerow(s.FIELDS)
                r=["x","2026-01-01T07:00:00+00:00","DEMO","V","U","FAIL","generic"]
                w.writerow(r);w.writerow(r);w.writerow(["y","bad","DEMO","V","W","PASS",""])
            rows,issues=s.read_records(data)
            self.assertEqual(len(rows),1)
            self.assertEqual(issues,{"duplicate_attempt_id":1,"invalid_row":1})
    def test_retest_yields_and_empty_metrics(self):
        records = [dict(attempt_id="2",timestamp=datetime(2026,1,1,8,tzinfo=timezone.utc),line="A",variant="X",unit_id="U",outcome="PASS",fault=""),
                   dict(attempt_id="1",timestamp=datetime(2026,1,1,7,tzinfo=timezone.utc),line="A",variant="X",unit_id="U",outcome="FAIL",fault="F")]
        report=s.analyze(records)
        self.assertEqual(report["first_pass_pct"],0)
        self.assertEqual(report["latest_pass_pct"],100)
        self.assertEqual(report["retested_units"],1)
        self.assertEqual(report["by_variant"]["X"],{"PASS":1,"FAIL":1})
        self.assertIsNone(s.analyze([])["first_pass_pct"])
        self.assertEqual(s.shift_key(datetime(2026,1,2,6,tzinfo=timezone.utc),18),"2026-01-01 / night")
if __name__=="__main__": unittest.main()
