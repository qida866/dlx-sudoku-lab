# Offline classroom backup

Prepare while the network is available:

```bash
npm ci
npm run build
npm run pack:demo
```

The release/dlx-sudoku-lab-offline.tar.gz archive contains dist, a Node standard-library-only HTTP server, README-OFFLINE.md, academic documents and raw experiment results. It does not contain node_modules, credentials, the browser automation cache or a backend. Transfer it to the classroom machine and extract it into a folder. Install Node 22 ahead of time; no npm installation is needed for the extracted demo.

From the extracted directory:

```bash
node scripts/offline-server.mjs
```

Open http://127.0.0.1:4173. If the port is occupied, use another port via the PORT environment variable or stop the existing server. The app, worker, styles and recorded benchmark are served locally. Disconnect the network and rehearse the whole flow. Do not rely on a hosted site's browser cache or opening index.html via file://. The original Knuth link requires internet; keep the permitted reference notes available locally.

If the laptop browser fails, use the printed handbook and the three-column example: R1=AB fails because C is uncovered; restore, then R2=AC and R3=B cover everything. Read actual recorded results from EXPERIMENT_RESULTS.md or CSV. A failed live benchmark is not a reason to invent timings. Cancel the live worker and use Load recorded experiment whenever the browser remains usable.

Bring: local archive, Node runtime, the handbook, presentation outline, raw CSV/JSON, and a projector adapter. Verify fonts/contrast on the actual projector. No slide deck or PDF page-count claim is implied by the supplied Markdown drafts.
