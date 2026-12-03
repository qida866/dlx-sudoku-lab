# Final delivery report

DLX Sudoku Lab: browser-only React/TypeScript/Vite exact-cover teaching and experiment application. Evidence date 2026-12-03T23:04:59.347Z. Private repository: https://github.com/qida866/dlx-sudoku-lab. Upload: main pushed and verified. Public website deployment is pending Vercel CLI authentication. GitHub Actions: success; https://github.com/qida866/dlx-sudoku-lab/actions/runs/47223517937; tested commit a83d425fe849ec86fd3fe078e21e8077bc334125. See results/github-delivery.json for the recorded check time.

## Completed features and scope
- Implemented and verified by unit/invariant/oracle tests: four solver families, six configurations, true circular linked DLX, reversible Cover/Uncover, reconstruction, bounded solution counting, independent validator, 729×324/2916 encoding. 31/31 tests passed.
- Implemented and observed in the supported browser: five pages, editing and edge statuses, actual-event playback, local matrix, linked-node and bounded-tree visualizations, guaranteed backtrack, worker solving/benchmarking, charts and presentation controls. Exact observations are listed in docs/TESTING_AND_VERIFICATION.md; do not infer exhaustive coverage of every combination.
- Implemented and locally checked: refresh-safe routes, production assets, static hosting configuration, dependency-free offline HTTP server, reproducible recorded data, source/dataset/tests/documentation and four-person guide.
- Verified in sandboxed GitHub CI: all nine development and all nine production Playwright scenarios, including worker benchmarks and CSV/JSON download contents. Local agent Chromium launch remains blocked. Not yet verified: Vercel/Pages routing after deployment, Safari/Firefox and physical classroom projector.
- Partial relative to original prompt: 40 unique generated puzzles are four clue-count groups, not calibrated Easy/Medium/Hard/Challenging classes. Presentation mode enlarges the view; it does not invoke OS fullscreen. Visualization is a bounded projection/recording, not a full live-recursion debugger.
- Deployment status is recorded above. Not performed: paid resources, measured memory study, completed personal reports/peer scores or a final slide deck (a 14-slide outline and handbook draft are provided).

## Actual tests
- unit: **passed** (31/31).
- coverage: **passed**.
- typecheck: **passed**.
- lint: **passed**.
- build: **passed**.
- production: **passed**.
- e2e: **passed** (9/9).
- e2e-production: **passed** (9/9).

Coverage: 100% lines, 97.15% branches, 100% functions for core algorithms and benchmark utilities. Full evidence: results/ci-verification.json (successful Linux CI), results/verification.json (local macOS checks), production-check.json, playwright-diagnostic.json, browser-verification.json and export-artifact-check.json. All 720 CLI CSV/JSON records were checked for matching identity, validity, status, timing and N/A values; browser downloads are separately verified by the passing CI export scenarios. Browser observations and blocked local CLI E2E runs are separate from remote CI. GitHub Actions: success; https://github.com/qida866/dlx-sudoku-lab/actions/runs/47223517937; tested commit a83d425fe849ec86fd3fe078e21e8077bc334125. See results/github-delivery.json for the recorded check time.

## Actual benchmark results
| Configuration | Valid / runs | Timeouts | Median ms | Q1–Q3 ms | Median nodes | Median backtracks |
|---|---:|---:|---:|---:|---:|---:|
| Traditional backtracking | 120/120 | 0 | 0.0293 | 0.0136–0.3186 | 241 | 192 |
| Backtracking + MRV | 120/120 | 0 | 0.0245 | 0.0179–0.0425 | 45 | 0 |
| DLX · first | 120/120 | 0 | 0.0684 | 0.0398–0.6936 | 362.5 | 281.5 |
| Algorithm X · minimum | 120/120 | 0 | 1.2450 | 1.0564–1.4269 | 81 | 0 |
| Algorithm X · first | 117/120 | 3 | 4.8204 | 1.6370–78.5147 | 334 | 253 |
| DLX · minimum | 120/120 | 0 | 0.0496 | 0.0447–0.0546 | 81 | 0 |

