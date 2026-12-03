import { readFile, readdir, writeFile } from "node:fs/promises";
import { startServer } from "./offline-server.mjs";
const server = await startServer();
const url = `http://127.0.0.1:${server.address().port}`;
const checks = [];
try {
  for (const path of [
    "/",
    "/solver",
    "/solver/",
    "/lab",
    "/benchmark",
    "/learn",
  ]) {
    const response = await fetch(url + path);
    const html = await response.text();
    if (!response.ok || !html.includes('<div id="root">'))
      throw Error(`SPA fallback failed: ${path}`);
    const assets = [
      ...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
    ].map((m) => m[1]);
    if (!assets.length || assets.some((p) => !p.startsWith("/assets/")))
      throw Error(`Deep-link assets not root-relative: ${path}`);
    checks.push({ check: `SPA route ${path}`, passed: true });
  }
  for (const name of await readdir("dist/assets")) {
    const response = await fetch(url + "/assets/" + name);
    const body = await response.text();
    if (!response.ok || body.startsWith("<!doctype"))
      throw Error(`Asset missing: ${name}`);
    if (/https?:\/\/(?:localhost|127\.0\.0\.1)|\/Users\/|file:\/\//.test(body))
      throw Error(`Local dependency in production asset: ${name}`);
    checks.push({ check: `Asset ${name}`, passed: true });
  }
  const reference = await (await fetch(url + "/benchmark.json")).json();
  if (reference.runs.length !== 720) throw Error("Reference run missing");
  checks.push({ check: "Recorded benchmark JSON: 720 rows", passed: true });
  const missing = await fetch(url + "/assets/missing.js");
  if (missing.status !== 404) throw Error("Missing JS must not return HTML");
  checks.push({ check: "Missing JS returns 404", passed: true });
  const config = JSON.parse(await readFile("vercel.json", "utf8"));
  if (
    config.outputDirectory !== "dist" ||
    !config.rewrites.some((r) => r.destination === "/index.html")
  )
    throw Error("Vercel configuration mismatch");
  checks.push({
    check: "Vercel static output and SPA rewrite configuration",
    passed: true,
  });
  await writeFile(
    "results/production-check.json",
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        scope:
          "Local HTTP and artifact checks; not a Vercel deployment or browser test",
        checks,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`${checks.length} production HTTP / artifact checks passed.`);
} finally {
  await new Promise((done) => server.close(done));
}
