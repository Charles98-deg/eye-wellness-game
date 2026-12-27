import { expect, test } from "@playwright/test";

/**
 * Accounting contract for earned dew. These tests assert the numbers the
 * player ends up with — never the collection animation.
 */

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

async function takeBreak(page: import("@playwright/test").Page, fastForwardMs: number) {
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await expect(page.getByText("A MOMENT FOR YOURSELF")).toBeVisible();
  await page.clock.fastForward(fastForwardMs);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
}

test("earned dew is never lost when a new break starts before collecting", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });

  // First break: 1 minute -> 1 dew, deferred.
  await takeBreak(page, 60_000);
  await page.getByRole("button", { name: /maybe later/i }).click();
  await expect(page.locator(".pending-banner")).toContainText("1 dew is waiting");
  await expect(page.locator(".dew-pill strong")).toHaveText("0");

  // Starting another break must not wipe the uncollected dew.
  await takeBreak(page, 60_000);
  await expect(page.locator(".reward-preview")).toContainText("+1 dew");
  await expect(page.locator(".reward-earlier")).toContainText("2 dew in total");
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("2");
  await expect(page.locator(".pending-banner")).toHaveCount(0);

  await page.reload();
  await expect(page.locator(".dew-pill strong")).toHaveText("2");
});

test("deferred dew survives reloads and can be collected after a later break", async ({ page }) => {
  // Four reloads plus initial navigation against Next.js dev mode can exceed 60 s.
  test.setTimeout(120_000);
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: "Two minute break" }).click();
  await takeBreak(page, 120_000);
  await page.getByRole("button", { name: /maybe later/i }).click();
  await expect(page.locator(".pending-banner")).toContainText("2 dew is waiting");

  await page.reload();
  await expect(page.locator(".pending-banner")).toContainText("2 dew is waiting");
  await expect(page.locator(".dew-pill strong")).toHaveText("0");

  // A reload while the banner is showing must not duplicate the pending dew.
  await page.reload();
  await expect(page.locator(".pending-banner")).toContainText("2 dew is waiting");
  await page.getByRole("button", { name: /add dew to my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("2");
  await expect(page.locator(".pending-banner")).toHaveCount(0);

  await page.reload();
  await expect(page.locator(".dew-pill strong")).toHaveText("2");
  await expect(page.locator(".pending-banner")).toHaveCount(0);
});

test("the same reward cannot be claimed twice", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await takeBreak(page, 60_000);
  const grow = page.getByRole("button", { name: /grow my world/i });
  // Fire twice in the same tick, before React can re-render the dialog away.
  await grow.evaluate((el) => {
    (el as HTMLButtonElement).click();
    (el as HTMLButtonElement).click();
  });
  await expect(page.locator(".dew-pill strong")).toHaveText("1");

  // Reloading after claiming must not resurrect the pending reward.
  const stored = await page.evaluate(() => ({
    pending: localStorage.getItem("resting-world-pending-v1"),
    session: localStorage.getItem("resting-world-session-v1"),
  }));
  expect(stored.pending).toBeNull();
  expect(stored.session).toBeNull();
  await page.reload();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
  await expect(page.locator(".pending-banner")).toHaveCount(0);
});

test("an early return earns only fully completed minutes", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  // Pause comfortably ahead of install time so IPC delay never triggers "fast-forward to the past",
  // and keep the clock frozen while clicking so latency cannot drift across the 60 s boundary.
  await page.clock.pauseAt(new Date("2026-12-26T12:01:00Z"));
  await page.getByRole("button", { name: "Two minute break" }).click();

  // 59 seconds -> 0 dew.
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.runFor(59_000);
  await page.getByRole("button", { name: "I'm back" }).click();
  await expect(page.getByText(/No dew this time/i)).toBeVisible();
  await page.getByRole("button", { name: /return to my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("0");

  // 65 seconds -> exactly 1 full minute -> 1 dew.
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.runFor(65_000);
  await page.getByRole("button", { name: "I'm back" }).click();
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await expect(page.locator(".reward-preview")).toContainText("+1 dew");
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
});

test("double-activating early return cannot complete the same break twice", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-26T12:01:00Z"));
  await page.getByRole("button", { name: "Two minute break" }).click();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.runFor(65_000);
  // Fire twice in the same tick before React unmounts the session dialog.
  await page.getByRole("button", { name: "I'm back" }).evaluate((el) => {
    (el as HTMLButtonElement).click();
    (el as HTMLButtonElement).click();
  });
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await expect(page.locator(".reward-preview")).toContainText("+1 dew");
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
});

test("paused time neither earns dew nor breaks the session", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(30_000);
  await page.getByRole("button", { name: "Pause" }).click();
  await page.clock.fastForward(120_000);
  await expect(page.locator(".timer")).toHaveText("00:30");
  await page.getByRole("button", { name: "Resume" }).click();
  await page.clock.fastForward(30_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
});

test("a paused break survives a reload without counting paused time", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(30_000);
  await page.getByRole("button", { name: "Pause" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  await page.clock.fastForward(120_000);
  await expect(page.locator(".timer")).toHaveText("00:30");
  await page.getByRole("button", { name: "Resume" }).click();
  await page.clock.fastForward(30_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
});

test("a break that finishes while away becomes pending dew exactly once", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  // Simulate the tab being closed: the stored deadline is now in the past.
  await page.evaluate(() => {
    const raw = localStorage.getItem("resting-world-session-v1");
    if (!raw) return;
    const stored = JSON.parse(raw);
    stored.deadline = Date.now() - 5_000;
    localStorage.setItem("resting-world-session-v1", JSON.stringify(stored));
  });
  await page.reload();
  await expect(page.locator(".pending-banner")).toContainText("1 dew is waiting");

  // A second reload must not add the same break again.
  await page.reload();
  await expect(page.locator(".pending-banner")).toContainText("1 dew is waiting");
  await page.getByRole("button", { name: /add dew to my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");

  await page.reload();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
  await expect(page.locator(".pending-banner")).toHaveCount(0);
});

test("reduced motion still awards dew and updates the balance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await takeBreak(page, 60_000);
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
  // The flight layer may exist for one render tick but is hidden under reduced motion.
  await expect(page.locator(".dew-flight")).toBeHidden();
});
