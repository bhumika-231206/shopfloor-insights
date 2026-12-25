## Shopfloor Insights v1.0.1

Maintenance release: preserves UTF-8 labels and documentation throughout the build and website deployment, and checks generated HTML for replacement characters. The v1.0 test, traceability, SPC and OEE workflows are unchanged.

## Shopfloor Insights v1.0.0

First stable major release of the local-first, independent engineering workspace.

- Test analytics retains the existing CSV contract, UTC shift filters, first/latest recorded unit yield, Pareto and group export.
- Unit history searches imported attempts by exact unit ID.
- SPC workspace accepts ordered continuous measurements and visualizes individuals and moving ranges, estimates control limits, flags single-point crossings, and exports JSON.
- OEE workspace calculates availability, performance and quality from separate period inputs, plus effective cycle time, throughput and an optional downtime CSV breakdown.
- Browser print / Save PDF and a Windows offline ZIP with portable launcher, optional per-user installation and uninstall scripts, examples, guide and checksums.
- Expanded automated tests, reproducible synthetic benchmark, and practical documentation.

[Live workspace](https://faresnov.com/open-source/shopfloor-app) · [Quick start](https://github.com/faresnov/shopfloor-insights/blob/main/docs/QUICKSTART.md) · [Engineering suite](https://faresnov.com/engineering)

**Installation:** download HTML for a browser-only offline experience, or extract the Windows ZIP and use Launch.cmd. Install.cmd is an optional unsigned per-user installer for the offline web app, not a native executable.

No employer data. Use approved inputs and validate results; not a certified equipment-control, safety, SPC or quality-release system. Browser modules process data in memory with no backend or upload.

