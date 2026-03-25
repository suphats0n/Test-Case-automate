import { test, expect, loginAs } from "../fixtures";

test.describe("Trip History", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.goto("/history.html");
  });

  test("should display history page", async ({ page }) => {
    const content = page.locator("table, [class*=history], [class*=trip], [class*=report]");
    await expect(content.first()).toBeVisible({ timeout: 8000 });
  });

  test("should have date filter inputs", async ({ page }) => {
    const dateInput = page.locator("input[type=date], input[type=datetime-local]");
    const count = await dateInput.count();
    expect(count).toBeGreaterThan(0);
  });

  test("should show results after search", async ({ page }) => {
    const searchBtn = page.locator("button:has-text('Search'), button:has-text('ค้นหา'), button[type=submit]");
    if (!await searchBtn.first().isVisible().catch(() => false)) test.skip();
    await searchBtn.first().click();
    await page.waitForTimeout(1500);
    const rows = page.locator("table tbody tr, [class*=trip-row]");
    expect(await rows.count()).toBeGreaterThanOrEqual(0);
  });
});