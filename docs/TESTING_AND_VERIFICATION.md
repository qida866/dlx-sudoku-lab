# Testing and verification

Evidence generated at 2026-12-03T23:04:59.347Z, runtime v22.23.5 (linux). Source/config SHA-256: f70e49c4a28b4d5d25cdb36798be3671b989af07853a99eb42c68685d6116881.

| Check | Actual outcome |
|---|---|
| unit | passed (31/31) |
| coverage | passed |
| typecheck | passed |
| lint | passed |
| build | passed |
| production | passed |
| e2e | passed (9/9) |
| e2e-production | passed (9/9) |

Core algorithm/benchmark coverage: lines 100%, branches 97.15%, functions 100%. This is not whole-UI coverage. Unit coverage includes exact-cover mapping, full-pointer restoration, nested operations, early termination, repeated solving, independent solution checking, 100 small brute-force oracle matrices, edge presets, cross-algorithm agreement, route mapping and timing regression checks.

## Supported browser observations
Method: Supported Codex in-app browser with documented Playwright locators, accessibility observations and screenshots; separate from standalone test runner.
- All five pages; overview entry buttons and home navigation
- Refresh on /solver, /lab, /benchmark and /learn preserves page; Back/Forward restores route
- Presentation toggle and exit
- Numeric overwrite, reset, clear and ArrowRight focus
- All six configurations solve Easy with unique status and independent PASS
- All nine presets: Easy/Medium/Hard/Extremely Hard/Already Solved unique, Invalid input rejected, Unsolvable no solution, Multiple/Empty stop after two
- Solver worker cancellation returns enabled Solve button
- All three teaching examples and minimum column selection render actual linked SVG
- Guaranteed first-column example: DEAD-END at index 5 followed by UNCOVER B at index 6
- Candidate mapping updates for row 9: constraints 74/156/183/300
- End-of-trace Replay restarts and Pause stops; Rewind/Step exercised
- Production worker Quick check: six measured runs, complete and independently validated; five charts rendered
- Long benchmark cancellation reports retained completed measurements
- Recorded experiment loads updated machine/configuration metadata
- No horizontal overflow at 390px Solver or 338px Lab/Solver; 1440x1000 desktop overview visually inspected
- No captured production browser console errors

## Historical local browser limitations
These observations predate the successful remote CI run. Browser export round trips and both full Playwright suites subsequently passed in CI. Safari/Firefox and a physical projector remain unverified.
- Standalone Playwright development and production suites: all nine scenarios in each blocked before assertions by host Chromium launch restriction
- Browser CSV/JSON file round trip: buttons clicked but in-app browser download-event waits timed out for both; no downloaded file path obtained. CLI CSV/JSON contents independently checked in export-artifact-check.json
- Safari/Firefox and physical classroom projector
- Remote GitHub CI and Vercel/GitHub Pages deployment

Local host verification at 2026-12-03T22:45:27.688Z remains recorded separately in results/verification.json. CI evidence is results/ci-verification.json. Standalone Playwright has nine scenarios each in development and production configurations. A launch failure before assertions is blocked, not passed. macOS denied MachPortRendezvous registration to the spawned Chromium process. Both shell and full Chromium were investigated with chromiumSandbox=true; no OS protections were disabled. See results/playwright-diagnostic.json. Run npm run browsers and npm run verify in a normal terminal/CI. GitHub Actions: success; https://github.com/qida866/dlx-sudoku-lab/actions/runs/47223517937; tested commit a83d425fe849ec86fd3fe078e21e8077bc334125. See results/github-delivery.json for the recorded check time.

Use npm run verify to refresh machine-readable command outcomes; it returns nonzero on any failure or blocked test. Local detailed logs are ignored under work/. npm run report regenerates this document from evidence; browser observations require actual manual updates.
