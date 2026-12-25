# Changelog

## Python CLI packaging 1.3.1.post1 — 2026-12-25 (separate from browser v1.3.1)

- Added a packaging metadata file, isolated installable module, console entry point, and `--version` while preserving the original `python shopfloor.py` command and analytics functions.
- Added deterministic generated performance data and an independently reasoned fixture checked by both engines.
- Built the manual GitHub OIDC publishing workflow and wheel smoke tests. Published to [PyPI](https://pypi.org/project/shopfloor-insights/1.3.1.post1/) on 2026-12-25 using Trusted Publishing with verified provenance; the browser/Windows release and its archived DOI are unchanged.

## v1.3.1 — 2026-12-25

- Corrected OEE report formatting: unavailable performance or quality factors are shown as an em dash, rather than falsely displayed as 0%. Measured zero remains 0.00%.
- Added a regression test for stopped production, zero-output running time and a normal productive period.
- Added an offline keyboard-accessible skip-to-content link and synchronized all export and report version identifiers.
- Retains the v1.3.0 Excel/CSV, history, anomaly screening and custom report functionality. No change to OEE calculation formulas or data schemas.

## v1.3.0 — 2026-12-25

- Native local .xlsx ZIP/OOXML worksheet import with explicit UTC date-serial conversion, bounded decompression, checksum validation and no formula evaluation.
- Daily/weekly/monthly UTC historical period trends, opt-in aggregate capture persistence, bounded JSON archive import/export.
- Fixed pooled baseline variable-denominator p-chart screening, explicit unscored states, signal CSV and visual trend.
- Custom selectable aggregate HTML/JSON/print reports, three interactive fictional case studies, downloadable XLSX sample and case CSVs.
- Eleven new JavaScript tests (28 total); offline HTML and expanded Windows ZIP. Browser storage may be unavailable in file mode; native signed installer and raw-data longitudinal database are not included.

## v1.2.0 — 2026-12-25

- Column mapping and preview for CSV imports; reject ambiguous headers and ragged rows.
- In-memory baseline comparison; record scope and export deltas.
- Three new importer/comparison tests; security and documentation updates.
- Native Excel ingestion, persistent storage, signed installer and automated anomaly models remain roadmap items.

## v1.1.0 — 2026-12-25

- Export ordered SPC point and moving-range rows as CSV, including computed limits, centerlines, and individual/range crossing flags.
- Add an independent export test and researcher identity link.

## v1.0.1 - 2026-12-24

- Preserve UTF-8 text in application, exports and technical documentation.
- Reject replacement characters during the standalone HTML build.

## v1.0.0 — 2026-12-24

- Introduced separate unit-history, I-MR SPC and OEE/downtime workspaces with explicit source/metric scopes.
- Added measurement and downtime CSV templates, JSON exports and browser print styles.
- Preserved original test CSV and Python CLI contract; optimized date filtering and added analysis context to browser export.
- Added offline Windows package with optional per-user install, portable launcher, checksum manifest, quick start and reproducible benchmark.
- Expanded JavaScript test suite across malformed input, edge cases and closed-form examples.

## v0.3.0 — local-first dashboard

- Standalone, dependency-free browser app with CSV import, sample, filters, metrics, charts and group tables
- UTC shift selection and date range; JSON and spreadsheet-safe grouped CSV export
- Strict CSV parsing, malformed input feedback and import-wide data-quality audit
- Automated browser analytics tests with Python sample parity and offline HTML release artifact

## v0.2.0 — engineering toolkit release

- First-pass and latest-pass unit yields, retest counts and attempt pass rate
- Line/variant filters and JSON output
- Any UTC day-start hour, including an overnight day start
- HTML report now includes unit-yield and variant breakdowns

See [tutorial and technical reference](docs/ENGINEERING_GUIDE.md). All included examples are synthetic or fictional. No employer data, participant records, personal holdings or production limits are included.

## Initial source publication

Original independently written portfolio source and demonstration fixtures.


