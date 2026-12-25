# Shopfloor Insights

[![Automated release](https://github.com/faresnov/shopfloor-insights/actions/workflows/release.yml/badge.svg)](https://github.com/faresnov/shopfloor-insights/actions/workflows/release.yml) [![Releases](https://img.shields.io/github/v/release/faresnov/shopfloor-insights?include_prereleases)](https://github.com/faresnov/shopfloor-insights/releases)

Independent, open-source Python demonstration of production test-data analytics. Designed for explaining manufacturing engineering concepts using **fictional** records; it is not an employer production system.

## Why it exists
Test logs may contain multiple attempts, duplicated records and events crossing shift boundaries. This example illustrates data normalization, repeated-attempt handling, hourly counts, shift-aware aggregation, and Pareto-style fault ranking.

## Quick start
Python 3.10+; no external dependencies.

```sh
python shopfloor.py generate sample.csv --count 240
python shopfloor.py analyze sample.csv --report report.html
python -m unittest discover -s tests
```

Open report.html in a browser for a portable, responsive report with hourly pass/fail bars, fault ranking and data-quality counts.

## Input contract
CSV headers: attempt_id,timestamp,line,variant,unit_id,outcome,fault. Use an ISO 8601 timestamp with a UTC offset. Outcome is PASS or FAIL. The first valid attempt ID is kept; duplicate IDs and invalid rows are counted and excluded. Multiple attempts for a unit otherwise remain distinct. Two configurable 12-hour shifts are grouped using UTC, default 07:00/19:00; night shift belongs to the day it starts. The sample data is generated from a deterministic seed.

No actual equipment records, employer data, credentials, product identifiers or production metrics are included. The report is informational and does not implement equipment control or product-release decisions.

Fares Al-Shubeilat · [faresnov.com](https://faresnov.com) · MIT

## Versioned release & technical guide

- [Download source releases](https://github.com/faresnov/shopfloor-insights/releases)
- [Engineering tutorial and input/output reference](docs/ENGINEERING_GUIDE.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)

Current source version: **v0.2.0**.
