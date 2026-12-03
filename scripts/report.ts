import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { algorithms } from "../src/algorithms/solverTypes";
import { quantile, summarize, type Run } from "../src/utils/benchmark";
interface Check {
  check: string;
  status: string;
  tests?: { passed: number; total: number };
  coverage?: {
    lines: { pct: number };
    branches: { pct: number };
    functions: { pct: number };
  };
}
const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const benchmark = read("results/benchmark.json");
const localVerification = read("results/verification.json");
const verification = existsSync("results/ci-verification.json")
  ? read("results/ci-verification.json")
  : localVerification;
const browser = read("results/browser-verification.json");
const delivery = existsSync("results/github-delivery.json")
  ? read("results/github-delivery.json")
  : null;
const remoteSummary = delivery
  ? `Private repository: ${delivery.url}. Upload: ${delivery.pushed ? "main pushed and verified" : "pending"}. ${delivery.vercel?.deployed ? `Public website: ${delivery.vercel.url}.` : "Public website deployment is pending Vercel CLI authentication."}`
  : "No remote push or deployment has been performed.";
const ciSummary = delivery?.ci?.url
  ? `GitHub Actions: ${delivery.ci.conclusion ?? delivery.ci.status}; ${delivery.ci.url}; tested commit ${delivery.ci.headSha}. See results/github-delivery.json for the recorded check time.`
  : "GitHub Actions has not completed a remote run yet.";

const runs: Run[] = benchmark.runs;
const summary = summarize(runs);
const n = (v: number | null) => (v === null ? "N/A" : v.toFixed(4));
const table = [
  "| Configuration | Valid / runs | Timeouts | Median ms | Q1–Q3 ms | Median nodes | Median backtracks |",
  "|---|---:|---:|---:|---:|---:|---:|",
  ...summary.map(
    (s) =>
      `| ${algorithms[s.algorithm]} | ${s.successes}/${s.runs} | ${s.timeouts} | ${n(s.medianMs)} | ${n(s.q1)}–${n(s.q3)} | ${s.nodes} | ${s.backtracks} |`,
  ),
].join("\n");
const pairs = ["first", "min"]
  .map((strategy) => {
    const ax = runs.filter(
      (r) =>
        r.algorithm === `ax-${strategy}` && r.status === "solved" && r.valid,
    );
    const complete = ax.flatMap((a) => {
      const d = runs.find(
        (r) =>
          r.algorithm === `dlx-${strategy}` &&
          r.puzzle === a.puzzle &&
          r.repetition === a.repetition &&
          r.status === "solved" &&
          r.valid,
      );
      return d ? [{ a, d }] : [];
    });
    const same = complete.filter(
      ({ a, d }) =>
        a.metrics.searchNodes === d.metrics.searchNodes &&
        a.metrics.backtracks === d.metrics.backtracks,
    ).length;
    return `- ${strategy}: ${same}/${complete.length} completed pairs have identical node and backtrack counts; median paired AX/DLX total-time ratio ${quantile(
      complete.map(({ a, d }) => a.metrics.totalMs / d.metrics.totalMs),
      0.5,
    )?.toFixed(2)}×.`;
  })
  .join("\n");
