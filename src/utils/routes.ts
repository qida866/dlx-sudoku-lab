export const pagePaths = {
  Overview: "",
  Solver: "solver",
  Lab: "lab",
  Benchmark: "benchmark",
  Learn: "learn",
} as const;
export type Page = keyof typeof pagePaths;
export function normalizedBase(base = "/") {
  return `/${base.replace(/^\/+|\/+$/g, "")}${base.replace(/^\/+|\/+$/g, "") ? "/" : ""}`;
}
export function pageUrl(page: Page, base = "/") {
  return normalizedBase(base) + pagePaths[page];
}
export function pageFromPath(path: string, base = "/"): Page | null {
  const root = normalizedBase(base);
  if (path === root.slice(0, -1)) return "Overview";
  if (!path.startsWith(root)) return null;
  const relative = path.slice(root.length).replace(/\/$/, "");
  if (relative === "index.html") return "Overview";
  return (
    (Object.entries(pagePaths).find(
      ([, value]) => value === relative,
    )?.[0] as Page) ?? null
  );
}
