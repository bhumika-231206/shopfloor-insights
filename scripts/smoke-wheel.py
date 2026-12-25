"""Verify an installed wheel from outside the source checkout (run after pip install)."""
import json
import os
import subprocess
import sys
import tempfile
import importlib.metadata
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    cwd = Path(tmp)
    installed = importlib.metadata.version("shopfloor-insights")
    cmd = [sys.executable, "-m", "shopfloor_insights"]
    result = subprocess.check_output(cmd + ["--version"], cwd=cwd, text=True).strip()
    assert result.endswith(installed), (result, installed)
    subprocess.run(cmd + ["generate", "sample.csv", "--count", "12"], cwd=cwd, check=True)
    result = subprocess.check_output(cmd + ["analyze", "sample.csv", "--report", "report.html", "--output", "summary.json"], cwd=cwd, text=True)
    assert json.loads(result)["attempts"] == 12
    assert json.loads((cwd / "summary.json").read_text(encoding="utf-8"))["attempts"] == 12
    assert (cwd / "report.html").is_file()
    console = Path(sys.executable).parent / ("shopfloor-insights.exe" if os.name == "nt" else "shopfloor-insights")
    if not console.is_file():
        # Standard POSIX virtualenv scripts are next to Python; for a system install, PATH can differ.
        import shutil
        found = shutil.which("shopfloor-insights")
        assert found, "Console entry point unavailable"
        console = Path(found)
    assert subprocess.check_output([str(console), "--version"], cwd=cwd, text=True).strip().endswith(installed)
print("Installed wheel, module entry point, console entry point and offline CSV/report smoke tests passed.")
