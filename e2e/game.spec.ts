import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("a player can take a break, earn dew, and keep progress after reload", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await expect(page.getByText("A MOMENT FOR YOURSELF")).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
  await page.reload();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
  await expect(page.getByRole("heading", { name: "Fernlight Grove" })).toBeVisible();
});

test("a player can pause and resume a quiet break", async ({ page }) => {
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.getByRole("button", { name: "I'm back" }).click();
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
});

test("landmarks unlock through gentle play progression", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: /take a quiet break/i }).click();
    await page.clock.fastForward(60_000);
    await page.getByRole("button", { name: /grow my world/i }).click();
  }
  await expect(page.locator(".dew-pill strong")).toHaveText("3");
  await expect(page.getByRole("button", { name: /Stillwater Pool DISCOVERED/i })).toBeVisible();
  await expect(page.getByText("DISCOVERED").nth(1)).toBeVisible();
});



test("an early return does not grant unearned dew", async ({ page }) => {
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.getByRole("button", { name: "I'm back" }).click();
  await expect(page.getByText(/No dew this time/i)).toBeVisible();
  await page.getByRole("button", { name: /return to my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("0");
});

test("a five-minute completed break grants five dew", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "5 min" }).click();
  await page.getByRole("button", { name: /save preferences/i }).click();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(300_000);
  await expect(page.getByText("+5 dew")).toBeVisible();
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("5");
});


test("the island changes season as the player accumulates dew", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "5 min" }).click();
  await page.getByRole("button", { name: /save preferences/i }).click();
  for (let i = 0; i < 4; i += 1) {
    await page.getByRole("button", { name: /take a quiet break/i }).click();
    await page.clock.fastForward(300_000);
    await page.getByRole("button", { name: /grow my world/i }).click();
  }
  await expect(page.locator(".world-scene")).toHaveAttribute("data-season", "1");
  await expect(page.locator(".scene-label")).toContainText("Soft morning");
});


test("the return ritual previews a new landmark before it is added", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  for (let i = 0; i < 2; i += 1) {
    await page.getByRole("button", { name: /take a quiet break/i }).click();
    await page.clock.fastForward(60_000);
    await page.getByRole("button", { name: /grow my world/i }).click();
  }
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(60_000);
  await expect(page.locator(".discovery-reveal")).toContainText("Stillwater Pool");
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.getByRole("button", { name: /Stillwater Pool DISCOVERED/i })).toBeVisible();
});

test("a player can explore a discovered landmark from the island itself", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: /take a quiet break/i }).click();
    await page.clock.fastForward(60_000);
    await page.getByRole("button", { name: /grow my world/i }).click();
  }
  await page.getByRole("button", { name: "Explore Stillwater Pool" }).click();
  await expect(page.locator(".story-copy h3")).toHaveText("Stillwater Pool");
  await expect(page.locator(".world-scene")).toHaveAttribute("data-selected", "pond");
});

test("the break timer uses elapsed time rather than counting background ticks", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.reload();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await expect(page.locator(".timer")).toHaveText("01:00");
  await page.clock.fastForward(60_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
});

test("break and reminder preferences survive a reload", async ({ page }) => {
  await page.getByRole("button", { name: "Open settings" }).click();
  await page.getByRole("button", { name: "5 min" }).click();
  await page.getByRole("button", { name: "Toggle reminders" }).click();
  await page.getByLabel("Reminder interval").selectOption("40");
  await page.getByRole("button", { name: /save preferences/i }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
  await page.getByRole("button", { name: "Open settings" }).click();
  await expect(page.getByRole("button", { name: "5 min" })).toHaveClass(/selected/);
  await expect(page.getByRole("button", { name: "Toggle reminders" })).not.toHaveClass(/on/);
  await expect(page.getByLabel("Reminder interval")).toHaveValue("40");
});

test("the layout remains usable on a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await expect(page.locator("#session-title")).toBeVisible();
});

test("malformed local progress does not prevent the game from opening", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("resting-world-v1", "{not-json"));
  await page.reload();
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
  await expect(page.locator(".dew-pill strong")).toHaveText("0");
});

test("paused time is not counted against a break", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.reload();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(10_000);
  await page.getByRole("button", { name: "Pause" }).click();
  await page.clock.fastForward(30_000);
  await expect(page.locator(".timer")).toHaveText("00:50");
  await page.getByRole("button", { name: "Resume" }).click();
  await page.clock.fastForward(50_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
});


test("a discovered landmark opens its own explorable place scene", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: /take a quiet break/i }).click();
    await page.clock.fastForward(60_000);
    await page.getByRole("button", { name: /grow my world/i }).click();
  }
  await page.getByRole("button", { name: "Explore Stillwater Pool" }).click();
  const visit = page.getByRole("dialog", { name: "Stillwater Pool" });
  await expect(visit).toBeVisible();
  await expect(visit.locator(".visit-landscape")).toHaveClass(/visit-landscape-pond/);
  await expect(visit.getByText("A mirror for the morning sky")).toBeVisible();
  await expect(visit.getByText(/comfortably distant/i)).toBeVisible();
  await visit.getByRole("button", { name: /return to my island/i }).click();
  await expect(visit).toBeHidden();
});


