import { readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
export function sourceHash() {
  const files = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${f.name}`;
      if (f.isDirectory()) walk(path);
      else files.push(path);
    }
  };
  for (const dir of ["src", "e2e"]) walk(dir);
  files.push(
    "package.json",
    "package-lock.json",
    "vite.config.ts",
    "playwright.config.ts",
    "playwright.production.config.ts",
    "vercel.json",
  );
  const hash = createHash("sha256");
  for (const file of files.sort()) hash.update(file).update(readFileSync(file));
  return hash.digest("hex");
}
