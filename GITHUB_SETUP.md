# Connect the prepared local repository to GitHub

Local Git initialization and an initial commit are prepared by this task. No remote is configured and nothing has been pushed. Inspect `git status` and `git log -1` first.

## Owner's exact next steps

1. On GitHub, create an **empty** repository under the desired account or organization. Choose private while coordinating if appropriate. Do not initialize a second README, license or .gitignore there. Copy its HTTPS or SSH URL.
2. In this project's terminal, substitute that URL for the placeholder below. This is the manual approval point for sending the repository to GitHub.

```bash
cd /path/to/dlx-sudoku-lab
git status
git log -1 --oneline
git remote add origin https://github.com/OWNER/REPOSITORY.git
git remote -v
git push -u origin main
```

If origin already exists because you connected it later, inspect it before changing it: `git remote get-url origin`. Only if you intend to replace that destination, use `git remote set-url origin YOUR_REPOSITORY_URL`. Do not force-push over an unrelated repository. If the remote has independent history, coordinate a normal merge or use an empty repository.

3. Invite actual teammate accounts through repository Settings → Collaborators. They accept and clone as described in TEAM_GUIDE.md.
4. Inspect the Verify workflow results. It does not deploy. Set main branch review/status rules if available. Decide with the team which license, if any, to add before inviting general code reuse; no license was invented on the team's behalf.

## Included and excluded

Included: application source, lockfile, datasets/answers, all tests, configuration, original and updated benchmark data, sanitized verification evidence, academic documents and team guides.

Excluded: node_modules, local browser/npm caches, build output, coverage HTML, traces and failure screenshots from test runs, temporary work, environment files, common credential/key formats, Vercel linkage and local logs. Public experiment files contain numeric algorithm measurements and broad machine/runtime metadata, not credentials. Git author identity comes from the user's existing Git configuration; no global identity was changed.

No project secrets or environment variables are required. The local offline release archive is generated separately and ignored by Git. Review `git diff --cached` before any later commit and `git status --ignored` if checking exclusions.

## Deployment behavior

CI runs on main pushes and PRs. The optional GitHub Pages workflow is manual-only. Do not dispatch it unless publication is approved. Importing this repository into Vercel and clicking Deploy is also a separate publication action; see VERCEL_DEPLOYMENT.md.

## GitHub CLI installation on this machine
Git 2.50.1 is available. Homebrew installation of gh failed because the host cannot start its nested sandbox. Official GitHub CLI 2.106.0 for macOS ARM64 was downloaded into the ignored `.cache/github-cli/gh_2.106.0_macOS_arm64/bin/gh`; its SHA-256 matched the GitHub release digest. No sandbox protections were disabled. This local tool is not part of the uploaded source; teammates can install GitHub CLI using https://cli.github.com/. Authentication uses the GitHub browser device-login flow.
