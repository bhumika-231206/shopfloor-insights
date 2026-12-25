# Advanced analytics — v1.3

## Excel test-log import

1. Download the example XLSX from the release or extract examples/shopfloor-example.xlsx from the Windows package. Browse to the application home, select the workbook in either file picker, and choose **Test results** or **Second example**.
2. The first nonempty row must contain 7–200 unique nonblank headers. Map each required semantic field to a distinct column; canonical names are preselected. Required fields are attempt_id, timestamp, line, variant, unit_id, outcome (PASS/FAIL), fault.
3. Preserve IDs with leading zeros by using Excel text cells. Numeric cells are read as stored, not by number-format appearance. ISO text timestamps must contain a timezone offset. For Excel numeric timestamps, opt in to interpreting serials as UTC. Excel date systems 1900 and 1904 are recognized; fictitious 1900-02-29 is rejected. No local timezone is inferred.
4. Validate and import. Examine excluded invalid rows, duplicate attempt IDs, and any formula cells. Formula values are cached results only; missing cached values are blank, and no formula is evaluated. Recalculate and verify a workbook in your approved software before importing.
5. Example workbook: two rows on the first sheet, one numeric UTC serial and one explicit text timestamp; enable numeric conversion to load both. One PASS, one FAIL, two distinct units. The second sheet has one PASS.

The parser accepts ordinary OOXML .xlsx ZIP files, including stored and deflated members, shared and inline text. It validates safe ZIP paths, sizes and CRC-32; rejects encrypted, invalid or oversized archives and DTD/custom entities. Caps: 25 MB compressed file, 32 MB per expanded member, 64 MB expanded directory total, 100 sheets, 50,000 data rows, 200 columns and 400,000 observed cells. Worksheet relationships must be local. Files with uncommon encodings, unsupported layout or macros may need CSV export. It does not parse formatting, merged cells, external formulas or charts, nor Excel .xls/.xlsm. Native CLI remains CSV only.

## Historical trends and aggregate captures

Select line, variant and date window in test overview; choose UTC day, Monday-start week or month. A period row contains observed attempts, failures, unique units, first-failed and latest-failed units. A unit repeated across different periods can appear in each period's unit count. For whole-window unique counts use the overview. Partial periods and unobserved gaps require contextual review; absent buckets are not zeros. Totals are counts from valid records after deduplication.

Use **Save current aggregate**, enter a short label, and select the saved capture from the data-source dropdown. Browser-local capture storage is opt-in and stores period counts and scope labels, not raw events, attempt IDs or unit IDs. Keep at most 20 captures of at most 730 observed periods. Captures stay separate; don't sum overlapping or different cohort captures. Select current data or one saved capture to review; no automatic concatenation or raw database. Export archive JSON for backups or move it between approved devices; import appends validated captures without overwriting, within the cap. Clear saved captures to remove local storage. Storage may be blocked in private or file mode; then retain a backup before closing. Shared machines/extensions may access local state. Do not use sensitive labels without authorization.

## Review statistical signals

Choose first-pass unit failure or attempt failure; select 5–30 earliest observed periods as the fixed baseline. Compute pooled baseline p = total baseline failures / total baseline observations. For each subsequent period of n observations, three-sigma limits are max(0, p − 3√(p(1−p)/n)) and min(1, p + 3√(p(1−p)/n)). A rate strictly above the upper or below the lower limit is an investigation signal. A limit is not refreshed from monitoring periods. Baseline and monitoring periods with expected failures or passes below five are unscorable, and degenerate p=0 or p=1 baselines are rejected. A baseline itself must be stable and representative; this is an approximate binomial method, not a validated production control rule. Repeat attempts, units across windows, shifting mixtures, missing periods and overdispersion can violate assumptions. Use approved SPC practice and source verification. No causal conclusions or automated actions.

CSV exports include every period or classification, while charts show the latest 90 observed periods. Report sections include at most 60 historical periods. See the drift case for a numerical known answer.

## Custom reports

Choose title, optional preparer and engineering notes; select KPI, Pareto, history/signal, SPC and/or OEE. Generate a preview, review every included section for data ownership and source scope, then download the aggregate HTML or JSON. **Print/save PDF** uses the browser print dialog. Reports contain line/variant, fault labels, quantities and your comments; they omit raw unit IDs and import filename. SPC and OEE come from separately loaded inputs; they are not inferred from the test window. Replace default fictional samples before actual reporting. Report exports are snapshots; regenerate after changing data. HTML encodes user text, with no executable user-provided markup. Never publish confidential reports to an issue.

## Scope

Independent educational and engineering analysis software. Not a certified measurement, product release, quality-management, safety, equipment control or statistically validated operational acceptance system. No cloud upload, analytics telemetry or ML prediction model.
