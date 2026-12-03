# AI-assisted development record

This is a record of actions observed during this build, not invented student experience. No team member contributions, instructor approval or personal reflections are claimed.

## Actual assistance
The user supplied the complete project requirements and authorized direct implementation in the dlx-sudoku-lab project directory. The assistant read the complete prompt and inspected the empty folder, implemented algorithms, React pages, real trace snapshots, a worker benchmark, seeded dataset generation, tests, documentation and deployment configuration. Core search and UI code were generated with AI assistance and then exercised using automated tests and browser tools. No subagents were used. Runtime solving requires no AI service.

## Observed failures and corrections
1. Initial npm installation could not resolve registry hosts in the restricted environment. Network permission was requested; installation then succeeded, with the npm cache inside the project.
2. An unnecessary data-URL CSS import triggered Vite/PostCSS ENOENT. It was removed; the later build and browser load succeeded.
3. ESLint traversed downloaded browser resource scripts in .cache. The project ignore list was corrected; application lint subsequently passed.
4. The first cross-algorithm test assumed every solver would solve the sparse Hard fixture within 15 seconds. Traditional backtracking timed out. Bit-mask legality checks improved baseline performance without changing selection/digit order. A subsequent run reached a timeout in conventional first-column Algorithm X. The test contract was corrected to distinguish expensive legitimate timeouts from invalid solutions, while still requiring all configurations to agree on other unique fixtures and efficient strategies to solve Hard. The algorithm's search space was not hidden or its timeout reported as success.
5. Playwright downloaded Chromium successfully but the standalone runner was denied macOS MachPortRendezvous registration by the host sandbox. Two actual runner attempts failed before tests started. Browser verification continued through the supported in-app browser; this did not resolve the runner limitation.
6. Formatting source triggered a development reload and reset page state during browser testing. The browser state was re-read and the intended page reopened before continuing.
7. A browser range fill changed the DOM value without moving React's recorded event, and standalone Playwright does not support filling a range control as text. The E2E test was corrected to use Rewind and five Step clicks; actual browser steps showed DEAD-END and UNCOVER.
8. Desktop visual inspection showed the overview candidate label wrapping. A wider candidate card and no-wrap text corrected that presentation issue.
9. The linked-list view was improved from a visible-order projection to actual pointer-based arrows with inactive/restored node markers. Trace tests compare sampled pointers to real nodes.

## Evidence and boundaries
Final core tests, type checking, lint and build passed; actual experiment files contain every measured run and timeout. The UI was operated and inspected in a browser, including edge statuses and worker benchmarks. Standalone E2E completion, export file round trips, cross-browser testing and remote deployment remain unverified. Primary reference metadata were checked on arXiv; no reference approval, fake citation or fictitious AI mistake was added.

Students must read and explain the invariant, reverse restoration and experimental caveats, rerun checks on their own machines and fill individual reflections based on their own work.

## Submission audit — December 3, 2026
The agent found and fixed refresh routing, baseline validation timing, late deadline classification after a solution limit, unnecessary first-column scans, end-of-trace replay, a clipped search-tree row, numeric cell replacement, and benchmark input/export handling. Five regression tests were added. Chromium headless-shell and full-browser launches were investigated with chromiumSandbox=true; the host process restriction persisted. No OS security was disabled. New reports are generated from recorded evidence rather than historical hardcoded counts. Actual updated outcomes are in TESTING_AND_VERIFICATION.md; no member contribution is inferred.

## Private GitHub upload preparation
A later ordinary-terminal verification report recorded 8/9 passing Playwright scenarios in both development and production, including actual CSV/JSON downloads. The remaining failure was an exact accessible-label lookup for Speed. The selector now has an explicit aria-label. The agent reran verification: core/type/lint/build checks passed; this host still denied standalone Chromium launch. The earlier report is retained under results/archive/pre-upload-verification.json. No OS security settings were changed.
