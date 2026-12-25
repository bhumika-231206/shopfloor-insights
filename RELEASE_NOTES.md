# Shopfloor Insights v1.3.0

This release adds five major workflows to the local-first manufacturing analytics suite.

- **Excel:** native .xlsx worksheet selection, header mapping, cached-value reader, explicit Excel-date serial conversion in UTC (1900/1904), bounded decompression and CRC validation. No macro/formula execution.
- **Historical analytics:** UTC daily, weekly (Monday), monthly observed-period trends; opt-in saved aggregate captures, local archive export/import.
- **Anomaly review:** fixed pooled baseline p-chart-style three-sigma limits at each sample size, explicit minimum expected-count checks and unscored classification. Not automated acceptance or AI prediction.
- **Custom reports:** selectable KPI, fault, trend/signal, SPC and OEE sections; aggregate preview; standalone HTML/JSON; print or browser Save as PDF.
- **Industrial cases:** three deterministic fictional examples: quality drift, battery-test retests, equipment availability/measurement review. XLSX and CSV fixtures included in release assets.

28 JavaScript tests cover the existing modules and new XLSX, history, p-chart and report functions. Python CLI test analytics remain unchanged. Offline HTML and an optional Windows launcher ZIP are provided, with checksums inside the ZIP.

See docs/ADVANCED_ANALYTICS.md and docs/CASE_STUDIES.md. No employer data is used. Excel import supports conventional .xlsx only, not legacy .xls, .xlsm, encrypted workbooks, formula execution or Excel formatting as data. Saved history is aggregate and browser-local, not a raw production database. Validate suitability before engineering decisions. Version-specific Zenodo archive: [10.5281/zenodo.25623737](https://doi.org/10.5281/zenodo.25623737).
