# DLX Sudoku Lab

Algorithm X with Dancing Links: a browser-only teaching application for Sudoku, exact-cover visualization and reproducible experiments. React, TypeScript and Vite; no backend, accounts, database or external AI service.

## Install and run

Install Node 22+ (this local run used Node 24.14.0). Clone the private team repository (owner invitation required), then:

```bash
git clone https://github.com/qida866/dlx-sudoku-lab.git
cd dlx-sudoku-lab
npm ci
npm run dev
```

Open the URL printed by Vite. Production preview:

```bash
npm run build
npm run preview
```

Serve over HTTP; opening `dist/index.html` with `file://` is unsupported. Solving and benchmarking run in Web Workers. `/`, `/solver`, `/lab`, `/benchmark` and `/learn` support refresh on configured hosts.

## Features

- Real circular doubly linked DLX, conventional Map/Set Algorithm X, fixed-order Sudoku backtracking and MRV: six configurations.
- Editable board, nine presets, independent solution validation, invalid/unsatisfiable/unique/multiple outcomes and bounded counting.
- Actual recorded events, Cover/Uncover pointer snapshots, local matrix and bounded search tree; guaranteed-backtracking example.
- Worker benchmarks, seeded random order, warm-ups, repeated measurements, timeouts, five charts and CSV/JSON export.
- Forty generated unique puzzles in four target clue-count groups (not calibrated difficulty classes), actual recorded measurements, academic documentation and four-person team guide.

## Verification

```bash
npm run browsers              # project-local Chromium installation
npm run verify                # unit, coverage, types, lint, build, HTTP checks, dev + production E2E
npm run diagnose:browser      # records Chromium launch diagnostics with sandbox enabled
npm run report                # regenerate reports from saved evidence
```

Individual commands: `npm test`, `npm run test:coverage`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:e2e`, `npm run test:e2e:production`. Linux CI installs browser system dependencies with `node scripts/playwright.mjs install --with-deps chromium`.

Read **FINAL_DELIVERY_REPORT.md** and **docs/TESTING_AND_VERIFICATION.md** for actual current outcomes. GitHub Actions [run 47223517937](https://github.com/qida866/dlx-sudoku-lab/actions/runs/47223517937) passed 31 unit/invariant tests, 9 development E2E tests and 9 production E2E tests, plus coverage, types, lint, build and production checks. CI uses system Chrome with its sandbox enabled. This agent’s local macOS sandbox still blocks Chromium before assertions; that local blocker is recorded separately. Do not disable OS security.

## Reproduce experiments

```bash
npm run dataset          # deterministic 40-puzzle dataset, seed 20261203
npm run benchmark        # 240 warm-ups and 720 measurements
npm run build            # include updated recorded data in the website
npm run report
```

Raw evidence: `results/benchmark.json`, `results/benchmark.csv`, and browser-readable `public/benchmark.json`. Methodology and analysis: `docs/EXPERIMENT_METHODOLOGY.md`, `docs/EXPERIMENT_RESULTS.md`. Timings vary by machine; timeouts are retained and excluded from successful-run medians. Historical pre-audit measurements remain under `results/archive/`.

## Source map

| Path | Purpose |
|---|---|
| `src/algorithms/` | Encoding, validators, solvers, metrics and events |
| `src/components/`, `src/pages/` | Five pages and visualizations |
| `src/workers/`, `src/utils/` | Background computation, experiments and routes |
| `src/datasets/` | Seeded puzzles and teaching fixtures |
| `src/tests/`, `e2e/` | Unit/invariant/oracle/integration and browser tests |
| `scripts/` | Reproduction, verification, evidence reports and offline server |
| `results/`, `public/` | Actual experiment and verification evidence |
| `docs/` | Algorithm theory, academic deliverables and demo workflow |

## Submission and collaboration

- **TEAM_GUIDE.md**: four-person responsibilities, code study, branches/PRs and individual reports.
- **GITHUB_SETUP.md**: exact manual repository and push steps. The private repository is `qida866/dlx-sudoku-lab`; see `results/github-delivery.json` for the recorded upload and CI status.
- **VERCEL_DEPLOYMENT.md**: Vite / `npm ci` / `npm run build` / `dist` / Node 22.x; no environment variables. Free-plan public deployment is owner-authorized; actual status is recorded in the deployment guide. Leave `BASE_PATH` unset for Vercel. Optional GitHub Pages uses its manual workflow and repository base path.
- **docs/DEMO_SCRIPT.md**: five-minute live sequence within the 20-minute presentation.
- **docs/OFFLINE_DEMO.md**: `npm run pack:demo`, transfer `release/dlx-sudoku-lab-offline.tar.gz`, then run `node scripts/offline-server.mjs`. Requires Node but no npm install or network on the demo laptop.

## Limits and academic integrity

Playback records completed computation; it does not suspend recursive search. Solver/Lab traces cap at 5,000/1,500 events, pointer snapshots sample 100 nodes, and the tree shows 24 recent events. Large fixed-order searches can time out. Dataset bias, timer precision, memory not measured, remote deployment and browser verification gaps are documented. Individual reports and peer scores must be completed truthfully by team members. No instructor approval or universal performance advantage is claimed.

中文：在项目目录运行 `npm ci`、`npm run dev`。最终测试、实验数据和未验证项目见 `FINAL_DELIVERY_REPORT.md`。课堂优先演示 Lab 的必定回溯示例，再展示实际记录结果。请由组员据实填写个人贡献、反思与互评。
