# Shopfloor Insights: engineering guide

Shift-aware production test analysis with first/latest unit yields, variant summaries and portable reports.

## Browser quick start (v0.3.0)

1. [Open the live dashboard](https://faresnov.com/open-source/shopfloor-app) or download the HTML asset from Releases. No server processing, CDN libraries, or persistent storage is required.
2. The default dataset is explicitly synthetic. Examine the KPI cards; choose a line or variant and notice that first/latest pass rates are recalculated from that selection.
3. Download the header template, populate it with authorized test records, then select the CSV. UTF-8, comma-separated, optional UTF-8 BOM, quoted commas, doubled quotes and quoted newlines are supported. Max file size 25 MB. Header names are case-sensitive; extra columns are permitted; uneven rows are invalid. Malformed quoting or missing/duplicate headers stops import; previous analysis remains visible.
4. Choose inclusive UTC From and Through dates; day-shift starts at the selected UTC hour. Two 12-hour shifts are used. A shift can span UTC midnight.
5. Export summary JSON (the metrics and grouped aggregates) or grouped CSV (attempt counts and pass rates by hour, shift, line and variant). Formula-like labels are prefixed with an apostrophe in CSV exports. Exports can contain confidential labels; manage them under your organization's policies.

Use ISO 8601 timestamps with seconds and a numeric timezone offset or Z; browser timestamps are millisecond resolution (the CLI may retain finer precision). Labels must not contain real identifiers in public examples. For large files, split into relevant observation windows; unit yields then describe each window, not merged lifetime history.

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

### Python CLI column mapping

Use `--mapping path/to/mapping.json` with the installed `shopfloor-insights analyze` command (or `python shopfloor.py analyze` from the checkout). The JSON object must assign every canonical CSV field to a distinct, existing header. Header names are case-sensitive after trimming surrounding whitespace. Duplicate headers, duplicate mapping keys, unknown or missing fields, empty assignments, malformed CSV and rows with too few or too many columns are rejected before reports are written. Extra named columns are allowed; canonical CSVs still work without a mapping.

Try the fictional [alternate headers](../examples/alternate-headers.csv) and [mapping](../examples/alternate-mapping.json):

```sh
shopfloor-insights analyze examples/alternate-headers.csv --mapping examples/alternate-mapping.json --output summary.json
```

No changes to the browser mapping panel or the analytics metrics are needed.


## 3. Interpret the metrics

Attempt pass rate = passed attempts / valid attempts. First-pass yield = units whose chronologically first recorded attempt passed / distinct units. Latest-pass yield uses the last recorded attempt. A tie is ordered by attempt_id. Unit identity is the unit_id, assumed globally unique; use a stable composite identifier if serials repeat across stations. Retested units have more than one recorded attempt. These describe the supplied observation window, not lifetime history or OEE. The line/variant breakdown counts attempts, not unique units.

Two 12-hour UTC shifts are anchored to day-start hour (0–23), including overnight boundaries. Hourly bars use one common denominator (largest hourly count). Fault Pareto ranks failure counts and cumulative share; no causal conclusion is implied.

### Worked examples for the browser tests

The fictional cases in `web/analytics.test.mjs` use a 07:00 UTC day start.

- **Overnight retest.** Unit U fails at 05:29 (+05:30) on January 2 and passes at 20:31 (−03:30) on January 1. In UTC these are January 1 at 23:59 and January 2 at 00:01, both in the January 1 night shift. Unit V passes at 12:45 (+05:45), exactly 07:00 UTC on January 2. Two of three attempts pass (66.67%). One of two units passes first time (50%) and both pass on their latest attempt (100%).
- **Duplicate across variants.** Attempt a fails on X and is then repeated as a pass on Y. Only the first occurrence counts. A separate attempt b passes on Y, leaving one failure, one pass (50%) and one duplicate.

## 4. Troubleshooting

Empty filters return zero counts and null percentages. Invalid rows and duplicate IDs are reported rather than silently treated as pass. Reports and JSON files can contain input labels; keep authorized real reports local.

## Contribution and privacy

Use only authorized input. Keep real personal, employer and participant records out of issues, pull requests and sample datasets. Reproduce bugs using invented data, include the release version and exact command, and verify changes with the supplied tests. This tool is not certified to make product-release, safety or financial decisions.


## v1.0 browser engineering workspaces

See [Quick start](QUICKSTART.md) for the additional unit history, I-MR measurement and OEE/loss inputs, formulas, examples and limitations. These modules are independent of the test summary, never derive cycle time or OEE from the test cadence, and are not part of the Python CLI. Browser exports identify their source and filter scope. Use approved data and validate calculations before operational use.

