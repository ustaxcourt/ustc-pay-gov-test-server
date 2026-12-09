# Dependency Caveats

What is intentionally **not** on its latest version, which vulnerabilities are
accepted, and why. Required by the recurring dependency-update work (PAY-367 and
successors). Keep it to live decisions: per-pass detail belongs in the
changeset, and git history has the full write-ups of past entries.

---

## How to use this file

- **Deferred upgrade or accepted vulnerability:** add an entry below and a row
  to [Current status](#current-status). Give the reason, how reachable it is,
  and a revisit condition. If it needs its own ticket, cut it, notify the PO,
  and link it.
- **Resolved:** move it to [Removed](#removed) as one line with the date and
  why. Don't leave closed entries in the live sections.
- **Each pass:** add one line to [History](#history), re-check every revisit
  condition in Current status, and update its "Last checked" date.
- **Override or accept?** Override a vulnerable transitive package only when
  both hold: (a) a patched version exists and the parent's use of it was
  checked against that version, and (b) the code is reachable, or the finding
  is high/critical. Otherwise accept it here.
- **Dependabot:** fold runtime-dependency PRs into the weekly manual PR and
  close them with a link to it. The PR Validate `plan` job skips Dependabot
  branches, and a runtime bump changes the Lambda bundles, so merging one
  directly deploys a change nobody planned. Dismiss an alert as "vulnerable
  code is not actually used" only once that is confirmed.
- **Audit:** run `npm audit` and `npm audit --omit=dev` (what reaches
  consumers). The PR Validate `audit` job only fails on high/critical, so
  moderate and low findings still need an entry. A clean audit isn't proof;
  see [Lessons](#lessons).
- **A high/critical with no fix** fails the `audit` job on every PR. Look for
  a fix via `npm update` or an override first. If there's none and the code
  is unreachable, accept it here and change the job to read
  `npm audit --json` and fail only on high/critical IDs missing from an
  accepted-ID list. Every ID in that list needs an Accepted entry here;
  removing the entry means removing the ID.
- **Releases:** a merged fix doesn't reach consumers until the "Version
  Packages" PR is merged. When you flag the PO, say whether it's open and how
  many changesets it holds.

---

## Current status

| Item                                       | Kind     | Revisit when                           | Last checked |
| ------------------------------------------ | -------- | -------------------------------------- | ------------ |
| TypeScript 6 → 7                           | Deferred | `ts-jest` accepts TypeScript 7         | 2026-11-12   |
| `babel-plugin-istanbul`, `test-exclude`    | Override | Jest bumps them itself                 | 2026-11-12   |
| `glob` GHSA-qxr8-q827-836c (moderate)      | Accepted | Jest moves to `glob@>=14.0.6`          | 2026-12-04   |
| `minimatch` GHSA-g3hv-75wg-m249 (moderate) | Accepted | With `glob`                            | 2026-12-04   |
| `minimatch` GHSA-c859-jr93-m5j4 (moderate) | Accepted | With `glob`                            | 2026-12-04   |
| `deepmerge` GHSA-gcqx-w48m-w2h4 (low)      | Accepted | A fix ships, or `jest-config` drops it | 2026-12-04   |

---

## Deferred upgrades

### TypeScript 6.x → 7.x (deferred 2026-09-17)

- **Current:** `^6.0.3`. **Latest:** `7.0.2`.
- **Why:** `ts-jest` (latest `29.4.15`) declares peer `typescript >=4.3 <7`,
  so TypeScript 7 would put the whole Jest suite on an unsupported pairing.
- **When unblocked:** this is a compiler major with a test-runner change, so
  it gets its own ticket. Cut it and flag the PO.

---

## Overrides in place

### `babel-plugin-istanbul@^8.0.2`, `test-exclude@^8.0.0` (since 2026-07-29)

- **Fixes:** GHSA-mh99-v99m-4gvg, `brace-expansion` (high), through
  `babel-plugin-istanbul` → `test-exclude` → `glob` → `minimatch`.
- **Why it's needed:** Jest still supports Node 18, so it holds these back;
  `test-exclude@8` needs Node ≥ 20, and this repository targets Node 26.
- **Why both stay:** `babel-plugin-istanbul@8.0.2` asks for `test-exclude
^7.0.1`, which pulls `glob ^10`. `babel-plugin-istanbul`'s `latest`
  dist-tag is still `8.0.0`, so without the override npm resolves the older
  release. (The `glob` override was dropped 2026-10-21; Jest now asks for
  `^13.0.6` itself.)
- **Before removing:** re-run `npm audit` and check the tree has no nested
  vulnerable copies.

---

## Accepted vulnerabilities

### GHSA-qxr8-q827-836c — glob@13.x (moderate), accepted 2026-12-04

- **Advisory:** `ignore` patterns do not enforce the same brace expansion limit as
  the primary pattern, allowing excessive processing in crafted glob inputs.
  Fixed in `14.0.6`.
- **Chain (dev-only):** `@jest/reporters`, `jest-config`, `jest-runtime`, and
  `test-exclude`.
- **Not reachable:** all patterns originate from repository-controlled Jest
  configuration. No caller passes untrusted glob patterns.

### GHSA-g3hv-75wg-m249 — minimatch@10.x (moderate), accepted 2026-11-10

- **Advisory:** a crafted pattern can blow up brace expansion (DoS). Fixed in
  `11.0.1`.
- **Chain (dev-only):** `glob@13.0.7` and `test-exclude@8.0.0`, both on `^10`.
- **Not reachable:** the only patterns are Jest's `testMatch` and coverage
  globs from this repo's config.

### GHSA-c859-jr93-m5j4 — minimatch@10.x (moderate), accepted 2026-12-04

- **Advisory:** `minimatch.escape()` may produce patterns that match more or less
  than the literal input. Fixed in `11.0.8`.
- **Chain (dev-only):** via `glob@13.x` and `test-exclude@8.0.0`.
- **Not reachable:** the repository does not call `minimatch.escape()`
  directly. The affected copies are only used through Jest tooling and
  repository-controlled glob configuration.
- **Revisit:** together with GHSA-g3hv-75wg-m249 when Jest moves to a
  `glob`/`minimatch` version that includes the fix.

### GHSA-gcqx-w48m-w2h4 — deepmerge@4.3.1 (low), accepted 2026-11-10

- **Advisory:** `mergeObject()` allows prototype poisoning. No fixed release.
- **Chain (dev-only):** `jest` → `@jest/core` → `jest-config`.
- **Not reachable:** it only merges Jest's defaults with this repo's Jest
  config.

---

## Lessons

Things that cost time once. Check them on every pass.

- **A clean `npm audit` isn't proof the tree is patched.** The `body-parser`
  and `qs` advisories fixed on 2026-10-22 were only repository advisories, not
  yet in the GitHub Advisory Database that audit reads. Also check
  `npm outdated --all` and the GitHub advisories for production packages.
- **Run a full `npm update`, not just floor raises plus `npm install`.** The
  2026-10-21 pass missed an in-range `qs` fix that way.
- **`npm ci` on the `.nvmrc` Node is the real gate.** A lock generated with a
  different npm can pass `npm test` and fail `npm ci` in CI.
- **`engines` floor vs `.nvmrc`:** the `engines` floor must never sit above
  `.nvmrc`, or every CI install emits `EBADENGINE`. A security-only Node patch
  moves `.nvmrc` alone, so consumers aren't forced to upgrade.
- **dotenv 18's changelog says preloading was removed. It wasn't, for us.**
  `dotenv/config` (Jest `setupFiles`) and `DOTENV_CONFIG_PATH` both still work;
  18 only dropped the `./lib/cli-options` and `./lib/env-options` subpaths.
  Verified on 17.4.2 and 18.0.0.
- **Terraform CLI moves:** change both stacks' `required_version`, the two CI
  `terraform_version` pins and the two READMEs together. When 1.18 ships,
  check its changelog for breaking changes first.
- **Runtime bumps deploy:** `terraform/build.sh` bundles runtime dependencies
  into the Lambdas, so bumping one changes `source_code_hash`, and the deploy
  does a real apply. Keep the esbuild `--target` and Terraform
  `lambda_runtime` on the same Node major version.
- **AWS-managed Lambda runtime patches:** Lambda uses the AWS-managed
  `nodejs26.x` runtime, so AWS controls when Node.js security patches
  become available. Updating `.nvmrc` does not update the deployed
  Lambda runtime's patch version. After relevant Node.js security
  releases, verify the deployed `process.version` and reassess any
  outstanding runtime advisories.

---

## Removed

- **GHSA-hp3w-g68c-fv3c** `sprintf-js` (moderate): accepted 2026-10-14;
  GitHub withdrew the advisory 2026-10-22. The package remains installed
  as a dev-only transitive dependency through Jest coverage tooling, but
  the withdrawn advisory no longer requires an accepted-risk entry.
- **GHSA-rgw5-rvv9-x895** `brace-expansion` (high): resolved 2026-10-05 by
  removing `nodemon`. The package remains installed as a dev-only transitive
  dependency through Jest, but the resolved `5.0.13` version is patched
  against this advisory.
- **`typescript` and `@types/*` in `dependencies`:** moved to `devDependencies`
  with `soap` on 2026-10-14 (PAY-494), once `start-pay-gov-test-server` stopped
  compiling at startup.
- **Node.js 24 Lambda runtime advisory tracking:** removed 2026-12-08
  (PAY-401) after migrating from `nodejs24.x` to `nodejs26.x`.
  The Node 24-specific advisory acceptance no longer applies.

---

## History

One line per pass. See each pass's changeset and `CHANGELOG.md` for details.

- **Week of 2026-12-07 (PAY-401):** upgraded Node.js 24 → 26 across the
  repository; `.nvmrc`, `engines`, Lambda runtime (`nodejs26.x`), and esbuild
  targets updated; removed the Node 24 runtime advisory tracking entry.

- **Week of 2026-11-23 (PAY-511):** in-range dependency refresh; AWS provider
  6.73.0 → 6.74.0; accepted new advisory GHSA-c859-jr93-m5j4 (`minimatch`) and
  updated the `glob` advisory tracking to GHSA-qxr8-q827-836c.

- **Week of 2026-11-16 (PAY-508):** in-range lock refresh (`@aws-sdk/client-s3`,
  `fast-xml-parser`, `router` 2.3.0, `encodeurl` 2.0.3); `.nvmrc` → 24.22.3
  for the Nov 2026 Node security release; `allowScripts` added; AWS provider
  stays 6.73.0.

- **Week of 2026-11-09 (PAY-507):** `follow-redirects` 1.16.3 (high, dev-only);
  runtime floors raised (`@aws-sdk/client-s3`, `dotenv`, `fast-xml-parser`);
  glob, minimatch and deepmerge accepted; `sprintf-js` removed; added the
  PR Validate `audit` job; split the Terraform concurrency group so PR plans
  can't cancel a deploy; AWS provider 6.72.0 → 6.73.0 in both locks, now
  hashed for the same five platforms as `archive` and `random`.
- **Week of 2026-10-26 (PAY-502):** AWS provider 6.70.0 → 6.72.0 in both
  locks; no npm changes.
- **Week of 2026-10-19 (PAY-499):** `body-parser` 2.4.0 (high) and `qs`
  6.16.1, both unreachable; dev-only `undici` 7.30.1; `.nvmrc` → 24.22.1;
  Terraform → 1.17; esbuild target → `node24`; `glob` override dropped.
- **Week of 2026-10-12 (PAY-494):** `handlebars` (3 critical) and
  `shell-quote` (critical) fixed, both dev-only; `sprintf-js` accepted.
- **Week of 2026-09-14:** no findings; `.nvmrc` → 24.20.0 and an explicit
  `engines` of `>=24.20.0 <25.0.0`.
