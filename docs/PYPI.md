# Shopfloor Insights — test-log Python CLI

Dependency-free manufacturing test analytics for engineers and reproducible research. This Python distribution is the **CSV test-attempt analytics CLI**, not the full browser application. It runs locally and does not upload files or require an account. Browser Excel imports, SPC, OEE/downtime, p-chart screening, history and report builder are available separately in the [free browser workspace](https://faresnov.com/open-source/shopfloor-app).

## Install

Python 3.10+. [Verified release 1.3.1.post1 on PyPI](https://pypi.org/project/shopfloor-insights/1.3.1.post1/):

```sh
python -m pip install shopfloor-insights==1.3.1.post1
shopfloor-insights --version
shopfloor-insights generate sample.csv --count 240 --seed 42
shopfloor-insights analyze sample.csv --day-start 7 --report report.html --output summary.json
```

You may also invoke `python -m shopfloor_insights` in place of `shopfloor-insights`. To run source without installing, use `python shopfloor.py` from the repository root.

## Data contract

UTF-8 CSV columns: `attempt_id,timestamp,line,variant,unit_id,outcome,fault`. Use unique attempt IDs, globally unique unit IDs, explicit ISO UTC offsets and PASS/FAIL outcomes. Invalid rows and duplicate attempt IDs are counted; the first valid occurrence is retained. Filter using `--line` and `--variant`; data-quality counts refer to the entire import. Two 12-hour UTC shifts begin at the selected day-start hour. An empty denominator returns null rather than a misleading zero percentage.

The summary has attempt pass rate, observed first-pass yield, latest-pass yield, retested unit count, grouped attempt counts, fault Pareto and quality audit. First and latest refer to the imported observation window, not lifetime history. Review the [exact methods](https://github.com/faresnov/shopfloor-insights/blob/main/docs/ENGINEERING_GUIDE.md) and [synthetic benchmark fixtures](https://github.com/faresnov/shopfloor-insights/tree/main/benchmarks).

## Version and provenance

The Python packaging post-release **1.3.1.post1** packages the v1.3.1 test-log engine with installable entry points and a version command, without changing analytics formulas. The independently distributed browser/Windows release remains v1.3.1. The browser archive DOI [10.5281/zenodo.25633464](https://doi.org/10.5281/zenodo.25633464) describes the archived release, not this packaging post-release. Cite the exact Python package version and repository, or the exact archived browser version as appropriate.

## License and limitations

MIT. Developed by [Fares Al-Shubeilat](https://faresnov.com/); [ORCID](https://orcid.org/0009-0005-3147-0691). Independent software; examples are entirely synthetic. Not certified for acceptance, equipment control, or safety decisions. Use only records you are authorized to process; summary and report files can contain input-derived labels, so keep private records out of public issues. [Source and contribution guide](https://github.com/faresnov/shopfloor-insights).
