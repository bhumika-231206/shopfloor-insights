---
title: 'Shopfloor Insights: Local-first, reproducible manufacturing test and process analytics'
tags:
  - manufacturing engineering
  - quality engineering
  - first-pass yield
  - test traceability
  - statistical process control
  - research software
authors:
  - name: Fares Al-Shubeilat
    orcid: 0009-0005-3147-0691
    affiliation: 1
affiliations:
  - name: Independent software project
    index: 1
date: 25 December 2026
bibliography: paper.bib
---

**Working manuscript for author review — not submitted, peer reviewed, or accepted.** Affiliation and author contributions must be confirmed before submission.

# Summary

Manufacturing test records often include repeated attempts for the same unit, inconsistent timestamps, and incomplete classifications. An attempt-level pass percentage is not the same quantity as first-pass yield across distinct units. Shopfloor Insights is an MIT-licensed, local-first toolkit that makes the observation window, unit identity, retest handling, and data-quality counts explicit. Its dependency-free Python test analytics command-line interface can be used in reproducible batch processing; its standalone JavaScript application adds interactive CSV/Excel mapping, history, unit lookup, process control, separate overall equipment effectiveness (OEE) inputs, fixed-baseline proportion screening, and reports. Source and fictional examples are publicly available; privately authorized inputs stay on the user's machine during analysis.

# Statement of need

A researcher developing analyses of production records or a manufacturing engineering student studying process performance needs reproducible definitions, clear data contracts, and inspectable handling of missing or repeated observations. Existing general spreadsheet and analytics systems can implement these calculations, and industrial monitoring systems can integrate live production events. Shopfloor Insights is not an alternative to a full MES, real-time equipment controller, or certified product release system. It instead focuses on a tractable, offline workflow where test attempts are auditable and distinct unit histories are preserved. The separate workspaces prevent test-attempt counts from being substituted for independent production totals in OEE.

The ISO 22400 framework discusses manufacturing operations management performance indicators [@iso22400]. The software makes no claim of formal ISO compliance. Its individuals/moving-range (I-MR) approach uses sequential readings and adjacent absolute differences, consistent with conventional individuals chart estimation described by NIST/SEMATECH [@nistimr]. The software labels estimated limits separately from engineering specifications and does not infer process capability or process acceptance from a control-limit crossing.

# Methods and reproducibility

The CSV contract specifies attempt ID, offset-aware timestamp, line, variant, unit ID, PASS/FAIL status and fault label. Valid records are ordered by UTC timestamp, then attempt ID for ties. Attempt rate uses attempts; observed first and latest pass rates use distinct units. The selected observation window does not establish lifetime first-pass behavior. Duplicate attempt IDs and invalid rows are counted and the first valid duplicate is retained. The browser separates ordered continuous measurement observations from test-attempt logs; its OEE workflow uses explicitly supplied period totals, ideal cycle, and loss entries. No integration with an employer system, hardware, or proprietary dataset is included.

A small benchmark has nine valid synthetic attempts among five units plus one invalid row and one duplicate. Independent enumeration yields three first-pass units, four latest-pass units, five passing attempts and three retested units. Both Python and JavaScript tests compare these values, shift buckets, line and variant totals, audit counters and fault ordering with a manually specified oracle. A deterministic 100,000-attempt dataset produces 50,000 distinct units and 10,000 failed attempts. The performance harness records versions, platform, input size and phase timings; local values are not generalized to different machines or a full browser-rendering workflow. Other tests cover zero-output reports, timestamp boundaries, spreadsheet parsing and malformed input. The archived v1.3.1 browser release is available through Zenodo [@shopfloor131]; the packaging post-release and additional benchmark fixtures are maintained separately in the source repository.

# Availability and limitations

The browser version requires a compatible modern browser; the Python CLI requires Python 3.10 or later. The CLI addresses test-log analytics only. Browser and Python parsers differ for malformed inputs and timestamp resolution. Data cleaning is a diagnostic aid rather than a substitute for source reconciliation. Fictional data demonstrate numerical behavior, not effectiveness in a production plant or a research finding. External validation, sustained adoption and comparison to independently maintained workflows remain future work. The software is not certified for safety, quality acceptance, equipment control or regulatory use.

# Acknowledgments and disclosure

The project is independent of any employer or funded research activity, and no confidential records are included. AI-assisted tools have been used in software development, documentation and preparation of this working manuscript; the author must review and verify code, text, references, scope and contributions before submission. No external reviewers, institutional endorsements, or empirical user-adoption results are claimed.

# References
