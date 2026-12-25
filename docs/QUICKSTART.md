# Shopfloor Insights v1.3 — quick start

## Open the app

1. Visit https://faresnov.com/open-source/shopfloor-app or download `shopfloor-insights.html` from the GitHub release and open it locally in a modern browser. No account or external dependency is necessary. External navigation links require internet access.
2. Windows users may optionally extract the release ZIP and open `Launch.cmd`. `Install.cmd` copies the static app, documentation and examples to `%LOCALAPPDATA%\Faresnov\Shopfloor Insights` and creates a Start menu shortcut. No administrative access is requested. Review scripts before running them; use the HTML directly if policy blocks scripts. `Uninstall.cmd` removes the app's named files and shortcut, not your reports. Installation is optional; the package is not a signed native executable.
3. The workspaces for test analytics, SPC and OEE use independent datasets. On launch, the dashboard loads fictional samples; replace each applicable sample with approved data before reporting it. Files are processed in memory and are not transmitted by the app. Raw files stay in memory. Explicitly save aggregate historical captures if you want local browser persistence; export JSON backups.

## Test analytics and traceability (CSV / XLSX)

Use `examples/demo.csv` or download a header template. Required columns: `attempt_id,timestamp,line,variant,unit_id,outcome,fault`. Use unique attempt IDs and globally unique unit IDs; `PASS` or `FAIL`; valid ISO timestamps with offsets. A failed test without a fault is classified UNCLASSIFIED. Invalid rows and duplicate attempt IDs are excluded and counted. The first valid duplicate is retained; fix source records instead of treating the cleaning result as authoritative.

Apply line, variant, UTC dates and day start. Review the group charts, quality counts and first/latest-pass yield. A unit first observed in the window is not necessarily a first-ever test. The unit history tool searches the full valid import, not the selected filter window, and lists the latest 300 attempts if the history is longer. Export JSON or spreadsheet-safe group CSV. Try https://faresnov.com/journal-first-pass-yield for a four-attempt worked example.

## Statistical process control (CSV)

Load `examples/measurements.csv` (fictional cycle time in seconds) or input `sequence,value`. Supply one homogeneous process output in a single unit, in chronological order; positive distinct integer sequence IDs and finite numeric values only. Records are sorted by sequence; gaps in measurement history are your responsibility. All records must be valid. With ordered values x, moving ranges are absolute adjacent differences. Individuals center = mean(x); limits = mean ± 2.66 × average moving range. MR center = average moving range; limits = 0 and 3.267 × average moving range. A point strictly outside its calculated limits is flagged. Charts show the last 180 observations; counts and JSON cover every valid observation (max 50,000). Fewer than 20 observations produce a preliminary warning; zero variation collapses limits. Do not treat estimated limits as specification limits, process capability, product approval or proof that a process is under control. Establish a suitable stable baseline and review other patterns independently.

## Overall equipment effectiveness (manual inputs and loss CSV)

Define a single planned production interval and consistent product/ideal cycle, not retested attempts. Enter planned minutes (excluding scheduled breaks per your reporting convention), unplanned downtime minutes included in that planned interval, ideal seconds per piece, total distinct pieces and good distinct pieces. Use first-time good output for conventional OEE quality; do not count retests as pieces.

| Metric | Formula |
| --- | --- |
| Runtime | planned minutes − downtime minutes |
| Availability | runtime / planned minutes |
| Performance | ideal cycle seconds × total / runtime seconds |
| Quality | good / total |
| OEE | ideal seconds × good / planned seconds; equals A × P × Q when denominators are defined |
| Effective cycle time | runtime seconds / total (aggregate, not measured individual cycles) |
| Throughput | total / planned hours |

Fictional example: 480 planned min, 60 downtime min, 30 ideal s, 760 total, 740 good: availability 87.50%, performance 90.48%, quality 97.37%, OEE 77.08%, effective cycle 33.16 s, throughput 95 pieces/h. A 0-output interval has undefined quality and 0 OEE; zero runtime has undefined performance. Values >100% are not clipped; investigate inappropriate ideal cycles or counts. The supplied `examples/downtime.csv` requires `reason,minutes` and totals 60 minutes. Loss intervals must be mutually exclusive in the same time period; overlapping intervals cannot be determined from these aggregated records. Click **Use sum as downtime input**, then recalculate.

## Reports and data handling

- **Print / save PDF** opens your browser's print dialog, with formatted metrics, selected test scope and all module labels. Choose Save as PDF if available. It is a client-generated report, not a formal quality record.
- JSON export for test, SPC and OEE provides source context and calculated metrics. The test module also exports group CSV. Full records are not exported as a traceability database.
- Test CSV maximum 25 MB, SPC/loss CSV maximum 5 MB and 50,000 rows. Large inputs may use significant memory or take longer to render. Split by reporting window when needed.
- Local-first means the app does not upload file content or collect telemetry. Browser extensions, managed computers, downloads, print destinations and external links are outside the app's control. Never upload proprietary data to GitHub or other public channels.

This independent MIT-licensed analysis tool uses synthetic examples and is not a certified quality, process-safety, equipment-control or product-release system.


### SPC spreadsheet export (v1.1.0)

After importing or loading the fictional measurement sample, select **Export SPC CSV**. One row per ordered measurement includes the individuals centerline and limits, crossing flag, adjacent moving range and range limits/flag. The first observation has no prior moving range, so those two cells are blank. Use these values to reproduce the I-MR plot in a spreadsheet; they are not acceptance limits.


## Import wizard and comparison (v1.2)

Open **Map columns · CSV or Excel (.xlsx)**, choose a UTF-8 comma-delimited CSV or a supported .xlsx workbook and worksheet, and inspect the first row. Assign each required semantic field to a unique source column. The wizard preserves quoted fields, refuses ragged rows or ambiguous headers, and passes mapped records through the same existing validator. XLSX uses stored text, numbers and available formula caches without evaluating formulas. Use text for IDs with leading zeros. Opt in to treating numeric timestamp cells as Excel serials in UTC, including the workbook's 1900/1904 date system. ISO text timestamps require offsets. Legacy .xls, .xlsm, encrypted, malformed and oversized files are unsupported. No timestamp or outcome guessing is performed.

After filtering a nonempty view, click **Capture baseline**, then adjust the filter or import another data file. Click **Compare current view** to show count differences and percentage-point changes. Use **Export comparison JSON** for a reproducible record of both scopes. Baseline data stays in memory; refreshing clears it. Compare similar populations and definitions and independently validate the data. This is descriptive, not a causal test.

## v1.3 advanced workflows

- [Advanced analytics guide](ADVANCED_ANALYTICS.md): use Excel selection, historical captures, anomaly screening, report builder and exports.
- [Industrial case studies](CASE_STUDIES.md): reproduce three fictional benchmarks. Use **Load case** in the application or download the case CSV from the release.

