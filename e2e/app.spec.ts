import { test, expect } from "@playwright/test";
test("navigation, classroom mode and teaching views", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "The elegance of undoing." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Presentation mode" }).click();
  await expect(page.locator(".app")).toHaveClass(/presentation/);
  await page.getByRole("button", { name: "Lab", exact: true }).click();
  await expect(
    page.getByRole("img", { name: "Actual DLX linked structure" }),
  ).toBeVisible();
  await page.getByLabel("Teaching example").selectOption("backtrack");
  await page.getByRole("button", { name: "Step forward", exact: true }).click();
  await expect(page.locator(".event-banner")).toContainText("COVER");
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Rewind", exact: true }).click();
  for (let i = 0; i < 5; i++)
    await page
      .getByRole("button", { name: "Step forward", exact: true })
      .click();
  await expect(page.locator(".event-banner")).toContainText("DEAD-END");
  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "05 · Why it is correct" }),
  ).toBeVisible();
});
test("editable input, presets, algorithms, solve and replay controls", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Solver", exact: true }).click();
  await page.getByLabel("Row 1 column 3", { exact: true }).fill("4");
  await expect(page.getByLabel("Row 1 column 3", { exact: true })).toHaveValue(
    "4",
  );
  await page.getByRole("button", { name: "Reset board" }).click();
  await expect(page.getByLabel("Row 1 column 3", { exact: true })).toHaveValue(
    "",
  );
  await page.getByLabel("Algorithm", { exact: true }).selectOption("dlx-min");
  await page.getByRole("button", { name: "Solve & verify" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Unique solution verified",
  );
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const slider = page.getByLabel("Trace position");
  const before = Number(await slider.inputValue());
  await page.getByRole("button", { name: "Step forward", exact: true }).click();
  await expect(slider).toHaveValue(String(before + 1));
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page
    .getByRole("button", { name: "Show solution", exact: true })
    .click();
  await expect(
    page.getByText("Independent validation: PASS", { exact: false }),
  ).toBeVisible();
  await expect(page.getByLabel("Row 1 column 3", { exact: true })).toHaveValue(
    "4",
  );
  await page.getByLabel("Puzzle preset").selectOption("Invalid Puzzle");
  await page.getByRole("button", { name: "Solve & verify" }).click();
  await expect(page.getByRole("status")).toContainText("Invalid input");
  await expect(
    page.getByLabel("Row 1 column 1", { exact: true }),
  ).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Puzzle preset").selectOption("Unsolvable Puzzle");
  await page.getByRole("button", { name: "Solve & verify" }).click();
  await expect(page.getByRole("status")).toContainText("No solution");
  await page.getByLabel("Puzzle preset").selectOption("Multiple Solutions");
  await page.getByLabel("Algorithm", { exact: true }).selectOption("mrv");
  await page.getByRole("button", { name: "Solve & verify" }).click();
  await expect(page.getByRole("status")).toContainText("Multiple solutions");
  await page.getByRole("button", { name: "Clear board", exact: true }).click();
  await expect(page.getByLabel("Row 1 column 1", { exact: true })).toHaveValue(
    "",
  );
});
test("real worker benchmark, charts and downloads", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Benchmark", exact: true }).click();
  await page.getByLabel("Repetitions").fill("1");
  await page
    .getByRole("button", { name: "Run benchmark", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Experiment complete");
  await expect(
    page.getByRole("img", { name: "Runtime comparison", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Data structure impact · minimum column" }),
  ).toBeVisible();
  for (const format of ["CSV", "JSON"]) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: `Export ${format}` }).click();
    expect((await download).suggestedFilename()).toBe(
      `dlx-benchmark.${format.toLowerCase()}`,
    );
  }
  await page.getByLabel("Dataset").selectOption("all");
  await page.getByLabel("Repetitions").fill("20");
  await page
    .getByRole("button", { name: "Run benchmark", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Cancel benchmark", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Cancelled");
});
test("mobile layout, keyboard navigation and screenshots", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Solver", exact: true }).click();
  await page.getByLabel("Row 1 column 1", { exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByLabel("Row 1 column 2", { exact: true }),
  ).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "results/mobile-solver.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.screenshot({
    path: "results/desktop-overview.png",
    fullPage: true,
  });
});

