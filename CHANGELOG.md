# @ustaxcourt/ustc-pay-gov-test-server

## 0.5.2

### Patch Changes

- 9a7bb61: PAY-524: dependency updates for the week of 2026-12-28.
  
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

## 0.5.1

### Patch Changes

- e028656: PAY-518: dependency updates for the week of 2026-12-07.
  
  - Raise the `@aws-sdk/client-s3` runtime floor to `^3.1187.0`, the version
    tested in this pass, and refresh in-range transitive dependencies.
  - Move `.nvmrc` to Node `26.15.0`, the December 2026 security release.
    `engines` is unchanged, so consumers are not required to upgrade Node.
  - Refresh the AWS provider lock to `6.75.0` in both Terraform stacks. No
    infrastructure changes.
  - Accept GHSA-c6wh-w8c3-cv3g (`glob`, moderate, dev-only through Jest) and
    track the Node 26 Lambda runtime advisories in `docs/dependency-caveats.md`.
  - Drop the `deepmerge` entry; GitHub withdrew the advisory.

## 0.5.0

### Minor Changes

- b479fc2: PAY-401: upgrade the repository from Node.js 24 to Node.js 26.
  
  - Move `.nvmrc` from Node 24 to Node 26.
  - Change `engines` from `>=24.20.0 <25.0.0` to
    `>=26.0.0 <27.0.0`.
  - Update the Lambda runtime from `nodejs24.x` to `nodejs26.x`.
  - Move the Lambda bundle esbuild `--target` from `node24` to `node26` to match
    the Lambda runtime.
  - Refresh CI and local-development tooling to use Node 26.
  
  This release drops support for Node 24. Consumers must use Node 26 or later
  within the supported engine range.

### Patch Changes

- a852428: Routine dependency maintenance:
  
  - Updated npm dependencies and lockfiles.
  - Refreshed Terraform provider lockfiles.
  - Updated accepted-vulnerability tracking and dependency caveat documentation.

## 0.4.1

### Patch Changes

- c8c536e: PAY-494: dependency updates for the week of 2026-10-12.
  
  - Raise the runtime floors to the versions tested in this pass: `express`
    `^5.3.0`, `@aws-sdk/client-s3` `^3.1152.0` and `dotenv` `^18.0.8`. Raise the
    `@types/lodash` dev floor to `^4.17.26`.
  - Fix the critical `handlebars` (GHSA-xw65-4hp5-5hc7, GHSA-8r5x-fm3f-whwj,
    GHSA-p8wg-vrv2-v86f) and `shell-quote` (GHSA-pqg4-j6r4-53mv) advisories by
    moving `ts-jest` to `^29.4.15` and `concurrently` to `10.0.6`. Both are dev
    dependencies, so neither advisory reached consumers of this package.
  - Accept the moderate `sprintf-js` advisory (GHSA-hp3w-g68c-fv3c), which has no
    fixed release and isn't reachable here. See `docs/dependency-caveats.md`.
  - Add a `~> 3.9` constraint for the `hashicorp/random` Terraform provider, which
    was locked but unconstrained, and refresh the provider lock files.
  
  No `engines` change. TypeScript stays on 6.x and Terraform on 1.16.x; see
  `docs/dependency-caveats.md` for both.
- 81ffd99: PAY-499: dependency updates for the week of 2026-10-19.
  
  - Raise the `@aws-sdk/client-s3` runtime floor to `^3.1155.0` and the
    `@types/lodash` dev floor to `^4.17.27`, the versions tested in this pass.
  - Drop the `glob` override, which jest now satisfies on its own. The resolved
    dependency tree is unchanged.
  - Move `.nvmrc` to Node `24.22.1`, a security release. `engines` is unchanged,
    so consumers are not required to upgrade Node.
  - Move Terraform to `~> 1.17.0` in both stacks and CI, and refresh the AWS
    provider lock to `6.70.0`.
  - Move the Lambda bundle esbuild `--target` from `node22` to `node24` to match
    the `nodejs24.x` runtime. The bundles are byte-identical either way.
  
  Refresh the lock file's in-range transitive updates, including `body-parser`
  `2.4.0` (high, GHSA-27r3-jxmh-p828) and `qs` `6.16.1` (moderate,
  GHSA-6pq8-jhm2-2vcw), both under `express`. Neither is reachable from this
  package's code. A fresh install resolves the fixed versions; consumers with a
  lock file keep the old ones until they refresh it (e.g. `npm update`). Update
  the dev-only `undici` (via `cheerio`) to `7.30.1` for the October undici
  advisories. The moderate `sprintf-js`
  advisory (GHSA-hp3w-g68c-fv3c) stays accepted. TypeScript stays on 6.x; see
  `docs/dependency-caveats.md`.
