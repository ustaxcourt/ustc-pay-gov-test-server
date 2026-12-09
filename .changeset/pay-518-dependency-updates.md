---
"@ustaxcourt/ustc-pay-gov-test-server": patch
---

PAY-518: dependency updates for the week of 2026-12-07.

- Raise the `@aws-sdk/client-s3` runtime floor to `^3.1187.0`, the version
  tested in this pass, and refresh in-range transitive dependencies.
- Move `.nvmrc` to Node `26.15.0`, the December 2026 security release.
  `engines` is unchanged, so consumers are not required to upgrade Node.
- Refresh the AWS provider lock to `6.75.0` in both Terraform stacks. No
  infrastructure changes.
- Accept GHSA-c6wh-w8c3-cv3g (`glob`, moderate, dev-only through Jest) and
  track the Node 26 Lambda runtime advisories in `docs/dependency-caveats.md`.
- Drop the `deepmerge` entry; GitHub withdrew the advisory.
