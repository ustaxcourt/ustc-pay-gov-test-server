---
"@ustaxcourt/ustc-pay-gov-test-server": patch
---

PAY-524: dependency updates for the week of 2026-12-28.

- Raise the runtime floors to the versions tested in this pass:
  `@aws-sdk/client-s3` `^3.1198.0` and `fast-xml-parser` `^5.12.2`. Refresh
  in-range transitive dependencies.
- The new `fast-xml-parser` floor excludes 5.12.0, which is affected by
  GHSA-7cfw-w2rf-f3jc (moderate). This package doesn't use the affected
  validation path.
- Update dev tooling: `@changesets/cli`, `@types/aws-lambda`, `soap` and
  `ts-jest`.
- Pin Terraform to `1.17.3` in CI and pause HashiCorp upgrades (HCSEC-2026-64).
  No infrastructure changes.
- Remove the dev-only `cheerio` dependency, which clears three high advisories
  in `domutils` and `parse5`: GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr and
  GHSA-wp8c-jm64-5g84.
- Drop the GHSA-c6wh-w8c3-cv3g (`glob`) entry, which no longer applies. See
  `docs/dependency-caveats.md`.
