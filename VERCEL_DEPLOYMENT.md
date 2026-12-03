# Vercel deployment preparation

**Status: owner-authorized Hobby deployment, awaiting usable CLI authentication.** GitHub source is uploaded privately and CI passed all checks, including 9 development and 9 production browser scenarios. No Vercel project or public URL has been created yet. The owner completed login in Terminal, but this execution environment cannot currently read the saved login; the project-local configuration is ignored by both Git and Vercel.

## Exact settings

| Setting | Value |
|---|---|
| Import | Private GitHub repository `qida866/dlx-sudoku-lab` |
| Framework preset | Vite |
| Root directory | Repository root (`.`) |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22.x, matching .nvmrc and CI |
| Environment variables | None required; leave BASE_PATH unset |
| Development command (optional) | `npm run dev` |

`vercel.json` declares the framework, install/build/output settings, an SPA fallback to /index.html, and basic response headers. Vite defaults to root-relative asset URLs. The client recognizes /, /solver, /lab, /benchmark and /learn, including trailing slashes. Refresh and history navigation restore the correct page. No router service or API endpoint is required. Exact-cover results are computed in bundled module Web Workers; the recorded benchmark is a same-origin static JSON file.

Vercel's official [Vite SPA guide](https://vercel.com/docs/frameworks/frontend/vite) documents the index.html rewrite used here. [Rewrites documentation](https://vercel.com/docs/routing/rewrites) explains provider routing. Existing static assets must continue to serve their actual bytes; the fallback is for application routes. These sources were checked during preparation on December 3, 2026.

## Publication steps — owner approval already granted

1. Complete GITHUB_SETUP.md and confirm the Verify workflow passes (or understand and resolve any actual blocker).
2. Sign in to Vercel using the intended owner/team account. Select Add New → Project, import the repository, and use the settings above. Grant only the repository access you intend.
3. Review the chosen account/plan and costs. Do not upgrade or add paid resources for this static project. The development agent has not selected or purchased any plan.
4. Clicking **Deploy** publishes the application; do it only when approved. Record the actual successful URL after Vercel reports success.
5. Test /solver, /lab, /benchmark and /learn by opening each directly and refreshing. Solve Easy and validate the answer. Step the guaranteed-backtrack example. Run the one-puzzle benchmark, load the recorded experiment and inspect both downloads. Check the console and network requests for module-worker or asset failures.
6. Decide intentionally whether future main pushes should auto-deploy and whether PR preview URLs should be visible outside the team. Vercel's Git integration may create deployments on pushes; configure this behavior to match your approval policy.

## Local production and offline checks

```bash
npm ci
npm run build
npm run check:production
npm run preview
npm run test:e2e:production
```

The production checker starts a temporary loopback HTTP server, tests deep-route HTML and JS/CSS/worker assets, loads the recorded JSON and scans bundled bytes for localhost/local-filesystem dependencies. The E2E production suite separately uses Vite preview on port 4175. These are local checks; provider routing and the public URL require the post-deployment checks above.

## Optional GitHub Pages

The legacy Pages workflow is manual-only. It rebuilds with BASE_PATH set to the repository subpath and writes a 404.html fallback. GitHub Pages deep-link responses can retain a 404 HTTP status even when the application renders; Vercel's rewrite is preferable for clean route refreshes. The Pages workflow must not be dispatched until separately approved.

## Remaining owner authorization for an online classroom site
The source repository exists privately at https://github.com/qida866/dlx-sudoku-lab. No Vercel account or project has been linked by this task. The owner has approved a free Hobby deployment. The remaining blocker is CLI authentication access. Alternatively, sign in at https://vercel.com/new and authorize the Vercel GitHub integration for **only dlx-sudoku-lab** to import this static project. Do not select, relink or change GIIM. Keep the GitHub source private. A deployed website may be publicly reachable even with private source code; choose the intended website access separately and do not enable a paid protection feature or paid plan without approval.

Use the exact settings above, then share the resulting verified HTTPS website URL with classmates. Repository collaborator access alone does not create a website URL. After deployment, verify all five page routes and refreshes, a worker solve, a quick benchmark, recorded results and both downloads. No successful deployment URL can be supplied until this publication step actually completes.

## Public deployment verification
After deployment succeeds, dispatch **Verify public deployment** in GitHub Actions with the actual production origin, for example `https://<actual-project>.vercel.app`. This runs all nine unchanged browser scenarios with system Chrome and its sandbox enabled, without local servers, saved login or bypass credentials. It checks all pages, direct refresh/history, six Sudoku algorithms, teaching examples/replay, worker benchmarks and CSV/JSON exports including the 720 recorded measurements. The workflow saves JSON results, failure traces and screenshots.

Local equivalent: `DEPLOYED_URL=https://<actual-project>.vercel.app npm run test:e2e:deployed`. A configured workflow is not a passing deployment result; record the actual run and outcome after it finishes.
