# Shopfloor Insights: independent pilot kit

**Try the software with a fictional four-attempt dataset before evaluating it on authorized local records.** No registration, cloud upload or telemetry is required. Set aside approximately 10–15 minutes; this is a suggested session duration, not a measured time saving.

- [Pilot landing page](https://faresnov.com/software/shopfloor-pilot)
- [Run browser workspace](https://faresnov.com/open-source/shopfloor-app)
- [Fictional sample CSV](../examples/pilot-shift.csv)
- [Expected metrics](../examples/pilot-expected.json)
- [Pilot scorecard](../examples/pilot-scorecard.csv)
- [Submit optional, public, sanitized feedback](https://github.com/faresnov/shopfloor-insights/issues/new?template=pilot_feedback.yml)

## 1. Choose a workflow

| Goal | First action |
| --- | --- |
| Evaluate quickly in a browser | Open the free app and use the canonical CSV upload; clear filters. |
| Evaluate fully offline | Download the standalone HTML from [releases](https://github.com/faresnov/shopfloor-insights/releases/latest), open it locally, and import the sample. |
| Evaluate scripted test analytics | Install the published Python CSV CLI and reproduce the same expected numbers. |
| Learn advanced workflows | Try the [fictional industrial cases](CASE_STUDIES.md) and [advanced analytics guide](ADVANCED_ANALYTICS.md) for XLSX mapping, historical trends, SPC and OEE. |

## 2. Reproduce the result

Download or save `examples/pilot-shift.csv`, a fully fictional sample. Import it into the Test analytics workspace with all lines and variants selected, date filters clear, and day start set to 07:00 UTC. Compare against the exact expected JSON.

| Expected measure | Value |
| --- | ---: |
| Valid attempts | 4 |
| Distinct units | 3 |
| Passing attempts / attempt pass rate | 2 / 50% |
| First-pass units / FPY | 1 / 33.33% |
| Latest-pass units / latest-pass yield | 2 / 66.67% |
| Retested units | 1 |
| Failed attempts | 2 |
| Invalid rows / duplicate attempt IDs | 0 / 0 |

Unit U-001 has a failure followed by a pass. U-002 passes once; U-003 fails once. Therefore one of three units first-passes and two of three units latest-pass. Fault F-A and F-B each appear once. The demo is not a production process, and it does not establish yield or ROI at a real facility.

### Scripted reproduction (CSV only)

In a terminal in the directory containing the fictional CSV, using Python 3.10 or newer:

```sh
python -m pip install shopfloor-insights==1.3.1.post1
shopfloor-insights analyze pilot-shift.csv --day-start 7 --output pilot-summary.json --report pilot-report.html
```

If the console command is not on your PATH, use `python -m shopfloor_insights`. Or from the source checkout use `python shopfloor.py analyze examples/pilot-shift.csv --day-start 7`. Compare result fields with `examples/pilot-expected.json`; the full output includes grouped data and quality fields. The installed CLI is for CSV test analytics, not XLSX, SPC or OEE.

## 3. Evaluate fit

1. Try the fictional sample before using any approved real record.
2. Check the data contract, unit identity, timestamp basis and duplicate handling. Clear filters before comparing the example. For noncanonical headers use the browser's separate mapping workspace.
3. Compare the sample results against the expected counts. If they differ, report the version and exact steps.
4. Use the scorecard locally to record feature fit, ease of use, issues and next steps. If testing an authorized real workflow, measure your process separately and obtain approval before sharing anything.
5. Optionally [submit public pilot feedback](https://github.com/faresnov/shopfloor-insights/issues/new?template=pilot_feedback.yml). You may also contact the project maintainer privately via the [official portfolio](https://faresnov.com/#contact).

## Data stewardship

Never attach actual production exports, customer names, serials, proprietary labels, screenshots containing work data, employee or participant records, credentials or personal contact details. Provide a miniature invented reproduction. Do not share the completed local scorecard without removing sensitive details. Real operational data must be authorized and remain local. No employer affiliation or endorsement is implied. The software is not a certified control, product-release or safety system.

## How evidence is interpreted

Forks, stars, release downloads, feedback and academic citations are distinct signals. A fork/download is not evidence of an active user or deployment. Voluntary reports should distinguish attempted evaluation, verified fictional reproduction, recurring use and research use; any quoted testimonial or named organization requires separate consent. Measured improvement requires a baseline, comparable scope, denominator, method and appropriate approval.
