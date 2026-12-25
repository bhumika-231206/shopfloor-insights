# PyPI maintainership and trusted release checklist

Use GitHub Trusted Publishing, not a repository API token. From your verified PyPI account, set up a pending publisher on https://pypi.org/manage/account/publishing/ with the following exact fields:

| Field | Value |
| --- | --- |
| PyPI project name | shopfloor-insights |
| GitHub owner | faresnov |
| Repository | shopfloor-insights |
| Workflow filename | pypi-publish.yml |
| GitHub environment | pypi |

This is a production publisher. Confirm the name is available and the account owns it. Review GitHub environment restrictions to allow the main branch only; publishing is manually triggered and has a separate OIDC job. Keep 2FA and recovery codes private. Never add tokens, passwords or production datasets to repository files.

Before upload, run the **Publish Python CLI to PyPI** workflow with publish=false for a build-only verification. Review tests, twine check, wheel and source archive. Then run it once with publish=true from main. The action requests short-lived PyPI credentials using OIDC. The upload is immutable; do not attempt to reuse the package version. Verify the public PyPI page and install the exact version in a clean environment after publishing.

Scope: package 1.3.1.post1 is a packaging post-release of the v1.3.1 CSV CLI. It is not the browser, Excel, SPC or OEE dashboard. The browser DOI and GitHub release remain v1.3.1. Update package-specific docs and citation provenance only after publication succeeds.

## Verified first publication

On 2026-12-25, [1.3.1.post1](https://pypi.org/project/shopfloor-insights/1.3.1.post1/) was published using [successful GitHub Actions run 51809633501](https://github.com/faresnov/shopfloor-insights/actions/runs/51809633501). Both release files have provenance metadata. The PyPI project maintainer is faresnov; the browser release and archive are unchanged.
