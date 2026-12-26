# Shopfloor Insights v1.3.1

**Manufacturing intelligence, without the cloud.**

[![Release](https://img.shields.io/github/v/release/faresnov/shopfloor-insights)](https://github.com/faresnov/shopfloor-insights/releases/latest) [![Tests](https://github.com/faresnov/shopfloor-insights/actions/workflows/tests.yml/badge.svg)](https://github.com/faresnov/shopfloor-insights/actions/workflows/tests.yml) [![PyPI](https://img.shields.io/pypi/v/shopfloor-insights)](https://pypi.org/project/shopfloor-insights/1.3.1.post1/) [![MIT](https://img.shields.io/badge/license-MIT-176b5b)](LICENSE)

## Start here

**New to Shopfloor Insights?** [Start a free guided pilot](https://faresnov.com/software/shopfloor-pilot) using a fictional four-attempt fixture, expected results and a local evaluation scorecard. No account or telemetry. [Pilot guide](docs/PILOT_GUIDE.md) · [Share optional feedback](https://github.com/faresnov/shopfloor-insights/issues/new?template=pilot_feedback.yml).

[Product overview and worked example](https://faresnov.com/software/shopfloor-insights) · [Versioned release v1.3.1](https://github.com/faresnov/shopfloor-insights/releases/tag/v1.3.1) · [Technical guide](docs/QUICKSTART.md) · [Launch free workspace](https://faresnov.com/open-source/shopfloor-app)

**Documented fictional example:** Fictional units: **3** · Test attempts: **4** · First-pass yield: **33.33%** · Latest-pass yield: **66.67%**.

This worked example is the four-attempt tutorial: one of three units first-passes; two of three have a latest passing outcome. Retests stay visible instead of inflating FPY. No production result is claimed.

An independent, dependency-free, local-first engineering workspace for manufacturing, quality, controls and process engineers. Use the interactive dashboard, download the standalone HTML, or optionally install the Windows offline package. No backend, account or file upload is needed for analysis.

**[Launch workspace](https://faresnov.com/open-source/shopfloor-app)** · [Releases](https://github.com/faresnov/shopfloor-insights/releases) · [Quick start](docs/QUICKSTART.md) · [Engineering guide](docs/ENGINEERING_GUIDE.md) · [Contribute](CONTRIBUTING.md)

**v1.3.1 maintenance update:** Corrects undefined OEE factors in generated reports, adds regression coverage and improves keyboard navigation in the offline dashboard.

**Introduced in v1.3:** Native `.xlsx` worksheet selection and mapping; UTC daily/weekly/monthly trends; opt-in aggregate history archive; transparent variable-denominator p-chart screening; custom HTML/JSON/print reports; and three reproducible fictional industrial case studies. [Advanced guide](docs/ADVANCED_ANALYTICS.md) · [Case studies](docs/CASE_STUDIES.md).

[Knowledge center](https://faresnov.com/knowledge-center) · [Live impact](https://faresnov.com/impact) · [Security policy](SECURITY.md)

For quick individual calculations, see the **[free Engineering Toolbox](https://faresnov.com/tools/)**: OEE, FPY, takt, process capability, bottleneck modeling and more.

## Cite this software

**Current version:** Al-Shubeilat, F. (2026). *Shopfloor Insights* (v1.3.1) [Computer software]. Zenodo. [10.5281/zenodo.25633464](https://doi.org/10.5281/zenodo.25633464).

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25633464.svg)](https://doi.org/10.5281/zenodo.25633464)

**Archived v1.3.0:** Al-Shubeilat, F. (2026). *Shopfloor Insights* (v1.3.0) [Computer software]. Zenodo. [10.5281/zenodo.25623737](https://doi.org/10.5281/zenodo.25623737).

**Archived v1.2.0:** Al-Shubeilat, F. (2026). *Shopfloor Insights* (v1.2.0) [Computer software]. Zenodo. [10.5281/zenodo.25622776](https://doi.org/10.5281/zenodo.25622776).

Previously archived version: Al-Shubeilat, F. (2026). *Shopfloor Insights* (v1.1.0) [Computer software]. Zenodo. [10.5281/zenodo.25621963](https://doi.org/10.5281/zenodo.25621963).

Use GitHub's “Cite this repository” button or [CITATION.cff](CITATION.cff). [ORCID: 0009-0005-3147-0691](https://orcid.org/0009-0005-3147-0691). Cite the exact version and repository URL in reproducible work.

## Engineering workspaces

| Workspace | What you can do | Input |
| --- | --- | --- |
| Test analytics | FPY, latest-pass yield, retests, hourly and shift activity, fault Pareto, invalid and duplicate records | Test attempt CSV / XLSX (mapped) |
| Unit traceability | Find full imported attempt history for an exact unit and see first/latest recorded outcomes | Test attempt CSV |
| Statistical process control | I-MR charts, estimated 3σ limits and single-point crossings on continuous measurements | Ordered measurement CSV |
| OEE and downtime | Availability, performance, quality, OEE, effective cycle time, throughput, loss reasons | Production period totals + optional loss CSV |
| Historical analytics | Period trends, opt-in aggregate snapshots, fixed baseline failure-rate signals | Filtered test import or saved capture |
| Report builder and cases | Select sections and create HTML/JSON/PDF via print; reproduce synthetic quality drift, retest and capacity scenarios | Current analyses or synthetic examples |

Browser print / Save as PDF, per-module JSON, SPC point-level CSV (limits and crossing flags), and spreadsheet-safe grouped test CSV help document results. Each workspace loads clearly identified fictional examples initially; they are independent, not one real process.

## Download and install

1. **[Standalone offline HTML](https://github.com/faresnov/shopfloor-insights/releases/latest/download/shopfloor-insights.html)**: open directly in a current Chrome, Edge or Firefox browser. No Python/Node required.
2. **[Windows offline ZIP](https://github.com/faresnov/shopfloor-insights/releases/latest/download/shopfloor-insights-windows.zip)**: extract the entire archive and run Launch.cmd or optionally Install.cmd to install the local HTML and create a Start menu shortcut. Use Uninstall.cmd to remove the specifically installed files. No admin privileges or background service; unsigned scripts may be restricted by IT policy. This is not a native executable.
3. Download [example Excel workbook](https://github.com/faresnov/shopfloor-insights/releases/latest/download/shopfloor-example.xlsx) or the [synthetic quality-drift CSV](https://github.com/faresnov/shopfloor-insights/releases/latest/download/case-drift.csv). Explore the fictional inputs (included in source and Windows ZIP): [test attempts](examples/demo.csv), [SPC measurements](examples/measurements.csv), [downtime reasons](examples/downtime.csv), [OEE example](examples/oee-input.json).

## Reproducible workflows

- [First-pass yield vs. attempt pass rate: worked article](https://faresnov.com/journal-first-pass-yield) · [four-attempt fictional CSV](https://faresnov.com/open-source/yield-tutorial-sample.csv).
- [Full quick start with formulas, sample expected results and limitations](docs/QUICKSTART.md).
- [Test analytics engineering and input contract](docs/ENGINEERING_GUIDE.md).
- [Roadmap and contribution opportunities](docs/ROADMAP.md).
- [Reproducibility benchmark suite](benchmarks/README.md) with manually specified expected results and deterministic data generator.
- [Research software manuscript (working draft)](paper/README.md); not submitted, reviewed or accepted.

## Python CLI (test analytics only)

**Published Python package:** [`shopfloor-insights` 1.3.1.post1](https://pypi.org/project/shopfloor-insights/1.3.1.post1/) is available on PyPI with verified provenance. [Python distribution guide](docs/PYPI.md) · [Trusted Publishing checklist](docs/PUBLISH_PYPI.md). For reproducible datasets, use the [independent benchmark fixtures](benchmarks/README.md).

Python 3.10+, standard library only. The browser-specific SPC, OEE and unit history interfaces are implemented in JavaScript; the original Python CLI keeps the test analytics contract.

```sh
python -m pip install shopfloor-insights==1.3.1.post1
shopfloor-insights --version
shopfloor-insights generate sample.csv --count 240
shopfloor-insights analyze sample.csv --day-start 7 --report report.html --output summary.json
```

To analyze alternate CSV headers from a source checkout, supply a JSON mapping from each canonical field to one unique CSV header:

```sh
shopfloor-insights analyze examples/alternate-headers.csv --mapping examples/alternate-mapping.json
```

The [input contract and fictional mapping example](docs/ENGINEERING_GUIDE.md#python-cli-column-mapping) describe validation. The browser mapping panel is unchanged.

[Full documentation portal](https://faresnov.com/software/shopfloor-insights-docs) · [Reproducible benchmark data](https://faresnov.com/software/shopfloor-benchmarks). For source checkout use `python shopfloor.py`.

## Develop and verify

Node.js 22+; no npm dependencies. XLSX parsing requires modern browser DecompressionStream support.

```sh
node --test web/*.test.mjs
node scripts/build-browser.mjs
node scripts/package-windows.mjs
node scripts/benchmark.mjs 100000
```

The compiled HTML contains the analytics engine, application and sample records. Windows packaging stages scripts, docs, samples and SHA-256 checksums. The release workflow tests Python and JavaScript before publishing. The benchmark constructs 100,000 fictional attempts with 50,000 unit IDs and checks expected counts. One local Windows / Node v24.22.3 run measured 215 ms parse + 227 ms summarize (5.14 MB, engine only, not UI; machine-specific, no performance guarantee). Re-run on your own system.

## Responsible engineering

Use only records you are authorized to process. Test-window FPY is not lifetime unit history; calculated SPC limits are not specifications; OEE needs separate approved production input and loss data. Independent engineering analysis and learning, not a certified SPC, production-release, process-safety or control system. Never share confidential CSVs, reports or employer data via issues. No employer data or telemetry is included.

Part of **[Faresnov Engineering](https://faresnov.com/engineering)** — related independent tools for battery telemetry, traceability, quality, fastening and other engineering workflows.

[Release history](CHANGELOG.md) · [Pilot feedback](https://github.com/faresnov/shopfloor-insights/issues/new?template=pilot_feedback.yml) · [Issues](https://github.com/faresnov/shopfloor-insights/issues) · MIT · Developed by [Fares Al-Shubeilat](https://faresnov.com/).