- 03d6082: Refresh Terraform provider lock files.
  
  - Update locked provider metadata and checksums for:
    - `hashicorp/aws` `6.70.0` → `6.72.0`
    - `hashicorp/archive` `2.8.1`
    - `hashicorp/random` `3.9.1`
  - No Terraform configuration, infrastructure resources, or application behavior changed.
- 46f0ef3: PAY-494: fix the `start-pay-gov-test-server` command for consumers of the
  published package, and stop shipping build-only files and dependencies.
  
  - The command failed in 0.4.0. It ran `npm run dev`, which compiles with `tsc`
    (the published `src/` includes test files importing dev-only packages such as
    `@jest/globals` and `cheerio`), then needs `concurrently`, a dev dependency
    that consumers never get. It now runs the prebuilt `dist/server.js` with
    `APP_ENV=local`.
  - The command now finds its package folder from its own location. It
    previously used `npm root`, which broke when run from another directory, from
    a global install, or through `npx` without installing first.
  - Add a `files` list so the package ships only `bin/`, `dist/` (minus compiled
    tests), `src/static/` and `CHANGELOG.md`, plus the `README.md`, `LICENSE.md`
    and `package.json` npm always includes. It drops from about 1.1 MB to
    78 KB unpacked; `terraform/`, the TypeScript sources and tests are no longer
    published.
  - Move `typescript`, `soap` and the `@types/*` packages to `devDependencies`.
    None are used at runtime, and the package doesn't publish type declarations,
    so consumers never received types from it. A consumer install drops from 189
    to 103 packages. A consumer that relied on getting `typescript` or `@types/*`
    through this package must now install them itself.
  
  Released as a patch because the package's supported surface is the
  `start-pay-gov-test-server` command and `dist/`. This release fixes the command
  and leaves `dist/` working the same way; nothing removed here was part of that
  surface.
- 9ab70e3: PAY-507: dependency updates for the week of 2026-11-09.
  
  - Raise the runtime floors to the versions tested in this pass:
    `@aws-sdk/client-s3` `^3.1167.0`, `dotenv` `^18.0.10` and `fast-xml-parser`
    `^5.12.0`. Move the dev-only `concurrently` exact pin to `10.0.7`.
  - Fix the high `follow-redirects` advisory (GHSA-mrwp-f3q8-3g9p) by refreshing
    it to `1.16.3`. It comes in only through the dev-only `soap` → `axios` chain
    used by the integration tests, so it never reached consumers of this package.
  - Accept the moderate `glob` (GHSA-3g3m-2fjr-6pw4) and `minimatch`
    (GHSA-g3hv-75wg-m249) advisories and the low `deepmerge` advisory
    (GHSA-gcqx-w48m-w2h4). All three are dev-only under Jest, jest pins the
    vulnerable majors, and none is reachable here. See
    `docs/dependency-caveats.md`.
  
  Refresh the lock file's in-range transitive updates. Runtime ones include:
  
  - `qs` `6.17.1` and `encodeurl` `2.0.2` under `express`
  - `tslib` `2.9.1`
  - AWS SDK internals: `@aws-sdk/*`, `@smithy/*`, `bowser`, `is-unsafe`
  
  `npm audit --omit=dev` reports no findings.
  
  TypeScript stays on 6.x; see `docs/dependency-caveats.md`.
