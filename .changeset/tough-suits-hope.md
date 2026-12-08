---
"@ustaxcourt/ustc-pay-gov-test-server": minor
---

PAY-401: upgrade the repository from Node.js 24 to Node.js 26.

- Move `.nvmrc` to Node 26.
- Change `engines` from Node 24 to Node 26.
- Update the Lambda runtime from `nodejs24.x` to `nodejs26.x`.
- Move the esbuild target from `node24` to `node26`.
- Refresh CI and development tooling to use Node 26.

This release drops support for Node 24. Consumers must use Node 26 or later within the supported engine range.