Measured at 2026-12-03T21:47:47.190Z; {"runtime":"v24.14.0","platform":"darwin","arch":"arm64","cpu":"Apple M5 Pro"}. Seed 20261203, 3 measured repetitions, 1 warm-up per puzzle/configuration, 1000 ms deadline, first solution, tracing off. See docs/EXPERIMENT_RESULTS.md for paired findings and limitations; results/benchmark.json and .csv are authoritative.

## Bugs fixed during submission audit
- Deep links now select the right page after refresh; browser Back/Forward and subpath routing are handled.
- Baseline preprocessing includes shared validation and deadline accounting; completed solution-limit stops are not reclassified by cleanup time.
- First-column choice avoids the unnecessary minimum scan.
- Playback at the end restarts correctly; the final search-tree row is not clipped.
- Numeric keyboard input replaces an existing cell; worker errors are visible; benchmark repetitions are clamped and exports attach a temporary download anchor.
- Playback Speed has an explicit accessible name; the exact-label test now passes without weakened assertions. CI uses system Chrome with its sandbox enabled.
- Documentation/report generation now derives outcomes from evidence instead of fixed historical counts.

## GitHub and deployment readiness
Source control preparation includes .gitignore, lockfile, Node version, CI, PR template and GITHUB_SETUP.md. Local commit status should be checked with git log -1 and git status; see the recorded remote status below. Private repository: https://github.com/qida866/dlx-sudoku-lab. Upload: main pushed and verified. Public website deployment is pending Vercel CLI authentication. GitHub Actions: success; https://github.com/qida866/dlx-sudoku-lab/actions/runs/47223517937; tested commit a83d425fe849ec86fd3fe078e21e8077bc334125. See results/github-delivery.json for the recorded check time.

Vercel settings: Framework Vite; root directory .; install npm ci; build npm run build; output dist; Node 22.x; no environment variables. Leave BASE_PATH unset. vercel.json provides SPA rewrites. Local production checks are not evidence of successful Vercel deployment. The owner has approved free-plan public deployment. Follow VERCEL_DEPLOYMENT.md; verify all deep links and worker actions on the resulting HTTPS URL. No backend, localhost dependency, account or external AI service is needed by the compiled client.

## Team and classroom handoff
TEAM_GUIDE.md contains access, cloning, branches/PRs, source structure, proposed four-person responsibilities, study paths and individual-report requirements. Member 1 models Sudoku/exact cover; Member 2 explains Algorithm X/DLX/invariants; Member 3 demonstrates visualizations/UI; Member 4 analyzes experiments and limitations. These are proposed assignments, not claims of actual contributions.

Follow docs/DEMO_SCRIPT.md: Overview → candidate r1c3d4 and constraints 2/84/183/246 → classic matrix → Guaranteed backtrack with First available → index 5 DEAD-END → index 6 UNCOVER → independently validated Sudoku → Quick check → recorded experiment and exports. Keep results available and use Cancel if a live run is slow. npm run pack:demo creates release/dlx-sudoku-lab-offline.tar.gz; transfer with a working Node 22+ installation and follow docs/OFFLINE_DEMO.md. Rehearse once on the classroom laptop with networking off.

## Academic rubric coverage
| Rubric | Evidence | Remaining human responsibility |
|---|---|---|
| Deep algorithm understanding (30) | Mapping, linked structure, correctness proof/invariants, brute-force oracle, complexity, handbook | Each member must explain the mechanism and reverse restoration |
| AI innovation (30) | Actual-event matrix/pointer/tree visualizations, reproducible six-configuration experiment, interactive web application | Explain original learning value; complete actual contribution/reflection |
| Insight/explanation/verification (10) | Research questions/hypotheses, raw data, paired comparisons, test evidence, limitations and AI usage log | Explain the resolved CI sandbox configuration and critically discuss dataset bias |
| Academic deliverables | All 18 requested documents plus four individual templates, team/deployment/offline guides | Fill reports (≤2 pages each), peer reviews, finalize handbook/slides and rehearse ≤20 minutes |

No grade, instructor approval, exhaustive UI coverage or successful publication is asserted.