- 42ade48: PAY-508: dependency updates for the week of 2026-11-16.
  
  - Refresh the lock file's in-range updates, including `@aws-sdk/client-s3`
    `3.1171.0` and `fast-xml-parser` `5.12.1`. A fresh install resolves these;
    consumers with a lock file keep their current versions until they refresh it
    (e.g. `npm update`).
  - Runtime dependency updates pulled in transitively through `express`:
    `router` `2.3.0` and `encodeurl` `2.0.3`. The same lock file caveat applies.
  - Move `.nvmrc` to Node `24.22.3`, the
    [November 2026 Node security release](https://nodejs.org/en/blog/vulnerability/november-2026-security-releases)
    (16 CVEs, 7 high, mostly HTTP/2 and TLS server; see
    `docs/dependency-caveats.md`). `engines` is unchanged, so consumers are not
    required to upgrade Node. The Lambdas run the AWS-managed runtime, so they
    get the fix only when AWS ships it.
  - Add an `allowScripts` policy to `package.json`: install scripts run for
    `esbuild@0.28.2` (pinned, so a newer esbuild is reviewed before its script is
    trusted) and are recorded as denied (advisory until npm enforces it) for
    `@parcel/watcher`. Neither affects consumers of the published package.
  - The AWS provider stays at `6.73.0` in both Terraform stacks, which is the
    latest release.

## 0.4.0

### Minor Changes

- c767d89: Local development no longer requires an access token.
  
  When `APP_ENV=local`, the server skips the `Authentication: Bearer ...` check,
  so requests to a locally running instance need no header and no `ACCESS_TOKEN`
  is required to set one up. The `start-pay-gov-test-server` script no longer
  prompts for a token, and now writes `BASE_URL` to the generated `.env` — without
  it the served WSDL rendered its schema imports as `undefined/wsdl/...`.
  
  Also fixes a pre-existing authentication bypass: when `ACCESS_TOKEN` was unset,
  the expected value interpolated to the literal string `Bearer undefined`, so a
  client sending that exact header authenticated successfully. A missing or empty
  token now rejects every request.
  
  Deployed environments are unaffected and continue to authenticate every request.
  The bypass is gated on `APP_ENV` rather than on a missing `ACCESS_TOKEN`, so a
  secret that fails to load rejects requests instead of accepting them, and
  Terraform now refuses to deploy with `app_env = "local"`.
- b079351: PAY-455: dependency updates for the week of 2026-09-14.
  
  Declare a supported Node range for the first time:
  `engines: { node: ">=24.20.0 <25.0.0" }`, and move the `.nvmrc` pin from
  `24.19.0` to `24.20.0` so CI installs a Node that satisfies it. This is the
  reason the release is a minor rather than a patch — consumers
  below Node 24.20.0 will now see `EBADENGINE` on install.
  
  - Upgrade `dotenv` from `^17.4.2` to `^18.0.0` (major). v18's changelog lists
    "Remove preloading", but the `dotenv/config` subpath export is still present
    and still honors `DOTENV_CONFIG_PATH` — both were verified directly against
    17.4.2 and 18.0.0 before upgrading. This matters because `jest.config.ts`
    loads env via `setupFiles: ["dotenv/config"]` and `test:integration:deployed`
    selects `.env.prod` via `DOTENV_CONFIG_PATH`.
  - Refresh `package-lock.json` so every declared dependency resolves to its
    latest in-range version, including the direct dependencies
    `@aws-sdk/client-s3` (3.1135.0), `soap` (1.12.0), `fast-xml-parser` (5.11.1),
    `@types/aws-lambda` (8.10.163), and the dev dependencies `jest` (30.5.2) and
    `@changesets/cli` (3.0.3). This supersedes Dependabot PRs #182 and #183.
  - Bump Terraform from `~> 1.15.0` to `~> 1.16.0` and the CI pin from `1.15.9`
    to `1.16.3` in both the deploy and PR-validate workflows.
  - Refresh the Terraform provider lockfiles to `hashicorp/aws` 6.65.0,
    `hashicorp/archive` 2.8.1, and `hashicorp/random` 3.9.1.
  - Replace the deprecated `data.aws_region.current.name` with
    `data.aws_region.current.region` in the `api-gateway` module, which the
    newer AWS provider flags during `terraform validate`.
  
  TypeScript remains on 6.x; see `docs/dependency-caveats.md` for the reasoning.
- 8fd2eb5: Scheduled dependency maintenance for the week of 2026-09-21.
  
  Updated npm dependencies and refreshed Terraform provider lock files.

### Patch Changes

- 19e0f40: PAY-472: dependency updates for 2026-09-28 to 2026-10-09.
  
  - Remove `nodemon` and run the local dev server with Node's built-in
    `node --watch` instead (`npm run dev`). `nodemon` was only used by that one
    script, but it was declared in `dependencies`, so it shipped to production
    installs. Removing it also drops its `chokidar`/`braces` chain, which
    `npm audit` began flagging (GHSA-vfj7-8cjw-p6xm, high) with no non-breaking
    fix available.
  - Refresh `package-lock.json` so every declared dependency resolves to its
    latest in-range version, including `@aws-sdk/client-s3` (3.1146.0), `soap`
    (1.13.2), `fast-xml-parser` (5.11.2), `dotenv` (18.0.5), `@types/aws-lambda`
    (8.10.164), `@types/luxon` (3.7.6) and the dev dependency `ts-jest` (29.4.14).
  - Refresh the Terraform provider lockfiles to `hashicorp/aws` 6.67.0 (main and
    bootstrap stacks).
  - Pin the CI Terraform version to `~1.16.0` in the deploy and PR-validate
    workflows so patch releases are picked up automatically. (Major and minor updates require human intervention)
  
  TypeScript remains on 6.x; see `docs/dependency-caveats.md` for the reasoning.

## 0.3.0

### Minor Changes

- e3e81ff: Updated npm dependencies and Terraform lockfiles.
  
  Kept TypeScript on the ts-jest-compatible 6.x line and aligned dev tooling so
  `npm ci` and `npm audit` complete cleanly.

### Patch Changes

- d04fbf6: Update `@aws-sdk/client-s3` to `^3.1106.0` and refresh the published lodash and Luxon type dependencies as part of routine dependency maintenance.
- 23caa2d: Prevent reuse of payment tokens by rejecting duplicate payment selections and returning an appropriate validation error in page responses.
- 83e7ca7: Dependency updates and resolving vulnerabilities from transitive dependencies via selective override.
- 82730e0: Refresh package dependencies and lockfiles, including `@changesets/cli` 3.x, bump Terraform in CI to `1.15.9`, and align the release documentation with the validated Changesets publish flow.
- 4089407: - Update `package.json` and `package-lock.json` for Dependency Update Week of 2026-08-24, including the latest `@aws-sdk/client-s3` and `@types/luxon` refresh plus the corresponding transitive lockfile updates.
  - Changeset action update to v2.
- 7373c01: Refresh package dependencies and lockfiles for the PAY-451 / PAY-427 dependency update, bump `actions/setup-node` to v7 across all CI workflows, drop the now-inert `read-yaml-file` and nested `@istanbuljs/load-nyc-config` `js-yaml` overrides, and align the Changesets config `$schema` with the installed `@changesets/config@4.0.0`.
- 0f8ace9: Bump @aws-sdk/client-s3 to `^3.1081.0` (minimum version 3.1081.0; routine dependency maintenance, no API or behavior changes).

## 0.2.4

### Patch Changes

- 7850174: remove js-yaml as a direct dependency as it wasn't being used

## 0.2.3

### Patch Changes

- 9efff3e: update dependencies to address vulnerabilities found in npm audit

## 0.2.2

### Patch Changes

- fbf66a2: Upgrade project dependencies; replaced jsdom with cheerio
- c66e726: Generate Pay.gov tracking ID ensuring no spaces at the beginning or end (spaces allowed only in middle characters)

## 0.2.1

### Patch Changes

- 7e7d9fb: Update dependencies to address vulnerabilities

## 0.2.0

### Minor Changes

- 70cef0f: Adds support for mocking successful PayPal payment responses using a token-based flow.

  The pay page now shows a "Complete Payment (PAYPAL - Success)" link. Clicking it calls the `POST /pay/PAYPAL/Success?token={token}` endpoint, which marks the token as a PAYPAL payment.

  After a token is marked as PAYPAL Success, `completeOnlineCollectionWithDetails` and `getDetails` return:
  - `transaction_status` of `Success`
  - `payment_type` of `PAYPAL` for both responses

- 4ecc3d6: Adds support for mocking failed PayPal payment responses using a token-based flow.

  The pay page now shows a "Complete Payment (PAYPAL - Failed)" link. Clicking it calls the `POST /pay/PAYPAL/Failed?token={token}` endpoint, which marks the token with `paypal_initiated_at` and `failed_payment`.

  After a token is marked as PAYPAL Failed, `completeOnlineCollectionWithDetails` and `getDetails` return:
  - `transaction_status` of `Failed`
  - `payment_type` of `PAYPAL`

- b4251ff: Return 21-character alphanumeric paygov_tracking_id matching Pay.gov specification
- f44f2ac: Adds support for mocking ACH successful payment responses using a token-based flow.

  The pay page now shows a "Complete Payment (ACH - Success)" link. Clicking it calls the generalized `POST /pay/:paymentMethod/:paymentStatus?token={token}` endpoint, which replaces the previous `POST /pay/fail` endpoint and handles all payment method and status combinations.

  After a token is marked as ACH Success, `completeOnlineCollectionWithDetails` and `getDetails` return:
  - `transaction_status` of `Received` for the first 15 seconds after initiation
  - `transaction_status` of `Success` after 15 seconds
  - `payment_type` of `ACH` for both responses

- 1d07cb2: Improves reliability, security, and test coverage for Lambda, local Express routes, and deployment packaging.

  Key updates include:
  - Unified local and API Gateway error handling through shared helpers, with clearer behavior for 4xx vs 5xx responses.
  - Hardened local file reads against path traversal by validating resolved paths and rejecting parent/absolute traversal inputs.
  - Strengthened script-serving flow with strict filename validation and safer not-found mapping behavior.
  - Refactored script and payment-status handlers for better reuse and consistency between local and Lambda execution paths.
  - Updated mark-payment-status behavior and tests to align response content types and body formats across success and error scenarios.
  - Added new API Gateway endpoints for /pay/:method/:status endpoint and /scripts.
  - Migrated WSDL/static file handling to filesystem-backed sources and simplified Terraform Lambda packaging/deployment paths.
  - Expanded and stabilized unit/integration coverage, including BASE_URL handling and deterministic integration behavior in CI/local runs.
  - Enabled and aligned GitHub workflow test execution for the branch and follow-up test contract updates.

- 499453d: Adds support for mocking ACH failed payment responses using a token-based flow.

  The pay page now shows a "Complete Payment (ACH - Failed)" link. Clicking it calls the `POST /pay/ACH/Failed?token={token}` endpoint, which marks the token with both `failed_payment` and `ach_initiated_at`.

  After a token is marked as ACH Failed, `completeOnlineCollectionWithDetails` and `getDetails` return:
  - `transaction_status` of `Received` for the first 60 seconds after initiation
  - `transaction_status` of `Failed` after 60 seconds
  - `payment_type` of `ACH` for both responses

### Patch Changes

- 9d5c9f8: Move the GitHub OIDC deployer role and its inline policy into a separate
  `terraform/bootstrap/` stack, applied manually with `aws sso login`. This
  removes the chicken-and-egg where the deployer's permissions were managed by
  the same Terraform state that uses the deployer to apply changes. Also adds
  the missing `logs:CreateLogGroup` and related log-lifecycle permissions that
  caused the recent net-new Lambda deployment to fail. No app behavior or
  runtime contract changes.
- d9d6667: Adds support for mocking failed credit-card payment responses using a token-based flow.

  The new `POST /pay/fail?token={token}` endpoint marks that token as failed. After the token is marked failed, `completeOnlineCollectionWithDetails` and `getDetails` return `transaction_status` as `Failed` for that specific payment while keeping `payment_type` as `PLASTIC_CARD`.

  Moves pay-page link override logic to an external script served from `GET /scripts/:file`, with token passed via query string.

  Also adds integration coverage for:
  - failed-payment flow, including duplicate failed-mark requests returning an error
  - script-serving endpoint behavior (`200` for known scripts, `404` for unknown scripts)
  - static asset parity between `src/static/html` and `terraform/static/html`, including an explicit `override-links.js` sync check

  Updates local testing documentation to clarify that the manual `POST /pay/fail?token={token}` curl step is optional when the failed-payment link on the pay page has already been clicked.

- ca38767: Reject `completeOnlineCollection` and `completeOnlineCollectionWithDetails` requests that do not include `tcs_app_id`, matching Pay.gov behavior more closely.

  Requests missing `tcs_app_id` now return an HTTP 400 response. The SOAP fault body includes return code `4019` and the message `No agency application found for given tcs_app_id.`

- 56ab722: PAY-299: Stop overloading `NODE_ENV` to encode deployment topology. Restrict
  `NODE_ENV` to its three legal values (`development | production | test`) and
  introduce a new `APP_ENV` variable (`local | dev | test`) for the deployment
  context. Read `APP_ENV` through the typed accessor in `src/config/appEnv.ts`
  (`getAppEnv()`, `isLocal()`); the TypeScript compiler now
  rejects any string equality between `NODE_ENV` and disallowed values like
  `"local"` or `"prod"`.

  Also fixes a latent bug in `src/client/storageClient.ts` — the previous
  `switch` returned `undefined` for any `NODE_ENV` value other than `"local"`
  or `"development"` (including `"production"`, the value the README
  documented). The new branch uses `isLocal()` and always returns a valid
  client.

  Adds the missing `.env.example` referenced by `running-locally.md`. Deployed
  environments get their configuration from Terraform — see
  [ADR 0004](doc/architecture/decisions/0004-app-env-vs-node-env.md).

- 1d855d6: Refactors ACH transaction status timing to use a single shared `ACH_THRESHOLD_SECONDS` constant set to `15`.

  This replaces separate hardcoded timing values in ACH status resolution and keeps successful and failed ACH transitions consistent.

  Specifically, the ACH-failed `Received` window now changes from 60 seconds to 15 seconds to match `ACH_THRESHOLD_SECONDS`.

- 3ba9e66: Changes the generate paygov-token from 36 characters to 32 (stripping out the dashes) to match what Pay.gov docs say we should expect, as well as the results of running npm audit fix.
- 5d89dfc: Fixes terraform apply never firing in the deploy workflow when terraform plan detected changes.

  The root cause was two-fold: GitHub Actions runs shell scripts with `set -e` by default, which killed the script before the exit code from `terraform plan -detailed-exitcode` could be captured, and the `hashicorp/setup-terraform@v3` wrapper was swallowing terraform's exit code. The fix adds `set +e` around the plan command and disables the terraform wrapper (`terraform_wrapper: false`) in both `deploy.yml` and `pr-validate.yml`.

  Also adds a "Check for plan failure" guard step in both workflows that fails the build when terraform plan returns an error (exit code 1), and a lint step in PR validation that verifies `set +e` is present before any `-detailed-exitcode` usage to prevent regression.

- 955ea35: Adds running-locally documentation for faster developer setup, and patch and version updates on package.json

## 0.1.1

### Patch Changes

- c0c73cf: Added further documentations for the changesets publishing workflow
- 9704589: Updated token used by changesets to be a personal access token
- fa47179: Moved dev dependencies to normal dependencies to fix issues running test server after installing from npm

## 0.1.0

### Minor Changes

- b70cacb: Updated repo to have it be published to npm. Created script to allow local server to be run after being installed into node_modules.
