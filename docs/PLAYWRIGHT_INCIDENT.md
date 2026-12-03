# Playwright teaching-example failure

## Preserved evidence

The ordinary-terminal report at `2026-12-03T22:12:58.278Z` recorded eight passing tests and one timeout in each development and production suite. The failing scenario is `all teaching examples, minimum choice, mapping and replay`, declared at `e2e/app.spec.ts:193`. It reached line 213 and timed out waiting for `getByLabel("Speed", { exact: true }).selectOption("30")`.

The earlier JSON error was preserved locally in `work/pre-upload-e2e-production-results.json`; the sanitized aggregate report is committed as `results/archive/pre-upload-verification.json`. It confirms that both download scenarios passed in that run.

Later sandbox runs replaced the original test-results directory. Inspection of the currently available error context and trace ZIP finds a Chromium MachPortRendezvous process-launch denial before page creation, and no failure screenshot. The original assertion-run screenshot/trace are no longer available at their former paths. They must not be described as reviewed or used to establish the fix. Current launch-failure evidence was copied to `work/upload-incident` before another run.

## Root cause and fix

The Speed select was wrapped in an implicit label containing both the visible label text and the select/options. The exact Playwright label lookup did not resolve it, so the test never reached the later replay assertions. The select now declares `aria-label="Speed"`, giving it an unambiguous accessible name independent of its descendants. The visible label, speed values and all test assertions remain unchanged. No timeout increase, forced interaction, skip or weaker selector was introduced.

The fix is in `src/components/Playback.tsx`, commit `ae4a5b3`. Subsequent local verification passes unit/integration/invariant checks, types, lint and production build; this agent's host still blocks spawned Chromium with its sandbox enabled. The same full verification suite runs in GitHub Actions; its actual outcome is recorded separately in the GitHub delivery evidence when available. A local launch blocker is not a passing browser test.

## First GitHub Actions run
Run 47222600174 passed core checks but the Linux host blocked bundled Chromium before assertions with “No usable sandbox.” CI now uses the Ubuntu 24.04 runner’s installed Chrome through `PLAYWRIGHT_CHANNEL=chrome`, whose normal install path is covered by the existing OS AppArmor policy. `chromiumSandbox: true` remains enabled. No AppArmor policy, kernel setting, OS protection or test assertion was weakened. See Chromium’s official explanation: https://chromium.googlesource.com/chromium/src/+/main/docs/security/apparmor-userns-restrictions.md.

## Successful full rerun
GitHub Actions run [47223517937](https://github.com/qida866/dlx-sudoku-lab/actions/runs/47223517937), commit a83d425, passed all 31 unit/invariant tests, all 9 development and all 9 production browser tests. The original teaching-example test and both export tests passed. Types, lint, coverage, build and production checks also passed. Actual artifact evidence is preserved in results/ci-verification.json. The local macOS launch limitation remains separate from this successful CI result.
