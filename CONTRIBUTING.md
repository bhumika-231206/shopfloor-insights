# Contributing

1. Fork this repository and branch from main.
2. Reproduce the issue using a small fictional example. Never include credentials, personal data, company records or unpublished research.
3. Make the smallest relevant change, update the engineering guide and add an automated test where possible.
4. Run `python -m unittest discover -s tests` and `node --test web/analytics.test.mjs`; rebuild with `node scripts/build-browser.mjs`. No package installation needed. Review the [roadmap](docs/ROADMAP.md).
5. Open a pull request describing the behavior change, validation and limitations.

Maintainers: change VERSION and RELEASE_NOTES.md together for a new release. The release workflow checks the code and creates an immutable version tag; do not reuse a released version. MIT licensed.
