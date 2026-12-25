# Shopfloor Insights: engineering guide

Shift-aware production test analysis with first/latest unit yields, variant summaries and portable reports.

## 1. Run a fictional shift report

Requires Python 3.10+. From the repository root:

```sh
python shopfloor.py generate sample.csv --count 240 --seed 42
python shopfloor.py analyze sample.csv --day-start 7 --report report.html --output summary.json
python -m unittest discover -s tests
```

Open `report.html` and compare hourly activity to fault ranking. `summary.json` is machine-readable. Use `--line DEMO-A --variant X` to limit the valid records before aggregation. Input-quality counts refer to the entire file before filtering.

## 2. Input contract

CSV fields: attempt_id, timestamp, line, variant, unit_id, outcome, fault. All identifiers are strings. Timestamps require an offset (e.g. 2026-01-01T07:00:00Z). Outcomes must be PASS or FAIL. Missing failure labels become UNCLASSIFIED. Duplicate attempt IDs keep the first valid row; repeated attempts with distinct IDs are retained.

## 3. Interpret the metrics

Attempt pass rate = passed attempts / valid attempts. First-pass yield = units whose chronologically first recorded attempt passed / distinct units. Latest-pass yield uses the last recorded attempt. A tie is ordered by attempt_id. Unit identity is the unit_id, assumed globally unique; use a stable composite identifier if serials repeat across stations. Retested units have more than one recorded attempt. These describe the supplied observation window, not lifetime history or OEE. The line/variant breakdown counts attempts, not unique units.

Two 12-hour UTC shifts are anchored to day-start hour (0–23), including overnight boundaries. Hourly bars use one common denominator (largest hourly count). Fault Pareto ranks failure counts and cumulative share; no causal conclusion is implied.

## 4. Troubleshooting

Empty filters return zero counts and null percentages. Invalid rows and duplicate IDs are reported rather than silently treated as pass. Reports and JSON files can contain input labels; keep authorized real reports local.

## Contribution and privacy

Use only authorized input. Keep real personal, employer and participant records out of issues, pull requests and sample datasets. Reproduce bugs using invented data, include the release version and exact command, and verify changes with the supplied tests. This tool is not certified to make product-release, safety or financial decisions.