test("deep links survive refresh and browser history", async ({ page }) => {
  const headings: Record<string, string> = {
    solver: "From constraints to a solution.",
    lab: "Watch the links dance.",
    benchmark: "Measure the difference.",
    learn: "A small update. A reversible search.",
  };
  for (const [route, heading] of Object.entries(headings)) {
    await page.goto(`/${route}`);
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Solver", exact: true }).click();
  await expect(page).toHaveURL(/\/solver$/);
  await page.getByRole("button", { name: "Lab", exact: true }).click();
  await page.goBack();
  await expect(page).toHaveURL(/\/solver$/);
  await expect(
    page.getByRole("heading", { name: headings.solver }),
  ).toBeVisible();
});

test("all solver configurations return a verified Easy solution", async ({
  page,
}) => {
  await page.goto("/solver");
  for (const algorithm of [
    "bt",
    "mrv",
    "ax-first",
    "ax-min",
    "dlx-first",
    "dlx-min",
  ]) {
    await page.getByLabel("Algorithm", { exact: true }).selectOption(algorithm);
    await page.getByRole("button", { name: "Solve & verify" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Unique solution verified",
    );
    await page
      .getByRole("button", { name: "Show solution", exact: true })
      .click();
    await expect(
      page.getByText("Independent validation: PASS", { exact: false }),
    ).toBeVisible();
  }
});

test("all teaching examples, minimum choice, mapping and replay", async ({
  page,
}) => {
  await page.goto("/lab");
  for (const example of ["classic", "backtrack", "sudoku"]) {
    await page.getByLabel("Teaching example").selectOption(example);
    await page.getByLabel("Column choice").selectOption("minimum");
    await expect(
      page.getByRole("img", { name: "Actual DLX linked structure" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Step forward", exact: true })
      .click();
  }
  await page.getByLabel("Candidate Row").selectOption("9");
  await expect(page.locator(".constraint-list")).toContainText(
    "Row 9 · digit 4",
  );
  await page.getByLabel("Teaching example").selectOption("backtrack");
  await page.getByLabel("Column choice").selectOption("first");
  await page.getByLabel("Speed", { exact: true }).selectOption("30");
  await page.getByLabel("Trace position").focus();
  await page.keyboard.press("End");
  await expect(
    page.getByRole("button", { name: "Replay", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Replay", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
});

test("recorded experiment loads and downloads contain real measurements", async ({
  page,
}) => {
  await page.goto("/benchmark");
  await page.getByRole("button", { name: "Load recorded experiment" }).click();
  await expect(page.getByRole("status")).toContainText("Loaded actual CLI");
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await pending;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  const report = JSON.parse(Buffer.concat(chunks).toString());
  expect(report.runs).toHaveLength(720);
  expect(report.config.trace).toBe(false);
  expect(
    report.runs.every(
      (r: { status: string; valid: boolean }) =>
        r.status !== "solved" || r.valid,
    ),
  ).toBe(true);
  const csvPending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const csvStream = await (await csvPending).createReadStream();
  const csvChunks = [];
  for await (const chunk of csvStream!) csvChunks.push(chunk);
  const lines = Buffer.concat(csvChunks).toString().trim().split("\n");
  expect(lines).toHaveLength(721);
  expect(lines[0]).toContain("preprocessingMs,searchMs,totalMs");
  expect(lines.some((l) => l.includes("N/A"))).toBe(true);
});

test("completed and empty presets, worker cancellation and keyboard overwrite", async ({
  page,
}) => {
  await page.goto("/solver");
  await page.getByLabel("Row 1 column 1", { exact: true }).press("6");
  await expect(page.getByLabel("Row 1 column 1", { exact: true })).toHaveValue(
    "6",
  );
  for (const [preset, status] of [
    ["Already Solved", "Unique solution"],
    ["Empty Board", "Multiple solutions"],
  ]) {
    await page.getByLabel("Puzzle preset").selectOption(preset);
    await page.getByRole("button", { name: "Solve & verify" }).click();
    await expect(page.getByRole("status")).toContainText(status);
  }
  await page.getByLabel("Puzzle preset").selectOption("Hard");
  await page.getByLabel("Algorithm", { exact: true }).selectOption("bt");
  await page.getByRole("button", { name: "Solve & verify" }).click();
  await page.getByRole("button", { name: "Cancel solve", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Solve & verify" }),
  ).toBeEnabled();
});
