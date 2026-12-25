# Shopfloor Insights v1.3.1

Maintenance release for the local-first manufacturing analytics suite.

## Fixed
- Custom engineering reports distinguish unavailable OEE performance and quality from measured zero. Zero runtime / zero output no longer yields a misleading 0% for an undefined factor.
- Keyboard users can skip directly to the main workspace in hosted and offline builds.
- Version identifiers in report HTML, JSON exports, dashboard branding and citation metadata now identify v1.3.1.

## Verification
- A new regression test covers no-runtime, no-output and productive periods. The release pipeline runs the JavaScript and Python test suites, builds standalone HTML and packages the Windows offline launcher.
- Includes the fictional XLSX and three case-study CSV fixtures; no employer data or production measurements.

Existing Excel/CSV import, traceability, SPC, OEE, historical trends, anomaly review and custom reports are retained. Always validate source data, scope and statistical assumptions; not equipment control or product-release software.

Version-specific archive: [10.5281/zenodo.25633464](https://doi.org/10.5281/zenodo.25633464).
