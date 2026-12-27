import { expect, test, type Page } from "@playwright/test";

const ALL = ["fern", "pond", "lantern", "meadow", "brook", "fireflies", "moonwell"];
const NAMES: Record<string, string> = {
  fern: "Fernlight Grove",
  pond: "Stillwater Pool",
  lantern: "The Lantern Tree",
  meadow: "Cloudflower Meadow",
  brook: "Mosslight Brook",
  fireflies: "Firefly Hollow",
  moonwell: "The Moonwell",
};

async function seed(page: Page, dew: number, discovered: string[]) {
  await page.goto("/");
  // Wait for initial hydration/effects before seeding so the mount save effect cannot overwrite localStorage.
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
  await page.evaluate(([d, ids]) => {
    localStorage.clear();
    localStorage.setItem("resting-world-v1", JSON.stringify({
      dew: d, sessions: 4, days: 2, lastDay: "2026-12-26", discovered: ids, playerId: "art-test-player",
    }));
  }, [dew, discovered]);
  await page.reload();
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
}

async function imageLoaded(page: Page, selector: string) {
  await page.waitForFunction((sel) => {
    const img = document.querySelector(sel) as HTMLImageElement | null;
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }, selector);
}

test("the painted island loads for each season and unlocks its keepsake overlays", async ({ page }) => {
  test.setTimeout(120_000);
  const cases: Array<[number, string, string]> = [
    [1, "0", "/art/island-first-light.webp"],
    [25, "1", "/art/island-soft-morning.webp"],
    [45, "2", "/art/island-golden-hour.webp"],
    [100, "3", "/art/island-blue-hour.webp"],
  ];
  for (const [dew, season, src] of cases) {
    await seed(page, dew, ALL);
    await expect(page.locator(".world-scene")).toHaveAttribute("data-season", season);
    await expect(page.locator(".isle-art")).toHaveAttribute("src", src);
    await imageLoaded(page, ".isle-art");
    const naturalWidth = await page.locator(".isle-art").evaluate((el) => (el as HTMLImageElement).naturalWidth);
    expect(naturalWidth).toBe(1600);
  }

  await expect(page.locator(".scene-chimes")).toHaveCount(1);
  await expect(page.locator(".scene-sky-garden")).toHaveCount(1);
  await expect(page.locator(".scene-aurora")).toHaveCount(1);
  await expect(page.locator(".scene-star-bridge")).toHaveCount(1);
  for (const sel of [".scene-chimes img", ".scene-sky-garden img", ".scene-aurora img", ".scene-star-bridge img"]) {
    await imageLoaded(page, sel);
  }
});

test("locked places show dreaming mist that clears as places wake", async ({ page }) => {
  await seed(page, 0, []);
  await expect(page.locator(".isle-mist")).toHaveCount(6);
  await seed(page, 80, ALL);
  await expect(page.locator(".isle-mist")).toHaveCount(0);
});

test("every destination painting is served and a visited scene renders with its ambient layer", async ({ page, request }) => {
  for (const id of ALL) {
    const res = await request.get(`/art/place-${id}.webp`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/webp");
  }
  await seed(page, 80, ALL);
  for (const id of ["fern", "moonwell"]) {
    await page.getByRole("button", { name: `Explore ${NAMES[id]}` }).click();
    const modal = page.locator(".visit-modal");
    await expect(modal).toBeVisible();
    await expect(modal.locator(".loc-art")).toHaveAttribute("src", `/art/place-${id}.webp`);
    await imageLoaded(page, ".visit-modal .loc-art");
    const naturalWidth = await modal.locator(".loc-art").evaluate((el) => (el as HTMLImageElement).naturalWidth);
    expect(naturalWidth).toBe(1380);
    await expect(modal.locator(".loc-svg")).toBeVisible();
    await modal.getByRole("button", { name: "Return to island" }).click();
    await expect(modal).toBeHidden();
  }
});

test("narrow mobile layout has no horizontal overflow with the painted island", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 45, ALL);
  await imageLoaded(page, ".isle-art");
  await page.locator(".world-scene").scrollIntoViewIfNeeded();
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    rect: document.querySelector(".world-scene")?.getBoundingClientRect().toJSON(),
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth + 1);
  expect(metrics.rect.width).toBeGreaterThan(300);
  expect(metrics.rect.width).toBeLessThanOrEqual(390);
});
