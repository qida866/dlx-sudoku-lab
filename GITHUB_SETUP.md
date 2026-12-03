# Private GitHub repository

Repository: https://github.com/qida866/dlx-sudoku-lab. Visibility: PRIVATE. The local origin points to this repository. See results/github-delivery.json for the actual latest upload and CI status.

## Clone and contribute

```bash
git clone https://github.com/qida866/dlx-sudoku-lab.git
cd dlx-sudoku-lab
npm ci
npm run dev
```

The owner invites the other three teammates at https://github.com/qida866/dlx-sudoku-lab/settings/access with **Add people**. Each teammate accepts and uses their own GitHub credentials. Do not share tokens or make the repository public to grant access. TEAM_GUIDE.md describes branches, reviews and assignments.

For later authorized changes, use normal commits and `git push origin main` or a PR branch. Do not force-push. No unrelated repositories, including GIIM, were changed. Git credential helpers were not changed globally.

## Included and excluded

Included: application source, lockfile, datasets/answers, all tests, configuration, original and updated benchmark data, sanitized verification evidence, academic documents and team guides.

Excluded: node_modules, local browser/npm caches, build output, coverage HTML, traces and failure screenshots from test runs, temporary work, environment files, common credential/key formats, Vercel linkage and local logs. Public experiment files contain numeric algorithm measurements and broad machine/runtime metadata, not credentials. Git author identity comes from the user's existing Git configuration; no global identity was changed.

No project secrets or environment variables are required. The local offline release archive is generated separately and ignored by Git. Review `git diff --cached` before any later commit and `git status --ignored` if checking exclusions.

## Deployment behavior

CI runs on main pushes and PRs. The optional GitHub Pages workflow is manual-only. Do not dispatch it unless publication is approved. Importing this repository into Vercel and clicking Deploy is also a separate publication action; see VERCEL_DEPLOYMENT.md.

## GitHub CLI installation on this machine
Git 2.50.1 is available. Homebrew installation of gh failed because the host cannot start its nested sandbox. Official GitHub CLI 2.106.0 for macOS ARM64 was downloaded into the ignored `.cache/github-cli/gh_2.106.0_macOS_arm64/bin/gh`; its SHA-256 matched the GitHub release digest. No sandbox protections were disabled. This local tool is not part of the uploaded source; teammates can install GitHub CLI using https://cli.github.com/. Authentication uses the GitHub browser device-login flow.