test("the island keeps growing with permanent keepsakes after all landmarks are found", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("resting-world-v1", JSON.stringify({
    dew: 44, sessions: 12, days: 3, lastDay: "2026-12-25",
    discovered: ["fern", "pond", "lantern", "meadow", "brook", "fireflies", "moonwell"],
    playerId: "keepsake-player-123",
  })));
  await page.reload();
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await expect(page.locator(".scene-star-bridge")).toHaveCount(0);
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(60_000);
  await expect(page.locator(".discovery-reveal")).toContainText("The Wind Chimes");
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".scene-chimes")).toBeVisible();
});

test("choosing a two-minute break on the opening screen earns two dew", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: "Two minute break" }).click();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await expect(page.locator(".timer")).toHaveText("02:00");
  await page.clock.fastForward(120_000);
  await expect(page.getByText("+2 dew")).toBeVisible();
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("2");
});

test("earned dew waits safely when the player chooses to collect later", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(60_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await page.getByRole("button", { name: /maybe later/i }).click();
  await expect(page.getByText(/dew is waiting/i)).toBeVisible();
  await expect(page.locator(".dew-pill strong")).toHaveText("0");
  await page.getByRole("button", { name: /add dew to my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
  await expect(page.getByText(/dew is waiting/i)).toHaveCount(0);
});

test("an in-progress break is restored after a reload with its wall-clock deadline", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T12:00:00Z") });
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await page.clock.fastForward(20_000);
  await page.reload();
  // The fake clock keeps advancing in real time across the reload, so the
  // restored timer shows a plausible remainder rather than an exact second.
  await expect(page.locator(".timer")).toHaveText(/^00:[0-3]\d$/);
  await page.clock.fastForward(60_000);
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await page.getByRole("button", { name: /grow my world/i }).click();
  await expect(page.locator(".dew-pill strong")).toHaveText("1");
});

test("a locked place explains what it needs instead of doing nothing", async ({ page }) => {
  await page.getByRole("button", { name: /Stillwater Pool AT 3 DEW/i }).click();
  const dialog = page.getByRole("dialog", { name: "Stillwater Pool" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("wakes at 3 dew");
  await expect(dialog).toContainText("filled with clear water");
  await dialog.getByRole("button", { name: /not yet/i }).click();
  await expect(dialog).toBeHidden();
});

test("a place detail can be noticed up close and removed again", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("resting-world-v1", JSON.stringify({
    dew: 3, sessions: 3, days: 1, lastDay: "2026-12-26",
    discovered: ["fern", "pond"], playerId: "notice-player-123",
  })));
  await page.reload();
  await page.getByRole("button", { name: "Explore Stillwater Pool" }).click();
  const visit = page.getByRole("dialog", { name: "Stillwater Pool" });
  await expect(visit).toBeVisible();
  await visit.getByRole("button", { name: "Notice: The lotus" }).click();
  await expect(visit.getByText(/keeps its own hours/i)).toBeVisible();
  await visit.getByRole("button", { name: "Notice: The lotus" }).click();
  await expect(visit.getByText(/keeps its own hours/i)).toHaveCount(0);
});

test("every discovered place opens a scene with its own identity", async ({ page }) => {
  // Opening seven painted destinations in dev mode can take a little over a minute.
  test.setTimeout(120_000);
  await page.evaluate(() => localStorage.setItem("resting-world-v1", JSON.stringify({
    dew: 100, sessions: 40, days: 9, lastDay: "2026-12-26",
    discovered: ["fern", "pond", "lantern", "meadow", "brook", "fireflies", "moonwell"],
    playerId: "every-place-1234",
  })));
  await page.reload();
  const places: Array<[string, string]> = [
    ["Fernlight Grove", "fern"], ["Stillwater Pool", "pond"], ["The Lantern Tree", "lantern"],
    ["Cloudflower Meadow", "meadow"], ["Mosslight Brook", "brook"], ["Firefly Hollow", "fireflies"], ["The Moonwell", "moonwell"],
  ];
  for (const [name, id] of places) {
    await page.getByRole("button", { name: `Explore ${name}` }).click();
    const visit = page.getByRole("dialog", { name });
    await expect(visit).toBeVisible();
    await expect(visit.locator(".visit-landscape")).toHaveClass(new RegExp(`visit-landscape-${id}`));
    await expect(visit.locator(".loc-svg")).toBeVisible();
    await visit.getByRole("button", { name: /return to my island/i }).click();
    await expect(visit).toBeHidden();
  }
  await expect(page.locator(".scene-star-bridge")).toBeVisible();
  await expect(page.locator(".scene-aurora")).toBeVisible();
  await expect(page.locator("#keepsakes")).toContainText("The Sky Garden");
  await expect(page.locator("#keepsakes")).toContainText("The Star Bridge");
});

test("keepsakes describe what each one adds before it is earned", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("resting-world-v1", JSON.stringify({
    dew: 44, sessions: 12, days: 3, lastDay: "2026-12-25",
    discovered: ["fern", "pond", "lantern", "meadow", "brook", "fireflies", "moonwell"],
    playerId: "keepsake-list-123",
  })));
  await page.reload();
  const keepsakes = page.locator("#keepsakes");
  await expect(keepsakes).toContainText("The Wind Chimes");
  await expect(keepsakes).toContainText("Wakes at 45 dew");
  await expect(keepsakes).toContainText("A quiet path of light joins");
  await expect(keepsakes).toContainText("100 dew");
});

test("the mobile navigation can start a break without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Start a quiet break" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Discoveries" })).toBeVisible();
  await page.getByRole("button", { name: "Start a quiet break" }).click();
  await expect(page.locator("#session-title")).toBeVisible();
});