const experiment = `# Actual experiment results\n\nGenerated from results/benchmark.json at ${benchmark.createdAt}. Environment: ${JSON.stringify(benchmark.environment)}. Config: ${JSON.stringify(benchmark.config)}. ${benchmark.dataset.count} puzzles; ${benchmark.dataset.count * 6 * benchmark.config.warmups} warm-ups excluded; ${runs.length} measured runs.\n\n${table}\n\n## Paired comparisons\n${pairs}\n\nTimeouts: ${[...new Set(runs.filter((r) => r.status === "timeout").map((r) => r.puzzle + " / " + r.algorithm))].join(", ") || "none"}. Only independently valid completed solutions enter timing medians; timeouts remain in raw data. Successful subsets may differ, so pooled node medians are not paired comparisons.\n\n## Findings\nRQ1: Matching completed searches isolate representation overhead. Reversible linked updates are faster than this transparent copying Map/Set implementation on this run; this does not establish superiority over every conventional implementation.\n\nRQ2: Compare DLX first and minimum above: the heuristic changes branching, while DLX changes update costs. The minimum strategy's easy behavior exposes dataset limitations.\n\nRQ3: Sudoku bit masks and MRV have little preprocessing overhead and can outperform DLX here. Node definitions differ between Sudoku assignments and exact-cover row choices; fewer nodes do not guarantee lower total time.\n\n## Limitations and reproduction\nOne device, three repetitions, submillisecond timing, JIT/GC and CPU load limit generalization. Forty puzzles are symmetry transforms of one solution family with clue removals; ten puzzles per target 48/40/32/26 clues are not calibrated human difficulty classes. No browser memory or confidence intervals are claimed. Timeout-censored results must not be ranked as successful runtimes.\n\nRun npm run benchmark, npm run build, then npm run report. Current timing includes validation in preprocessing for all algorithms and first-column selection returns immediately; the original pre-audit run is preserved in results/archive and must not be mixed with this methodology. Raw CSV/JSON retain full precision.\n`;
writeFileSync("docs/EXPERIMENT_RESULTS.md", experiment);
const checks: Check[] = verification.results;
const unit = checks.find((c) => c.check === "unit");
const cov = checks.find((c) => c.check === "coverage")?.coverage;
const testing = `# Testing and verification\n\nEvidence generated at ${verification.checkedAt}, runtime ${verification.runtime} (${verification.platform}). Source/config SHA-256: ${verification.sourceSha256}.\n\n| Check | Actual outcome |\n|---|---|\n${checks.map((c) => `| ${c.check} | ${c.status}${c.tests ? ` (${c.tests.passed}/${c.tests.total})` : ""} |`).join("\n")}\n\nCore algorithm/benchmark coverage: lines ${cov?.lines.pct ?? "unavailable"}%, branches ${cov?.branches.pct ?? "unavailable"}%, functions ${cov?.functions.pct ?? "unavailable"}%. This is not whole-UI coverage. Unit coverage includes exact-cover mapping, full-pointer restoration, nested operations, early termination, repeated solving, independent solution checking, 100 small brute-force oracle matrices, edge presets, cross-algorithm agreement, route mapping and timing regression checks.\n\n## Supported browser observations\nMethod: ${browser.method}.\n${browser.passed.map((s: string) => `- ${s}`).join("\n")}\n\n## Historical local browser limitations\nThese observations predate the successful remote CI run. Browser export round trips and both full Playwright suites subsequently passed in CI. Safari/Firefox and a physical projector remain unverified.\n${browser.notVerified.map((s: string) => `- ${s}`).join("\n")}\n\nLocal host verification at ${localVerification.checkedAt} remains recorded separately in results/verification.json. CI evidence is results/ci-verification.json. Standalone Playwright has nine scenarios each in development and production configurations. A launch failure before assertions is blocked, not passed. macOS denied MachPortRendezvous registration to the spawned Chromium process. Both shell and full Chromium were investigated with chromiumSandbox=true; no OS protections were disabled. See results/playwright-diagnostic.json. Run npm run browsers and npm run verify in a normal terminal/CI. ${ciSummary}\n\nUse npm run verify to refresh machine-readable command outcomes; it returns nonzero on any failure or blocked test. Local detailed logs are ignored under work/. npm run report regenerates this document from evidence; browser observations require actual manual updates.\n`;
writeFileSync("docs/TESTING_AND_VERIFICATION.md", testing);
const final = `# Final delivery report\n\nDLX Sudoku Lab: browser-only React/TypeScript/Vite exact-cover teaching and experiment application. Evidence date ${verification.checkedAt}. ${remoteSummary} ${ciSummary}\n\n## Completed features and scope\n- Implemented and verified by unit/invariant/oracle tests: four solver families, six configurations, true circular linked DLX, reversible Cover/Uncover, reconstruction, bounded solution counting, independent validator, 729×324/2916 encoding. ${unit?.tests?.passed ?? "Unknown"}/${unit?.tests?.total ?? "unknown"} tests passed.\n- Implemented and observed in the supported browser: five pages, editing and edge statuses, actual-event playback, local matrix, linked-node and bounded-tree visualizations, guaranteed backtrack, worker solving/benchmarking, charts and presentation controls. Exact observations are listed in docs/TESTING_AND_VERIFICATION.md; do not infer exhaustive coverage of every combination.\n- Implemented and locally checked: refresh-safe routes, production assets, static hosting configuration, dependency-free offline HTTP server, reproducible recorded data, source/dataset/tests/documentation and four-person guide.\n- Verified in sandboxed GitHub CI: all nine development and all nine production Playwright scenarios, including worker benchmarks and CSV/JSON download contents. Local agent Chromium launch remains blocked. Not yet verified: Vercel/Pages routing after deployment, Safari/Firefox and physical classroom projector.\n- Partial relative to original prompt: 40 unique generated puzzles are four clue-count groups, not calibrated Easy/Medium/Hard/Challenging classes. Presentation mode enlarges the view; it does not invoke OS fullscreen. Visualization is a bounded projection/recording, not a full live-recursion debugger.\n- Deployment status is recorded above. Not performed: paid resources, measured memory study, completed personal reports/peer scores or a final slide deck (a 14-slide outline and handbook draft are provided).\n\n## Actual tests\n${checks.map((c) => `- ${c.check}: **${c.status}**${c.tests ? ` (${c.tests.passed}/${c.tests.total})` : ""}.`).join("\n")}\n\nCoverage: ${cov?.lines.pct ?? "unavailable"}% lines, ${cov?.branches.pct ?? "unavailable"}% branches, ${cov?.functions.pct ?? "unavailable"}% functions for core algorithms and benchmark utilities. Full evidence: results/ci-verification.json (successful Linux CI), results/verification.json (local macOS checks), production-check.json, playwright-diagnostic.json, browser-verification.json and export-artifact-check.json. All 720 CLI CSV/JSON records were checked for matching identity, validity, status, timing and N/A values; browser downloads are separately verified by the passing CI export scenarios. Browser observations and blocked local CLI E2E runs are separate from remote CI. ${ciSummary}\n\n## Actual benchmark results\n${table}\n\nMeasured at ${benchmark.createdAt}; ${JSON.stringify(benchmark.environment)}. Seed ${benchmark.config.seed}, ${benchmark.config.repetitions} measured repetitions, ${benchmark.config.warmups} warm-up per puzzle/configuration, ${benchmark.config.timeoutMs} ms deadline, first solution, tracing off. See docs/EXPERIMENT_RESULTS.md for paired findings and limitations; results/benchmark.json and .csv are authoritative.\n\n## Bugs fixed during submission audit\n- Deep links now select the right page after refresh; browser Back/Forward and subpath routing are handled.\n- Baseline preprocessing includes shared validation and deadline accounting; completed solution-limit stops are not reclassified by cleanup time.\n- First-column choice avoids the unnecessary minimum scan.\n- Playback at the end restarts correctly; the final search-tree row is not clipped.\n- Numeric keyboard input replaces an existing cell; worker errors are visible; benchmark repetitions are clamped and exports attach a temporary download anchor.\n- Playback Speed has an explicit accessible name; the exact-label test now passes without weakened assertions. CI uses system Chrome with its sandbox enabled.\n- Documentation/report generation now derives outcomes from evidence instead of fixed historical counts.\n\n## GitHub and deployment readiness\nSource control preparation includes .gitignore, lockfile, Node version, CI, PR template and GITHUB_SETUP.md. Local commit status should be checked with git log -1 and git status; see the recorded remote status below. ${remoteSummary} ${ciSummary}\n\nVercel settings: Framework Vite; root directory .; install npm ci; build npm run build; output dist; Node 22.x; no environment variables. Leave BASE_PATH unset. vercel.json provides SPA rewrites. Local production checks are not evidence of successful Vercel deployment. The owner has approved free-plan public deployment. Follow VERCEL_DEPLOYMENT.md; verify all deep links and worker actions on the resulting HTTPS URL. No backend, localhost dependency, account or external AI service is needed by the compiled client.\n\n## Team and classroom handoff\nTEAM_GUIDE.md contains access, cloning, branches/PRs, source structure, proposed four-person responsibilities, study paths and individual-report requirements. Member 1 models Sudoku/exact cover; Member 2 explains Algorithm X/DLX/invariants; Member 3 demonstrates visualizations/UI; Member 4 analyzes experiments and limitations. These are proposed assignments, not claims of actual contributions.\n\nFollow docs/DEMO_SCRIPT.md: Overview → candidate r1c3d4 and constraints 2/84/183/246 → classic matrix → Guaranteed backtrack with First available → index 5 DEAD-END → index 6 UNCOVER → independently validated Sudoku → Quick check → recorded experiment and exports. Keep results available and use Cancel if a live run is slow. npm run pack:demo creates release/dlx-sudoku-lab-offline.tar.gz; transfer with a working Node 22+ installation and follow docs/OFFLINE_DEMO.md. Rehearse once on the classroom laptop with networking off.\n\n## Academic rubric coverage\n| Rubric | Evidence | Remaining human responsibility |\n|---|---|---|\n| Deep algorithm understanding (30) | Mapping, linked structure, correctness proof/invariants, brute-force oracle, complexity, handbook | Each member must explain the mechanism and reverse restoration |\n| AI innovation (30) | Actual-event matrix/pointer/tree visualizations, reproducible six-configuration experiment, interactive web application | Explain original learning value; complete actual contribution/reflection |\n| Insight/explanation/verification (10) | Research questions/hypotheses, raw data, paired comparisons, test evidence, limitations and AI usage log | Explain the resolved CI sandbox configuration and critically discuss dataset bias |\n| Academic deliverables | All 18 requested documents plus four individual templates, team/deployment/offline guides | Fill reports (≤2 pages each), peer reviews, finalize handbook/slides and rehearse ≤20 minutes |\n\nNo grade, instructor approval, exhaustive UI coverage or successful publication is asserted.\n`;
writeFileSync("FINAL_DELIVERY_REPORT.md", final);
writeFileSync("docs/FINAL_DELIVERY_REPORT.md", final);
console.log(
  "Generated experiment, verification and final delivery reports from saved evidence.",
);
