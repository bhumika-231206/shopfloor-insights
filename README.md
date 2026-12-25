# Shopfloor Insights

**Make sense of manufacturing test logs — without uploading them.**

[![Release](https://img.shields.io/github/v/release/faresnov/shopfloor-insights)](https://github.com/faresnov/shopfloor-insights/releases/latest) [![Tests](https://github.com/faresnov/shopfloor-insights/actions/workflows/tests.yml/badge.svg)](https://github.com/faresnov/shopfloor-insights/actions/workflows/tests.yml) [![MIT](https://img.shields.io/badge/license-MIT-176b5b)](LICENSE)

An independent, local-first engineering tool for analyzing end-of-line and other production test CSV files. Designed for manufacturing, quality, controls and process engineers. No backend, account, external libraries or upload required.

**[Launch the interactive dashboard](https://faresnov.com/open-source/shopfloor-app)** · [Download offline HTML](https://github.com/faresnov/shopfloor-insights/releases/latest/download/shopfloor-insights.html) · [Engineering guide](docs/ENGINEERING_GUIDE.md) · [Contribute](CONTRIBUTING.md)

## Analyze in three steps

1. Open the dashboard and explore its fictional sample. Or download the standalone HTML and open it offline.
2. Import a CSV with the documented seven columns; filter by line, variant or dates and configure the UTC shift start.
3. Compare first-pass and latest-pass unit yield, hourly pass/fail, retested units, fault Pareto and data quality; export grouped CSV or JSON.

| Question | Tool |
| --- | --- |
| Are units passing on their first recorded attempt? | First-pass and latest-pass yield |
| Which fault labels dominate failures? | Fault Pareto with cumulative share |
| Do shifts or lines behave differently? | UTC shift and line breakdown |
| Are repeated records skewing counts? | Duplicate/invalid row audit |
| Can a colleague reproduce the analysis locally? | Portable HTML, Python CLI and synthetic fixtures |

## Input contract
```csv
attempt_id,timestamp,line,variant,unit_id,outcome,fault
A-001,2026-01-01T07:00:00Z,DEMO-A,X,U-001,FAIL,F-A
A-002,2026-01-01T07:10:00Z,DEMO-A,X,U-001,PASS,
```
These are invented records. Use globally unique unit IDs and distinct attempt IDs. All timestamps require a timezone offset. The browser app uses millisecond resolution; see [technical guide](docs/ENGINEERING_GUIDE.md).

## Python CLI (optional)
Python 3.10+, standard library only.

```sh
python shopfloor.py generate sample.csv --count 240
python shopfloor.py analyze sample.csv --day-start 7 --report report.html --output summary.json
python -m unittest discover -s tests
```

## Develop the browser app
Node.js 20+; no npm dependencies.

```sh
node --test web/analytics.test.mjs
node scripts/build-browser.mjs
```
Open `dist/shopfloor-insights.html` directly in your browser. The build embeds CSS, JavaScript and fictional sample data. Automated tests check parsing, shift boundaries, retests and agreement with the Python summary.

## Documentation and support
- [Engineering tutorial, metrics and limitations](docs/ENGINEERING_GUIDE.md)
- [Worked example: first-pass yield vs. attempt pass rate](https://faresnov.com/journal-first-pass-yield) · [download the fictional CSV](https://faresnov.com/open-source/yield-tutorial-sample.csv)
- [Roadmap and contribution opportunities](docs/ROADMAP.md)
- [Releases](https://github.com/faresnov/shopfloor-insights/releases) · [Changelog](CHANGELOG.md) · [Issues](https://github.com/faresnov/shopfloor-insights/issues)

Shopfloor Insights is not connected to real equipment, and is not a certified product-release, process-safety or control system. It has no employer data. Never upload confidential CSVs or reports to issues. Review permissions before using your own data.

Developed by [Fares Al-Shubeilat](https://faresnov.com/) · MIT license.
