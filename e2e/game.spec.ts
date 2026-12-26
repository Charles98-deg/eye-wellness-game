import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("a player can take a break, earn dew, and keep progress after reload", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /a world that grows/i })).toBeVisible();
  await page.getByRole("button", { name: /take a quiet break/i }).click();
  await expect(page.getByText("A MOMENT FOR YOURSELF")).toBeVisible();
  await page.getByRole("button", { name: "I'm back" }).click();
  await expect(page.getByText("WELCOME BACK")).toBeVisible();
  await page.getByRole("button", { name: /add to my world/i }).click();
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
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: /take a quiet break/i }).click();
    await page.getByRole("button", { name: "I'm back" }).click();
    await page.getByRole("button", { name: /add to my world/i }).click();
  }
  await expect(page.locator(".dew-pill strong")).toHaveText("3");
  await expect(page.getByText("Stillwater Pool")).toBeVisible();
  await expect(page.getByText("DISCOVERED").nth(1)).toBeVisible();
});
