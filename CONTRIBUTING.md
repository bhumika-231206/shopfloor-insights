# Contributing

1. Fork this repository and branch from main.
2. Reproduce the issue using a small fictional example. Never include credentials, personal data, company records or unpublished research.
3. Make the smallest relevant change, update the engineering guide and add an automated test where possible.
4. Run `python -m unittest discover -s tests` and `node --test web/*.test.mjs`; rebuild with `node scripts/build-browser.mjs`. No package installation needed. Review the [roadmap](docs/ROADMAP.md).
5. Open a pull request describing the behavior change, validation and limitations.

Maintainers: change VERSION and RELEASE_NOTES.md together for a new release. The release workflow checks the code and creates an immutable version tag; do not reuse a released version. MIT licensed.

## Support and feedback

You do not need to write code to contribute. Try the [pilot kit](docs/PILOT_GUIDE.md), reproduce the fictional fixture, and submit [sanitized feedback](https://github.com/faresnov/shopfloor-insights/issues/new?template=pilot_feedback.yml) if useful. Maintainer reviews prioritize security, calculation correctness, reproducibility, documentation and specific workflow barriers. Best-effort support; no guaranteed response time or deployment support. We review against current main and may ask contributors to rebase. Preserve original authorship and disclose AI assistance when used. Never include confidential records or claims of employer endorsement.
