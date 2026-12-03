# Team guide — DLX Sudoku Lab

## Repository access and local setup

The private repository is https://github.com/qida866/dlx-sudoku-lab. For a private repository, invite the other three actual GitHub accounts under Settings → Collaborators (or organization team access). Members accept their invitations. The project has been pushed to main and CI passed. Teammate invitations have not been sent; the owner needs the three GitHub usernames.

Use your own GitHub authentication (SSH key or HTTPS credential manager). Do not share credentials or commit tokens. Each member configures their own name/email locally before contributing.

```bash
git clone https://github.com/qida866/dlx-sudoku-lab.git
cd dlx-sudoku-lab
# Use Node 22 LTS; .nvmrc is supplied if you use nvm.
npm ci
npm run dev
```

Open the URL printed by Vite. All algorithms execute in the browser. To reproduce verification:

```bash
npm run browsers
npm run verify
```

`verify` runs unit/integration/invariant tests, coverage, typecheck, lint, build, production HTTP checks and the Playwright suite against both development and production servers. It records current results in results/verification.json and exits nonzero if anything failed or was blocked. Browser installation is project-local; Node scripts work on Windows/macOS/Linux. On Linux CI, `node scripts/playwright.mjs install --with-deps chromium` installs required system packages. Never disable system protections to fix a launch failure; use an ordinary permitted terminal or CI and retain diagnostics.

## Branches and pull requests

Keep main ready for a demo. Begin each change from updated main; use a descriptive branch.

```bash
git switch main
git pull --ff-only
git switch -c member-2/dlx-invariant-explanation
# Make and verify the change.
npm run test
npm run typecheck
npm run lint
npm run build
git add src docs TEAM_GUIDE.md
git diff --cached
git commit -m "Explain reverse restoration and extend invariant coverage"
git push -u origin member-2/dlx-invariant-explanation
```

The teammate executing these commands decides when to push their work. Open a PR on GitHub from the branch to main. Explain the problem, change and actual verification. Request another member's review. Do not claim a command passed if you did not execute it. Resolve merge conflicts on the branch and rerun affected checks. The owner should configure main branch protection with review and the Verify CI check if the repository/account supports it. The owner has approved a public Vercel Hobby deployment while keeping this repository private. Only configure this project; do not modify unrelated repositories.

## Project structure

| Location | Responsibility |
|---|---|
| src/algorithms/exactCover.ts | Candidate encoding/decoding, four constraints, validation, teaching matrices |
| src/algorithms/algorithmX.ts | Conventional sparse Map/Set Algorithm X |
| src/algorithms/dancingLinks.ts | Circular node structure, cover/uncover, search, snapshots and invariants |
| src/algorithms/backtracking.ts | Fixed-order and MRV baselines using bit masks |
| src/algorithms/solve.ts, solverTypes.ts | Unified dispatch, timing, stopping, events and result contracts |
| src/components | Playback, metrics, pointer SVG and bounded search-tree views |
| src/pages | Overview, Solver, Algorithm Lab, Benchmark and Learn |
| src/utils/routes.ts | Refresh-safe page paths and history mapping |
| src/utils/benchmark.ts | Seeded schedule, validation, medians/quartiles and CSV |
| src/workers | Worker execution; no backend |
| src/datasets | Committed generated puzzles/answers plus demonstration presets |
| src/tests, e2e | Unit/integration/invariant/oracle checks and browser scenarios |
| scripts | Dataset/benchmark generation, evidence/report generation and offline server |
| results | Real measurements, verification evidence and historical benchmark archive |
| docs | Theory, research, presentation, report/reflection/peer templates |
| public/benchmark.json | Recorded measurements bundled for classroom fallback |
| vercel.json, .github/workflows | Vercel static configuration, verification CI and optional manual Pages publishing |

## Four-person study and demonstration assignments

Assignments below are proposals; they do not assert completed student contributions.

| Member | Study these files | Demonstrate | Must explain | Presentation allocation |
|---|---|---|---|---|
| 1 — theory/model | exactCover.ts; EXACT_COVER_MAPPING, DLX_CORRECTNESS, handbook | Lab candidate r1c3d4 and the 6×7 matrix | Four constraint families, 729/324/2916, soundness/completeness, givens filtering | Slides 1–4, first 5 minutes |
| 2 — core algorithms | algorithmX.ts, dancingLinks.ts, solverTypes.ts; core tests | Guaranteed-backtrack example and actual node restoration | Circular rings, size invariant, cover/uncover reversal, first/minimum choice, early-stop cleanup | Slides 5–8, next 5 minutes |
| 3 — application/visualization | pages/Solver, AlgorithmLab; components; worker; routes; e2e | Solver input, pause/step/replay, solution verification, presentation mode | Real events vs replay, bounded projections, worker isolation, UI statuses and route refresh | Slides 9–11, next 5 minutes |
| 4 — experiments/verification | backtracking.ts, utils/benchmark.ts, scripts/benchmark.ts, dataset generator; results | Quick benchmark, charts, exports, recorded run | Fair timing, equal search strategies, metric differences, timeout censoring, seed and dataset bias | Slides 12–14, next 3 minutes |

Reserve 2 minutes for Q&A, keeping total at 20 minutes. Every member must be able to explain why a single solution does not prove uniqueness and why a whole cover operation is not O(1). Pair Members 1/2 for algorithm review and Members 3/4 for trace/measurement review.

## Reports, reflections and contribution evidence

Each member fills their own docs/MEMBER_N_REPORT_TEMPLATE.md. Limit the report to two pages including images. Required sections: Project title, Algorithm, Group members, Abstract, Algorithm Background, Original Idea or Question, Method or Design, Results and Discussion, Verification and References. Use short paragraphs, actual personal contributions and genuine measurement/test evidence. Reuse shared results with attribution; do not claim someone else's test execution as your own.

Complete AI_REFLECTION_TEMPLATE.md's five prompts and PEER_REVIEW_TEMPLATE.md using actual experiences. AI_USAGE_LOG.md records agent-assisted development, not student participation. Read the source and explain it without relying on the generated prose. Keep PRs, reviews, commands and rehearsal notes as contribution evidence. Verify final page counts and the course's exact rubric manually.

## Coordinated rehearsal and release

Follow docs/DEMO_SCRIPT.md. Assign one operator, one narrator, one timekeeper and one backup-results holder for each segment. Test the classroom laptop and projector before class. Use the recorded run for results discussion rather than waiting for a full benchmark live. Run `npm run pack:demo` before going offline and transfer the generated release archive to the presentation laptop. See docs/OFFLINE_DEMO.md. Public Vercel publishing is a separate owner-approved step in VERCEL_DEPLOYMENT.md; local readiness does not mean a deployment exists.

## Invite the other three teammates
The owner opens https://github.com/qida866/dlx-sudoku-lab/settings/access, chooses **Add people**, searches each teammate’s exact GitHub username or email, selects the intended account and sends the invitation. Repeat for the other two members. Teammates must accept before cloning the private repository. Confirm identities and grant only the access the team needs. No invitations have been sent by the agent. Never make the repository public just to grant teammate access.
